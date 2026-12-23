import { describe, expect, it } from 'vitest';
import { chance, plant, type Wood } from '../web/src/engine/canopy.ts';

const spruce: Wood = { d: 0.5, h: [10, 20], mix: [[8, 3], [5, 1]], j: 0.7 }, rows: Wood = { d: 1, h: [3, 4], mix: [[2, 1]], j: 0 };
const full = (k: number) => new Uint8Array(10000).fill(k), trees = (a: Int16Array) => Array.from({ length: a.length / 4 }, (_, i) => [a[i * 4] / 16, a[i * 4 + 1] / 16, a[i * 4 + 2] / 16, Math.floor(a[i * 4 + 3] / 1000), (a[i * 4 + 3] % 1000) / 10]);

describe('planted woods', () => {
  it('grows the same trees every time, and others in the next tile', () => {
    const a = plant(full(1), [spruce], 500, 500, () => 0), b = plant(full(1), [spruce], 500, 500, () => 0), c = plant(full(1), [spruce], 1500, 500, () => 0);
    expect(a).toEqual(b); expect(a).not.toEqual(c); expect(chance(1, 2, 3)).toBe(chance(1, 2, 3));
  });
  it('fills the share of cells it is told to, with the heights and kinds it is told', () => {
    const t = trees(plant(full(1), [spruce], 500, 500, () => 0)); expect(t.length / 10000).toBeGreaterThan(0.48); expect(t.length / 10000).toBeLessThan(0.52);
    expect(t.every((q) => q[4] >= 10 && q[4] <= 20 && (q[3] === 8 || q[3] === 5))).toBe(true); const share = t.filter((q) => q[3] === 8).length / t.length; expect(share).toBeGreaterThan(0.71); expect(share).toBeLessThan(0.79);
  });
  it('plants nothing where nothing grows, and keeps every tree in its tile', () => {
    expect(plant(full(0), [spruce], 0, 0, () => 0).length).toBe(0); const g = full(0); g[0] = 1; g[9999] = 1; const t = trees(plant(g, [{ ...spruce, d: 1 }], 0, 0, () => 0));
    expect(t.length).toBe(2); const [a, b] = t.sort((p, q) => p[0] - q[0]); expect(a[0]).toBeLessThan(-490); expect(a[2]).toBeLessThan(-490); expect(b[0]).toBeGreaterThan(490); expect(b[2]).toBeGreaterThan(490); expect(Math.max(...t.flat().slice(0, 3).map(Math.abs))).toBeLessThanOrEqual(500);
  });
  it('stands trees on the ground, counted from the base of the map', () => {
    const t = trees(plant(full(1), [rows], 2500, -500, (x, z) => 1900 + x / 100 - z / 100, 342)); expect(t.length).toBe(10000);
    for (const [x, y, z] of t.slice(0, 50)) expect(y).toBeCloseTo(1900 + (2500 + x) / 100 - (-500 + z) / 100 - 342, 0);
  });
  it('thins evenly: the first tenth of the trees is spread over the tile', () => { const t = trees(plant(full(1), [rows], 500, 500, () => 0)).slice(0, 1000); for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) expect(t.filter((q) => q[0] * sx > 0 && q[2] * sz > 0).length).toBeGreaterThan(200); });
});
