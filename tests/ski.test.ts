import { describe, expect, it } from 'vitest';
import { check } from '../shared/city.ts';
import { liftKind, onHill, onLoop, rope, turning, type Lift } from '../web/src/live/ski.ts';

const lift: Lift = { n: 'Test Express', k: 'chair_lift', s: 4, v: 5, gap: 30, p: [[0, 0, 1700], [600, 0, 1850], [1000, 0, 2000]], t: [[200, 10], [600, 12], [900, 9]], timed: true };
const ski = { season: ['2026-12-03', '2027-04-04'] as [string, string], hours: [9.25, 16] as [number, number], lifts: { Gondola: [7.75, 22] as [number, number] } }, /* a zone whose offset never changes: British Columbia's own did in 2026 */ tz = 'Etc/GMT+8';
const at = (s: string) => Date.parse(s + '-08:00');

describe('ski lifts', () => {
  it('turn in the hours and season of their city, and only the lifts it has names for', () => {
    const go = (t: string, n = 'Test Express') => turning({ ...lift, n }, at(t), ski, tz);
    expect(go('2026-12-23T09:14')).toBe(false); expect(go('2026-12-23T09:15')).toBe(true); expect(go('2026-12-23T15:59')).toBe(true); expect(go('2026-12-23T16:00')).toBe(false);
    expect(go('2026-12-23T21:30', 'Gondola')).toBe(true); expect(go('2026-12-23T12:00', '')).toBe(false); expect(go('2026-12-02T12:00')).toBe(false); expect(turning(lift, Date.parse('2027-04-04T12:00-08:00'), ski, tz)).toBe(true); expect(turning(lift, Date.parse('2027-04-05T12:00-08:00'), ski, tz)).toBe(false);
    expect(turning(lift, at('2026-12-23T12:00'), null, tz)).toBe(false);
  });
  it('hang their rope from the towers and keep it off the snow', () => {
    const r = rope(lift); expect(r.length).toBeCloseTo(1000); expect(r.x[0]).toBe(0); expect(r.x[r.x.length - 1]).toBeCloseTo(1000); expect(r.towers.map((t) => t[3])).toEqual([10, 12, 9]);
    const ground = (x: number) => (x < 600 ? 1700 + x / 4 : 1850 + ((x - 600) * 150) / 400); r.x.forEach((x, i) => { expect(r.y[i] - ground(x)).toBeGreaterThanOrEqual(3.49); expect(r.y[i] - ground(x)).toBeLessThan(13); }); expect(r.s.every((s, i) => !i || s > r.s[i - 1])).toBe(true);
    const j = r.s.findIndex((s) => Math.abs(s - 600) < 1e-6); expect(r.y[j]).toBeCloseTo(1862);
  });
  it('carry their chairs up one side and down the other', () => { expect(onLoop(100, 1000)).toEqual({ s: 100, up: true }); expect(onLoop(1100, 1000)).toEqual({ s: 900, up: false }); expect(onLoop(2100, 1000)).toEqual({ s: 100, up: true }); expect(onLoop(-100, 1000)).toEqual({ s: 100, up: false }); });
  it('keep a ski hill\'s hours only where there is a run beside them', () => { const run = (x: number, n: number) => ({ n: 'A', d: 1, g: 0, l: 0, a: 0, p: [x, n, x + 50, n] }); expect(onHill(lift, [run(9000, 0), run(1100, 100)])).toBe(true); expect(onHill(lift, [run(9000, 0)])).toBe(false); expect(onHill(lift, [])).toBe(false); });
  it('are called what they are', () => { expect(liftKind(lift)).toBe('Chair lift, 4 seats'); expect(liftKind({ ...lift, k: 't-bar', s: 2 })).toBe('T-bar'); });
  it('are refused with a season or hours that make no sense', () => {
    const c = (s: unknown) => ({ v: 1, id: 'x', name: 'X', title: 'X', region: 'X', description: 'X', tz, center: { lat: 1, lon: 1 }, bounds: { south: 0, west: 0, north: 2, east: 2 }, view: { open: { x: 0, z: 0, dist: 1, az: 0, tilt: 1 } }, ski: s });
    expect(check(c(ski), 'x').ski).toEqual(ski); for (const bad of [{}, { season: ['2027-04-04', '2026-12-03'], hours: [9, 16] }, { season: ['Dec 3', 'Apr 4'], hours: [9, 16] }, { ...ski, hours: [16, 9] }, { ...ski, lifts: { A: [9, 25] } }]) expect(() => check(c(bad), 'x')).toThrow('"ski"');
  });
});
