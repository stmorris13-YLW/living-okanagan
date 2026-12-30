import { describe, expect, it } from 'vitest';
import { mirrorOf, poolOf, restsAt, squares, standsAt } from '../web/src/engine/sheet.ts';

const lakes = [{ names: ['High'], level: 391, basis: 'surveyed' as const, source: 's', date: '2018' }, { names: ['Low'], level: 337.8, basis: 'surveyed' as const, source: 's', date: '2018', sheet: [-500, -9000, 700, -4300] as [number, number, number, number] }], p = poolOf({ lakes })!;
const area = (t: number[]) => { let s = 0; for (let i = 0; i < t.length; i += 6) s += ((t[i + 2] - t[i]) * (t[i + 5] - t[i + 1]) - (t[i + 4] - t[i]) * (t[i + 3] - t[i + 1])) / 2; return s; };

describe('the open water of a map with two lakes', () => {
  it('has a level of its own in the box of the lower one, which counts north', () => {
    expect(p).toEqual({ x0: -500, x1: 700, z0: 4300, z1: 9000, level: 337.8 }); expect([standsAt(0, 4299, 341.2, p), standsAt(0, 4300, 341.2, p), standsAt(800, 5000, 341.2, p)]).toEqual([341.2, 337.8, 341.2]);
    expect([restsAt(0, 0, { lake: { names: ['A'], level: 342 } }, p), restsAt(0, 5000, { lake: { names: ['A'], level: 342 } }, p), restsAt(0, 5000, {}, null)]).toEqual([342, 337.8, 0]);
  });
  it('is one sheet where no lake asks for that, or none is known', () => { expect(poolOf({ lakes: [lakes[0]] })).toBeNull(); expect(poolOf({})).toBeNull(); expect(standsAt(0, 5000, 1.5, null)).toBe(1.5); expect(squares(10000, 4000, null).pool).toEqual([]); });
  it('is mirrored about the level that more of the water in view has, wherever the camera looks', () => {
    const up = { x: 0, z: 1000 }, down = { x: 0, z: 5000 };
    expect([mirrorOf([up, up, down], 341.2, p), mirrorOf([up, down, down], 341.2, p), mirrorOf([up, down], 341.2, p), mirrorOf([], 341.2, p), mirrorOf([down], 341.2, null)]).toEqual([341.2, 337.8, 341.2, 341.2, 341.2]);
  });
  it('covers everything once, faces up, and meets along the edges of the box', () => {
    for (const box of [p, null, { ...p, x0: -99999, x1: 99999, z1: 99999 }]) {
      const s = squares(10000, 4000, box), corners = (l: number[]) => l.flatMap((k) => [s.at[k * 2], s.at[k * 2 + 1]]), pool = corners(s.pool), all = [...corners(s.open), ...pool]; expect(Math.abs(area(all))).toBeCloseTo(4e8, 0);
      for (let i = 0; i < all.length; i += 6) { expect(area(all.slice(i, i + 6))).toBeLessThan(0); for (const k of [0, 1]) { const q = [all[i + k], all[i + 2 + k], all[i + 4 + k]]; expect(Math.max(...q) - Math.min(...q)).toBeLessThanOrEqual(4000); } }
      if (box) for (let i = 0; i < pool.length; i += 2) { expect(pool[i]).toBeGreaterThanOrEqual(Math.max(-10000, box.x0)); expect(pool[i + 1]).toBeGreaterThanOrEqual(box.z0); }
    }
    const s = squares(10000, 4000, p); expect(Math.abs(area(s.pool.flatMap((k) => [s.at[k * 2], s.at[k * 2 + 1]])))).toBeCloseTo(1200 * 4700, 0); expect(squares(130000, 4000, null).at.length).toBe(66 * 66 * 2);
  });
});
