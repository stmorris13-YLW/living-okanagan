import { CERTAINTY, GROUND } from '../../../shared/known.ts';
import type { Basis, Observation, SourceRecord } from '../../../shared/model.ts';
import { ago, fWhen } from '../ui/dom.ts';
import { shortName, sourceWords } from '../ui/known-lines.ts';
import type { From } from '../ui/place.ts';
import { LAYERS } from './layers.ts';
import { ageOf, ageWords, sourceRecords, trustOf, type LayerTrust, type LiveState, type SourceTrust } from './trust.ts';

/**
 * Where one thing comes from, how it is known and how old that is: for its card. What carries its own basis and time keeps them, and its
 * source record says when that is late. What was drawn from a file is answered for by the records of its layer, as far as the card names
 * its own sources. Nothing is guessed: what no record says is "not known". See docs/DATA-TRUST.md.
 */
export interface Known {
  /** none: not known */ basis: Basis[];
  /** in words; "" where it is not known */ age: string;
  /** late or stopped */ ill?: boolean;
  /** who says so, short; "" where it is not known */ who: string;
  /** all of it, for the list that opens */ trust: LayerTrust;
  /** the sources are those of everything of its kind: which of them has this one is not noted */ all?: string;
}
const HOUR = 3600e3, bare = (basis: Basis[], sources: SourceTrust[] = []): LayerTrust => ({ id: '', sources, basis, ill: [] });

const told = (id: string, r: SourceRecord | undefined): SourceTrust => ({ id, name: r?.name ?? id, provider: r?.provider ?? id, licence: r?.license ?? 'not known', ...(r?.docs ? { url: r.docs } : {}), ...(r?.credit ? { credit: r.credit } : {}) });
/** When the map is looked at: `now` is the time it shows, and in a recording no feed is late. */
export interface When { now: number; replay?: boolean }

/** A live thing or an event. `orbitH`: how many hours old the orbit is that its place was worked out from. */
export function ofThing(o: { source: string; t: number; basis: Basis; orbitH?: number }, live: LiveState, w: When, from = sourceRecords()): Known {
  const r = from.find((x) => x.id === o.source), failed = live.health.get(o.source)?.state === 'error', read = o.t - (o.orbitH ?? 0) * HOUR, out = (s: SourceTrust, age: string): Known => ({ basis: [o.basis], age, ill: s.state === 'late' || s.state === 'stopped', who: shortName(s.provider), trust: bare([o.basis], [s]) });
  const s: SourceTrust = { ...told(o.source, r), basis: o.basis }, own = read <= w.now + 60e3 && (o.orbitH !== undefined || !['estimated', 'scheduled', 'simulated'].includes(o.basis));   // what is worked out has the time of the working out, which says nothing
  if (w.replay) return out(s, own ? `read ${fWhen(read, w.now)}` : '');
  if (own && r?.fresh) { const past = (min: number) => w.now - read > min * 60e3, q: SourceTrust = { ...s, read, state: past(r.fresh.stopped) ? 'stopped' : past(r.fresh.late) || failed ? 'late' : 'current' }; return out(q, ageWords(q, w.now) + (failed ? ', source not answering' : '')); }
  const feed = r ? ageOf(r, live) : {}, q = { ...s, ...feed }, asked = feed.read !== undefined || feed.asked !== undefined ? (feed.state === 'late' || feed.state === 'stopped' ? 'source ' : '') + ageWords(feed, w.now) : '';
  return out(q, [own ? `reported ${w.now - read < 1000 ? 'just now' : `${ago(w.now - read)} ago`}` : '', asked].filter(Boolean).join(', '));
}

/** A notice in "City activity": how sure it is, and all it rests on. */
export function ofNotice(o: Pick<Observation, 'certainty' | 't' | 'sources'>, live: LiveState, w: When, from = sourceRecords()): Known {
  const sources = o.sources.map((id): SourceTrust => { const r = from.find((x) => x.id === id); return { ...told(id, r), ...(r && !w.replay ? ageOf(r, live) : {}) }; }), basis = [CERTAINTY[o.certainty]];
  return { basis, age: w.replay ? `noticed ${fWhen(o.t, w.now)}` : `noticed ${w.now - o.t < 1000 ? 'just now' : `${ago(w.now - o.t)} ago`}`, who: sourceWords({ sources }), trust: bare(basis, sources) };
}

/** The record that stands for the pages named on each card, by layer: a page that has no record of its own is one of those. */
const PAGES: Record<string, string> = { landmarks: 'landmark-pages', golf: 'golf-course-pages' };
/** The record of whoever a card names, if it is one alone: "OpenStreetMap" is "OpenStreetMap contributors", "Overture Maps (2026-12)" the "Overture Maps Foundation". */
function named(name: string, l: SourceRecord[]): SourceRecord | undefined {
  const n = name.replace(/\s*\(.*$/, '').toLowerCase(), hits = l.filter((r) => r.provider.toLowerCase().split(/\s*[;,(]\s*/).some((p) => p === n || p.startsWith(n + ' '))); return hits.length === 1 ? hits[0] : undefined;
}
/**
 * A place, a building, a run: what the records of its layers say (ids of layers, or parts of the ground), cut down to the sources its card
 * names itself. Where it names none, all of its layer's are listed as such, and a date is told only if they agree on one.
 */
export function ofPlace(layers: string[], from: From | undefined, live: LiveState, now: number, recs = sourceRecords()): Known {
  // each record as it answers for this place, whichever of the layers it stands under
  const l = layers.flatMap((id) => recs.filter((r) => r.shows?.includes(id)).map((r): SourceRecord => ({ ...r, shows: ['*'], basis: typeof r.basis === 'object' ? r.basis[id] : r.basis }))).filter((r, i, a) => a.findIndex((q) => q.id === r.id) === i);
  const page = l.find((r) => layers.some((id) => PAGES[id] === r.id)), mine = (from ?? []).flatMap(([n, u]) => named(n, l) ?? (page ? { ...page, id: 'page:' + n, name: n, provider: n, docs: u ?? null } : []));
  if (mine.length) { const t = trustOf('*', live, mine.filter((r, i) => mine.findIndex((q) => q.id === r.id) === i)); return { basis: t.basis, age: ageWords(t, now), ill: !!t.ill.length, who: sourceWords(t), trust: t }; }
  const t = trustOf('*', live, l), dates = new Set(t.sources.map((s) => s.asOf)), n = t.sources.length;
  return { basis: t.basis, age: n && dates.size === 1 ? ageWords(t, now) : '', who: n > 1 ? `one or more of ${n} sources` : sourceWords(t), trust: t, ...(n > 1 ? { all: LAYERS.find((x) => x.id === layers[0])?.name ?? GROUND[layers[0] as keyof typeof GROUND] ?? '' } : {}) };
}
/** What somebody tells, such as a stop of a tour: only who tells it is known. */
export const ofTelling = (who = ''): Known => ({ basis: [], age: '', who, trust: bare([]) });
