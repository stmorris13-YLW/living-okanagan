import type { Entity } from '../../../shared/model.ts';
import { altitude, speed, temp } from '../../../shared/units.ts';
import { layer, layerOfEntity } from '../live/layers.ts';
import type { Met } from '../live/field.ts';
import { curve } from '../live/snow.ts';
import { digits } from './spark.ts';
import { faded } from './age.ts';
import { h } from './dom.ts';

/** The instruments panel: what every sensor on the map says now, set side by side. Each row and dot goes to its instrument. */
const NS = 'http://www.w3.org/2000/svg', el = (t: string, a: Record<string, string | number>, ...k: (Node | string)[]) => { const e = document.createElementNS(NS, t); for (const [n, v] of Object.entries(a)) e.setAttribute(n, String(v)); e.append(...k); return e; };
const minus = (s: string) => s.replace('-', '−'), mid = (v: number[]) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const COMP = (d: number) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round((((d % 360) + 360) % 360) / 45) % 8];
type Air = Met & { c: number };

/** what the chart shows, in a sentence. High ground is 600 m and more above the lowest station. */
export function airStory(l: Air[]): string {
  const low = Math.min(...l.map((m) => m.y)), up = l.filter((m) => m.y > low + 600), down = l.filter((m) => m.y <= low + 300); if (!down.length) return ''; const v = mid(down.map((m) => m.c));
  if (up.length < 2) { const s = [...l].sort((a, b) => a.c - b.c), a = s[0], b = s[s.length - 1]; return `From ${minus(temp(a.c))} at ${a.name} to ${minus(temp(b.c))} at ${b.name}.`; }
  const u = mid(up.map((m) => m.c)), at = altitude(mid(up.map((m) => m.y))); return u - v > 1.5 ? `Upside down: ${minus(temp(u))} around ${at}, over ${minus(temp(v))} on the valley floor. Cold air has pooled under warm.` : v - u > 1.5 ? `Colder with height: ${minus(temp(v))} on the valley floor, ${minus(temp(u))} around ${at}.` : `About the same from the valley floor to ${at}.`;
}
/** round marks for an axis: a handful of whole steps between two values */
export function ticks(a: number, b: number, most = 5): number[] { const s = [1, 2, 5, 10, 20, 50, 100, 200, 250, 500, 1000, 2000].find((x) => (b - a) / x <= most) ?? 5000, out: number[] = []; for (let v = Math.ceil(a / s) * s; v <= b; v += s) out.push(v || 0); return out; }

/** What is said of the air: from the readings that are not too old, where there are three of them or more and one still stands on the low ground; and how many are too old. */
export function airTold(l: Air[], old: (m: Met) => boolean): string[] {
  const now = l.filter((m) => !old(m)), n = l.length - now.length, low = Math.min(...l.map((m) => m.y)), tell = now.length > 2 && now.some((m) => m.y <= low + 300);
  return [...(tell ? [airStory(now)] : []), ...(n ? [`${n === 1 ? 'One reading is' : `${n} readings are`} over two hours old: faint on the chart${tell ? ', and not in what is said above' : ', and the newer ones are too few, or none stands low, to say how the air lies'}.`] : [])];
}
/** Temperature across, height up: a dot for each station and the curve the hills are coloured by. */
export function airChart(l: Air[], go: (m: Met) => void, /** what more to say of a dot: how old it is */ more: (m: Met) => string = () => '', /** whether it is too old to be read as now: its dot is faint, and the sentence leaves it out */ old: (m: Met) => boolean = () => false): HTMLElement {
  const W = 300, H = 196, R = 12, T = 8, B = 24, cs = l.map((m) => m.c), ys = l.map((m) => m.y), c0 = Math.floor(Math.min(...cs) - 1), c1 = Math.ceil(Math.max(...cs) + 1), y0 = Math.min(...ys) - 40, y1 = Math.max(...ys) + 60, up = ticks(y0, y1, 4), /* room for the longest height, "1,500 m" or "5,000 ft" */ L = Math.max(40, 12 + 5.5 * Math.max(...up.map((y) => altitude(y).length))), X = (c: number) => L + ((c - c0) / (c1 - c0)) * (W - L - R), Y = (y: number) => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
  const s = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'airchart', tabindex: 0, role: 'img', 'aria-label': `Air temperature by height at ${l.length} stations. ${airTold(l, old).join(' ')}` }), order = [...l].sort((a, b) => a.y - b.y || a.c - b.c);
  for (const y of up) s.append(el('line', { x1: L, x2: W - R, y1: Y(y), y2: Y(y), class: 'axis' }), el('text', { x: L - 6, y: Y(y) + 3.5, 'text-anchor': 'end', class: 'tick' }, altitude(y)));
  for (const c of ticks(c0, c1, 6)) s.append(el('text', { x: X(c), y: H - 7, 'text-anchor': 'middle', class: 'tick' }, minus(temp(c))));
  if (y1 - y0 > 700) { const f = curve(l.map((m) => [m.y, m.c])); if (f) { let d = ''; for (let i = 0; i <= 40; i++) { const y = Math.min(...ys) + ((Math.max(...ys) - Math.min(...ys)) * i) / 40; d += `${i ? 'L' : 'M'}${X(f(y)).toFixed(1)} ${Y(y).toFixed(1)}`; } s.append(el('path', { d, class: 'line' })); } }
  const dots = order.map((m) => { const c = el('circle', { cx: X(m.c), cy: Y(m.y), r: 4, class: old(m) ? 'dot late' : 'dot' }); s.append(c); return c; });
  const out = h('output', { class: 'sparkout' }); let at = -1; const rest = () => { if (at >= 0) dots[at].classList.remove('on'); at = -1; out.replaceChildren(h('span', {}, 'Temperature by height'), h('b', {}, `${l.length} stations`)); };
  const show = (i: number) => { if (i === at) return; if (at >= 0) dots[at].classList.remove('on'); at = i; dots[i].classList.add('on'); s.append(dots[i]); const m = order[i]; out.replaceChildren(h('span', {}, `${m.name.replace(/ snow station$/, '')}, ${Math.round(m.y).toLocaleString('en-CA')} m${more(m)}`), h('b', {}, `${digits(m.c, 10)} °C`)); };
  const near = (e: PointerEvent | MouseEvent) => { const r = s.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W, py = ((e.clientY - r.top) / r.height) * H; let b = -1, bd = 26; order.forEach((m, i) => { const d = Math.hypot(X(m.c) - px, Y(m.y) - py); if (d < bd) { bd = d; b = i; } }); return b; };
  s.addEventListener('pointermove', (e) => { const i = near(e as PointerEvent); if (i >= 0) show(i); else rest(); }); s.addEventListener('pointerleave', rest); s.addEventListener('blur', rest); s.addEventListener('click', (e) => { const i = near(e as MouseEvent); if (i >= 0) go(order[i]); });
  s.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' && at >= 0) { go(order[at]); return; } const d = k === 'ArrowUp' || k === 'ArrowRight' ? 1 : k === 'ArrowDown' || k === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); show(at < 0 ? 0 : Math.min(order.length - 1, Math.max(0, at + d))); });
  rest(); return h('div', { class: 'sparkbox' }, out, s as unknown as Node);
}

export interface Panel { list: Entity[]; mets: Met[]; warm: boolean; setWarm: (on: boolean) => void; go: (id: string) => void; all: Set<string>; again: () => void; /** the time now, by the server: a figure over two hours old is faint and says its age */ now?: number; /** where the code and its documents are */ repo?: string }
/** against its usual range for the month: under it, in it or over it */
export function against(v: number, usual?: [number, number]): { word: string; mark: string } | null { return !usual ? null : v < usual[0] ? { word: 'below usual', mark: '▼' } : v > usual[1] ? { word: 'above usual', mark: '▲' } : { word: 'usual', mark: '●' }; }
export const instruments = (list: Iterable<Entity>) => [...list].filter((e) => (e.kind === 'sensor' || e.kind === 'gauge' || e.kind === 'buoy') && Array.isArray(e.props.readings) && e.props.readings.length > 0);

export function readingsPanel(p: Panel): Node[] {
  const by = new Map<string, Entity[]>(); for (const e of p.list) { const id = layerOfEntity(e)?.id; if (id) by.set(id, [...(by.get(id) ?? []), e]); } const out: Node[] = [h('div', { class: 'dh' }, h('h2', {}, 'Instruments')), h('p', { class: 'credits' }, `${p.list.length} of them are reporting: public weather stations, gauges and monitors, each on the map where it stands.`)];
  const first = (e: Entity) => (e.props.readings as { name: string; value: number; unit: string; t?: number }[])[0], late = (t: number, own?: number) => { const a = p.now === undefined ? '' : faded(t, p.now, own); return a && `read ${a} ago`; };
  const row = (e: Entity, v: Node | string, sub?: string) => { const old = late(e.t, first(e)?.t), more = [sub, old].filter(Boolean).join(', '); return h('button', { class: `near rd${old ? ' old' : ''}`, onclick: () => p.go(e.id) }, h('span', {}, e.label.replace(/ snow station$/, ''), more ? h('small', {}, more) : null), h('em', {}, v)); };
  const some = (id: string, rows: Node[], n: number) => (rows.length <= n || p.all.has(id) ? rows : [...rows.slice(0, n), h('button', { class: 'lk more', onclick: () => { p.all.add(id); p.again(); } }, `Show all ${rows.length}`)]), part = (t: string, ...k: (Node | null)[]) => out.push(h('section', { class: 'rds' }, h('h3', {}, t), ...k.filter((x): x is Node => !!x)));
  const air = p.mets.filter((m): m is Air => m.c !== undefined);
  const was = (m: Met) => m.at !== undefined && !!late(m.at);
  if (air.length > 2) part('Air', ...airTold(air, was).map((t) => h('p', { class: 'story' }, t)), airChart(air, (m) => p.go(m.id), (m) => (was(m) ? `, ${late(m.at!)}` : ''), was), h('label', { class: 'ly' }, h('input', { type: 'checkbox', checked: p.warm, onchange: (e: Event) => p.setWarm((e.target as HTMLInputElement).checked) }), h('i'), h('span', {}, 'Colour the land by it')));
  const wind = (by.get('weatherstations') ?? []).map((e) => ({ e, m: e.props.met as Partial<Met> | undefined })).filter((x) => typeof x.m?.mps === 'number').sort((a, b) => b.m!.mps! - a.m!.mps!); if (wind.length) part('Wind', ...some('wind', wind.map(({ e, m }) => row(e, m!.mps! < 0.4 ? 'calm' : `${m!.deg === undefined ? '' : COMP(m!.deg) + ' '}${speed(m!.mps!)}`, m!.h !== undefined && m!.h < 9 ? `measured at ${Math.round(m!.h * 10) / 10} m` : undefined)), 5));
  const water = by.get('waterlevels') ?? []; if (water.length) { const w = water.map((e) => ({ e, r: first(e), a: against(first(e).value, e.props.usual as [number, number] | undefined) })); part('Water', h('p', { class: 'story' }, `${w.filter((x) => x.a?.mark === '▼').length} below usual for the month, ${w.filter((x) => x.a?.mark === '●').length} usual, ${w.filter((x) => x.a?.mark === '▲').length} above.`), ...some('water', w.map(({ e, r, a }) => row(e, `${digits(r.value, r.value > 100 ? 1 : r.value < 1 ? 0.1 : 1)} ${r.unit}`, a ? `${a.mark} ${a.word}` : undefined)), 6)); }
  const aq = by.get('airquality') ?? []; if (aq.length) part('Air quality', ...aq.map((e) => row(e, `${first(e).value}${e.props.risk ? `, ${String(e.props.risk).toLowerCase()} risk` : ''}`)));
  const snow = (by.get('snowstations') ?? []).filter((e) => first(e).unit === 'cm').sort((a, b) => first(b).value - first(a).value); if (snow.length) part('Snow on the ground', ...some('snow', snow.map((e) => row(e, `${first(e).value} cm`, e.alt ? altitude(e.alt) : undefined)), 5));
  // what a city measures besides, under the names of its own layers
  for (const [id, l] of by) { if (['weatherstations', 'waterlevels', 'airquality', 'snowstations'].includes(id)) continue; part(layer(id).name, ...some(id, l.sort((a, b) => a.label.localeCompare(b.label)).map((e) => { const r = first(e); return row(e, typeof r.value === 'number' ? `${digits(r.value, Math.abs(r.value) < 2 ? 1 : 10)} ${r.unit ?? ''}`.trim() : String(r.value), r.name); }), 4)); }
  out.push(h('p', { class: 'credits end' }, 'As they arrive, and not checked here. ', h('a', { href: '/api/sensors', target: '_blank', rel: 'noopener' }, 'All of it as open data'), p.repo ? [' · ', h('a', { href: p.repo.replace(/\/+$/, '') + '/blob/main/docs/IOT.md', target: '_blank', rel: 'noopener noreferrer' }, 'Add your own')] : null)); return out;
}
