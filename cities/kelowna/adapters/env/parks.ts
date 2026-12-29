import { defineAdapter, plain } from '../../../../server/src/core/adapter.ts';
import { toLat, toLon } from '../../../../shared/geo.ts';
import { LOCALE } from '../../../../shared/units.ts';
import type { CityEvent } from '../../../../shared/model.ts';
import PARKS from '../../places/provincial.json' with { type: 'json' };

/**
 * What BC Parks says today of the provincial parks that have a card: a closed trail, water to boil, trees that may fall. One mark for each
 * park, with its notices. Standing rules (dogs, parking) are left to the page of the park, and so is everything about campfires: whether
 * fires are allowed is never said by the map.
 */
const API = 'https://bcparks.api.gov.bc.ca/api/public-advisories?', DAY = 86400e3;
const RULES = new Set(['Pets', 'Parking', 'Thieves', 'Regulations', 'Camping', 'Reservations', 'Day-use passes', 'Campground capacity', 'Hours of operation', 'Event', 'Noise', 'Volunteer', 'Feedback', 'Cultural', 'Park name', 'Park policy', 'Park management', 'Public consultation', 'Boundary adjustment', 'Campfires', 'Wildfire risk']);
const FIRES = /camp ?fires?\b|\bfires? (ban|prohibition|restriction)|\bopen (fire|burning)/i;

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
const weight = (n: Notice): 0 | 1 | 2 => { const s = n.accessStatus?.accessStatus ?? '', k = n.eventType?.eventType ?? ''; return /full closure|evacuation order|whole park/i.test(s) ? 2 : n.isSafetyRelated || (s && s !== 'Open') || /closure|boil|hazard|drinking/i.test(k) ? 1 : 0; };

export function notices(list: Notice[], parks: Park[], now: number): CityEvent[] {
  return parks.flatMap((p): CityEvent[] => {
    const l = list.filter((n) => n.title && n.protectedAreas?.some((a) => a.url === p.link[1]) && (n.advisoryStatus?.code ?? 'PUB') === 'PUB' && !RULES.has(n.eventType?.eventType ?? '') && !FIRES.test(n.title)
      && (time(n.endDate) ?? Infinity) > now && (time(n.expiryDate) ?? Infinity) > now && (time(n.effectiveDate) ?? 0) <= now)
      .map((n) => ({ n, w: weight(n), t: Math.min(time(n.updatedDate) ?? time(n.advisoryDate) ?? now, now) })).sort((a, b) => b.w - a.w || b.t - a.t);
    if (!l.length) return [];
    const rows: Record<string, string> = {}, shown = l.slice(0, 5); for (const { n, t } of shown) { const d = day(t), s = plain(n.title, 140); rows[d] = rows[d] ? `${rows[d]}; ${s}` : s; }
    const text = FIRES.test(l[0].n.description ?? '') ? '' : plain(l[0].n.description ?? '', 260), over = l.length - shown.length;
    return [{
      id: `bc-parks-notices:${p.link[1].replace(/\/$/, '').split('/').pop()}`, kind: 'park-notice', source: 'bc-parks-notices', basis: 'observed', title: l.length === 1 ? `${p.name}: ${plain(l[0].n.title, 90)}` : `${p.name}: ${l.length} notices`,
      detail: [text, over ? `${over} more on the page of the park.` : ''].filter(Boolean).join(' ') || undefined, lat: +toLat(-p.at[1]).toFixed(5), lon: +toLon(p.at[0]).toFixed(5), t: Math.max(...l.map((x) => x.t)), severity: l[0].w, expires: now + DAY / 4, url: p.link[1], props: rows,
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
