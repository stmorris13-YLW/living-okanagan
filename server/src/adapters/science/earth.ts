import { defineAdapter, listOf, ts, distM } from '../../core/adapter.ts';
import { CENTER, type CityEvent } from '../../../../shared/model.ts';
import { CITY } from '../../../../shared/city.ts';

/** the last list of large ones that came: they are not taken off the map because the next list is late */
let large: any[] | undefined;
/** Earthquakes within 400 km of the city, and the significant ones anywhere, from the USGS. */
export default defineAdapter({
  id: 'usgs-earthquakes',
  intervalMs: 5 * 60e3,
  async poll(ctx) {
    const now = Date.now(), start = new Date(now - 14 * 864e5).toISOString().slice(0, 10);
    const [near, big] = await Promise.allSettled([
      ctx.json(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=${CENTER.lat}&longitude=${CENTER.lon}&maxradiuskm=400&starttime=${start}&orderby=time&limit=100`).then((d) => listOf(d?.features, 'earthquakes')),
      ctx.json('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson').then((d) => listOf(d?.features, 'large earthquakes')),
    ]);
    if (big.status === 'fulfilled') ctx.cacheSet('large', large = big.value, 7 * 864e5); if (near.status === 'rejected') throw near.reason;
    large ??= ctx.cacheGet<any[]>('large') ?? [];
    const ev = new Map<string, CityEvent>();
    for (const [f, local] of [...near.value.map((f: any) => [f, true]), ...large.map((f: any) => [f, false])] as [any, boolean][]) {
      const p = f.properties, [lon, lat, depth] = f.geometry.coordinates, t = ts(p.time); if (!t || ev.has(f.id) || typeof p.mag !== 'number' || (p.type !== 'earthquake' && !/quarry|explosion/.test(p.type))) continue;
      const ends = t + (local ? 14 : 3) * 864e5; if (ends < now) continue;
      const km = Math.round(distM(lat, lon, CENTER.lat, CENTER.lon) / 1000); if (!local && p.mag < 6 && km > 1500) continue;
      ev.set(f.id, {
        id: 'usgs-earthquakes:' + f.id, kind: 'earthquake', source: 'usgs-earthquakes', title: `Magnitude ${(+p.mag).toFixed(1)} ${p.type === 'earthquake' ? 'earthquake' : p.type}, ${p.place}`,
        detail: `${km} km from ${CITY.name}, ${Math.round(depth)} km deep.${p.felt ? ` ${p.felt} people reported feeling it.` : ''}`, lat, lon, place: p.place, t, start: t, severity: local ? (p.mag >= 3.5 ? 2 : p.mag >= 2.3 ? 1 : 0) : 0,
        basis: now - t < 2 * 864e5 ? 'observed' : 'historical', url: p.url, expires: ends, props: { mag: p.mag, depthKm: depth, km, felt: p.felt ?? undefined, local },
      });
    }
    ctx.setEvents([...ev.values()]);
    // the near ones are shown either way, but the source is not called live on half of what it has to say
    if (big.status === 'rejected') throw big.reason;
  },
});
