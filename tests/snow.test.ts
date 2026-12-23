import { describe, expect, it } from 'vitest';
import { curve, depths, sample, temps, type SnowEnv } from '../web/src/live/snow.ts';

const st = (id: string, z: number, depthM?: number, tempC?: number) => ({ id, name: id, lat: 0, lon: 0, z, depthM, tempC });

describe('snow by height', () => {
  it('has nothing to say without a reading', () => { expect(curve([])).toBeNull(); expect(depths(null)(2000)).toBe(0); expect(temps(null)).toBeNull(); });
  it('joins stations, holds below the lowest and goes on above the highest within reason', () => {
    const c = curve([[1800, 1.2], [450, 0], [1350, 0.6]])!;
    expect(c(342)).toBe(0); expect(c(900)).toBeCloseTo(0.3); expect(c(1350)).toBeCloseTo(0.6); expect(c(2100)).toBeCloseTo(1.6); expect(c(9000)).toBeCloseTo(1.8);   // half as much again at most
  });
  it('takes stations at about one height as one', () => { const c = curve([[1800, 1.0], [1830, 1.4], [400, 0]])!; expect(c(1815)).toBeCloseTo(1.2); expect(c(1800)).toBeLessThan(1.2); });
  it('leaves the valley green under white hills, and never digs below the ground', () => {
    const env: SnowEnv = { stations: [st('a', 1360, 0.4), st('b', 1780, 0.9), st('c', 1500)] }, d = depths([458, 0], env);
    expect(d(342)).toBe(0); expect(d(1360)).toBeCloseTo(0.4); expect(d(1780)).toBeCloseTo(0.9); expect(d(2300)).toBeGreaterThan(0.9);
    expect(depths([458, 0.2], { stations: [st('a', 900, 0)] })(3000)).toBe(0);
  });
  it('cools the air above the highest thermometer by the usual lapse', () => { expect(temps([433, 2])!(1433)).toBeCloseTo(-4.5); const t = temps([433, 2], { stations: [st('a', 1433, 0, -8)] })!; expect(t(933)).toBeCloseTo(-3); expect(t(2433)).toBeCloseTo(-14.5); });
  it('is read off at the heights the shaders know', () => { expect([...sample((z) => z / 100, 300, 100)]).toEqual([3, 4, 5, 6, 7, 8, 9, 10]); });
});
