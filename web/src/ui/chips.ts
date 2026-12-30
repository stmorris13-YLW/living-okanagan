import type { Entity } from '../../../shared/model.ts';
import { METRIC, speed, temp } from '../../../shared/units.ts';
import type { Mark } from '../live/world.ts';
import { faded } from './age.ts';
import { h } from './dom.ts';

/**
 * What each instrument reads, written beside it on the map: "−4°" and an arrow for the wind, "1.9 m³/s", "AQHI 2". A feed can
 * give its own words in `props.chip` (an empty one for a number that means nothing by itself); otherwise it is the first reading.
 * A figure over two hours old is faint and says its age: "1.9 m³/s, 3 h ago".
 */
export interface Chip { text: string; /** degrees the wind blows toward, clockwise from north */ to?: number; wind?: string; /** how old it is, once that has to be said */ old?: string }
const n = (v: number) => (Object.is(v, -0) ? 0 : v).toLocaleString('en-CA', { useGrouping: Math.abs(v) >= 1e4, maximumFractionDigits: 3 });
export function chipOf(e: Entity, /** the time now, by the server */ now?: number): Chip | null {
  if (e.kind !== 'sensor' && e.kind !== 'gauge' && e.kind !== 'buoy') return null; const p = e.props as any, r = p.readings?.[0], m = p.met;
  const text = typeof p.chip === 'string' ? p.chip : typeof r?.value !== 'number' ? '' : r.unit === '°C' ? temp(r.value).replace('-', '−') : r.unit === '°F' ? `${Math.round(r.value)}°` : r.unit ? `${n(r.value)} ${r.unit}` : '';
  const blows = typeof m?.mps === 'number' && typeof m.deg === 'number' && m.mps >= 2, old = now === undefined ? '' : faded(e.t, now, typeof r?.t === 'number' ? r.t : undefined); return text || blows ? { text, ...(old ? { old } : {}), ...(blows ? { to: (m.deg + 180) % 360, wind: speed(m.mps).replace(METRIC ? ' km/h' : ' mph', '') } : {}) } : null;
}

type Box = [number, number, number, number];
interface Live { el: HTMLElement; arrow: HTMLElement | null; text: string; w: number; m: Mark; to?: number }
/** A pool of small labels that keep out of each other's way; the ones nearest the middle of the view win. */
export class Chips {
  el = h('div', { class: 'chipmap', 'aria-hidden': 'true' }); private cur = new Map<string, Live>(); private tick = 0; /** where they are, for the place names to keep clear of */ boxes: Box[] = [];
  update(shown: Mark[], az: number, W: number, H: number, on: boolean, keep: string | null, now?: number) {
    if (++this.tick % 6 === 0 || !on) this.place(on ? shown : [], W, H, keep, now);
    for (const c of this.cur.values()) { const m = c.m as Mark & { sx: number; sy: number }; c.el.style.transform = `translate(${(m.sx + m.size + 5).toFixed(1)}px,${m.sy.toFixed(1)}px) translateY(-50%)`; c.el.style.opacity = String(Math.min(1, m.a)); if (c.arrow && c.to !== undefined) c.arrow.style.transform = `rotate(${(c.to - az).toFixed(0)}deg)`; }
  }
  private place(shown: Mark[], W: number, H: number, keep: string | null, now?: number) {
    // (the title and the weather stand in the top left corner)
    const want = new Set<string>(), title: Box = [0, 0, 300, 118], taken: Box[] = [title]; this.boxes = [];
    const l = shown.filter((m) => m.e).map((m) => ({ m: m as Mark & { sx: number; sy: number }, c: chipOf(m.e!, now) })).filter((x): x is { m: Mark & { sx: number; sy: number }; c: Chip } => !!x.c).sort((a, b) => (b.m.id === keep ? 1 : 0) - (a.m.id === keep ? 1 : 0) || Math.hypot(a.m.sx - W / 2, a.m.sy - H / 2) - Math.hypot(b.m.sx - W / 2, b.m.sy - H / 2));
    for (const { m, c } of l) {
      if (want.size > 60) break; const key = `${c.text}|${c.wind ?? ''}|${c.old ?? ''}`, late = c.old ? `, ${c.old} ago` : ''; let o = this.cur.get(m.id); const w = o?.text === key ? o.w : (c.text.length + late.length + (c.wind ? c.wind.length + 3 : 0)) * 6.6 + 12, b: Box = [m.sx - m.size, m.sy - 10, m.sx + m.size + 5 + w, m.sy + 10]; if (taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])) continue; taken.push(b); want.add(m.id);
      if (!o || o.text !== key) { o?.el.remove(); const arrow = c.to === undefined ? null : h('i', {}, '↑'), el = h('div', { class: `chip k-${m.layer.id}${c.old ? ' old' : ''}` }, c.text, arrow, c.wind ? h('b', {}, c.wind) : null, late || null); this.el.append(el); o = { el, arrow, text: key, w: el.offsetWidth || w, m, to: c.to }; this.cur.set(m.id, o); } o.m = m; o.to = c.to;
    }
    for (const [id, o] of this.cur) if (!want.has(id)) { o.el.remove(); this.cur.delete(id); } this.boxes = taken.slice(1);
  }
}
