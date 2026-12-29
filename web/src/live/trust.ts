import { BASES, asOfWords } from '../../../shared/known.ts';
import type { Basis, Entity, SourceHealth, SourceRecord } from '../../../shared/model.ts';
import { ago } from '../ui/dom.ts';
import { LAYERS, layerOfEntity, layerOfEvent } from './layers.ts';
import type { Live } from './store.ts';

/**
 * Where a layer comes from, how it is known, what time it describes, and whether it is current, late or stopped: worked out from the
 * source records (/api/sources, read once) and the state the page already gets. Nothing here is drawn. See docs/DATA-TRUST.md.
 */
export type State = 'current' | 'late' | 'stopped' | 'unknown';
/** What tells an age. Of a live source `state`, with `read` or `asked`; of a written one `asOf`; of a simulated one nothing. */
export interface Age {
  /** only where something is live */ state?: State;
  /** when the newest reading was made (epoch ms), where that is what counts */ read?: number;
  /** when it last answered (epoch ms), where it may have nothing to say */ asked?: number;
  /** it answers, and has nothing out */ quiet?: true;
  /** the time it describes, as in the record: "2021", "1919/2026"; null where nobody says */ asOf?: string | null;
}
export interface SourceTrust extends Age { id: string; name: string; provider: string; url?: string; licence: string; credit?: string; basis?: Basis }
export interface LayerTrust extends Age {
  /** a layer's, or a part of the ground's */ id: string;
  /** every one that gives something to it here, live ones first. None: nothing in this city fills it, or its records do not say */ sources: SourceTrust[];
  /** every way it is known, surest first */ basis: Basis[];
  /** the live sources that are stopped or late, the worst first: `state`, `read` and `asked` of the layer are those of its worst */ ill: SourceTrust[];
  /** `asOf` spans several sources, and for at least one of them the time is not known */ partly?: true;
}
export type LiveState = Pick<Live, 'health' | 'entities' | 'events' | 'now'>;

let records: SourceRecord[] = [];
/** What /api/sources answered: main.ts hands it over once. Until then nothing is known of any layer. */
export const setRecords = (l: SourceRecord[]) => { records = l; };
export const sourceRecords = (): SourceRecord[] => records;

const MIN = 60e3, WORST: State[] = ['stopped', 'late', 'current', 'unknown'];
const basisFor = (r: SourceRecord, id: string) => (typeof r.basis === 'object' ? r.basis[id] : r.basis);
/** A record is a live source here if it has a feed that runs; one with a time of its own is written, whatever its status. */
const isLive = (r: SourceRecord, h?: SourceHealth) => r.asOf === undefined && (h ? h.state !== 'dormant' : r.status === 'integrated');
const isWritten = (r: SourceRecord) => r.status === 'baked' || (r.status === 'integrated' && r.asOf !== undefined);

/** When the newest reading of a source was made. Satellites are placed anew every half minute from orbits measured hours ago: it is the orbits that age. */
function readAt(id: string, h: SourceHealth, live: LiveState): number | undefined {
  let orbit: number | undefined; const old = (e: Entity) => e.props.elementsAgeH as number | undefined;
  if (id === 'celestrak') { for (const e of live.entities.values()) if (e.source === id && old(e) != null) orbit = Math.max(orbit ?? 0, e.t - old(e)! * 60 * MIN); if (orbit === undefined) for (const e of live.events.values()) if (e.source === id) orbit = Math.max(orbit ?? 0, e.t); }
  return orbit ?? h.newestObservation;
}
/** Current, late, stopped or unknown, by the limits in the record; without any, as the server sees it. */
export function ageOf(r: SourceRecord, live: LiveState): Age {
  const h = live.health.get(r.id), now = live.now(); if (!h || h.state === 'starting' && !h.lastSuccess) return { state: 'unknown' };
  const past = (t: number, min: number) => now - t > min * MIN, quiet = h.entities + h.events === 0 ? { quiet: true as const } : {}, read = r.fresh && !(r.asked && 'quiet' in quiet) ? readAt(r.id, h, live) : undefined;
  if (r.fresh && read !== undefined) return { state: past(read, r.fresh.stopped) ? 'stopped' : past(read, r.fresh.late) || h.state === 'error' ? 'late' : 'current', read };
  const asked = h.lastSuccess; if (asked === undefined) return { state: h.state === 'error' ? 'stopped' : 'unknown' };
  const state: State = r.asked ? (past(asked, r.asked) ? 'stopped' : r.fresh && past(asked, r.fresh.late) ? 'late' : 'current') : h.state === 'error' ? 'stopped' : h.state === 'stale' ? 'late' : 'current';
  return { state, asked, ...quiet };
}
const span = (l: string[]) => { const a = l.map((s) => s.split('/')[0]).sort()[0], b = l.map((s) => s.split('/').at(-1)!).sort().at(-1)!; return a === b || l.every((s) => s === l[0]) ? l[0] : `${a}/${b}`; };

/** The one question: a layer's id (or that of a part of the ground, GROUND in shared/known.ts), and all that is known of where it comes from. */
export function trustOf(id: string, live: LiveState, from: SourceRecord[] = records): LayerTrust {
  const sources: SourceTrust[] = [], known = new Set<Basis>(), add = (r: SourceRecord, bs: (Basis | undefined)[], alive: boolean) => {
    for (const b of bs) if (b) known.add(b); const age: Age = alive ? ageOf(r, live) : bs[0] === 'simulated' ? {} : { asOf: r.asOf ?? null };
    sources.push({ id: r.id, name: r.name, provider: r.provider, ...(r.docs ? { url: r.docs } : {}), licence: r.license, ...(r.credit ? { credit: r.credit } : {}), ...(bs[0] ? { basis: bs[0] } : {}), ...age });
  };
  for (const r of from) if (r.shows?.includes(id)) { const alive = isLive(r, live.health.get(r.id)); if (alive || isWritten(r)) add(r, [basisFor(r, id)], alive); }
  if (!sources.length) for (const [s, bs] of seen(id, live)) { const r = from.find((x) => x.id === s); if (r) add(r, [...bs], true); }   // a city whose records do not say what they show: whose things are in the layer now
  const alive = sources.filter((s) => s.state), written = sources.filter((s) => s.asOf !== undefined), dates = written.map((s) => s.asOf).filter((x): x is string => !!x), t: LayerTrust = { id, sources: [...alive, ...sources.filter((s) => !s.state)], basis: BASES.filter((b) => known.has(b)), ill: ['stopped', 'late'].flatMap((w) => alive.filter((s) => s.state === w)) };
  if (alive.length) {
    t.state = WORST.find((w) => alive.some((s) => s.state === w)); const its = alive.filter((s) => s.state === t.state), reads = its.flatMap((s) => s.read ?? []), asks = its.flatMap((s) => s.asked ?? []);
    if (reads.length) t.read = Math.max(...reads); if (asks.length) t.asked = Math.min(...asks); if (alive.every((s) => s.quiet)) t.quiet = true;
  }
  if (written.length) { t.asOf = dates.length ? span(dates) : null; if (dates.length && dates.length < written.length) t.partly = true; }
  return t;
}
function seen(id: string, live: LiveState) {
  const l = LAYERS.find((x) => x.id === id), out = new Map<string, Set<Basis>>(), put = (s: string, b: Basis) => out.set(s, (out.get(s) ?? new Set()).add(b));
  if (l?.kinds) for (const e of live.entities.values()) if (l.kinds.includes(e.kind) && layerOfEntity(e) === l) put(e.source, e.basis);
  if (l?.events) for (const e of live.events.values()) if (l.events.includes(e.kind) && layerOfEvent(e) === l) put(e.source, e.basis);
  return out;
}

/** An age in words, for a source or a whole layer: "read 3 min ago", "nothing reported, asked 3 min ago", "late, read 2 h ago", "stopped, last read 5 h ago", "no answer so far", "describes 2021", "date not known"; "" for what is simulated or has no source. A layer of several live sources names the one that is ill. */
export function ageWords(a: Age & Partial<Pick<LayerTrust, 'partly' | 'ill' | 'sources'>>, now: number): string {
  if (a.ill?.length && a.sources!.filter((s) => s.state).length > 1) return `${a.ill[0].name}: ${ageWords(a.ill[0], now)}${a.ill.length > 1 ? `, and ${a.ill.length - 1} more` : ''}`;
  const when = (t: number) => (now - t < 1000 ? 'just now' : `${ago(now - t)} ago`), stopped = a.state === 'stopped';
  if (a.state === 'unknown') return 'not known yet';
  if (a.state && a.read === undefined && a.asked === undefined) return 'no answer so far';
  if (a.state) { const t = a.read !== undefined ? `${stopped ? 'last ' : ''}read ${when(a.read)}` : stopped ? `last answer ${when(a.asked!)}` : `${a.quiet ? 'nothing reported, ' : ''}asked ${when(a.asked!)}`; return a.state === 'current' ? t : `${a.state}, ${t}`; }
  if (a.asOf === undefined) return ''; return a.asOf === null ? 'date not known' : `describes ${asOfWords(a.asOf)}${a.partly ? '; for a part, not known' : ''}`;
}
