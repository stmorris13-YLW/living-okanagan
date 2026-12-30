#!/usr/bin/env node
/**
 * The City of Kelowna's cycling network, a layer to each kind: painted lanes, lanes apart from the traffic, and paths shared with people
 * on foot (web/src/live/overlays.ts). From the City's open list "Active Transportation Existing". Run by hand, about once a year:
 *
 *   CITY=kelowna npx tsx cities/kelowna/bake/cycling.mjs
 *
 * It writes three files into cities/kelowna/static/city/o/ and their lines in meta.json, and leaves the other overlays there alone.
 * The list ends at the city's limits. It has a line to each side of a road that has lanes on both, so its kilometres are not those of roads.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { toX, toZ } from '../../../shared/geo.ts';

const API = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline/OpenData_Transportation/MapServer/0/query', PAGE = 2000;
const KEL = [['City of Kelowna, open data', 'https://opendata.kelowna.ca/']];
export const SETS = [
  { id: 'bikelanes', name: 'Cycling: painted lanes', color: '#e08a3c', kinds: ['Bike Lane'], card: { k: 'Cycling, City of Kelowna', name: 'Painted bike lane', say: 'A lane painted on the road, beside the cars. Its street, its width and the snow clearing are not told here.', from: KEL }, says: (km) => `${km} km, each side of a road counted; Kelowna only` },
  { id: 'cycletracks', name: 'Cycling: lanes apart from traffic', color: '#35a866', kinds: ['Cycle Track'], card: { k: 'Cycling, City of Kelowna', name: 'Bike lane apart from traffic', say: 'A lane with something between it and the cars.', from: KEL }, says: (km) => `${km} km; Kelowna only` },
  { id: 'sharedpaths', name: 'Cycling: paths shared with walkers', color: '#9a6ad6', kinds: ['Shared-Use Pathway, Paved', 'Shared-Use Pathway, Unpaved'], card: { k: 'Cycling, City of Kelowna', name: 'Path for walking and cycling', say: 'A path away from the road or beside it, shared by both. Which parts are paved is not told here.', from: KEL }, says: (km, by) => `${km} km, ${by[1]} of it not paved; Kelowna only` },
];
const key = (p) => p.join(), length = (p) => p.slice(1).reduce((u, q, i) => u + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
/** Lines that meet end to end, two and no more, are one: fewer to send and to draw. */
export function join(lines) {
  const l = lines.map((p) => p.filter((q, i) => !i || key(q) !== key(p[i - 1]))).filter((p) => p.length > 1), ends = new Map(), used = new Set();
  l.forEach((p, i) => { for (const e of [p[0], p.at(-1)]) ends.set(key(e), [...(ends.get(key(e)) ?? []), i]); });
  const grow = (run) => { for (;;) { const at = ends.get(key(run.at(-1))), next = at.filter((i) => !used.has(i)); if (at.length !== 2 || next.length !== 1) return run; used.add(next[0]); const p = l[next[0]]; run.push(...(key(p[0]) === key(run.at(-1)) ? p : [...p].reverse()).slice(1)); } };
  return l.flatMap((p, i) => { if (used.has(i)) return []; used.add(i); return [grow(grow([...p]).reverse())]; });
}
/** meta.json with these layers put in, in place of what it had of them, and every other as it was */
export const withThese = (meta, these) => { const ids = new Set(these.map((o) => o.id)); return { ...meta, overlays: [...meta.overlays.filter((o) => !ids.has(o.id)), ...these] }; };

async function page(kind, at) {
  const q = new URLSearchParams({ where: `FacilityType='${kind}'`, outFields: 'OBJECTID', orderByFields: 'OBJECTID', outSR: '4326', geometryPrecision: '6', maxAllowableOffset: '0.000005', resultOffset: String(at), resultRecordCount: String(PAGE), f: 'json' });
  for (let k = 0; ; k++) try { const r = await fetch(`${API}?${q}`, { signal: AbortSignal.timeout(60e3), headers: { 'user-agent': 'open-data-client/1.0' } }), j = await r.json(); if (!j.features) throw new Error(JSON.stringify(j).slice(0, 200)); return j; } catch (e) { if (k > 2) throw e; await new Promise((s) => setTimeout(s, 2000 * (k + 1))); }
}
async function lines(kind) { const out = []; for (let at = 0; ; at += PAGE) { const j = await page(kind, at); for (const f of j.features) for (const p of f.geometry?.paths ?? []) out.push(p.map(([lon, lat]) => [Math.round(toX(lon)), Math.round(-toZ(lat))])); if (!j.exceededTransferLimit) return out; } }

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = new URL('../static/city/o/', import.meta.url), at = new URL('meta.json', dir), these = [];
  for (const s of SETS) {
    const by = await Promise.all(s.kinds.map(lines)), km = by.map((l) => l.reduce((t, p) => t + length(p), 0) / 1000), l = join(by.flat()); if (!l.length) throw new Error(`nothing came for ${s.name}`);
    writeFileSync(new URL(s.id + '.json', dir), JSON.stringify({ lines: l.map((p) => p.flat()) }) + '\n'); these.push({ id: s.id, name: s.name, color: s.color, group: 'Streets', note: s.says(Math.round(km.reduce((a, b) => a + b)), km.map(Math.round)), card: s.card }); console.log(s.name, `${l.length} lines,`, these.at(-1).note);
  }
  const meta = withThese(JSON.parse(readFileSync(at, 'utf8')), these), hash = createHash('sha256'); for (const o of meta.overlays) hash.update(readFileSync(new URL(o.id + '.json', dir)));   // what the page asks by, so that no old copy of a file is kept
  writeFileSync(at, JSON.stringify({ ...meta, v: hash.digest('hex').slice(0, 10) }, null, 1) + '\n');
}
