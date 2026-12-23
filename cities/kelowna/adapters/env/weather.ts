import { defineAdapter } from '../../../../server/src/core/adapter.ts';

/**
 * Kelowna's weather as observed at the airport, from Environment Canada's city page (hourly, sooner when it changes), with
 * the snow on the ground from its station at UBC Okanagan. It takes the place of the engine's Open-Meteo feed, whose free
 * tier counts everyone behind a shared host's address together. The station reports the sky and what is falling in words,
 * so the cloud cover and the rates of rain and snow drawn from them are estimates.
 */
const API = 'https://api.weather.gc.ca/collections/', PAGE = API + 'citypageweather-realtime/items/bc-48?f=json';
const SNOW = API + 'swob-realtime/items?f=json&tc_id-value=VKU&limit=1&sortby=-date_tm-value&properties=date_tm-value,snw_dpth,snw_dpth-qa';
type Wx = 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'sleet' | 'thunder';

const CLOUD: [RegExp, number][] = [[/^mostly cloudy/, 0.8], [/^partly cloudy|mix of sun/, 0.45], [/^(mainly|mostly) (sunny|clear)/, 0.2], [/^(sunny|clear)/, 0.03], [/^cloudy|overcast/, 1], [/fog|mist|haze|smoke/, 0.6], [/ice crystals|drifting|blowing/, 0.5]];
const WET = /rain|drizzle|snow|flurr|hail|pellet|grain|thunder|storm|shower|sleet/;

/** the station's words → what the scene draws: the condition, how much of the sky is cloud, and mm an hour of rain and of new snow */
export function sky(words: string): { wx?: Wx; cloud?: number; rainMmH?: number; snowMmH?: number; precipMmH?: number } {
  const w = words.trim().toLowerCase(); if (!w) return {};
  const falling = w.replace(/\b(drifting|blowing) snow\b/g, ''), n = /\bheavy\b/.test(falling) ? 2 : /\blight\b|drizzle|grains/.test(falling) ? 0 : 1;
  if (WET.test(falling)) {
    const ice = /freezing|pellet|hail|sleet/.test(falling), snow = /snow|flurr/.test(falling), rain = /\brain|drizzle|thunder|shower/.test(falling.replace(/snow ?shower/g, '')) || ice;
    const rainMmH = rain ? [1, 4, 10][n] : 0, snowMmH = snow ? [5, 15, 30][n] : 0;
    return { wx: /thunder/.test(falling) ? 'thunder' : ice || (snow && rain) ? 'sleet' : snow ? 'snow' : 'rain', cloud: 1, rainMmH, snowMmH, precipMmH: rainMmH + snowMmH / 10 };
  }
  const cloud = CLOUD.find(([re]) => re.test(w))?.[1];
  return { wx: /fog|mist|haze|smoke/.test(w) ? 'fog' : cloud === undefined ? undefined : cloud >= 0.6 ? 'cloudy' : 'clear', cloud, rainMmH: 0, snowMmH: 0, precipMmH: 0 };
}

/** how far one can see, in metres, where the words say it is poor: the page gives no distance */
const sight = (w: string) => (/freezing fog|^fog/i.test(w) ? 800 : /mist|haze|smoke/i.test(w) ? 4000 : undefined);
const num = (v: any): number | undefined => { const n = v?.value?.en; return typeof n === 'number' && Number.isFinite(n) ? n : undefined; };
const r = (v: number | undefined, n = 1) => (v === undefined ? undefined : Math.round(v * 10 ** n) / 10 ** n);

export function weather(page: any, snow: any, now: number): { t: number; value: Record<string, unknown> } {
  const c = page?.properties?.currentConditions, t = Date.parse(c?.timestamp?.en ?? '');
  if (!Number.isFinite(t) || now - t > 3 * 3600e3) throw new Error('no recent observation from Kelowna Airport');
  const kmh = c.wind?.speed?.value?.en === 'calm' ? 0 : num(c.wind?.speed), tempC = num(c.temperature), words = String(c.condition?.en ?? ''), kPa = num(c.pressure), gust = num(c.wind?.gust);
  const s = snow?.features?.[0]?.properties, fresh = s && now - Date.parse(s['date_tm-value']) < 6 * 3600e3 && s['snw_dpth-qa'] === 100 && typeof s.snw_dpth === 'number';
  const out = {
    tempC: r(tempC), feelsC: r(num(c.windChill) ?? num(c.humidex) ?? tempC), dewC: r(num(c.dewpoint)), humidity: r(num(c.relativeHumidity), 0),
    windMps: r(kmh === undefined ? undefined : kmh / 3.6), windDir: r(num(c.wind?.bearing), 0), gustMps: r(gust === undefined ? undefined : gust / 3.6), pressureHpa: r(kPa === undefined ? undefined : kPa * 10),
    visibilityM: sight(words), ...sky(words), snowDepthM: fresh ? r(Math.max(0, s.snw_dpth) / 100, 3) : undefined,
    text: words || undefined, sources: ['Environment Canada, Kelowna Airport' + (fresh ? '; snow on the ground at UBC Okanagan' : '')],
  };
  return { t, value: Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined)) };
}

export default defineAdapter({
  id: 'weather-now',
  intervalMs: 10 * 60e3,
  staleAfterMs: 150 * 60e3,
  async poll(ctx) {
    const [page, snow] = await Promise.allSettled([ctx.json<any>(PAGE), ctx.json<any>(SNOW)]);
    if (page.status === 'rejected') throw page.reason;
    const w = weather(page.value, snow.status === 'fulfilled' ? snow.value : undefined, Date.now());
    ctx.env('weather', w.value, w.t, 'observed');
  },
});
