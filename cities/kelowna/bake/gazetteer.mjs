/**
 * What the map's neighbourhoods and settlements are called officially, what they are, and in whose bounds they lie: static/city/gazetteer.json,
 * one entry for an area of areas.geojson. Run by hand: CITY=kelowna npx tsx cities/kelowna/bake/gazetteer.mjs
 *
 * Names come from the BC Gazetteer, a file under the open licence; never from the Province's names service, which is "Access Only". A name counts when a
 * settlement has it within 3.5 km of the outline: a bay, a hill or a creek of that name is not the place. Whose it is is measured on the Province's
 * legal borders, as a share of the outline. The outlines are our own (bake/areas.py), so every entry says `worked out`, but for the four that the City of Kelowna drew.
 * An area whose land is for others to speak of first has no entry, and one with such land at its edge has no shares (PD-13).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { CITY } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { csv } from '../../../server/src/core/adapter.ts';

const FILE = 'https://catalogue.data.gov.bc.ca/dataset/d92224ee-03ef-4904-be53-b677d8e01ac4/resource/69738aa8-2cc0-4975-aec6-4dc2e30990bf/download/bc-gazetteer-2026-08-12.csv', READ = '2026-08-12', NEAR = 3500, B = CITY.bounds;
const SETTLED = ['Community', 'Locality', 'City', 'Village', 'District Municipality', 'Landing', 'Railway Point', 'Recreational Community', 'Town'];
/** where the name in use is not the official one: found by hand, 29 December 2026 */
const ALSO = { 'Carr\'s Landing': 'Carrs', 'Ewings Landing': 'Ewing', 'SilverStar': 'Silver Star' };
/** what a place is, where it is no part of a town: judged by hand in docs/GEOGRAPHIC-PROGRAMME.md */
const KIND = { locality: ['Kedleston', 'Ellison', 'Ewings Landing', 'Fintry', 'Killiney Beach', 'La Casa', 'Traders Cove', 'Wilson Landing', 'Faulder', 'Naramata', 'West Bench', 'Beaverdell', 'Carmi', 'Joe Rich'], resort: ['Big White', 'SilverStar'], airport: ['Kelowna Airport', 'Penticton Airport'] };
/** outlines the City of Kelowna drew, its urban centres */
const CITYS = ['Capri Landmark', 'Midtown', 'Downtown Kelowna', 'Pandosy Village'];

export const within = ([x, y], rings) => { let is = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) is = !is; return is; };
const ringsOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).flat().map((r) => r.map(([lon, lat]) => [toX(lon), -toZ(lat)]));
const off = ([x, y], rings) => (within([x, y], rings) ? 0 : Math.min(...rings.flatMap((r) => r.slice(1).map((b, i) => { const a = r[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); }))));
/** The share of an outline, in whole per cent, that lies in each of these: [[name, rings], ...]. Asked at some 4,000 points. */
export function shares(rings, inside) {
  const xs = rings.flat().map((p) => p[0]), ys = rings.flat().map((p) => p[1]), [w, e, s, n] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], step = Math.sqrt(((e - w) * (n - s)) / 4000), of = new Map(); let all = 0;
  const box = inside.map(([name, r]) => { const x = r.flat().map((p) => p[0]), y = r.flat().map((p) => p[1]); return [name, r, x.reduce((a, b) => Math.min(a, b), 1e9), x.reduce((a, b) => Math.max(a, b), -1e9), y.reduce((a, b) => Math.min(a, b), 1e9), y.reduce((a, b) => Math.max(a, b), -1e9)]; });
  for (let x = w + step / 2; x < e; x += step) for (let y = s + step / 2; y < n; y += step) { if (!within([x, y], rings)) continue; all++; const at = box.find(([, r, a, b, c, d]) => x >= a && x <= b && y >= c && y <= d && within([x, y], r)); if (at) of.set(at[0], (of.get(at[0]) ?? 0) + 1); }
  return [...of].map(([name, k]) => [name, Math.round((100 * k) / all)]).sort((a, b) => b[1] - a[1]);
}
/** "North Okanagan electoral area B", "Central Okanagan East electoral area" */
export const ruralName = (p) => { const m = /Electoral Area ([A-Z])\b/.exec(p.ADMIN_AREA_NAME), of = p.ADMIN_AREA_GROUP_NAME.replace(/^Regional District of | Regional District$/g, ''); return m ? `${of} electoral area ${m[1]}` : p.ADMIN_AREA_NAME.replace(/^RD\w+ /, '').replace('Electoral Area', 'electoral area'); };
async function get(url) { for (let k = 0; ; k++) try { const r = await fetch(url, { signal: AbortSignal.timeout(90e3), headers: { 'user-agent': 'open-data-client/1.0' } }); if (!r.ok) throw new Error('HTTP ' + r.status); return r; } catch (e) { if (k > 2) throw new Error(`${url}: ${e.message}`); await new Promise((ok) => setTimeout(ok, 2000)); } }
async function province(set) {
  const j = await (await get('https://openmaps.gov.bc.ca/geo/pub/ows?' + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', outputFormat: 'json', srsName: 'EPSG:4326', typeNames: 'pub:' + set, bbox: `${B.west},${B.south},${B.east},${B.north},EPSG:4326` }))).json();
  if (!j.features?.length || j.numberMatched > j.features.length) throw new Error(`${set}: ${j.features?.length} of ${j.numberMatched}`); return j.features;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const areas = JSON.parse(readFileSync(new URL('../areas.geojson', import.meta.url), 'utf8')).features.map((f) => ({ n: f.properties.name, rings: ringsOf(f.geometry) }));
  const [towns, rural, others, table] = await Promise.all([province('WHSE_LEGAL_ADMIN_BOUNDARIES.ABMS_MUNICIPALITIES_SP'), province('WHSE_LEGAL_ADMIN_BOUNDARIES.ABMS_ELECTORAL_AREAS_SP'), province('WHSE_ADMIN_BOUNDARIES.ADM_INDIAN_RESERVES_BANDS_SP'), get(FILE).then((r) => r.text())]);
  const names = csv(table).map((r) => ({ ...r, k: r['Feature Type'].replace(/ \(\d\)$/, '') })).filter((r) => SETTLED.includes(r.k)).map((r) => ({ n: r['Official Name'], k: r.k, at: [toX(+r.LongDD), -toZ(+r.LatDD)] })).filter((r) => r.at.every((v) => Math.abs(v) < 90e3));
  const rest = others.map((f) => ['', ringsOf(f.geometry)]), whole = [...rest, ...towns.map((f) => [f.properties.ADMIN_AREA_ABBREVIATION, ringsOf(f.geometry)]), ...rural.map((f) => [ruralName(f.properties), ringsOf(f.geometry)])];
  const out = {};
  for (const a of areas) {
    const all = shares(a.rings, whole), hidden = all.find(([n]) => n === '')?.[1] ?? 0; if (hidden > 25) continue; const w = all.filter(([n, p]) => n && p >= (hidden >= 2 ? 10 : 2)), called = ALSO[a.n] ?? a.n;
    const found = names.filter((q) => q.n === called && off(q.at, a.rings) <= NEAR).sort((p, q) => off(p.at, a.rings) - off(q.at, a.rings))[0], town = found && /City|Village|Municipality|Town/.test(found.k);
    out[a.n] = { name: found?.n ?? null, kind: town ? found.k.toLowerCase() : Object.keys(KIND).find((k) => KIND[k].includes(a.n)) ?? 'neighbourhood', in: hidden >= 2 ? w.map(([n]) => [n]) : w, ...(CITYS.includes(a.n) ? { outline: 'official', by: 'City of Kelowna, urban centres' } : {}) };
  }
  const head = { note: 'Made by bake/gazetteer.mjs. name: the official one, null where no settlement of that name was found within 3.5 km; in: whose bounds the outline lies in, with the share of it in per cent; outline: worked out by this map unless it says official.', names: { from: 'BC Gazetteer', asOf: READ, url: 'https://catalogue.data.gov.bc.ca/dataset/bc-gazetteer' }, borders: { from: 'Province of British Columbia, legal boundaries', asOf: new Date().toISOString().slice(0, 10), url: 'https://catalogue.data.gov.bc.ca/dataset/municipalities-legally-defined-administrative-areas-of-bc' }, outline: 'worked out' };
  writeFileSync(new URL('../static/city/gazetteer.json', import.meta.url), `${JSON.stringify(head, null, 1).slice(0, -2)},\n "areas": {\n${Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)).map(([n, e]) => `  ${JSON.stringify(n)}: ${JSON.stringify(e)}`).join(',\n')}\n }\n}\n`);
  console.log(`${Object.keys(out).length} of ${areas.length} areas, ${Object.values(out).filter((e) => e.name).length} with an official name`);
}
