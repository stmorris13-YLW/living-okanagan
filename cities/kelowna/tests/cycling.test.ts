// Kelowna's cycling network as layers: what bake/cycling.mjs does, and what it wrote.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a script, without types
import { join, KEY, named, onTrail, part, SETS, streets, things, together, withThese } from '../bake/cycling.mjs';

const o = (f: string) => JSON.parse(readFileSync(new URL(`../static/city/o/${f}.json`, import.meta.url), 'utf8')), city = JSON.parse(readFileSync(new URL('../city.json', import.meta.url), 'utf8'));
const meta = o('meta') as { v: string; keys: { name: string; ids: string[] }[]; overlays: { id: string; name: string; color: string; group?: string; note?: string; wide?: number; dash?: boolean; card?: { name?: string; k: string; from: [string, string][]; of?: Record<string, { k: string; from: [string, string][]; ask?: string }> } }[] };
type File = { lines: number[][]; who: number[][]; list: { n: string; r?: [string, string]; of?: string }[] }; const files = Object.fromEntries(SETS.map((s: { id: string }) => [s.id, o(s.id)])) as Record<string, File>;
const pairs = (p: number[]) => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i]!, p[2 * i + 1]!]);
const metres = (p: number[]) => pairs(p).reduce((t, q, i, a) => t + (i ? Math.hypot(q[0]! - a[i - 1]![0]!, q[1]! - a[i - 1]![1]!) : 0), 0);
/** where each city is, in metres from the middle of the map, and how far from there its lines may lie */
const TOWNS: Record<string, [number, number, number]> = { kelowna: [0, 0, 21000], penticton: [-7000, -44300, 7000], vernon: [17000, 42000, 9500] };
const townOf = (f: File, i: number) => f.list[f.who[i]![0]!]!.of ?? 'kelowna', inTown = (f: File, t: string) => f.lines.reduce((s, p, i) => s + (townOf(f, i) === t ? metres(p) : 0), 0) / 1000;

describe('the cycling layers', () => {
  it('are one to each kind, among the streets, and say whose they are', () => { for (const s of SETS as { id: string; name: string; color: string; type?: string; penticton?: string; vernon?: string }[]) { const m = meta.overlays.find((q) => q.id === s.id)!; expect(m).toMatchObject({ name: s.name, color: s.color, group: 'Streets' }); expect(m.note).toMatch(/^\d+ km.*(Kelowna|Penticton|Vernon)/); const f = files[s.id]!, here = new Set(f.lines.map((_, i) => townOf(f, i))); expect([...here].sort()).toEqual([...(s.type ? ['kelowna'] : []), ...(s.penticton ? ['penticton'] : []), ...(s.vernon ? ['vernon'] : [])]); expect(meta.overlays.filter((q) => q.color === s.color)).toHaveLength(1); } });
  it('are told apart without their colour: no two are as wide, and what is not paved, or has no lane of its own, is broken', () => { const l = meta.keys.find((k) => k.name === KEY.name)!.ids.map((id) => meta.overlays.find((q) => q.id === id)!); expect(new Set(l.map((q) => q.wide)).size).toBe(l.length); expect(l.filter((q) => q.dash).map((q) => q.id)).toEqual(['unpavedpaths', 'sharedstreets']); });
  it('are switched on with the rail trails by one press, and have a key together', () => { const p = city.layers.presets.find((q: { name: string }) => q.name === KEY.name); expect(p.on).toEqual(KEY.ids.map((id: string) => 'o:' + id)); expect(meta.keys).toContainEqual(KEY); });
  it('leave the rest where it was', () => { expect(meta.overlays.map((q) => q.id)).toEqual(expect.arrayContaining(['watermains', 'sewers', 'stormdrains', 'watersheds', 'farmland'])); expect(withThese({ v: 'x', overlays: [{ id: 'a' }, { id: 'b', name: 'old' }] }, [{ id: 'b', name: 'new' }])).toEqual({ v: 'x', overlays: [{ id: 'a' }, { id: 'b', name: 'new' }] }); });
  it('have the length they tell, and lie within the city they are of', () => {
    for (const s of SETS) { const f = files[s.id]!, note = meta.overlays.find((q) => q.id === s.id)!.note!; f.lines.forEach((p, i) => { const [x0, n0, r] = TOWNS[townOf(f, i)]!; expect(p.length % 2).toBe(0); expect(p.length).toBeGreaterThan(3); for (const [x, n] of pairs(p)) expect(Math.hypot(x! - x0, n! - n0), `${s.id} ${i}`).toBeLessThan(r); });
      for (const [t, m] of [['kelowna', /^(\d+) km in Kelowna/], ['penticton', /(\d+) in Penticton|^(\d+) km; Penticton/], ['vernon', /(\d+) in Vernon/]] as const) { const said = m.exec(note), km = inTown(f, t); if (said && !/under/.test(note.slice(0, said.index).slice(-6))) expect(Math.abs(km - +(said[1] ?? said[2])!), `${s.id} ${t}`).toBeLessThan(1.5); else expect(km, `${s.id} ${t}`).toBeLessThan(1); } }
  });
  it('say of every line which street it is on, or what it is', () => {
    for (const s of SETS) { const f = files[s.id]!; expect(f.who).toHaveLength(f.lines.length); for (const w of f.who) { expect(w.length).toBeGreaterThan(0); expect(new Set(w.map((k) => f.list[k]!.n)).size).toBe(1); } for (const t of f.list) { expect(t.n).not.toMatch(/\b(RD|ST|AVE|DR|HWY)\b|undefined|^\s*$|(?!GEID)[A-Z]{4}/); if (t.r?.[0] === 'Built') expect(+t.r[1]).toBeGreaterThan(1990); } }
    const named = (id: string, n: string) => files[id]!.who.reduce((t, w, i) => t + (files[id]!.list[w[0]!]!.n === n ? metres(files[id]!.lines[i]!) : 0), 0) / 1000; expect(named('cycletracks', 'Ethel Street')).toBeGreaterThan(4); expect(named('unpavedpaths', 'Mission Creek Greenway')).toBeGreaterThan(17); expect(named('bikelanes', 'Gordon Drive')).toBeGreaterThan(15);
  });
  it('say of each line whose list it is from, and where to read on', () => {
    for (const s of SETS) { const c = meta.overlays.find((q) => q.id === s.id)!.card!, f = files[s.id]!; for (const k of f.list) if (k.of && !c.k.includes('City of Penticton')) { const o = c.of![k.of]!; expect(o.k.toLowerCase()).toContain(`city of ${k.of}`); expect(o.from[0]![0]).toMatch(k.of === 'vernon' ? /^Statistics Canada/ : /^City of Penticton/); if (k.of === 'vernon') expect(o.ask).toBe(''); } }
    expect(KEY.missing).toMatch(/Vernon’s lanes on streets/); expect(KEY.missing).toMatch(/Penticton’s paths/); expect(KEY.missing).toMatch(/West Kelowna/); expect(KEY.missing).toMatch(/other towns no list was found/);
  });
  it('reach across Penticton by lanes apart from traffic, with gaps of up to about 100 m that are in the City\'s list', () => {
    const f = files.cycletracks!, l = f.lines.filter((_, i) => townOf(f, i) === 'penticton').map(pairs), seen = new Set([l.findIndex((p) => p.some((q) => q[1]! > -43000))]); expect([...seen][0]).toBeGreaterThanOrEqual(0);
    for (let more = true; more; ) { more = false; l.forEach((p, i) => { if (!seen.has(i) && [...seen].some((j) => l[j]!.some((a) => p.some((b) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!) < 110)))) { seen.add(i); more = true; } }); }
    const n = [...seen].flatMap((i) => l[i]!.map((q) => q[1]!)); expect(Math.max(...n) - Math.min(...n)).toBeGreaterThan(5000); expect(new Set(f.list.filter((k) => k.of === 'penticton').map((k) => k.n))).toContain('South Main Street');
  });
  it('leave the rail trails to their own layer', () => {
    const trails = (o('net-railtrails').lines as number[][]).map(pairs); for (const p of files.sharedpaths!.lines) if (metres(p) > 300) expect(onTrail(pairs(p), trails)).toBe(false); expect(Object.values(files).flatMap((f) => f.list).some((t) => /rail trail/i.test(t.n))).toBe(false);
    expect(onTrail([[0, 10], [100, 10]], [[[0, 0], [200, 0]]])).toBe(true); expect(onTrail([[0, 0], [0, 100]], [[[0, 0], [200, 0]]])).toBe(false);
  });
});

describe('how the lines are made', () => {
  it('writes a street as one reads it', () => { expect(['MCCURDY RD E', 'KLO RD', 'HWY 33 W', "BRANDT'S CREEK TRAIL", 'Lakeshore Rd', 'McCULLOCH RD', 'MISSION GREENWAY', 'ST PAUL ST', 'PATH', ' ', null].map(named)).toEqual(['McCurdy Road East', 'KLO Road', 'Highway 33 West', "Brandt's Creek Trail", 'Lakeshore Road', 'McCulloch Road', 'Mission Creek Greenway', 'St Paul Street', '', '', '']); });
  it('says when it was built only where the City does', () => { const s = { plain: 'A lane' }; expect(things({ Name: 'ELLIS ST', Year_Built: 2019, AT_Primary: 'No' }, s)).toEqual([{ n: 'Ellis Street', r: ['Built', '2019'] }]); for (const y of [0, null]) expect(things({ Name: 'PATH', Year_Built: y, AT_Primary: 'No' }, s)).toEqual([{ n: 'A lane' }]); expect(things({ Name: 'ELLIS ST', Year_Built: 2019, AT_Primary: 'Yes' }, s)).toHaveLength(2); });
  it('cuts a lane of Penticton where its street changes its name', () => {
    const lane = { ROUTEID: 'A', FROMMEASURE: 100, TOMEASURE: 300 }, q = (ROADNAME: string, FROMMEASURE: number, TOMEASURE: number, ROUTEID = 'A') => ({ ROUTEID, FROMMEASURE, TOMEASURE, ROADNAME });
    expect(streets(lane, [q('FAIRVIEW RD', 200, 900), q('Martin St', 0, 200), q('Other St', 0, 900, 'B')])).toEqual([{ n: 'Martin Street', from: 0, to: 0.5 }, { n: 'Fairview Road', from: 0.5, to: 1 }]);
    expect(streets(lane, [q('Kinney Ave', 0, 150), q('Kinney Ave', 151, 400)])).toEqual([{ n: 'Kinney Avenue', from: 0, to: 1 }]); expect(streets(lane, [])).toEqual([{ n: null, from: 0, to: 1 }]); expect(streets(lane, [q('Laneway', 0, 900)])).toEqual([{ n: '', from: 0, to: 1 }]);
    expect(part([[0, 0], [10, 0], [10, 10]], 0.25, 0.75)).toEqual([[5, 0], [10, 0], [10, 5]]); expect(part([[0, 0], [10, 0]], 0, 1)).toEqual([[0, 0], [10, 0]]);
  });
  it('joins lines that meet, but not where three do, nor two that are not the same', () => {
    expect(join([[[0, 0], [1, 0]], [[2, 0], [1, 0]]]).map((p: number[][]) => p.length)).toEqual([3]); expect(join([[[0, 0], [1, 0]], [[1, 0], [2, 0]], [[1, 0], [1, 5]]]).length).toBe(3); expect(join([[[0, 0], [0, 0]]])).toEqual([]);
    const a = [{ n: 'A' }], b = [{ n: 'B' }]; expect(together([[[[0, 0], [1, 0]], a], [[[1, 0], [2, 0]], [{ n: 'A' }]], [[[2, 0], [3, 0]], b]]).map(([p, t]: [number[][], unknown]) => [p.length, t])).toEqual([[3, a], [2, b]]);
  });
});
