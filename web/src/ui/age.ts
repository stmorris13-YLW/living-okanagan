import type { SourceHealth } from '../../../shared/model.ts';
import { ago } from './dom.ts';

/** How old a reading may be before the line at the top gives its age: the stations report each hour. */
export const OLD = 90 * 60e3;
/** How old a figure on the map or in a list of instruments may be before it fades and says its age. */
export const FADES = 2 * 3600e3;
/** After this long without a newer one, what the snow stations said is no longer told as a figure. The snow stays drawn. */
export const OLD_SNOW = 12 * 3600e3;
/** After this long without an answer, a map with no warnings on it no longer means that there are none. */
export const OLD_WARNINGS = 2 * 3600e3;

/** ", 2 h ago" in words, for a reading that is not of this hour; nothing for one that is, or whose time is not known. */
export const told = (at: number | null | undefined, now: number) => (at != null && now - at > OLD ? `${ago(now - at)} ago` : '');
/** "3 h" for a figure that has faded, nothing for one that is fresh. A figure that has a time of its own is judged by that, not by the newest thing its instrument said. */
export const faded = (t: number, now: number, own?: number) => { const at = own !== undefined && own <= now ? Math.min(own, t) : t; return now - at > FADES ? ago(now - at) : ''; };
/** What an instrument reads, and how old that is where it is older than the newest thing the instrument said: its card tells the age of that one alone. */
export const reading = (r: { value: unknown; unit?: string; t?: number }, now: number) => `${r.value}${r.unit ? ' ' + r.unit : ''}${r.t !== undefined && r.t <= now ? `, read ${ago(now - r.t)} ago` : ''}`;
/** The oldest of the readings that one line is made of. */
export const oldest = (l: (number | null | undefined)[]) => { const t = l.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)); return t.length ? Math.min(...t) : undefined; };
/** The newest time a snow station gives. */
export const newest = (l: { at?: number }[] | undefined) => { const t = (l ?? []).map((s) => s.at).filter((x): x is number => typeof x === 'number' && x > 0); return t.length ? Math.max(...t) : undefined; };
/** Whether the source of the weather warnings is out of reach, and since when if that is known. Null while it answers, before it was first asked, and where there is none. */
export function unreached(h: Pick<SourceHealth, 'state' | 'lastSuccess'> | undefined, now: number): { since?: number } | null {
  if (!h || h.state === 'dormant') return null; if (h.lastSuccess) return now - h.lastSuccess > OLD_WARNINGS ? { since: h.lastSuccess } : null; return h.state === 'error' ? {} : null;
}
