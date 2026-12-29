import * as THREE from 'three';
import './scout.css';
import type { Engine } from '../engine/engine.ts';
import { CLOSE_UP, type Pose } from '../engine/camera.ts';
import type { PlayParks, Stop } from '../live/play.ts';
import type { Clock } from './clock.ts';
import { h } from './dom.ts';

/** what the page does round it: its cards and marks go, and come back */
export interface Stage { /** nothing open */ away: () => void; /** the card of this playground again */ back: (i: number) => void; /** the marks on the map */ marks: (on: boolean) => void }
type Light = 10 | 13 | 16 | null;
/** the piece before or after this one, round and round; -1 is the whole playground */
export const step = (at: number, by: number, n: number) => ((((at + 1 + by) % (n + 1)) + n + 1) % (n + 1)) - 1;
/** what a letter opens on the page, which is not to be seen meanwhile; the letters that move the map are left alone */
const SHUT = new Set([...'/?litpmhunby']);
/** How far off a thing `size` metres across fills the picture, for this lens and shape of window. */
export const fit = (size: number, fov: number, aspect: number) => size / 2 / Math.tan((fov * Math.PI) / 360) / Math.min(1, aspect);

/**
 * A look round a playground from close by, for a parent who wants to know what awaits them: the camera comes down among the pieces, each
 * has a number to press, and the light can be put to the hours of a July day, to see where the shade falls.
 */
export class Scout {
  private i = -1; private at = -1; private list: Stop[] = []; private bar: HTMLElement | null = null; private pins: HTMLElement[] = []; private pinBox: HTMLElement | null = null; private what!: HTMLElement; private lights: [HTMLElement, Light][] = []; private nav: HTMLElement[] = [];
  private from: Pose | null = null; private small!: HTMLElement; private was: { light: number | null; preview: Clock['preview']; day: Clock['day'] } | null = null; private light: Light = null; private mid = new THREE.Vector3(); private reach = 20; private put = new THREE.Vector3(); private sent = 0; /** where it was last sent, the window that was for, and the room left above the bar */ private aim: Pose | null = null; private size = ''; private foot = 0; /** the light as it was last put here */ private lit: Clock['day'] | undefined;
  constructor(private parks: PlayParks, private en: Engine, private clock: Clock, private stage: Stage) { document.addEventListener('keydown', (e) => { if (!this.on) return; if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); this.end(); } else if (!e.metaKey && !e.ctrlKey && !e.altKey && SHUT.has(e.key.toLowerCase())) { e.stopPropagation(); e.preventDefault(); } }, true); }
  get on() { return this.i >= 0; }
  private get calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  start(i: number) {
    const p = this.parks.file?.parks[i], list = this.parks.stops(i); if (!p || !list.length) return; if (this.on) this.end(false); const c = this.clock, rig = this.en.rig;
    this.i = i; this.at = -1; this.list = list; this.from = { ...rig.goal }; this.was = { light: c.lightOffset, preview: c.preview, day: c.day }; this.reach = this.parks.reach(i); this.mid.set(p.x, 0, -p.y); this.parks.inside = i; this.stage.away(); this.stage.marks(false); document.body.classList.add('scouting');
    this.pinBox = h('div', { class: 'pins', role: 'group', 'aria-label': 'Pieces of the playground' }); this.pins = list.map((s, k) => h('button', { class: 'pin', 'aria-label': `${k + 1}, ${s.name}`, title: s.name, onclick: () => this.go(k) }, String(k + 1))); this.pinBox.append(...this.pins);
    this.what = h('div', { class: 'what', 'aria-live': 'polite' }); const but = (t: string, f: () => void, label?: string) => h('button', { onclick: f, ...(label ? { 'aria-label': label } : {}) }, t);
    this.nav = [but('‹', () => this.go(step(this.at, -1, list.length)), 'The piece before'), but('The whole of it', () => this.go(-1)), but('Next piece ›', () => this.go(step(this.at, 1, list.length)))];
    this.lights = ([[10, '10 am'], [13, '1 pm'], [16, '4 pm'], [null, 'Now']] as [Light, string][]).map(([l, t]) => [but(t, () => this.shine(l), l === null ? 'The light as it is now' : `Light and shade at ${t} in July`), l]);
    this.bar = h('section', { class: 'scout', 'aria-label': `A look round ${p.n}` }, h('header', {}, h('h2', { tabindex: '-1' }, p.n), h('button', { class: 'leave', onclick: () => this.end() }, 'Leave')), this.what,
      h('div', { class: 'row2' }, h('div', { class: 'grp', role: 'group', 'aria-label': 'Pieces' }, ...this.nav), h('div', { class: 'grp', role: 'group', 'aria-label': 'Light' }, h('span', {}, 'Shade in July'), ...this.lights.map(([b]) => b))),
      (this.small = h('p', { class: 'small' })));
    document.body.append(this.pinBox, this.bar); rig.reach = CLOSE_UP; const d = new Date(c.now()), summer = d.getMonth() >= 4 && d.getMonth() <= 8 && this.en.soft < 0.4 && c.isLive; this.shine(summer ? null : 13); this.go(-1); this.bar.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
  }
  private shine(l: Light) {
    this.light = l; const c = this.clock, w = this.was!; if (l === null) { c.day = w.day; c.preview = w.preview; c.setLight(w.light); } else { c.day = [7, 15]; c.preview = 'summer'; c.setLight(l); } this.lit = c.day; for (const [b, q] of this.lights) { b.classList.toggle('on', q === l); b.setAttribute('aria-pressed', String(q === l)); }
    const f = this.parks.file!, p = f.parks[this.i], k = l === null ? -1 : f.hours.indexOf(l), s = p.m.shade?.[k];
    this.small.textContent = `Which pieces stand here is as listed; how each one looks, down to its slides and seats, and its place${p.guess ? ', and where in the park this lies,' : ''} are our own reading. ${s !== undefined ? `By the trees and buildings of ${f.flown}${p.m.anew ? ', before this playground was made' : ''}, ${s}% of it is in shade at this hour: go by that rather than by the trees drawn here. ` : l !== null ? 'The shade is that of the trees as drawn. ' : ''}Trees in front are left out. The two people, 1.7 m and 1.1 m tall, are for scale.`; this.level();
  }
  /** room for the bar: the middle of the picture is that of what is left above it */
  private level() { this.foot = this.bar!.offsetHeight + 24; this.en.rig.shift(0, -this.foot / 2); }
  /** to one piece, or with -1 to where all of them can be seen */
  go(k: number) {
    const s = this.list[k], p = this.parks.file!.parks[this.i], kinds = this.parks.file!.kinds, off = (p.gear ?? []).filter((g) => !g.at?.length && kinds[g.k]).map((g) => (g.n === 1 || (!g.n && !g.count) ? kinds[g.k].n : kinds[g.k].s).toLowerCase()); this.at = k; this.pins.forEach((b, j) => { b.classList.toggle('on', j === k); if (j === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const n = this.list.length; this.what.replaceChildren(...(s ? [h('p', {}, h('b', {}, `${s.name}. `), s.note ? `${s.note.replace(/\.?$/, '.')} ` : null, s.maybe && !/only one/i.test(s.note) ? 'Said by one source only. ' : null, h('em', {}, `${k + 1} of ${n}`)), s.say ? h('p', {}, s.say) : null] : [h('p', {}, p.best ? h('b', {}, `Best for: `) : null, p.best ? `${p.best.replace(/\.?$/, '.')} ` : (p.say ?? '')), h('p', {}, matchMedia('(pointer: coarse)').matches ? 'Press a number for that piece. Drag to move, two fingers to turn and come nearer.' : 'Press a number for that piece. Drag to move, scroll to come nearer, drag with the right button to turn.'), off.length ? h('p', {}, `Elsewhere in the park, and not drawn: ${off.join(', ')}.`) : null]).filter(Boolean) as Node[]); this.frame();
  }
  /** sends the map to where the piece, or all of them, fill the picture as this window has it */
  private frame(T = this.sent++ ? 1.5 : undefined) {
    this.level(); const rig = this.en.rig, s = this.list[this.at], asp = rig.cam.aspect, shift = this.foot / 2, tall = this.en.canvas.clientHeight, room = Math.min(asp, (this.en.canvas.clientWidth / Math.max(200, tall - shift * 2)) * ((tall - shift * 2) / tall)), away = s ? Math.max(CLOSE_UP.dist, fit(Math.max(4.5, s.size) * 1.35, CLOSE_UP.fov, room), fit(s.top * 2.2 + 1, CLOSE_UP.fov, (tall - shift * 2) / tall)) : fit(this.reach * 2.3, CLOSE_UP.fov, room);
    const az = s ? this.side(s) : 18, to = s ? { x: s.x, z: s.z, dist: away, az, tilt: 17 } : { x: this.mid.x, z: this.mid.z, dist: away, az, tilt: 30 }; this.aim = to; this.size = this.window(); rig.flyTo(to, T, true); rig.drift = this.calm ? 0 : 3.2;
  }
  private window() { const e = this.en.canvas; return `${e.clientWidth}x${e.clientHeight}`; }
  /** the visitor has not moved the map since: it only turns by itself */
  private get left() { const g = this.en.rig.goal, a = this.aim; return !!a && Math.hypot(g.x - a.x, g.z - a.z) < 0.5 && Math.abs(g.dist / a.dist - 1) < 0.01 && Math.abs(g.tilt - a.tilt) < 0.5; }
  /** the side a piece is looked at from: across its length, from the south where the sun is */
  private side(s: Stop) { const b = this.parks.file!.parks[this.i].gear![s.i].at!.find(([x, n]) => x === s.x && n === -s.z)?.[2] ?? 0, near = (a: number) => Math.abs(((a % 360) + 540) % 360 - 180); return [b + 62, b + 242].sort((p, q) => near(p) - near(q))[0]; }
  /** away: also to the view and the card it was begun from */
  end(away = true) {
    if (!this.on) return; const i = this.i, rig = this.en.rig, c = this.clock, w = this.was!, put = this.light; this.i = -1; this.aim = null; this.sent = 0; this.parks.inside = -1; this.bar?.remove(); this.pinBox?.remove(); this.bar = this.pinBox = null; this.pins = []; document.body.classList.remove('scouting'); this.stage.marks(true);
    if (put !== null) { if (c.day === this.lit) c.day = w.day; if (c.preview === 'summer') c.preview = w.preview; c.setLight(c.lightOffset === put ? w.light : c.lightOffset); } /* what a link opened meanwhile has put is kept */ rig.far(); rig.drift = 0; rig.shift(0, 0);
    if (away) { if (this.from) rig.flyTo(this.from, 1.6, true); this.stage.back(i); }
  }
  update() {
    if (!this.on) return; const rig = this.en.rig, g = rig.goal; if (rig.follow || Math.hypot(g.x - this.mid.x, g.z - this.mid.z) > this.reach * 3 + 60 || g.dist > this.reach * 14 + 120) { this.end(false); return; }   // sent elsewhere, or gone back up by the visitor's own hand
    if (this.window() !== this.size) { if (this.left) this.frame(0.5); else { this.level(); this.size = this.window(); } }   // a phone was turned
    const w = this.en.canvas.clientWidth, hh = this.en.canvas.clientHeight; this.pins.forEach((b, k) => { const s = this.list[k]; this.put.set(s.x, this.en.city.height(s.x, s.z) + s.top + 0.5, s.z).project(rig.cam); const on = this.put.z < 1 && this.put.z > -1 && Math.abs(this.put.x) < 1.05 && this.put.y < 1.05 && ((1 - this.put.y) / 2) * hh < hh - this.foot, held = document.activeElement === b, seen = on && (k !== this.at || held); if (held && !on) this.bar!.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true }); /* the keyboard is not left with what cannot be seen */ b.style.display = seen ? '' : 'none'; if (on) b.style.transform = `translate(${(((this.put.x + 1) / 2) * w).toFixed(1)}px,${(((1 - this.put.y) / 2) * hh).toFixed(1)}px)`; });
  }
}
