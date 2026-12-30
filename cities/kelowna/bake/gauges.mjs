#!/usr/bin/env node
/**
 * The creek of each river gauge and the size of its watershed: the land that drains into it. The whole of it from the named
 * watersheds of the Province's Freshwater Atlas, and the part above the gauge from the Water Survey of Canada's own list. Run by
 * hand, seldom:
 *
 *   node cities/kelowna/bake/gauges.mjs
 *
 * It writes cities/kelowna/adapters/env/_watersheds.json. A gauge finds its watershed by two things at once: it stands inside, and the
 * survey's name for the gauge begins with the name of that creek. Where the atlas has no such area, only the survey's part is given.
 * Lakes are left out. So is the whole of the Okanagan River: it goes on over the border, and the atlas is a map of British Columbia.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const HERE = new URL('../adapters/env/', import.meta.url), WFS = 'https://openmaps.gov.bc.ca/geo/pub/wfs?', LIST = 'https://api.weather.gc.ca/collections/hydrometric-stations/items?f=json&STATION_NUMBER=', ABROAD = ['OKANAGAN RIVER'];
/** whole square kilometres, and one place after the point under ten */
export const size = (v) => (v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
/** What goes on the card: `areas` are the atlas's round the gauge, [name, square kilometres]; `above` is the survey's. Two sources that differ by under 3% are taken to mean the same thing: the gauge stands near the mouth. Where the survey gives no figure, `above` is null: it is not known. */
export function watershed(station, areas, above) {
  const a = areas.filter(([n]) => station.startsWith(n.toUpperCase() + ' ') && !ABROAD.includes(n.toUpperCase())).sort((p, q) => p[1] - q[1])[0], part = above > 0 && !(a && above > a[1] * 0.97) ? size(above) : undefined;
  return a ? { of: a[0], km2: size(a[1]), ...(part ? { above: part } : above > 0 ? {} : { above: null }) } : part ? { above: part } : null;
}
async function ask(url) { for (let k = 0; ; k++) try { const r = await fetch(url, { signal: AbortSignal.timeout(60e3), headers: { 'user-agent': 'open-data-client/1.0' } }); if (!r.ok) throw new Error('HTTP ' + r.status); return (await r.json()).features.map((f) => f.properties); } catch (e) { if (k > 2) throw e; await new Promise((ok) => setTimeout(ok, 2000 * (k + 1))); } }

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const list = [...readFileSync(new URL('water.ts', HERE), 'utf8').matchAll(/\{ id: '(\w+)', name: (?:'[^']*'), lat: ([\d.]+), lon: (-[\d.]+)(, lake: true)?/g)].filter((m) => !m[4]), out = {};
  for (let i = 0; i < list.length; i += 5) await Promise.all(list.slice(i, i + 5).map(async ([, id, lat, lon]) => {
    const [[s], areas] = await Promise.all([ask(LIST + id), ask(WFS + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', typeName: 'pub:WHSE_BASEMAPPING.FWA_NAMED_WATERSHEDS_POLY', outputFormat: 'application/json', propertyName: 'GNIS_NAME,AREA_HA', CQL_FILTER: `INTERSECTS(GEOMETRY,SRID=4326;POINT(${lon} ${lat}))` }))]);
    const w = watershed(s.STATION_NAME, areas.map((p) => [p.GNIS_NAME, p.AREA_HA / 100]), s.DRAINAGE_AREA_GROSS); if (w) out[id] = w; else console.log(`${id} ${s.STATION_NAME}: nothing`);
  }));
  writeFileSync(new URL('_watersheds.json', HERE), '{\n' + Object.keys(out).sort().map((k) => ` ${JSON.stringify(k)}: ${JSON.stringify(out[k])}`).join(',\n') + '\n}\n'); console.log(`${Object.keys(out).length} of ${list.length} gauges written`);
}
