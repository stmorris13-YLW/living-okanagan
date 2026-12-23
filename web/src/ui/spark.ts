import { fTime, h } from './dom.ts';

/** The last day of one reading, an hour apart, as a feed hands it over in `props.trace`. */
export interface Trace { name: string; unit: string; t0: number; v: (number | null)[] }
const HOUR = 3600e3, W = 278, H = 74, L = 4, R = 10, T = 12, B = 18;
export const isTrace = (x: any): x is Trace => !!x && typeof x.t0 === 'number' && Array.isArray(x.v) && x.v.length > 5 && x.v.every((v: unknown) => v === null || (typeof v === 'number' && Number.isFinite(v)));
const NS = 'http://www.w3.org/2000/svg', el = (t: string, a: Record<string, string | number>) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); return e; };
/** a number with as many decimals as its scale needs, and a true minus sign */
export const digits = (v: number, spread: number) => (Math.round(v * 1000) / 1000 || 0).toLocaleString('en-CA', { minimumFractionDigits: 0, maximumFractionDigits: spread < 0.2 ? 3 : spread < 2 ? 2 : spread < 40 ? 1 : 0 }).replace('-', '−');
/** the lowest and highest the picture shows: the readings and their usual range, opened a little so that a flat day looks flat */
export function extent(v: (number | null)[], usual?: [number, number]): [number, number] {
  const x = v.filter((q): q is number => q !== null).concat(usual ?? []); let a = Math.min(...x), b = Math.max(...x); const least = Math.max(Math.abs(a + b) * 0.0004, 1e-3); if (b - a < least) { const m = (a + b) / 2; a = m - least / 2; b = m + least / 2; } return [a, b];
}

/** A line of the last day, with the range that is usual for the month behind it where that is known. Point at it, or use the arrow keys, for the reading at each hour. */
export function spark(t: Trace, usual?: [number, number]): HTMLElement {
  const [lo, hi] = extent(t.v, usual), n = t.v.length - 1, X = (i: number) => L + (i / n) * (W - L - R), Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B), say = (v: number) => `${digits(v, hi - lo)}${t.unit ? ' ' + t.unit : ''}`;
  const s = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'spark', tabindex: 0, role: 'img' }); const known = t.v.map((v, i) => [i, v] as const).filter((x): x is readonly [number, number] => x[1] !== null), last = known.at(-1)!, min = known.reduce((a, b) => (b[1] < a[1] ? b : a)), max = known.reduce((a, b) => (b[1] > a[1] ? b : a));
  s.setAttribute('aria-label', `${t.name} over the last day: from ${say(min[1])} at ${fTime(t.t0 + min[0] * HOUR)} to ${say(max[1])} at ${fTime(t.t0 + max[0] * HOUR)}, now ${say(last[1])}${usual ? `. Usual for the month: ${say(usual[0])} to ${say(usual[1])}` : ''}`);
  if (usual) { const y = Y(usual[1]); s.append(el('rect', { x: L, y, width: W - L - R, height: Math.max(2, Y(usual[0]) - y), class: 'band', rx: 2 })); }
  s.append(el('line', { x1: L, x2: W - R, y1: H - B + 4, y2: H - B + 4, class: 'axis' }));
  let d = '', pen = false; t.v.forEach((v, i) => { if (v === null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`; pen = true; }); s.append(el('path', { d, class: 'line' }));
  const text = (x: number, y: number, a: string, c: string) => { const e = el('text', { x, y, 'text-anchor': a, class: c }); e.textContent = c; return e; }, label = (x: number, a: string, w: string) => { const e = text(x, H - 3, a, 'tick'); e.textContent = w; return e; };
  s.append(label(L, 'start', fTime(t.t0)), label(X(n / 2), 'middle', fTime(t.t0 + (n / 2) * HOUR)), label(W - R, 'end', fTime(t.t0 + n * HOUR)));
  const hair = el('line', { x1: 0, x2: 0, y1: T - 6, y2: H - B + 4, class: 'hair' }), dot = el('circle', { r: 4, cx: X(last[0]), cy: Y(last[1]), class: 'dot' }); hair.setAttribute('visibility', 'hidden'); s.append(hair, dot);
  const out = h('output', { class: 'sparkout' }), rest = () => { out.replaceChildren(h('span', {}, `${t.name}, last day`), h('b', {}, min[1] === max[1] ? say(max[1]) : `${digits(min[1], hi - lo)} to ${say(max[1])}`)); dot.setAttribute('cx', String(X(last[0]))); dot.setAttribute('cy', String(Y(last[1]))); hair.setAttribute('visibility', 'hidden'); at = -1; };
  let at = -1; const show = (i: number) => { const k = known.reduce((a, b) => (Math.abs(b[0] - i) < Math.abs(a[0] - i) ? b : a)); if (k[0] === at) return; at = k[0]; hair.setAttribute('visibility', 'visible'); hair.setAttribute('x1', String(X(k[0]))); hair.setAttribute('x2', String(X(k[0]))); dot.setAttribute('cx', String(X(k[0]))); dot.setAttribute('cy', String(Y(k[1]))); out.replaceChildren(h('span', {}, fTime(t.t0 + k[0] * HOUR)), h('b', {}, say(k[1]))); };
  s.addEventListener('pointermove', (e) => { const r = s.getBoundingClientRect(); show(((((e as PointerEvent).clientX - r.left) / r.width) * W - L) / (W - L - R) * n); }); s.addEventListener('pointerleave', rest); s.addEventListener('blur', rest);
  s.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k !== 'ArrowLeft' && k !== 'ArrowRight') return; e.preventDefault(); const i = known.findIndex((x) => x[0] === (at < 0 ? last[0] : at)); show(known[Math.min(known.length - 1, Math.max(0, i + (k === 'ArrowLeft' ? -1 : 1)))][0]); });
  rest(); return h('div', { class: 'sparkbox' }, out, s as unknown as Node, usual ? h('p', { class: 'sparkkey' }, h('i'), 'Usual for the month') : null);
}
