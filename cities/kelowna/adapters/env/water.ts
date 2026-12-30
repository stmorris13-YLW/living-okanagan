import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import type { Entity } from '../../../../shared/model.ts';
import { CITY } from '../../../../shared/city.ts';
import { trace, type Trace } from './_trace.ts';
import USUAL from './_usual.json' with { type: 'json' };
import DRAINS from './_watersheds.json' with { type: 'json' };

/**
 * The valley's water: 25 gauges of the Water Survey of Canada on its lakes, rivers and creeks, each measuring every five minutes
 * and sending it on within the hour. The numbers are as they arrive, before anyone has checked them: ice can lift a level in
 * winter, and a gauge that is being worked on can jump. What is usual for the month comes from each gauge's own past (bake/usual.mjs),
 * and the creek with the size of its watershed from the Province's atlas and the survey's own list (bake/gauges.mjs).
 */
const B = CITY.bounds, API = `https://api.weather.gc.ca/collections/hydrometric-realtime/items?f=json&limit=10000&skipGeometry=true&properties=STATION_NUMBER,DATETIME,LEVEL,DISCHARGE&bbox=${B.west},${B.south},${B.east},${B.north}&datetime=`;
const MIN = 60e3, HOUR = 60 * MIN, OLD = 8 * HOUR;
export interface Gauge { id: string; name: string; lat: number; lon: number; /** a lake: its level is the news, not a flow */ lake?: true; /** metres above the sea of the gauge's zero, where that is known */ zero?: number }
/** Places and numbers from the survey's own list (hydrometric-stations). Okanagan Lake's zero is 340.236 m: with it the flood of 8 June 2017 reads 343.26 m, as it was. */
export const GAUGES: Gauge[] = [
  { id: '08NM083', name: 'Okanagan Lake at Kelowna', lat: 49.88613, lon: -119.49966, lake: true, zero: 340.236 }, { id: '08NM143', name: 'Kalamalka Lake', lat: 50.22992, lon: -119.27442, lake: true },
  { id: '08NM084', name: 'Skaha Lake at Okanagan Falls', lat: 49.42642, lon: -119.57508, lake: true }, { id: '08NM050', name: 'Okanagan River at Penticton', lat: 49.49852, lon: -119.61536 },
  { id: '08NM116', name: 'Mission Creek, East Kelowna', lat: 49.87793, lon: -119.41347 }, { id: '08NM172', name: 'Pearson Creek', lat: 49.88675, lon: -119.06136 },
  { id: '08NM232', name: 'Belgo Creek', lat: 50.00041, lon: -119.07283 }, { id: '08NM146', name: 'Clark Creek, Winfield', lat: 50.04875, lon: -119.33597 },
  { id: '08NM250', name: 'Vernon Creek, Lake Country', lat: 50.02881, lon: -119.40158 }, { id: '08NM065', name: 'Vernon Creek at Kalamalka Lake', lat: 50.23847, lon: -119.26689 },
  { id: '08NM160', name: 'Vernon Creek, near its mouth', lat: 50.25792, lon: -119.30114 }, { id: '08NM123', name: 'B.X. Creek at Swan Lake', lat: 50.26975, lon: -119.2771 },
  { id: '08NM249', name: 'B.X. Creek at the ranch park', lat: 50.28122, lon: -119.23378 }, { id: '08NM248', name: 'Coldstream Creek', lat: 50.21671, lon: -119.22455 },
  { id: '08LC042', name: 'Bessette Creek, Lumby', lat: 50.25247, lon: -118.96124 }, { id: '08LC039', name: 'Bessette Creek, below Lumby', lat: 50.2979, lon: -118.85912 },
  { id: '08LC040', name: 'Vance Creek', lat: 50.28432, lon: -118.94704 }, { id: '08NM174', name: 'Whiteman Creek', lat: 50.212, lon: -119.54375 },
  { id: '08NM165', name: 'Lambly Creek', lat: 49.99692, lon: -119.61572 }, { id: '08NM139', name: 'Esperon Creek', lat: 50.07292, lon: -119.68625 },
  { id: '08NM158', name: 'Trout Creek, Summerland', lat: 49.56797, lon: -119.63172 }, { id: '08NM037', name: 'Shatford Creek', lat: 49.42746, lon: -119.75155 },
  { id: '08NM242', name: 'Dennis Creek', lat: 49.62417, lon: -119.38143 }, { id: '08NM240', name: 'Two Forty Creek', lat: 49.65089, lon: -119.40003 },
  { id: '08NM241', name: 'Two Forty-One Creek', lat: 49.65004, lon: -119.39385 }, { id: '08NN015', name: 'West Kettle River', lat: 49.70292, lon: -119.09247 },
  { id: '08NN019', name: 'Trapping Creek', lat: 49.56537, lon: -119.05196 },
];
type Usual = { of: string; from: number; to: number; months: (number[] | null)[] };
const ATLAS = ['Freshwater Atlas, Province of British Columbia', 'https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-named-watersheds'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export interface Row { STATION_NUMBER: string; DATETIME: string; LEVEL: number | null; DISCHARGE: number | null }
type Series = [t: number, level: number | null, flow: number | null][];

/** Adds rows to what is held of each gauge and forgets what is over 25 hours old. */
export function merge(held: Map<string, Series>, rows: Row[], now: number): Map<string, Series> {
  for (const r of rows) {
    const t = Date.parse(r.DATETIME); if (!Number.isFinite(t) || t > now + 10 * MIN) continue;
    const s = held.get(r.STATION_NUMBER) ?? []; if (!s.length) held.set(r.STATION_NUMBER, s); if (!s.some((x) => x[0] === t)) s.push([t, r.LEVEL, r.DISCHARGE]);
  }
  for (const [id, s] of held) { s.sort((a, b) => a[0] - b[0]); held.set(id, s.filter(([t]) => t > now - 25 * HOUR)); }
  return held;
}
/** a flow or level as a person would say it: small creeks need the decimals, rivers do not */
export const flow = (v: number) => (v >= 10 ? Math.round(v) : v >= 1 ? Math.round(v * 10) / 10 : v >= 0.01 ? Math.round(v * 100) / 100 : Math.round(v * 1000) / 1000);
const level = (v: number) => Math.round(v * 100) / 100;

export function gauges(held: Map<string, Series>, now: number, usual: Record<string, Usual> = USUAL as Record<string, Usual>, drains: Record<string, { of?: string; km2?: number; above?: number | null }> = DRAINS): Entity[] {
  const out: Entity[] = [];
  for (const g of GAUGES) {
    const s = held.get(g.id) ?? [], flows = !g.lake && s.some((x) => x[2] != null && x[0] > now - OLD), col = flows ? 2 : 1, have = s.filter((x) => x[col] != null), last = have.at(-1); if (!last || last[0] < now - OLD) continue;
    const zero = (!flows && g.zero) || 0, v = last[col]! + zero, ago = (x: Series[number]) => Math.abs(last[0] - 24 * HOUR - x[0]), was = have.filter((x) => ago(x) <= HOUR).sort((a, b) => ago(a) - ago(b))[0], show = flows ? flow : level, unit = flows ? 'm³/s' : 'm';
    // a gauge read against its own past: only where that past is of the same thing, and measured from the same zero
    const u = usual[g.id], month = new Date(now - 7 * HOUR).getUTCMonth(), span = u && u.of === (flows ? 'flow' : 'level') ? u.months[month] : null, [lo, hi] = (span ?? [NaN, NaN]).map((x) => Math.round((x + zero) * 1e4) / 1e4);
    const change = was ? v - (was[col]! + zero) : undefined, name = flows ? 'Flow' : zero ? 'Level above the sea' : 'Level on the gauge';
    const t: Trace | undefined = trace(have.map((x) => [x[0], x[col]! + zero]), name, unit, now, flows ? 3 : 2);
    out.push({
      id: 'river-gauges:' + g.id, kind: 'gauge', source: 'river-gauges', basis: 'observed', label: g.name, lat: g.lat, lon: g.lon, t: last[0], expires: last[0] + OLD,
      props: {
        readings: [{ name, value: show(v), unit }, ...(change === undefined ? [] : [{ name: 'Change in a day', value: flows ? flow(Math.abs(change)) * Math.sign(change) || 0 : Math.round(change * 1000) / 10 || 0, unit: flows ? 'm³/s' : 'cm' }])],
        // a level on a gauge of its own means nothing by itself, so nothing is written beside it on the map
        ...(flows || zero ? {} : { chip: '' }), ...(span ? { [`Usual in ${MONTHS[month]}`]: `${show(lo)} to ${show(hi)} ${unit}`, usual: [lo, hi] } : {}), ...(drains[g.id] ? { drains: { ...drains[g.id], ...(drains[g.id].of ? { from: ATLAS } : {}) } } : {}), trace: t, status: 'As it arrives, not yet checked',
      },
    });
  }
  return out;
}

const held = new Map<string, Series>(); let upTo = 0;
export default defineAdapter({
  id: 'river-gauges',
  intervalMs: 10 * MIN,
  staleAfterMs: 2 * HOUR,
  async poll(ctx) {
    // a day the first time, and after that the last three hours: gauges send theirs in batches, some of them late
    const now = Date.now(), from = now - upTo < 2 * HOUR ? now - 3 * HOUR : now - 25 * HOUR;
    const d = await ctx.json<{ features?: { properties: Row }[] }>(API + new Date(from).toISOString().slice(0, 19) + 'Z/..', { timeoutMs: 60e3 });
    if (!d.features) throw new Error('water gauges: no list of readings');
    const list = gauges(merge(held, d.features.map((f) => f.properties), now), now); if (!list.length) throw new Error('no recent reading from any water gauge');
    upTo = now; ctx.setEntities(list);
    // the lake on the map stands where the gauge says it does (the engine draws a city's lake at env "tide")
    const lake = list.find((e) => e.id === 'river-gauges:08NM083'), m = (lake?.props.readings as { value: number }[] | undefined)?.[0].value; if (lake && m && m > 338 && m < 346) ctx.env('tide', { levelMsl: m }, lake.t);
  },
});
