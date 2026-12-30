import { describe, expect, it } from 'vitest';
import type { Line } from '../web/src/engine/lanes.ts';
import { linesOf } from '../web/src/engine/lanes.ts';
import { CARS, NAMES, vehicleTable } from '../web/src/engine/vehicles.ts';
import { DENSITY, Drivers, type Car, type Kind } from '../web/src/live/drivers.ts';
import { AVENUE, CYCLE, type Marks, RoadNet, STREET, Way } from '../web/src/live/roadnet.ts';
import { KINDS } from '../web/src/live/traffic.ts';
import { MODELS } from '../web/src/live/models.ts';

const line = (mat: number, w: number, info: number, ...p: number[]): Line => { const q = new Float32Array((p.length / 2) * 4); for (let i = 0; i < p.length / 2; i++) { q[i * 4] = p[i * 2]; q[i * 4 + 2] = p[i * 2 + 1]; } return { mat, w, info, up: false, rise: false, p: q } as unknown as Line; };
/** two streets of the given lanes that cross at the middle */
const cross = (marks: Partial<Marks> = {}, lanes = 2) => { const n = new RoadNet({ signals: [], stops: [], walks: [], ...marks }); const w = 3.6 * lanes + 1.6; n.add('0_0', [line(AVENUE, w, lanes, -300, 0, 0, 0), line(AVENUE, w, lanes, 0, 0, 300, 0), line(AVENUE, w, lanes, 0, -300, 0, 0), line(AVENUE, w, lanes, 0, 0, 0, 300)], 0, 0); n.settle(); return n; };
const CAR: Kind[] = [{ name: 'car', share: 1, len: 4.6, w: 1.85, pep: 1 }];
const lanesOf = (n: RoadNet) => [...n.edges.values()].flatMap((e) => [...e.f, ...e.b]);
const where = { x: 0, y: 0, z: 0, hx: 1, hz: 0, up: 0, roll: 0, v: 0 };

describe('the lanes of a street', () => {
  it('drives on the right, clear of the yellow line, on any number of lanes', () => {
    for (const k of [1, 2, 3, 4, 5]) for (const l of lanesOf(cross({}, k))) {
      l.at(l.len / 2, where); const right = where.x * -where.hz + where.z * where.hx, yellow = k < 2 ? 0 : ((k >> 1) - k / 2) * 3.6 * (l.ahead ? 1 : -1); expect(right - yellow, `${k} lanes`).toBeGreaterThan(0.9);
    }
  });
  it('joins every lane that comes in to one that leads out', () => { for (const l of lanesOf(cross())) if (l.to.node.arms.length > 2) { expect(l.out.length).toBeGreaterThan(0); for (const w of l.out) expect(w.len).toBeGreaterThan(0.5); } });
  it('takes up the streets of a tile with all that led into them', () => { const n = cross(); n.remove('0_0', () => {}); n.settle(); expect(n.edges.size).toBe(0); });
});

describe('the lights', () => {
  it('gives streets that cross turns, never both at once', () => {
    const n = cross({ signals: [2, 1] }), [s] = [...n.signals]; expect(n.signals.size).toBe(1); const p = [...new Set(s.nodes.flatMap((m) => m.arms.map((a) => a.phase!)))]; expect(p.length).toBe(2);
    let both = 0; for (let t = 0; t < CYCLE; t += 0.25) if (RoadNet.shows(p[0], t) < 2 && RoadNet.shows(p[1], t) < 2) both++; expect(both).toBe(0);
  });
  it('stands one post up for each street, off the roadway, facing it', () => { const n = cross({ signals: [0, 0] }), l = n.posts([...n.signals][0]); expect(l.length).toBe(4); for (const p of l) { expect(Math.min(Math.abs(p.x), Math.abs(p.z))).toBeGreaterThan(4.4); expect(p.x * p.hx + p.z * p.hz).toBeLessThan(0); } });
  it('has no lights where the map tells of none', () => expect(cross().signals.size).toBe(0));
  it('gives a signal by the border of a tile to the same junction, whichever tile comes first', () => {
    const west = [line(AVENUE, 8.8, 2, -300, 0, -14, 0), line(AVENUE, 8.8, 2, -14, 0, 0, 0), line(AVENUE, 8.8, 2, -14, -200, -14, 0), line(AVENUE, 8.8, 2, -14, 0, -14, 200)], east = [line(AVENUE, 8.8, 2, 0, 0, 16, 0), line(STREET, 6, 2, 16, -200, 16, 0), line(AVENUE, 8.8, 2, 16, 0, 300, 0)];
    const lit = (l: [string, Line[]][]) => { const n = new RoadNet({ signals: [-14, 1], stops: [], walks: [] }); for (const [k, q] of l) { n.add(k, q, 0, 0); n.settle(); } return [...n.signals].flatMap((q) => q.nodes.map((m) => m.x)); };
    expect(lit([['w', west], ['e', east]])).toEqual([-14]); expect(lit([['e', east], ['w', west]])).toEqual([-14]);
  });
  it('goes over nothing again when no new signal is told of', () => { const n = cross({ signals: [0, 0] }), v = n.version; expect(v).toBeGreaterThan(0); n.mark({ signals: [0.2, 0] }); n.settle(); expect(n.version).toBe(v); n.mark({ signals: [900, 900] }); n.settle(); expect(n.version).toBe(v); n.add('more', [line(STREET, 6, 2, 0, 300, 90, 300)], 0, 0); n.settle(); expect(n.version).toBeGreaterThan(v); });
  it('waits before a crossing', () => { const n = cross({ signals: [0, 0], walks: [14, 0] }); const l = lanesOf(n).filter((q) => q.hold > 0); expect(l.length).toBeGreaterThan(0); for (const q of l) { q.at(q.len - q.hold, where); expect(where.x).toBeGreaterThan(16); } });
});

/** drives for a while; what went wrong */
function drive(n: RoadNet, secs: number, seed = 3) {
  const d = new Drivers(n, CAR, seed), was = new Map<Car, [unknown, number]>(); let red = 0, waited = 0, stop = 0, hit = 0, longest = 0; d.fill(0, 0, 400, 1, 60, true);
  for (let k = 0; k < secs * 20; k++) {
    for (const c of d.cars) was.set(c, [c.path, c.s]); d.step(0.05); if (k % 20 === 0) d.fill(0, 0, 400, 1, 60, false, () => true);
    for (const c of d.cars) {
      longest = Math.max(longest, c.stood); if (c.v < 0.3) waited++; const o = was.get(c); if (!o || o[0] instanceof Way) continue; const l = o[0] as ReturnType<typeof lanesOf>[number], line = l.len - l.hold;
      if (o[1] + c.nose < line && (c.path === l ? c.s + c.nose : Infinity) >= line) { if (l.to.phase !== null && RoadNet.shows(l.to.phase, d.time) === 2 && k > 200) red++; if (l.to.stop && !c.halted && k > 200) stop++; }
    }
    if (k % 10 === 0) for (const a of d.cars) for (const b of d.cars) if (a.id < b.id && a.path === b.path && Math.abs(a.s - b.s) < 4 && a.fade > 0.9 && b.fade > 0.9) hit++;
  }
  return { d, red, waited, stop, hit, longest };
}
describe('the drivers', () => {
  it('stop at red, go on at green, and do not run into each other', () => { const r = drive(cross({ signals: [0, 0] }), 200); expect(r.red).toBe(0); expect(r.hit).toBe(0); expect(r.waited).toBeGreaterThan(20); expect(r.longest).toBeLessThan(2 * CYCLE); });
  it('lose their leave with the green while they stand at the line', () => {
    const n = cross({ signals: [0, 0] }), d = new Drivers(n, CAR, 1), l = lanesOf(n).find((q) => q.to.phase !== null)!; let t = 0; while (RoadNet.shows(l.to.phase!, t) !== 0) t += 0.5; d.time = t;
    const c = d.spawn(l, l.len / 2)!; for (let i = 0; i < 400 && !(c.leave.length && c.path === l); i++) d.step(0.05); expect(c.leave.length).toBeGreaterThan(0);
    c.s = l.len - l.hold - c.nose - 0.75; c.v = 0; while (RoadNet.shows(l.to.phase!, t) !== 2) t += 0.5; d.time = t; for (let i = 0; i < 100; i++) d.step(0.05); expect(c.path).toBe(l); expect(c.s + c.nose).toBeLessThanOrEqual(l.len - l.hold);
  });
  it('stop at a stop sign before they go', () => { const r = drive(cross({ stops: [0, 14, 0, -14] }), 120); expect(r.stop).toBe(0); expect(r.waited).toBeGreaterThan(0); expect(r.longest).toBeLessThan(90); });
  it('stay in number near what the streets would have', () => { const { d } = drive(cross({ signals: [0, 0] }), 60), want = lanesOf(d.net).reduce((s, l) => s + (l.len / 1000) * DENSITY[AVENUE], 0); expect(d.cars.length).toBeGreaterThan(want * 0.6); expect(d.cars.length).toBeLessThan(want * 1.4 + 4); });
  it('are fewer than half of the 18 to a kilometre of lane there used to be on an avenue', () => { expect(DENSITY[AVENUE]).toBeLessThan(9.2); expect(DENSITY[STREET]).toBeLessThan(2.9); });
  it('are the same for the same start', () => { const at = () => drive(cross({ signals: [0, 0] }), 20).d.cars.map((c) => [c.id, c.s.toFixed(3)]); expect(at()).toEqual(at()); });
});

describe('the shapes', () => {
  it('has a shape for each kind of vehicle, in the same order', () => { expect(KINDS.map((k) => k.name)).toEqual(NAMES); expect(CARS).toBeGreaterThanOrEqual(12); expect(NAMES.length).toBeGreaterThanOrEqual(20); });
  it('is as long and as wide as the driver takes it to be', () => {
    const { tex, counts } = vehicleTable(), w = tex.image.width, d = tex.image.data as Uint16Array, half = (h: number) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return s * (e ? 2 ** (e - 15) * (1 + f / 1024) : 2 ** -14 * (f / 1024)); };
    KINDS.forEach((k, i) => { let lo = Infinity, hi = -Infinity, y = Infinity; for (let j = 0; j < counts[i < CARS ? 0 : 3]; j++) { const o = (i * 6 * w + j) * 4, z = half(d[o]), h = half(d[o + 1]), W = half(d[o + 2]); if (!h && !z && !W) continue; lo = Math.min(lo, z); hi = Math.max(hi, z); y = Math.min(y, h); } expect(hi - lo, k.name).toBeGreaterThan(k.len * 0.9); expect(hi - lo, k.name).toBeLessThan(k.len * 1.12 + (k.tow ? 1.5 : 0.3))   // a drawbar reaches past what it pulls
     ; expect(y, k.name).toBeGreaterThan(-0.05); });
  });
  it('keeps a plain bus for afar', () => { for (const k of ['bus', 'artic', 'shuttle']) { const n = (m: string) => MODELS[m].geo.getAttribute('position').count / 3; expect(n(k + 'far')).toBeLessThan(260); expect(n(k)).toBeLessThan(2600); expect(MODELS[k + 'far'].len).toBe(MODELS[k].len); const b = MODELS[k].geo; b.computeBoundingBox(); const s = b.boundingBox!; expect(s.max.z - s.min.z).toBeGreaterThan(MODELS[k].len); expect(s.max.z - s.min.z).toBeLessThan(MODELS[k].len + 0.8); expect(s.min.y).toBeGreaterThanOrEqual(-0.001); } });
});

it('reads no street out of a tile that has none', () => expect(linesOf({} as never)).toEqual([]));
