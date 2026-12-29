#!/usr/bin/env node
/**
 * The City of Kelowna's water mains, sewers and storm drains, as layers that can be switched on over the city
 * (web/src/live/overlays.ts). From the City's open data. Run by hand, about once a year:
 *
 *   CITY=kelowna npx tsx cities/kelowna/bake/pipes.mjs
 *
 * It writes cities/kelowna/static/city/o/, which is kept with the code. Mains only: no private connections, valves or hydrants.
 */
import { toX, toZ } from '../../../shared/geo.ts';
import { join, km, put } from './overlays.mjs';

const API = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline/OpenData_Utilities_', PAGE = 2000;
const SETS = [
  { id: 'watermains', name: 'Water mains', color: '#4aa3df', from: ['Water/MapServer/0'] },
  { id: 'sewers', name: 'Sewers', color: '#c98a4b', from: ['Sanitary/MapServer/11', 'Sanitary/MapServer/12'] },
  { id: 'stormdrains', name: 'Storm drains', color: '#5fbf9a', from: ['Storm/MapServer/22'] },
];
async function page(layer, at) {
  // the service thins the lines itself: half a metre is finer than they are drawn
  const q = new URLSearchParams({ where: "STATUS='A'", outFields: 'OBJECTID', orderByFields: 'OBJECTID', outSR: '4326', geometryPrecision: '6', maxAllowableOffset: '0.000005', resultOffset: String(at), resultRecordCount: String(PAGE), f: 'json' });
  for (let k = 0; ; k++) try { const r = await fetch(`${API}${layer}/query?${q}`, { signal: AbortSignal.timeout(60e3), headers: { 'user-agent': 'open-data-client/1.0' } }), j = await r.json(); if (!j.features) throw new Error(JSON.stringify(j).slice(0, 200)); return j; } catch (e) { if (k > 2) throw e; await new Promise((ok) => setTimeout(ok, 2000)); }
}
async function lines(layer) { const out = []; for (let at = 0; ; at += PAGE) { const j = await page(layer, at); for (const f of j.features) for (const p of f.geometry?.paths ?? []) out.push(p.map(([lon, lat]) => [Math.round(toX(lon)), Math.round(-toZ(lat))])); if (!j.exceededTransferLimit) return out; } }
await Promise.all(SETS.map(async (s) => { s.lines = join((await Promise.all(s.from.map(lines))).flat()); s.note = `${km(s.lines)} km`; }));
put(SETS);   // beside the layers that other scripts made
