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
export const SURE = 0.5, SNOW_REACH = 30000, WIND_REACH = 13000;
/**
 * Winds that oppose cancel when they are averaged: 29 km/h from the north and 29 from the south would be "calm". So a wind is worked out
 * only where the mean of the arrows is at least this much of the mean speed. Tried on three snapshots of the valley's stations (28 and 29
 * December 2026), leaving each of them out in turn, 62 cases: from 0.8 up the direction was within 45 degrees in 14 of 26, and the speed
 * short by 0.4 km/h on average; between 0.6 and 0.8 the direction was right in 3 of 14, no better than chance; below 0.6 in 4 of 21, and 4 km/h short.
 * Half right is not good enough to tell anybody where the wind comes from, so an estimate gives its speed alone.
 */
export const STEADY = 0.8;

/** m/s: below this the air is called calm */
export const CALM = 0.4;

export interface Spot { x: number; z: number; /** metres above the sea; not known until the land has come */ y?: number; /** it lies on open water; null while that is not known */ wet?: boolean | null }
export interface Station { id: string; name: string; source: string; x: number; z: number; y: number; t: number; v: number; /** where the wind comes from, degrees */ deg?: number; /** metres above the ground the wind was measured at */ h?: number; /** the index's own word for the risk */ word?: string; state?: State; /** its place is given only so finely, in metres */ rough?: number }
export interface Near { st: Station; /** metres along the ground */ far: number; /** the station is this much higher than the place; below nought it is lower */ up?: number }
export type Figure =
  | { is: 'read'; v: number; deg?: number; near: Near }
  | { is: 'worked'; v: number; near: Near; /** from how many stations */ n: number; /** and whose */ from: string[]; /** when the oldest of them was read */ since: number }
  | { is: 'far'; /** the nearest, which is too far off or at another height */ near: Near; /** there are winds enough round it, but they blow against each other */ mixed?: true }
  | { is: 'silent' }
  | { is: 'waits' /* the height of the place is not known yet, or whether it is water */ }
  | { is: 'water' /* snow on the ground, asked for a place on open water */ };
/** The stations that speak, and apart from them those that are in the feed and speak no more. */
export interface Voices extends Record<Measure, Station[]> { gone: Record<Measure, Station[]> }

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export const bare = (label: string) => label.replace(/ snow station$/, '').replace(/^Air quality, /, '');
/** a reading of an instrument by its name, or its first */
export const reading = (e: Entity, name?: string) => (e.props.readings as { name: string; value: number; unit: string; t?: number }[] | undefined)?.find((r) => !name || r.name === name);
/** when that was: its own time where it has one, else that of its instrument's newest */
export const readAt = (e: Entity, name?: string) => reading(e, name)?.t ?? e.t;
export const SNOW = 'Snow on the ground';
/** how deep the snow lies, in metres, where an instrument measures it */
export const snowOf = (e: Entity) => { const r = reading(e, SNOW); return r?.unit === 'cm' && num(r.value) ? r.value / 100 : undefined; };

/** Every station that speaks now, by what it measures. What has stopped by the limits of its source record is under `gone`: it says nothing of now. */
export function stations(live: LiveState, mets: Met[], ground: (x: number, z: number) => number, recs?: SourceRecord[]): Voices {
  const none = (): Record<Measure, Station[]> => ({ temp: [], wind: [], air: [], snow: [] }), out: Voices = { ...none(), gone: none() }, now = live.now(), rough = (e?: Entity) => (e?.props.place as { rough?: number } | undefined)?.rough;
  const add = (m: Measure, s: Station, over = false) => { const state = ofThing({ source: s.source, t: s.t, basis: 'observed' }, live, { now }, recs).trust.sources[0].state, l = over || state === 'stopped' ? out.gone : out; l[m].push({ ...s, name: bare(s.name), state }); };
  for (const m of mets) { const s = { ...m, source: m.id.split(':')[0], t: m.at ?? NaN, rough: rough(live.entities.get(m.id)) }; if (!Number.isFinite(s.t)) continue; if (num(m.c)) add('temp', { ...s, v: m.c }); if (num(m.mps)) add('wind', { ...s, v: m.mps }); }
  const met = new Set(mets.map((m) => m.id));
  for (const e of live.entities.values()) {
    if (e.kind !== 'sensor') continue; const over = !!e.expires && e.expires < now, x = toX(e.lon), z = toZ(e.lat), s = { id: e.id, name: e.label, source: e.source, x, z, y: e.alt ?? ground(x, z), t: e.t, rough: rough(e) }, d = snowOf(e), w = e.props.met as Partial<Met> | undefined;
    // its reading has run out, and `mets` has it no more
    if (over && !met.has(e.id)) { const c = w ? w.c : reading(e, 'Air')?.value; if (num(c)) add('temp', { ...s, t: readAt(e, 'Air'), v: c }, true); if (num(w?.mps)) add('wind', { ...s, v: w.mps }, true); }
    if (num(d)) add('snow', { ...s, t: readAt(e, SNOW), v: d }, over); const q = reading(e); if (q?.name === 'Air Quality Health Index' && num(q.value)) add('air', { ...s, v: q.value, word: typeof e.props.risk === 'string' ? e.props.risk : undefined }, over);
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
  const l = by[m]; if (m === 'snow' && p.wet) return { is: 'water' }; if (l.length && (p.y === undefined || (m === 'snow' && p.wet === null))) return { is: 'waits' };
  const one = speaks(m, p, l); if (one) return { is: 'read', v: one.st.v, deg: one.st.deg, near: one };
  const near = least(l.map((s) => off(p, s)), (n) => n.far); if (!near) return { is: 'silent' }; if (p.y === undefined) return { is: 'waits' };
  const from = (q: Station[]) => ({ near: least(q.map((s) => off(p, s)), (n) => n.far)!, n: q.length, from: [...new Set(q.map((s) => s.source))], since: Math.min(...q.map((s) => s.t)) });
  if (m === 'temp') { const ids = new Set(l.map((s) => s.id)), w = warmth(mets.filter((q) => ids.has(q.id)))?.(p.x, p.z, p.y); if (w && w.sure >= SURE) return { is: 'worked', v: w.c, ...from(l) }; }
  if (m === 'wind') {
    // from two at least, near enough, and neither above nor below by more than one may stand to speak; one that moves and does not tell from where counts against the others
    const round = l.map((s) => off(p, s)).filter((n) => n.far <= WIND_REACH && Math.abs(n.up!) <= LIMITS.wind.up).map((n) => ({ s: n.st, w: 1 / (n.far ** 2 + 1.2e6) /* as windAt weighs them */ })), told = round.filter(({ s }) => s.deg !== undefined || s.v <= 0.6), ids = new Set(told.map(({ s }) => s.id));
    if (told.length > 1) {
      const w = windAt(mets.filter((s) => ids.has(s.id)), p.x, p.z, p.y), sum = (q: typeof round, v: (s: Station) => number) => q.reduce((n, o) => n + o.w * v(o.s), 0), v = Math.hypot(w.u, w.v), all = sum(round, () => 1), mean = sum(round, (s) => at10m(s.v, s.h)) / all, arrow = (v * sum(told, () => 1)) / all;
      if (w.sure >= SURE) return mean < CALM || arrow >= STEADY * mean ? { is: 'worked', v, ...from(told.map(({ s }) => s)) } : { is: 'far', near, mixed: true };
    }
  }
  if (m === 'snow') {
    const hills = new Set((snow?.stations ?? []).map((s) => 'mountain-snow:' + s.id)), q = l.filter((s) => s.source !== 'mountain-snow' || hills.has(s.id)), ys = q.map((s) => s.y), c = q.length > 2 ? curve(q.map((s): [number, number] => [s.y, s.v])) : null, f = q.length ? from(q) : null;
    if (c && f && f.near.far <= SNOW_REACH && p.y >= Math.min(...ys) - LIMITS.snow.up && p.y <= Math.max(...ys) + LIMITS.snow.up) return { is: 'worked', v: Math.max(0, c(p.y)), ...f };
  }
  return { is: 'far', near };
}
