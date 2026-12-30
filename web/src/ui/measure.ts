import * as THREE from 'three';
import './measure.css';
import { toLat, toLon } from '../../../shared/geo.ts';
import { LOCALE, METRIC } from '../../../shared/units.ts';
import { CITY, type City } from '../../../shared/city.ts';
import { U } from '../engine/env.ts';
import { POOL, standsAt, type Pool } from '../engine/sheet.ts';
import type { Engine } from '../engine/engine.ts';
import { lakeBy } from '../live/shores.ts';
import { h, svg } from './dom.ts';
import { Profile } from './profile.ts';

/**
 * Measuring on the map: along a line, with the shape of the ground under it (profile.ts), round an area, and the height of the ground at a point. All of it is worked out in the
 * page. Every figure comes with how far out it may be, and with what it is not for.
 */
export interface Spot { x: number; z: number; /** how far off the point may be from what was meant, metres */ off: number }
type Mode = 'line' | 'area' | 'height';
type Rule = NonNullable<City['measure']>;

// ------------------------------------------------------------ apart from the page, so that it can be tested without one
/** Metres to a degree at a latitude. The map lays a degree of longitude as wide everywhere as it is in the middle of the city: at the ends of a long valley that is almost one part in a hundred out. */
const degree = (lat: number): [number, number] => { const p = (lat * Math.PI) / 180; return [111132.954 - 559.822 * Math.cos(2 * p) + 1.175 * Math.cos(4 * p), 111412.84 * Math.cos(p) - 93.5 * Math.cos(3 * p) + 0.118 * Math.cos(5 * p)]; };
/** From one point to another over the earth, as if there were no hills. */
export function between(a: { x: number; z: number }, b: { x: number; z: number }): number { const p = toLat(a.z), q = toLat(b.z), [n, e] = degree((p + q) / 2); return Math.hypot((q - p) * n, (toLon(b.x) - toLon(a.x)) * e); }
export const along = (l: { x: number; z: number }[]) => l.reduce((s, p, i) => s + (i ? between(l[i - 1], p) : 0), 0);
/** The land inside an outline, square metres; the last point is joined to the first. */
export function inside(l: { x: number; z: number }[]): number {
  if (l.length < 3) return 0; const lat = l.map((p) => toLat(p.z)), [n, e] = degree((Math.min(...lat) + Math.max(...lat)) / 2), o = l[0], P = l.map((p) => [(toLon(p.x) - toLon(o.x)) * e, (toLat(p.z) - toLat(o.z)) * n]);
  return Math.abs(P.reduce((s, [x, y], i) => { const [u, v] = P[(i + 1) % P.length]; return s + x * v - u * y; }, 0)) / 2;
}
/** Do two sides of the outline cross? Then it holds no one area. */
export function crosses(l: { x: number; z: number }[]): boolean {
  const n = l.length, turn = (a: Spot | { x: number; z: number }, b: { x: number; z: number }, c: { x: number; z: number }) => Math.sign((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x));
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (!i && j === n - 1) continue; const a = l[i], b = l[(i + 1) % n], c = l[j], d = l[(j + 1) % n]; if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) return true; }
  return false;
}
/** 1, 2 or 5 and noughts, never less than `v` */
const up = (v: number) => { const e = 10 ** Math.floor(Math.log10(v) + 1e-9), k = v / e; return (k <= 1 + 1e-9 ? 1 : k <= 2 + 1e-9 ? 2 : k <= 5 + 1e-9 ? 5 : 10) * e; };
/** an area that a figure may be out by, in round numbers of the unit it is given in, never less than it is */
const giveArea = (a: number, metric = METRIC) => { const [u, t] = metric ? (a < 1e4 ? [1, 'm²'] : a < 1e6 ? [1e4, 'ha'] : [1e6, 'km²']) : a < ACRE ? [FT ** 2, 'sq ft'] : a < MILE ** 2 ? [ACRE, 'acres'] : [MILE ** 2, 'sq mi']; const v = up(Math.max(1, a) / (u as number)); return `${v.toLocaleString(LOCALE)} ${v === 1 && t === 'acres' ? 'acre' : t}`; };
/** `v` with no more places than an error of `off` leaves true */
const num = (v: number, off: number) => { const s = 10 ** Math.floor(Math.log10(Math.max(off, 1e-6)) + 1e-9), d = Math.max(0, Math.round(-Math.log10(s))); return (Math.round(v / s) * s).toLocaleString(LOCALE, { maximumFractionDigits: d, minimumFractionDigits: d }); };
const FT = 0.3048, MILE = 1609.344, ACRE = 4046.8564224;
/** a length, as finely as it is known */
export function length(m: number, off: number, metric = METRIC): string { off = Math.max(1, off); if (metric) return m < 1000 ? `${num(m, off)} m` : `${num(m / 1000, Math.max(off, 1) / 1000)} km`; return m < MILE ? `${num(m / FT, off / FT)} ft` : `${num(m / MILE, off / MILE)} mi`; }
export function surface(a: number, off: number, metric = METRIC): string {
  off = Math.max(1, off); if (metric) return a < 1e4 ? `${num(a, off)} m²` : a < 1e6 ? `${num(a / 1e4, off / 1e4)} ha` : `${num(a / 1e6, off / 1e6)} km²`;
  return a < ACRE ? `${num(a / FT ** 2, off / FT ** 2)} sq ft` : a < MILE ** 2 ? `${num(a / ACRE, off / ACRE)} acres` : `${num(a / MILE ** 2, off / MILE ** 2)} sq mi`;
}
/** what a figure may be out by, in round numbers and never less than it is */
const give = (m: number, metric = METRIC) => (metric ? (m > 500 ? `${up(m / 1000)} km` : `${up(Math.max(1, m))} m`) : `${up(Math.max(1, m / FT)).toLocaleString(LOCALE)} ft`);
/** A line is as good as its points: their errors are not all to the same side. */
export const lineOff = (l: Spot[]) => Math.hypot(...l.map((p, i) => p.off * (i && i < l.length - 1 ? Math.SQRT2 : 1)));
/** The outline moved outward by what its points may be out, as far as chance lets all of them be so. */
export const areaOff = (l: Spot[]) => { const n = l.length; return (along([...l, l[0]]) * Math.hypot(...l.map((p) => p.off))) / n; };
/** How far out a height is: what the ground was read from, and how steep it is there. Nine in ten were nearer, in the check that the figures come from (docs/KELOWNA.md). */
export const heightOff = (r: Rule, surveyed: boolean, slope: number) => r.right[surveyed ? 0 : 1][slope < 0.05 ? 0 : 1];

/** How high the water stands at a point: the lake that the gauge moves by its gauge, another lake that the city knows by its own level, or 'unsure' where the map has it at the wrong height; any other water as the map draws it. The outlines of the lakes are coarse: by the shore the water belongs to the lake if the map has it about as high, and a creek or a pond beside it does not. `big`: the point is in the map's raster of the big lakes (City.onBig), which holds no other water: it belongs to the nearest of them whatever the ground says, which rises under the water by a steep shore. */
export function surfaceAt(x: number, z: number, o: { tide: number; ground: number; drawn: () => number | null | undefined; big?: boolean }, c: Pick<City, 'lake' | 'lakes' | 'shores'> = CITY, pool: Pool | null = POOL): number | 'unsure' {
  const near = c.shores ? lakeBy(x, -z, c, 1000) : null, lies = near && !near.main && near.level !== undefined ? near.level : c.lake?.level, l = near && (o.big || near.off === 0 && !near.main || Math.abs(o.ground - (lies ?? NaN)) < 0.75) ? near : null; if (l) return l.main ? o.tide : (l.level ?? 'unsure'); const sheet = standsAt(x, z, o.tide, pool); return o.ground < sheet + 0.5 ? sheet : (o.drawn() ?? o.ground);
}
/** What is said of a measurement: the figure, and the line under it. */
export function told(mode: Mode, l: Spot[], o: { /** the ground at a point */ high?: (p: Spot) => number; surveyed?: boolean; slope?: number; water?: number | 'unsure' | null; loading?: boolean; /** past the edge of the land the map has */ out?: boolean; /** not known (yet) whether it is water */ wet?: 'asked' | 'failed' | null; rule: Rule; metric?: boolean }): { big: string; small: string; part?: boolean } {
  const n = l.length, M = o.metric ?? METRIC;
  if (mode === 'line') {
    if (n < 2) return { big: '', small: n ? 'Now the next point.' : 'Press where the line begins. Points lie on the ground, not on roofs.', part: true }; const off = lineOff(l);
    return { big: length(along(l), off, M), small: `In ${n > 2 ? 'straight lines from point to point' : 'a straight line'}, not along the roads. To within about ${give(off, M)}, as the points were set.` };
  }
  if (mode === 'area') {
    if (n < 3) return { big: '', small: !n ? 'Press at the corners, one after another. They lie on the ground, not on roofs.' : `${n === 1 ? 'Two more corners' : 'One more corner'}, at least.`, part: true }; if (crosses(l)) return { big: '', small: 'The outline crosses itself, so it has no one area. Take the last point back.', part: true };
    const a = inside(l), off = areaOff(l), round = along([...l, l[0]]); return { big: surface(a, off, M), small: `${length(round, lineOff([...l, l[0]]), M)} round. To within about ${giveArea(off, M)}, as the points were set. As flat land: a slope has more.` };
  }
  if (!n) return { big: '', small: 'Press where you want the height of the ground.', part: true }; if (o.loading) return { big: '', small: 'The heights are still loading.', part: true };
  if (o.out) return { big: '', small: 'The map has no heights out here. Its land ends before this point.', part: true };
  if (o.wet === 'asked') return { big: '', small: 'Looking whether this is water…', part: true };
  if (o.water === 'unsure') return { big: '', small: 'This is water. The map draws this lake at another height than it has, so no height is told here.' };
  if (o.water != null) return { big: `${num(M ? o.water : o.water / FT, 1)} ${M ? 'm' : 'ft'}`, small: 'This is water: the height above sea level at which its surface is drawn, not its depth. The real level goes up and down.' };
  const off = Math.round(heightOff(o.rule, !!o.surveyed, o.slope ?? 0) + (o.slope ?? 0) * l[0].off) /* on a slope a point set a little off is higher or lower */, v = o.high!(l[0]); return { big: `${num(M ? v : v / FT, 1)} ${M ? 'm' : 'ft'}`, small: `Above sea level: the ground, not a roof or a treetop. Read from ${o.surveyed ? o.rule.survey : o.rule.rest}, and likely right to within ${M ? off : Math.ceil(off / FT)} ${M ? 'm' : 'ft'}.${o.wet === 'failed' ? ' Whether this is water could not be looked up.' : ''}` };
}
export const NOT = 'Not for navigation, building or boundaries.';

// ------------------------------------------------------------ on the page
const ICON = 'M3 16.500L16.500 3 21 7.500 7.500 21zM6.500 13l2 2M9.500 10l3 3M12.500 7l2 2M15 4.500', MODES: [Mode, string][] = [['line', 'Distance'], ['area', 'Area'], ['height', 'Height']], MOST = 100, NS = 'http://www.w3.org/2000/svg';
export interface Bench {
  en: Engine; rule: Rule;
  /** the map to itself: whatever is open or runs is put away */ clear: () => void; /** a card or a drawer lies open: Escape is for that first */ busy: () => boolean;
  /** the neighbourhood a point is in */ hood: (x: number, z: number) => string | null; /** the foot of the page is as high as this from now on */ foot: (el: HTMLElement | null) => void; name: string;
}
export class Measure {
  button = h('button', { class: 'ib rule', id: 'b-measure', title: 'Measure a distance, an area or a height', 'aria-label': 'Measure a distance, an area or a height', 'aria-pressed': 'false', onclick: () => (this.on ? this.end() : this.start()) }, svg(ICON, 22));
  on = false; mode: Mode = 'line'; spots: Spot[] = []; private bar: HTMLElement | null = null; private big = h('output'); private small = h('p'); private tabs: HTMLElement[] = []; private undo!: HTMLButtonElement; private copy!: HTMLButtonElement; private stage: SVGSVGElement | null = null; private seen = ''; private v = new THREE.Vector3();
  private asked = 0; private water: number | 'unsure' | null = null; private wet: 'asked' | 'failed' | null = null; private back: ReturnType<typeof setTimeout> | undefined; private say = '';
  private profile = new Profile({ high: (x, z) => (this.outside({ x, z }) ? null : this.high(x, z)), wet: async (l) => (await this.o.en.city.onWaterAll(l)).map((w, i) => { if (w === false || this.outside(l[i])) return false; const y = surfaceAt(l[i].x, l[i].z, { tide: U.uTide.value, ground: this.high(l[i].x, l[i].z), drawn: () => (typeof w === 'number' ? w : this.o.en.city.water(l[i].x, l[i].z, 400) ?? NaN) , big: w === true }); return Number.isNaN(y) ? 'unsure' : y; }), pick: () => {} });
  /** which point of the line lies nearest to a place on the screen, within a finger's width */
  private nearest(cx: number, cy: number): number { const r = this.o.en.canvas.getBoundingClientRect(), m = this.o.en.rig.cam; let b = -1, d = 24; this.profile.s.forEach((p, i) => { const q = this.put(p.x, p.z, m, r.width, r.height), e = q ? Math.hypot(q[0] - cx + r.left, q[1] - cy + r.top) : 99; if (e < d) { d = e; b = i; } }); return b; }
  constructor(private o: Bench) {
    const c = o.en.canvas, mine = (e: Event) => { e.stopImmediatePropagation(); };   // on the map itself, before the listeners that open a card: main.ts knows nothing of this
    c.addEventListener('click', (e) => { if (!this.on) return; mine(e); if (!o.en.rig.wasDrag) this.press(e.clientX, e.clientY, matchMedia('(pointer: coarse)').matches ? 8 : 3); }, true);
    c.addEventListener('dblclick', (e) => { if (this.on) mine(e); }, true); c.addEventListener('pointermove', (e) => { if (!this.on || e.buttons) return; mine(e); if (this.profile.s.length) { const i = this.nearest(e.clientX, e.clientY); if (i !== this.profile.at) this.profile.show(i); } }, true);
    addEventListener('keydown', (e) => { if (!this.on || e.key !== 'Escape' || o.busy() || document.querySelector('.veil')) return; e.stopImmediatePropagation(); this.end(); }, true);
  }
  start(mode: Mode = this.mode) {
    if (this.on) return; this.o.clear(); this.on = true; this.button.classList.add('on'); this.button.setAttribute('aria-pressed', 'true'); document.body.classList.add('measuring'); const but = (t: string, f: () => void) => h('button', { onclick: f }, t);
    this.tabs = MODES.map(([m, t]) => but(t, () => this.turn(m))); this.undo = but('Take back', () => { this.spots.pop(); this.changed(); }); this.copy = but('Copy', () => void this.copied());
    this.bar = h('section', { class: 'ruler', 'aria-label': 'Measuring' }, h('header', {}, h('div', { class: 'tabs', role: 'group', 'aria-label': 'What to measure' }, ...this.tabs), h('button', { class: 'leave', onclick: () => this.end() }, 'Done')), h('div', { class: 'told', role: 'status' }, this.big, this.small), this.profile.el,
      h('div', { class: 'does' }, h('button', { title: 'Set a point in the middle of the view', onclick: () => { const r = this.o.en.canvas.getBoundingClientRect(), [x, y] = this.o.en.rig.shifted; this.press(r.left + r.width / 2 + x, r.top + r.height / 2 + y, 3); } }, 'Point at the cross'), this.undo, this.copy), h('p', { class: 'not' }, NOT));
    this.stage = document.createElementNS(NS, 'svg'); this.stage.setAttribute('class', 'rulings'); this.stage.setAttribute('aria-hidden', 'true'); const ui = document.getElementById('ui')!; document.body.insertBefore(this.stage, ui); document.body.append(this.bar); this.o.foot(this.bar); this.turn(mode); this.tabs[MODES.findIndex(([m]) => m === mode)].focus({ preventScroll: true });
  }
  end() {
    if (!this.on) return; const had = this.bar!.contains(document.activeElement) || document.activeElement === document.body; this.on = false; this.asked++; this.spots = []; this.profile.set(null); this.bar!.remove(); this.stage!.remove(); this.bar = this.stage = null; this.seen = ''; this.button.classList.remove('on'); this.button.setAttribute('aria-pressed', 'false'); document.body.classList.remove('measuring'); this.o.foot(null); if (had) this.button.focus({ preventScroll: true });
  }
  /** The points stay when it is a line that becomes an area, or the other way round. */
  private turn(m: Mode) { if (m !== this.mode && (m === 'height' || this.mode === 'height')) this.spots = []; this.mode = m; this.tabs.forEach((b, i) => { const y = MODES[i][0] === m; b.classList.toggle('on', y); b.setAttribute('aria-pressed', String(y)); }); this.changed(); }
  private press(cx: number, cy: number, px: number) {
    const { en } = this.o, g = en.city.ground(en.rig.ray(cx, cy)); if (!g) return;
    // how far the ground moves when the press is a little off: far more up and down than across, in a flat view or far away
    const off = [[0, -px], [0, px], [-px, 0], [px, 0]].map(([a, b]) => { const q = en.city.ground(en.rig.ray(cx + a, cy + b)); return q ? Math.hypot(q.x - g.x, q.z - g.z) : en.rig.pose.dist; }); const s: Spot = { x: g.x, z: g.z, off: Math.max(2, en.mpp * px, ...off) };
    if (this.mode === 'height') this.spots = [s]; else if (this.spots.length < MOST) this.spots.push(s); else { this.small.textContent = `${MOST} points are the most. Take one back to set another.`; return; } this.changed();
  }
  private high(x: number, z: number) { return this.o.en.city.height(x, z); }
  private slope(p: Spot) { const d = 15, g = (a: number, b: number) => this.high(p.x + a, p.z + b); return Math.hypot(g(d, 0) - g(-d, 0), g(0, d) - g(0, -d)) / (2 * d); }
  private outside(p: { x: number; z: number }) { const b = CITY.bounds, la = toLat(p.z), lo = toLon(p.x); return la < b.south || la > b.north || lo < b.west || lo > b.east; }
  private changed() {
    const p = this.spots[0], run = ++this.asked, { city } = this.o.en; this.water = null; this.wet = this.mode === 'height' && p && city.exact && !this.outside(p) ? 'asked' : null; this.profile.set(this.mode === 'line' && city.exact ? this.spots : null); this.tell();
    if (this.mode === 'area' || !p) return; if (!city.exact) city.whenExact(() => { if (run === this.asked && this.on) this.changed(); });
    if (this.mode !== 'height' || !this.wet) return; city.onWater(p.x, p.z).then((wet) => { if (run !== this.asked) return; this.wet = null; if (!wet) { this.tell(); return; } this.water = surfaceAt(p.x, p.z, { tide: U.uTide.value, ground: this.high(p.x, p.z), drawn: () => city.water(p.x, p.z, 400), big: city.onBig(p.x, p.z) }); this.tell(); }, () => { if (run === this.asked) { this.wet = 'failed'; this.tell(); } });
  }
  private tell() {
    const p = this.spots[0], t = told(this.mode, this.spots, { rule: this.o.rule, high: (q) => this.high(q.x, q.z), surveyed: !!p && this.o.rule.surveyed.includes(this.o.hood(p.x, p.z) ?? ''), slope: p && this.slope(p), water: this.water, wet: this.wet, out: !!p && this.outside(p), loading: !this.o.en.city.exact });
    this.big.textContent = t.big; this.big.hidden = !t.big; this.small.textContent = t.small; this.undo.disabled = !this.spots.length; this.copy.disabled = !t.big; this.say = `${{ line: 'Distance', area: 'Area', height: 'Height of the ground' }[this.mode]}: ${t.big}. ${t.small}`; this.seen = '';
  }
  private async copied() { clearTimeout(this.back); try { await navigator.clipboard.writeText(`${this.say} ${this.profile.says}Measured on ${this.o.name}. ${NOT}`); this.copy.textContent = 'Copied'; } catch { this.copy.textContent = 'The browser did not allow it'; } this.back = setTimeout(() => { this.copy.textContent = 'Copy'; }, 2500); }

  // ------------------------------------------------------------ on the map
  /** where a point of the ground is on the screen */
  private put(x: number, z: number, cam: THREE.PerspectiveCamera, w: number, hh: number): [number, number] | null { const v = this.v.set(x, Math.max(0, this.high(x, z)) + 1, z).applyMatrix4(cam.matrixWorldInverse); if (v.z > -cam.near) return null; v.applyMatrix4(cam.projectionMatrix); return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * hh]; }
  /** Every frame; nothing is drawn while neither the map nor the points move. */
  update() {
    if (!this.on) return; if (document.body.matches('.scouting,.ambient')) { this.end(); return; } const { en } = this.o, cam = en.rig.cam, w = en.canvas.clientWidth, hh = en.canvas.clientHeight;
    const key = `${this.spots.length}${this.mode}${w}x${hh}${cam.matrixWorldInverse.elements.map((v) => v.toFixed(4)).join()}${[0, 8, 9].map((i) => cam.projectionMatrix.elements[i].toFixed(4)).join()}${en.city.exact}${this.big.textContent}${this.profile.at}`; if (key === this.seen) return; this.seen = key;
    const at = (x: number, z: number) => this.put(x, z, cam, w, hh);
    /** a side as it lies over the land, hills and all */
    const side = (a: Spot, b: Spot) => { const n = Math.min(80, Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / Math.max(30, en.mpp * 12)))); let d = '', pen = false; for (let i = 0; i <= n; i++) { const p = at(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n); if (!p) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; pen = true; } return d; };
    const l = this.spots, area = this.mode === 'area', d = l.slice(1).map((p, i) => side(l[i], p)).join(''), shut = area && l.length > 2 ? side(l[l.length - 1], l[0]) : '', el = (t: string, a: Record<string, string | number>, text?: string) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); if (text) e.textContent = text; return e; };
    const out: Element[] = []; if (shut) out.push(el('path', { d: (d + shut).replace(/(?!^)M/g, 'L') + 'Z', class: 'fill' })); for (const c of ['under', 'over']) { if (d) out.push(el('path', { d, class: c })); if (shut) out.push(el('path', { d: shut, class: `${c} shut` })); }
    const P = l.map((p) => at(p.x, p.z)); P.forEach((p) => p && out.push(el('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5 })));
    const here = this.profile.s[this.profile.at], hp = here && at(here.x, here.z); if (hp) out.push(el('circle', { cx: hp[0].toFixed(1), cy: hp[1].toFixed(1), r: 7, class: 'here' }));
    const seen = P.filter((p): p is [number, number] => !!p), text = this.big.textContent; if (text && seen.length) { const m = area ? [seen.reduce((s, p) => s + p[0], 0) / seen.length, seen.reduce((s, p) => s + p[1], 0) / seen.length] : [seen[seen.length - 1][0], seen[seen.length - 1][1] - 14]; out.push(el('text', { x: Math.min(w - 60, Math.max(60, m[0])).toFixed(1), y: Math.min(hh - 20, Math.max(80, m[1])).toFixed(1) }, text)); }
    const [sx, sy] = en.rig.shifted, X = w / 2 + sx, Y = hh / 2 + sy; for (const c of ['under', 'over']) out.push(el('path', { class: `${c} cross`, d: `M${X - 9} ${Y}h18M${X} ${Y - 9}v18` })); this.stage!.replaceChildren(...out);
  }
}
