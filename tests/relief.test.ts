import { describe, expect, it } from 'vitest';
import { meetGround, relief } from '../web/src/engine/relief.ts';
import { check } from '../shared/city.ts';

describe('relief', () => {
  const H = Array.from({ length: 25 }, (_, i) => i * 10);   // 5 x 5, rising by 10 a cell
  it('spans the ground under a square, held to the grid', () => {
    expect(relief(H, 5, 5, 1, 1, 2)).toEqual({ lo: 60, hi: 180 });
    expect(relief(H, 5, 5, -9, -9, 40)).toEqual({ lo: 0, hi: 240 });
  });
});

describe('where a ray meets the ground', () => {
  const s = Math.SQRT1_2, at = (o: number[], d: number[], t: number) => o.map((v, i) => v + d[i] * t);
  it('finds flat ground, at sea level or 342 m up', () => {
    for (const y of [0, 342]) { const o = [0, 1342, 0], d = [s, -s, 0], p = at(o, d, meetGround(() => y, o, d, y)); expect(p[1]).toBeCloseTo(y, 1); expect(p[0]).toBeCloseTo(1342 - y, 1); }
  });
  it('meets the hill in front, not the valley behind it', () => {
    const hill = (x: number) => 342 + Math.max(0, 600 - Math.abs(x - 2000)), o = [0, 1200, 0], d = [0.96, -0.28, 0], p = at(o, d, meetGround(hill, o, d, 942));
    expect(p[0]).toBeLessThan(2000); expect(p[1]).toBeCloseTo(hill(p[0]), 0);
  });
});

describe('a lake as the sea', () => {
  const c = { v: 1, id: 'x', name: 'X', title: 'X', region: 'X', description: 'X', tz: 'UTC', center: { lat: 0, lon: 0 }, bounds: { south: -1, west: -1, north: 1, east: 1 }, view: { open: { x: 0, z: 0, dist: 1, az: 0, tilt: 30 } } };
  it('takes names and a level, and says what is missing', () => {
    expect(check({ ...c, lake: { names: ['Okanagan Lake'], level: 342 } }, 'x').lake?.level).toBe(342);
    expect(() => check({ ...c, lake: { names: [], level: 342 } }, 'x')).toThrow(/lake/);
    expect(() => check({ ...c, lake: { names: ['A'] } }, 'x')).toThrow(/lake/);
  });
});
