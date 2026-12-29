import { defineAdapter, plain } from '../../../../server/src/core/adapter.ts';
import { inBounds, type CityEvent } from '../../../../shared/model.ts';
import { CITY } from '../../../../shared/city.ts';

/**
 * Provincial highways from DriveBC's Open511 feed: incidents, closures, road work and winter road conditions on Highways 97,
 * 97C and 33, each drawn along the stretch of road it covers. City streets are not in it.
 */
const B = CITY.bounds, URL_ = `https://api.open511.gov.bc.ca/events?format=json&status=ACTIVE&limit=300&bbox=${B.west},${B.south},${B.east},${B.north}`;
const AHEAD = 12 * 3600e3;

type Pt = [number, number];
/** every point of a GeoJSON geometry as [lat, lon], and the longest line of it that lies on the map */
export function onMap(g: any): { at?: Pt; path?: Pt[] } {
  const flip = (c: number[]): Pt => [c[1], c[0]], inside = (p: Pt) => inBounds(p[0], p[1]);
  if (g?.type === 'Point') { const p = flip(g.coordinates); return inside(p) ? { at: p } : {}; }
  const lines: number[][][] = g?.type === 'LineString' ? [g.coordinates] : g?.type === 'MultiLineString' ? g.coordinates : [];
  let best: Pt[] = [];
  for (const l of lines) { let run: Pt[] = []; for (const p of [...l.map(flip), [NaN, NaN] as Pt]) { if (inside(p)) run.push(p); else { if (run.length > best.length) best = run; run = []; } } }
  if (!best.length) return {};
  const n = 40, thin = best.length <= n ? best : Array.from({ length: n }, (_, i) => best[Math.round((i * (best.length - 1)) / (n - 1))]);
  return { at: best[best.length >> 1], path: thin.length > 1 ? thin : undefined };
}

/** The feed's own housekeeping sentences, left out of the card: it shows the age of a report itself. */
const tidy = (s: string) => plain(s.replace(/\s*(Last|Next) update:.*?[ap]m [A-Z]{2,4}\./g, ''), 240);

export function driveEvents(list: any[], now: number): CityEvent[] {
  const out: CityEvent[] = [];
  for (const e of list) {
    if (e.status !== 'ACTIVE') continue;
    const { at, path } = onMap(e.geography); if (!at) continue;
    // "2026-12-23T11:52/" in UTC; the end is missing while it is open
    const [a, b] = String(e.schedule?.intervals?.[0] ?? '/').split('/'), time = (s?: string) => (s ? Date.parse(s + (/[Z+]/.test(s) ? '' : 'Z')) : NaN), start = time(a), end = time(b);
    if (start > now + AHEAD || end < now) continue;
    const road = [...new Set((e.roads ?? []).map((r: any) => r.name).filter((n: string) => n && n !== 'Other Roads'))].join(', ') || 'Road', closed = (e.roads ?? []).some((r: any) => r.state === 'CLOSED');
    const text = tidy(String(e.description ?? '')), state = /^(.*?) between /.exec(text)?.[1], major = e.severity === 'MAJOR';
    const kind = closed ? 'road-closure' : e.event_type === 'CONSTRUCTION' ? 'construction' : 'traffic';
    const what = closed ? 'closed' : e.event_type === 'ROAD_CONDITION' && state ? state.toLowerCase() : e.event_type === 'CONSTRUCTION' ? 'road work' : e.event_type === 'INCIDENT' ? 'incident' : 'notice';
    out.push({
      id: 'drivebc:' + String(e.id).split('/').pop(), kind, source: 'drivebc', basis: 'observed', title: closed ? `${road} closed` : `${road}: ${what}`, detail: text, lat: at[0], lon: at[1],
      t: Date.parse(e.updated) || now, start: Number.isFinite(start) ? start : undefined, end: Number.isFinite(end) ? end : undefined, severity: closed ? 2 : major ? 1 : 0, expires: now + 30 * 60e3, url: 'https://www.drivebc.ca/',
      props: { path, direction: e.roads?.[0]?.direction && e.roads[0].direction !== 'NONE' ? String(e.roads[0].direction).toLowerCase() : undefined, impact: major ? 'Major' : undefined },
    } as CityEvent);
  }
  return out;
}

export default defineAdapter({
  id: 'drivebc',
  intervalMs: 3 * 60e3,
  staleAfterMs: 20 * 60e3,
  async poll(ctx) { const d = await ctx.json<{ events?: any[] }>(URL_); if (!Array.isArray(d.events)) throw new Error('DriveBC: no list of events'); ctx.setEvents(driveEvents(d.events, Date.now())); },
});
