import { LOCALE, METRIC } from '../../../shared/units.ts';
import type { Climb } from '../live/climb.ts';
import { far } from '../live/outdoors.ts';
import { basisMark } from './known-lines.ts';
import { h } from './dom.ts';

const NS = 'http://www.w3.org/2000/svg', W = 278, H = 92, L = 4, R = 4, T = 16, B = 18, el = (t: string, a: Record<string, string | number>, s?: string) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); if (s) e.textContent = s; return e; };
/** to the nearest 10 m or 50 ft: no finer than the ground of the map allows */
export const rise = (m: number) => (METRIC ? `${(Math.round(m / 10) * 10).toLocaleString(LOCALE)} m` : `${(Math.round((m * 3.281) / 50) * 50).toLocaleString(LOCALE)} ft`);
/** The climb in a sentence. */
export function climbWords(c: Climb): string {
  const part = c.m < c.all * 0.9, way = `${far(c.m)}${part ? `, its longest stretch without a break (${far(c.all)} in all)` : ''}`, up = c.up >= 10, down = c.down >= 10;
  if (!up && !down) return `Nearly level along ${way}.`; if (c.loop) return `About ${rise(c.up)} up, and down again, along ${way}. It comes back to where it began.`;
  return `About ${up ? `${rise(c.up)} up${down ? ` and ${rise(c.down)} down` : ''}` : `${rise(c.down)} down`} along ${way}, from the lower end.`;
}
/** The lowest and highest the picture shows: at least 60 m apart, so that a level trail looks level. */
export function room(y: number[]): [number, number] { const a = Math.min(...y), b = Math.max(...y), m = Math.max(0, 60 - (b - a)) / 2; return [a - m, b + m]; }

/** The climb of a trail and the ground along it. Point at the line, or use the arrow keys, for the height at each place. */
export function climbPart(c: Climb): HTMLElement {
  const [lo, hi] = room(c.y), n = c.y.length - 1, X = (i: number) => L + (i / n) * (W - L - R), Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B), min = Math.min(...c.y), max = Math.max(...c.y), words = climbWords(c);
  const s = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'spark', tabindex: 0, role: 'img', 'aria-label': `Height along the trail, estimated. ${words} Between ${rise(min)} and ${rise(max)} above the sea.` });
  s.append(el('line', { x1: L, x2: W - R, y1: H - B + 4, y2: H - B + 4, class: 'axis' }), el('path', { d: c.y.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''), class: 'line' }));
  for (const [f, a] of [[0, 'start'], [0.5, 'middle'], [1, 'end']] as const) s.append(el('text', { x: L + f * (W - L - R), y: H - 3, 'text-anchor': a, class: 'tick' }, f ? far(c.m * f) : c.loop ? 'start' : 'lower end'));
  const hair = el('line', { x1: 0, x2: 0, y1: T - 8, y2: H - B + 4, class: 'hair', visibility: 'hidden' }), dot = el('circle', { r: 4, cx: 0, cy: 0, class: 'dot', visibility: 'hidden' }); s.append(hair, dot);
  const out = h('output', { class: 'sparkout' }); let at = -1;
  const rest = () => { at = -1; hair.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); out.replaceChildren(h('span', {}, 'Height above the sea'), h('b', {}, `${rise(min).replace(/ \D+$/, '')} to ${rise(max)}`)); };
  const show = (i: number) => { i = Math.min(n, Math.max(0, Math.round(i))); if (i === at) return; at = i; for (const e of [hair, dot]) e.setAttribute('visibility', 'visible'); for (const k of ['x1', 'x2']) hair.setAttribute(k, String(X(i))); dot.setAttribute('cx', String(X(i))); dot.setAttribute('cy', String(Y(c.y[i]))); out.replaceChildren(h('span', {}, i ? `After ${far((c.m * i) / n)}` : c.loop ? 'At the start' : 'At the lower end'), h('b', {}, rise(c.y[i]))); };
  s.addEventListener('pointermove', (e) => { const r = s.getBoundingClientRect(); show(((((e as PointerEvent).clientX - r.left) / r.width) * W - L) / (W - L - R) * n); }); s.addEventListener('pointerleave', rest); s.addEventListener('blur', rest);
  s.addEventListener('keydown', (e) => { const d = (e as KeyboardEvent).key === 'ArrowLeft' ? -1 : (e as KeyboardEvent).key === 'ArrowRight' ? 1 : 0; if (!d) return; e.preventDefault(); show(at < 0 ? (d > 0 ? 0 : n) : at + d * Math.max(1, Math.round(n / 40))); });
  rest(); return h('section', { class: 'climb' }, h('h3', {}, 'Climb ', h('small', { class: 'known' }, basisMark('estimated'))), h('p', { class: 'story' }, words), h('div', { class: 'sparkbox' }, out, s as unknown as Node), h('p', { class: 'story' }, 'Reckoned from the ground of the map, and drawn steeper than it is. Bridges, cuttings and steps are not in it.'));
}
