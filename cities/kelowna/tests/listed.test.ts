// What cities/kelowna/bake/listed.py took from the lists of the Province, and what of it stands in the file that the page reads.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LAYERS } from '../../../web/src/live/layers.ts';
import { bareName, Outdoors, type OutdoorsFile, type Visit } from '../../../web/src/live/outdoors.ts';

const text = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), L = JSON.parse(text('listed.json')) as { read: string; from: Record<string, [string, string]>; places: Visit[]; former: [string, number, number][]; left: [string, string, string][] };
const CARDS = readdirSync(new URL('../places', import.meta.url)).flatMap((f) => (JSON.parse(text(`places/${f}`)).landmarks ?? []) as { name: string; at: number[] }[]);
const O = JSON.parse(text('static/city/outdoors.json')) as OutdoorsFile, V = O.visits!, off = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y), kinds = (...k: string[]) => V.filter((v) => k.includes(v.k));

describe('places from the lists', () => {
  it('are all in the file of the page, each under a source with a day', () => {
    for (const p of L.places) expect(V.some((v) => v.k === p.k && (v.s === p.s ? v.n === p.n && off(v, p) < 1 : v.b === p.s && v.c === p.c)), p.n).toBe(true);
    for (const v of V) for (const s of [v.s, v.b]) if (s !== undefined) { expect(O.lists![s]?.[1], v.n).toMatch(/^https:/); expect(O.lists![s][2]).toMatch(/^20\d\d-\d\d-\d\d$/); }
    expect(kinds('library', 'hall', 'school', 'independent').every((v) => v.s && v.n)).toBe(true);
  });
  it('stand there once', () => {
    const l = kinds('library', 'hall', 'school', 'independent', 'campground').filter((v) => v.n);
    expect(l.flatMap((a, i) => l.slice(i + 1).filter((b) => (a.k === b.k && (bareName(a.n) === bareName(b.n) && off(a, b) < 3000 || !!a.u && a.u === b.u && /\/resource\//.test(a.u))) || off(a, b) < 5).map((b) => `${a.n} | ${b.n}`))).toEqual([]);
  });
  it('carry nobody\'s name or number: only the fields that are meant to be there', () => {
    expect([...new Set(L.places.flatMap((p) => Object.keys(p)))].sort()).toEqual(['a', 'c', 'e', 'f', 'g', 'k', 'l', 'm', 'n', 'o', 'q', 'r', 's', 't', 'u', 'x', 'y']); expect(text('listed.json')).not.toMatch(/OPERATOR|\(?\d{3}\)?[ -]\d{3}-\d{4}|@/); expect(text('bake/listed.py')).not.toMatch(/'[^']*OPERATOR_[A-Z]/);
  });
  it('tell the season, the sites and the booking page of each campground of BC Parks, and nothing that changes with the day', () => {
    const l = L.places.filter((p) => p.s === 'bcparks'), on = V.filter((v) => v.b === 'bcparks'); expect(l.map((p) => p.n)).toHaveLength(4); expect(on).toHaveLength(4); expect(on.map((v) => v.n)).toContain('Fintry Campground');
    for (const v of on) { expect(v.u, v.n).toMatch(/^https:\/\/bcparks\.ca\/[a-z-]+$/); expect(v.r, v.n).toMatch(/^https:\/\/camping\.bcparks\.ca\//); expect(v.q!).toBeLessThanOrEqual(v.c!); expect(v.o!.length).toBeGreaterThan(0); for (const [a, b] of v.o!) { expect(a < b && a.slice(0, 4) === b.slice(0, 4), v.n).toBe(true); expect(a).toMatch(/^20\d\d-0[3-5]-\d\d$/); } expect(v.f!.join()).not.toMatch(/fire|water/); }
  });
  it('leave Ellison and Kekuli Bay with their plain mark, until the user has spoken with the Okanagan Indian Band', () => {
    const v = V.filter((q) => /^(Ellison Provincial|Kekuli Bay) Campground$/.test(q.n)); expect(v).toHaveLength(2); for (const q of v) expect(Object.keys(q).sort(), q.n).toEqual(['c', 'k', 'n', 'u', 'x', 'y']); expect(text('listed.json')).not.toMatch(/Ellison Provincial|Kekuli/);
  });
  it('are told as closed only with the day that was read', () => { const t = L.places.filter((p) => p.t); expect(t.map((p) => p.n)).toContain('Evely Recreation Site'); for (const p of t) expect(p.t).toMatch(/^Listed as closed for .* on \d+ \w+ 20\d\d$/); });
  it('leave out what closed, moved, is no place to go to, or lies on a reserve, each with its reason', () => {
    const why = Object.fromEntries(L.left.map(([, n, w]) => [n, w])); expect(L.left.every((l) => l[2].length > 5)).toBe(true); expect(why['Oyama Branch']).toMatch(/closed/); expect(why['Sensisyusten House of Learning']).toBe('on reserve land'); expect(why['VLearn.ca']).toBeDefined();
    const there = new Set(V.map((v) => v.n)); expect(L.left.filter(([, n, w]) => there.has(n) && !/on the map as one/.test(w)).map((l) => l[1])).toEqual([]);
  });
  it('hide the names that the map still has for schools that are none now, and for parks whose card writes the name better', () => {
    for (const [n, x, y] of L.former) { expect(O.former).toContainEqual([n, x, y]); if (/\b(Park|Beach)$/.test(n)) expect(CARDS.filter((m) => m.at[0] === x && m.at[1] === y && m.name !== n).length, n).toBe(1); }
    expect(V.some((v) => L.former.some(([n]) => n === v.n))).toBe(false); });
  it('come to what the city has: a library in each town that has one, no fewer schools than were found', () => { expect(kinds('library').length).toBe(12); expect(kinds('school', 'independent').length).toBeGreaterThanOrEqual(100); expect(kinds('hall').length).toBeGreaterThanOrEqual(9); expect(V.filter((v) => v.k === 'campground' && v.c).length).toBeGreaterThan(55); });
});

it('each new kind has a layer of its own, told apart by its shape from every other place that stands on the map here', async () => {
  const was = globalThis.fetch; globalThis.fetch = (async () => new Response(JSON.stringify(O))) as typeof fetch; await new Outdoors({ scene: { add() {} }, city: { height: () => 0, whenExact() {} } } as any).load(); globalThis.fetch = was;
  const drawn = LAYERS.filter((l) => l.drawn), of = (id: string) => drawn.find((l) => l.id === id)!; for (const id of ['libraries', 'halls', 'schools']) { expect(of(id).n).toBeGreaterThan(0); expect(drawn.filter((l) => l.icon === of(id).icon).map((l) => l.id)).toEqual([id]); }
});

const map = new URL('../../../web/public/city/places.json', import.meta.url);
it.runIf(existsSync(map))('a school of the list has no second name beside it on the map that is installed', () => {
  const o = new Outdoors({} as any); o.file = O; const poi = (JSON.parse(readFileSync(map, 'utf8')) as { poi: { n: string; k: string; x: number; y: number }[] }).poi.filter((p) => /school|library/.test(p.k) && !o.replaces({ n: p.n, x: p.x, z: -p.y }));
  expect(poi.filter((p) => V.some((v) => /school|independent|library/.test(v.k) && off(v, p) < 60)).map((p) => p.n).sort()).toEqual(['Central Programs and Services', 'UBC Okanagan Innovation Library']);   // each in the same building as another, and no other name for it
});

describe('the trails of the regional district', () => {
  const read = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')), own = read('../trails.json'), T = read('../static/city/outdoors.json').trails as { n: string; m: number; l?: number; o?: string; s?: string; h?: number; p: number[][] }[];
  it('are in the file of the page, each once, with the length their owner gives', () => {
    expect(new Set(T.map((t) => t.n)).size).toBe(T.length); expect(own.trails.length).toBeGreaterThan(20);
    for (const q of own.trails) { const t = T.find((t) => t.n === q.n)!; expect(t, q.n).toBeTruthy(); expect(t.l).toBe(q.l); expect(t.o).toBe('rdco-trails'); if (q.s) { expect(t.h, `${q.n}: nobody says what it is paved with`).toBeUndefined(); expect(t.p.length).toBeGreaterThan(0); if (t.l) expect(Math.abs(t.l - t.m) / t.m, q.n).toBeLessThan(0.1); } }
  });
  it('leave out what is closed or named in nsyilxcən', () => expect(own.trails.some((q: { n: string }) => /[‘’ə]|Summit Loop|Black Bear/.test(q.n))).toBe(false));
});
