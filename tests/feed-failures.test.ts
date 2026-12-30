import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AdapterContext } from '../server/src/core/adapter.ts';
import type { Entity } from '../shared/model.ts';
import { CITY } from '../shared/city.ts';
import { feed, HTML, net, restore, type Answer } from './_feeds.ts';

/** What the engine and its own feeds do when a source fails, in any city (docs/FEED-FAILURES.md). Every answer here is by hand, after the source's documentation. */
const NOW = Date.parse('2026-12-29T02:18:40Z'), MIN = 60e3, H = 3600e3, { lat, lon } = CITY.center, AIR = CITY.air ?? CITY.center, ENGINE = new URL('../server/src/adapters/', import.meta.url).pathname;
afterEach(restore);

describe('the engine under a feed', () => {
  const run = async (poll: ((c: AdapterContext) => Promise<void>) | undefined, more: object = {}) => { const { Runner } = await import('../server/src/core/runtime.ts'), { Store } = await import('../server/src/core/store.ts'), s = new Store(); return { s, r: new Runner({ id: 'x', intervalMs: 60e3, poll, ...more }, s, null, {} as NodeJS.ProcessEnv) }; };
  const ent = (id: string): Entity => ({ id, kind: 'sensor', source: 'x', label: id, lat, lon, t: NOW, basis: 'observed', props: {} });

  it('waits as long as a source asks, but never so long that the timer runs over and asks at once', async () => {
    // a timer longer than 24.8 days fires after a millisecond: "come back in a month" would have meant asking without a pause
    const n = net(() => ({ status: 429, headers: { 'retry-after': String(31 * 86400) } }), NOW), spy = vi.spyOn(globalThis, 'setTimeout'), { r } = await run(async (c) => { await c.json('https://a.example/'); });
    await r.tick(); expect(spy.mock.calls.at(-1)![1]).toBe(864e5); n.say = () => ({ status: 503, headers: { 'retry-after': '900' } }); await r.tick(); expect(spy.mock.calls.at(-1)![1]).toBe(900e3); r.stop();
  });
  it('does not ask "only if it changed" about an answer it could not read', async () => {
    // a file read while it was being written: what it says next carries the same mark, whole this time
    let whole = false; const n = net((_, h) => (h.get('if-none-match') ? 304 : { status: 200, headers: { etag: '"a"' }, body: whole ? '<list><a/></list>' : '<list><a' }), NOW);
    const { r } = await run(async (c) => { if (!(await c.text('https://a.example/')).endsWith('</list>')) throw new Error('half a list'); }); await r.tick(); expect(r.health.failures).toBe(1); whole = true; await r.tick(); expect(r.health).toMatchObject({ failures: 0, state: 'ok' }); r.stop(); expect(n.asked).toHaveLength(2);
  });
  it('nor when the feed itself can do without that answer', async () => {
    let whole = false; net((_, h) => (h.get('if-none-match') ? 304 : { status: 200, headers: { etag: '"a"' }, body: whole ? '{"a":1}' : '{"a":' }), NOW); const got: unknown[] = [];
    const { r } = await run(async (c) => { got.push(await c.json('https://a.example/').catch(() => 'nothing')); }); await r.tick(); whole = true; await r.tick(); expect(got).toEqual(['nothing', { a: 1 }]); r.stop();
  });
  it('says that a stream is live again once it is, and that it is silent once it is', async () => {
    net(() => 'down', NOW); let ctx!: AdapterContext, end!: (e: Error) => void; const { r, s } = await run(undefined, { intervalMs: 30e3, stream: (c: AdapterContext) => new Promise<void>((_, no) => { ctx = c; end = no; }) }), state = () => s.health.get('x')?.state;
    const first = r.tick(); end(new Error('closed')); await first; expect(state()).toBe('error');
    void r.tick().catch(() => {}); ctx.alive(); expect(state()).toBe('ok'); expect(s.health.get('x')!.error).toBeUndefined();
    vi.setSystemTime(NOW + 100e3); ctx.alive(); r.checkStale(); expect(s.health.get('x')!.lastSuccess).toBe(NOW + 100e3); vi.setSystemTime(NOW + 300e3); r.checkStale(); expect(state()).toBe('stale'); r.stop(); end(new Error('over'));
  });
  it('withdraws a value for the whole city when its feed said until when it holds, and keeps one that has no end', async () => {
    net(() => 'down', NOW); const { r, s } = await run(async (c) => { c.env('weather', { tempC: 3 }, NOW, 'observed', NOW + H); c.env('tide', { levelMsl: 341 }, NOW); }); await r.tick(); r.stop(); s.drain(); s.sweep(NOW + H - 1); expect(s.drain()).toBeNull();
    s.sweep(NOW + H + 1); expect(s.drain()!.env).toEqual([{ key: 'weather', value: null, t: NOW, source: 'x', basis: 'observed' }]); s.sweep(NOW + 9 * H); expect(s.drain()).toBeNull(); expect(s.envs.get('tide')!.value).toEqual({ levelMsl: 341 });
  });
  it('gives the time of the moment to a page opened when no source has spoken for a while', async () => {
    // the page sets its clock by this, and tells every age by its clock
    net(() => 'down', NOW); const { Store } = await import('../server/src/core/store.ts'), { Streams } = await import('../server/src/core/stream.ts'), x = new Streams(new Store(), 9, 9), now = () => JSON.parse(x.snapshot().raw).now; expect(now()).toBe(NOW); vi.setSystemTime(NOW + 1000); expect(now()).toBe(NOW);
    vi.setSystemTime(NOW + 20 * MIN); expect(now()).toBe(NOW + 20 * MIN);
  });
  it('does not say "just now" of a remark that rests on an old reading', async () => {
    net(() => 'down', NOW); const { Store } = await import('../server/src/core/store.ts'), { Intelligence } = await import('../server/src/intel/engine.ts'), s = new Store(); s.setEntities('x', '', [{ ...ent('old'), t: NOW - 4 * H }, { ...ent('older'), t: NOW - 5 * H }]);
    const all = () => [...s.entities.values()]; new Intelligence(s, null, [{ id: 'r', run(c) { c.emit({ id: 'gauge', kind: 'water', text: 'The lake is low.', certainty: 'observed', weight: 1, evidence: all() }); c.emit({ id: 'plain', kind: 'x', text: 'No reading behind this.', certainty: 'inferred', weight: 1 }); } }]).tick(NOW);
    expect(s.observations.get('gauge')!.t).toBe(NOW - 4 * H); expect(s.observations.get('plain')!.t).toBe(NOW);
  });
  it('brings back after a restart what still holds, and its age', async () => {
    const { Db } = await import('../server/src/core/db.ts'), { Runner } = await import('../server/src/core/runtime.ts'), { Store } = await import('../server/src/core/store.ts'); net(() => 'down', NOW); const db = new Db(':memory:');
    const a = { id: 'x', intervalMs: 10 * MIN, async poll(c: AdapterContext) { c.setEntities([{ ...ent('old'), expires: NOW + H }, { ...ent('new'), expires: NOW + 9 * H }]); c.env('weather', { tempC: 3 }, NOW, 'observed', NOW + H); c.env('tide', { levelMsl: 341 }, NOW); } }, one = new Runner(a, new Store(), db, {} as NodeJS.ProcessEnv); await one.tick(); one.stop();
    vi.setSystemTime(NOW + 2 * H); const s = new Store(), two = new Runner(a, s, db, {} as NodeJS.ProcessEnv); two.start(); two.stop(); expect([...s.entities.keys()]).toEqual(['new']); expect([...s.envs.keys()]).toEqual(['tide']); expect(s.health.get('x')).toMatchObject({ state: 'stale', lastSuccess: NOW }); db.close();
  });
});

// the International Space Station as CelesTrak writes it
const iss = (at = NOW) => ({ OBJECT_NAME: 'ISS (ZARYA)', NORAD_CAT_ID: 25544, EPOCH: new Date(at - H).toISOString().slice(0, -1), MEAN_MOTION: 15.4999616, ECCENTRICITY: 0.0006647, INCLINATION: 51.6324, RA_OF_ASC_NODE: 72.1812, ARG_OF_PERICENTER: 167.1757, MEAN_ANOMALY: 192.9402, BSTAR: 0.0002 });
const plane = { hex: 'c0ffee', flight: 'ACA123  ', lat: AIR.lat, lon: AIR.lon, alt_baro: 9000, gs: 250, track: 90, seen_pos: 1, t: 'B738' };
const quake = (id: string, mag: number | null) => ({ id, properties: { mag, place: 'Somewhere', time: NOW - H, type: 'earthquake', url: 'https://example.org/' }, geometry: { coordinates: [lon, lat, 5] } });
const bird = { speciesCode: 'baleag', comName: 'Bald Eagle', sciName: 'Haliaeetus leucocephalus', locId: 'L1', locName: 'A park', obsDt: '2026-12-28 10:00', lat, lng: lon }, SEA = CITY.sea ? { lat: (CITY.sea[0] + CITY.sea[2]) / 2, lon: (CITY.sea[1] + CITY.sea[3]) / 2 } : CITY.center;
const ship = { geometry: { coordinates: [SEA.lon, SEA.lat] }, properties: { kind: 'vessel', mmsi: 316001234, seen: NOW - MIN, name: 'EXAMPLE', type: 70, length: 80, beam: 12, sog: 4, cog: 90, heading: 90 } };
const asteroid = { count: 1, fields: ['des', 'cd', 'dist', 'v_rel', 'h', 't_sigma_f'], data: [['2026 AB', '2026-Dec-30 10:00', '0.002', '9.1', '25', '< 00:01']] };
const newt = { id: 7, quality_grade: 'research', time_observed_at: new Date(NOW - H).toISOString(), location: `${lat},${lon}`, taxon: { name: 'Taricha granulosa', preferred_common_name: 'Rough-skinned Newt', iconic_taxon_name: 'Amphibia' }, photos: [] };

interface Case { id: string; file: string; /** the name of the key it needs */ key?: string; good: Answer; shows: 'entities' | 'events'; most: number }
const CASES: Case[] = [
  { id: 'aircraft', file: ENGINE + 'air/aircraft.ts', good: { json: { now: NOW, aircraft: [plane] } }, shows: 'entities', most: 33e3 },
  { id: 'usgs-earthquakes', file: ENGINE + 'science/earth.ts', good: { json: { features: [quake('a', 3.1)] } }, shows: 'events', most: 20e3 },
  { id: 'jpl-close-approaches', file: ENGINE + 'science/sky.ts', good: { json: asteroid }, shows: 'events', most: 20e3 },
  { id: 'inaturalist', file: ENGINE + 'science/wildlife.ts', good: { json: { total_results: 1, results: [newt] } }, shows: 'entities', most: 40e3 },
  { id: 'ebird', file: ENGINE + 'science/wildlife.ts', key: 'EBIRD_API_KEY', good: { json: [bird] }, shows: 'entities', most: 20e3 },
  { id: 'openwaters', file: ENGINE + 'sea/ais.ts', good: { json: { type: 'FeatureCollection', features: [ship] } }, shows: 'entities', most: 20e3 },
  { id: 'aishub', file: ENGINE + 'sea/ais.ts', key: 'AISHUB_USERNAME', good: { json: [{ ERROR: false }, [{ MMSI: 316001234, TIME: new Date(NOW - MIN).toISOString(), LONGITUDE: SEA.lon, LATITUDE: SEA.lat, SOG: 4, COG: 90, HEADING: 90, NAME: 'EXAMPLE', TYPE: 70, A: 60, B: 20, C: 6, D: 6 }]] }, shows: 'entities', most: 20e3 },
];
const BAD: [string, (good: Answer) => Answer][] = [
  ['no connection', () => 'down'], ['no answer', () => 'silent'], ['an answer that never ends', () => 'drip'], ['"busy"', () => 503], ['a web page that says it is down', () => HTML],
  ['an error in place of the data, sent as a success', () => ({ json: { error: { code: 500, message: 'Internal error' } } })], ['nothing at all', () => ({ text: '' })], ['half an answer', (g) => ({ text: JSON.stringify((g as { json: unknown }).json).slice(0, 60) })],
];
describe.each(CASES)('$id', (c) => {
  it.each(BAD)('keeps what it had on %s, and says that it failed', async (_, bad) => {
    const n = net(() => c.good, NOW), f = await feed(c.file, c.id, c.key ? { [c.key]: 'k' } : {}); await f.poll(); expect(f.r.health.state).toBe('ok'); const had = [...f.s[c.shows].keys()]; expect(had).toHaveLength(1);
    // (aircraft: past its pause between two requests to the second provider)
    f.later(1000); n.say = () => bad(c.good); expect(await f.poll()).toBeLessThanOrEqual(c.most + 1000); expect(f.r.health).toMatchObject({ state: 'stale', failures: 1 }); expect(f.r.health.error).toBeTruthy(); expect([...f.s[c.shows].keys()]).toEqual(had);
  });
});

describe('a feed that stays connected (aisstream)', () => {
  /** a socket that does what the test says, in place of the real one */
  const connect = async () => {
    const { EventEmitter } = await import('node:events'); class Socket extends EventEmitter { static last: Socket; sent: string[] = []; constructor() { super(); Socket.last = this; } send(m: string) { this.sent.push(m); } terminate() {} }
    vi.doMock('ws', () => ({ default: Socket })); net(() => 'down', NOW); const f = await feed(ENGINE + 'sea/ais.ts', 'aisstream', { AISSTREAM_API_KEY: 'k' }); vi.doUnmock('ws'); const over = f.r.tick(); return { f, over, ws: Socket.last };
  };
  const word = { MessageType: 'PositionReport', MetaData: { MMSI: 316001234, ShipName: 'EXAMPLE' }, Message: { PositionReport: { Valid: true, Latitude: SEA.lat, Longitude: SEA.lon, Sog: 4, Cog: 90, TrueHeading: 90, NavigationalStatus: 0 } } };
  it('gives up after five minutes of silence, and connects again', async () => {
    const { f, over, ws } = await connect(); ws.emit('open'); ws.emit('message', JSON.stringify(word)); expect(f.s.health.get('aisstream')!.state).toBe('ok'); await vi.advanceTimersByTimeAsync(4 * MIN); expect(f.r.health.failures).toBe(0);
    await vi.advanceTimersByTimeAsync(MIN + 3e3); await over; expect(f.r.health.error).toMatch(/no AIS messages for 5 minutes/); expect(vi.getTimerCount()).toBeGreaterThan(0); f.r.stop();
  });
  it.each([['refuses the connection', 'error', new Error('401'), /401/], ['hangs up', 'close', 1006, /closed \(1006\) before accepting/], ['answers with an error', 'message', '{"error":"Api Key Is Not Valid"}', /Not Valid/]] as const)('says so when the source %s', async (_, event, what, why) => {
    const { f, over, ws } = await connect(); ws.emit(event, what); await over; expect(f.r.health).toMatchObject({ failures: 1, state: 'error' }); expect(f.r.health.error).toMatch(why); f.r.stop();
  });
  it('is not upset by a message that is not one', async () => { const { f, over, ws } = await connect(); ws.emit('message', '<html>'); expect(f.r.health.state).toBe('starting'); ws.emit('message', '{}'); expect(f.r.health.failures).toBe(0); f.r.stop(); await over; });
});

describe('aircraft', () => {
  it('come from the second provider when the first answers with something else', async () => {
    const n = net((u) => (/adsb\.fi/.test(u) ? { json: { error: 'no' } } : { json: { now: NOW, ac: [plane] } }), NOW), f = await feed(ENGINE + 'air/aircraft.ts', 'aircraft'); await f.poll(); expect(n.asked.map((u) => new URL(u).host).slice(0, 2)).toEqual(['opendata.adsb.fi', 'api.adsb.lol']); expect(f.r.health.state).toBe('ok'); expect(f.s.entities.size).toBe(1);
  });
  it('are none when the sky is empty, and that is no fault', async () => { net(() => ({ json: { now: NOW, aircraft: [] } }), NOW); const f = await feed(ENGINE + 'air/aircraft.ts', 'aircraft'); await f.poll(); expect(f.r.health.state).toBe('ok'); expect(f.s.entities.size).toBe(0); });
  it('do not hang in the air when both providers repeat an old answer', async () => {
    const n = net(() => ({ json: { now: NOW, aircraft: [plane] } }), NOW), f = await feed(ENGINE + 'air/aircraft.ts', 'aircraft'); await f.poll(); expect(f.s.entities.size).toBe(1); f.later(20 * MIN); await f.poll(); expect(f.s.entities.size).toBe(0); expect(f.r.health.error).toMatch(/20 minutes old/); expect(n.asked.length).toBeGreaterThan(1);
  });
});

describe('satellites', () => {
  const env = (s: { envs: Map<string, { value: unknown }> }) => (s.envs.get('satellites')?.value as { tracked: number } | undefined)?.tracked, db = async () => new (await import('../server/src/core/db.ts')).Db(':memory:');
  it('go on moving on the orbits already held when a new list cannot be had, for as long as those are good', async () => {
    const n = net(() => ({ json: [iss()] }), NOW), f = await feed(ENGINE + 'science/sky.ts', 'celestrak'); await f.poll(); expect(env(f.s)).toBe(1); const asked = n.asked.length;
    n.say = () => 'down'; f.later(7 * H); await f.poll(); expect(f.r.health.state).toBe('ok'); expect(env(f.s)).toBe(1); expect(n.asked.length).toBe(asked + 1); f.later(MIN); await f.poll(); expect(n.asked.length).toBe(asked + 1);   // not asked again for an hour
    f.later(5 * 24 * H); await f.poll(); expect(f.r.health.failures).toBe(1); expect(f.r.health.error).toBeTruthy();
  });
  it('are asked for again soon after an answer without any, which is not kept for six hours', async () => {
    const d = await db(), n = net(() => ({ json: [] }), NOW), f = await feed(ENGINE + 'science/sky.ts', 'celestrak', {}, d); await f.poll(); expect(f.r.health.error).toMatch(/no fresh/); n.say = () => ({ json: [iss()] }); f.later(2 * MIN); await f.poll(); expect(f.r.health.state).toBe('ok'); expect(env(f.s)).toBe(1); d.close();
  });
});

it('keeps the large earthquakes far away when only their list fails, says so, and still tells of the near ones', async () => {
  const far = { ...quake('far', 7.2), geometry: { coordinates: [lon > 0 ? lon - 170 : lon + 170, 0, 30] } }, list = (...l: object[]): Answer => ({ json: { features: l } }), ids = (f: Awaited<ReturnType<typeof feed>>) => [...f.s.events.keys()].map((k) => k.split(':')[1]).sort();
  for (const bad of ['down', 'drip', 503, HTML, { json: { error: { code: 500 } } }] as Answer[]) {
    const n = net((u) => (/significant/.test(u) ? list(far) : list(quake('a', 3.1))), NOW), f = await feed(ENGINE + 'science/earth.ts', 'usgs-earthquakes'); await f.poll(); expect(ids(f)).toEqual(['a', 'far']); expect(f.r.health.state).toBe('ok');
    n.say = (u) => (/significant/.test(u) ? bad : list(quake('a', 3.1), quake('b', 2.5))); await f.poll(); expect(ids(f)).toEqual(['a', 'b', 'far']); expect(f.r.health).toMatchObject({ state: 'stale', failures: 1 }); expect(f.r.health.error).toBeTruthy();
    f.later(72 * H); await f.poll(); expect(ids(f)).toEqual(['a', 'b']);   // its own end, three days after it happened
    n.say = (u) => (/significant/.test(u) ? list() : list(quake('a', 3.1))); await f.poll(); expect(ids(f)).toEqual(['a']); expect(f.r.health).toMatchObject({ state: 'ok', failures: 0 }); restore();
  }
});
it('gives no magnitude to an earthquake that has none yet', async () => { net((u) => ({ json: { features: /significant/.test(u) ? [] : [quake('a', 3.1), quake('b', null)] } }), NOW); const f = await feed(ENGINE + 'science/earth.ts', 'usgs-earthquakes'); await f.poll(); expect([...f.s.events.keys()]).toEqual(['usgs-earthquakes:a']); });
it('has no asteroid when none is coming, and that is no fault', async () => { net(() => ({ json: { signature: {}, count: 0 } }), NOW); const f = await feed(ENGINE + 'science/sky.ts', 'jpl-close-approaches'); await f.poll(); expect(f.r.health.state).toBe('ok'); });
