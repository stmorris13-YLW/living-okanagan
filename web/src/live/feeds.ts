import { GROUND } from '../../../shared/known.ts';
import type { SourceRecord } from '../../../shared/model.ts';
import { LAYERS, type Layer } from './layers.ts';
import { ageWords, sourceRecords, trustOf, type LiveState, type SourceTrust } from './trust.ts';

/**
 * What the line at the foot says of the feeds. It turns amber as soon as one that a switched-on layer needs has stopped, and names what
 * stopped (D5 in docs/DATA-TRUST.md). One that only a layer that is off needs is counted, and that is all. What has no switch, such as the weather, is always on.
 */
export interface Feeds { /** those that run in this city */ all: number; /** those of them that answer, with readings that have not ended */ well: number; /** those the server has no answer from; one that is only starting is not among them */ bad: number; /** what has stopped, as said in the line: "buses", "some weather alerts" */ stopped: string[]; /** the feeds themselves, for the title */ ill: SourceTrust[] }
const lower = (s: string) => (/^\p{Lu}(?:\p{Ll}|\s)/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

export function feedsNow(live: LiveState, layers: Pick<Layer, 'id' | 'name' | 'on'>[] = LAYERS, from: SourceRecord[] = sourceRecords()): Feeds {
  const run = [...live.health.values()].filter((x) => x.state !== 'dormant'), named = new Set<string>(), ill = new Map<string, SourceTrust>();
  const on = [...layers.filter((l) => l.on), ...Object.entries(GROUND).map(([id, name]) => ({ id, name }))].map((l) => { const t = trustOf(l.id, live, from), dead = t.ill.filter((s) => s.state === 'stopped'); return { l, dead, whole: dead.length === t.sources.filter((s) => s.state).length }; }).filter((x) => x.dead.length);
  // one feed may be in several layers: it is named once, by a layer that has nothing else, where there is one
  const stopped: string[] = []; for (const { l, dead, whole } of [...on.filter((x) => x.whole), ...on.filter((x) => !x.whole)]) { if (dead.every((s) => named.has(s.id))) continue; for (const s of dead) { named.add(s.id); ill.set(s.id, s); } stopped.push((whole ? '' : 'some ') + lower(l.name)); }
  return { all: run.length, well: run.filter((x) => x.state === 'ok' && !ill.has(x.id)).length, bad: run.filter((x) => x.state === 'error' || x.state === 'stale').length, stopped, ill: [...ill.values()] };
}
/** Amber: something that is on has stopped, or nothing answers at all, or more than a quarter does not. */
export const isAmber = (f: Feeds) => f.stopped.length > 0 || f.bad > f.all * 0.25;
/** "21 sources live"; "20 of 21 sources live · buses stopped"; of many the first two, and how many more. */
export function feedWords(f: Feeds): string {
  const n = f.well === f.all ? `${f.all} sources live` : `${f.well} of ${f.all} sources live`, s = f.stopped; if (!s.length) return n;
  return `${n} · ${s.length > 2 ? `${s[0]}, ${s[1]} and ${s.length - 2} more` : s.join(' and ')} stopped`;
}
/** Which feeds they are and since when, for whoever points at the line. */
export const feedTitle = (f: Feeds, now: number) => (f.ill.length ? `Data sources. ${f.ill.map((s) => `${s.name}: ${ageWords(s, now)}`).join('. ')}.` : 'Data sources');
