import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { readings } from '../../../../server/src/adapters/env/_readings.ts';
import type { Entity } from '../../../../shared/model.ts';
import { CITY } from '../../../../shared/city.ts';
import { trace } from './_trace.ts';

/**
 * Every weather station in the valley that reports to Environment Canada, its own and its partners', once an hour: 25 of them,
 * where the city's weather comes from one. Most belong to the Ministry of Agriculture and stand among the orchards and vines:
 * their wind is measured at 1.5 m, where it is lighter than at the usual 10 m, and their places are given to about a kilometre.
 * Which stations there are is read from the feed itself, so one that joins or falls silent needs no change here.
 */
const API = 'https://api.weather.gc.ca/collections/swob-realtime/items?f=json&_is-minutely_obs-value=false', { south, west, north, east } = CITY.bounds, BOX = `&bbox=${west},${south},${east},${north}`;
const SHORT = '&properties=stn_nam-value,msc_id-value,date_tm-value,data_pvdr-value,air_temp';
const MIN = 60e3, HOUR = 60 * MIN, OLD = 3 * HOUR;
/** The feed's names where they are not what a person would call the place, by its own station number */
const NAMES: Record<string, string> = { '1123939': 'Kelowna Airport', '1126146': 'Penticton Airport', '1123996': 'UBC Okanagan', '112G8L1': 'Summerland', '1128582': 'Vernon, Coldstream', '1128592': 'Vernon, Mission Hill', 'BC-MAF_OKNGJNFT': 'Summerland, Jones Flat', 'BC-MAF_OKNGVNBX': 'Vernon, BX' };
/** Who runs it, as each asks to be named */
const OWNER: Record<string, string> = { MSC: 'Environment and Climate Change Canada', 'NAV CANADA': 'NAV CANADA', 'BC-MAF': 'BC Ministry of Agriculture and Food', 'BC-TRAN': 'BC Ministry of Transportation and Transit', 'BC-WMB': 'BC Wildfire Service' };
const FROM = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
/** a bearing in words, for the wind that comes from there */
export const from = (deg: number) => FROM[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
/** The mean wind, best first: over ten minutes at 10 m, over two, over the hour, then the same at whatever height the station has */
const SPEED = ['10m_pst10mts', '10m_pst2mts', '10m_pst1hr', '10m_pst1mt', 'pst10mts', 'pst2mts', 'pst1hr', 'pst1mt'], GUST = ['max_wnd_spd_10m_pst1hr', 'max_wnd_spd_pst1hr', 'max_wnd_gst_spd_10m_pst10mts', 'max_wnd_spd_10m_pst10mts'];
type P = Record<string, any>;
interface F { geometry?: { coordinates?: number[] }; properties: P }

/** a number the station's own checks did not throw out: they mark 0 for wrong and 10 for doubtful */
const val = (p: P, k: string): number | undefined => { const q = p[k + '-qa']; return typeof p[k] === 'number' && Number.isFinite(p[k]) && !(typeof q === 'number' && q >= 0 && q < 20) ? p[k] : undefined; };
const between = (v: number | undefined, lo: number, hi: number) => (v !== undefined && v >= lo && v <= hi ? v : undefined);
export function wind(p: P): { kmh: number; deg?: number; ten: boolean } | undefined {
  for (const k of SPEED) { const kmh = between(val(p, 'avg_wnd_spd_' + k), 0, 250); if (kmh === undefined) continue; const deg = between(val(p, 'avg_wnd_dir_' + k), 0, 360); return { kmh, deg: kmh < 1 ? undefined : deg, ten: k.startsWith('10m') }; }
  return undefined;
}
/** published to a hundredth of a degree: so far off, in metres, may its place be */
const cut = (v: number) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const key = (p: P) => String(p['msc_id-value'] ?? p['stn_nam-value'] ?? '');

/** Adds air temperatures to what is held of each station and forgets what is over a day old, and a little more so that the newest can be set beside the same hour yesterday. */
export function keep(held: Map<string, [number, number][]>, list: F[], now: number): Map<string, [number, number][]> {
  for (const { properties: p } of list) { const id = key(p), t = Date.parse(p['date_tm-value']), v = between(val(p, 'air_temp'), -50, 50); if (!id || v === undefined || !Number.isFinite(t) || t > now + 10 * MIN) continue; const s = held.get(id) ?? []; if (!s.length) held.set(id, s); if (!s.some((x) => x[0] === t)) s.push([t, v]); }
  for (const [id, s] of held) { const k = s.filter(([t]) => t > now - 26.5 * HOUR).sort((a, b) => a[0] - b[0]); if (k.length) held.set(id, k); else held.delete(id); }
  return held;
}

export function stations(list: F[], held: Map<string, [number, number][]>, now: number): Entity[] {
  const last = new Map<string, F & { t: number }>();
  for (const f of list) { const id = key(f.properties), t = Date.parse(f.properties['date_tm-value']); if (id && Number.isFinite(t) && t > now - OLD && t < now + 10 * MIN && t > (last.get(id)?.t ?? 0)) last.set(id, { ...f, t }); }
  const out: Entity[] = [];
  for (const [id, { geometry, properties: p, t }] of last) {
    const [lon, lat, z] = geometry?.coordinates ?? []; if (!(lat >= south && lat <= north && lon >= west && lon <= east)) continue;
    const c = between(val(p, 'air_temp'), -50, 50), w = wind(p), hum = between(val(p, 'rel_hum'), 0, 100), gust = between(GUST.map((k) => val(p, k)).find((v) => v !== undefined), 0, 300), low = Number(p['wnd_snsr_vert_disp-value']);
    const wet = between(val(p, 'pcpn_amt_pst1hr'), 0, 200), cm = between(val(p, 'avg_snw_dpth_pst5mts') ?? val(p, 'snw_dpth'), 0, 500), sun = between(val(p, 'avg_globl_solr_radn_pst1mt'), 0, 1500), sea = between(val(p, 'mslp'), 900, 1090);
    if (c === undefined && !w) continue;
    const day = held.get(id) ?? [], was = day.filter(([q]) => Math.abs(q - (t - 24 * HOUR)) < 45 * MIN).at(-1);
    const list2 = readings([['Air', c, '°C'], ['Warmer than a day ago', c !== undefined && was ? Math.round((c - was[1]) * 10) / 10 : undefined, '°C'], ['Wind', w && Math.round(w.kmh), 'km/h'], ['Strongest in the hour', gust && w && gust > w.kmh + 5 ? Math.round(gust) : undefined, 'km/h'], ['Humidity', hum && Math.round(hum), '%'], ['Rain or snow in the hour', wet || undefined, 'mm'], ['Snow on the ground', cm, 'cm'], ['Sunlight', sun && Math.round(sun), 'W/m²'], ['Pressure at sea level', sea && Math.round(sea), 'hPa']]);
    const drop = list2.find((r) => r.name === 'Warmer than a day ago' && r.value < 0); if (drop) { drop.name = 'Colder than a day ago'; drop.value = -drop.value; }
    const who = String(p['data_pvdr-value'] ?? ''), farm = who === 'BC-MAF';
    out.push({
      id: 'weather-stations:' + id, kind: 'sensor', source: 'weather-stations', basis: 'observed', label: NAMES[id] ?? String(p['stn_nam-value']).replace(/\s+/g, ' ').trim(), lat, lon, ...(Number.isFinite(z) ? { alt: Math.round(z) } : {}), t, expires: t + OLD,
      props: {
        readings: list2, ...(w?.deg !== undefined ? { 'Wind from the': from(w.deg) } : {}),
        // for the wind drawn over the map and the weather of each place (web/src/live/field.ts)
        met: { c, ...(w ? { mps: Math.round((w.kmh / 3.6) * 10) / 10, deg: w.deg, h: w.ten ? 10 : Number.isFinite(low) && low > 0 ? low : undefined } : {}), hum, wet, sun },
        ...(cut(lat) && cut(lon) ? { place: { rough: 1000 } } : {}),
        trace: trace(day, 'Air', '°C', now, 1), 'Run by': OWNER[who] ?? who,
        ...(farm ? { status: `Wind measured ${Number.isFinite(low) && low > 0 ? Math.round(low * 10) / 10 : 1.5} m above the ground; place given to about 1 km` } : {}),
      },
    });
  }
  return out.sort((a, b) => (a.id < b.id ? -1 : 1));
}

const held = new Map<string, [number, number][]>(); let day = false;
export default defineAdapter({
  id: 'weather-stations',
  intervalMs: 10 * MIN,
  staleAfterMs: 2.5 * HOUR,
  async poll(ctx) {
    // the newest of each with everything it says, and once, after a start, the last day of temperatures
    const now = Date.now(), at = (h: number) => `&datetime=${new Date(now - h * HOUR).toISOString().slice(0, 19)}Z/..`;
    const [new_, past] = await Promise.allSettled([ctx.json<{ features?: F[] }>(`${API}${BOX}&limit=600${at(1.7)}`, { timeoutMs: 60e3 }), day ? undefined : ctx.json<{ features?: F[] }>(`${API}${BOX}&limit=3000${at(26.5)}${SHORT}`, { timeoutMs: 60e3 })]);
    if (new_.status === 'rejected') throw new_.reason; if (!Array.isArray(new_.value?.features)) throw new Error('weather stations: no list of observations');
    if (past.status === 'fulfilled' && past.value?.features) { keep(held, past.value.features, now); day = true; }
    const l = stations(new_.value.features, keep(held, new_.value.features, now), now); if (!l.length) throw new Error('no recent reading from any weather station');
    ctx.setEntities(l);
  },
});
