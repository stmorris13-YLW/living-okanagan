import { defineAdapter, plain } from '../../../../server/src/core/adapter.ts';
import type { CityEvent } from '../../../../shared/model.ts';
import { CITY } from '../../../../shared/city.ts';

/**
 * Environment Canada's weather alerts whose area touches the map: warnings, watches, advisories and statements, as issued.
 * One alert covers several forecast regions and highway passes, each published apart; they are shown as one, with its places.
 */
const B = CITY.bounds, API = `https://api.weather.gc.ca/collections/weather-alerts/items?f=json&limit=200&bbox=${B.west},${B.south},${B.east},${B.north}`;
/** the official page for a place: it shows the alerts that hold there */
const page = (at: { lat: number; lon: number }) => `https://weather.gc.ca/en/location/index.html?coords=${at.lat.toFixed(3)},${at.lon.toFixed(3)}`;
type Ring = number[][];
interface F { id?: string; geometry?: { type: string; coordinates: any } | null; properties: Record<string, any> }
const rings = (g: F['geometry']): Ring[] => (g?.type === 'Polygon' ? [g.coordinates[0]] : g?.type === 'MultiPolygon' ? g.coordinates.map((p: Ring[]) => p[0]) : []);
const inside = (lon: number, lat: number, r: Ring) => { let is = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > lat !== r[j][1] > lat && lon < ((r[j][0] - r[i][0]) * (lat - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) is = !is; return is; };
/** the middle of the part of an area that is on the map, looked for on a grid; nothing where the area only comes near */
export function onMap(g: F['geometry']): { lat: number; lon: number } | undefined {
  let n = 0, x = 0, y = 0; const N = 24, hit: [number, number][] = [], R = rings(g);
  for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) { const lon = B.west + ((i + 0.5) / N) * (B.east - B.west), lat = B.south + ((k + 0.5) / N) * (B.north - B.south); if (R.some((r) => inside(lon, lat, r))) { n++; x += lon; y += lat; hit.push([lat, lon]); } }
  if (!n) return undefined; x /= n; y /= n; const [lat, lon] = hit.sort((a, b) => Math.hypot(a[0] - y, a[1] - x) - Math.hypot(b[0] - y, b[1] - x))[0]; return { lat: +lat.toFixed(4), lon: +lon.toFixed(4) };
}
/** Urgent from the colour Environment Canada gives the risk, and from the kind of alert where it gives none */
export function severity(p: Record<string, any>): 0 | 1 | 2 | 3 {
  const c = String(p.risk_colour_en ?? '').toLowerCase(), k = String(p.alert_type ?? '').toLowerCase();
  return c === 'red' || c === 'orange' ? 3 : c === 'yellow' || k === 'warning' ? 2 : 1;
}
/** what is coming, when and where; the background, the general advice and the list marks are left to the page it links to */
const words = (s: string) => s.split(/\n\s*\n\s*(?:Additional information:|Please continue to monitor)/)[0].replace(/:\s*\n\s*- /g, ': ').replace(/\s*\n\s*- /g, '; ');
const time = (s: unknown) => { const t = Date.parse(String(s ?? '')); return Number.isFinite(t) ? t : undefined; }, up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function alerts(list: F[], now: number): CityEvent[] {
  const by = new Map<string, { f: F; at: { lat: number; lon: number }; places: string[] }>();
  for (const f of list) {
    const p = f.properties, end = time(p.event_end_datetime) ?? time(p.expiration_datetime); if (!p?.alert_name_en || /ended|cancel/i.test(String(p.status_en ?? '')) || (end && end < now)) continue;
    const at = onMap(f.geometry); if (!at) continue; const id = `${p.alert_code}|${p.alert_text_en}`, a = by.get(id), name = String(p.feature_name_en ?? '').trim();
    if (a) { if (name && !a.places.includes(name)) a.places.push(name); if (severity(p) > severity(a.f.properties)) a.f = f; } else by.set(id, { f, at, places: name ? [name] : [] });
  }
  return [...by.values()].map(({ f, at, places }) => {
    const p = f.properties, t = Math.min(time(p.publication_datetime) ?? now, now), end = time(p.event_end_datetime) ?? time(p.expiration_datetime), where = places.length > 3 ? `${places.slice(0, 3).join('; ')} and ${places.length - 3} more` : places.join('; ');
    // told apart by what it is and where it first applies, so an update to it replaces it
    return { id: `weather-alerts:${p.alert_code}:${p.feature_id ?? places[0] ?? ''}`, kind: 'weather-alert', source: 'weather-alerts', basis: 'observed', title: up(String(p.alert_name_en)) + (places.length === 1 ? `: ${places[0]}` : ''), detail: plain(words(String(p.alert_text_en ?? '')), 700), ...at, place: where || undefined, t, start: t, end, severity: severity(p), url: page(at), expires: Math.min(end ?? Infinity, now + 2 * 3600e3), props: { ...(p.risk_colour_en ? { colour: up(String(p.risk_colour_en)) } : {}), ...(p.impact_en ? { impact: up(String(p.impact_en)) } : {}), 'Issued by': 'Environment Canada' } } as CityEvent;
  });
}

export default defineAdapter({
  id: 'weather-alerts',
  intervalMs: 5 * 60e3,
  staleAfterMs: 30 * 60e3,
  async poll(ctx) {
    const d = await ctx.json<{ features?: F[] }>(API); if (!Array.isArray(d.features)) throw new Error('weather alerts: no list');
    ctx.setEvents(alerts(d.features, Date.now()));
  },
});
