import { readdirSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { bearing, type Adapter } from '../../../server/src/core/adapter.ts';
import type { Db } from '../../../server/src/core/db.ts';
import { CITY } from '../../../shared/city.ts';
import { feed, HTML, net, restore, type Answer } from '../../../tests/_feeds.ts';
import { CASES, H, iso, LA, LO, loc, NOW, type Case } from './_answers.ts';

/** What Boston's own feeds do when a source fails (docs/FEED-FAILURES.md). No provider is asked: every good answer is made up, see _answers.ts. */
const HERE = new URL('../adapters/', import.meta.url).pathname, ERROR: Answer = { json: { error: { code: 500, message: 'Internal error' } } };
const half = (a: Answer): Answer => { const b = a === null || typeof a !== 'object' ? Buffer.alloc(0) : 'bytes' in a ? a.bytes : Buffer.from('text' in a ? a.text : 'json' in a ? JSON.stringify(a.json) : ''); return { bytes: b.subarray(0, Math.floor(b.length * 0.3)) }; };
/** everything that is not an answer, or not the answer to the question */
const BAD: [string, (good: Case['good']) => (u: string) => Answer][] = [
  ['no connection', () => () => 'down'], ['no answer', () => () => 'silent'], ['an answer that never ends', () => () => 'drip'], ['"busy"', () => () => ({ status: 503, headers: { 'retry-after': '30' } })],
  ['a web page that says it is down', () => () => HTML], ['an error in place of the data, sent as a success', () => () => ERROR], ['nothing at all', () => () => ({ text: '' })], ['half an answer', (g) => (u) => half(g(u))],
];
type Fed = Awaited<ReturnType<typeof feed>>;
const shown = (c: Case, { s }: Fed) => (c.shows === 'entities' ? [...s.entities.keys()] : c.shows === 'events' ? [...s.events.keys()] : s.envs.get(c.shows)?.value ? [c.shows] : []);
/** what a feed remembers from earlier days */
const db = (id: string, kept: Record<string, unknown>) => { const m = new Map(Object.entries(kept).map(([k, v]) => [`${id}:${k}`, v])); return { kvGet: (k: string) => m.get(k), kvSet: (k: string, v: unknown) => { m.set(k, v); }, writeHealth() {} } as unknown as Db; };
const start = (c: Case) => feed(HERE + c.file, c.id, Object.fromEntries((c.keys ?? []).map((k) => [k, 'made-up'])), c.kept ? db(c.id, c.kept) : null);
const the = (id: string) => CASES.find((c) => c.id === id)!, value = (f: Fed, k: string) => f.s.envs.get(k)?.value as any, titles = (f: Fed) => [...f.s.events.values()].map((e) => e.title);
/** everything a visitor could be told by it */
const words = ({ s }: Fed) => JSON.stringify([[...s.entities.values()], [...s.events.values()], [...s.envs.values()]]);

afterEach(restore);
describe.each(CASES)('$id', (c) => {
  it.each(BAD.filter(([why]) => why !== c.quiet))('keeps what it had on %s, says that it failed, and comes back by itself', async (_, bad) => {
    const n = net(c.good, NOW), f = await start(c); await f.poll(); expect(f.r.health.error).toBeUndefined(); expect(f.r.health).toMatchObject({ state: 'ok', failures: 0 }); const had = shown(c, f); expect(had.length).toBeGreaterThan(0); expect(words(f)).not.toMatch(/NaN|undefined|null,null|\[object/);
    n.say = bad(c.good); if (c.daily) f.later(25 * H); const took = await f.poll(); expect(took).toBeLessThanOrEqual((c.most ?? 60e3) + 1000); expect(shown(c, f)).toEqual(had);
    if (c.daily) return expect(n.asked.length).toBeGreaterThan(1);   // yesterday's list goes on, and is no failure: only a feed that never had one says so, below
    expect(f.r.health).toMatchObject({ state: 'stale', failures: 1 }); expect(f.r.health.error).toBeTruthy(); expect(f.s.health.get(c.id)!.state).toBe('stale');
    n.say = c.good; await f.poll(); expect(f.r.health).toMatchObject({ state: 'ok', failures: 0 }); expect(f.r.health.error).toBeUndefined(); expect(shown(c, f)).toEqual(had);
  });
  if (c.stays) it('keeps what is written down, with its date', async () => { const n = net(c.good, NOW), f = await start(c); await f.poll(); const had = shown(c, f); n.say = () => 'down'; f.later(5 * 24 * H); await f.poll(); expect(shown(c, f)).toEqual(had); });
  else it('takes what it had off the map when it is too old, and its values with it', async () => {
    const n = net(c.good, NOW), f = await start(c); await f.poll(); n.say = () => 'down'; if (!c.daily) await f.poll();
    f.later(c.gone! * H); expect(shown(c, f)).toEqual([]); expect([...f.s.envs.values()].filter((e) => e.value).map((e) => e.key)).toEqual([]);
  });
});

it('has a case for every feed of the city that asks somebody', async () => {
  const ids: string[] = []; for (const d of readdirSync(HERE)) for (const x of readdirSync(HERE + d)) if (!x.startsWith('_')) ids.push(...([(await import(`${HERE}${d}/${x}`)).default].flat() as Adapter[]).map((a) => a.id));
  expect(CASES.map((c) => c.id).sort()).toEqual(ids.filter((id) => id !== 'venues').sort());   // the venues are a list of our own
});

describe('a source that answers, but not as it should', () => {
  it.each(CASES.filter((c) => c.daily).map((c) => c.id))('%s says that it failed when it never had a list', async (id) => { net(() => ERROR, NOW); const f = await start(the(id)); await f.poll(); expect(f.r.health).toMatchObject({ state: 'error', failures: 1 }); });
  it('takes no pilot reports for just that', async () => { const c = the('pireps'), n = net(c.good, NOW), f = await start(c); await f.poll(); expect(f.s.events.size).toBe(1); n.say = () => 204; await f.poll(); expect(f.r.health).toMatchObject({ state: 'ok', failures: 0 }); expect(f.s.events.size).toBe(0); });
  it('keeps the notices of one kind when only their file fails, and says so', async () => {
    const c = the('uscg-msi'), one = c.good('bridge_1') as any, zone = { json: { ...one.json, features: [{ ...one.json.features[0], properties: { ...one.json.features[0].properties, MSI_UID: 'n2', SUB_CATEGORY: 'Safety Zones', TYPE: 'Safety Zone' } }] } }, all = (u: string) => (/safeZone_1/.test(u) ? zone : c.good(u));
    const n = net(all, NOW), f = await start(c); await f.poll(); const had = shown(c, f).sort(); expect(had).toHaveLength(2);
    n.say = (u) => (/bridge_1/.test(u) ? ERROR : all(u)); await f.poll(); expect(shown(c, f).sort()).toEqual(had); expect(f.r.health).toMatchObject({ state: 'stale', failures: 1 });
    n.say = (u) => (/bridge_1/.test(u) ? 404 : all(u)); await f.poll(); expect(shown(c, f)).toEqual(['uscg-msi:n2-safeZone_1']); expect(f.r.health.state).toBe('ok');   // no file: no notices of that kind
  });
  it('does not end a snow emergency because the list of emergencies is an error', async () => {
    const c = the('boston-city-status'), n = net(c.good, NOW), f = await start(c); await f.poll(); const had = titles(f); expect(had).toContain('Snow emergency declared'); expect(value(f, 'cityServices').snowEmergency).toBe(true);
    n.say = (u) => (/emergency_alert/.test(u) ? ERROR : c.good(u)); await f.poll(); expect(titles(f)).toEqual(had); expect(value(f, 'cityServices').snowEmergency).toBe(true); expect(f.r.health.failures).toBe(1);
  });
  it('does not call the buoys live when one of their two tables failed, and still reads the other', async () => {
    const c = the('ndbc'); for (const [bad, rest] of [[/latest_obs/, 'sea'], [/44013\.txt/, 'ndbc:44013']] as const) {
      net((u) => (bad.test(u) ? HTML : c.good(u)), NOW); const f = await start(c); await f.poll(); expect([...f.s.envs.keys(), ...f.s.entities.keys()]).toEqual([rest]); expect(f.r.health.failures).toBe(1); restore();
    }
  });
  it('does not remember for a week that no buoy has a name', async () => {
    const c = { ...the('ndbc'), kept: {} }, n = net((u) => (/activestations/.test(u) ? HTML : c.good(u)), NOW), f = await start(c); await f.poll(); expect([...f.s.entities.values()][0].label).toBe('NDBC 44013'); n.say = c.good; await f.poll(); expect([...f.s.entities.values()][0].label).toMatch(/Boston/);
  });
  it('tells of an outage that has no length yet, without a number that is none, and ends it', async () => {
    const c = the('ioda'); net((u) => (/events/.test(u) ? { json: { data: [{ datasource: 'bgp', start: (NOW - H) / 1000, duration: null, score: 900 }] } } : c.good(u)), NOW); const f = await start(c); await f.poll(); const [e] = f.s.events.values(); expect(e.detail).toBe('Signal: bgp.'); expect(e.end).toBeUndefined(); f.later(6 * H); expect(f.s.events.size).toBe(0);
  });
  it('takes "none" from IODA for none', async () => { const c = the('ioda'), n = net(c.good, NOW), f = await start(c); await f.poll(); n.say = (u) => (/events/.test(u) ? { json: { data: null } } : c.good(u)); await f.poll(); expect(f.r.health.state).toBe('ok'); expect(f.s.events.size).toBe(0); });
  it('has no word for the air when its index is missing: neither good nor hazardous', async () => {
    const c = the('air-quality'), { us_aqi: _, ...rest } = (c.good('') as any).json.current; for (const current of [rest, { ...rest, us_aqi: null }]) {
      net((u) => (/airnowtech/.test(u) ? 503 : { json: { current, hourly: {} } }), NOW); const f = await start(c); await f.poll(); expect(value(f, 'air').pm25).toBe(7); expect(value(f, 'air').category).toBeUndefined(); expect(value(f, 'air').aqi).toBeUndefined(); restore();
    }
  });
  it('takes a trace of rain for none, not for a number that is none', async () => {
    const c = the('cocorahs'), r = (c.good('') as any).json.data.reports[0]; net(() => ({ json: { data: { reports: [{ ...r, totalpcpn: 'T' }, { ...r, st_num: 'MA-SF-2', lat: LA + 0.02, totalpcpn: '0.20' }] } } }), NOW); const f = await start(c); await f.poll();
    expect(f.s.entities.size).toBe(2); expect(value(f, 'rainGauges')).toMatchObject({ gauges: 2, meanPrecipMm: 2.5, maxPrecipMm: 5.1 }); expect((f.s.entities.get('cocorahs:MA-SF-1')!.props.readings as any[])[0]).toMatchObject({ name: '24-hour precipitation', value: 0 }); restore();
    const n = the('climate-normals'); net((u) => (/smry/.test(u) ? n.good(u) : { json: { data: [[loc(0).slice(0, 10), '38', '25', 'T', 'T']] } }), NOW); const g = await start(n); await g.poll(); expect(value(g, 'normals')).toMatchObject({ precipMm: 0, snowMm: 0 });
  });
  it('keeps what is half a day old when it comes, where the source is always that late', async () => {
    const c = the('ripestat-bgp'); net(c.good, NOW); const f = await start(c); await f.poll(); const had = titles(f); expect(had.length).toBeGreaterThan(0); f.later(H); expect(titles(f)).toEqual(had); expect(value(f, 'routing').networks).toHaveLength(4);
  });
  it('has the usual figures of the new day before those of the old one end', async () => {
    const c = the('climate-normals'); net(c.good, NOW); const f = await start(c); await f.poll(); const day = value(f, 'normals').date; let gap = 0;   // it is 21:18 in Boston
    for (let i = 0; i < 6; i++) { f.later(((await import(HERE + c.file)).default as Adapter[]).find((a) => a.id === c.id)!.intervalMs); if (!value(f, 'normals')) gap++; await f.poll(); } expect(gap).toBe(0); expect(value(f, 'normals').date).not.toBe(day);
  });
  it('leaves out a count or a usual time that was not given', async () => {
    net(() => ({ text: `<osm><changeset id="1" closed_at="${iso(-1)}" min_lat="${LA}" max_lat="${LA}" min_lon="${LO}" max_lon="${LO}"/></osm>` }), NOW); const f = await start(the('osm-changesets')); await f.poll(); expect(titles(f)).toEqual(['OpenStreetMap edited']); restore();
    const c = the('transit-slow-zones'); net((u) => { const a = c.good(u) as any; return /all_slow/.test(u) ? { json: { ...a.json, data: a.json.data.map(({ baseline: _, ...z }: any) => z) } } : a; }, NOW); const g = await start(c); await g.poll(); expect([...g.s.events.values()][0].detail).toBe('Slower than usual for 9 days, according to TransitMatters.');
  });
  it('says no longer which runway Logan uses once nobody has landed for three quarters of an hour', async () => {
    const [, la9, lo9, , la27, lo27] = CITY.airport!.runways!.find((r) => r[3] === '27')!, k = 2.3, at = { lat: la27 - (la9 - la27) * k, lon: lo27 - (lo9 - lo27) * k };   // about 5 km before the threshold, on the way down
    const n = net(() => ({ json: { now: Date.now(), aircraft: [{ hex: 'c0ffee', flight: 'ACA123  ', ...at, alt_baro: 900, baro_rate: -700, gs: 140, track: bearing(la27, lo27, la9, lo9), seen_pos: 0, t: 'B738' }] } }), NOW), f = await feed(new URL('../../../server/src/adapters/air/aircraft.ts', import.meta.url).pathname, 'aircraft');
    await f.poll(); f.later(10e3); await f.poll(); expect(value(f, 'runways').arrivals).toEqual(['27']); n.say = () => 'down'; f.later(44 * 60e3); expect(value(f, 'runways')).toBeTruthy(); f.later(2 * 60e3); expect(value(f, 'runways')).toBeNull();
  });
});
