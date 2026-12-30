// The searches of docs/SEARCH-QUERIES.md, asked of the map that is installed. A copy without the map (web/public/city) skips them.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cityFiles } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { Outdoors } from '../../../web/src/live/outdoors.ts';
import { Creeks } from '../../../web/src/live/creeks.ts';
import { Farms } from '../../../web/src/live/farms.ts';
import { Stays } from '../../../web/src/live/stay.ts';
import { Stops } from '../../../web/src/live/stops.ts';
import { byId, fold, idOf, isReserve, Search, shortFor, shown, type Sort, type Thing } from '../../../web/src/ui/search.ts';

const root = new URL('../../../', import.meta.url), has = (f: string) => existsSync(new URL(f, root)), read = (f: string) => JSON.parse(readFileSync(new URL(f, root), 'utf8')), MAP = 'web/public/city/';
const here = has(MAP + 'places.json') && read(MAP + 'meta.json').city === 'kelowna';
type P = { n: string; k: string; x: number; z: number; w: number; also?: string };
/** near enough what the page gathers in main.ts and app.ts: the same files, without their cards */
function things(): Thing[] {
  const city = cityFiles('kelowna') as any, d = read(MAP + 'places.json'), hoods = read(MAP + 'meta.json').hoods, out = new Outdoors({ city: { meta: { hoods } } } as any); out.file = read('cities/kelowna/static/city/outdoors.json');
  const S = new Stops(), C = new Creeks(), H = new Stays(), A = new Farms(); A.file = read('cities/kelowna/static/city/farms.json'); H.file = read('cities/kelowna/static/city/stay.json'); S.file = read('cities/kelowna/static/city/stops.json'); C.file = read('cities/kelowna/static/city/creeks.json');
  const T = (p: P, sort: Sort = 'place', w = 1 + p.w * 0.4): Thing => ({ n: p.n, k: p.k, sort, x: p.x, z: p.z, w, also: [...(p.also ? [[p.also, 0.8] as [string, number]] : []), ...shortFor(p.n, city.text.short)], open() {} }), marks: P[] = city.landmarks.map((m: any) => ({ n: m.name, k: m.kind, x: m.at[0], z: -m.at[1], w: 1 }));
  const poi: P[] = d.poi.map((p: any) => ({ n: p.n, k: p.k.split('=')[1].replace(/_/g, ' '), x: p.x, z: -p.y, w: p.w, also: p.k === 'aeroway=aerodrome' && Math.hypot(p.x - toX(city.airport.lon), p.y + toZ(city.airport.lat)) < 3000 ? city.airport.iata : undefined }));
  return [...marks, ...poi.filter((p) => p.k !== 'golf course' && !out.replaces(p) && !marks.some((m) => m.n === p.n && Math.hypot(m.x - p.x, m.z - p.z) < 200))].map((p) => T(p)).concat(out.poi().map((p) => T(p, p.of?.id?.startsWith('trail:') ? 'trail' : 'place')), [...S.poi(), ...C.poi(), ...A.poi(), ...H.poi().filter((p) => !marks.some((m) => m.n === p.n))].map((p) => ({ ...T(p, p.sort, p.sort === 'stop' ? 0.5 : p.sort === 'stay' ? 0.7 : 0.9), key: p.key, s: p.s })),
    read('cities/kelowna/static/courses.json').courses.map((c: any) => T({ n: c.n, k: c.k ?? 'Golf course', x: toX(c.at[1]), z: toZ(c.at[0]), w: 1, also: 'golf course' })), read(MAP + 'ski.json').runs.filter((r: any) => r.n).map((r: any) => T({ n: r.n, k: 'Ski run', x: r.p[0], z: -r.p[1], w: 0 }, 'run')), read(MAP + 'ski.json').lifts.filter((l: any) => l.n).map((l: any) => T({ n: l.n, k: 'Chair lift', x: l.p[0][0], z: -l.p[0][1], w: 1 }, 'lift')),
    d.places.map((p: any) => T({ n: p.n, k: p.k, x: p.x, z: -p.y, w: p.k === 'city' || p.k === 'town' ? 2 : 1 }, 'area')), hoods.map((h: any) => T({ n: h.n, k: 'Neighbourhood', x: h.x, z: -h.y, w: 0 }, 'area', 1.8)), d.streets.map((s: any) => T({ n: s[0], k: 'Street', x: s[1], z: -s[2], w: 0 }, 'street', 0.8)),
    city.labels.water.map((w: any) => T({ n: w[0], k: 'Water', x: w[1], z: w[2], w: 1 }, 'water')), city.labels.peaks.map((w: any) => T({ n: w[0], k: 'Mountain', x: w[1], z: w[2], w: 1 })));
}
/** a row of the table: what is typed, and the name that has to be among the first three; "nothing" for none */
const asked = readFileSync(new URL('docs/SEARCH-QUERIES.md', root), 'utf8').split('\n').map((l) => /^\| \d+ \| `(.+?)` \|[^|]*\| (nothing|\*\*(.+?)\*\*)/.exec(l)).filter((m) => m !== null).map((m) => [m[1], m[3] ?? ''] as const);

it('at least thirty searches are written down', () => { expect(asked.length).toBeGreaterThanOrEqual(30); expect(asked.some(([, n]) => !n)).toBe(true); });
/** the neighbourhood a point is in, from the outlines of the map (y is north) */
const outlines: { n: string; r: number[][] }[] = here ? read(MAP + 'meta.json').hoods.filter((h: any) => h.r) : [];
const within = (x: number, z: number) => outlines.find(({ r }) => { let is = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > -z !== r[j][1] > -z && x < ((r[j][0] - r[i][0]) * (-z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) is = !is; return is; })?.n ?? null;
describe.skipIf(!here)('on the map that is installed', () => {
  const l = here ? things() : [], s = new Search(within); s.learn(l, here ? read(MAP + 'meta.json').hoods.map((h: any) => h.n) : []);
  it.each(asked)('%s', (q, n) => { const got = shown(s.find(q).hits, 3).rows.map((r) => fold(r.t.n)); if (n) expect(got).toContain(fold(n)); else expect(got).toEqual([]); });
  // the names that end in a number are First Nations reserves: search finds them as it always did, and nothing by way of them
  it.each(['park tsinstikeptum 9', 'golf course tsinstikeptum', 'winery tsinstikeptum 10', 'drive tsinstikeptum 9', 'tsinstikptum', 'park penticton 1', 'road okanagan 1'])('"%s" finds no more than with a word that means nothing', (q) => { const got = s.find(q).hits.map((h) => h.t.n), none = s.find(q.replace(/\S+(?= 1$)|tsin\S+/, 'qqzzqq')).hits.map((h) => h.t.n); expect(got.filter((n) => !none.includes(n) && !/okanagan|penticton/i.test(n))).toEqual([]); });
  it('sets no reserve beside another place, nor anything named after one or in one, whichever words find it', () => {
    const names: string[] = read(MAP + 'meta.json').hoods.map((h: any) => h.n).filter(isReserve), mark = names.map(fold), free = (q: string) => s.find(q).hits.map((h) => h.t).filter((t) => s.comparable(t)); expect(names.length).toBeGreaterThan(0); expect(free('mission creek').filter((t) => t.sort === 'creek' || t.sort === 'stop')).toEqual([]);
    const asks = [...names, ...names.flatMap((n) => n.split(' ')), ...names.flatMap((n) => [`field ${n}`, `soccer field ${n}`, `beach ${n}`]), 'soccer field', 'softball', 'volleyball', 'park', 'school', 'winery', 'beach', 'drive'];
    for (const q of asks) for (const t of free(q)) { expect(mark.some((m) => ` ${fold(t.n)} `.includes(` ${m} `)), `${q}: ${t.n}`).toBe(false); expect(names.includes(within(t.x, t.z) ?? ''), `${q}: ${t.n}`).toBe(false); } for (const n of names) expect(shown(s.find(n).hits.filter((h) => s.comparable(h.t)), 6).rows.map((r) => r.t.n).filter((m) => fold(m) === fold(n))).toEqual([]);
    for (const q of ['Okanagan Lake', 'Big White', 'Penticton', 'Kelowna General Hospital', 'Vernon', 'SilverStar', 'Lumby', 'Bernard Avenue']) expect(shown(s.find(q).hits.filter((h) => s.comparable(h.t)), 6).rows[0]?.t.n, q).toMatch(new RegExp(q, 'i'));
  });
  it('puts a whole name first, whatever else begins with it', () => { const seen = new Set<string>(), wrong: string[] = []; for (const t of l) { const f = fold(t.n); if (!f || seen.has(f) || seen.size > 1500) continue; seen.add(f); const [h] = s.find(t.n).hits; if (h && fold(h.t.n) !== f && ![...(h.t.also ?? [])].some(([a]) => fold(a) === f)) wrong.push(`${t.n} → ${h.t.n}`); } expect(wrong).toEqual([]); }, 60e3);
  it('every thing is found again by its lasting name', () => { const ids = new Map(l.map((t) => [idOf(t), t])); for (const id of [...ids.keys()].filter((_, i) => i % 40 === 0)) { const t = byId(id, l); expect([id, t && idOf(t)]).toEqual([id, id]); } });
});
