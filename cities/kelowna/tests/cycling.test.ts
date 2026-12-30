// Kelowna's cycling network as layers: what bake/cycling.mjs does, and what it wrote.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a script, without types
import { join, KEY, mayBeTrail, named, onTrail, SETS, things, together, withThese } from '../bake/cycling.mjs';

const o = (f: string) => JSON.parse(readFileSync(new URL(`../static/city/o/${f}.json`, import.meta.url), 'utf8')), city = JSON.parse(readFileSync(new URL('../city.json', import.meta.url), 'utf8'));
const meta = o('meta') as { v: string; keys: { name: string; ids: string[] }[]; overlays: { id: string; name: string; color: string; group?: string; note?: string; wide?: number; dash?: boolean; card?: { name?: string } }[] };
type File = { lines: number[][]; who: number[][]; list: { n: string; r?: [string, string] }[] }; const files = Object.fromEntries(SETS.map((s: { id: string }) => [s.id, o(s.id)])) as Record<string, File>;
const pairs = (p: number[]) => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i]!, p[2 * i + 1]!]);
const metres = (p: number[]) => pairs(p).reduce((t, q, i, a) => t + (i ? Math.hypot(q[0]! - a[i - 1]![0]!, q[1]! - a[i - 1]![1]!) : 0), 0);

describe('the cycling layers', () => {
  it('are one to each kind, among the streets, and say that they are Kelowna\'s alone', () => { for (const s of SETS) { const m = meta.overlays.find((q) => q.id === s.id)!; expect(m).toMatchObject({ name: s.name, color: s.color, group: 'Streets' }); expect(m.note).toMatch(/^\d+ km.*; Kelowna only$/); expect(meta.overlays.filter((q) => q.color === s.color)).toHaveLength(1); } });
  it('are told apart without their colour: no two are as wide, and what is not paved is broken', () => { const l = meta.keys.find((k) => k.name === KEY.name)!.ids.map((id) => meta.overlays.find((q) => q.id === id)!); expect(new Set(l.map((q) => q.wide)).size).toBe(l.length); expect(l.filter((q) => q.dash).map((q) => q.id)).toEqual(['unpavedpaths']); });
  it('are switched on with the rail trails by one press, and have a key together', () => { const p = city.layers.presets.find((q: { name: string }) => q.name === KEY.name); expect(p.on).toEqual(KEY.ids.map((id: string) => 'o:' + id)); expect(meta.keys).toContainEqual(KEY); });
  it('leave the rest where it was', () => { expect(meta.overlays.map((q) => q.id)).toEqual(expect.arrayContaining(['watermains', 'sewers', 'stormdrains', 'watersheds', 'farmland'])); expect(withThese({ v: 'x', overlays: [{ id: 'a' }, { id: 'b', name: 'old' }] }, [{ id: 'b', name: 'new' }])).toEqual({ v: 'x', overlays: [{ id: 'a' }, { id: 'b', name: 'new' }] }); });
  it('have the length they tell, and lie within the city', () => {
    for (const s of SETS) { const l = files[s.id]!.lines; for (const p of l) { expect(p.length % 2).toBe(0); expect(p.length).toBeGreaterThan(3); for (const [x, n] of pairs(p)) expect(Math.hypot(x!, n!)).toBeLessThan(21000); } expect(Math.abs(l.reduce((t, p) => t + metres(p), 0) / 1000 - parseInt(meta.overlays.find((q) => q.id === s.id)!.note!))).toBeLessThan(1.5); }
  });
  it('say of every line which street it is on, or what it is', () => {
    for (const s of SETS) { const f = files[s.id]!; expect(f.who).toHaveLength(f.lines.length); for (const w of f.who) { expect(w.length).toBeGreaterThan(0); expect(new Set(w.map((k) => f.list[k]!.n)).size).toBe(1); } for (const t of f.list) { expect(t.n).not.toMatch(/\b(RD|ST|AVE|DR|HWY)\b|undefined|^\s*$|(?!GEID)[A-Z]{4}/); if (t.r?.[0] === 'Built') expect(+t.r[1]).toBeGreaterThan(1990); } }
    const named = (id: string, n: string) => files[id]!.who.reduce((t, w, i) => t + (files[id]!.list[w[0]!]!.n === n ? metres(files[id]!.lines[i]!) : 0), 0) / 1000; expect(named('cycletracks', 'Ethel Street')).toBeGreaterThan(4); expect(named('unpavedpaths', 'Mission Creek Greenway')).toBeGreaterThan(17); expect(named('bikelanes', 'Gordon Drive')).toBeGreaterThan(15);
  });
  it('leave the rail trails to their own layer', () => {
    const trails = (o('net-railtrails').lines as number[][]).map(pairs); const f = files.sharedpaths!, plain = SETS.find((s: { id: string }) => s.id === 'sharedpaths').plain; f.lines.forEach((p, i) => { if (metres(p) > 300 && f.list[f.who[i]![0]!]!.n === plain) expect(onTrail(pairs(p), trails)).toBe(false); }); expect(Object.values(files).flatMap((f) => f.list).some((t) => /rail trail/i.test(t.n))).toBe(false);
    expect(onTrail([[0, 10], [100, 10]], [[[0, 0], [200, 0]]])).toBe(true); expect(onTrail([[0, 0], [0, 100]], [[[0, 0], [200, 0]]])).toBe(false);
    // A path beside the trail that has a street's name is the City's own: Airport Way stays
    expect(['Okanagan Rail Trail', 'OKANAGAN RAIL TRAIL', 'PATH', null, 'AIRPORT WAY'].map(mayBeTrail)).toEqual([true, true, true, true, false]); expect(f.list.map((t) => t.n)).toContain('Airport Way');
  });
});

describe('how the lines are made', () => {
  it('writes a street as one reads it', () => { expect(['MCCURDY RD E', 'KLO RD', 'HWY 33 W', "BRANDT'S CREEK TRAIL", 'Lakeshore Rd', 'McCULLOCH RD', 'MISSION GREENWAY', 'ST PAUL ST', 'PATH', ' ', null].map(named)).toEqual(['McCurdy Road East', 'KLO Road', 'Highway 33 West', "Brandt's Creek Trail", 'Lakeshore Road', 'McCulloch Road', 'Mission Creek Greenway', 'St Paul Street', '', '', '']); });
  it('says when it was built only where the City does', () => { const s = { plain: 'A lane' }; expect(things({ Name: 'ELLIS ST', Year_Built: 2019, AT_Primary: 'No' }, s)).toEqual([{ n: 'Ellis Street', r: ['Built', '2019'] }]); for (const y of [0, null]) expect(things({ Name: 'PATH', Year_Built: y, AT_Primary: 'No' }, s)).toEqual([{ n: 'A lane' }]); expect(things({ Name: 'ELLIS ST', Year_Built: 2019, AT_Primary: 'Yes' }, s)).toHaveLength(2); });
  it('joins lines that meet, but not where three do, nor two that are not the same', () => {
    expect(join([[[0, 0], [1, 0]], [[2, 0], [1, 0]]]).map((p: number[][]) => p.length)).toEqual([3]); expect(join([[[0, 0], [1, 0]], [[1, 0], [2, 0]], [[1, 0], [1, 5]]]).length).toBe(3); expect(join([[[0, 0], [0, 0]]])).toEqual([]);
    const a = [{ n: 'A' }], b = [{ n: 'B' }]; expect(together([[[[0, 0], [1, 0]], a], [[[1, 0], [2, 0]], [{ n: 'A' }]], [[[2, 0], [3, 0]], b]]).map(([p, t]: [number[][], unknown]) => [p.length, t])).toEqual([[3, a], [2, b]]);
  });
});
