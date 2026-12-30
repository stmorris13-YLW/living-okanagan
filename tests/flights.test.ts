import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CITY } from '../shared/city.ts';
import { toX, toZ } from '../shared/geo.ts';
import { FAR_OFF } from '../web/src/engine/camera.ts';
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

/** where the villages and hills that the names speak of lie */
const PLACES: Record<string, [number, number]> = { Vernon: [50.267, -119.272], Oyama: [50.112, -119.366], Fintry: [50.138, -119.5], 'Carr’s Landing': [50.1132, -119.4636], 'Okanagan Centre': [50.0475, -119.4504], Peachland: [49.7666, -119.7505], Summerland: [49.5998, -119.667], Naramata: [49.5979, -119.5998], Penticton: [49.4991, -119.5937], 'Giant’s Head': [49.5867, -119.684], 'Mount Boucherie': [49.8553, -119.5675], 'Knox Mountain': [49.9085, -119.4895], 'Black Mountain': [49.886, -119.32], 'Okanagan Mission': [49.8166, -119.4834], 'Pandosy Village': [49.863, -119.491], 'Myra Canyon': [49.785, -119.315], 'Big White': [49.7215, -118.929], SilverStar: [50.359, -119.061], 'the bridge': [49.8817, -119.5085] };
/** where a point on the map stands in a picture 1.6 times as wide as high: -1 to 1 across and up */
const seen = (q: Mark, [la, lo]: [number, number], fov = FAR_OFF.fov) => {
  const t = (q.tilt * Math.PI) / 180, a = (q.az * Math.PI) / 180, c = { x: toX(q.at[1]), z: toZ(q.at[0]), dist: q.dist, az: q.az, tilt: q.tilt }, e = eye(c, 0), d = [toX(lo) - e[0], -e[1], toZ(la) - e[2]], dot = (u: number[]) => u[0] * d[0] + u[1] * d[1] + u[2] * d[2], z = dot([Math.sin(a) * Math.cos(t), -Math.sin(t), -Math.cos(a) * Math.cos(t)]), T = Math.tan((fov * Math.PI) / 360);
  return z <= 0 ? [9, 9] : [dot([Math.cos(a), 0, Math.sin(a)]) / z / T / 1.6, dot([Math.sin(a) * Math.sin(t), Math.cos(t), -Math.cos(a) * Math.sin(t)]) / z / T];
};
it.runIf(CITY.id === 'kelowna')('a view shows what it is named after', () => {
  const { flights } = JSON.parse(readFileSync(file, 'utf8')) as { flights: Course[] }, out: string[] = []; let n = 0;
  for (const f of flights) for (const q of f.marks) for (const [name, at] of Object.entries(PLACES)) if (q.n?.toLowerCase().includes(name.toLowerCase()) && !/slopes|below|bench|above|south of/i.test(q.n)) { n++; const [x, y] = seen(q, at); if (Math.abs(x) > 0.95 || Math.abs(y) > 0.95) out.push(`${f.id}: ${q.n}: ${name} at ${x.toFixed(2)}, ${y.toFixed(2)}`); }
  expect(out).toEqual([]); expect(n).toBeGreaterThan(15);
});
it('names the view that is nearest', () => { const w = new Way(marks), m = (w.at[0] + w.at[1]) / 2; expect(w.near(m - 0.1)).toBe(0); expect(w.near(m + 0.1)).toBe(1); expect(w.near(w.long)).toBe(3); });
