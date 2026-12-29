import { describe, expect, it } from 'vitest';
import { check } from '../shared/city.ts';
import { hillOf, liftKind, onHill, onLoop, rope, turning, type Lift } from '../web/src/live/ski.ts';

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
  it('keep the hours of their own hill where a city has two, with a change in the season and night skiing', () => {
    const two = [{ ...ski, at: [0, 0] as [number, number] }, { at: [30000, 70000] as [number, number], season: ['2026-12-12', '2027-04-04'] as [string, string], hours: [9, 16] as [number, number], then: ['2027-02-01', [8.5, 15.5]] as [string, [number, number]], nights: { until: 20.5, lifts: ['Queen'], days: [5, 6], also: ['2026-12-28'] } }];
    const far: Lift = { ...lift, p: lift.p.map(([x, n, g]): [number, number, number] => [x + 29000, n + 70000, g]) }, go = (t: string, n = 'Test Express') => turning({ ...far, n }, at(t), two, tz);
    expect(hillOf(500, 0, two)).toBe(two[0]); expect(hillOf(29000, 70000, two)).toBe(two[1]); expect(hillOf(0, 0, ski)).toBe(ski); expect(hillOf(0, 0, null)).toBe(null);
    expect(turning(lift, at('2026-12-05T12:00'), two, tz)).toBe(true); expect(go('2026-12-05T12:00')).toBe(false);                                         // each its own season
    expect(go('2027-01-31T08:45')).toBe(false); expect(go('2027-01-31T15:45')).toBe(true); expect(go('2027-02-01T08:45')).toBe(true); expect(go('2027-02-01T15:45')).toBe(false);   // and other hours from February
    expect(go('2026-12-25T20:15', 'Queen')).toBe(true); expect(go('2026-12-25T20:30', 'Queen')).toBe(false); expect(go('2026-12-25T20:15')).toBe(false);      // a Friday night, on the lift that is lit
    expect(go('2026-12-24T20:15', 'Queen')).toBe(false); expect(go('2026-12-28T20:15', 'Queen')).toBe(true); expect(go('2027-02-05T18:00', 'Queen')).toBe(true); // not a Thursday, but a Monday of the holidays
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
    const b = { ...ski, at: [0, 0] }, full = [b, { ...b, then: ['2027-02-01', [8.5, 15.5]], nights: { until: 20.5, lifts: ['A'], days: [5, 6], also: ['2026-12-27'] } }]; expect(check(c(full), 'x').ski).toEqual(full);
    for (const bad of [[], [b, ski], [{ ...b, at: [0] }], [{ ...b, then: ['February', [8, 15]] }], [{ ...b, then: ['2027-02-01', [15, 8]] }], [{ ...b, nights: { until: 20, lifts: [], days: [5] } }], [{ ...b, nights: { until: 20, lifts: ['A'], days: [7] } }], [{ ...b, nights: { until: 20, lifts: ['A'], days: [5], also: ['soon'] } }]]) expect(() => check(c(bad), 'x')).toThrow('"ski"');
    expect(check(c(ski), 'x').ski).toEqual(ski); for (const bad of [{}, { season: ['2027-04-04', '2026-12-03'], hours: [9, 16] }, { season: ['Dec 3', 'Apr 4'], hours: [9, 16] }, { ...ski, hours: [16, 9] }, { ...ski, lifts: { A: [9, 25] } }]) expect(() => check(c(bad), 'x')).toThrow('"ski"');
  });
});
