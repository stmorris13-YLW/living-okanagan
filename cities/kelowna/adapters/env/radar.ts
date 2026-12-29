import { defineAdapter, ts, distM, bearing } from '../../../../server/src/core/adapter.ts';
import { painted } from '../../../../server/src/core/png.ts';
import { CENTER, inBounds, type CityEvent } from '../../../../shared/model.ts';
import { CITY } from '../../../../shared/city.ts';

/**
 * Environment Canada's weather radar and lightning, from its open map service (GeoMet). The radar is a picture every six minutes,
 * and the last hour of them is listed so the page can play rain or snow crossing the valley. The pictures stay with their maker and
 * are fetched through the server only while somebody has the radar on. Lightning is a count on a 2.5 km grid every ten minutes: the
 * place given is the grid square, not the strike.
 */
const GEO = 'https://geo.weather.gc.ca/geomet?service=WMS&version=1.3.0', B = CITY.bounds, STEP = 6 * 60e3, FRAMES = 11;
/** wider than the map, so a band of rain is seen coming */
export const BOX = { west: B.west - 0.45, east: B.east + 0.45, south: B.south - 0.3, north: B.north + 0.3 };
const COLOURS = ['#98fe98', '#2ff62f', '#008c00', '#6a6655', '#c74acb', '#740fa7', '#39006c', '#28004d'], scale = (at: number[]) => at.map((v, i): [number, string] => [v, COLOURS[i]]);
/** the colours and what they stand for are read off the legend published with each picture */
const LAYER = {
  snow: { id: 'RADAR_1KM_RSNO', style: 'Radar-Snow_8colors', units: 'cm/h', scale: scale([0.1, 0.2, 0.3, 0.75, 1.5, 3, 5, 10]) },
  rain: { id: 'RADAR_1KM_RRAI', style: 'Radar-Rain_8colors', units: 'mm/h', scale: scale([0.1, 1, 2, 8, 16, 32, 64, 125]) },
};
/** the newest time in a layer's description, from its time dimension */
export const newest = (xml: string): number | undefined => ts(/<Dimension name="time"[^>]*default="([^"]+)"/.exec(xml)?.[1]);
const iso = (t: number) => new Date(t).toISOString().slice(0, 19) + 'Z';

/** What the page needs to draw an hour of radar: the picture of each time, oldest first, and where it lies. */
export function frames(kind: keyof typeof LAYER, t: number) {
  const w = 420, h = Math.round((w * (BOX.north - BOX.south)) / ((BOX.east - BOX.west) * Math.cos((CENTER.lat * Math.PI) / 180)));
  const url = (at: number) => `${GEO}&request=GetMap&layers=${LAYER[kind].id}&styles=${LAYER[kind].style}&crs=EPSG:4326&bbox=${[BOX.south, BOX.west, BOX.north, BOX.east].map((v) => v.toFixed(2)).join(',')}&width=${w}&height=${h}&format=image/png&transparent=true&time=${iso(at)}`;
  const list = Array.from({ length: FRAMES }, (_, i) => t - (FRAMES - 1 - i) * STEP).map((at) => ({ t: at, url: url(at) }));
  return { provider: 'Environment and Climate Change Canada', kind, units: LAYER[kind].units, scale: LAYER[kind].scale, url: list.at(-1)!.url, bounds: BOX, frames: list, attribution: 'Radar: Environment and Climate Change Canada' };
}

const radar = defineAdapter({
  id: 'eccc-radar',
  intervalMs: STEP,
  staleAfterMs: 45 * 60e3,
  async poll(ctx) {
    // the same radar is published twice, read as snow and as rain: whichever is falling on the valley floor
    const c = ctx.getEnv('weather')?.value as { tempC?: number } | undefined, kind = (c?.tempC ?? 5) <= 1 ? 'snow' : 'rain';
    const t = newest(await ctx.text(`${GEO}&request=GetCapabilities&layer=${LAYER[kind].id}`)); if (!t) throw new Error('no time in the radar layer’s description');
    if (Date.now() - t > 90 * 60e3) throw new Error(`the radar is ${Math.round((Date.now() - t) / 60e3)} minutes old`);
    ctx.env('radar', frames(kind, t), t, 'observed', t + 90 * 60e3);
  },
});

/** wide enough to say that a storm is an hour off: about 180 km to each side */
const L = { west: CENTER.lon - 2.5, east: CENTER.lon + 2.5, south: CENTER.lat - 1.6, north: CENTER.lat + 1.6 }, LW = 144, LH = 142;
const STRIKES = `${GEO}&layers=Lightning_2.5km_Density&styles=&crs=EPSG:4326&bbox=${[L.south, L.west, L.north, L.east].map((v) => v.toFixed(3)).join(',')}&width=${LW}&height=${LH}`;
/** where a pixel of that picture lies */
export const place = (x: number, y: number) => ({ lat: L.north - ((y + 0.5) * (L.north - L.south)) / LH, lon: L.west + ((x + 0.5) * (L.east - L.west)) / LW });
export function strikes(img: { w: number; h: number; at: (x: number, y: number) => boolean }) {
  const out: { lat: number; lon: number; x: number; y: number; km: number }[] = [];
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.at(x, y)) { const p = place(x, y); out.push({ ...p, x, y, km: distM(p.lat, p.lon, CENTER.lat, CENTER.lon) / 1000 }); }
  if (out.length > (img.w * img.h) / 2) throw new Error('the lightning picture is painted over: not what it should be');
  return out.sort((a, b) => a.km - b.km);
}
/** One event for each square on the map where lightning was counted, no more than twelve, nearest first. */
export const lightningEvents = (l: ReturnType<typeof strikes>, t: number): CityEvent[] => l.filter((c) => inBounds(c.lat, c.lon)).slice(0, 12).map((c) => ({
  id: `eccc-lightning:${c.x}-${c.y}`, kind: 'lightning', source: 'eccc-lightning', title: 'Lightning in the last ten minutes', detail: 'Counted on a 2.5 km grid by the Canadian Lightning Detection Network. The place is the grid square, not the strike.',
  lat: c.lat, lon: c.lon, t, severity: 2, basis: 'observed', expires: t + 30 * 60e3, props: { attribution: 'Environment and Climate Change Canada' },
}));

const lightning = defineAdapter({
  id: 'eccc-lightning',
  intervalMs: 5 * 60e3,
  staleAfterMs: 45 * 60e3,
  async poll(ctx) {
    const t = newest(await ctx.text(`${GEO}&request=GetCapabilities&layer=Lightning_2.5km_Density`)); if (!t) throw new Error('no time in the lightning layer’s description');
    if (Date.now() - t > 60 * 60e3) throw new Error(`the lightning grid is ${Math.round((Date.now() - t) / 60e3)} minutes old`);
    const l = strikes(painted(await ctx.buffer(`${STRIKES}&request=GetMap&format=image/png&transparent=true&time=${iso(t)}`))), n = l[0];
    // the sky over the map flickers only for lightning near enough to be seen from it
    ctx.env('lightning', { active: !!n && n.km < 60, cells: l.length, nearestKm: n ? Math.round(n.km) : undefined, bearing: n ? Math.round(bearing(CENTER.lat, CENTER.lon, n.lat, n.lon)) : undefined, window: '10 minutes ending at t' }, t, 'observed', t + 60 * 60e3);
    ctx.setEvents(lightningEvents(l, t));
  },
});

export default [radar, lightning];
