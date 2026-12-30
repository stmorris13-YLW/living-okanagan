#!/usr/bin/env node
/**
 * Watersheds, as two layers of lines (web/src/live/overlays.ts): the land that drains into each creek which runs straight into the
 * Okanagan's lakes or river, and the divides between the great rivers: Okanagan, Shuswap, Kettle and their neighbours. From the
 * Freshwater Atlas of the Province. Run by hand, about once a year:
 *
 *   CITY=kelowna npx tsx cities/kelowna/bake/watersheds.mjs
 *
 * It writes two files into cities/kelowna/static/city/o/ and their lines in meta.json, and leaves the other overlays there alone.
 * Two watersheds that touch have the same ridge: it is drawn once. The Similkameen is left out of the first layer: most of it is off the map.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { CITY } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { join, withThese } from './cycling.mjs';
import { whose } from './overlays.mjs';

const B = CITY.bounds, WFS = 'https://openmaps.gov.bc.ca/geo/pub/wfs?', RIVER = '300-432687', APART = '380566', WITHIN = 20;
/** the creeks that run into the river of this code, or into a lake on it: one more number, and nothing after it */
export const straight = (code) => { const m = /^(\d{3}-\d{6})-(\d{6})(-000000)*$/.exec(code ?? ''); return !!m && m[1] === RIVER && m[2] !== '000000' && m[2] !== APART; };
const FWA = [['Province of British Columbia, Freshwater Atlas', 'https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-named-watersheds']];
export const SETS = [
  { id: 'watersheds', name: 'Watersheds of the creeks', color: '#2f9c95', type: 'WHSE_BASEMAPPING.FWA_NAMED_WATERSHEDS_POLY', fields: 'GNIS_NAME,FWA_WATERSHED_CODE,AREA_HA', where: ` AND FWA_WATERSHED_CODE LIKE '${RIVER}-______-000000%'`, keep: (p) => straight(p.FWA_WATERSHED_CODE), is: (p) => ({ n: p.GNIS_NAME, r: [p.GNIS_NAME, `${(p.AREA_HA / 100).toLocaleString('en-CA', { maximumFractionDigits: p.AREA_HA < 1000 ? 1 : 0 })} km² drain into it`] }), card: { k: 'Where the water parts', one: 'Edge of the land of ', many: '', say: 'Rain and snow that fall on the two sides of this line run down to different creeks.', from: FWA }, says: (n) => `the land that drains into each of ${n} creeks of the Okanagan` },
  { id: 'divides', name: 'Divides between the rivers', color: '#e0567a', type: 'WHSE_BASEMAPPING.FWA_WATERSHED_GROUPS_POLY', fields: 'WATERSHED_GROUP_NAME', where: '', keep: () => true, is: (p) => ({ n: p.WATERSHED_GROUP_NAME }), card: { k: 'Where the water parts between rivers', one: 'Edge of the land of the ', many: '', from: FWA }, says: () => 'where the water parts for the Okanagan, the Shuswap, the Kettle and their neighbours' },
];
/** Every stretch of these rings once, end to end where two and no more meet; what is off the map is left out */
export function edges(rings, inside) {
  return ridges(rings.map((r) => [r, null]), inside).map(([l]) => l);
}
/** The same, of rings that each belong to something, [[ring, what], ...]: gives [[line, [what lies on the one side, and on the other]], ...]. A line ends where its sides change. */
export function ridges(rings, inside) {
  const have = new Map(); for (const [r, what] of rings) for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], k = [a.join(), b.join()].sort().join(' '); if (a.join() === b.join() || !(inside(a) || inside(b))) continue; const e = have.get(k) ?? { l: [a, b], of: new Set() }; e.of.add(what); have.set(k, e); }
  const by = new Map(); for (const { l, of } of have.values()) { const k = [...of].map((q) => JSON.stringify(q)).sort().join(); if (!by.has(k)) by.set(k, { of: [...of], ls: [] }); by.get(k).ls.push(l); }
  return [...by.values()].flatMap(({ of, ls }) => join(ls).map((l) => [l, of]));
}
/** Fewer corners, none of those left out farther than `off` from the line (Douglas and Peucker). A ring is halved first */
export function thin(p, off) {
  if (p.length < 3) return p; const [a, b] = [p[0], p.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let far = -1, at = 0;
  for (let i = 1; i < p.length - 1; i++) { const t = L ? Math.max(0, Math.min(1, ((p[i][0] - a[0]) * (b[0] - a[0]) + (p[i][1] - a[1]) * (b[1] - a[1])) / L ** 2)) : 0, d = Math.hypot(p[i][0] - a[0] - t * (b[0] - a[0]), p[i][1] - a[1] - t * (b[1] - a[1])); if (d > far) { far = d; at = i; } }
  return far <= off ? [a, b] : [...thin(p.slice(0, at + 1), off).slice(0, -1), ...thin(p.slice(at), off)];
}
async function ask(s) {
  const q = new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', typeName: 'pub:' + s.type, outputFormat: 'application/json', srsName: 'EPSG:4326', propertyName: 'GEOMETRY,' + s.fields, CQL_FILTER: `BBOX(GEOMETRY,${B.west},${B.south},${B.east},${B.north},'EPSG:4326')${s.where}` });
  for (let k = 0; ; k++) try { const r = await fetch(WFS + q, { signal: AbortSignal.timeout(120e3), headers: { 'user-agent': 'open-data-client/1.0' } }), j = await r.json(); if (j.numberMatched !== j.features.length) throw new Error(`${j.features.length} of ${j.numberMatched} came`); return j.features.filter((f) => s.keep(f.properties)); } catch (e) { if (k > 2) throw e; await new Promise((ok) => setTimeout(ok, 2000 * (k + 1))); }
}
const rings = (g) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat()), local = ([lon, lat]) => [Math.round(toX(lon)), Math.round(-toZ(lat))];

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = new URL('../static/city/o/', import.meta.url), at = new URL('meta.json', dir), these = [], box = { w: toX(B.west), e: toX(B.east), s: -toZ(B.south), n: -toZ(B.north) }, inside = ([x, n]) => x >= box.w && x <= box.e && n >= box.s && n <= box.n;
  for (const s of SETS) {
    const l = await ask(s); if (!l.length) throw new Error(`nothing came for ${s.name}`); const things = new Map(), lines = [], who = ridges(l.flatMap((f) => { const q = s.is(f.properties), k = JSON.stringify(q), one = things.get(k) ?? q; things.set(k, one); return rings(f.geometry).map((r) => [r.map(local), one]); }), inside).map(([p, of]) => [thin(p, WITHIN), of]); for (const [p] of who) lines.push(p); const { who: whos, list } = whose(who);
    writeFileSync(new URL(s.id + '.json', dir), JSON.stringify({ lines: lines.map((p) => p.flat()), who: whos, list }) + '\n'); these.push({ id: s.id, name: s.name, color: s.color, group: 'Nature', note: s.says(l.length), card: s.card }); console.log(s.name, `${l.length} areas, ${lines.length} lines, ${lines.reduce((t, p) => t + p.length, 0)} corners`);
  }
  const meta = withThese(JSON.parse(readFileSync(at, 'utf8')), these), hash = createHash('sha256'); for (const o of meta.overlays) hash.update(readFileSync(new URL(o.id + '.json', dir)));   // what the page asks by, so that no old copy of a file is kept
  writeFileSync(at, JSON.stringify({ ...meta, v: hash.digest('hex').slice(0, 10) }, null, 1) + '\n');
}
