import { defineAdapter, HttpError, scrubKeys, type AdapterContext } from '../../../../server/src/core/adapter.ts';
import type { CityEvent } from '../../../../shared/model.ts';
import { CITY } from '../../../../shared/city.ts';

/**
 * Wildfires from the BC Wildfire Service, with their mapped perimeters: every fire not yet out on the map or within about 40 km of it. Nothing
 * shows outside fire season. This is a picture of what is published and hours can pass between updates: never a source for
 * evacuation alerts or orders.
 */
const WFS = 'https://openmaps.gov.bc.ca/geo/pub/ows', B = CITY.bounds, AROUND = [B.west - 0.55, B.south - 0.36, B.east + 0.55, B.north + 0.36];
const query = (layer: string) => WFS + '?' + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', outputFormat: 'application/json', srsName: 'EPSG:4326',
  typeNames: `pub:WHSE_LAND_AND_NATURAL_RESOURCE.${layer}`, cql_filter: `FIRE_STATUS<>'Out' AND BBOX(SHAPE,${AROUND.join(',')},'EPSG:4326')` });

/** the outer ring of the largest piece of a perimeter, at most 60 points, as [lat, lon] */
export function outline(g: any): [number, number][] | undefined {
  const rings: number[][][] = g?.type === 'Polygon' ? [g.coordinates[0]] : g?.type === 'MultiPolygon' ? g.coordinates.map((p: number[][][]) => p[0]) : [];
  const area = (r: number[][]) => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(a); };
  const r = rings.sort((a, b) => area(b) - area(a))[0]; if (!r || r.length < 4) return undefined;
  const n = Math.min(60, r.length); return Array.from({ length: n }, (_, i) => r[Math.round((i * (r.length - 1)) / (n - 1))]).map(([lon, lat]) => [+lat.toFixed(5), +lon.toFixed(5)]);
}

const SEVERITY: Record<string, number> = { 'Out of Control': 3, 'Being Held': 2, 'Under Control': 1 };
export function fireEvents(points: any[], polys: any[], now: number): CityEvent[] {
  const shape = new Map(polys.map((f) => [f.properties.FIRE_NUMBER, f]));
  return points.filter((f) => f.properties.FIRE_STATUS !== 'Out').map((f) => {
    const p = f.properties, o = shape.get(p.FIRE_NUMBER), day = (s?: string) => (s ? Date.parse(s.replace('Z', 'T12:00:00Z')) : NaN), start = day(p.IGNITION_DATE), mapped = day(o?.properties.TRACK_DATE);
    const named = p.INCIDENT_NAME && p.INCIDENT_NAME !== p.FIRE_NUMBER, ha = p.CURRENT_SIZE == null || !Number.isFinite(+p.CURRENT_SIZE) ? undefined : +p.CURRENT_SIZE;
    return {
      id: 'wildfires-bc:' + p.FIRE_NUMBER, kind: 'emergency-alert', source: 'wildfires-bc', basis: 'observed', title: `${named ? p.INCIDENT_NAME : p.FIRE_NUMBER} wildfire: ${String(p.FIRE_STATUS).toLowerCase()}`,
      detail: `${ha === undefined ? 'Size not given' : `${ha >= 1 ? Math.round(ha).toLocaleString('en-CA') : ha} hectares`}${p.GEOGRAPHIC_DESCRIPTION ? `, ${String(p.GEOGRAPHIC_DESCRIPTION).trim()}` : ''}. For evacuation alerts and orders, see EmergencyInfoBC and your regional district.`,
      lat: +p.LATITUDE, lon: +p.LONGITUDE, t: Number.isFinite(mapped) ? Math.min(mapped, now) : Number.isFinite(start) ? Math.min(start, now) : now, start: Number.isFinite(start) ? start : undefined,
      severity: SEVERITY[p.FIRE_STATUS] ?? 1, expires: now + 6 * 3600e3, url: p.FIRE_URL || undefined,
      props: { polygon: outline(o?.geometry), hectares: ha, cause: p.FIRE_CAUSE || undefined, 'of note': p.FIRE_OF_NOTE_IND === 'Y' ? 'yes' : undefined },
    } as CityEvent;
  });
}

/**
 * Now and then the Province's map server turns down a question it answers a moment later (HTTP 400, on 25 and 29 December 2026). So a refusal is
 * asked again within the same poll. One that says when to come back is left alone, and so is silence, which has cost its 40 seconds already.
 */
const AGAIN = [2e3, 6e3];
async function list(ctx: AdapterContext, layer: string): Promise<any[]> {
  for (let i = 0; ; i++) {
    try { const a = await ctx.json<{ features?: any[] }>(query(layer), { timeoutMs: 40e3 }); if (!Array.isArray(a?.features)) throw new Error('BC wildfire service: no feature list'); return a.features; }
    catch (e) { if (i >= AGAIN.length || !(e instanceof HttpError) || e.retryAfterMs || !(e.status === 400 || e.status >= 500)) throw e; ctx.log(`asked again: ${scrubKeys(e.message)}`); }
    await new Promise((r) => setTimeout(r, AGAIN[i]));
  }
}

/** the last perimeters that came: each has the day it was mapped, and fires are not taken off the map because their outlines are late */
let shapes: any[] | undefined;

export default defineAdapter({
  id: 'wildfires-bc',
  intervalMs: 15 * 60e3,
  staleAfterMs: 2 * 3600e3,
  async poll(ctx) {
    const [points, polys] = await Promise.allSettled([list(ctx, 'PROT_CURRENT_FIRE_PNTS_SP'), list(ctx, 'PROT_CURRENT_FIRE_POLYS_SP')]);
    if (polys.status === 'fulfilled') ctx.cacheSet('perimeters', shapes = polys.value, 7 * 864e5);
    // of two failures, the one that says when to come back is the one to heed
    if (points.status === 'rejected') throw polys.status === 'rejected' && polys.reason?.retryAfterMs ? polys.reason : points.reason;
    ctx.setEvents(fireEvents(points.value, shapes ??= ctx.cacheGet<any[]>('perimeters') ?? [], Date.now()));
    // the fires are shown, but it is still a failure: the feed says so, and asks again soon
    if (polys.status === 'rejected') throw polys.reason;
  },
});
