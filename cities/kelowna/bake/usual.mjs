#!/usr/bin/env node
/**
 * What is usual at each river and lake gauge for the time of year, from its own past: the middle half of the monthly means of
 * its last thirty years on record (HYDAT, the archive of the Water Survey of Canada). A gauge with under ten years of a month
 * gets none for it. Run by hand, about once a year when HYDAT has a new year in it:
 *
 *   node cities/kelowna/bake/usual.mjs
 *
 * It writes cities/kelowna/adapters/env/_usual.json, which is kept with the code so that no visitor waits for a century of history.
 */
import { readFileSync, writeFileSync } from 'node:fs';
const API = 'https://api.weather.gc.ca/collections/hydrometric-monthly-mean/items?f=json&limit=10000&skipGeometry=true&properties=DATE,MONTHLY_MEAN_LEVEL,MONTHLY_MEAN_DISCHARGE&STATION_NUMBER=';
const HERE = new URL('../adapters/env/', import.meta.url), ids = [...new Set(readFileSync(new URL('water.ts', HERE), 'utf8').match(/\b08[A-Z]{2}\d{3}\b/g))].sort();
const YEARS = 30, LEAST = 10, round = (v) => +v.toPrecision(3);
const at = (s, q) => { const i = (s.length - 1) * q, a = Math.floor(i); return s[a] + (s[Math.min(s.length - 1, a + 1)] - s[a]) * (i - a); };

async function rows(id) {
  for (let k = 0; ; k++) try {
    const r = await fetch(API + id, { signal: AbortSignal.timeout(40e3), headers: { 'user-agent': 'open-data-client/1.0' } }); if (!r.ok) throw new Error('HTTP ' + r.status);
    return (await r.json()).features.map((f) => f.properties);
  } catch (e) { if (k > 2) throw new Error(`${id}: ${e.message}`); await new Promise((ok) => setTimeout(ok, 2000 * (k + 1))); }
}
async function usual(id) {
  const all = await rows(id), of = all.some((r) => r.MONTHLY_MEAN_DISCHARGE != null) ? 'flow' : 'level', key = of === 'flow' ? 'MONTHLY_MEAN_DISCHARGE' : 'MONTHLY_MEAN_LEVEL', have = all.filter((r) => r[key] != null);
  const to = Math.max(...have.map((r) => +r.DATE.slice(0, 4))), from = to - YEARS + 1, late = have.filter((r) => +r.DATE.slice(0, 4) >= from); if (!late.length) return null;
  const months = Array.from({ length: 12 }, (_, m) => { const v = late.filter((r) => +r.DATE.slice(5, 7) === m + 1).map((r) => r[key]).sort((a, b) => a - b); return v.length < LEAST ? null : of === 'level' ? [at(v, 0.25), at(v, 0.75)].map((x) => +x.toFixed(3)) : [round(at(v, 0.25)), round(at(v, 0.75))]; });
  return months.some(Boolean) ? { of, from: Math.min(...late.map((r) => +r.DATE.slice(0, 4))), to, months } : null;
}
const out = {}; for (let i = 0; i < ids.length; i += 5) await Promise.all(ids.slice(i, i + 5).map(async (id) => { const u = await usual(id); if (u) out[id] = u; else console.log(`${id}: too little history`); }));
writeFileSync(new URL('_usual.json', HERE), '{\n' + Object.keys(out).sort().map((k) => ` ${JSON.stringify(k)}: ${JSON.stringify(out[k])}`).join(',\n') + '\n}\n');
console.log(`${Object.keys(out).length} of ${ids.length} gauges written`);
