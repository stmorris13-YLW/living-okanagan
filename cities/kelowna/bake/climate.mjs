#!/usr/bin/env node
/**
 * What each day of the year is like in the four towns with long records: the usual high and low, and the highest and lowest ever measured,
 * from the daily records of Environment and Climate Change Canada. Run by hand, about once a year:
 *
 *   node cities/kelowna/bake/climate.mjs
 *
 * It writes cities/kelowna/static/city/climate.json. "Usual" is ours: the mean of 1991 to 2020 over the 15 days around the day; the official
 * normals end in 2010. The record is of all stations that the service itself joins into one (ltce-stations), so it is not one place, and
 * nothing here may be used to tell how the climate changed: the stations stood in warmer and colder spots.
 */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const API = 'https://api.weather.gc.ca/collections/', PAGE = 5000, FROM = 1991, TO = 2020, AROUND = 7;
export const TOWNS = { Kelowna: 'VSBC48V', Vernon: 'VSBC27V', Penticton: 'VSBC84V', Summerland: 'VSBC54V' };
const HIGH = 'DAILY MAXIMUM TEMPERATURE', LOW = 'DAILY MINIMUM TEMPERATURE';
/** the days of a year that has 29 February, '01-01' to '12-31' */
export const DAYS = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2000, 0, 1 + i)).toISOString().slice(5, 10));

/** {usual: [high, low] or null, record: [highest, its year, lowest, its year], years} for each of DAYS. high, low: {'1991-06-29': °C} */
export function table(high, low) {
  const at = new Map(DAYS.map((d, i) => [d, i])), sum = [high, low].map(() => DAYS.map(() => [0, 0])), rec = DAYS.map(() => [null, null, null, null]), years = DAYS.map(() => new Set());
  [high, low].forEach((s, k) => { for (const [date, v] of Object.entries(s)) {
    const y = +date.slice(0, 4), i = at.get(date.slice(5)), r = rec[i]; years[i].add(y);
    if (r[2 * k] === null || (k ? v < r[2 * k] : v > r[2 * k]) || v === r[2 * k] && y > r[2 * k + 1]) { r[2 * k] = v; r[2 * k + 1] = y; }   // the last year of two that are as hot
    if (y >= FROM && y <= TO) for (let d = -AROUND; d <= AROUND; d++) { const o = sum[k][(i + d + 366) % 366]; o[0] += v; o[1]++; }
  } });
  const least = (2 * AROUND + 1) * (TO - FROM + 1) * 0.8, mean = ([t, n]) => (n < least ? null : +(t / n).toFixed(1));
  return DAYS.map((_, i) => [mean(sum[0][i]), mean(sum[1][i]), ...rec[i], years[i].size]);
}
async function ask(what, q) {
  for (let k = 0; ; k++) try { const r = await fetch(`${API}${what}/items?${new URLSearchParams({ f: 'json', ...q })}`, { signal: AbortSignal.timeout(90e3), headers: { 'user-agent': 'open-data-client/1.0' } }); if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); if (!Array.isArray(j.features)) throw new Error('no list'); return j; } catch (e) { if (k > 4) throw new Error(`${what}: ${e.message}`); await new Promise((ok) => setTimeout(ok, 2000 * (k + 1))); }
}
/** a station's days, by decade: a long answer can come back short without an error, so what came is counted against what the service has */
async function days(id, field, from, to) {
  const out = {}; for (let a = from; a <= to; a = `${+a.slice(0, 3) + 1}0-01-01`) {
    const b = [`${a.slice(0, 3)}9-12-31`, to].sort()[0];
    const j = await ask('climate-daily', { CLIMATE_IDENTIFIER: id, datetime: `${a}/${b}`, limit: PAGE, properties: `LOCAL_DATE,${field}`, skipGeometry: 'true' }); if (j.features.length !== j.numberMatched) throw new Error(`${id} ${a}: ${j.features.length} of ${j.numberMatched} days came`);
    for (const { properties: p } of j.features) { const d = p.LOCAL_DATE.slice(0, 10); if (p[field] != null && d >= a && d <= b) out[d] = p[field]; }
  }
  return out;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const today = new Date().toISOString().slice(0, 10), towns = {};
  for (const [town, id] of Object.entries(TOWNS)) {
    const all = (await ask('ltce-stations', { VIRTUAL_CLIMATE_ID: id, limit: 100 })).features.map((f) => f.properties), series = {};
    for (const [el, field] of [[HIGH, 'MAX_TEMPERATURE'], [LOW, 'MIN_TEMPERATURE']]) { const l = all.filter((p) => p.ELEMENT_NAME_E === el); if (!l.length) throw new Error(`${town}: no stations`); series[el] = Object.assign({}, ...(await Promise.all(l.map((p) => days(p.CLIMATE_IDENTIFIER, field, p.START_DATE.slice(0, 10), (p.END_DATE ?? today).slice(0, 10)))))); }
    const h = Object.keys(series[HIGH]).sort(), t = table(series[HIGH], series[LOW]);
    // the service's own list of records knows a few days that its daily records have lost
    const own = (await ask('ltce-temperature', { VIRTUAL_CLIMATE_ID: id, limit: 400 })).features.map((f) => f.properties); if (own.length !== 366) throw new Error(`${town}: ${own.length} days of records came`);
    for (const p of own) { const d = `${String(p.LOCAL_MONTH).padStart(2, '0')}-${String(p.LOCAL_DAY).padStart(2, '0')}`, r = t[DAYS.indexOf(d)]; for (const [k, v, y] of [[2, p.RECORD_HIGH_MAX_TEMP, p.RECORD_HIGH_MAX_TEMP_YR], [4, p.RECORD_LOW_MIN_TEMP, p.RECORD_LOW_MIN_TEMP_YR]]) if (v !== r[k]) { console.log(`${town} ${d}: ${r[k]} by the days, ${v} in ${y} by the list of records`); if (k === 2 ? v > r[k] : v < r[k]) { r[k] = v; r[k + 1] = y; } } }
    towns[town] = { since: +h[0].slice(0, 4), to: h.at(-1), days: t }; console.log(town, h.length, 'days with a high,', h[0], 'to', h.at(-1));
  }
  const row = JSON.stringify, head = { note: 'made by cities/kelowna/bake/climate.mjs', source: ['Environment and Climate Change Canada', 'https://climate.weather.gc.ca/'], read: today, usual: [FROM, TO], around: AROUND, columns: ['usual high', 'usual low', 'highest', 'in', 'lowest', 'in', 'years measured'], first: DAYS[0] };
  writeFileSync(new URL('../static/city/climate.json', import.meta.url), `${row(head).slice(0, -1)},"towns":{\n${Object.entries(towns).map(([n, t]) => `${row(n)}:{"since":${t.since},"to":${row(t.to)},"days":[\n${t.days.map(row).join(',\n')}]}`).join(',\n')}}}\n`);
}
