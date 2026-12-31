#!/usr/bin/env node
/**
 * Where one can ride a bicycle, a layer to each kind: lanes apart from the traffic, paths shared with people on foot, paved and not,
 * painted lanes, and streets shared with the cars (web/src/live/overlays.ts). From the open lists of the City of Kelowna ("Active
 * Transportation Existing") and the City of Penticton ("Street Bike Lane", only what exists), and for Vernon the paths that Statistics
 * Canada has of it. Where they were found, and what they leave out: docs/CYCLING-SOURCES.md. Run by hand, about once a year, and after
 * network.mjs, whose rail trails it goes by:
 *
 *   CITY=kelowna npx tsx cities/kelowna/bake/cycling.mjs
 *
 * It writes five files into cities/kelowna/static/city/o/, their lines in meta.json and the key to them, and leaves the rest there alone.
 * Each list ends at its city's limits. Kelowna's has a line to each side of a road that has lanes on both, so its kilometres are not those of
 * roads. The rail trails are layers of their own and lead on to the next towns, so what the lists have of them is left out here,
 * by where it lies and not by its name: north of the airport the trail runs along what the City calls Airport Way.
 */
import { readFileSync } from 'node:fs';
import { join as path } from 'node:path';
import { pathToFileURL } from 'node:url';
import { toX, toZ } from '../../../shared/geo.ts';
import { HERE, long, put, whose } from './overlays.mjs';

const API = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline/OpenData_Transportation/MapServer/0', PAGE = 2000;
/** Whose lists they are. */
const TOWNS = {
  kelowna: { of: 'City of Kelowna', from: [['City of Kelowna, open data', 'https://opendata.kelowna.ca/']], ask: 'https://www.kelowna.ca/roads-transportation/active-transportation/bicycling/bike-routes-safety-tips' },
  penticton: { of: 'City of Penticton', from: [['City of Penticton, open data', 'https://www.arcgis.com/home/item.html?id=a083f8d8cb004932abab4406b28994bd']], ask: 'https://www.penticton.ca/city-services/transportation/active-transportation' },
  vernon: { of: 'City of Vernon', from: [['Statistics Canada, from the City of Vernon', 'https://www.arcgis.com/home/item.html?id=a23eccc8256f4111a21caf4b45311eed']] },
};
const PENTICTON = 'https://services1.arcgis.com/ZMQyarkhNAnn8lip/arcgis/rest/services/Transportation_PRD/FeatureServer', STATCAN = 'https://services.arcgis.com/wjcPoefzjpzCgffS/arcgis/rest/services/CycleNetwork_2025_gdb/FeatureServer/0';
const NOT = 'Whether it is safe, steep or cleared of snow is not told here.';
/** In the order of the key: from what keeps most away from cars to what keeps least. `plain` is what a line without a name is called. */
export const SETS = [
  { id: 'cycletracks', name: 'Cycling: lanes apart from traffic', color: '#1f5fd6', wide: 5, type: 'Cycle Track', penticton: 'Separate Bicycle Lane', vernon: 'cycle_track', plain: 'Bike lane apart from traffic', k: 'Bike lane apart from traffic', say: `A lane with something between it and the cars. ${NOT}`, note: (n) => `${n.kelowna} km in Kelowna, ${n.penticton} in Penticton, under 1 in Vernon` },
  { id: 'sharedpaths', name: 'Cycling: paved shared paths', color: '#d48cf0', wide: 3.6, type: 'Shared-Use Pathway, Paved', vernon: 'multi_use_path', plain: 'Path for walking and cycling', k: 'Paved path for walking and cycling', say: `A paved path away from the road or beside it, shared by both. ${NOT}`, note: (n) => `${n.kelowna} km in Kelowna, ${n.vernon} in Vernon, without the rail trails, which are a layer of their own` },
  { id: 'unpavedpaths', name: 'Cycling: unpaved shared paths', color: '#e8c9f5', wide: 3, dash: true, type: 'Shared-Use Pathway, Unpaved', vernon: 'gravel_trail', plain: 'Unpaved path for walking and cycling', k: 'Unpaved path for walking and cycling', say: `A path of gravel or earth, shared by both. ${NOT}`, note: (n) => `${n.kelowna} km in Kelowna, ${n.vernon} in Vernon, without the rail trails` },
  { id: 'bikelanes', name: 'Cycling: painted lanes', color: '#e08a3c', wide: 1.8, type: 'Bike Lane', penticton: 'Standard Bicycle', plain: 'Painted bike lane', k: 'Painted bike lane', say: `A lane painted on the road, beside the cars. ${NOT}`, note: (n) => `${n.kelowna} km in Kelowna, each side of a road counted; ${n.penticton} in Penticton, each road once; Vernon’s are not drawn` },
  { id: 'sharedstreets', name: 'Cycling: streets shared with cars', color: '#c2b83a', wide: 1.5, dash: true, penticton: 'Shared Bicycle Lane', plain: 'Street shared with cars', k: 'Street shared with cars', say: `A street on the City’s list of bike lanes where bicycles and cars share the lane. ${NOT}`, note: (n) => `${n.penticton} km; Penticton only` },
];
/** The key on the map, with the rail trails after them. */
export const KEY = { name: 'By bicycle', ids: [...SETS.map((s) => s.id), 'net-railtrails'], missing: 'Not drawn, but there: Vernon’s lanes on streets, Penticton’s paths, and all of West Kelowna. For other towns no list was found. Each city’s list ends at its limits; only the rail trails go on. Nothing here says whether a route is safe.' };

const WORDS = { RD: 'Road', ST: 'Street', AVE: 'Avenue', DR: 'Drive', CR: 'Crescent', CT: 'Court', BLVD: 'Boulevard', HWY: 'Highway', N: 'North', S: 'South', E: 'East', W: 'West', KLO: 'KLO', GEID: 'GEID' };
/** names that the list writes in its own way; '' is no name but a word for what it is */
const OWN = { PATH: '', TRAIL: '', RAMP: '', OVERPASS: '', LANEWAY: '', 'SUMMITT DR': 'Summit Drive', 'DEHART RD': 'DeHart Road', 'GEID FLUMETRAIL': 'GEID Flume Trail', 'MISSION GREENWAY': 'Mission Creek Greenway', 'RUTLAND NEIGHBOURHOOD BIKEWAYS': 'Rutland neighbourhood bikeways' };
/** "MCCURDY RD E" as one reads it: "McCurdy Road East" */
export function named(s) {
  const n = (s ?? '').trim().toUpperCase(); if (n in OWN) return OWN[n];
  return n.split(/\s+/).filter(Boolean).map((w, i) => (i && WORDS[w]) || (w in WORDS && WORDS[w] === w ? w : w === 'HWY' ? WORDS.HWY : w[0] + w.slice(1).toLowerCase()).replace(/^Mc([a-z])/, (_, c) => 'Mc' + c.toUpperCase())).join(' ');
}
/** What a line is, for its card: its street, and what the City says of it. The year is 0 where nobody wrote it down. */
export function things(a, set) {
  const n = named(a.Name) || set.plain, out = []; if (a.AT_Primary === 'Yes') out.push({ n, r: ['Network', 'part of the City’s primary network, its backbone'] }); if (a.Year_Built > 1900) out.push({ n, r: ['Built', String(a.Year_Built)] }); return out.length ? out : [{ n }];
}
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

/** The part of a line from one share of its length to another. */
export function part(p, a, b) {
  const all = long(p), out = []; let at = 0; const on = (i, d) => { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), f = l ? d / l : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]; };
  for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), s = a * all, e = b * all; if (at + l >= s && at <= e) { if (!out.length) out.push(on(i, Math.max(0, s - at))); out.push(at + l > e ? on(i, e - at) : p[i]); } at += l; } return out;
}
/** Penticton measures its lanes in metres along a route, and tells the names of the streets on it the same way: so a lane is cut where the street changes its name. `n` is null where the City has no name for it. */
export function streets(lane, names) {
  const [a, b] = [lane.FROMMEASURE, lane.TOMEASURE], l = names.filter((q) => q.ROUTEID === lane.ROUTEID && Math.min(b, q.TOMEASURE) - Math.max(a, q.FROMMEASURE) > 1).sort((p, q) => p.FROMMEASURE - q.FROMMEASURE), out = [];
  for (const q of l) { const s = Math.max(a, q.FROMMEASURE), e = Math.min(b, q.TOMEASURE), n = named(q.ROADNAME), last = out.at(-1); if (last && last.n === n) last.to = (e - a) / (b - a); else out.push({ n, from: (s - a) / (b - a), to: (e - a) / (b - a) }); }
  if (!out.length) return [{ n: null, from: 0, to: 1 }]; out[0].from = 0; out.at(-1).to = 1; for (let i = 1; i < out.length; i++) out[i].from = out[i - 1].to; return out;
}

async function ask(url, q) {
  for (let k = 0; ; k++) try { const r = await fetch(`${url}/query?${new URLSearchParams({ f: 'json', outSR: '4326', geometryPrecision: '6', ...q })}`, { signal: AbortSignal.timeout(60e3), headers: { 'user-agent': 'open-data-client/1.0' } }), j = await r.json(); if (!j.features) throw new Error(JSON.stringify(j).slice(0, 200)); if (j.exceededTransferLimit && q.resultOffset === undefined) throw new Error('more than one answer holds: ' + url); return j; } catch (e) { if (k > 2) throw e; await new Promise((s) => setTimeout(s, 2000 * (k + 1))); }
}
const metres = (paths) => (paths ?? []).map((p) => p.map(([lon, lat]) => [toX(lon), -toZ(lat)])), whole = (p) => p.map((q) => q.map(Math.round));
/** What each town's list has of a kind: [[line, [thing, ...]], ...] */
const LISTS = {
  async kelowna(set) {
    const out = []; if (!set.type) return out;
    for (let at = 0; ; at += PAGE) { const j = await ask(API, { where: `FacilityType='${set.type}'`, outFields: 'OBJECTID,Name,Year_Built,AT_Primary', orderByFields: 'OBJECTID', maxAllowableOffset: '0.000005', resultOffset: String(at), resultRecordCount: String(PAGE) }); for (const f of j.features) for (const p of metres(f.geometry?.paths)) out.push([whole(p), things(f.attributes, set)]); if (!j.exceededTransferLimit) return out; }
  },
  async penticton(set) {
    if (!set.penticton) return []; const j = await ask(PENTICTON + '/822', { where: `PROPEXIST='Existing' AND LANETYPE='${set.penticton}'`, outFields: 'ROUTEID,FROMMEASURE,TOMEASURE', orderByFields: 'OBJECTID' }), ids = [...new Set(j.features.map((f) => f.attributes.ROUTEID))];
    const names = (await ask(PENTICTON + '/810', { where: `ROUTEID IN (${ids.map((i) => `'${i}'`)})`, outFields: 'ROUTEID,FROMMEASURE,TOMEASURE,ROADNAME', returnGeometry: 'false' })).features.map((f) => f.attributes);
    return j.features.flatMap((f) => { const l = metres(f.geometry?.paths); if (l.length !== 1) throw new Error(`a lane in ${l.length} pieces: its street cannot be told`); const on = streets(f.attributes, names); if (on.some((q) => q.n === null)) throw new Error(`no street for ${f.attributes.ROUTEID}`); return l.flatMap((p) => on.map((q) => [whole(part(p, q.from, q.to)), [{ n: q.n || set.plain, of: 'penticton' }]])); });
  },
  async vernon(set) { return set.vernon ? (await ask(STATCAN, { where: `municipality='Vernon' AND province_territory='bc' AND canbics_class='${set.vernon}'`, outFields: 'OBJECTID', orderByFields: 'OBJECTID' })).features.flatMap((f) => { const l = metres(f.geometry?.paths); if (!l.length) throw new Error(`a path of Vernon without a shape: ${f.attributes.OBJECTID}`); return l.map((p) => [whole(p), [{ n: set.plain, of: 'vernon' }]]); }) : []; },
};
const total = (l) => l.reduce((t, [p]) => t + long(p), 0);

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const trails = JSON.parse(readFileSync(path(HERE, 'net-railtrails.json'), 'utf8')).lines.map((l) => Array.from({ length: l.length / 2 }, (_, i) => [l[2 * i], l[2 * i + 1]])), made = [];
  for (const s of SETS) {
    const own = [], n = {}, towns = Object.keys(TOWNS).filter((t) => s[t === 'kelowna' ? 'type' : t]);
    for (const t of towns) {
      const all = await LISTS[t](s), l = s.id === 'sharedpaths' || (t === 'vernon' && s.id === 'unpavedpaths') ? all.filter(([p]) => !onTrail(p, trails)) : all; if (!l.length) throw new Error(`nothing came for ${s.name}, ${t}`);
      n[t] = Math.round(total(l) / 1000); own.push(...l); console.log(`${s.id}, ${t}: ${all.length} pieces, ${(total(all) / 1000).toFixed(1)} km${l.length < all.length ? `; left to the rail trails: ${all.length - l.length}, ${(total(all) - total(l)).toFixed()} m` : ''}`);
    }
    const card = (t) => ({ k: `${s.k}, ${TOWNS[t].of}`, from: TOWNS[t].from, ask: TOWNS[t].ask }), [first, ...rest] = towns;
    made.push({ id: s.id, name: s.name, color: s.color, group: 'Streets', wide: s.wide, ...(s.dash ? { dash: true } : {}), note: s.note(n), card: { one: '', many: '', say: s.say, ...card(first), ...(rest.length ? { of: Object.fromEntries(rest.map((t) => [t, { ...card(t), ask: TOWNS[t].ask ?? '' }])) } : {}) }, ...whose(together(own)) });
  }
  const { keys = [] } = JSON.parse(readFileSync(path(HERE, 'meta.json'), 'utf8')); put(made, undefined, { keys: [...keys.filter((k) => k.name !== KEY.name), KEY] });
}
