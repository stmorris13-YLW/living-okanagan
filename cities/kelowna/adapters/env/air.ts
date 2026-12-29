import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import type { Entity } from '../../../../shared/model.ts';
import { CITY } from '../../../../shared/city.ts';
import { trace } from './_trace.ts';

/**
 * The Air Quality Health Index of the Central and North Okanagan: 1 to 3 is low risk, 10 and more very high. Observed every
 * hour, with the highest value Environment Canada forecasts for the day ahead. Smoke from wildfires is what moves it here.
 */
const { south, west, north, east } = CITY.bounds, API = 'https://api.weather.gc.ca/collections/aqhi-', Q = `/items?f=json&bbox=${west},${south},${east},${north}`, HOUR = 3600e3;
/** the index's own words for its four bands */
export const risk = (v: number) => (v >= 10.5 ? 'Very high' : v >= 6.5 ? 'High' : v >= 3.5 ? 'Moderate' : 'Low');
/** what the index's own health messages say to people at risk and to everyone else, shortened */
const ADVICE: Record<string, string> = { Moderate: 'If you have heart or breathing trouble, consider doing less hard work outdoors', High: 'Do less hard work outdoors; those at risk should avoid it', 'Very high': 'Avoid hard work outdoors' };
interface F { geometry?: { coordinates?: number[] }; properties: Record<string, any> }

export function air(obs: F[], fcst: F[], now: number): Entity[] {
  const by = new Map<string, F[]>(); for (const f of obs) { const id = f.properties?.location_id; if (id && typeof f.properties.aqhi === 'number' && Number.isFinite(Date.parse(f.properties.observation_datetime))) by.set(id, [...(by.get(id) ?? []), f]); }
  const out: Entity[] = [], at = (f: F) => Date.parse(f.properties.observation_datetime);
  for (const [id, l] of by) {
    l.sort((a, b) => at(a) - at(b)); const last = l.at(-1)!, t = at(last), [lon, lat] = last.geometry?.coordinates ?? []; if (t < now - 4 * HOUR || t > now + HOUR || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const v = Math.max(1, Math.round(last.properties.aqhi)), mine = fcst.filter((f) => f.properties?.location_id === id && typeof f.properties.aqhi === 'number'), issue = Math.max(0, ...mine.map((f) => Date.parse(f.properties.publication_datetime) || 0));
    const ahead = mine.filter((f) => Date.parse(f.properties.publication_datetime) === issue && issue > now - 26 * HOUR).map((f) => [Date.parse(f.properties.forecast_datetime), Math.round(f.properties.aqhi)]).filter(([q]) => q > now && q < now + 24 * HOUR), worst = ahead.length ? Math.max(...ahead.map(([, x]) => x)) : undefined;
    const r = risk(v), scale = (n: number) => (n > 10 ? '10+' : String(n));
    out.push({
      id: 'air-quality-health:' + id, kind: 'sensor', source: 'air-quality-health', basis: 'observed', label: `Air quality, ${last.properties.location_name_en}`, lat, lon, t, expires: t + 4 * HOUR,
      props: { readings: [{ name: 'Air Quality Health Index', value: v, unit: '' }], /* given to a whole minute of arc, and it speaks for a wide area */ place: { rough: 2000 }, chip: `AQHI ${scale(v)}`, risk: r, ...(worst ? { 'Highest forecast in 24 hours': `${scale(worst)} (${risk(worst).toLowerCase()})` } : {}), advice: ADVICE[r], scale: '1 to 3 is low risk, 4 to 6 moderate, 7 to 10 high', trace: trace(l.map((f) => [at(f), Math.max(1, f.properties.aqhi)]), 'Air Quality Health Index', '', now, 1) },
    });
  }
  return out;
}

export default defineAdapter({
  id: 'air-quality-health',
  intervalMs: 15 * 60e3,
  staleAfterMs: 3 * HOUR,
  async poll(ctx) {
    const now = Date.now(), since = new Date(now - 25 * HOUR).toISOString().slice(0, 19) + 'Z';
    // (this collection's datetime is when a forecast was issued, so the latest hours are asked for by sorting)
    const [o, f] = await Promise.allSettled([ctx.json<{ features?: F[] }>(`${API}observations-realtime${Q}&limit=300&datetime=${since}/..`), ctx.json<{ features?: F[] }>(`${API}forecasts-realtime${Q}&limit=150&skipGeometry=true&sortby=-forecast_datetime`)]);
    if (o.status === 'rejected') throw o.reason; if (!Array.isArray(o.value.features)) throw new Error('air quality: no list of observations');
    ctx.setEntities(air(o.value.features, f.status === 'fulfilled' ? f.value.features ?? [] : [], now));
  },
});
