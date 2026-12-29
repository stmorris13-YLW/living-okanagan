import { toX, toZ } from '../../../shared/geo.ts';
import type { Entity, SourceRecord } from '../../../shared/model.ts';
import { at10m, warmth, windAt, type Met } from './field.ts';
import { curve, type SnowEnv } from './snow.ts';
import { ofThing } from './thing-trust.ts';
import type { LiveState, State } from './trust.ts';

/**
 * What the instruments say of a place that somebody chose: which station speaks for it, or that none does. The page draws it
 * (web/src/ui/conditions.ts); nothing here does. No figure is made up: one is read at a station near enough, or worked out between
 * stations and called estimated, or left out with the nearest station named.
 */
export type Measure = 'temp' | 'wind' | 'air' | 'snow';
export interface Limit { /** metres along the ground */ far: number; /** metres higher or lower */ up: number; /** for the visitor, and for whoever wants to change it */ why: string }
/** How far a station may stand from a place and still speak for it. The only place where these are written down. */
export const LIMITS: Record<Measure, Limit> = {
  temp: { far: 9000, up: 250, why: 'Air cools with height, by a degree or two over that much, and cold air pools on the valley floor. The line at the top of the page keeps to the same limits.' },
  wind: { far: 5000, up: 120, why: 'Wind changes most from place to place: a hill or the edge of a lake is enough.' },
  air: { far: 20000, up: 300, why: 'The index is worked out for a town and what lies round it. Smoke often stays below a hilltop, and the next town has its own.' },
  snow: { far: 10000, up: 150, why: 'Snow changes above all with height: the valley can be bare below a metre of it.' },
};
/** An estimate is told only where it can be trusted by at least half: `sure` in live/field.ts. For snow: this near to a station, and no higher or lower than the stations by more than its limit. */
export const SURE = 0.5, SNOW_REACH = 30000;

export interface Spot { x: number; z: number; /** metres above the sea; not known until the land has come */ y?: number }
export interface Station { id: string; name: string; source: string; x: number; z: number; y: number; t: number; v: number; /** where the wind comes from, degrees */ deg?: number; /** metres above the ground the wind was measured at */ h?: number; /** the index's own word for the risk */ word?: string; state?: State }
export interface Near { st: Station; /** metres along the ground */ far: number; /** the station is this much higher than the place; below nought it is lower */ up?: number }
export type Figure =
  | { is: 'read'; v: number; deg?: number; near: Near }
  | { is: 'worked'; v: number; deg?: number; near: Near; /** from how many stations */ n: number; /** and whose */ from: string[]; /** when the oldest of them was read */ since: number }
  | { is: 'far'; /** the nearest, which is too far off or at another height */ near: Near }
  | { is: 'silent' };

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export const bare = (label: string) => label.replace(/ snow station$/, '').replace(/^Air quality, /, '');
/** a reading of an instrument by its name, or its first */
export const reading = (e: Entity, name?: string) => (e.props.readings as { name: string; value: number; unit: string }[] | undefined)?.find((r) => !name || r.name === name);
/** how deep the snow lies, in metres, where an instrument measures it */
export const snowOf = (e: Entity) => { const r = reading(e, 'Snow on the ground'); return r?.unit === 'cm' && num(r.value) ? r.value / 100 : undefined; };

/** Every station that speaks now, by what it measures. What has stopped by the limits of its source record is left out: it says nothing of now. */
export function stations(live: LiveState, mets: Met[], ground: (x: number, z: number) => number, recs?: SourceRecord[]): Record<Measure, Station[]> {
  const out: Record<Measure, Station[]> = { temp: [], wind: [], air: [], snow: [] }, now = live.now();
  const add = (m: Measure, s: Station) => { const state = ofThing({ source: s.source, t: s.t, basis: 'observed' }, live, { now }, recs).trust.sources[0].state; if (state !== 'stopped') out[m].push({ ...s, name: bare(s.name), state }); };
  for (const m of mets) { const s = { ...m, source: m.id.split(':')[0], t: m.at ?? NaN }; if (!Number.isFinite(s.t)) continue; if (num(m.c)) add('temp', { ...s, v: m.c }); if (num(m.mps)) add('wind', { ...s, v: m.mps }); }
  for (const e of live.entities.values()) {
    if (e.kind !== 'sensor' || (e.expires && e.expires < now)) continue; const x = toX(e.lon), z = toZ(e.lat), s = { id: e.id, name: e.label, source: e.source, x, z, y: e.alt ?? ground(x, z), t: e.t }, d = snowOf(e);
    if (num(d)) add('snow', { ...s, v: d }); const q = reading(e); if (q?.name === 'Air Quality Health Index' && num(q.value)) add('air', { ...s, v: q.value, word: typeof e.props.risk === 'string' ? e.props.risk : undefined });
  }
  return out;
}

const off = (p: Spot, st: Station): Near => ({ st, far: Math.hypot(st.x - p.x, st.z - p.z), up: p.y === undefined ? undefined : st.y - p.y });
const least = (l: Near[], by: (n: Near) => number) => l.reduce<Near | undefined>((a, b) => (!a || by(b) < by(a) ? b : a), undefined);
/** The one that speaks for a place: inside the limits, the nearest, with height counted as distance by the same limits (for temperature 100 m of height weigh as 3.6 km). While the height of the place is not known nobody does. Wind measured at the usual 10 m goes before wind measured lower, where it is slowed. */
export function speaks(m: Measure, p: Spot, l: Station[]): Near | undefined {
  const { far, up } = LIMITS[m], all = l.map((s) => off(p, s)).filter((n) => n.up !== undefined && n.far <= far && Math.abs(n.up) <= up), ten = m === 'wind' ? all.filter((n) => at10m(1, n.st.h) === 1) : [];
  return least(ten.length ? ten : all, (n) => Math.hypot(n.far / far, n.up! / up));
}

/** What is known of one measure at a place. `snow` is the env record with the stations that stand for the hills: one in a cold hollow is not among them. */
export function figure(m: Measure, p: Spot, by: Record<Measure, Station[]>, mets: Met[], snow?: SnowEnv | null): Figure {
  const l = by[m], one = speaks(m, p, l); if (one) return { is: 'read', v: one.st.v, deg: one.st.deg, near: one };
  const near = least(l.map((s) => off(p, s)), (n) => n.far); if (!near) return { is: 'silent' }; if (p.y === undefined) return { is: 'far', near };
  const from = (q: Station[]) => ({ near: least(q.map((s) => off(p, s)), (n) => n.far)!, n: q.length, from: [...new Set(q.map((s) => s.source))], since: Math.min(...q.map((s) => s.t)) });
  if (m === 'temp') { const ids = new Set(l.map((s) => s.id)), w = warmth(mets.filter((q) => ids.has(q.id)))?.(p.x, p.z, p.y); if (w && w.sure >= SURE) return { is: 'worked', v: w.c, ...from(l) }; }
  if (m === 'wind') { const q = l.filter((s) => s.deg !== undefined || s.v <= 0.6), ids = new Set(q.map((s) => s.id)), w = windAt(mets.filter((s) => ids.has(s.id)), p.x, p.z, p.y); if (q.length && w.sure >= SURE) return { is: 'worked', v: Math.hypot(w.u, w.v), deg: ((Math.atan2(-w.u, w.v) * 180) / Math.PI + 360) % 360, ...from(q) }; }
  if (m === 'snow') {
    const hills = new Set((snow?.stations ?? []).map((s) => 'mountain-snow:' + s.id)), q = l.filter((s) => s.source !== 'mountain-snow' || hills.has(s.id)), ys = q.map((s) => s.y), c = q.length > 2 ? curve(q.map((s): [number, number] => [s.y, s.v])) : null, f = q.length ? from(q) : null;
    if (c && f && f.near.far <= SNOW_REACH && p.y >= Math.min(...ys) - LIMITS.snow.up && p.y <= Math.max(...ys) + LIMITS.snow.up) return { is: 'worked', v: Math.max(0, c(p.y)), ...f };
  }
  return { is: 'far', near };
}
