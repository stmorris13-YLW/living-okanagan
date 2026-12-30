import type { Pose } from '../engine/camera.ts';
import type { Engine } from '../engine/engine.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { h } from '../ui/dom.ts';
import './flights.css';

/**
 * Flights over the region, written by hand: /city/flights.json, in a city with `flights`. A flight is a list of views, and the camera
 * goes through them on one smooth curve. Nothing starts one but a press. Whoever takes hold of the map stops it, and is left where they are.
 */
export interface Mark { /** what comes into view here */ n?: string; /** latitude and longitude of the middle of the view */ at: [number, number]; dist: number; az: number; tilt: number }
export interface Course { id: string; title: string; /** in a few words, what it shows */ about: string; marks: Mark[] }

// ------------------------------------------------------------ apart from the page, so that it can be tested without one
/** seconds from each view to the next: no faster over the ground than an eighth of the distance it is looked at from, each second, nor turning faster than 7 degrees */
export const legs = (p: Pose[]): number[] => p.slice(1).map((b, i) => { const a = p[i], d = Math.sqrt(a.dist * b.dist); return Math.max(5, Math.hypot(b.x - a.x, b.z - a.z) / (d * 0.12), Math.abs(b.az - a.az) / 7, Math.abs(b.tilt - a.tilt) / 3, Math.abs(Math.log(b.dist / a.dist)) / 0.09); });
const KEYS = ['x', 'z', 'dist', 'az', 'tilt'] as const;
/** The way through the views: where the camera is at a time, in seconds. */
export class Way {
  readonly at: number[] = [0]; readonly views: Pose[]; private k: number[][]; private m: number[][];
  constructor(marks: Mark[]) {
    let az = marks[0].az; this.views = marks.map((q) => { az += ((((q.az - az) % 360) + 540) % 360) - 180; return { x: toX(q.at[1]), z: toZ(q.at[0]), dist: q.dist, az, tilt: q.tilt }; });
    for (const t of legs(this.views)) this.at.push(this.at[this.at.length - 1] + t); this.k = this.views.map((v) => KEYS.map((q) => (q === 'dist' ? Math.log(v.dist) : v[q])));
    const n = this.k.length, T = this.at;   // through each view at the pace of the two legs beside it, but never past a height or a distance that both of them have; at rest at both ends
    this.m = this.k.map((v, i) => v.map((c, q) => { if (!i || i === n - 1) return 0; const a = (c - this.k[i - 1][q]) / (T[i] - T[i - 1]), b = (this.k[i + 1][q] - c) / (T[i + 1] - T[i]); if (q < 2) return (a * (T[i + 1] - T[i]) + b * (T[i] - T[i - 1])) / (T[i + 1] - T[i - 1]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }));
  }
  get long() { return this.at[this.at.length - 1]; }
  /** the view that is nearest in time: the one whose name is shown */
  near(t: number) { const i = this.leg(t); return i < this.at.length - 1 && this.at[i + 1] - t < t - this.at[i] ? i + 1 : i; }
  /** the last view that has been passed */
  leg(t: number) { let i = 0; while (i < this.at.length - 1 && this.at[i + 1] <= t + 1e-6) i++; return i; }
  pose(t: number): Pose {
    const s = Math.min(this.long, Math.max(0, t)), i = Math.min(this.at.length - 2, this.leg(s)), T = this.at[i + 1] - this.at[i], u = (s - this.at[i]) / T, u2 = u * u, u3 = u2 * u;
    const v = KEYS.map((_, q) => (2 * u3 - 3 * u2 + 1) * this.k[i][q] + (u3 - 2 * u2 + u) * T * this.m[i][q] + (3 * u2 - 2 * u3) * this.k[i + 1][q] + (u3 - u2) * T * this.m[i + 1][q]); return { x: v[0], z: v[1], dist: Math.exp(v[2]), az: v[3], tilt: v[4] };
  }
}
/** Where the camera itself is, as camera.ts places it, for ground that stands `y` high under the middle of the view. */
export function eye(p: Pose, y: number): [number, number, number] { const t = (p.tilt * Math.PI) / 180, a = (p.az * Math.PI) / 180; return [p.x - Math.sin(a) * Math.cos(t) * p.dist, Math.max(0, y) + Math.sin(t) * p.dist, p.z + Math.cos(a) * Math.cos(t) * p.dist]; }

// ------------------------------------------------------------ on the page
export interface Host { en: Engine; /** the map to itself, and a way back to the view from before */ clear: () => void; /** something is open that Escape closes first */ busy: () => boolean; /** a tour, a measurement or the like has the map */ over: () => boolean; foot: (el: HTMLElement | null) => void }
export class Flights {
  list: Course[] = []; now: Course | null = null; private way!: Way; private t = 0; private going = false; private pace = 0; private put: Pose | null = null; /** on its way back to the curve */ private back = false;
  private bar: HTMLElement | null = null; private name = h('b'); private what = h('span', { 'aria-live': 'polite' }); private play!: HTMLButtonElement; private prev!: HTMLButtonElement; private next!: HTMLButtonElement; private done = h('i');
  constructor(private o: Host) { o.en.canvas.addEventListener('pointerdown', () => { if (this.going) this.pause(); }, true); document.addEventListener('visibilitychange', () => { if (document.hidden && this.going) this.pause(); }); addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.now && !o.busy()) { e.stopImmediatePropagation(); this.end(); } }, true); }
  private asked: Promise<void> | null = null; /** fetched when the list is first looked at */ load() { return (this.asked ??= this.fetch()); }
  private async fetch() { try { const r = await fetch('/city/flights.json', { priority: 'low' }); if (r.ok) this.list = ((await r.json()) as { flights: Course[] }).flights; } catch { /* a city without them */ } }
  minutes(c: Course) { return Math.max(1, Math.round(new Way(c.marks).long / 60)); }
  /** a visitor who asked for less motion goes from view to view, until they press for the flight itself */
  private get calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  start(id: string) {
    const c = this.list.find((q) => q.id === id); if (!c) return; this.end(); this.o.clear(); this.now = c; this.way = new Way(c.marks); this.t = 0; this.pace = 0; this.name.textContent = c.title; const but = (t: string, f: () => void) => h('button', { onclick: f }, t);
    this.prev = but('Back', () => this.go(-1)); this.play = but('Pause', () => (this.going ? this.pause() : this.resume())); this.next = but('Next', () => this.go(1));
    this.bar = h('section', { class: 'flybar', 'aria-label': 'Flight' }, h('div', { class: 'tt' }, this.name, this.what), this.prev, this.play, this.next, but('End', () => this.end()), h('div', { class: 'far', 'aria-hidden': 'true' }, this.done)); document.body.append(this.bar); this.o.foot(this.bar);
    this.to(this.way.pose(0)); if (this.calm) this.pause(); else { this.going = true; this.back = true; } this.tell(); this.play.focus({ preventScroll: true });
  }
  private to(p: Pose, T?: number) { this.o.en.rig.flyTo(p, T, true); this.put = { ...this.o.en.rig.goal }; }
  pause() { this.going = false; this.back = false; this.pace = 0; const { rig } = this.o.en; if (this.put && this.held()) rig.snap({ ...rig.pose }); this.put = null; this.tell(); }
  resume() { if (!this.now) return; if (this.t >= this.way.long) this.t = 0; this.going = this.back = true; this.pace = 0; this.to(this.way.pose(this.t)); this.tell(); }
  /** to the view before or after this one */
  private go(by: number) { const i = this.way.leg(this.t), n = by > 0 ? i + 1 : this.t - this.way.at[i] > 3 ? i : i - 1; this.t = this.way.at[Math.min(this.way.at.length - 1, Math.max(0, n))]; this.pace = 0; this.to(this.way.pose(this.t)); this.back = this.going; this.tell(); }
  /** Over. The camera stays where it is. */
  end() { if (!this.now) return; const had = this.bar!.contains(document.activeElement); this.pause(); /* also a move to the next view, where that was all */ this.now = null; this.bar!.remove(); this.bar = null; this.o.foot(null); if (had) document.getElementById('b-places')?.focus({ preventScroll: true }); }
  /** nobody but this has moved the map */
  private held() { const g = this.o.en.rig.goal, p = this.put; return !!p && !this.o.en.rig.follow && Math.hypot(g.x - p.x, g.z - p.z) < 1 && Math.abs(g.dist / p.dist - 1) < 1e-3 && Math.abs(g.tilt - p.tilt) < 0.05 && Math.abs(((g.az - p.az + 540) % 360) - 180) < 0.05; }
  private tell() {
    if (!this.now) return; const i = this.way.leg(this.t), over = this.t >= this.way.long; let n = ''; for (let k = this.way.near(this.t); k >= 0 && !n; k--) n = this.now.marks[k].n ?? ''; if (this.what.textContent !== n) this.what.textContent = n;
    const s = this.going ? 'Pause' : over ? 'Fly it again' : this.t ? 'Go on' : 'Fly'; if (this.play.textContent !== s) this.play.textContent = s; this.prev.disabled = !this.t; this.next.disabled = i >= this.way.at.length - 1; this.done.style.transform = `scaleX(${(this.t / this.way.long).toFixed(4)})`;
  }
  update(dt: number) {
    if (!this.now) return; if (this.o.over()) { this.end(); return; }
    if (!this.going) return; if (!this.held()) { this.put = null; this.pause(); return; }   // the visitor has taken the map
    const { rig, city } = this.o.en; if (this.back) { const p = rig.pose, q = this.put!; if (Math.hypot(p.x - q.x, p.z - q.z) > q.dist * 0.004 || Math.abs(p.dist / q.dist - 1) > 0.004 || Math.abs(p.tilt - q.tilt) > 0.2 || Math.abs(p.az - q.az) > 0.2) return; this.back = false; }
    // it waits for the city where that comes in slowly, and never starts or stops with a jerk
    const want = city.pending > 24 ? 0.3 : 1; this.pace += (want - this.pace) * (1 - Math.exp(-Math.min(dt, 0.1) * 1.5)); this.t = Math.min(this.way.long, this.t + Math.min(dt, 0.1) * this.pace); const p = this.way.pose(this.t); rig.snap(p); this.put = { ...rig.goal }; if (this.t >= this.way.long) { this.going = false; this.put = null; } this.tell();
  }
}
