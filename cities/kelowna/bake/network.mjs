#!/usr/bin/env node
/**
 * How the valley connects: highways, the buses between its towns, rail trails and airports, as layers that can be switched on over
 * the city (web/src/live/overlays.ts), beside those of pipes.mjs. Run by hand, when a timetable ends or a new one begins:
 *
 *   CITY=kelowna npx tsx cities/kelowna/bake/network.mjs
 *
 * Highways and airports are the Province's (Open Government Licence - British Columbia), the buses BC Transit's three timetables of
 * this valley, which share route numbers and are never mixed. The rail trails are the ones the map has already: they are copied, not
 * made again. Beside the layers it writes network.json: every route, and how many buses a day go from one town to another.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join as path } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CITY } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { csv } from '../../../server/src/core/adapter.ts';
import { unzip } from '../../../server/src/adapters/transit/_gtfs.ts';
import { HERE, join, km, long, put, whose } from './overlays.mjs';

/** An ordinary day of each kind, after the holidays. The timetables have to reach them, and like days have to have as many buses. */
export const DAYS = { weekday: '20270113', saturday: '20270116', sunday: '20270117' };
const SYSTEMS = [
  { id: 'net-bus-kelowna', feed: 'bct', name: 'Buses between towns: Kelowna Regional', color: '#e0a526' },
  { id: 'net-bus-vernon', feed: 'bct-vernon', name: 'Buses between towns: Vernon Regional', color: '#d977c0' },
  { id: 'net-bus-south', feed: 'bct-south-okanagan', name: 'Buses between towns: South Okanagan', color: '#5ab0f2' },
];
const TOWNS = ['Armstrong', 'Vernon', 'Coldstream', 'Lumby', 'Lake Country', 'Kelowna', 'West Kelowna', 'Peachland', 'Summerland', 'Penticton', 'Okanagan Falls', 'Enderby'];
/** a village without a boundary of its own: its middle, and how far it reaches in metres */
const VILLAGES = [{ name: 'Naramata', at: [toX(-119.594), -toZ(49.597)], r: 2500 }];
const AIRPORT = /^(Kelowna Airport|Airport 5610 block|5600 Blk Airport Way)$/;
const local = ([lon, lat]) => [toX(lon), -toZ(lat)];
const B = CITY.bounds, [W, S] = local([B.west, B.south]), [E, N] = local([B.east, B.north]);

/** The parts of a line inside a box, cut at its edge. */
export function inside(p, [w, s, e, n] = [W, S, E, N]) {
  const out = []; let run = [];
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], dx = p[i][0] - ax, dy = p[i][1] - ay; let t0 = 0, t1 = 1;
    for (const [d, q] of [[-dx, ax - w], [dx, e - ax], [-dy, ay - s], [dy, n - ay]]) if (!d) { if (q < 0) t0 = 2; } else if (d < 0) t0 = Math.max(t0, q / d); else t1 = Math.min(t1, q / d);
    if (t0 >= t1) { if (run.length) out.push(run); run = []; continue; }
    if (t0 > 0 || !run.length) { if (run.length) out.push(run); run = [[ax + dx * t0, ay + dy * t0]]; } run.push([ax + dx * t1, ay + dy * t1]); if (t1 < 1) { out.push(run); run = []; }
  }
  if (run.length) out.push(run); return out;
}
/** A line with points no more than `step` apart. */
const dense = (p, step) => p.flatMap((q, i) => { if (!i) return [q]; const [a, b] = p[i - 1], k = Math.max(1, Math.ceil(Math.hypot(q[0] - a, q[1] - b) / step)); return Array.from({ length: k }, (_, j) => [a + ((q[0] - a) * (j + 1)) / k, b + ((q[1] - b) * (j + 1)) / k]); });
/** Douglas and Peucker: a line without the points that lie within `tol` of it. */
export function thin(p, tol) {
  if (p.length < 3) return p; const [a, b] = [p[0], p.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let at = 0, far = tol;
  for (let i = 1; i < p.length - 1; i++) { const f = l2 ? Math.min(1, Math.max(0, ((p[i][0] - a[0]) * dx + (p[i][1] - a[1]) * dy) / l2)) : 0, d = Math.hypot(a[0] + dx * f - p[i][0], a[1] + dy * f - p[i][1]); if (d > far) { far = d; at = i; } }
  return at ? [...thin(p.slice(0, at + 1), tol).slice(0, -1), ...thin(p.slice(at), tol)] : [a, b];
}
/** Knows what lies within `r` metres of the lines it was given. */
export function near(r) {
  const cells = new Map(), key = (x, y) => Math.floor(x / r) + ',' + Math.floor(y / r);
  return { add(p) { for (const q of dense(p, r / 4)) { const k = key(...q), c = cells.get(k); if (c) c.push(q); else cells.set(k, [q]); } },
    has([x, y]) { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (cells.get(key(x + i * r, y + j * r))?.some((q) => Math.hypot(q[0] - x, q[1] - y) <= r)) return true; return false; } };
}
/** What of these lines is not within `r` of `seen`, in runs of at least `least` metres, each carried on to where it meets what is there. */
export function apart(lines, r, seen = near(r), least = 150, grow = true) {
  const out = [];
  for (const line of lines) {
    const p = dense(line, 10), free = p.map((q) => !seen.has(q)); let from = -1;
    for (let i = 0; i <= p.length; i++) if (free[i]) { if (from < 0) from = i; } else if (from >= 0) { const run = p.slice(Math.max(0, from - 1), i + 1); if (long(run) >= least) out.push(run); from = -1; }
    if (grow) seen.add(line);
  }
  return out;
}
/** Each road once: the longest line whole, and of the others what runs elsewhere. */
export const once = (lines, r = 40) => tidy(apart([...lines].sort((a, b) => long(b) - long(a)), r));
/** Each of these lines cut where the things that run along it change: `along` is [thing, near(...)] for each. A change of less than `least` metres is a crossing or a corner, and counts as none. Gives [[line, [thing, ...]], ...]. */
export function sorted(lines, along, least = 400) {
  const out = [];
  for (const line of lines) {
    const p = dense(line, 25), at = p.map((q) => along.flatMap(([, n], i) => (n.has(q) ? [i] : [])).join()); let runs = [];
    at.forEach((k, i) => { if (runs.at(-1)?.k === k) runs.at(-1).to = i; else runs.push({ k, from: i, to: i }); });
    // the shortest run goes into the longer of its neighbours, until none is too short
    const len = (r) => long(p.slice(r.from, r.to + 1)); for (;;) { const short = runs.length > 1 ? runs.map((r, i) => [r.k ? len(r) : -1, i]).filter(([l]) => l < least).sort((a, b) => a[0] - b[0])[0] : null; if (!short) break; const i = short[1], a = runs[i - 1], b = runs[i + 1], into = !b || (a && len(a) >= len(b)) ? a : b; into.from = Math.min(into.from, runs[i].from); into.to = Math.max(into.to, runs[i].to); runs.splice(i, 1); runs = runs.reduce((l, r) => { if (l.at(-1)?.k === r.k) l.at(-1).to = r.to; else l.push(r); return l; }, []); }
    for (const r of runs) { const q = p.slice(r.from, Math.min(p.length, r.to + 2)); if (q.length > 1) out.push([thin(q, 4).map((c) => c.map(Math.round)), r.k ? r.k.split(',').map((i) => along[i][0]) : []]); }
  }
  return out;
}
/** Every line runs the way the lines before it run where it lies beside them, and north or else east where there are none: so "a place to the right" is the same side for all that share a road. */
export function alike(groups, r = 60) {
  const cells = new Map(), key = (x, y) => Math.floor(x / r) + ',' + Math.floor(y / r);
  for (const g of groups) for (const l of g) {
    const p = dense(l[0], 25); let same = 0;
    for (let i = 1; i < p.length; i++) { const [x, y] = p[i], dx = x - p[i - 1][0], dy = y - p[i - 1][1]; let best = null, d = r; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const c of cells.get(key(x + a * r, y + b * r)) ?? []) { const e = Math.hypot(c[0] - x, c[1] - y); if (e < d) { d = e; best = c; } } if (best) same += dx * best[2] + dy * best[3]; }
    const [a, b] = [l[0][0], l[0].at(-1)], dx = b[0] - a[0], dy = b[1] - a[1]; if (same ? same < 0 : Math.abs(dy) >= Math.abs(dx) ? dy < 0 : dx < 0) { l[0].reverse(); p.reverse(); }
    for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 1, c = [...p[i], (p[i][0] - p[i - 1][0]) / d, (p[i][1] - p[i - 1][1]) / d], k = key(c[0], c[1]); if (cells.has(k)) cells.get(k).push(c); else cells.set(k, [c]); }
  }
}
const tidy = (lines) => lines.map((p) => thin(p, 4).map((q) => q.map(Math.round)));

const within = ([x, y], rings) => { let is = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) is = !is; return is; };
/** a place where buses wait for one another, by the name of its stops */
const HUB = /^(.*?\b(?:Exch(?:ange)?|Transit Centre))\b/;
/** One system's timetable, as text files by name, with what is asked of it on a day: { weekday: '20270113', ... }. */
export function timetable(files, townOf, days = DAYS) {
  const rows = (f) => csv(files[f] ?? ''), info = rows('feed_info.txt')[0], routes = new Map(rows('routes.txt').map((r) => [r.route_id, r])), runs = new Map();
  for (const r of rows('calendar.txt')) for (const d of Object.values(days)) { const name = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][new Date(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}T12:00:00Z`).getUTCDay()]; if (r[name] === '1' && r.start_date <= d && r.end_date >= d) runs.set(d, (runs.get(d) ?? new Set()).add(r.service_id)); }
  for (const r of rows('calendar_dates.txt')) { const s = runs.get(r.date) ?? new Set(); if (r.exception_type === '1') s.add(r.service_id); else s.delete(r.service_id); runs.set(r.date, s); }
  const stops = new Map(rows('stops.txt').map((r) => { const at = local([+r.stop_lon, +r.stop_lat]); return [r.stop_id, { at, town: townOf(at), name: r.stop_name }]; })), calls = new Map(), shapes = new Map();
  for (const r of rows('stop_times.txt')) { const l = calls.get(r.trip_id); if (l) l.push([+r.stop_sequence, r.stop_id]); else calls.set(r.trip_id, [[+r.stop_sequence, r.stop_id]]); }
  for (const r of rows('shapes.txt')) { const l = shapes.get(r.shape_id), q = [+r.shape_pt_sequence, local([+r.shape_pt_lon, +r.shape_pt_lat])]; if (l) l.push(q); else shapes.set(r.shape_id, [q]); }
  const hubs = new Map(), trips = rows('trips.txt').map((t) => {
    const at = (calls.get(t.trip_id) ?? []).sort((a, b) => a[0] - b[0]).map(([, id]) => stops.get(id)).filter(Boolean), pairs = new Set();
    at.forEach((a, i) => { for (const b of at.slice(i + 1)) if (a.town && b.town && a.town !== b.town) pairs.add(`${a.town}>${b.town}`); });
    for (const s of at) { const h = HUB.exec(s.name)?.[1]; if (h && s.town) { const k = h.replace(/Exch$/, 'Exchange'), e = hubs.get(k) ?? { town: s.town, at: [], routes: new Set() }; if (!e.at.includes(s.at)) e.at.push(s.at); e.routes.add(t.route_id); hubs.set(k, e); } }
    return { route: t.route_id, shape: t.shape_id, service: t.service_id, pairs: [...pairs], air: at.some((s) => AIRPORT.test(s.name)) };
  });
  return { hubs, from: info?.feed_start_date, to: info?.feed_end_date, routes, on: (day) => { const s = runs.get(day) ?? new Set(); return trips.filter((t) => s.has(t.service)); }, dates: [...runs.keys()].sort(), line: (id) => (shapes.get(id) ?? []).sort((a, b) => a[0] - b[0]).map(([, q]) => q) };
}
/** The routes of a system that join towns, both ways, and their trips on each day. A single school trip is not one of them. */
export function between(t, days = DAYS) {
  const on = Object.fromEntries(Object.entries(days).map(([k, d]) => [k, t.on(d)])), out = [];
  for (const [id, r] of t.routes) {
    const all = Object.values(on).flat().filter((x) => x.route === id), pairs = new Set(all.flatMap((x) => x.pairs)); if (![...pairs].some((p) => pairs.has(p.split('>').reverse().join('>')))) continue;
    out.push({ id, number: r.route_short_name, name: r.route_long_name, trips: Object.fromEntries(Object.keys(days).map((k) => [k, on[k].filter((x) => x.route === id).length])), towns: [...new Set([...pairs].flatMap((p) => p.split('>')))] });
  }
  return out;
}

const HEADERS = { 'user-agent': 'open-data-client/1.0' };
async function get(url, as) { for (let k = 0; ; k++) try { const r = await fetch(url, { signal: AbortSignal.timeout(90e3), headers: HEADERS }); if (!r.ok) throw new Error('HTTP ' + r.status); return as === 'json' ? await r.json() : Buffer.from(await r.arrayBuffer()); } catch (e) { if (k > 2) throw new Error(`${url}: ${e.message}`); await new Promise((ok) => setTimeout(ok, 2000)); } }
async function province(set, box = B) {
  const q = new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', outputFormat: 'json', srsName: 'EPSG:4326', typeNames: 'pub:' + set, bbox: `${box.west},${box.south},${box.east},${box.north},EPSG:4326` });
  const j = await get('https://openmaps.gov.bc.ca/geo/pub/ows?' + q, 'json'); if (!j.features?.length || j.numberMatched > j.features.length) throw new Error(`${set}: ${j.features?.length} of ${j.numberMatched}`); return j.features;
}
const day = (d) => new Date(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}T12:00:00Z`).toLocaleDateString('en-CA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/^(\w+) (\d+), (\d+)$/, '$2 $1 $3');

async function main() {
  const asked = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const roads = (await province('WHSE_IMAGERY_AND_BASE_MAPS.MOT_HIGHWAY_PROFILES_SP')).filter((f) => f.properties.HIGHWAY_NUMBER), numbers = [...new Set(roads.map((f) => f.properties.HIGHWAY_NUMBER))].sort((a, b) => parseInt(a) - parseInt(b) || (a < b ? -1 : 1));
  // each side of a divided highway is a line of its own there: one is enough
  const highways = numbers.flatMap((n) => once(join(roads.filter((f) => f.properties.HIGHWAY_NUMBER === n).flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates)).map((c) => c.map((q) => local(q).map(Math.round)))).flatMap((p) => inside(p))).map((p) => [p, [{ n }]]));
  const reserves = (await province('WHSE_ADMIN_BOUNDARIES.ADM_INDIAN_RESERVES_BANDS_SP')).map((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat().map((r) => r.map(local)));
  const airports = (await province('WHSE_IMAGERY_AND_BASE_MAPS.GSR_AIRPORTS_SVW')).map((f) => f.properties).filter((p) => p.DESCRIPTION === 'airport'), updated = airports.map((p) => p.DATE_UPDATED.slice(0, 10).replaceAll('-', '')).sort().at(-1);
  const wide = { west: B.west - 0.3, south: B.south - 0.3, east: B.east + 0.3, north: B.north + 0.3 }, bounds = (await province('WHSE_LEGAL_ADMIN_BOUNDARIES.ABMS_MUNICIPALITIES_SP', wide)).map((f) => ({ name: f.properties.ADMIN_AREA_ABBREVIATION, rings: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat().map((r) => r.map(local)) })).filter((t) => TOWNS.includes(t.name));
  const gone = TOWNS.filter((n) => !bounds.some((t) => t.name === n)); if (gone.length) throw new Error('no boundary: ' + gone);
  const townOf = (q) => bounds.find((t) => within(q, t.rings))?.name ?? VILLAGES.find((v) => Math.hypot(q[0] - v.at[0], q[1] - v.at[1]) < v.r)?.name;

  const systems = await Promise.all(SYSTEMS.map(async (s) => { const feed = CITY.transit.find((t) => t.id === s.feed), t = timetable(unzip(await get(feed.gtfs), ['feed_info.txt', 'routes.txt', 'trips.txt', 'stops.txt', 'stop_times.txt', 'calendar.txt', 'calendar_dates.txt', 'shapes.txt']), townOf); return { ...s, t }; }));
  const drawn = (s, id, d) => { const n = new Map(); for (const x of s.t.on(d)) if (x.route === id) n.set(x.shape, (n.get(x.shape) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1]).map(([k]) => s.t.line(k)).flatMap((p) => inside(p)); };
  for (const s of systems) {
    for (const [k, d] of Object.entries(DAYS)) { if (!s.t.on(d).length && k !== 'sunday') throw new Error(`${s.name}: nothing runs on ${d}`); const like = s.t.dates.filter((x) => x > DAYS.weekday && new Date(`${x.slice(0, 4)}-${x.slice(4, 6)}-${x.slice(6)}T12:00:00Z`).getUTCDay() === new Date(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}T12:00:00Z`).getUTCDay()).slice(0, 12), same = like.filter((x) => s.t.on(x).length === s.t.on(d).length).length; if (same * 2 < like.length) throw new Error(`${s.name}: ${d} is no ordinary ${k}: ${same} of ${like.length} like it`); }
    // beyond the edge of the map a route may still join towns; only what has a line on it counts
    s.routes = between(s.t).filter((r) => Object.values(DAYS).flatMap((d) => drawn(s, r.id, d)).reduce((l, p) => l + long(p), 0) > 1000);
    s.ways = s.routes.map((r) => { const n = near(45); for (const d of Object.values(DAYS)) for (const p of drawn(s, r.id, d)) n.add(p); const [w, a, u] = Object.values(r.trips); return [{ n: r.number, r: [`${r.number} ${r.name.replace(/\s*\/\s*/g, ' – ')}`, `${w || 'none'} on a weekday, ${a || 'none'} on a Saturday, ${u || 'none'} on a Sunday`], per: [w, a, u] }, n]; });
    s.lines = sorted(once(s.routes.flatMap((r) => Object.values(DAYS).flatMap((d) => drawn(s, r.id, d)))), s.ways); s.note = `scheduled, timetable from ${day(s.t.from)} to ${day(s.t.to)}`;
  }
  // Sunday: where a bus between towns runs at all, and the roads that have one on a weekday and then none within 300 m, of any route
  const lines = (d) => systems.flatMap((s) => s.routes.flatMap((r) => drawn(s, r.id, d))), any = near(300); for (const s of systems) for (const id of s.t.routes.keys()) for (const p of drawn(s, id, DAYS.sunday)) any.add(p);
  const sunday = once(lines(DAYS.sunday)), none = once(apart(lines(DAYS.weekday), 300, any, 2000, false));
  const every = systems.flatMap((s) => s.ways), known = (l, on) => sorted(l, every.filter(([w]) => w.per[on]));
  // where one changes, on a route between towns; none on a reserve, until the communities have been asked (PD-13)
  const nodes = systems.flatMap((s) => [...s.t.hubs].filter(([, h]) => s.routes.some((r) => h.routes.has(r.id))).map(([k, h]) => ({ n: /^Downtown/.test(k) ? `${k}, ${h.town}` : k, at: h.at.reduce((a, q) => [a[0] + q[0] / h.at.length, a[1] + q[1] / h.at.length], [0, 0]).map(Math.round), of: s.routes.filter((r) => h.routes.has(r.id)).map((r) => r.number) })))
    .filter((q, i, a) => { const f = a.find((o) => o.n === q.n); if (f !== q) f.of = [...new Set([...f.of, ...q.of])].sort((x, y) => x - y); return f === q; }).filter((q) => !reserves.some((r) => within(q.at, r)));
  const over = [toX(-119.5055), -toZ(49.8811)], bridge = highways.flatMap(([p]) => dense(p, 10)).reduce((a, q) => (Math.hypot(q[0] - over[0], q[1] - over[1]) < Math.hypot(a[0] - over[0], a[1] - over[1]) ? q : a)).map(Math.round);
  const pairs = new Map(); for (const s of systems) for (const [k, d] of Object.entries(DAYS)) for (const t of s.t.on(d)) for (const p of t.pairs) { const [a, b] = p.split('>'), i = TOWNS.indexOf(a) < 0 || (TOWNS.indexOf(b) >= 0 && TOWNS.indexOf(a) > TOWNS.indexOf(b)) ? 1 : 0, key = i ? `${b}>${a}` : p, e = pairs.get(key) ?? { between: key.split('>'), routes: new Set(), ...Object.fromEntries(Object.keys(DAYS).map((x) => [x, [0, 0]])) }; e[k][i]++; e.routes.add(`${s.t.routes.get(t.route).route_short_name} (${s.feed})`); pairs.set(key, e); }

  // the rail trails as the map has them: the Okanagan Rail Trail without the piece that is not open
  const trails = JSON.parse(readFileSync(fileURLToPath(new URL('../static/city/outdoors.json', import.meta.url)), 'utf8')).trails, rail = JSON.parse(readFileSync(fileURLToPath(new URL('../static/city/tours/okanagan-rail-trail.json', import.meta.url)), 'utf8')).open.map((l) => Array.from({ length: l.length / 2 }, (_, i) => [l[2 * i], -l[2 * i + 1]]));
  const kettle = trails.find((t) => t.n === 'Kettle Valley Rail Trail').p.map((q) => { const out = [[q[0] * 2, q[1] * 2]]; for (let i = 2; i + 1 < q.length; i += 2) out.push([out.at(-1)[0] + q[i] * 2, out.at(-1)[1] + q[i + 1] * 2]); return out; });

  const group = 'Streets', soonest = systems.map((s) => s.t.to).sort()[0], from = systems.map((s) => s.t.from).sort().at(-1);
  const HP = ['Ministry of Transportation, highway profile', 'https://catalogue.data.gov.bc.ca/dataset/ministry-of-transportation-mot-highway-profile'], BUS = ['BC Transit, open data', 'https://www.bctransit.com/open-data'], bus = (k, ask) => ({ k, one: 'Bus ', many: 'Buses ', say: 'Buses in both directions together, on an ordinary day of the timetable. A holiday may differ.', from: [BUS], ask });
  const ASK = { bct: 'https://www.bctransit.com/kelowna/schedules-and-maps/', 'bct-vernon': 'https://www.bctransit.com/vernon/schedules-and-maps/', 'bct-south-okanagan': 'https://www.bctransit.com/south-okanagan-similkameen/schedules-and-maps/' };
  // one direction for all that share a road, so that beside one another is beside one another
  const sun = known(sunday, 2), not = known(none, 0); alike([highways, ...systems.map((s) => s.lines), sun, not]);
  const ways = [...rail.map((p) => [thin(p, 4), [{ n: 'Okanagan Rail Trail' }]]), ...kettle.map((p) => [thin(p, 4), [{ n: 'Kettle Valley Rail Trail' }]])], dash = true, SLOT = { bct: 1, 'bct-vernon': -1, 'bct-south-okanagan': 2 };
  put([
    { id: 'net-highways', name: 'Highways', color: '#d9603f', group, slot: 0, wide: 4, card: { k: 'Provincial highway', one: 'Highway ', many: 'Highways ', say: 'Reports of the road, and the cameras along it, are in the layers beside this one.', from: [HP], ask: 'https://www.drivebc.ca/' }, note: `mapped: ${numbers.join(', ')}, as the Province had them on ${day(asked)}`, ...whose(highways) },
    ...systems.map(({ id, feed, name, color, note, lines }) => ({ id, name, color, group, dash, slot: SLOT[feed], card: bus(`Bus between towns, ${CITY.transit.find((t) => t.id === feed).name}`, ASK[feed]), note, ...whose(lines) })),
    { id: 'net-bus-sunday', name: 'Buses between towns on a Sunday', color: '#f2eee5', group, dash, day: 2, slot: -2, card: bus('Bus between towns, on a Sunday', 'https://www.bctransit.com/'), note: `scheduled, all three timetables, from ${day(from)} to ${day(soonest)}`, ...whose(sun) },
    { id: 'net-bus-no-sunday', name: 'No bus between towns on a Sunday', color: '#e2483d', group, dash, day: 0, slot: 3, card: { ...bus('A road without a bus between towns on a Sunday', 'https://www.bctransit.com/'), one: 'No Sunday bus here: bus ', many: 'No Sunday bus here: buses ', say: 'The counts are of the whole route, both directions together, on an ordinary day of the timetable. This stretch has no bus on a Sunday, even where the route has one elsewhere. A holiday may differ.' }, note: `roads with a bus on weekdays and none within 300 m on a Sunday; scheduled, the same timetables`, ...whose(not) },
    { id: 'net-railtrails', name: 'Rail trails', color: '#3fae8f', group, slot: 0, wide: 2, card: { k: 'Rail trail', one: '', many: '', from: [['OpenStreetMap', 'https://www.openstreetmap.org/copyright']] }, note: 'mapped, OpenStreetMap of 16 December 2026; what is not open is left out', ...whose(ways) },
    { id: 'net-airports', name: 'Airports', color: '#8b5cf6', group, card: { k: 'Airport', one: '', many: '', from: [['Province of British Columbia, BC Airports', 'https://catalogue.data.gov.bc.ca/dataset/bc-airports']] }, note: `mapped, the Province’s list of ${day(updated)}: ${airports.map((p) => p.LOCALITY).sort().join(', ')}`, points: airports.map((p) => local([p.LONGITUDE, p.LATITUDE]).map(Math.round)), who: airports.map((_, i) => [i]), list: airports.map((p) => ({ n: `${p.LOCALITY} Airport` })) },
    { id: 'net-nodes', name: 'Bus exchanges and the bridge', color: '#f2eee5', group, card: { k: 'Where the network meets', one: '', many: '' }, note: `mapped, where buses between towns wait for one another, by the timetables of ${day(from)}; and the bridge over Okanagan Lake`, points: [...nodes.map((q) => q.at), bridge], who: [...nodes, 0].map((_, i) => [i]), list: [...nodes.map((q) => ({ n: q.n, r: ['Buses between towns', q.of.join(', ')] })), { n: 'William R. Bennett Bridge' }] },
  ], undefined, { key: { name: 'Between the towns', ids: ['net-highways', ...systems.map((s) => s.id), 'net-bus-sunday', 'net-bus-no-sunday', 'net-railtrails'], thick: [56, 14], often: ['about every half hour or more', 'every two hours or more', 'less often'], missing: 'Not shown, for want of open data: buses between cities, airport and resort shuttles, and where the airlines fly.' } });
  const list = (v) => '[\n' + v.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n ]';
  writeFileSync(path(HERE, 'network.json'), `{\n "note": "Made by bake/network.mjs from the timetables of BC Transit. Trips are counted in the direction of the pair, then the other way; one that serves both towns without a change counts once.",\n "asked": "${asked}",\n "days": ${JSON.stringify(DAYS)},\n "systems": ${list(systems.map((s) => ({ id: s.feed, from: s.t.from, to: s.t.to, airport: Object.fromEntries(Object.entries(DAYS).map(([k, d]) => [k, Object.fromEntries(s.t.on(d).filter((t) => t.air).reduce((m, t) => m.set(s.t.routes.get(t.route).route_short_name, (m.get(s.t.routes.get(t.route).route_short_name) ?? 0) + 1), new Map()))])), routes: s.routes })))},\n "pairs": ${list([...pairs.values()].map((p) => ({ ...p, routes: [...p.routes].sort() })).sort((a, b) => (a.between.join() < b.between.join() ? -1 : 1)))}\n}\n`);
  console.log(`${pairs.size} pairs of towns;`, `no bus on a Sunday along ${km(none)} km`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
