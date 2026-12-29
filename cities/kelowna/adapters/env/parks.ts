import { defineAdapter, plain } from '../../../../server/src/core/adapter.ts';
import { toLat, toLon } from '../../../../shared/geo.ts';
import { LOCALE } from '../../../../shared/units.ts';
import type { CityEvent } from '../../../../shared/model.ts';
import PARKS from '../../places/provincial.json' with { type: 'json' };

/**
 * What BC Parks says today of the provincial parks that have a card: a closed trail, water to boil, trees that may fall. One mark for each
 * park, with its notices. Standing rules (dogs, parking) are left to the page of the park, and so are closed parking areas: the one notice
 * of that kind, read on 29 December 2026, is of a single day a year before and was never ended. Everything about campfires is left to it
 * too: whether fires are allowed is never said by the map.
 */
const API = 'https://bcparks.api.gov.bc.ca/api/public-advisories?', DAY = 86400e3;
const RULES = new Set(['Pets', 'Parking', 'Thieves', 'Regulations', 'Camping', 'Reservations', 'Day-use passes', 'Campground capacity', 'Hours of operation', 'Event', 'Noise', 'Volunteer', 'Feedback', 'Cultural', 'Park name', 'Park policy', 'Park management', 'Public consultation', 'Boundary adjustment', 'Campfires', 'Wildfire risk']);
const SHUT = /\b(closed|closures?|unavailable)\b/i;
/** word of whether fires are allowed, in either order; a trail closed after a fire is no such word */
const FIRE = '(?<!(?:after|due to|because of|damaged? by|caused by) (?:an? |the )?)\\bfires?\\b', RULE = '\\b(?:bans?|banned|prohibit\\w*|restrict\\w*|permit\\w*|allow\\w*|forbidden|rings?|pits?|categor\\w*|no)\\b';
const FIRES = new RegExp(`camp[ -]?fires?\\b|\\bopen (?:fires?|burning|flames?)|\\bflames?\\b|${FIRE}[^.]{0,60}${RULE}|${RULE}[^.]{0,60}${FIRE}`, 'i');
const fires = (s?: string | null) => FIRES.test(plain(s ?? '', 1e5));

/** a notice, as the service sends it: only what is asked for */
export interface Notice { id: number; title: string; description?: string | null; advisoryDate?: string | null; effectiveDate?: string | null; endDate?: string | null; expiryDate?: string | null; updatedDate?: string | null; isSafetyRelated?: boolean; protectedAreas?: { url?: string }[]; accessStatus?: { accessStatus?: string } | null; eventType?: { eventType?: string } | null; advisoryStatus?: { code?: string } | null }
interface Park { name: string; at: number[]; link: string[] }

export function address(parks: Park[]): string {
  const q = new URLSearchParams({ 'pagination[pageSize]': '100', 'populate[protectedAreas][fields][0]': 'url', 'populate[accessStatus][fields][0]': 'accessStatus', 'populate[eventType][fields][0]': 'eventType', 'populate[advisoryStatus][fields][0]': 'code' });
  ['title', 'description', 'advisoryDate', 'effectiveDate', 'endDate', 'expiryDate', 'updatedDate', 'isSafetyRelated'].forEach((f, i) => q.set(`fields[${i}]`, f));
  parks.forEach((p, i) => q.set(`filters[protectedAreas][url][$in][${i}]`, p.link[1])); return API + q;
}
const time = (s?: string | null) => { const t = Date.parse(s ?? ''); return Number.isFinite(t) ? t : undefined; };
const day = (t: number) => new Date(t).toLocaleDateString(LOCALE, { timeZone: 'America/Vancouver', day: 'numeric', month: 'long', year: 'numeric' });
/** 2: the whole park is closed; 1: part of it, or something that can hurt; 0: good to know */
const weight = (n: Notice): 0 | 1 | 2 => { const s = n.accessStatus?.accessStatus ?? '', k = n.eventType?.eventType ?? ''; return /full closure|evacuation order|whole park/i.test(s) ? 2 : n.isSafetyRelated || (s && s !== 'Open') || (/closure|boil|hazard|drinking/i.test(k) || SHUT.test(n.title)) && !/\b(outhouses?|toilets?|washrooms?)\b/i.test(n.title) ? 1 : 0; };

/** an entry that is not of the form of a notice is passed over: it must not cost the others */
const sound = (n: Notice | null | undefined): n is Notice => !!n && typeof n === 'object' && typeof n.title === 'string' && !!n.title.trim() && Array.isArray(n.protectedAreas) && (n.description == null || typeof n.description === 'string');

export function notices(all: Notice[], parks: Park[], now: number): CityEvent[] {
  const list = all.filter(sound);
  return parks.flatMap((p): CityEvent[] => {
    const l = list.filter((n) => n.protectedAreas?.some((a) => a?.url === p.link[1]) && (n.advisoryStatus?.code ?? 'PUB') === 'PUB' && !RULES.has(n.eventType?.eventType ?? '') && !fires(n.title)
      && (time(n.endDate) ?? Infinity) > now && (time(n.expiryDate) ?? Infinity) > now && (time(n.effectiveDate) ?? 0) <= now)
      .map((n) => ({ n, w: weight(n), t: Math.min(time(n.updatedDate) ?? time(n.advisoryDate) ?? now, now) })).sort((a, b) => b.w - a.w || b.t - a.t);
    if (!l.length) return [];
    const rows: Record<string, string> = {}, shown = l.slice(0, 5); for (const { n, t } of shown) { const d = day(t), s = plain(n.title, 140); rows[d] = rows[d] ? `${rows[d]}; ${s}` : s; }
    const said = fires(l[0].n.description) ? '' : plain(l[0].n.description ?? '', 260), text = said && l.length > 1 ? `${plain(l[0].n.title, 90)}: ${said}` : said, over = l.length - shown.length;
    return [{
      id: `bc-parks-notices:${p.link[1].replace(/\/$/, '').split('/').pop()}`, kind: 'park-notice', source: 'bc-parks-notices', basis: 'observed', title: l.length === 1 ? `${p.name}: ${plain(l[0].n.title, 90)}` : `${p.name}: ${l.length} notices`,
      detail: [text, over ? `${over} more on the page of the park.` : ''].filter(Boolean).join(' ') || undefined, lat: +toLat(-p.at[1]).toFixed(5), lon: +toLon(p.at[0]).toFixed(5), t: Math.max(...l.map((x) => x.t)), severity: l[0].w, expires: Math.min(now + DAY / 4, ...l.flatMap(({ n }) => [time(n.endDate) ?? Infinity, time(n.expiryDate) ?? Infinity])), url: p.link[1], props: rows,
    }];
  });
}

export default defineAdapter({
  id: 'bc-parks-notices',
  intervalMs: 30 * 60e3,
  staleAfterMs: 2 * 3600e3,
  async poll(ctx) {
    const d = await ctx.json<{ data?: Notice[]; meta?: { pagination?: { pageCount?: number } } }>(address(PARKS.landmarks)); if (!Array.isArray(d.data)) throw new Error('BC Parks: no list of notices');
    if ((d.meta?.pagination?.pageCount ?? 1) > 1) throw new Error('BC Parks: more notices than were asked for'); ctx.setEvents(notices(d.data, PARKS.landmarks, Date.now()));
  },
});
