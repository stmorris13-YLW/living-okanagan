import { LOCALE, METRIC } from '../../../shared/units.ts';
import { h } from './dom.ts';
import { between, length } from './measure.ts';

/**
 * The shape of the ground along a measured line. The heights are those that the map is drawn from. How much taller than long it is drawn is said under it,
 * and under water it is empty: the map has the surface of a lake, not its bed.
 */
export interface Step { x: number; z: number; /** metres along the line */ m: number; /** the ground, or the surface of the water; null past the edge of the map, and on water whose level is not known */ y: number | null; /** on water; undefined while that is not known */ wet?: boolean }
const MOST = 240, W = 400, H = 92, T = 8, B = 16, FT = 0.3048;

/** Points along a line, evenly apart, its corners among them, each with the height of the ground there. */
export function steps(l: { x: number; z: number }[], high: (x: number, z: number) => number | null): Step[] {
  const long = l.slice(1).map((p, i) => between(l[i], p)), all = long.reduce((a, b) => a + b, 0), out: Step[] = []; if (!all) return out; let m = 0;
  long.forEach((d, i) => { const n = Math.max(1, Math.round((d / all) * MOST)), a = l[i], b = l[i + 1]; for (let k = i ? 1 : 0; k <= n; k++) { const x = a.x + ((b.x - a.x) * k) / n, z = a.z + ((b.z - a.z) * k) / n; out.push({ x, z, m: m + (d * k) / n, y: high(x, z) }); } m += d; }); return out;
}
/** The lowest and highest the picture shows, and how many times taller than long that draws the land. Flat land looks flat: never less than 20 m, and never drawn lower than it is. */
export function scale(s: Step[], w = W, tall = H - T - B): { lo: number; hi: number; times: number } {
  const y = s.flatMap((p) => (p.y === null ? [] : [p.y])), lo = y.length ? Math.min(...y) : 0, long = s[s.length - 1].m, hi = Math.max(...y, lo + 20, lo + (long / w) * tall * 0.02), times = tall / (hi - lo) / (w / long); return times < 1 ? { lo, hi: lo + (long / w) * tall, times: 1 } : { lo, hi, times };
}
export const times = (t: number) => (t < 1.15 ? 'Heights and lengths are to the same scale.' : `Drawn about ${t < 10 ? Math.round(t * 10) / 10 : Math.round(t)} times taller than it is.`);
export const tall = (y: number, metric = METRIC) => `${Math.round(metric ? y : y / FT).toLocaleString(LOCALE)} ${metric ? 'm' : 'ft'}`;
/** what is said of one point */
export const word = (p: Step, metric = METRIC) => `${length(p.m, p.m < 1000 ? 1 : 10, metric)} along: ${p.y === null ? (p.wet ? 'water, its level not known here' : 'off the map') : p.wet ? `water, its surface at ${tall(p.y, metric)}` : tall(p.y, metric)}`;
/** what is said of the whole */
export function sum(s: Step[], metric = METRIC): string {
  const dry = s.filter((p) => p.y !== null && !p.wet), y = dry.map((p) => p.y!), known = s.every((p) => p.wet !== undefined); if (!y.length) return known ? 'All of it is water.' : '';
  return `Ground from ${tall(Math.min(...y), metric)} to ${tall(Math.max(...y), metric)} above sea level.${s.some((p) => p.wet) ? ' Empty under water: its bed is not known here.' : ''}`;
}
/** the shapes of it: the ground, filled where it is known to be land, and the surface of water */
export function shapes(s: Step[], w = W): { land: string; line: string; water: string } {
  const { lo, hi } = scale(s, w), long = s[s.length - 1].m, X = (m: number) => ((m / long) * w).toFixed(1), Y = (y: number) => (T + (1 - (y - lo) / (hi - lo)) * (H - T - B)).toFixed(1), floor = H - B + 2; let land = '', line = '', water = '';
  for (let i = 0; i < s.length; ) {
    const p = s[i]; if (p.y === null) { i++; continue; } let j = i; while (j + 1 < s.length && s[j + 1].y !== null && s[j + 1].wet === p.wet) j++; const next = s[j + 1]?.y != null ? j + 1 : j, run = s.slice(i, next + 1), d = run.map((q) => `${X(q.m)} ${Y(q.y!)}`).join('L');   // on to the first point of what comes next, so that no gap is left
    if (run.length > 1) { if (p.wet) water += `M${d}`; else { line += `M${d}`; if (p.wet === false) land += `M${X(run[0].m)} ${floor}L${d}L${X(run[run.length - 1].m)} ${floor}Z`; } } i = j + 1;
  }
  return { land, line, water };
}

const NS = 'http://www.w3.org/2000/svg', el = (t: string, a: Record<string, string | number>, text?: string) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); if (text) e.textContent = text; return e; };
/** The picture. `pick` is told which point is pointed at, and `show` marks one that is pointed at on the map. */
export class Profile {
  el = h('div', { class: 'profile', hidden: true }); s: Step[] = []; at = -1; private asked = 0; private failed = false; private hair: SVGElement | null = null; private dot: SVGElement | null = null; private out = h('p', { class: 'read' }); private pic: SVGElement | null = null;
  constructor(private o: { high: (x: number, z: number) => number | null; /** false on land, on water the height of its surface */ wet: (p: { x: number; z: number }[]) => Promise<(false | number | 'unsure')[]>; pick: () => void }) {}
  /** what the copy says of it */ get says() { return this.s.length ? `${sum(this.s)} ` : ''; }
  set(l: { x: number; z: number }[] | null) {
    const run = ++this.asked; this.at = -1; this.failed = false; this.s = l && l.length > 1 ? steps(l, this.o.high) : []; if (!this.s.some((p) => p.y !== null)) this.s = []; this.draw(); if (!this.s.length) return;
    this.o.wet(this.s).then((w) => { if (run !== this.asked) return; w.forEach((q, i) => { const p = this.s[i]; p.wet = q !== false; if (q !== false) p.y = q === 'unsure' ? null : q; }); this.draw(); }, () => { if (run === this.asked) { this.failed = true; this.draw(); } });
  }
  private draw() {
    const s = this.s; this.el.hidden = !s.length; if (!s.length) { this.el.replaceChildren(); return; } const d = shapes(s), k = scale(s), long = s[s.length - 1].m;
    const pic = (this.pic = el('svg', { viewBox: `0 0 ${W} ${H}`, tabindex: 0, role: 'slider', 'aria-label': 'The ground along the line', 'aria-valuemin': 0, 'aria-valuemax': s.length - 1, 'aria-valuenow': 0, 'aria-valuetext': sum(s) || 'the ground along the line' })); if (d.land) pic.append(el('path', { d: d.land, class: 'land' }));
    pic.append(el('path', { d: d.line, class: 'line' })); if (d.water) pic.append(el('path', { d: d.water, class: 'water' })); pic.append(el('text', { x: 0, y: H - 2 }, '0'), el('text', { x: W, y: H - 2, 'text-anchor': 'end' }, length(long, long < 1000 ? 1 : 100)));
    pic.append((this.hair = el('path', { class: 'hair', d: '' })), (this.dot = el('circle', { r: 4.5, class: 'dot', visibility: 'hidden' })));
    pic.addEventListener('pointermove', (e) => { const r = pic.getBoundingClientRect(); this.show(this.near(((e as PointerEvent).clientX - r.left) / r.width)); this.o.pick(); }); pic.addEventListener('pointerleave', () => { this.show(-1); this.o.pick(); }); pic.addEventListener('blur', () => { this.show(-1); this.o.pick(); });
    pic.addEventListener('keydown', (e) => { const g = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, Home: -1e4, End: 1e4 }[(e as KeyboardEvent).key]; if (!g) return; e.preventDefault(); e.stopPropagation(); this.show(g === 1e4 ? s.length - 1 : Math.min(s.length - 1, Math.max(0, this.at < 0 ? 0 : this.at + g))); this.o.pick(); });
    this.el.replaceChildren(pic, this.out, h('p', {}, `${times(k.times)}${this.failed ? ' Where it crosses water could not be looked up.' : ''}`)); this.show(this.at);
  }
  /** the point nearest to a share of the length */
  private near(f: number) { const m = f * this.s[this.s.length - 1].m; let b = 0; this.s.forEach((p, i) => { if (Math.abs(p.m - m) < Math.abs(this.s[b].m - m)) b = i; }); return b; }
  show(i: number) {
    this.at = i; const p = this.s[i]; if (!this.pic) return; this.out.textContent = p ? word(p) : sum(this.s); this.dot!.setAttribute('visibility', p && p.y !== null ? 'visible' : 'hidden'); this.hair!.setAttribute('d', ''); if (!p) return;
    const { lo, hi } = scale(this.s), x = (p.m / this.s[this.s.length - 1].m) * W; this.hair!.setAttribute('d', `M${x.toFixed(1)} 2V${H - B + 2}`); if (p.y !== null) { this.dot!.setAttribute('cx', x.toFixed(1)); this.dot!.setAttribute('cy', (T + (1 - (p.y - lo) / (hi - lo)) * (H - T - B)).toFixed(1)); } this.pic.setAttribute('aria-valuenow', String(i)); this.pic.setAttribute('aria-valuetext', word(p));
  }
}
