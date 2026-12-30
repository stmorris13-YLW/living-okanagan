import { asOfWords } from '../../../shared/known.ts';
import { METRIC } from '../../../shared/units.ts';
import { h, safeUrl } from './dom.ts';

/**
 * The mean temperature of each year in the towns with long records, one picture for each, all to the same scale. The file is a city's own (cities/kelowna/bake/longyears.mjs), fetched when this is unfolded.
 * It tells what was measured, as mended by its source; why it changed is not said, and nothing is told of years to come.
 */
export interface LongYears { source: [string, string]; read: string; towns: Record<string, [from: number, v: (number | null)[]]> }
/** two spans of thirty years, for the words beside each town */ export const SPANS: [number, number][] = [[1911, 1940], [1991, 2020]];
const W = 278, H = 46, NS = 'http://www.w3.org/2000/svg', el = (t: string, a: Record<string, string | number>) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); return e; }, say = (c: number) => `${(METRIC ? c : c * 1.8 + 32).toFixed(1).replace('-', '−')}°`;

/** the mean of a span, or null where more than three of its years are missing */
export function mean([from, v]: [number, (number | null)[]], [a, b]: [number, number]): number | null { const l = v.filter((q, i): q is number => q !== null && from + i >= a && from + i <= b); return l.length < b - a - 2 ? null : l.reduce((s, q) => s + q, 0) / l.length; }
/** the years and the figures that all pictures share */
export function range(t: LongYears['towns']): { a: number; b: number; lo: number; hi: number } { const l = Object.values(t), v = l.flatMap(([, q]) => q.filter((x): x is number => x !== null)); return { a: Math.min(...l.map(([f]) => f)), b: Math.max(...l.map(([f, q]) => f + q.length - 1)), lo: Math.min(...v), hi: Math.max(...v) }; }
/** a line that breaks off where a year is missing, with a dot for one that stands alone */
export function path([from, v]: [number, (number | null)[]], X: (y: number) => number, Y: (c: number) => number): string { let d = ''; v.forEach((c, i) => { if (c === null) return; const p = `${X(from + i).toFixed(1)} ${Y(c).toFixed(1)}`; d += i && v[i - 1] !== null ? `L${p}` : `M${p}`; if ((!i || v[i - 1] === null) && (v[i + 1] ?? null) === null) d += 'h.1'; }); return d; }

/** Point at one of them, or use the arrow keys, and the same year is marked in all. */
export function longYears(f: LongYears): HTMLElement {
  const r = range(f.towns), X = (y: number) => 2 + ((y - r.a) / (r.b - r.a)) * (W - 4), Y = (c: number) => 4 + (1 - (c - r.lo) / (r.hi - r.lo)) * (H - 8), marks: ((y: number | null) => void)[] = []; let at: number | null = null; const show = (y: number | null) => { at = y; for (const m of marks) m(y); };
  const one = ([n, t]: [string, [number, (number | null)[]]]) => {
    const spans = SPANS.map((s) => [s, mean(t, s)] as const).filter((s): s is readonly [[number, number], number] => s[1] !== null), rest = spans.map(([[a, b], c]) => `${a}–${b}: ${say(c)}`).join(', '), out = h('em', {}, rest), s = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'long', tabindex: 0, role: 'slider', 'aria-label': `${n}, mean temperature of each year`, 'aria-valuemin': r.a, 'aria-valuemax': r.b, 'aria-valuenow': r.b, 'aria-valuetext': rest }), hair = el('path', { class: 'hair', d: '' }), dot = el('circle', { r: 3.5, class: 'dot', visibility: 'hidden' });
    s.append(el('path', { d: `M0 ${H - 0.5}H${W}`, class: 'axis' }), el('path', { d: path(t, X, Y), class: 'line' }), hair, dot);
    marks.push((y) => { const c = y === null ? null : t[1][y - t[0]] ?? null; hair.setAttribute('d', y === null ? '' : `M${X(y).toFixed(1)} 0V${H}`); dot.setAttribute('visibility', c === null ? 'hidden' : 'visible'); if (c !== null) { dot.setAttribute('cx', X(y!).toFixed(1)); dot.setAttribute('cy', Y(c).toFixed(1)); } out.textContent = y === null ? rest : `${y}: ${c === null ? 'not known' : say(c)}`; if (y !== null) { s.setAttribute('aria-valuenow', String(y)); s.setAttribute('aria-valuetext', out.textContent); } });
    s.addEventListener('pointermove', (e) => { const q = s.getBoundingClientRect(); show(Math.min(r.b, Math.max(r.a, Math.round(r.a + (((e as PointerEvent).clientX - q.left) / q.width) * (r.b - r.a))))); }); for (const k of ['pointerleave', 'blur']) s.addEventListener(k, () => show(null));
    s.addEventListener('keydown', (e) => { const g = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[(e as KeyboardEvent).key]; if (!g) return; e.preventDefault(); e.stopPropagation(); show(Math.min(r.b, Math.max(r.a, (at ?? r.b + (g < 0 ? 1 : 0)) + g))); });
    return h('div', { class: 'longtown' }, h('div', {}, h('b', {}, n), out), s as unknown as Node);
  };
  return h('div', { class: 'longyears' }, h('p', { class: 'story' }, `The mean temperature of each year, ${r.a} to ${r.b}, from ${say(r.lo)} at the foot of each picture to ${say(r.hi)} at its top.`), ...Object.entries(f.towns).map(one), h('div', { class: 'longaxis', 'aria-hidden': 'true' }, h('span', {}, String(r.a)), h('span', {}, String(r.b))),
    h('p', { class: 'credits' }, 'Homogenised: when a station was moved or replaced, the figures jumped, and the source has mended those steps. The means of thirty years are worked out here. The series ends in ', String(r.b), '. From ', safeUrl(f.source[1]) ? h('a', { href: safeUrl(f.source[1]), target: '_blank', rel: 'noopener noreferrer' }, f.source[0]) : f.source[0], `, adjusted and homogenised data, read ${asOfWords(f.read)}.`));
}
