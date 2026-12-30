import * as THREE from 'three';
import { CITY } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';

/** Where the camera's focus may go: the city's bounds and 4 km more; anywhere within 100 km while following something
 *  (an aircraft on approach can be far beyond the mapped area). [x min, x max, z min, z max] in local metres. */
export function focusLimits(following: boolean): [number, number, number, number] {
  if (following) return [-100000, 100000, -100000, 100000];
  const b = CITY.bounds; return [toX(b.west) - 4000, toX(b.east) + 4000, toZ(b.north) - 4000, toZ(b.south) + 4000];
}

export interface Pose { x: number; z: number; dist: number; az: number; tilt: number }
/** How near the camera may come: metres to the focus, degrees above the horizon, metres kept above the ground, the lens, and how high over the ground it looks. */
export interface Reach { dist: number; tilt: number; clear: number; fov: number; lift: number }
/** the map as it always is */ export const FAR_OFF: Reach = { dist: 220, tilt: 12, clear: 40, fov: 20, lift: 0 };
/** down among things a few metres high, with a wider lens: for a visitor who asked to look round a place */ export const CLOSE_UP: Reach = { dist: 13, tilt: 5, clear: 1.5, fov: 38, lift: 1.1 };
/** Where the picture begins, close up: just before the nearest ground in view, so that what hangs between (a tree, a roof) is cut away. */
export const cutAt = (dist: number, tilt: number, fov: number) => { const t = (tilt * Math.PI) / 180, h = (fov * Math.PI) / 360; return dist * Math.min(0.45, (0.9 * Math.sin(t) * Math.cos(h)) / Math.sin(t + h)); };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** how much of the close view there is `dist` metres off: none of it on the way in from afar, where its short shadows and its cut through the trees would show */
export const nearing = (dist: number) => clamp(Math.log(900 / dist) / Math.log(900 / 260), 0, 1);

/** Long-lens orbit camera: the narrow field of view gives the miniature, near-isometric look. */
export class CameraRig {
  cam = new THREE.PerspectiveCamera(20, 1, 10, 200000);
  /** az: compass bearing the camera looks toward; tilt: degrees above the horizon */
  pose: Pose = { x: 900, z: -300, dist: 6400, az: 318, tilt: 42 };
  goal: Pose = { ...this.pose };
  /** heed a visitor's wish for less motion: a flight is there at once */ calm = false; private still() { return this.calm && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  focus = new THREE.Vector3(); private focusY = 10;
  follow: (() => THREE.Vector3 | null) | null = null;
  onUser: (() => void) | null = null; onFollowLost: (() => void) | null = null; /** the page sent the map elsewhere, not the visitor's hand */ onSent: (() => void) | null = null; /** it is about to, away from this view */ onLeave: ((from: Pose) => void) | null = null;
  private fly: { a: Pose; b: Pose; t: number; T: number; hop: number } | null = null;
  private ptr = new Map<number, { x: number; y: number }>(); private mode: 'pan' | 'rot' | null = null; private grab: THREE.Vector3 | null = null; private pinch = 0; private pinchAng = 0; private vel = { x: 0, z: 0 }; private moved = 0;
  /** how far the middle of the picture lies from that of the screen, in its pixels: now, and where it is going */ private off = { x: 0, y: 0 }; private to = { x: 0, y: 0 };
  /** single letters and signs move the view; the arrow keys always do */ letters = true; private keys = new Set<string>(); /** how near it may come now; while it changes the view follows */ reach: Reach = FAR_OFF; /** 0 the map as it always is, 1 close up */ close = 0; private lift = 0; private clear = FAR_OFF.clear; drift = 0; private followBlend = 0; /** be beside what is followed at once */ private jump = false;
  constructor(private el: HTMLElement, private groundAt: (r: THREE.Ray, o?: THREE.Vector3) => THREE.Vector3 | null, private h: (x: number, z: number) => number) {
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId); this.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.moved = 0; this.vel.x = this.vel.z = 0;
      if (this.ptr.size === 1) { this.mode = e.button === 2 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button === 1 ? 'rot' : 'pan'; this.grab = this.rayGround(e.clientX, e.clientY); } else { this.mode = null; const [a, b] = [...this.ptr.values()]; this.pinch = Math.hypot(a.x - b.x, a.y - b.y); this.pinchAng = Math.atan2(b.y - a.y, b.x - a.x); }
    });
    el.addEventListener('pointermove', (e) => {
      const p = this.ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; this.moved += Math.abs(dx) + Math.abs(dy);
      if (this.ptr.size === 2) {
        p.x = e.clientX; p.y = e.clientY; const [a, b] = [...this.ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x); this.user();
        if (this.pinch > 0) this.goal.dist = clamp(this.goal.dist * (this.pinch / Math.max(d, 1)), this.reach.dist, Math.max(130000, this.goal.dist)); let da = ang - this.pinchAng; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; this.goal.az -= (da * 180) / Math.PI; this.goal.tilt = clamp(this.goal.tilt + dy * 0.06, this.reach.tilt, 89); this.pinch = d; this.pinchAng = ang; return;
      }
      if (this.moved < 4) return; p.x = e.clientX; p.y = e.clientY;
      if (this.mode === 'rot') { this.user(true); this.goal.az -= dx * 0.28; this.goal.tilt = clamp(this.goal.tilt + dy * 0.2, this.reach.tilt, 89); }
      else if (this.mode === 'pan') { this.user(); const g = this.rayGround(e.clientX, e.clientY); if (g && this.grab) { const mx = this.grab.x - g.x, mz = this.grab.z - g.z; this.goal.x += mx; this.goal.z += mz; this.pose.x += mx; this.pose.z += mz; this.vel.x = this.vel.x * 0.6 + mx * 0.4; this.vel.z = this.vel.z * 0.6 + mz * 0.4; this.place(); } else this.grab = g; }
    });
    const up = (e: PointerEvent) => { if (this.ptr.delete(e.pointerId) && this.mode === 'pan' && this.moved > 4) { this.goal.x += this.vel.x * 7; this.goal.z += this.vel.z * 7; } this.mode = null; if (this.ptr.size === 1) { const [p] = this.ptr.values(); this.mode = 'pan'; this.grab = this.rayGround(p.x, p.y); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('wheel', (e) => {
      e.preventDefault(); this.user(true); const k = Math.exp(clamp(e.deltaY * (e.deltaMode ? 18 : 1), -240, 240) * (e.ctrlKey ? 0.006 : 0.0016)), nd = clamp(this.goal.dist * k, this.reach.dist, Math.max(130000, this.goal.dist)), f = nd / this.goal.dist;
      if (!this.follow) { const g = this.rayGround(e.clientX, e.clientY); if (g && g.distanceTo(this.focus) < this.goal.dist * 1.5) { this.goal.x += (g.x - this.goal.x) * (1 - f); this.goal.z += (g.z - this.goal.z) * (1 - f); } } this.goal.dist = nd;
    }, { passive: false });
    addEventListener('keydown', (e) => { if (e.defaultPrevented /* a chart or a list has used it */ || document.querySelector('dialog[open]') || (e.target as HTMLElement).closest?.('input,textarea')) return; if (!e.metaKey && !e.ctrlKey && (this.letters || e.key.startsWith('Arrow'))) this.keys.add(e.key.toLowerCase()); }); addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase())); addEventListener('blur', () => this.keys.clear());
  }
  get wasDrag() { return this.moved > 6; }
  private user(keepFollow = false) { this.fly = null; this.drift = 0; if (!keepFollow && this.follow) { this.follow = null; this.onFollowLost?.(); } this.onUser?.(); }
  ray(cx: number, cy: number) { const r = this.el.getBoundingClientRect(), v = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(v, this.cam); return rc.ray; }
  private rayGround(cx: number, cy: number) { return this.groundAt(this.ray(cx, cy), new THREE.Vector3()); }
  /** quiet: no journey to come back from, but a nudge, a turn, or the way back itself. Whoever asked for less motion is there at once. */
  flyTo(p: Partial<Pose>, T?: number, quiet = false) {
    if (!quiet) this.onLeave?.({ ...this.goal });
    const a = { ...this.pose }, b = { ...this.goal, ...p }; b.az = a.az + ((((b.az - a.az) % 360) + 540) % 360) - 180; const d = Math.hypot(b.x - a.x, b.z - a.z), hop = Math.max(0, d * 1.1 - Math.max(a.dist, b.dist)) * 0.8;
    this.follow = null; this.fly = { a, b, t: 0, T: T ?? clamp(0.9 + Math.log10(1 + d / 400) * 0.9, 0.9, 4), hop }; this.goal = { ...b }; if (this.still()) { this.fly = null; Object.assign(this.pose, b); this.focusY = Math.max(0, this.h(b.x, b.z)); this.place(); } this.onSent?.();
  }
  /** Turns to north where it stands: a flight goes on to where it was going, and what is followed stays followed. */
  north() {
    this.drift = 0; if (!this.follow) { this.flyTo({ az: 0 }, Math.max(0.8, this.fly ? (1 - this.fly.t) * this.fly.T : 0), true); return; }
    this.goal.az = 360 * Math.round(this.pose.az / 360); if (this.still()) this.pose.az = this.goal.az;
  }
  startFollow(fn: () => THREE.Vector3 | null) { if (!this.follow) this.onLeave?.({ ...this.goal }); this.follow = fn; this.fly = null; this.followBlend = 0; this.jump = this.still(); this.onSent?.(); }
  snap(p: Partial<Pose>) { Object.assign(this.pose, p); Object.assign(this.goal, p); this.fly = null; }
  /** Moves the middle of the picture on the screen: right and down, in its pixels. */
  shift(x: number, y: number) { this.to = { x, y }; }
  get shifted(): [number, number] { return [this.to.x, this.to.y]; }
  /** the same as it is now, while it may still be on its way */ get offset(): [number, number] { return [this.off.x, this.off.y]; }
  /** the map as it always is again: also what it was sent to meanwhile is no nearer than that lets it be */
  far() { this.reach = FAR_OFF; for (const p of [this.goal, this.fly?.b]) if (p) { p.dist = Math.max(p.dist, FAR_OFF.dist); p.tilt = Math.max(p.tilt, FAR_OFF.tilt); } }
  private place() {
    const p = this.pose, t = (p.tilt * Math.PI) / 180, a = (p.az * Math.PI) / 180; this.focus.set(p.x, this.focusY, p.z);
    this.focus.y += this.lift; this.cam.position.set(p.x - Math.sin(a) * Math.cos(t) * p.dist, this.focus.y + Math.sin(t) * p.dist, p.z + Math.cos(a) * Math.cos(t) * p.dist); this.cam.up.set(0, 1, 0);
    this.cam.position.y = Math.max(this.cam.position.y, this.h(this.cam.position.x, this.cam.position.z) + this.clear);   // never inside a hill
    if (this.off.x || this.off.y) { const w = this.el.clientWidth, h = this.el.clientHeight; this.cam.setViewOffset(w, h, -this.off.x, -this.off.y, w, h); } else if (this.cam.view?.enabled) this.cam.clearViewOffset();
    this.cam.lookAt(this.focus); this.cam.near = this.close ? Math.exp(Math.log(Math.max(8, p.dist * 0.12)) * (1 - this.close) + Math.log(cutAt(p.dist, p.tilt, this.cam.fov)) * this.close) : Math.max(8, p.dist * 0.12); this.cam.far = Math.max(16000, p.dist * (p.tilt < 25 ? 9 : 5) + 12000); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(true);
  }
  /** the lens, the height looked at and the room kept above the ground go over from one reach to the other in about a second */
  private near(dt: number) {
    const to = this.reach === FAR_OFF ? 0 : nearing(this.pose.dist); if (this.close === to) return; const d = to - this.close; this.close = Math.abs(d) < 0.004 || this.still() ? to : this.close + d * (1 - Math.exp(-dt * 3.2));
    const k = this.close, L = (q: 'fov' | 'lift' | 'clear') => FAR_OFF[q] + (CLOSE_UP[q] - FAR_OFF[q]) * k; this.cam.fov = L('fov'); this.lift = L('lift'); this.clear = L('clear');
  }
  update(dt: number) {
    const g = this.goal, p = this.pose; this.near(dt);
    if (this.keys.size) {
      const K = (k: string) => this.keys.has(k), s = g.dist * 0.42 * dt, a = (g.az * Math.PI) / 180, fw = (K('arrowup') || K('w') ? 1 : 0) - (K('arrowdown') || K('s') ? 1 : 0), rt = (K('arrowright') || K('d') ? 1 : 0) - (K('arrowleft') || K('a') ? 1 : 0);
      if (fw || rt) { this.user(); g.x += (Math.sin(a) * fw + Math.cos(a) * rt) * s; g.z += (-Math.cos(a) * fw + Math.sin(a) * rt) * s; }
      const ro = (K('q') ? 1 : 0) - (K('e') ? 1 : 0); if (ro) { this.user(true); g.az += ro * 55 * dt; } const ti = (K('r') ? 1 : 0) - (K('f') ? 1 : 0); if (ti) { this.user(true); g.tilt = clamp(g.tilt + ti * 34 * dt, this.reach.tilt, 89); }
      const zo = (K('-') || K('_') ? 1 : 0) - (K('=') || K('+') ? 1 : 0); if (zo) { this.user(true); g.dist = clamp(g.dist * Math.exp(zo * dt * 1.4), this.reach.dist, Math.max(130000, g.dist)); }
    }
    if (this.drift && !this.still()) g.az += this.drift * dt;
    if (this.fly) {
      const f = this.fly; f.t = Math.min(1, f.t + dt / f.T); const e = ease(f.t), L = (a: number, b: number) => a + (b - a) * e; p.x = L(f.a.x, f.b.x); p.z = L(f.a.z, f.b.z); p.az = L(f.a.az, f.b.az); p.tilt = L(f.a.tilt, f.b.tilt); p.dist = Math.exp(L(Math.log(f.a.dist), Math.log(f.b.dist))) + Math.sin(f.t * Math.PI) ** 2 * f.hop; if (f.t >= 1) this.fly = null; else { Object.assign(g, f.b); }
    } else {
      if (this.follow) { const v = this.follow(); if (!v) { this.follow = null; this.onFollowLost?.(); } else { g.x = v.x; g.z = v.z; this.followBlend = Math.min(1, this.followBlend + dt * 0.7); } }
      const [lx0, lx1, lz0, lz1] = focusLimits(!!this.follow); g.x = clamp(g.x, lx0, lx1); g.z = clamp(g.z, lz0, lz1);
      const k = 1 - Math.exp(-dt * 9), kp = this.follow ? 1 - Math.exp(-dt * (2 + 10 * this.followBlend)) : this.mode === 'pan' ? 1 : 1 - Math.exp(-dt * 6); p.x += (g.x - p.x) * kp; p.z += (g.z - p.z) * kp; p.dist *= Math.exp((Math.log(g.dist) - Math.log(p.dist)) * k); p.az += (g.az - p.az) * k; p.tilt += (g.tilt - p.tilt) * k;
      if (this.jump) { this.jump = false; if (this.follow) { Object.assign(p, g); this.followBlend = 1; this.focusY = this.follow()?.y ?? this.focusY; } }
    }
    for (const a of ['x', 'y'] as const) { const d = this.to[a] - this.off[a]; this.off[a] = Math.abs(d) < 0.5 || this.still() ? this.to[a] : this.off[a] + d * (1 - Math.exp(-dt * 6)); }
    const fy = this.follow?.()?.y ?? Math.max(0, this.h(p.x, p.z)); this.focusY += (fy - this.focusY) * (1 - Math.exp(-dt * 4)); this.place();
  }
  resize(w: number, h: number) { this.cam.aspect = w / h; this.place(); }
}
