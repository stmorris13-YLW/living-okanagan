import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { cells, EDGE, furniture, mast, placer, SPORTS, STUFF, surfaces, type Court, type Diamond, type Oval, type Pad } from '../web/src/live/courts.ts';
import { DockShape, FLOATS, INLAND, lineOf, MARINA } from '../web/src/live/docks.ts';
import { bareName, far, hoodAt, isPublic, Outdoors, paved, sportWords, type OutdoorsFile } from '../web/src/live/outdoors.ts';
import { heights, namesAt, nearestTrail, partWay, pathsOf, rankOf, type Trail } from '../web/src/live/trails.ts';

const flat = () => 100, tennis: Pad = ['tennis', 0, 0, 0, 72, 36, 2, 1, 1, 23.8, 11, 0], ball: Diamond = ['softball', 10, 20, 45, 80, 18.3, 1], track: Oval = ['track', 0, 0, 0, 178, 99, 8, 1];
const of = (c: Court, k: number) => furniture(c).filter((b) => b[7] === k);

describe('courts', () => {
  it('turns along and across into east and south', () => {
    const north = placer(5, 7, 0), east = placer(5, 7, 90), near = (p: [number, number], x: number, z: number) => { expect(p[0]).toBeCloseTo(x); expect(p[1]).toBeCloseTo(z); };
    near(north(10, 0), 5, -17); near(north(0, 10), 15, -7); near(east(10, 0), 15, -7); near(east(0, 10), 5, 3);
  });
  it('shares an outline evenly', () => { expect(cells(tennis)).toEqual([[-18, 0], [18, 0]]); expect(cells(['pickleball', 0, 0, 0, 40, 20, 2, 2, 0, 13, 6, 0]).length).toBe(4); });
  it('stands one net and two posts on each court, inside a fence', () => {
    expect(of(tennis, STUFF.net).length).toBe(2); expect(of(tennis, STUFF.dark).length).toBe(4); expect(of(tennis, STUFF.fence).length).toBe(4);
    for (const [x, z] of of(tennis, STUFF.net)) { expect(Math.abs(x)).toBeLessThan(18); expect(Math.abs(z)).toBeCloseTo(18); }
  });
  it('lays a net across the length of its own court, also where the courts lie across the outline', () => {
    const [n] = of(tennis, STUFF.net), [m] = of([...tennis.slice(0, 8), 0, ...tennis.slice(9)] as Pad, STUFF.net);   // [.., length, height, width]
    expect(n[4]).toBeGreaterThan(11); expect(n[6]).toBeLessThan(0.1); expect(m[6]).toBeGreaterThan(11); expect(m[4]).toBeLessThan(0.1);
  });
  it('gives half a basketball court one hoop, and a whole one two', () => { const c = (f: number): Pad => ['basketball', 0, 0, 0, 28, 15, 1, 1, 0, 26, 14, f]; expect(of(c(2), STUFF.ring).length).toBe(1); expect(of(c(0), STUFF.ring).length).toBe(2); });
  it('has lamps only where the map says it is lit', () => { expect(of(tennis, STUFF.lamp).length).toBe(0); expect(of([...tennis.slice(0, 11), 1] as Pad, STUFF.lamp).length).toBe(4); expect(of(ball, STUFF.lamp).length).toBe(4); expect(of(track, STUFF.lamp).length).toBe(4); });
  it('puts floodlights where a list has them, and only there', () => {
    const known: Diamond = ['softball', 0, 0, 45, 80, 18.3, 5]; expect(of(known, STUFF.lamp).length).toBe(0); expect(of([...tennis.slice(0, 11), 5] as Pad, STUFF.lamp).length).toBe(0);
    const [post, lamp] = mast([40, 100], [known]); expect([post[0], post[1]]).toEqual([40, -100]); expect(post[5]).toBe(18); expect(lamp[2]).toBe(18);
    const [a, b] = placer(0, 0, 45)(36, 0), way = Math.atan2(b + 100, a - 40); expect(lamp[3]).toBeCloseTo(way);   // towards the field
  });
  it('fences a field all round where that is known, from the foul lines round the outfield', () => {
    const open: Diamond = ['softball', 0, 0, 0, 80, 18.3, 0], round = of([...open.slice(0, 6), 16] as Diamond, STUFF.fence), more = round.slice(5); expect(round.length).toBe(of(open, STUFF.fence).length + 14); expect(more.length).toBe(14);
    const arc = more.slice(2).map(([x, z]) => Math.hypot(x, z)); for (const r of arc) { expect(r).toBeGreaterThan(77); expect(r).toBeLessThan(79.5); } expect(Math.min(...more.slice(2).map(([, z]) => -z))).toBeGreaterThan(50);
  });
  it('puts the backstop behind home plate', () => { const [b] = of(ball, STUFF.fence), away = (b[0] - 10) * Math.SQRT1_2 + (-b[1] - 20) * Math.SQRT1_2; expect(away).toBeLessThan(-4); });
  it('covers the ground a little past the outline, on the land, facing up', () => {
    const s = surfaces([tennis], (x) => 100 + x * 0.01), xs = s.P.filter((_, i) => i % 3 === 0), zs = s.P.filter((_, i) => i % 3 === 2);
    expect(Math.max(...xs)).toBeCloseTo(18 + EDGE); expect(Math.max(...zs)).toBeCloseTo(36 + EDGE); for (let i = 0; i < s.P.length; i += 3) expect(s.P[i + 1]).toBeCloseTo(100.12 + s.P[i] * 0.01);
    for (let i = 0; i < s.I.length; i += 3) { const p = (k: number) => s.P.slice(s.I[i + k] * 3, s.I[i + k] * 3 + 3), [a, b, c] = [p(0), p(1), p(2)]; expect((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])).toBeGreaterThan(0); }
  });
  it('tells the shader how many courts there are, and which way they lie', () => { const m = Math.floor(surfaces([tennis], flat).B[1] + 0.5), j = Math.floor(m / 128), i = Math.floor((m - j * 128) / 2); expect([i, j, m % 2]).toEqual([2, 1, 1]); });
  it('leaves out a sport it cannot draw', () => expect(surfaces([['curling', ...tennis.slice(1)] as Pad], flat).P.length).toBe(0));
});

describe('docks', () => {
  const dock = (flags: number) => { const s = new DockShape(); s.dock([flags, 20, 0, 0, 0, 300, 100, 0], 342); return s; }, tops = (s: DockShape) => s.lv.flatMap((v, i) => (i % 3 === 2 && (v === 0 || v === 4) ? [s.at[i]] : []));   // lv and at both go by threes: the kind stands where z does
  it('unpacks steps of a decimetre', () => expect(lineOf([0, 20, 100, 200, 10, 0, 0, -50])).toEqual([[10, 20], [11, 20], [11, 15]]));
  it('stands on piles above a lake, lower on a small one, and floats lower still', () => {
    const top = (f: number) => { const s = dock(f); let y = -9; for (let i = 0; i < s.lv.length; i += 3) if (s.lv[i + 2] === 0 || s.lv[i + 2] === 4) y = Math.max(y, s.at[i + 1]); return y; };
    expect(top(0)).toBe(1); expect(top(INLAND)).toBe(0.7); expect(top(FLOATS)).toBe(0.45); expect(tops(dock(0)).length).toBeGreaterThan(0);
  });
  it('marks what goes up and down with the water: the deck of a floating dock, never its piles', () => { const s = dock(FLOATS | MARINA); for (let i = 0; i < s.lv.length; i += 3) { expect(s.lv[i]).toBe(342); expect(s.lv[i + 1]).toBe(s.lv[i + 2] === 2 ? 0 : 1); } });
  it('is as wide as the map says, corner included, with nothing out of place', () => { const s = dock(0); expect(s.at.every(Number.isFinite)).toBe(true); let w = 0; for (let i = 0; i < s.lv.length; i += 3) if (s.lv[i + 2] === 0) w = Math.max(w, -s.at[i]); expect(w).toBeCloseTo(1); expect(Math.max(...s.ix)).toBeLessThan(s.at.length / 3); });
  it('makes a shape that knows where it is', () => { const g = dock(0).geometry(); expect(g.boundingSphere!.center.y).toBeGreaterThan(330); expect(g.getAttribute('lv').count).toBe(g.getAttribute('position').count); });
});

describe('trails', () => {
  const t: Trail = { n: 'Rim', m: 2000, k: 'path', h: 0, p: [[0, 0, 500, 0, 0, 500], [2000, 2000, 5, 5]] };
  it('unpacks steps of two metres', () => expect(pathsOf(t)[0]).toEqual([[0, 0], [1000, 0], [1000, 1000]]));
  it('finds a point part of the way along', () => { expect(partWay([[0, 0], [10, 0], [10, 10]], 0.75)).toEqual([10, 5]); expect(partWay([[3, 4]], 0.5)).toEqual([3, 4]); });
  it('writes its name on its longest stretch, and more than once on a very long one', () => { expect(namesAt(t)).toEqual([[1000, 0]]); expect(namesAt({ ...t, p: [[0, 0, 20000, 0]] }).length).toBe(4); });
  it('reads the lowest and the highest ground', () => expect(heights(t, (x, z) => x - z)).toEqual([0, 8020]));
  it('is picked within reach, the nearest of several, and not beyond', () => { const u = { ...t, p: [[0, 10, 500, 0]] }; expect(nearestTrail([t, u], 500, -3, 10)).toBe(0); expect(nearestTrail([t, u], 500, -18, 10)).toBe(1); expect(nearestTrail([t, u], 500, -60, 10)).toBe(-1); });
  it('keeps what is not open apart, and still counts and finds it', () => {
    const u = { ...t, x: [[500, 500, 0, 500]] }; expect(pathsOf(u)).toEqual(pathsOf(t)); expect(pathsOf(u, u.x)).toEqual([[[1000, 1000], [1000, 2000]]]); expect(namesAt(u)).toEqual(namesAt(t));
    expect(nearestTrail([t], 1000, -1500, 10)).toBe(-1); expect(nearestTrail([u], 1000, -1500, 10)).toBe(0); expect(heights({ ...u, p: [[0, 0, 5, 0]] }, (x, z) => x - z)).toEqual([0, 3000]);
  });
  it('is seen from further off the longer it is', () => { expect(rankOf(500)).toBe(0); expect(rankOf(5000)).toBeGreaterThan(0.3); expect(rankOf(90000)).toBe(1); });
});

describe('what is said of them', () => {
  const en: any = { mpp: 2, city: { height: (x: number) => 400 + x / 100, meta: { hoods: [{ n: 'Big', a: 9, r: [[0, 0], [100, 0], [100, 100], [0, 100]] }, { n: 'Small', a: 1, r: [[0, 0], [50, 0], [50, 50], [0, 50]] }] } } };
  const file: OutdoorsFile = { v: '2026-12-16.0', courts: [tennis], tiles: {}, trails: [{ n: 'Rim', m: 12400, k: 'path', h: 0, p: [[0, 0, 500, 0]] }], marinas: [{ n: 'Bay', x: 0, y: 0, b: 1122 }, { n: 'Cove', x: 0, y: 0, b: 0 }], makers: [{ k: 'winery', n: 'Hill', x: 10, y: 10, a: '1 Hill Rd', u: 'https://hill.example/' }, { k: 'meadery', n: 'Bee', x: 0, y: 0 }], grounds: [{ n: '', x: 9000, y: 9000, k: { soccer: 1 }, l: 0 }, { n: '', x: 10, y: 10, k: { tennis: 2, pickleball: 1 }, l: 1 }, { n: '', x: 20, y: 20, k: { tennis: 1 }, l: 0 }] };
  const o = new Outdoors(en, () => '341.25 m above the sea (read 5 min ago)'); o.file = file;
  it('names a neighbourhood by the smallest it lies in', () => { const h = en.city.meta.hoods; expect(hoodAt(h, 10, 10)).toBe('Small'); expect(hoodAt(h, 80, 80)).toBe('Big'); expect(hoodAt(h, 200, 0)).toBeUndefined(); });
  it('counts in words', () => { expect(sportWords('tennis', 1)).toBe('Tennis court'); expect(sportWords('baseball', 2)).toBe('Baseball diamonds'); expect(paved(1)).toBe('Paved'); expect(paved(0)).toBe('Not paved'); expect(far(12400)).toMatch(/^(12\.4 km|7\.7 mi)$/); });
  it("does not send people to a single court behind somebody's house", () => { expect(file.grounds.map(isPublic)).toEqual([true, true, false]); expect(o.spots().filter((s) => s.id.startsWith('ground:')).map((s) => s.id)).toEqual(['ground:0', 'ground:1']); expect(o.poi().some((p) => p.x === 20)).toBe(false); });
  it('offers the courts nearest the middle of the city first', () => expect(o.poi().filter((p) => / (court|field)s?, /.test(p.n)).map((p) => p.x)).toEqual([10, 10, 9000]));
  it('opens the same card from its mark and from the search', () => { for (const s of o.spots()) expect(o.card(s.id)!.id).toBe(s.id); for (const p of o.poi()) { const c = p.of ?? p; expect(JSON.stringify([o.card(c.id!), o.card(c.id!)!.card!()])).toBe(JSON.stringify([c, c.card!()])); } expect(o.card('nothing:0')).toBeNull(); });
  it('says what is not known, what is reckoned and what is only drawn', () => {
    const m = o.maker(0).card!(), b = o.marina(0).card!(), known = (p: { card?: () => { rows?: [string, unknown][] } }) => p.card!().rows!.filter((r) => r[1]); expect(m.site).toBe('https://hill.example/'); expect(m.open).toContain('whether it takes visitors, are not known here'); expect(m.from!.map((q) => q[0])).toEqual(['Overture Maps']); expect(o.maker(1).k).toBe('Meadery');
    expect(b.rows![0][1]).toMatch(/^about 1.120 boats, reckoned/); expect(b.rows![1][1]).toBe('341.25 m above the sea (read 5 min ago)'); expect(b.drawn).toContain('simulated'); expect(known(o.marina(1)).map((r) => r[0])).toEqual(['The lake now']);
    expect(known(o.ground(1)).map((r) => r[1])).toEqual(['2 courts', '1 court', 'Some are lit in the evening']); expect(o.ground(1).card!().drawn).toContain('drawn as such courts usually are'); expect(o.trail(0).card!().open).toContain('Closures');
  });
  it('takes the place of what the base map has of the same places, under old names too, and of nothing else', () => {
    o.file = { ...file, former: [['Shut Cellars', 50, 50]] }; const at = (n: string, x = 0, y = 0) => o.replaces({ n, x, z: -y }); expect(bareName('Hill Winery Ltd.')).toBe('hill winery'); expect(bareName('Pentâge & Sons Inc')).toBe('pentage and sons');
    expect(at('Hill Inc')).toBe(true); expect(at('Bay')).toBe(true); expect(at('Shut Cellars', 60, 40)).toBe(true); expect(at('Hill', 900)).toBe(false); expect(at('Hill Park')).toBe(false); expect(at('Rim')).toBe(false); o.file = file; expect(at('Shut Cellars')).toBe(false);
  });
  it('gives places to go a mark, a search entry and a card, and says what is not known of them', () => {
    o.file = { ...file, visits: [{ k: 'market', n: 'Lake Market', x: 5, y: 5, t: 'Saturdays in summer' }, { k: 'campground', n: '', x: 60, y: 60, p: 'Blue Lake', c: 40, u: 'https://camps.example/1' }, { k: 'dogpark', n: '', x: 9000, y: 9000 }] };
    expect(o.spots().filter((s) => s.id.startsWith('visit:')).map((s) => [s.n, s.layer])).toEqual([['Lake Market', 'markets'], ['Campsites, Blue Lake', 'camps'], ['Dog park', 'dogparks']]);
    expect(o.names().some((p) => p.n === 'Lake Market')).toBe(true); expect(o.names().some((p) => p.n.startsWith('Campsites'))).toBe(false);   // a name that is ours is not written on the map as if it were the place's own
    expect(o.poi().find((p) => p.n === 'Campsites, Blue Lake')?.k).toBe('Campground'); expect(o.replaces({ n: "Lake Market", x: 0, z: 0 })).toBe(true); expect(o.replaces({ n: '', x: 60, z: -60 })).toBe(false);
    const m = o.card('visit:0')!.card!(), c = o.card('visit:1')!.card!(); expect(m.open).toBe('Saturdays in summer. This may have changed since: ask before you go.'); expect(c.site).toBe('https://camps.example/1'); expect(c.rows!.find((r) => r[0] === 'Room for')![1]).toMatch(/^40 parties/); expect(c.open).toMatch(/not known here: ask/); expect(c.drawn).toBeUndefined();
    o.file = { ...o.file!, visits: [{ k: 'bmx', n: 'Hill Track', x: 0, y: 0, d: "The track's shape is representative." }] }; const b = o.card('visit:0')!.card!(); expect([b.shape, b.drawn]).toEqual(['representative', "The track's shape is representative."]); o.file = file;
  });
  it('says of a place from a list which list, and when it was read; and never tells of fire bans, only where they are told', () => {
    o.file = { ...file, lists: { rec: ['Camps of the Province', 'https://lists.example/rec', '2026-12-29'], ed: ['Schools of the Province', 'https://lists.example/ed', '2026-12-28'] }, fires: 'https://fires.example/', visits: [{ k: 'campground', n: 'Mapped', x: 0, y: 0, c: 1, b: 'rec', t: 'Listed as closed for the winter on 29 December 2026' }, { k: 'campground', n: 'Listed', x: 900, y: 0, c: 4, s: 'rec' }, { k: 'independent', n: 'Hill School', x: 0, y: 900, s: 'ed', a: '1 Hill Rd', g: 1 }, { k: 'library', n: 'Town Library', x: 5, y: 5 }] };
    const c = [0, 1, 2, 3].map((i) => o.card(`visit:${i}`)!), d = c.map((p) => p.card!()), room = (i: number) => d[i].rows!.find((r) => r[0] === 'Room for')![1];
    expect(d[0].from!.map((q) => q[0])).toEqual([expect.anything(), expect.anything(), 'Camps of the Province (read 2026-12-29)'].slice(-d[0].from!.length)); expect(d[1].from).toEqual([['Camps of the Province (read 2026-12-29)', 'https://lists.example/rec']]); expect(d[2].from!.map((q) => q[1])).toEqual(['https://lists.example/ed']);
    expect([room(0), room(1)]).toEqual(['1 party, as listed', '4 parties, as listed']); expect(d[0].open).toBe('Listed as closed for the winter on 29 December 2026. This may have changed since: ask before you go.');
    expect(d.map((q) => q.acts?.map((a) => a[0]))).toEqual([['Fire bans now'], ['Fire bans now'], undefined, undefined]); expect(JSON.stringify(d.map(({ acts: _, ...q }) => q))).not.toMatch(/fire/i);
    expect([c[2].k, d[2].drawn, d[2].shape, d[3].drawn]).toEqual(['Independent school', expect.stringMatching(/at its address/), undefined, undefined]); expect(d[3].open).toBe('Its hours are not known here: ask before you go.'); expect(o.spots().slice(-6).map((s) => s.layer)).toEqual(expect.arrayContaining(['camps', 'schools', 'libraries'])); o.file = file;
  });
  it('tells the season of a campground for the day it is asked, and where to book', () => {
    const at = (day: string) => { vi.useFakeTimers({ now: new Date(`${day}T20:00:00Z`) }); const c = o.card('visit:0')!.card!(); vi.useRealTimers(); return c; }, said = (day: string) => at(day).open!.replace(/(\d+) (March|April|October)/g, '$2 $1').replace(/,/g, '');   // each city writes a day its own way
    o.file = { ...file, lists: { bcp: ['Parks', 'https://parks.example/data', '2026-12-29'] }, visits: [{ k: 'campground', n: 'Bay Camp', x: 0, y: 0, c: 71, q: 61, e: 5, l: 3, o: [['2026-04-01', '2026-10-12'], ['2027-03-24', '2027-10-11']], f: ['showers', 'toilets'], r: 'https://book.example/', u: 'https://parks.example/bay', b: 'bcp' }] };
    expect(said('2026-12-29')).toBe('Not in season. The next is listed as March 24 to October 11 2027: ask before you go.'); expect(said('2026-04-01')).toBe('In season until October 12 2026 as listed: ask before you go.'); expect(said('2027-10-11')).toMatch(/^In season until October 11 2027/); expect(said('2027-10-12')).toBe('Its last listed season ended on October 11 2027: ask before you go.');
    const c = at('2027-06-01'); expect(c.rows!.slice(1, 6)).toEqual([['Room for', '71 parties, as listed'], ['Can be booked', '61 of its 71 sites'], ['With power', '5 sites'], ['For groups', '3 more sites'], ['In the park', 'showers, toilets']]); expect(c.acts!.map((a) => a[0])).toEqual(['Book a site']); o.file = file;
  });
  it('tells what the city knows of a landmark and what is known here on one card', () => {
    const two = new Outdoors(en, () => '341.25 m above the sea (read 5 min ago)'), m = { n: 'Bay', k: 'Clubhouse', x: 150, z: 0, w: 1, card: () => ({ text: 'Built in 1945.', open: undefined, drawn: 'Our own model.', from: [['Its page', 'https://bay.example/']] as [string, string?][] }) }, far = { ...m, x: 900 }; two.file = file; two.join([far, m]);
    expect(two.card('marina:0')).toBe(m); expect(two.poi().some((p) => p.n === 'Bay')).toBe(false); const c = two.card('marina:0')!.card!(); expect([c.text, c.drawn, c.from!.length, c.rows!.length]).toEqual(['Built in 1945.', 'Our own model. The docks are as mapped. The boats are simulated: nobody publishes which are in.', 3, 2]); expect(far.card().text).toBe('Built in 1945.'); expect(far).not.toHaveProperty('id'); expect(two.names().some((p) => p.n === 'Bay')).toBe(false);
    const by = new Outdoors(en), short = { ...far, n: 'Marina', x: 5 }, apart = { ...short, x: 90 }; by.file = { ...file, marinas: [{ n: 'Bay Marina', x: 0, y: 0, b: 0 }] }; by.join([apart, short]); expect(by.card('marina:0')).toBe(short); expect(apart).not.toHaveProperty('id');
  });
  it('says how many fields are of artificial turf', () => { o.file = { ...file, grounds: [{ n: 'Green', x: 0, y: 0, k: { soccer: 3 }, l: 1, t: 1, m: 1 }] }; expect(o.card('ground:0')!.card!().rows).toContainEqual(['Surface', '1 of artificial turf']); expect(o.card('ground:0')!.card!().drawn).toContain('list of lamps'); o.file = file; });
  it('knows every kind of place the city\'s file has', () => { const p = new URL('../cities/kelowna/static/city/outdoors.json', import.meta.url), f = JSON.parse(readFileSync(p, 'utf8')) as OutdoorsFile; o.file = f; expect(o.spots().length).toBeGreaterThan(300); expect(f.visits!.every((v, i) => o.card(`visit:${i}`)!.n && Number.isFinite(v.x))).toBe(true); expect(new Set(f.visits!.map((v) => v.k)).size).toBe(12); o.file = file; });
  it('writes a name below its mark, by the same few pixels from any height', () => { const n = o.names().find((q) => q.n === 'Hill')!; expect(n.pad).toBe(-32); en.mpp = 5; expect(n.pad).toBe(-80); en.mpp = 2; });
});

describe('the file of the city', () => {
  const path = `cities/${process.env.CITY ?? 'boston'}/static/city/outdoors.json`;
  it.runIf(existsSync(path))('can be drawn: every court, trail, dock and maker', () => {
    const f = JSON.parse(readFileSync(path, 'utf8')) as OutdoorsFile, s = surfaces(f.courts, flat); expect(s.P.length).toBeGreaterThan(0); expect(s.P.every(Number.isFinite)).toBe(true); expect(f.courts.every((c) => SPORTS.includes(c[0]))).toBe(true); expect(f.courts.flatMap(furniture).flat().every(Number.isFinite)).toBe(true);
    for (const t of f.trails) { expect(t.n).toBeTruthy(); for (const p of t.p) { expect(p.length % 2).toBe(0); expect(p.length).toBeGreaterThan(3); } }
    for (const [k, t] of Object.entries(f.tiles)) { const [tx, ty] = k.split('_').map(Number); for (const d of t.d ?? []) { expect(d.length).toBeGreaterThan(5); const [x, n] = lineOf(d)[0]; expect(Math.hypot(x - tx * 1000 - 500, n - ty * 1000 - 500)).toBeLessThan(1500); } expect((t.b ?? []).length % 3).toBe(0); for (let i = 2; i < (t.b ?? []).length; i += 3) expect([1, 2]).toContain(Math.floor(t.b![i] / 512)); }
    for (const m of f.makers) { expect(['winery', 'meadery', 'brewery', 'cidery', 'distillery']).toContain(m.k); if (m.u) expect(m.u).toMatch(/^https?:\/\//); }
    expect(new Set(f.makers.map((m) => m.n + m.a)).size).toBe(f.makers.length);
  });
});
