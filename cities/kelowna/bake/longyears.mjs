#!/usr/bin/env node
/**
 * The mean temperature of each year in the four towns with long records, from the homogenised series of Environment and Climate Change Canada
 * (AHCCD): the steps that came from moving a station were taken out by them. Run by hand when they publish more years:
 *
 *   node cities/kelowna/bake/longyears.mjs
 *
 * It writes cities/kelowna/static/city/longyears.json. The figures are the service's own, none worked out here. A year without one is null.
 */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const API = 'https://api.weather.gc.ca/collections/ahccd-annual/items';
export const TOWNS = { Kelowna: '1123939', Vernon: '1128582', Penticton: '1126146', Summerland: '112G8L1' };
/** [first year, a figure or null for each year from there], from the rows of the service: −9999.9 is its word for none */
export function series(rows) {
  const at = new Map(rows.filter((p) => p.period_group__groupe_periode === 'Annual' && p.temp_mean__temp_moyenne > -99).map((p) => [+p.year__annee, p.temp_mean__temp_moyenne])), y = [...at.keys()].sort((a, b) => a - b);
  return [y[0], Array.from({ length: y.at(-1) - y[0] + 1 }, (_, i) => at.get(y[0] + i) ?? null)];
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const towns = await Promise.all(Object.entries(TOWNS).map(async ([n, id]) => { const r = await fetch(`${API}?${new URLSearchParams({ f: 'json', station_id__id_station: id, limit: 500 })}`, { headers: { 'user-agent': 'open-data-client/1.0' }, signal: AbortSignal.timeout(90e3) }), j = await r.json(); if (!r.ok || j.features.length !== j.numberMatched) throw new Error(`${n}: not all of it came`); return [n, series(j.features.map((f) => f.properties))]; }));
  const head = { note: 'made by cities/kelowna/bake/longyears.mjs', source: ['Environment and Climate Change Canada', 'https://api.weather.gc.ca/collections/ahccd-annual'], read: new Date().toISOString().slice(0, 10) }, row = JSON.stringify;
  writeFileSync(new URL('../static/city/longyears.json', import.meta.url), `${row(head).slice(0, -1)},"towns":{\n${towns.map(([n, t]) => `${row(n)}:${row(t)}`).join(',\n')}}}\n`); for (const [n, [from, v]] of towns) console.log(n, from, 'to', from + v.length - 1, v.filter((q) => q === null).length, 'years without');
}
