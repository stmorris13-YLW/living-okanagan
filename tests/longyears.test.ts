import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mean, path, range, SPANS, type LongYears } from '../web/src/ui/longyears.ts';
import { blossom } from '../web/src/engine/sky.ts';
// @ts-expect-error a script without types
import { series } from '../cities/kelowna/bake/longyears.mjs';

const read = (f: string) => JSON.parse(readFileSync(new URL('../cities/kelowna/' + f, import.meta.url), 'utf8')), F = read('static/city/longyears.json') as LongYears, of = (n: string, y: number) => F.towns[n][1][y - F.towns[n][0]];

describe('the long records', () => {
  it('have the figures of the source: the first, the last and three between', () => {   // read by hand from the service, 30 December 2026
    expect([of('Kelowna', 1903), of('Kelowna', 2020), of('Kelowna', 2018)]).toEqual([4.9, 8.4, 8.5]); expect([of('Vernon', 1902), of('Vernon', 2019), of('Vernon', 2020)]).toEqual([7.1, 8.1, 8.7]); expect([of('Penticton', 1909), of('Penticton', 1910), of('Penticton', 2020)]).toEqual([7.9, null, 9.8]); expect([of('Summerland', 1908), of('Summerland', 1910), of('Summerland', 2020)]).toEqual([8.9, 8.7, 9.9]);
  });
  it('take the service’s word for no figure as none', () => { const p = (y: number, t: number, g = 'Annual') => ({ year__annee: y, temp_mean__temp_moyenne: t, period_group__groupe_periode: g }); expect(series([p(1902, 7.1), p(1900, -9999.9), p(1904, 7.6), p(1903, -9999.9), p(1903, 3, 'Seasonal')])).toEqual([1902, [7.1, null, 7.6]]); });
  it('are drawn to one scale, and broken off where a year is missing', () => { const r = range(F.towns); expect([r.a, r.b]).toEqual([1902, 2020]); expect(path([1900, [1, 2, null, 3, null, 4, 5]], (y) => y - 1900, (c) => c)).toBe('M0.0 1.0L1.0 2.0M3.0 3.0h.1M5.0 4.0L6.0 5.0'); });
  it('give a mean of thirty years only where at most three are missing', () => { for (const t of Object.values(F.towns)) for (const s of SPANS) expect(mean(t, s)).not.toBeNull(); expect(mean([1911, Array.from({ length: 30 }, (_, i) => (i < 4 ? null : 8))], [1911, 1940])).toBeNull(); expect(mean([1911, Array.from({ length: 30 }, (_, i) => (i < 3 ? null : 8))], [1911, 1940])).toBe(8); });
});

describe('blossom', () => {
  const days = read('city.json').blossom, on = (m: number, d: number) => blossom(Date.UTC(2027, m - 1, d, 20), days);
  it('comes and goes by the usual days of the city', () => { expect([on(1, 20), on(4, 14), on(4, 23), on(5, 1), on(5, 15), on(7, 1)]).toEqual([0, 0, 1, 1, 0, 0]); expect(on(4, 18)).toBeGreaterThan(0); expect(on(4, 18)).toBeLessThan(1); });
  it('is none in a city that does not say when', () => { expect(blossom(Date.UTC(2027, 3, 28), null as never)).toBe(0); expect(read('../boston/city.json').blossom).toBeUndefined(); });
});
