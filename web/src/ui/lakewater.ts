import { LOCALE } from '../../../shared/units.ts';
import { newest, type LakeWater, type Sample, type Sampled, type Seasons } from '../live/lakes.ts';
import { h } from './dom.ts';
import type { Kid } from './place.ts';
import { ticks } from './readings.ts';

/** The part of a lake's card that tells of its water (live/lakes.ts). Every value stands with its place, its day, its depth and its unit. No average, no index, no advice. */
export const dayOf = (d: number) => new Date(Date.UTC(Math.floor(d / 1e4), Math.floor(d / 100) % 100 - 1, d % 100, 12)).toLocaleDateString(LOCALE, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
const num = (v: number) => v.toLocaleString(LOCALE, { maximumFractionDigits: 1 });
/** "5 µg/L", "less than 2 µg/L" */
export const said = (s: Sample, unit: string) => `${s[4] ? 'less than ' : ''}${num(s[1])} ${unit}`;
/** "from 1 to 11 m down", "1 m down" */
export const down = (s: Sample) => (s[3] === undefined ? '' : s[2] === s[3] ? `${num(s[3])} m down` : `from ${num(s[2]!)} to ${num(s[3])} m down`);
const NS = 'http://www.w3.org/2000/svg', el = (t: string, a: Record<string, string | number>, text?: string) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); if (text != null) e.textContent = text; return e; };
const W = 300, H = 118, L = 30, R = 8, T = 8, B = 20, SEASON = ['Spring', 'Late summer'];
const year = (s: Sample) => Math.floor(s[0] / 1e4);

/** Two lines over the years, one for each season; a line is broken where more than two years are missing. Point at it, or use the arrow keys, for each sample. */
export function yearsChart(what: string, unit: string, q: Seasons, where: string): HTMLElement {
  const all = q.flatMap((l, i) => l.map((s) => ({ s, i }))).sort((a, b) => a.s[0] - b.s[0]), most = Math.max(...all.map((a) => a.s[1])), y0 = year(all[0].s), y1 = Math.max(y0 + 1, year(all.at(-1)!.s)), up = ticks(0, most * 1.05, 4);
  const X = (s: Sample) => L + ((year(s) - y0) / (y1 - y0)) * (W - L - R), Y = (v: number) => T + (1 - v / (most * 1.05)) * (H - T - B), say = (s: Sample) => said(s, unit);
  const tell = (l: Sample[], i: number) => { if (!l.length) return ''; const by = [...l].sort((a, b) => a[1] - b[1] || (b[4] ?? 0) - (a[4] ?? 0)), a = by[0], b = by.at(-1)!, z = l.at(-1)!; return ` ${SEASON[i]}: from ${say(a)} in ${year(a)} to ${say(b)} in ${year(b)}; last ${say(z)} on ${dayOf(z[0])}.`; };
  const s = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'airchart years', tabindex: 0, role: 'img', 'aria-label': `${what}, ${where}, ${y0} to ${y1}.${q.map(tell).join('')}` });
  for (const v of up) s.append(el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: 'axis' }), el('text', { x: L - 5, y: Y(v) + 3.5, 'text-anchor': 'end', class: 'tick' }, num(v)));
  for (const y of ticks(y0, y1, 5)) { const x = L + ((y - y0) / (y1 - y0)) * (W - L - R); s.append(el('text', { x, y: H - 5, 'text-anchor': x > W - R - 14 ? 'end' : 'middle', class: 'tick' }, String(y))); }
  q.forEach((l, i) => { let d = '', last = 0; for (const p of l) { d += `${last && year(p) - last <= 3 ? 'L' : 'M'}${X(p).toFixed(1)} ${Y(p[1]).toFixed(1)}`; last = year(p); } if (d) s.append(el('path', { d, class: `line s${i}` })); });
  const dots = all.map(({ s: p, i }) => { const c = el('circle', { cx: X(p).toFixed(1), cy: Y(p[1]).toFixed(1), r: 1.8, class: `pt s${i}${p[4] ? ' less' : ''}` }); s.append(c); return c; }), out = h('output', { class: 'sparkout' }); let at = -1;
  const rest = () => { if (at >= 0) dots[at].classList.remove('on'); at = -1; out.replaceChildren(h('span', {}, what), h('b', {}, `${unit}, ${y0} to ${y1}`)); };
  const show = (k: number) => { if (k === at) return; if (at >= 0) dots[at].classList.remove('on'); at = k; dots[k].classList.add('on'); s.append(dots[k]); const { s: p, i } = all[k], deep = down(p); out.replaceChildren(h('span', {}, `${SEASON[i]}: ${dayOf(p[0])}${deep ? `, ${deep}` : ''}`), h('b', {}, say(p))); };
  s.addEventListener('pointermove', (e) => { const r = s.getBoundingClientRect(), px = (((e as PointerEvent).clientX - r.left) / r.width) * W, py = (((e as PointerEvent).clientY - r.top) / r.height) * H; let b = -1, d = 1e9; all.forEach(({ s: p }, k) => { const q = Math.hypot((X(p) - px) * 2, Y(p[1]) - py); if (q < d) { d = q; b = k; } }); show(b); });
  s.addEventListener('pointerleave', rest); s.addEventListener('blur', rest); s.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k !== 'ArrowLeft' && k !== 'ArrowRight') return; e.preventDefault(); show(Math.min(all.length - 1, Math.max(0, at < 0 ? all.length - 1 : at + (k === 'ArrowLeft' ? -1 : 1)))); });
  rest(); return h('div', { class: 'sparkbox' }, out, s as unknown as Node);
}
/** the last of each, with its day: "11 m, 8 September 2026" */
const last = (k: string, unit: string, s?: Sample) => (s ? h('div', { class: 'row' }, h('dt', {}, k), h('dd', {}, `${said(s, unit)}, ${dayOf(s[0])}${down(s) ? `, ${down(s)}` : ''}`)) : null);
/** the places whose years are open: the card is drawn again while it is */
const opened = new Set<string>();
const charts = (q: Sampled) => [yearsChart('Clarity', 'm', q.c, q.n), yearsChart('Phosphorus', 'µg/L', q.p, q.n), h('p', { class: 'sparkkey yearkey' }, h('i', { class: 's0' }), 'Spring', h('i', { class: 's1' }), 'Late summer')];

export function lakePart(w: LakeWater): Kid[] {
  const many = w.at.length > 1;
  return [h('div', { class: 'lakewater' }, h('h3', {}, many ? `Samples of its water, at ${w.at.length} places` : 'Samples of its water'),
    ...w.at.flatMap((q) => [many ? h('h4', {}, q.n) : h('p', { class: 'quiet' }, `${q.n}.`), h('dl', {}, last('Clarity', 'm', newest(q.c)), last('Phosphorus', 'µg/L', newest(q.p))), ...(many ? [h('details', { open: opened.has(q.n), ontoggle: (e: Event) => void ((e.target as HTMLDetailsElement).open ? opened.add(q.n) : opened.delete(q.n)) }, h('summary', {}, 'Over the years'), ...charts(q))] : charts(q))]),
    h('p', { class: 'quiet' }, 'Clarity is how far down a white disc can be seen. Phosphorus is what algae grow on; a hollow point is less than could be measured. One sample each spring (March or April) and one late in the summer: they do not tell how the water is today. ' + w.note))];
}
