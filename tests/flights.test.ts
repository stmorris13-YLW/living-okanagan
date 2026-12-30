import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CITY } from '../shared/city.ts';
import { toX, toZ } from '../shared/geo.ts';
import { eye, legs, Way, type Course, type Mark } from '../web/src/live/flights.ts';

const M = (lat: number, lon: number, o: Partial<Mark> = {}): Mark => ({ at: [lat, lon], dist: 4000, az: 0, tilt: 30, ...o }), { lat, lon } = CITY.center;
const marks = [M(lat, lon, { az: 350 }), M(lat + 0.05, lon, { az: 20, dist: 8000 }), M(lat + 0.1, lon + 0.05, { az: 100, dist: 3000 }), M(lat + 0.1, lon + 0.05, { az: 170, dist: 3000 })];
describe('the way of a flight', () => {
  const w = new Way(marks);
  it('goes through every view, at rest at both ends', () => { marks.forEach((q, i) => { const p = w.pose(w.at[i]); expect(p.x).toBeCloseTo(toX(q.at[1]), 3); expect(p.z).toBeCloseTo(toZ(q.at[0]), 3); expect(p.dist).toBeCloseTo(q.dist, 3); }); const a = w.pose(0), b = w.pose(0.05); expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(2); expect(w.pose(-5)).toEqual(w.pose(0)); expect(w.pose(1e6)).toEqual(w.pose(w.long)); });
  it('turns the short way round', () => { expect(w.views.map((v) => v.az)).toEqual([350, 380, 460, 530]); });
  it('never jerks, and never goes nearer or lower than the views it lies between', () => { for (let t = 0.1; t < w.long; t += 0.1) { const a = w.pose(t - 0.1), b = w.pose(t), i = Math.min(w.at.length - 2, w.leg(t)), lo = Math.min(w.views[i].dist, w.views[i + 1].dist); expect(Math.abs(b.az - a.az)).toBeLessThan(1.5); expect(b.dist).toBeGreaterThan(Math.min(lo, w.views[Math.max(0, i - 1)].dist) - 1); expect(b.tilt).toBeGreaterThan(29.99); } });
  it('knows which view was passed last', () => { expect(w.leg(0)).toBe(0); expect(w.leg(w.at[1])).toBe(1); expect(w.leg(w.at[2] - 0.01)).toBe(1); expect(w.leg(w.long + 9)).toBe(3); });
  it('takes longer for a longer leg, and five seconds at least', () => { expect(legs(w.views)[0]).toBeGreaterThan(legs([w.views[0], w.views[0]])[0]); expect(legs([w.views[0], w.views[0]])).toEqual([5]); });
});
it('the camera stands where camera.ts puts it: south of what it looks at when it looks north', () => { const [x, y, z] = eye({ x: 10, z: 20, dist: 1000, az: 0, tilt: 30 }, 340); expect(x).toBeCloseTo(10); expect(y).toBeCloseTo(840); expect(z).toBeCloseTo(20 + 866.03, 1); });

const file = new URL(`../cities/${CITY.id}/static/city/flights.json`, import.meta.url);
it.runIf(CITY.flights)('the flights of this city are whole, inside its map, and of a length to sit through', () => {
  expect(existsSync(file)).toBe(true); const { flights } = JSON.parse(readFileSync(file, 'utf8')) as { flights: Course[] }; expect(flights.length).toBeGreaterThan(3); expect(new Set(flights.map((f) => f.id)).size).toBe(flights.length); const b = CITY.bounds as { south: number; north: number; west: number; east: number };
  for (const f of flights) { const w = new Way(f.marks); expect(w.long, f.id).toBeGreaterThan(35); expect(w.long, f.id).toBeLessThan(240); expect(f.marks[0].n, f.id).toBeTruthy(); for (const q of f.marks) { expect(q.at[0]).toBeGreaterThan(b.south); expect(q.at[0]).toBeLessThan(b.north); expect(q.at[1]).toBeGreaterThan(b.west); expect(q.at[1]).toBeLessThan(b.east); }
    for (let t = 1; t < w.long; t++) { const p = w.pose(t), a = w.pose(t - 1); expect(Math.hypot(p.x - a.x, p.z - a.z) / p.dist, `${f.id} at ${t} s`).toBeLessThan(0.22); expect(Math.abs(p.az - a.az), `${f.id} turns at ${t} s`).toBeLessThan(12); expect(p.tilt).toBeGreaterThan(15); } }
});
