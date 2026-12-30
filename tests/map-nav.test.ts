import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { alike, Trail } from '../web/src/ui/back.ts';
import { metresPerPixel, pointOf, scaleBar } from '../web/src/ui/compass.ts';
import { grouped, nearestGroup, type View } from '../web/src/ui/views.ts';
import { CameraRig, type Pose } from '../web/src/engine/camera.ts';
import { withParts } from '../shared/city.ts';

const pose = (x: number, more: Partial<Pose> = {}): Pose => ({ x, z: 0, dist: 1000, az: 0, tilt: 30, ...more });
const rig = (ground = (_x: number, _z: number) => 0) => { vi.stubGlobal('addEventListener', () => {}); const r = new CameraRig({ addEventListener() {}, clientWidth: 1600, clientHeight: 900 } as any, () => null, ground); vi.unstubAllGlobals(); r.resize(1600, 900); return r; };
const settle = (r: CameraRig, s = 6) => { for (let t = 0; t < s; t += 0.02) r.update(0.02); };

describe('the scale', () => {
  it('is a round length that fits and fills two fifths of the room at least, at every zoom', () => {
    for (const metric of [true, false]) for (let mpp = 0.05; mpp < 60; mpp *= 1.07) {
      const s = scaleBar(mpp, 92, metric), [n, u] = s.text.replace(/,/g, '').split(' '), m = +n * { m: 1, km: 1000, ft: 0.3048, mi: 1609.344 }[u]!;
      expect(s.px).toBeLessThanOrEqual(92.001); expect(s.px).toBeGreaterThan(92 * 0.36); expect(s.px * mpp).toBeCloseTo(m, 6); expect(+n.replace(/^0\.|0+$/g, '').replace('.', ''), s.text).toSatisfy((d: number) => [1, 2, 5].includes(d));
    }
  });
  it('is written in the units of the city', () => { expect(scaleBar(1, 92, true).text).toBe('50 m'); expect(scaleBar(12, 92, true).text).toBe('1 km'); expect(scaleBar(1, 92, false).text).toBe('200 ft'); expect(scaleBar(10, 92, false).text).toBe('0.5 mi'); });
  it('is true across the middle of the picture at every zoom, tilt and bearing, and beside a card', () => {
    const r = rig(() => 420), a = new THREE.Vector3(), b = new THREE.Vector3();
    for (const dist of [220, 2600, 130000]) for (const tilt of [12, 38, 89]) for (const az of [0, 77, 200]) for (const shift of [0, 150]) {
      r.shift(0, -shift); r.snap({ x: 500, z: -900, dist, tilt, az }); settle(r); const t = (az * Math.PI) / 180, w = dist * 0.05; r.cam.updateMatrixWorld();
      a.copy(r.focus).project(r.cam); b.copy(r.focus).add(new THREE.Vector3(Math.cos(t) * w, 0, Math.sin(t) * w)).project(r.cam); const px = Math.hypot((b.x - a.x) * 800, (b.y - a.y) * 450);
      expect(w / px / metresPerPixel(r.cam.position.distanceTo(r.focus), r.cam.fov, 900), `${dist} ${tilt} ${az}`).toBeCloseTo(1, 3);
      const d = r.cam.getWorldDirection(new THREE.Vector3()), to = r.focus.clone().sub(r.cam.position).normalize(); expect(d.dot(to)).toBeCloseTo(1, 6);
    }
  });
});

describe('the arrow keys', () => {
  it('move the map only when nothing else has used them, and never behind a dialog', () => {
    const on: Record<string, (e: any) => void> = {}; let open = false; vi.stubGlobal('addEventListener', (k: string, f: any) => { on[k] = f; }); vi.stubGlobal('document', { querySelector: (q: string) => (open && q === 'dialog[open]' ? {} : null) });
    const r = new CameraRig({ addEventListener() {}, clientWidth: 1600, clientHeight: 900 } as any, () => null, () => 0); r.resize(1600, 900); const target = { closest: () => null };
    const press = (more = {}) => { r.snap(pose(0)); on.keydown({ key: 'ArrowRight', target, ...more }); for (let i = 0; i < 20; i++) r.update(0.02); on.keyup({ key: 'ArrowRight' }); return Math.hypot(r.goal.x, r.goal.z); };
    expect(press()).toBeGreaterThan(10); expect(press({ defaultPrevented: true })).toBe(0); open = true; expect(press()).toBe(0); vi.unstubAllGlobals();
  });
});
describe('the compass', () => {
  it('names the point it looks to, however often it has been round', () => { for (const [d, p] of [[0, 'north'], [22, 'north'], [23, 'northeast'], [90, 'east'], [-90, 'west'], [359, 'north'], [540, 'south'], [-1035, 'northeast']] as const) expect(pointOf(d)).toBe(p); });
  it('turns the short way to north, and stays with what is followed', () => {
    const r = rig(); r.snap(pose(0, { az: 350 })); r.north(); settle(r); expect(r.pose.az).toBeCloseTo(360, 3);
    r.snap(pose(0, { az: -100 })); const v = new THREE.Vector3(50, 0, 60); r.startFollow(() => v); r.north(); settle(r); expect(r.follow).not.toBeNull(); expect(r.pose.az).toBeCloseTo(0, 3); expect(r.pose.x).toBeCloseTo(50, 1);
  });
  it('lets a flight go on to where it leads', () => { const r = rig(); r.snap(pose(0, { az: 90 })); r.flyTo({ x: 9000, az: 45 }); settle(r, 1); r.north(); settle(r); expect(r.pose.x).toBeCloseTo(9000, 0); expect(((r.pose.az % 360) + 360) % 360).toBeCloseTo(0, 3); });
});

describe('Back', () => {
  const trail = () => { let t = 0; const l = new Trail(() => t); return { l, leave: (p: Pose, wait = 5000) => { t += wait; l.leave(p); } }; };
  it('returns through the views in the order they were left, and then has none', () => { const { l, leave } = trail(), [a, b] = [pose(0), pose(5000)]; leave(a); leave(b); expect(l.size).toBe(2); expect(l.back(pose(9000))).toEqual(a.x === 0 ? b : a); expect(l.back(b)).toEqual(a); expect(l.back(a)).toBeNull(); });
  it('takes a flight and the following that comes with it for one journey', () => { const { l, leave } = trail(); leave(pose(0)); leave(pose(5000), 60); expect(l.size).toBe(1); expect(l.back(pose(5100))).toEqual(pose(0)); });
  it('passes over a view that the map is at already, and keeps one of two alike', () => { const { l, leave } = trail(); leave(pose(0)); leave(pose(10)); expect(l.size).toBe(1); leave(pose(5000)); expect(l.back(pose(5010, { az: 361 }))).toEqual(pose(0)); });
  it('forgets the oldest of very many', () => { const { l, leave } = trail(); for (let i = 0; i < 99; i++) leave(pose(i * 5000)); expect(l.size).toBe(30); });
  it('tells views apart by place, distance, bearing and tilt', () => { const a = pose(0, { az: 359 }); expect(alike(a, pose(5, { az: 1 }))).toBe(true); for (const b of [pose(200, { az: 359 }), pose(0, { az: 359, dist: 1200 }), pose(0, { az: 20 }), pose(0, { az: 359, tilt: 50 })]) expect(alike(a, b)).toBe(false); });
  it('is told by the camera of flights and followings, not of turns or its own way back; and pressed in the middle of a flight it returns to where that began', () => {
    const r = rig(), l = new Trail(() => (t += 1000)); let t = 0, n = 0; r.onLeave = (p) => { n++; l.leave(p); }; r.snap(pose(0));
    r.flyTo({ x: 9000 }); settle(r, 1); expect(r.pose.x).toBeGreaterThan(1); expect(r.pose.x).toBeLessThan(8999); r.north(); expect(n).toBe(1);
    r.flyTo(l.back(r.goal)!, undefined, true); settle(r); expect(r.pose.x).toBeCloseTo(0, 0); expect(n).toBe(1); expect(l.size).toBe(0); r.startFollow(() => null); expect(n).toBe(2);
  });
  it('is there at once for whoever asked for less motion', () => { vi.stubGlobal('matchMedia', () => ({ matches: true })); const r = rig(() => 700); r.calm = true; vi.stubGlobal('matchMedia', () => ({ matches: true })); r.flyTo({ x: 9000, az: 90 }); vi.unstubAllGlobals(); expect(r.pose.x).toBe(9000); expect(r.focus.y).toBe(700); settle(r, 0.1); expect(r.pose.x).toBe(9000); });
});

describe('with less motion asked for', () => {
  const calm = (on: boolean) => { const r = rig(); r.calm = true; r.snap(pose(0)); vi.stubGlobal('matchMedia', () => ({ matches: on })); return r; };
  it('is beside what is followed at once, and goes on with it', () => { let x = 9000; const r = calm(true); r.startFollow(() => new THREE.Vector3(x, 0, 0)); r.goal.dist = 700; r.update(0.016); expect([r.pose.x, r.pose.dist]).toEqual([9000, 700]); x = 9100; settle(r); expect(r.pose.x).toBeCloseTo(9100, 0); vi.unstubAllGlobals(); });
  it('does not turn by itself', () => { for (const on of [true, false]) { const r = calm(on), az = r.pose.az; r.drift = 1; settle(r); if (on) expect(r.pose.az).toBe(az); else expect(r.pose.az).not.toBe(az); vi.unstubAllGlobals(); } });
  it('comes to what is followed on the way for everyone else', () => { const r = calm(false); r.startFollow(() => new THREE.Vector3(9000, 0, 0)); r.update(0.016); expect(r.pose.x).toBeLessThan(4000); vi.unstubAllGlobals(); });
});

describe('views in groups', () => {
  const v = (n: string, x: number, g?: string, dist = 1000): View => (g ? [n, { x, z: 0, dist }, g] : [n, { x, z: 0, dist }]);
  it('stand in the order of the files, each group once', () => { expect(grouped([v('a', 0, 'A'), v('b', 0, 'B'), v('c', 0, 'A')]).map(([g, l]) => [g, l.map((q) => q[0])])).toEqual([['A', ['a', 'c']], ['B', ['b']]]); });
  it('are one plain list in a city that has none', () => { expect(grouped([v('a', 0), v('b', 0)])).toHaveLength(1); });
  it('open at the group one is near', () => { const l = [v('all', 0, 'All', 90000), v('a', 0, 'A'), v('b', 9000, 'B')]; expect(nearestGroup(l, pose(8000))).toBe('B'); expect(nearestGroup(l, pose(100))).toBe('A'); expect(nearestGroup(l, pose(8000, { dist: 60000 }))).toBe('All'); });
  it('get the group of their file, but for one that names its own', () => {
    expect(withParts({ v: 1, places: [['All', {}]] }, [['a.json', { group: 'G', places: [['A', {}], ['B', {}, 'H']], landmarks: [{ name: 'M' }] }]])).toEqual({ v: 1, places: [['All', {}], ['A', {}, 'G'], ['B', {}, 'H']], landmarks: [{ name: 'M' }] });
    for (const group of [1, '']) expect(() => withParts({ v: 1 }, [['a.json', { group }]])).toThrow(/^a\.json: "group"/);
  });
});
