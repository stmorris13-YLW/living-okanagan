// The usual and the record of each day, as cities/kelowna/bake/climate.mjs makes them and as they stand in the city's file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a script without types
import { DAYS, table, TOWNS } from '../bake/climate.mjs';

type Row = [number, number, number, number, number, number, number]; const text = readFileSync(new URL('../static/city/climate.json', import.meta.url), 'utf8');
const C = JSON.parse(text) as { usual: number[]; around: number; read: string; source: string[]; towns: Record<string, { since: number; to: string; days: Row[] }> }, day = (t: string, d: string) => C.towns[t].days[DAYS.indexOf(d)];

describe('making it', () => {
  it('takes the usual from 1991 to 2020 and the days around, over New Year too, and the record from every year', () => {
    const high: Record<string, number> = {}, low: Record<string, number> = {}; for (let y = 1980; y < 2025; y++) for (const d of DAYS as string[]) if (d !== '02-29' || y % 4 === 0) { high[`${y}-${d}`] = y < 1991 || y > 2020 ? 40 : 10; low[`${y}-${d}`] = -5; }
    high['1980-01-01'] = 50; high['1999-12-27'] = 460; const t = table(high, low) as Row[]; expect(t).toHaveLength(366); expect(t[0]).toEqual([11, -5, 50, 1980, -5, 2024, 45]); expect(t[DAYS.indexOf('07-01')].slice(0, 4)).toEqual([10, -5, 40, 2024]); expect(t[DAYS.indexOf('02-29')][6]).toBe(12);
  });
  it('gives no usual where a fifth of the days are missing', () => { const few = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`${1991 + i}-07-01`, 30])); expect((table(few, few) as Row[])[DAYS.indexOf('07-01')]).toEqual([null, null, 30, 2010, 30, 2010, 20]); });
});

describe('the file', () => {
  it('has every day for the four towns, and says whose it is and which years are the usual', () => {
    expect(Object.keys(C.towns)).toEqual(Object.keys(TOWNS)); expect([C.usual, C.around]).toEqual([[1991, 2020], 7]); expect(C.source[0]).toMatch(/Environment and Climate Change/); expect(C.read).toMatch(/^20\d\d-\d\d-\d\d$/); expect(text.length).toBeLessThan(60e3);
    for (const [n, t] of Object.entries(C.towns)) { expect(t.days).toHaveLength(366); expect(t.since).toBeLessThan(1908); for (const [h, l, H, , L] of t.days) expect(H > h && h > l && l > L, n).toBe(true); }
  });
  // read on 29 December 2026 in the service's own list of records, ltce-temperature
  it.each([['Kelowna', '06-29', 45.7, 2021], ['Vernon', '06-29', 44.2, 2021], ['Penticton', '06-29', 41.3, 2021], ['Penticton', '12-30', 8.9, 1912], ['Penticton', '05-12', 31.6, 1993], ['Vernon', '01-01', 8.3, 1902]])('has the hottest of %s on %s', (t, d, v, y) => { expect(day(t, d).slice(2, 4)).toEqual([v, y]); });
  it.each([['Kelowna', '12-30', -36.1, 1968], ['Vernon', '12-30', -36.1, 1968], ['Penticton', '12-30', -27.2, 1968], ['Kelowna', '01-01', -27.7, 1979], ['Vernon', '07-01', 5, 1948], ['Penticton', '07-01', 3.3, 1907]])('has the coldest of %s on %s', (t, d, v, y) => { expect(day(t, d).slice(4, 6)).toEqual([v, y]); });
});
