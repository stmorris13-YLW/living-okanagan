#!/usr/bin/env node
/**
 * The City of Kelowna's cycling network, a layer to each kind: lanes apart from the traffic, paths shared with people on foot, paved
 * and not, and painted lanes (web/src/live/overlays.ts). From the City's open list "Active Transportation Existing". Run by hand,
 * about once a year, and after network.mjs, whose rail trails it goes by:
 *
 *   CITY=kelowna npx tsx cities/kelowna/bake/cycling.mjs
 *
 * It writes four files into cities/kelowna/static/city/o/, their lines in meta.json and the key to them, and leaves the rest there alone.
 * The list ends at the city's limits. It has a line to each side of a road that has lanes on both, so its kilometres are not those of
 * roads. The rail trails are layers of their own and lead on to the next towns, so what the City's list has of them is left out here:
 * what it calls the rail trail, or gives no name, and lies on it. A path beside the trail that has a street's name stays.
 */
import { readFileSync } from 'node:fs';
import { join as path } from 'node:path';
import { pathToFileURL } from 'node:url';
import { toX, toZ } from '../../../shared/geo.ts';
import { HERE, km, long, put, whose } from './overlays.mjs';

const API = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline/OpenData_Transportation/MapServer/0/query', PAGE = 2000;
const from = [['City of Kelowna, open data', 'https://opendata.kelowna.ca/']], ask = 'https://www.kelowna.ca/roads-transportation/active-transportation/bicycling/bike-routes-safety-tips';
const NOT = 'Whether it is safe, steep or cleared of snow is not told here.';
/** In the order of the key: from what keeps most away from cars to what keeps least. `plain` is what a line without a name is called. */
export const SETS = [
  { id: 'cycletracks', name: 'Cycling: lanes apart from traffic', color: '#1f5fd6', wide: 5, type: 'Cycle Track', plain: 'Bike lane apart from traffic', k: 'Bike lane apart from traffic', say: `A lane with something between it and the cars. ${NOT}`, note: (n) => `${n} km; Kelowna only` },
  { id: 'sharedpaths', name: 'Cycling: paved shared paths', color: '#d48cf0', wide: 3.6, type: 'Shared-Use Pathway, Paved', plain: 'Path for walking and cycling', k: 'Paved path for walking and cycling', say: `A paved path away from the road or beside it, shared by both. ${NOT}`, note: (n) => `${n} km, without the rail trails, which are a layer of their own; Kelowna only` },
  { id: 'unpavedpaths', name: 'Cycling: unpaved shared paths', color: '#e8c9f5', wide: 3, dash: true, type: 'Shared-Use Pathway, Unpaved', plain: 'Unpaved path for walking and cycling', k: 'Unpaved path for walking and cycling', say: `A path of gravel or earth, shared by both. ${NOT}`, note: (n) => `${n} km; Kelowna only` },
  { id: 'bikelanes', name: 'Cycling: painted lanes', color: '#e08a3c', wide: 1.8, type: 'Bike Lane', plain: 'Painted bike lane', k: 'Painted bike lane', say: `A lane painted on the road, beside the cars. ${NOT}`, note: (n) => `${n} km, each side of a road counted; Kelowna only` },
];
/** The key on the map, with the rail trails after them. */
export const KEY = { name: 'By bicycle', ids: [...SETS.map((s) => s.id), 'net-railtrails'], missing: 'Lanes and paths are those of the City of Kelowna’s list and end at its limits; only the rail trails go on. Nothing here says whether a route is safe.' };

const WORDS = { RD: 'Road', ST: 'Street', AVE: 'Avenue', DR: 'Drive', CR: 'Crescent', CT: 'Court', BLVD: 'Boulevard', HWY: 'Highway', N: 'North', S: 'South', E: 'East', W: 'West', KLO: 'KLO', GEID: 'GEID' };
/** names that the list writes in its own way; '' is no name but a word for what it is */
const OWN = { PATH: '', TRAIL: '', RAMP: '', OVERPASS: '', 'SUMMITT DR': 'Summit Drive', 'DEHART RD': 'DeHart Road', 'GEID FLUMETRAIL': 'GEID Flume Trail', 'MISSION GREENWAY': 'Mission Creek Greenway', 'RUTLAND NEIGHBOURHOOD BIKEWAYS': 'Rutland neighbourhood bikeways' };
/** "MCCURDY RD E" as one reads it: "McCurdy Road East" */
export function named(s) {
  const n = (s ?? '').trim().toUpperCase(); if (n in OWN) return OWN[n];
  return n.split(/\s+/).filter(Boolean).map((w, i) => (i && WORDS[w]) || (w in WORDS && WORDS[w] === w ? w : w === 'HWY' ? WORDS.HWY : w[0] + w.slice(1).toLowerCase()).replace(/^Mc([a-z])/, (_, c) => 'Mc' + c.toUpperCase())).join(' ');
}
/** What a line is, for its card: its street, and what the City says of it. The year is 0 where nobody wrote it down. */
export function things(a, set) {
  const n = named(a.Name) || set.plain, out = []; if (a.AT_Primary === 'Yes') out.push({ n, r: ['Network', 'part of the City’s primary network, its backbone'] }); if (a.Year_Built > 1900) out.push({ n, r: ['Built', String(a.Year_Built)] }); return out.length ? out : [{ n }];
}
/** Whether a piece of this name may be the rail trail: by that name, or by none */
export const mayBeTrail = (name) => /^(|Okanagan Rail Trail)$/.test(named(name));
/** Whether a piece is the rail trail, which has a layer already: nine tenths of it within 25 m of that. */
export function onTrail(p, trails, r = 25) {
  let in_ = 0, all = 0; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10)); for (let j = 0; j < k; j++) { all++; const x = a[0] + ((b[0] - a[0]) * (j + 0.5)) / k, y = a[1] + ((b[1] - a[1]) * (j + 0.5)) / k; if (trails.some((t) => reach(t, x, y, r))) in_++; } } return all > 0 && in_ / all >= 0.9;
}
const reach = (t, x, y, r) => { for (let i = 1; i < t.length; i++) { const [ax, ay] = t[i - 1], dx = t[i][0] - ax, dy = t[i][1] - ay, l = dx * dx + dy * dy, f = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0; if (Math.hypot(x - ax - dx * f, y - ay - dy * f) <= r) return true; } return false; };
const key = (p) => p.join();
/** Lines that meet end to end, two and no more, are one: fewer to send and to draw. */
export function join(lines) {
  const l = lines.map((p) => p.filter((q, i) => !i || key(q) !== key(p[i - 1]))).filter((p) => p.length > 1), ends = new Map(), used = new Set();
  l.forEach((p, i) => { for (const e of [p[0], p.at(-1)]) ends.set(key(e), [...(ends.get(key(e)) ?? []), i]); });
  const grow = (run) => { for (;;) { const at = ends.get(key(run.at(-1))), next = at.filter((i) => !used.has(i)); if (at.length !== 2 || next.length !== 1) return run; used.add(next[0]); const p = l[next[0]]; run.push(...(key(p[0]) === key(run.at(-1)) ? p : [...p].reverse()).slice(1)); } };
  return l.flatMap((p, i) => { if (used.has(i)) return []; used.add(i); return [grow(grow([...p]).reverse())]; });
}
/** The same for lines that know what they are: only those that are the same thing are joined. */
export function together(pieces) {
  const by = new Map(); for (const [p, t] of pieces) { const k = JSON.stringify(t), g = by.get(k); if (g) g[0].push(p); else by.set(k, [[p], t]); } return [...by.values()].flatMap(([l, t]) => join(l).map((p) => [p, t]));
}
/** meta.json with these layers put in, in place of what it had of them, and every other as it was (for watersheds.mjs) */
export const withThese = (meta, these) => { const ids = new Set(these.map((o) => o.id)); return { ...meta, overlays: [...meta.overlays.filter((o) => !ids.has(o.id)), ...these] }; };

async function page(type, at) {
  const q = new URLSearchParams({ where: `FacilityType='${type}'`, outFields: 'OBJECTID,Name,Year_Built,AT_Primary', orderByFields: 'OBJECTID', outSR: '4326', geometryPrecision: '6', maxAllowableOffset: '0.000005', resultOffset: String(at), resultRecordCount: String(PAGE), f: 'json' });
  for (let k = 0; ; k++) try { const r = await fetch(`${API}?${q}`, { signal: AbortSignal.timeout(60e3), headers: { 'user-agent': 'open-data-client/1.0' } }), j = await r.json(); if (!j.features) throw new Error(JSON.stringify(j).slice(0, 200)); return j; } catch (e) { if (k > 2) throw e; await new Promise((s) => setTimeout(s, 2000 * (k + 1))); }
}
async function pieces(set) { const out = []; for (let at = 0; ; at += PAGE) { const j = await page(set.type, at); for (const f of j.features) for (const p of f.geometry?.paths ?? []) out.push([p.map(([lon, lat]) => [Math.round(toX(lon)), Math.round(-toZ(lat))]), things(f.attributes, set), mayBeTrail(f.attributes.Name)]); if (!j.exceededTransferLimit) return out; } }

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const trails = JSON.parse(readFileSync(path(HERE, 'net-railtrails.json'), 'utf8')).lines.map((l) => Array.from({ length: l.length / 2 }, (_, i) => [l[2 * i], l[2 * i + 1]])), made = [];
  for (const s of SETS) {
    const all = await pieces(s), own = s.id === 'sharedpaths' ? all.filter(([p, , may]) => !may || !onTrail(p, trails)) : all; if (!own.length) throw new Error(`nothing came for ${s.name}`);
    if (own.length < all.length) console.log(`left to the rail trails: ${all.length - own.length} pieces, ${(all.reduce((t, [p]) => t + long(p), 0) - own.reduce((t, [p]) => t + long(p), 0)).toFixed()} m`);
    made.push({ id: s.id, name: s.name, color: s.color, group: 'Streets', wide: s.wide, ...(s.dash ? { dash: true } : {}), note: s.note(km(own.map(([p]) => p))), card: { k: `${s.k}, City of Kelowna`, one: '', many: '', say: s.say, from, ask }, ...whose(together(own)) });
  }
  const { keys = [] } = JSON.parse(readFileSync(path(HERE, 'meta.json'), 'utf8')); put(made, undefined, { keys: [...keys.filter((k) => k.name !== KEY.name), KEY] });
}
