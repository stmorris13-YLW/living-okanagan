import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { readings } from '../../../../server/src/adapters/env/_readings.ts';
import type { Entity } from '../../../../shared/model.ts';
import { CITY } from '../../../../shared/city.ts';

/**
 * Snow on the hills, from the Province's automated snow weather stations: hourly depth, water content and air temperature,
 * published as they arrive and not yet checked. The valley can be bare under a metre of snow, so the ground, roofs and trees
 * are whitened by height between these stations and the one at UBC Okanagan (web/src/live/snow.ts), and lakes freeze by the
 * cold that has gone into them since the first of October. Those in between are estimates; the stations' own numbers are not.
 */
const DATA = 'https://www.env.gov.bc.ca/wsd/data_searches/snow/asws/data/';
const DAILY = 'https://api.weather.gc.ca/collections/climate-daily/items?f=json&CLIMATE_IDENTIFIER=1123939&limit=400&sortby=LOCAL_DATE&properties=LOCAL_DATE,MEAN_TEMPERATURE&datetime=';
export interface Station { id: string; name: string; lat: number; lon: number; z: number; /** shown on the map, but not taken to stand for the hills at its height */ alone?: true }
/** On and around the map: places and heights from the Province's own list (WHSE_WATER_MANAGEMENT.SSL_SNOW_ASWS_STNS_SP) */
export const STATIONS: Station[] = [
  { id: '2F05P', name: 'Mission Creek', lat: 49.94467, lon: -118.9497, z: 1780 }, { id: '2F09P', name: 'Whiterocks Mountain', lat: 50.01669, lon: -119.7461, z: 1800 },
  { id: '2F19P', name: 'Oyama Lake', lat: 50.11633, lon: -119.279, z: 1360 }, { id: '2F03AP', name: 'McCulloch', lat: 49.76731, lon: -119.12403, z: 1245 },
  { id: '2F18P', name: 'Brenda Mine', lat: 49.86236, lon: -119.98211, z: 1460 }, { id: '2F08P', name: 'Greyback Reservoir', lat: 49.61634, lon: -119.42268, z: 1550 },
  { id: '2F10P', name: 'Silver Star Mountain', lat: 50.37136, lon: -119.06211, z: 1840 }, { id: '2E07P', name: 'Grano Creek', lat: 49.55197, lon: -118.6773, z: 1870 },
  { id: '2F26P', name: 'Ellis Creek', lat: 49.4127, lon: -119.38332, z: 1540 },
  // on the floor of a narrow valley where cold air settles: true there, but it would chill every slope at its height
  { id: '2E08P', name: 'Beaverdell', lat: 49.4564, lon: -119.0886, z: 807, alone: true },
];
const VALLEY_Z = 433, HOUR = 3600e3;

/** One of the Province's files (a column for each station, a row for each hour) → each wanted station's readings, oldest first */
export function columns(csv: string, ids: string[]): Map<string, [number, number][]> {
  const rows = csv.replace(/^\uFEFF/, '').split(/\r?\n/), head = (rows[0] ?? '').split(','), out = new Map<string, [number, number][]>();
  if (!/^"?DATE/i.test(head[0])) throw new Error('snow stations: not the table expected');
  const at = ids.map((id) => [id, head.findIndex((h) => h.replace(/"/g, '').trim().split(' ')[0] === id)] as const).filter(([, i]) => i > 0); for (const [id] of at) out.set(id, []);
  for (const row of rows.slice(1)) { const c = row.split(','), t = Date.parse(`${c[0].replace(/"/g, '').trim().replace(' ', 'T')}:00Z`); if (!Number.isFinite(t)) continue; for (const [id, i] of at) { const v = c[i]?.trim(); if (v && Number.isFinite(+v)) out.get(id)!.push([t, +v]); } }
  return out;
}
const mid = (v: number[]) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/** The middle of the last five readings up to a time: one echo off a snowflake does not move it. Nothing if they are over 12 hours old then. */
export function steady(r: [number, number][] | undefined, now: number): { t: number; v: number } | undefined {
  const l = (r ?? []).filter(([t]) => t <= now && t > now - 12 * HOUR).slice(-5); return l.length ? { t: l[l.length - 1][0], v: mid(l.map((q) => q[1])) } : undefined;
}
/** How much cold has gone into still water: degree-days below zero since the start, less those above it, and never below nothing */
export function frost(days: number[]): number { let s = 0; for (const d of days) s = Math.max(0, s - d); return Math.round(s); }
/** the mean of each day that has at least 18 of its hours */
export function daily(r: [number, number][]): number[] { const d = new Map<number, number[]>(); for (const [t, v] of r) { const k = Math.floor(t / (24 * HOUR)); d.set(k, [...(d.get(k) ?? []), v]); } return [...d].sort((a, b) => a[0] - b[0]).filter(([, v]) => v.length >= 18).map(([, v]) => v.reduce((s, x) => s + x, 0) / v.length); }

/** `at` and an entity's `t` are the newest of what a station said. Its sensors can fall silent one by one, so depth and air have a time of their own beside that; on an entity a reading has one (`t`) only where it is older than the entity's. */
type Files = { depth: string; air?: string; water?: string; valley?: (number | null)[] };
export function mountain(f: Files, now: number): { t: number; value: { stations: (Station & { depthM?: number; tempC?: number; at: number; depthAt?: number; airAt?: number })[]; frost: [number, number][] }; entities: Entity[] } {
  const ids = STATIONS.map((s) => s.id), D = columns(f.depth, ids), T = f.air ? columns(f.air, ids) : new Map(), W = f.water ? columns(f.water, ids) : new Map(), b = CITY.bounds, stations: (Station & { depthM?: number; tempC?: number; at: number; depthAt?: number; airAt?: number })[] = [], entities: Entity[] = [], cold: [number, number][] = [];
  for (const s of STATIONS) {
    const air: [number, number][] = T.get(s.id) ?? [], d = steady(D.get(s.id), now), last = air.filter(([t]) => t <= now && t > now - 6 * HOUR).pop(), w = steady(W.get(s.id), now), before = d && steady(D.get(s.id), d.t - 24 * HOUR);
    const good = d && d.v > -5 && d.v < 800, days = daily(air); if (days.length > 5 && !s.alone) cold.push([s.z, frost(days)]); if (!good && !last) continue;
    const t = Math.max(good ? d.t : 0, last?.[0] ?? 0), cm = good ? Math.max(0, Math.round(d.v)) : undefined; if (!s.alone) stations.push({ ...s, depthM: cm === undefined ? undefined : cm / 100, tempC: last?.[1], at: t, ...(good ? { depthAt: d.t } : {}), ...(last ? { airAt: last[0] } : {}) });
    const read = new Map([['Snow on the ground', d?.t], ['Change in 24 hours', d?.t], ['Water in the snow', w?.t], ['Air', last?.[0]]]);
    if (s.lat < b.south || s.lat > b.north || s.lon < b.west || s.lon > b.east) continue;
    entities.push({ id: 'mountain-snow:' + s.id, kind: 'sensor', source: 'mountain-snow', basis: 'observed', label: `${s.name} snow station`, lat: s.lat, lon: s.lon, alt: s.z, t, expires: Math.min(now + 6 * HOUR, t + 12 * HOUR), props: { readings: readings([
      ['Snow on the ground', cm, 'cm'], ['Change in 24 hours', cm !== undefined && before ? Math.round(d!.v - before.v) : undefined, 'cm'], ['Water in the snow', w && w.v >= 0 ? w.v : undefined, 'mm'], ['Air', last?.[1], '°C'], ['Height', s.z, 'm']]).map((r) => { const own = read.get(r.name); return own !== undefined && own < t ? { ...r, t: own } : r; }), status: 'As it arrives, not yet checked by the Province' } });
  }
  const v = (f.valley ?? []).filter((x): x is number => typeof x === 'number'); if (v.length > 5) cold.push([VALLEY_Z, frost(v)]);
  if (!stations.length) throw new Error('no recent reading from any snow station');
  return { t: Math.max(...stations.map((s) => s.at)), value: { stations, frost: cold.sort((a, b2) => a[0] - b2[0]) }, entities };
}

export default defineAdapter({
  id: 'mountain-snow',
  intervalMs: 30 * 60e3,
  staleAfterMs: 5 * HOUR,
  async poll(ctx) {
    const now = Date.now(), y = new Date(now), from = `${y.getUTCMonth() >= 9 ? y.getUTCFullYear() : y.getUTCFullYear() - 1}-10-01`, ok = <T>(r: PromiseSettledResult<T>) => (r.status === 'fulfilled' ? r.value : undefined);
    const [depth, air, water, valley] = await Promise.allSettled([ctx.text(DATA + 'SD.csv', { timeoutMs: 60e3 }), ctx.text(DATA + 'TA.csv', { timeoutMs: 60e3 }), ctx.text(DATA + 'SW.csv', { timeoutMs: 60e3 }), ctx.json<any>(`${DAILY}${from}/..`)]);
    if (depth.status === 'rejected') throw depth.reason;
    const m = mountain({ depth: depth.value, air: ok(air), water: ok(water), valley: ok(valley)?.features?.map((x: any) => x.properties?.MEAN_TEMPERATURE) }, now);
    // the cold so far barely changes in a day: when it is not told, the ice stays on the lakes rather than melt and come back
    const was = (ctx.getEnv('snow')?.value as { frost?: [number, number][] } | undefined)?.frost; if (was && was.length > m.value.frost.length && (!ok(air) || !ok(valley)?.features)) m.value.frost = was;
    ctx.env('snow', m.value, m.t, 'observed'); ctx.setEntities(m.entities);
  },
});
