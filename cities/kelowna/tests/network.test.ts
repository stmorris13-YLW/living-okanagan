// How the valley connects: the layers of bake/network.mjs, the figures its tour tells, and that no script wipes out another's layers.
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CITY } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { nameOf, widthOf, type OverlayInfo } from '../../../web/src/live/overlays.ts';
// @ts-expect-error: a script without types
import { put } from '../bake/overlays.mjs';
// @ts-expect-error: a script without types
import { alike, apart, between, inside, near, once, sorted, thin, timetable } from '../bake/network.mjs';

const O = fileURLToPath(new URL('../static/city/o/', import.meta.url)), read = (f: string, dir = O) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
type Line = [number, number][];
const pts = (l: number[]): Line => Array.from({ length: l.length / 2 }, (_, i) => [l[2 * i]!, l[2 * i + 1]!]), lines = (id: string): Line[] => read(`net-${id}.json`).lines.map(pts);
const km = (ls: Line[]) => ls.reduce((t, p) => t + p.slice(1).reduce((u, q, i) => u + Math.hypot(q[0] - p[i]![0], q[1] - p[i]![1]), 0), 0) / 1000;
const net = read('network.json') as { days: Record<string, string>; systems: { id: string; from: string; to: string; airport: Record<string, Record<string, number>>; routes: { id: string; number: string; trips: Record<string, number> }[] }[]; pairs: { between: [string, string]; routes: string[]; weekday: number[]; saturday: number[]; sunday: number[] }[] };
const pair = (a: string, b: string) => net.pairs.find((p) => p.between.includes(a) && p.between.includes(b))!, day = (a: string, b: string) => { const p = pair(a, b); return [p.weekday, p.saturday, p.sunday]; };
/** how near a layer comes to a place */
const off = (id: string, [lat, lon]: readonly [number, number]) => { const seen = [50, 100, 200, 400, 800, 1600].find((r) => { const n = near(r); for (const l of lines(id)) n.add(l); return n.has([toX(lon), -toZ(lat)]); }); return seen ?? Infinity; };
const PLACE = { vernon: [50.267, -119.272], bridge: [49.8803, -119.5105], peachland: [49.774, -119.736], summerland: [49.603, -119.666], lumby: [50.2505, -118.968], bigWhiteTurn: [49.757721, -119.126135] } as const;

describe('the layers of what joins the towns', () => {
  it('are off until asked for, stand together, and say how each is known and from when', () => {
    const l = read('meta.json').overlays.filter((o: { id: string }) => o.id.startsWith('net-')); expect(l).toHaveLength(9);
    for (const o of l) { expect(o.group).toBe('Streets'); expect(o.note, o.id).toMatch(o.id.startsWith('net-bus') ? /scheduled/ : /^mapped/); if (o.id !== 'net-bus-no-sunday') expect(o.note, o.id).toMatch(/\b20\d\d\b/); expect(o.color).toMatch(/^#[0-9a-f]{6}$/); }
  });
  it('lie on the map, and the highways reach its edge north, south, east and west', () => {
    const [w, e, s, n] = [toX(CITY.bounds.west), toX(CITY.bounds.east), -toZ(CITY.bounds.south), -toZ(CITY.bounds.north)];
    for (const id of ['highways', 'bus-kelowna', 'bus-vernon', 'bus-south', 'bus-sunday', 'bus-no-sunday', 'railtrails']) for (const [x, y] of lines(id).flat()) expect(x > w - 60 && x < e + 60 && y > s - 60 && y < n + 60, `${id} ${x}, ${y}`).toBe(true);
    const h = lines('highways').flat() as Line; expect([Math.min(...h.map((p) => p[0])) - w, e - Math.max(...h.map((p) => p[0])), Math.min(...h.map((p) => p[1])) - s, n - Math.max(...h.map((p) => p[1]))].every((d) => d < 2)).toBe(true); expect(km(lines('highways'))).toBeGreaterThan(250);
  });
  it('go where the roads and the buses go', () => {
    for (const p of [PLACE.bridge, PLACE.peachland, PLACE.bigWhiteTurn]) expect(off('highways', p)).toBeLessThanOrEqual(400);
    expect(off('bus-kelowna', PLACE.bridge)).toBeLessThanOrEqual(100); expect(off('bus-vernon', PLACE.lumby)).toBeLessThanOrEqual(800); expect(off('bus-kelowna', PLACE.summerland)).toBe(Infinity); expect(off('bus-vernon', PLACE.bridge)).toBe(Infinity); expect(off('bus-south', PLACE.vernon)).toBe(Infinity);
  });
  it('show the gap of a Sunday, and never both on one road', () => {
    expect(off('bus-sunday', PLACE.bridge)).toBeLessThanOrEqual(100); expect(off('bus-sunday', PLACE.vernon)).toBeLessThanOrEqual(800); for (const p of [PLACE.summerland, PLACE.lumby]) { expect(off('bus-sunday', p)).toBe(Infinity); expect(off('bus-no-sunday', p)).toBeLessThanOrEqual(800); }
    const n = near(280); for (const l of lines('bus-sunday')) n.add(l); for (const l of lines('bus-no-sunday')) for (const q of l.slice(1, -1)) expect(n.has(q), String(q)).toBe(false);
  });
  it('take the rail trail from its own file, without the piece that is not open', () => {
    const own = read('../tours/okanagan-rail-trail.json') as { open: number[][]; gap: number[][] }, flat = (l: number[]) => pts(l).map(([x, z]): [number, number] => [x, -z]), mine = lines('railtrails').slice(0, 2);
    mine.forEach((l, i) => { const o = flat(own.open[i]!); expect([l[0], l.at(-1)]).toEqual([o[0], o.at(-1)]); expect(km([l])).toBeCloseTo(km([o]), 0); const n = near(10); n.add(o); for (const q of l) expect(n.has(q)).toBe(true); });
    const g = flat(own.gap[0]!), n = near(20); for (const l of lines('railtrails')) n.add(l); expect(n.has(g[Math.floor(g.length / 2)]!)).toBe(false);
  });
});

describe('what each line is', () => {
  type F = { lines?: number[][]; points?: number[]; who: number[][]; list: { n: string; r?: [string, string]; per?: number[] }[] }; const file = (id: string) => read(`net-${id}.json`) as F, IDS = ['highways', 'bus-kelowna', 'bus-vernon', 'bus-south', 'bus-sunday', 'bus-no-sunday', 'railtrails', 'airports', 'nodes'];
  it('is said of every line and every dot, by things that are in the list', () => {
    for (const id of IDS) { const f = file(id); expect(f.who, id).toHaveLength(f.lines?.length ?? f.points!.length / 2); for (const w of f.who) { expect(w.length, id).toBeGreaterThan(0); for (const k of w) expect(f.list[k]?.n, id).toBeTruthy(); } }
    expect(new Set(file('highways').list.map((t) => t.n))).toEqual(new Set(['6', '33', '97', '97A', '97C'])); expect(file('railtrails').list.map((t) => t.n)).toEqual(['Okanagan Rail Trail', 'Kettle Valley Rail Trail']);
  });
  it('has the number of buses that the count has, for each route', () => {
    const count = new Map(net.systems.flatMap((s) => s.routes.map((r) => [r.number, Object.values(r.trips)] as const))); let n = 0;
    for (const id of ['bus-kelowna', 'bus-vernon', 'bus-south', 'bus-sunday', 'bus-no-sunday']) for (const t of file(id).list) { expect(t.per, `${id} ${t.n}`).toEqual(count.get(t.n)); n++; if (id === 'bus-sunday') expect(t.per![2]).toBeGreaterThan(0); } expect(n).toBeGreaterThan(20);
  });
  it('names the routes where they go: three over the bridge, one of them only on weekdays, and none of Vernon there', () => {
    const over = (id: string) => { const f = file(id), set = new Set<string>(); f.lines!.forEach((l, i) => { const n = near(100); n.add(pts(l)); if (n.has([toX(PLACE.bridge[1]), -toZ(PLACE.bridge[0])])) for (const k of f.who[i]!) set.add(f.list[k]!.n); }); return [...set].sort(); };
    expect(over('bus-kelowna')).toEqual(['97']); expect(over('bus-south')).toEqual(['70']); expect(over('bus-vernon')).toEqual([]); expect(over('bus-sunday')).toEqual(['97']); expect(over('highways')).toEqual(['97']);
  });
  it('is drawn beside the others, each system in a place of its own, and only what comes from a timetable is broken', () => {
    const l = read('meta.json').overlays.filter((o: { id: string }) => o.id.startsWith('net-') && !/airports|nodes/.test(o.id)) as { id: string; slot: number; dash?: boolean }[], at = (id: string) => l.find((o) => o.id === 'net-' + id)!.slot;
    for (const o of l) expect(!!o.dash, o.id).toBe(o.id.startsWith('net-bus')); expect(new Set(['highways', 'bus-kelowna', 'bus-vernon', 'bus-south', 'bus-sunday', 'bus-no-sunday'].map(at)).size).toBe(6);
  });
  it('runs the way the line beside it runs, so that beside it is the same side of it', () => {
    const a: [Line, unknown][] = [[[[0, 0], [0, 1000]], []]], b: [Line, unknown][] = [[[[20, 900], [20, 100]], []], [[[5000, 900], [5000, 0]], []]]; alike([a, b]); expect(a[0]![0][0]).toEqual([0, 0]); expect(b[0]![0][0]).toEqual([20, 100]); expect(b[1]![0][0]).toEqual([5000, 0]);
  });
  it('is cut where the routes along it change, and not at a mere crossing', () => {
    const line: Line = [[0, 0], [4000, 0]], n = (l: Line) => { const q = near(45); q.add(l); return q; }; const got = sorted([line], [['a', n(line)], ['b', n([[2000, 0], [4000, 0]])], ['x', n([[1000, -500], [1000, 500]])]]) as [Line, string[]][];
    expect(got.map(([, w]) => w)).toEqual([['a'], ['a', 'b']]); expect(got[0]![0].at(-1)![0]).toBeGreaterThan(1900); expect(got[0]![0].at(-1)![0]).toBeLessThan(2050); expect(got.at(-1)![0].at(-1)).toEqual([4000, 0]);
  });
  it('tells whole lines apart by their width too, and holds what is about a Sunday to its day', () => {
    const l = read('meta.json').overlays as (OverlayInfo & { id: string })[], of = (id: string) => l.find((o) => o.id === 'net-' + id)!; expect(widthOf(of('highways'))).toBeGreaterThanOrEqual(2 * widthOf(of('railtrails'))); expect([of('bus-sunday').day, of('bus-no-sunday').day, of('bus-kelowna').day]).toEqual([2, 0, undefined]);
  });
  /** a point every 50 m or so along a line */
  const walk = (l: number[]) => { const out: [number, number][] = []; for (let i = 0; i + 3 < l.length; i += 2) { const n = Math.ceil(Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]) / 50) || 1; for (let k = 0; k <= n; k++) out.push([l[i] + ((l[i + 2] - l[i]) * k) / n, l[i + 1] + ((l[i + 3] - l[i + 1]) * k) / n]); } return out; };
  it('never says "weekdays only" of a bus that runs on a Saturday, nor "no Sunday bus" where one runs', () => {
    const o = (read('meta.json').overlays as OverlayInfo[]).find((q) => q.id === 'net-bus-no-sunday')!, f = file('bus-no-sunday'); for (const w of f.who!) { const n = nameOf(o, w.map((k) => ({ n: f.list[k].n }))); expect(n).toMatch(/^No Sunday bus here: bus(es)? \d/); expect(n).not.toMatch(/weekday/i); }
    const run = file('bus-sunday').lines!.flatMap((l) => walk(l)); let near = Infinity; for (const l of f.lines!) for (const [x, y] of walk(l)) for (const [a, b] of run) near = Math.min(near, Math.hypot(a - x, b - y)); expect(near).toBeGreaterThan(200);
  });
  it('has ten exchanges at most, and the bridge where it is', () => { const f = file('nodes'), i = f.list.findIndex((t) => /Bridge/.test(t.n)); expect(f.points!.slice(2 * i, 2 * i + 2).map((v, k) => Math.abs(v - (k ? -toZ(PLACE.bridge[0]) : toX(PLACE.bridge[1]))) < 600)).toEqual([true, true]); expect(f.list.length).toBeLessThanOrEqual(10); });
});

describe('the count of buses', () => {
  it('keeps the three timetables apart, though they share numbers', () => {
    expect(net.systems.map((s) => [s.id, s.routes.map((r) => r.number)])).toEqual([['bct', ['22', '23', '97']], ['bct-vernon', ['1', '6', '60', '61', '90']], ['bct-south-okanagan', ['10', '20', '30', '40', '70']]]);
    for (const s of net.systems) for (const d of Object.values(net.days)) expect(s.from <= d && s.to >= d, `${s.id} ${d}`).toBe(true);
  });
  it('is the one docs/TRANSPORT-NETWORK.md has, for the days it counted', () => {
    const doc = readFileSync(new URL('../../../docs/TRANSPORT-NETWORK.md', import.meta.url), 'utf8'), rows = [...doc.matchAll(/^\| ([A-Z][a-z]+(?: [A-Z][a-z]+)?) and ([A-Z][a-z]+(?: [A-Z][a-z]+)?) \|(.+)\|$/gm)].filter((m) => /\d+ \/ \d+|\*\*0\*\*/.test(m[3]!)); expect(rows).toHaveLength(10);
    const two = (c: string) => { const m = c.match(/\d+/g)!.map(Number); return m.length > 1 ? m : [m[0]!, m[0]!]; };
    for (const m of rows) { const c = m[3]!.split('|'), up = (v: number[]) => [...v].sort((a, b) => a - b); expect(day(m[1]!, m[2]!).map(up), `${m[1]} and ${m[2]}`).toEqual([c[1]!, c[4]!, c[5]!].map((x) => up(two(x)))); }
  });
  it('is what the tour tells', () => {
    const t = read('../tours/tours.json').tours.find((q: { id: string }) => q.id === 'valley-connects'), say = (n: string): string => t.stops.find((s: { n: string }) => s.n === n).t, bus = say('By bus, on a weekday'), air = say('The airport'), gap = say('The weekend gap'), [k, v] = net.systems;
    const vk = pair('Vernon', 'Kelowna'), kw = pair('Kelowna', 'West Kelowna'), kp = pair('Kelowna', 'Penticton'); expect(bus).toContain(`${vk.weekday[0]} buses go from Vernon to UBC Okanagan, on Kelowna’s northern edge, ${kw.weekday[0]} from Kelowna to West Kelowna, and ${kp.weekday[0]} all the way`);
    expect(say('The bridge')).toContain(`${kw.weekday[0]} on a weekday, ${kw.saturday[0]} on a Saturday and ${kw.sunday[0]} on a Sunday`); expect(Math.abs(kw.weekday[0]! - kw.weekday[1]!)).toBeLessThan(2);
    expect(air).toContain(`${k!.airport.weekday!['23']} times on a weekday, both ways together, and ${k!.airport.saturday!['23']} times on a Saturday`); expect(k!.airport.sunday).toEqual({}); expect(v!.airport.sunday).toEqual({ 90: 5 }); expect(air).toContain('only the 90 stops, 5 times');
    expect(gap).toContain('from Kelowna to Penticton there is none all weekend'); expect(day('Kelowna', 'Penticton').slice(1)).toEqual([[0, 0], [0, 0]]); expect(pair('Summerland', 'Penticton').saturday[0]).toBeGreaterThan(0);
    for (const [a, b] of [['Vernon', 'Lumby'], ['Armstrong', 'Vernon'], ['Peachland', 'Summerland']]) expect(pair(a!, b!).sunday, b).toEqual([0, 0]); for (const [a, b] of [['Vernon', 'Kelowna'], ['Kelowna', 'West Kelowna'], ['West Kelowna', 'Peachland']]) expect(pair(a!, b!).sunday[0], b).toBeGreaterThan(0);
    expect(say('What is not shown')).toMatch(/long-distance buses.*shuttles/s); for (const s of t.stops) expect(s.l.length).toBeGreaterThan(0);
  });
});

describe('the script', () => {
  it('cuts a line at the edge of the map, each time it leaves', () => {
    expect(inside([[-5, 5], [15, 5], [15, 8], [5, 8]], [0, 0, 10, 10])).toEqual([[[0, 5], [10, 5]], [[10, 8], [5, 8]]]); expect(inside([[-5, -5], [-1, 20]], [0, 0, 10, 10])).toEqual([]);
  });
  it('draws a road once, and what leaves it', () => {
    const l = once([[[0, 0], [2000, 0]], [[0, 10], [1000, 10], [1000, 900]]]); expect(l).toHaveLength(2); expect(l[0]).toEqual([[0, 0], [2000, 0]]); expect(l[1]![0]![1]).toBeLessThan(60); expect(l[1]!.at(-1)).toEqual([1000, 900]);
    expect(thin([[0, 0], [50, 1], [100, 0]], 4)).toEqual([[0, 0], [100, 0]]); expect(apart([[[0, 0], [100, 0]]], 40)).toEqual([]);   // too short to show
  });
  it('counts a trip once for each two towns it serves, on the days it runs', () => {
    const at = (x: number) => ({ lon: CITY.center.lon + x, lat: CITY.center.lat }), town = ([x]: [number, number]) => (x < 1000 ? 'A' : x > 5000 ? 'B' : undefined), stop = (id: string, x: number) => `${id},${id},${at(x).lat},${at(x).lon}`;
    const files = {
      'feed_info.txt': 'feed_start_date,feed_end_date\n20270101,20270201', 'routes.txt': 'route_id,route_short_name,route_long_name\nr,1,Line\ns,88,School', 'calendar.txt': 'service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nw,1,1,1,1,1,0,0,20270101,20270201',
      'calendar_dates.txt': 'service_id,date,exception_type\ne,20270116,1', 'stops.txt': `stop_id,stop_name,stop_lat,stop_lon\n${stop('a', 0)}\n${stop('a2', 0.005)}\n${stop('b', 0.1)}`, 'trips.txt': 'route_id,service_id,trip_id,shape_id\nr,w,t1,\nr,w,t2,\nr,e,t3,\ns,w,t4,',
      'stop_times.txt': 'trip_id,stop_id,stop_sequence\nt1,b,3\nt1,a,1\nt1,a2,2\nt2,b,1\nt2,a,2\nt3,a,1\nt3,b,2\nt4,a,1\nt4,b,2', 'shapes.txt': 'shape_id,shape_pt_sequence,shape_pt_lon,shape_pt_lat' };
    const t = timetable(files, town), l = between(t); expect(t.on('20270113').map((x: { pairs: string[] }) => x.pairs)).toEqual([['A>B'], ['B>A'], ['A>B']]); expect(t.on('20270117')).toEqual([]);
    expect(l).toEqual([{ id: 'r', number: '1', name: 'Line', trips: { weekday: 2, saturday: 1, sunday: 0 }, towns: ['A', 'B'] }]);   // a single school trip joins nothing
  });
});

describe('the list of layers', () => {
  const dirs: string[] = [], dir = () => { const d = mkdtempSync(join(tmpdir(), 'overlays-')); dirs.push(d); for (const o of read('meta.json').overlays) copyFileSync(join(O, o.id + '.json'), join(d, o.id + '.json')); copyFileSync(join(O, 'meta.json'), join(d, 'meta.json')); return d; };
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules(); for (const d of dirs.splice(0)) rmSync(d, { recursive: true }); });
  it('keeps the layers of the network when pipes.mjs has run, in their places, with a new version', async () => {
    const d = dir(), was = read('meta.json'), quiet = vi.spyOn(console, 'log').mockImplementation(() => {}); vi.stubEnv('OVERLAYS_DIR', d); vi.resetModules();
    vi.stubGlobal('fetch', async () => ({ json: async () => ({ features: [{ geometry: { paths: [[[-119.5, 49.88], [-119.49, 49.88]]] } }] }) }));
    // @ts-expect-error: a script without types
    await import('../bake/pipes.mjs'); quiet.mockRestore(); const now = read('meta.json', d);
    expect(now.overlays.map((o: { id: string }) => o.id)).toEqual(was.overlays.map((o: { id: string }) => o.id)); expect(now.overlays.slice(3)).toEqual(was.overlays.slice(3)); expect(now.overlays[0].note).toBe('1 km'); expect(now.v).not.toBe(was.v);
    for (const o of now.overlays.slice(3)) expect(readFileSync(join(d, o.id + '.json'), 'utf8'), o.id).toBe(readFileSync(join(O, o.id + '.json'), 'utf8')); expect(read('watermains.json', d).lines).toHaveLength(1);
  });
  it('keeps the pipes when a layer of the network is made again, and can begin with nothing', () => {
    const d = dir(), was = read('meta.json', d), quiet = vi.spyOn(console, 'log').mockImplementation(() => {}); put([{ id: 'net-airports', name: 'Airports', color: '#000000', note: 'new', points: [[1, 2]] }], d);
    const now = read('meta.json', d); expect(now.overlays).toHaveLength(was.overlays.length); expect(now.overlays.slice(0, 3)).toEqual(was.overlays.slice(0, 3)); expect(now.overlays.find((o: { id: string }) => o.id === 'net-airports').note).toBe('new'); expect(read('net-airports.json', d)).toEqual({ points: [1, 2] });
    rmSync(join(d, 'meta.json')); put([{ id: 'one', name: 'One', color: '#000000', note: '', lines: [[[0, 0], [9, 9]]] }], d); quiet.mockRestore(); expect(read('meta.json', d).overlays.map((o: { id: string }) => o.id)).toEqual(['one']);
  });
  it('changes its version when any file changes', () => { const d = dir(), quiet = vi.spyOn(console, 'log').mockImplementation(() => {}); put([], d); const a = read('meta.json', d).v; writeFileSync(join(d, 'sewers.json'), '{"lines":[]}'); put([], d); quiet.mockRestore(); expect(read('meta.json', d).v).not.toBe(a); });
});

it('every layer of the network has a record of its source, with licence and date', () => {
  const rec = JSON.parse(readFileSync(new URL('../registry/sources.json', import.meta.url), 'utf8')) as { id: string; shows?: string[]; license: string; asOf?: string; adapter: string }[];
  for (const o of read('meta.json').overlays.filter((q: { id: string }) => q.id.startsWith('net-'))) { const r = rec.filter((q) => q.shows?.includes('o:' + o.id)); expect(r.length, o.id).toBeGreaterThan(0); for (const q of r) { expect(q.license).toMatch(/Open/); expect(q.asOf).toMatch(/^20\d\d-\d\d-\d\d$/); } }
});
