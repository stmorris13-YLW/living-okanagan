import { asOfWords, CERTAINTY, GROUND } from '../../../shared/known.ts';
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
  const r = from.find((x) => x.id === o.source), failed = live.health.get(o.source)?.state === 'error', read = o.t - (o.orbitH ?? 0) * HOUR, basis = o.basis === 'scheduled' && r?.basis === 'estimated' ? r.basis : o.basis /* moonrise is worked out, not in a timetable */, out = (s: SourceTrust, age: string): Known => ({ basis: [basis], age, ill: s.state === 'late' || s.state === 'stopped', who: shortName(s.provider), trust: bare([basis], [s]) });
  const s: SourceTrust = { ...told(o.source, r), basis }, ahead = read > w.now + 60e3, own = (o.orbitH !== undefined || !['estimated', 'scheduled', 'simulated'].includes(basis));   // what is worked out has the time of the working out, which says nothing
  // out of a recording: it has the time it was read then, whatever its feed does now; and what is only known as it is now is no reading of the time shown
  if (w.replay || o.basis === 'historical') return out(s, own ? `${r && !r.fresh ? 'reported' : 'read'} ${fWhen(read, w.now)}${ahead ? ', after the time shown' : ''}` : '');
  if (own && !ahead && r?.fresh) { const past = (min: number) => w.now - read > min * 60e3, q: SourceTrust = { ...s, read, state: past(r.fresh.stopped) ? 'stopped' : past(r.fresh.late) || failed ? 'late' : 'current' }; return out(q, ageWords(q, w.now) + (failed ? ', source not answering' : '')); }
  const feed = r ? ageOf(r, live) : {}, q = { ...s, ...feed }, asked = feed.read !== undefined || feed.asked !== undefined ? (feed.state === 'late' || feed.state === 'stopped' ? 'source ' : '') + ageWords(feed, w.now) : '';
  return out(q, [own && !ahead ? `reported ${w.now - read < 1000 ? 'just now' : `${ago(w.now - read)} ago`}` : '', asked].filter(Boolean).join(', '));
}

/** A notice in "City activity": how sure it is, and all it rests on. */
export function ofNotice(o: Pick<Observation, 'certainty' | 't' | 'sources'>, live: LiveState, w: When, from = sourceRecords()): Known {
  const sources = o.sources.map((id): SourceTrust => { const r = from.find((x) => x.id === id); return { ...told(id, r), ...(r && !w.replay ? ageOf(r, live) : {}) }; }), basis = [CERTAINTY[o.certainty]];
  return { basis, age: w.replay ? `noticed ${fWhen(o.t, w.now)}` : `noticed ${w.now - o.t < 1000 ? 'just now' : `${ago(w.now - o.t)} ago`}`, who: sourceWords({ sources }), trust: bare(basis, sources) };
}

/** The record that stands for the pages named on each card, by layer: a page that has no record of its own is one of those. */
const PAGES: Record<string, string> = { landmarks: 'landmark-pages', golf: 'golf-course-pages' };
/** The record that has the address a card gives, or else that of whoever the card names, if it is one alone, with the name and address the card gives where the record is of several and names another first: "OpenStreetMap" is "OpenStreetMap contributors", "Overture Maps (2026-12)" the "Overture Maps Foundation". */
function named(name: string, url: string | undefined, l: SourceRecord[]): SourceRecord | undefined {
  const n = name.replace(/\s*\(.*$/, '').toLowerCase(), at = (r: SourceRecord) => r.provider.toLowerCase().split(/\s*[;,(]\s*/).findIndex((p) => p === n || p.startsWith(n + ' ')), hits = l.filter((r) => at(r) >= 0), there = l.filter((r) => url && r.docs === url); if (there.length === 1) return there[0];
  const r = hits.length === 1 ? hits[0] : undefined; return r && at(r) > 0 ? { ...r, id: `${r.id}:${n}`, name, provider: name, docs: url ?? r.docs } : r;
}
/**
 * A place, a building, a run: what the records of its layers say (ids of layers, or parts of the ground), cut down to the sources its card
 * names itself. Where it names none, all of its layer's are listed as such, and a date is told only if they agree on one; but a landmark or a
 * golf course is to name its own page, and where it does not, the source is not known.
 */
export function ofPlace(layers: string[], from: From | undefined, live: LiveState, now: number, recs = sourceRecords()): Known {
  // each record as it answers for this place, whichever of the layers it stands under
  const l = layers.flatMap((id) => recs.filter((r) => r.shows?.includes(id)).map((r): SourceRecord => ({ ...r, shows: ['*'], basis: typeof r.basis === 'object' ? r.basis[id] : r.basis }))).filter((r, i, a) => a.findIndex((q) => q.id === r.id) === i);
  const page = l.find((r) => layers.some((id) => PAGES[id] === r.id)), mine = (from ?? []).flatMap(([n, u]) => named(n, u, l) ?? (page ? { ...page, id: 'page:' + n, name: n, provider: n, docs: u ?? null } : []));
  // a page read for one place alone, on a day the card tells, has no record of its own
  if (!page) for (const [n, u] of from ?? []) { const day = /^(.*) \(read (\d{4}-\d\d-\d\d)\)$/.exec(n); if (day && !named(n, u, l)) mine.push({ id: 'page:' + n, name: day[1], provider: day[1].split(/, (?:on|its) /)[0], docs: u ?? null, license: 'not known', status: 'baked', shows: ['*'], basis: 'recorded', asOf: day[2] } as SourceRecord); }
  if (mine.length) { const t = trustOf('*', live, mine.filter((r, i) => mine.findIndex((q) => q.id === r.id) === i)); return { basis: t.basis, age: ageWords(t, now), ill: !!t.ill.length, who: sourceWords(t), trust: t }; }
  // where each card is to name its own page, one that names none does not have the sources of the others: it is not known
  if (page && !from?.length && layers.every((id) => PAGES[id])) { const { basis } = trustOf('*', live, [page]); return { basis, age: '', who: '', trust: bare(basis) }; }
  const t = trustOf('*', live, l), dates = new Set(t.sources.map((s) => s.asOf)), n = t.sources.length;
  return { basis: t.basis, age: n && dates.size === 1 ? ageWords(t, now) : '', who: n > 1 ? `one or more of ${n} sources` : sourceWords(t), trust: t, ...(n > 1 ? { all: LAYERS.find((x) => x.id === layers[0])?.name ?? GROUND[layers[0] as keyof typeof GROUND] ?? '' } : {}) };
}
/** What somebody tells, such as a stop of a tour: only who tells it is known, unless it names the pages its facts are from and the day they were read. */
export function ofTelling(who = '', pages?: { from: [name: string, url: string][]; read: string }, live?: LiveState): Known {
  if (!pages?.from.length || !live) return { basis: [], age: '', who, trust: bare([]) };
  const t = trustOf('*', live, pages.from.map(([n, u]) => ({ id: 'page:' + u, name: n, provider: n.split(': ')[0], docs: u, license: 'none stated: facts only, told in our own words', status: 'baked', shows: ['*'], basis: 'recorded', asOf: pages.read }) as unknown as SourceRecord)); return { basis: t.basis, age: `read ${asOfWords(pages.read)}`, who: sourceWords(t), trust: t };
}
