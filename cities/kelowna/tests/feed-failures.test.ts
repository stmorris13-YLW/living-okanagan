import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { afterEach, describe, expect, it } from 'vitest';
import { feed, HTML, net, restore, type Answer } from '../../../tests/_feeds.ts';

/**
 * What each feed of the valley does when its source says nothing, is slow, or answers with something else (docs/FEED-FAILURES.md).
 * The good answers are what the sources sent on 29 December 2026, shortened; those marked "by hand" are written after their documentation.
 */
const SENT = JSON.parse(readFileSync(new URL('answers/2026-12-29.json', import.meta.url), 'utf8')), NOW = Date.parse(SENT.taken), MIN = 60e3, H = 3600e3;
const iso = (h: number) => new Date(NOW - h * H).toISOString(), ENGINE = new URL('../../../server/src/adapters/', import.meta.url).pathname, HERE = new URL('../adapters/', import.meta.url).pathname;

// by hand: a picture like the lightning grid's, clear but for one square near Kelowna
const png = (() => {
  const chunk = (k: string, d: Buffer) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(k, 4, 'latin1'); d.copy(b, 8); return b; }, w = 144, h = 142, head = Buffer.alloc(13), raw = Buffer.alloc((w * 4 + 1) * h);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6; raw[(w * 4 + 1) * 71 + 1 + 72 * 4 + 3] = 255;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
})();
// by hand, in the form of the Province's table of 23 December 2026 (mountain.test.ts)
const table = (v: number) => 'DATE(UTC),2F05P Mission Creek,2F19P Oyama Lake\n' + Array.from({ length: 200 }, (_, i) => `${iso(200 - i).slice(0, 13).replace('T', ' ')}:00,${v},${v}`).join('\n') + '\n';
const cam = { id: 127, name: 'Kelowna - N', caption: 'Highway 97 at Highway 33 in Kelowna, looking north on Highway 97.', orientation: 'N', elevation: 380, location: { coordinates: [-119.42108, 49.88928] }, is_on: true, should_appear: true, marked_stale: false, last_update_modified: iso(0.2), update_period_mean: 968, credit: '' };
const fire = { FIRE_NUMBER: 'K52767', FIRE_STATUS: 'Out of Control', INCIDENT_NAME: 'McDougall Creek', IGNITION_DATE: '2023-08-15Z', CURRENT_SIZE: 13970.4, LATITUDE: 49.95, LONGITUDE: -119.6 };
const alert = { geometry: { type: 'Polygon', coordinates: [[[-119.9, 49.3], [-118.7, 49.3], [-118.7, 50.5], [-119.9, 50.5], [-119.9, 49.3]]] }, properties: { alert_code: 'SFW', alert_type: 'warning', alert_name_en: 'snowfall warning', alert_text_en: 'Snow is coming.', feature_name_en: 'Okanagan Valley', feature_id: '1', publication_datetime: iso(1), event_end_datetime: iso(-20) } };
const notice = { id: 1, title: 'Canyon Trail closed', advisoryDate: iso(900), protectedAreas: [{ url: 'https://bcparks.ca/bear-creek-park/' }], eventType: { eventType: 'Trail closure' }, advisoryStatus: { code: 'PUB' } };

interface Case { id: string; file: string; good: (url: string) => Answer; /** what is on the map, or in the scene, after a good answer */ shows: 'entities' | 'events' | string; /** the longest one poll may take */ most: number; /** how long the last good result may be shown, in hours from the failure */ gone?: number }
const json = (v: unknown) => () => ({ json: v }), CASES: Case[] = [
  { id: 'transit-bct', file: ENGINE + 'transit/gtfs-rt.ts', good: (u) => (/vehicleupdates/.test(u) ? { bytes: Buffer.from(SENT.bct, 'base64') } : 503), shows: 'entities', most: 85e3, gone: 0.05 },
  { id: 'drivebc', file: HERE + 'roads/drivebc.ts', good: json(SENT.drivebc), shows: 'events', most: 20e3, gone: 0.51 },
  { id: 'drivebc-webcams', file: HERE + 'roads/cams.ts', good: json([cam, ...Array.from({ length: 120 }, (_, i) => ({ ...cam, id: 1000 + i, location: { coordinates: [-123.1, 49.3] } }))]), shows: 'entities', most: 20e3, gone: 3 },
  { id: 'wildfires-bc', file: HERE + 'env/wildfires.ts', good: (u) => ({ json: { features: /PNTS/.test(u) ? [{ properties: fire }] : [] } }), shows: 'events', most: 40e3, gone: 6.01 },
  { id: 'weather-now', file: HERE + 'env/weather.ts', good: (u) => (/items\/bc-48/.test(u) ? { json: SENT.page } : 503), shows: 'weather', most: 20e3, gone: 3 },
  { id: 'weather-stations', file: HERE + 'env/stations.ts', good: json(SENT.stations), shows: 'entities', most: 60e3, gone: 3 },
  { id: 'weather-alerts', file: HERE + 'env/alerts.ts', good: json({ features: [alert] }), shows: 'events', most: 20e3, gone: 2.01 },
  { id: 'bc-parks-notices', file: HERE + 'env/parks.ts', good: json({ data: [notice] }), shows: 'events', most: 20e3, gone: 6.01 },
  { id: 'air-quality-health', file: HERE + 'env/air.ts', good: json(SENT.air), shows: 'entities', most: 20e3, gone: 4 },
  { id: 'river-gauges', file: HERE + 'env/water.ts', good: json(SENT.gauges), shows: 'entities', most: 60e3, gone: 8 },
  { id: 'mountain-snow', file: HERE + 'env/mountain.ts', good: (u) => (/SD\.csv/.test(u) ? { text: table(75) } : /TA\.csv/.test(u) ? { text: table(-10) } : 503), shows: 'entities', most: 60e3, gone: 6.01 },
  { id: 'eccc-radar', file: HERE + 'env/radar.ts', good: () => ({ text: SENT.radar }), shows: 'radar', most: 20e3, gone: 1.5 },
  { id: 'eccc-lightning', file: HERE + 'env/radar.ts', good: (u) => (/GetMap/.test(u) ? { bytes: png } : { text: SENT.radar }), shows: 'lightning', most: 40e3, gone: 1 },
];
const half = (a: Answer): Answer => { const b = a === null || typeof a !== 'object' ? Buffer.alloc(0) : 'bytes' in a ? a.bytes : Buffer.from('text' in a ? a.text : 'json' in a ? JSON.stringify(a.json) : ''); return { bytes: b.subarray(0, Math.floor(b.length * 0.3)) }; };
/** everything that is not an answer, or not the answer to the question */
const BAD: [string, (good: Case['good']) => (u: string) => Answer][] = [
  ['no connection', () => () => 'down'], ['no answer', () => () => 'silent'], ['an answer that never ends', () => () => 'drip'], ['"busy"', () => () => ({ status: 503, headers: { 'retry-after': '30' } })],
  ['a web page that says it is down', () => () => HTML], ['an error in place of the data, sent as a success', () => () => ({ json: SENT.ogcError })], ['nothing at all', () => () => ({ text: '' })], ['half an answer', (g) => (u) => half(g(u))],
];

afterEach(restore);
describe.each(CASES)('$id', (c) => {
  const shown = (s: Awaited<ReturnType<typeof feed>>['s']) => (c.shows === 'entities' ? [...s.entities.keys()] : c.shows === 'events' ? [...s.events.keys()] : s.envs.get(c.shows)?.value ? [c.shows] : []);
  it.each(BAD)('keeps what it had on %s, says that it failed, and comes back by itself', async (why, bad) => {
    // (the snow table is oldest first, so half of it is a table without today)
    const n = net(c.good, NOW), f = await feed(c.file, c.id); await f.poll(); expect(f.r.health).toMatchObject({ state: 'ok', failures: 0 }); const had = shown(f.s); expect(had.length).toBeGreaterThan(0);
    n.say = bad(c.good); const took = await f.poll(); expect(took).toBeLessThanOrEqual(c.most + 1000);
    expect(f.r.health).toMatchObject({ state: 'stale', failures: 1 }); expect(f.r.health.error).toBeTruthy(); expect(shown(f.s)).toEqual(had); expect(f.s.health.get(c.id)!.state, why).toBe('stale');
    n.say = c.good; await f.poll(); expect(f.r.health).toMatchObject({ state: 'ok', failures: 0 }); expect(f.r.health.error).toBeUndefined(); expect(shown(f.s)).toEqual(had);
  });
  it('takes what it had off the map when it is too old', async () => {
    const n = net(c.good, NOW), f = await feed(c.file, c.id); await f.poll(); n.say = () => 'down'; await f.poll();
    f.later(c.gone! * H); expect(shown(f.s)).toEqual([]);
  });
});

describe('a source that answers, but not as it should', () => {
  it('leaves buses without a timetable as they are: numbered, only not named', async () => {
    net(CASES[0].good, NOW); const f = await feed(CASES[0].file, 'transit-bct'); await f.poll(); const names = [...f.s.entities.values()].map((e) => e.label); expect(names).toHaveLength(4); expect(names).toContain('97-KEL'); expect(f.r.health.state).toBe('ok');
  });
  it('does not call a bus feed live that has said the same for twenty minutes', async () => {
    net(CASES[0].good, NOW); const f = await feed(CASES[0].file, 'transit-bct'); await f.poll(); f.later(20 * MIN); await f.poll();
    expect(f.s.entities.size).toBe(0); expect(f.r.health).toMatchObject({ failures: 1 }); expect(f.r.health.error).toMatch(/positions are 2\d minutes old/);
  });
  it('takes a feed with no bus in it for a quiet night, even when its hour is old', async () => {
    const quiet = Buffer.from(SENT.bct, 'base64').subarray(0, 15); net((u) => (/vehicleupdates/.test(u) ? { bytes: quiet } : 503), NOW); const f = await feed(CASES[0].file, 'transit-bct'); f.later(5 * H); await f.poll(); expect(f.r.health).toMatchObject({ state: 'ok', failures: 0 });
  });
  it('takes old positions in a feed that is written now for parked buses', async () => {
    const now = Buffer.from(SENT.bct, 'base64'), hour = (t: number) => { let s = Math.round(t / 1000); for (let i = 10; i < 15; i++) { now[i] = (s % 128) | (i < 14 ? 128 : 0); s = Math.floor(s / 128); } }; expect(now[9]).toBe(0x18);   // the header's hour, five bytes
    hour(NOW + 5 * H); net((u) => (/vehicleupdates/.test(u) ? { bytes: now } : 503), NOW); const f = await feed(CASES[0].file, 'transit-bct'); f.later(5 * H); await f.poll(); expect(f.r.health).toMatchObject({ state: 'ok', failures: 0 }); expect(f.s.entities.size).toBe(0);
  });
  it('does not call it a fault when no bus is out: the feed says so, and when', async () => {
    const quiet = Buffer.from(SENT.bct, 'base64').subarray(0, 15); net((u) => (/vehicleupdates/.test(u) ? { bytes: quiet } : 503), NOW); const f = await feed(CASES[0].file, 'transit-bct'); await f.poll(); expect(f.r.health.state).toBe('ok'); expect(f.s.entities.size).toBe(0);
  });
  it('keeps the ice on the lakes when the snow is told and the cold is not', async () => {
    const c = CASES.find((x) => x.id === 'mountain-snow')!, n = net(c.good, NOW), f = await feed(c.file, c.id); await f.poll(); const frost = () => (f.s.envs.get('snow')!.value as { frost: [number, number][] }).frost, was = frost(); expect(was.length).toBe(2);
    n.say = (u) => (/SD\.csv/.test(u) ? { text: table(80) } : 'down'); await f.poll(); expect(f.r.health.state).toBe('ok'); expect(frost()).toEqual(was); const [s] = (f.s.envs.get('snow')!.value as any).stations; expect(s.depthM).toBe(0.8); expect(s.tempC).toBeUndefined();
  });
  it('shows no depth of snow that is older than the feed itself allows', async () => {
    const c = CASES.find((x) => x.id === 'mountain-snow')!, late = table(75).split('\n').slice(0, -11).join('\n'), n = net((u) => (/SD\.csv/.test(u) ? { text: late } : 503), NOW), f = await feed(c.file, c.id); await f.poll(); expect(f.s.entities.size).toBe(2); n.say = () => 'down'; f.later(2.5 * H); await f.poll(); expect(f.s.entities.size).toBe(0);
  });
  it('says nothing of the size of a fire that has none', async () => {
    net((u) => ({ json: { features: /PNTS/.test(u) ? [{ properties: { ...fire, CURRENT_SIZE: null } }] : [] } }), NOW); const f = await feed(HERE + 'env/wildfires.ts', 'wildfires-bc'); await f.poll(); const [e] = f.s.events.values(); expect(e.detail).not.toMatch(/hectares|NaN|null/); expect(e.props.hectares).toBeUndefined();
  });
  it('tells every page when a value is withdrawn, not only those opened later', async () => {
    const c = CASES.find((x) => x.id === 'weather-now')!; net(c.good, NOW); const f = await feed(c.file, c.id); await f.poll(); f.s.drain(); f.later(3 * H); expect(f.s.drain()!.env).toMatchObject([{ key: 'weather', value: null }, { key: 'skies', value: null }]); expect(f.s.snapshot().env!.find((e) => e.key === 'weather')!.value).toBeNull();
  });
});
