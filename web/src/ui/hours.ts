import './hours.css';
import { CITY } from '../../../shared/city.ts';
import { sunMoon } from '../engine/sky.ts';
import type { Clock } from './clock.ts';
import { dayKey, fTime, h, hourIn } from './dom.ts';

/**
 * The light by the names people have for it. Dawn, noon, golden hour, dusk and night are worked out from the sun of the day that is
 * looked at: today's, or with a season its middle, for the sun of December never stands where that of July does. In a city with `hours`.
 */
export type Named = 'dawn' | 'noon' | 'golden' | 'dusk' | 'night';
type Look = Clock['preview'];
export const NAMES: [Named, string][] = [['dawn', 'Dawn'], ['noon', 'Noon'], ['golden', 'Golden hour'], ['dusk', 'Dusk'], ['night', 'Night']];
export const LOOKS: [string, Look][] = [['As it is', null], ['Spring', 'spring'], ['Summer', 'summer'], ['Autumn', 'autumn'], ['Snow', 'snow'], ['Rain', 'rain'], ['Fog', 'fog']];
/** a day in the middle of each season; rain and fog come in all of them */
const MIDDLE: Partial<Record<NonNullable<Look>, [number, number]>> = { spring: [4, 25], summer: [7, 15], autumn: [10, 15], snow: [1, 15] };
/** The day whose sun a season is shown by; null for the day itself. */
export function dayOf(look: Look, seasons = CITY.seasons ?? 'north'): [number, number] | null { const d = look && seasons !== 'evergreen' ? MIDDLE[look] : null; return !d ? null : seasons === 'south' ? [((d[0] + 5) % 12) + 1, d[1]] : d; }
/** The hours of that day by name, as the clock of the city has them, 0 to 24. Dawn and dusk are halfway through the twilight, when the lamps are still lit; the golden hour is the evening's, with the sun a hand above the horizon. */
export function hoursOf(at: number, sun = (t: number) => sunMoon(t).sun.alt): Record<Named, number> {
  const M = 60e3, from = at - hourIn(at) * 3600e3; let noon = from, high = -99; for (let t = from; t < from + 864e5; t += 5 * M) { const a = sun(t); if (a > high) { high = a; noon = t; } }
  // from noon backward or forward to where the sun is as low as that; a day on which it never is has the lowest it gets
  const to = (alt: number, way: 1 | -1) => { let best = noon, low = 99; for (let t = noon; Math.abs(t - noon) <= 12 * 3600e3; t += way * 2 * M) { const a = sun(t); if (a <= alt) return t; if (a < low) { low = a; best = t; } } return best; };
  const o = { dawn: to(-4, -1), noon, golden: to(Math.min(6, high * 0.4), 1), dusk: to(-5, 1), night: to(-18, 1) }; return Object.fromEntries(Object.entries(o).map(([k, t]) => [k, hourIn(t)])) as Record<Named, number>;
}
/** The name of the light at an hour, where one fits to within a few minutes. */
export const namedAt = (hour: number, o: Record<Named, number>): Named | null => NAMES.find(([k]) => { const d = Math.abs(hour - o[k]) % 24; return Math.min(d, 24 - d) < 0.09; })?.[0] ?? null;
const say = (k: Named | null) => NAMES.find(([q]) => q === k)?.[1].toLowerCase();
/** What is being previewed, in words: "golden hour in summer, 20:09", "autumn", "rain, light at 13:00". */
export function previewed(look: Look, hour: number | null, time: string, o: Record<Named, number> | null): string {
  const n = hour != null && o ? say(namedAt(hour, o)) : null, s = look && (dayOf(look, 'north') ? (look === 'snow' ? 'winter snow' : look) : look); if (hour == null) return s ?? ''; return n ? `${n}${s ? ` in ${look === 'fog' || look === 'rain' ? 'the ' : ''}${s}` : ''}, ${time}` : `${s ? `${s}, ` : ''}light at ${time}`;
}
/** seasons with an hour that shows them well; the one it is now is left out */
const PAIRS: [string, NonNullable<Look>, Named][] = [['Summer evening', 'summer', 'golden'], ['Autumn at golden hour', 'autumn', 'golden'], ['Snow at dusk', 'snow', 'dusk'], ['Spring morning', 'spring', 'dawn'], ['Winter night', 'snow', 'night']];

/** Everything as it is now, with one press: the light, the season and, when the past was being played, the time. */
export function backToNow(c: Clock) { c.preview = null; c.day = null; c.lightOffset = null; if (!c.isLive) c.goLive(); else c.fire(); }
/** worked out once for each day that is looked at */
let last: { day: string; o: Record<Named, number> } | null = null; const today = (c: Clock) => { const t = c.dayTime(), day = dayKey(t); if (last?.day !== day) last = { day, o: hoursOf(t) }; return last.o; };
const set = (c: Clock, look: Look, k: Named | null) => { c.day = null; c.preview = look; c.lightOffset = k ? today(c)[k] : c.lightOffset; c.fire(); };
/** After dark: the sun is as low as at the end of dawn's twilight, or lower, and the lamps are lit. */
export const dark = (c: Clock) => sunMoon(c.lightTime()).sun.alt < -4;
/** The map by the light of noon, as the preview the Time drawer has: only the light, and it is said to be one until it is put back. */
export const seeDay = (c: Clock) => set(c, c.preview, 'noon');
/** The name of the light stays when the season is changed: golden hour in summer is not at the hour of golden hour in winter. */
export function turnTo(c: Clock, look: Look) { const k = c.lightOffset == null ? null : namedAt(c.lightOffset, today(c)); set(c, look, k); }
let fresh: { in: HTMLElement; live: boolean; now: () => void } | null = null;
/** Brings the part of the drawer that shows the light up to date without drawing it anew: the finger and the keyboard stay where they are. False where the whole drawer has to be drawn. */
export function freshen(drawer: HTMLElement, c: Clock): boolean { if (!fresh || !drawer.contains(fresh.in) || fresh.live !== c.isLive) return false; fresh.now(); return c.isLive || fresh.in.contains(document.activeElement) || !!fresh.in.querySelector(':active'); }
/** The first part of the Time drawer. */
export function lightPart(c: Clock): Node[] {
  const chips: [HTMLElement, () => boolean][] = [], chip = (n: string, on: () => boolean, f: () => void) => { const b = h('button', { onclick: f }, n); chips.push([b, on]); return b; }, named = () => (c.lightOffset == null ? null : namedAt(c.lightOffset, today(c)));
  const line = h('p', { class: 'quiet lt', role: 'status' }), time = h('output', {}), hour = h('input', { type: 'range', min: 0, max: 24, step: 0.05, 'aria-label': 'Hour of the light', oninput: () => c.setLight(+hour.value) }), back = h('button', { onclick: () => backToNow(c) }, 'As it is now');
  const month = new Date(c.now()).getUTCMonth(), off = (l: NonNullable<Look>) => { const d = Math.abs((dayOf(l)?.[0] ?? 0) - 1 - month); return Math.min(d, 12 - d); };
  const box = h('div', { class: 'light' }, h('div', { class: 'dh' }, h('h2', {}, 'Light and season'), back), line,
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Light' }, ...NAMES.map(([k, n]) => chip(n, () => named() === k, () => set(c, c.preview, k)))),
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Season and weather' }, ...LOOKS.map(([n, l]) => chip(n, () => c.preview === l, () => turnTo(c, l)))),
    h('label', { class: 'hour' }, h('span', {}, 'Any hour'), hour, time),
    h('p', { class: 'quiet' }, 'Together: ', ...PAIRS.filter(([, l]) => off(l) > 1).slice(0, 4).flatMap(([n, l, k], i) => [i ? ' · ' : '', h('button', { class: 'lk', onclick: () => set(c, l, k) }, n)])));
  const now = () => {
    const shown = !!c.preview || c.lightOffset != null, says = c.isLive ? (shown ? 'A preview of light and season. Vehicles, readings and events are still those of now.' : `This is the light of now, by the real sun over ${CITY.name}.`) : shown ? 'A preview of light and season over a recording. What moves and what is read is of the time recorded, not of this light.' : 'This is the light at the time of the recording, by the real sun.';
    if (line.textContent !== says) line.textContent = says; for (const [b, on] of chips) { const y = on(); b.classList.toggle('on', y); b.setAttribute('aria-pressed', String(y)); } back.className = shown || !c.isLive ? 'now' : 'on'; time.textContent = fTime(c.lightTime()); if (!hour.matches(':active')) hour.value = String(c.lightHour());
  };
  now(); fresh = { in: box, live: c.isLive, now }; return [box];
}
/** What is previewed now, in words; empty when nothing is. */
export const previewOf = (c: Clock) => (c.preview || c.lightOffset != null ? previewed(c.preview, c.lightOffset, fTime(c.lightTime()), today(c)) : '');
/** The bar at the foot while the light or the season is not that of now. */
export function previewBar(c: Clock): Node[] {
  return [h('span', {}, h('b', {}, 'Preview: '), previewOf(c), h('small', {}, 'What moves and what is read is of now')), h('button', { onclick: () => backToNow(c) }, 'Back to now')];
}
