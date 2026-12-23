#!/usr/bin/env node
/**
 * Every wildfire mapped on the land around Okanagan Lake, by the year it burned, for the page to play through
 * (web/src/live/burned.ts). From the BC Wildfire Service's fire perimeters, past and present. Run by hand after a fire season:
 *
 *   CITY=kelowna npx tsx cities/kelowna/bake/burned.mjs
 *
 * It writes cities/kelowna/static/city/burned.json, which is kept with the code. Outlines are drawn to about 45 m.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { toX, toZ } from '../../../shared/geo.ts';
import { CITY } from '../../../shared/city.ts';

const B = CITY.bounds, WFS = 'https://openmaps.gov.bc.ca/geo/pub/ows?service=WFS&version=2.0.0&request=GetFeature&outputFormat=json&srsName=EPSG:4326&count=5000', TOL = 45, STEP = 5;
/** names for the ones people remember: past perimeters carry numbers only. Each was checked against its year, place and size.
 *  This season's come with their own, from the list of incidents. */
const NAMES = { K50087: 'Garnet', K50628: 'Okanagan Mountain Park', K50720: 'Terrace Mountain', K61884: 'White Rock Lake', K51794: 'Thomas Creek', K52767: 'McDougall Creek' };
async function get(layer, all) {
  const type = 'pub:WHSE_LAND_AND_NATURAL_RESOURCE.' + layer;
  for (let k = 0; ; k++) try {
    const r = await fetch(`${WFS}&typeNames=${type}${all ? '' : `&bbox=${B.south},${B.west},${B.north},${B.east},urn:ogc:def:crs:EPSG::4326`}`, { signal: AbortSignal.timeout(90e3), headers: { 'user-agent': 'open-data-client/1.0' } });
    if (!r.ok) throw new Error('HTTP ' + r.status); return (await r.json()).features;
  } catch (e) { if (k > 2) throw e; await new Promise((ok) => setTimeout(ok, 3000)); }
}
/** Douglas and Peucker: the points a line cannot do without */
function thin(p, tol) {
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const todo = [[0, p.length - 1]];
  while (todo.length) { const [a, b] = todo.pop(), dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], L = Math.hypot(dx, dy); let far = 0, at = -1; for (let i = a + 1; i < b; i++) { const d = L ? Math.abs((p[i][0] - p[a][0]) * dy - (p[i][1] - p[a][1]) * dx) / L : Math.hypot(p[i][0] - p[a][0], p[i][1] - p[a][1]); if (d > far) { far = d; at = i; } } if (far > tol) { keep[at] = 1; todo.push([a, at], [at, b]); } }
  return p.filter((_, i) => keep[i]);
}
/** a ring as whole metres east and south of the centre, the first point and then steps, in fives of metres */
function ring(c) {
  const p = c.map(([lon, lat]) => [toX(lon), toZ(lat)]), half = p.length >> 1, l = [...thin(p.slice(0, half + 1), TOL), ...thin(p.slice(half), TOL).slice(1, -1)].map((q) => q.map((v) => Math.round(v / STEP))), out = []; let x = 0, z = 0;
  for (const [a, b] of l) { if (out.length && a === x && b === z) continue; out.push(a - x, b - z); x = a; z = b; } return out.length >= 6 ? out : null;
}
const [past, now, list] = await Promise.all([get('PROT_HISTORICAL_FIRE_POLYS_SP'), get('PROT_CURRENT_FIRE_POLYS_SP'), get('PROT_CURRENT_FIRE_PNTS_SP', true)]), by = new Map(), told = new Map(list.map((f) => [f.properties.FIRE_NUMBER, f.properties]));
for (const f of now) { const t = told.get(f.properties.FIRE_NUMBER); if (!t) continue; f.properties.FIRE_CAUSE ??= t.FIRE_CAUSE; const n = String(t.INCIDENT_NAME ?? '').trim(); if (f.properties.FIRE_SIZE_HECTARES > 100 && n && !/\d/.test(n)) NAMES[f.properties.FIRE_NUMBER] = n; }
for (const f of [...past, ...now]) {
  const p = f.properties, y = +p.FIRE_YEAR, ha = +(p.FIRE_SIZE_HECTARES ?? p.CURRENT_SIZE), g = f.geometry; if (!g || !(y > 1900) || !(ha > 0)) continue;
  const key = y + ':' + p.FIRE_NUMBER, r = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((poly) => poly.map(ring)).filter((poly) => poly[0]).map((poly) => poly.filter(Boolean)); if (!r.length) continue;
  const was = by.get(key); if (was) { was.p.push(...r); was.ha = Math.max(was.ha, Math.round(ha)); continue; }
  by.set(key, { y, ha: Math.max(1, Math.round(ha)), ...(NAMES[p.FIRE_NUMBER] ? { n: NAMES[p.FIRE_NUMBER] } : {}), ...(/lightning/i.test(p.FIRE_CAUSE ?? '') ? { c: 'lightning' } : /person/i.test(p.FIRE_CAUSE ?? '') ? { c: 'people' } : {}), p: r });
}
const fires = [...by.values()].sort((a, b) => a.y - b.y || b.ha - a.ha), dir = new URL('../static/city/', import.meta.url); mkdirSync(dir, { recursive: true });
const text = JSON.stringify({ step: STEP, from: fires[0].y, to: new Date().getUTCFullYear(), credit: 'BC Wildfire Service', url: 'https://catalogue.data.gov.bc.ca/dataset/fire-perimeters-historical', fires });
writeFileSync(new URL('burned.json', dir), text.replace(/\},\{"y"/g, '},\n{"y"') + '\n');
console.log(`${fires.length} fires, ${fires[0].y} to ${fires.at(-1).y}, ${Math.round(text.length / 1024)} kB, ${fires.reduce((s, f) => s + f.p.flat(1).reduce((a, r) => a + r.length / 2, 0), 0)} points, named: ${fires.filter((f) => f.n).map((f) => `${f.n} ${f.y}`).join(', ')}`);
