// Kelowna's cycling network as layers: what bake/cycling.mjs does, and what it wrote.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a script, without types
import { join, SETS, withThese } from '../bake/cycling.mjs';

const o = (f: string) => JSON.parse(readFileSync(new URL(`../static/city/o/${f}.json`, import.meta.url), 'utf8')), meta = o('meta') as { v: string; overlays: { id: string; name: string; color: string; group?: string; note?: string }[] };

describe('the cycling layers', () => {
  it('are one to each kind, among the streets, and say that they are Kelowna\'s alone', () => { for (const s of SETS) { const m = meta.overlays.find((q) => q.id === s.id)!; expect(m).toMatchObject({ name: s.name, color: s.color, group: 'Streets' }); expect(m.note).toMatch(/^\d+ km.*; Kelowna only$/); } for (const s of SETS) expect(meta.overlays.filter((q) => q.color === s.color)).toHaveLength(1); });
  it('leave the pipes where they were', () => { expect(meta.overlays.map((q) => q.id)).toEqual(expect.arrayContaining(['watermains', 'sewers', 'stormdrains'])); expect(withThese({ v: 'x', overlays: [{ id: 'a' }, { id: 'b', name: 'old' }] }, [{ id: 'b', name: 'new' }])).toEqual({ v: 'x', overlays: [{ id: 'a' }, { id: 'b', name: 'new' }] }); });
  it('have the length they tell, and lie within the city', () => {
    for (const s of SETS) { const l = o(s.id).lines as number[][]; let m = 0; for (const p of l) { expect(p.length % 2).toBe(0); expect(p.length).toBeGreaterThan(3); for (let i = 0; i < p.length; i += 2) { expect(Math.hypot(p[i], p[i + 1])).toBeLessThan(21000); if (i) m += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); } } expect(Math.abs(m / 1000 - parseInt(meta.overlays.find((q) => q.id === s.id)!.note!))).toBeLessThan(1.5); }
  });
  it('join lines that meet, but not where three do', () => { expect(join([[[0, 0], [1, 0]], [[2, 0], [1, 0]]]).map((p: number[][]) => p.length)).toEqual([3]); expect(join([[[0, 0], [1, 0]], [[1, 0], [2, 0]], [[1, 0], [1, 5]]]).length).toBe(3); expect(join([[[0, 0], [0, 0]]])).toEqual([]); });
});
