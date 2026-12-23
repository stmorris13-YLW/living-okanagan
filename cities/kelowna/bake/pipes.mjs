#!/usr/bin/env node
/**
 * The City of Kelowna's water mains, sewers and storm drains, as layers that can be switched on over the city
 * (web/src/live/overlays.ts). From the City's open data. Run by hand, about once a year:
 *
 *   CITY=kelowna npx tsx cities/kelowna/bake/pipes.mjs
 *
 * It writes cities/kelowna/static/city/o/, which is kept with the code. Mains only: no private connections, valves or hydrants.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { toX, toZ } from '../../../shared/geo.ts';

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
/** Pipes that meet end to end are one line: fewer to send and to draw. */
function join(l) {
  const key = (p) => p.join(), ends = new Map(), used = new Set(), out = []; l.forEach((p, i) => { for (const e of [p[0], p.at(-1)]) ends.set(key(e), [...(ends.get(key(e)) ?? []), i]); });
  const grow = (run) => { for (;;) { const at = ends.get(key(run.at(-1))).filter((i) => !used.has(i)); if (at.length !== 1 || ends.get(key(run.at(-1))).length !== 2) return run; used.add(at[0]); const p = l[at[0]]; run.push(...(key(p[0]) === key(run.at(-1)) ? p : [...p].reverse()).slice(1)); } };
  l.forEach((p, i) => { if (used.has(i)) return; used.add(i); out.push(grow(grow([...p]).reverse())); });
  return out.map((p) => p.filter((q, i) => !i || key(q) !== key(p[i - 1]))).filter((p) => p.length > 1).map((p) => p.filter((q, i) => { if (!i || i === p.length - 1) return true; const [a, b] = [p[i - 1], p[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return !d || Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / d > 0.7; }));
}
const dir = new URL('../static/city/o/', import.meta.url), hash = createHash('sha256'); mkdirSync(dir, { recursive: true });
await Promise.all(SETS.map(async (s) => { const l = join((await Promise.all(s.from.map(lines))).flat()); s.lines = l; s.km = Math.round(l.reduce((t, p) => t + p.slice(1).reduce((u, q, i) => u + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0), 0) / 1000); }));
for (const s of SETS) { const text = JSON.stringify({ lines: s.lines.map((p) => p.flat()) }); hash.update(text); writeFileSync(new URL(s.id + '.json', dir), text + '\n'); console.log(s.name, `${s.lines.length} lines, ${s.km} km, ${Math.round(text.length / 1024)} kB`); }
writeFileSync(new URL('meta.json', dir), JSON.stringify({ v: hash.digest('hex').slice(0, 10), overlays: SETS.map((s) => ({ id: s.id, name: s.name, color: s.color, note: `${s.km} km` })) }, null, 1) + '\n');
