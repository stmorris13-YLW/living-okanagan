// The samples of the water of five lakes (cities/kelowna/bake/lakes.py) and what a card says of them. The rules: docs/WATER-QUALITY-ASSESSMENT.md.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { CITY } from '../../../shared/city.ts';
import { newest, type LakesFile, type Sample } from '../../../web/src/live/lakes.ts';
import { dayOf, down, said } from '../../../web/src/ui/lakewater.ts';

const text = readFileSync(new URL('../static/city/lakes.json', import.meta.url), 'utf8'), F = JSON.parse(text) as LakesFile, at = (lake: string, place: string) => F.lakes.find((l) => l.n === lake)!.at.find((p) => p.n === place)!;
const on = (l: Sample[], d: number) => l.find((s) => s[0] === d)?.[1];

it('has the five lakes that city.json names, each a name on the map, and the four places of Okanagan Lake apart', () => {
  expect(F.lakes.map((l) => l.n)).toEqual(CITY.sampled); for (const l of F.lakes) expect(CITY.labels!.water!.some((w) => w[0] === l.n), l.n).toBe(true);
  expect(F.lakes.map((l) => l.at.length)).toEqual([4, 1, 1, 1, 1]); expect(gzipSync(text).length).toBeLessThan(9000);
});
it('has a day for every value, in its season, one for a year, and a depth for every bottle', () => {
  for (const l of F.lakes) for (const p of l.at) for (const [k, q] of [['c', p.c], ['p', p.p]] as const) q.forEach((s, i) => {
    expect(s.length, `${l.n}, ${p.n}`).toBeGreaterThan(20); expect(new Set(s.map((x) => Math.floor(x[0] / 1e4))).size).toBe(s.length); expect(s).toEqual([...s].sort((a, b) => a[0] - b[0]));
    for (const x of s) { const md = x[0] % 1e4; expect(i ? md >= 815 && md <= 930 : md >= 301 && md <= 430, String(x)).toBe(true); expect(x[1]).toBeGreaterThan(0); expect(x[1]).toBeLessThan(k === 'c' ? 19 : 200); expect(x.length === 5 ? x[4] : 1).toBe(1); expect(Math.min(x.length, 4)).toBe(k === 'c' ? 2 : 4); }
  });
});
it('agrees with the yearly reports of the Province for Okanagan Lake (2023, tables 5 and 8; 2024, text and tables 5 and 8)', () => {
  const kelowna = at('Okanagan Lake', 'Off Kelowna'), south = at('Okanagan Lake', 'North of Summerland'), centre = at('Okanagan Lake', 'North of Okanagan Centre'), arm = at('Okanagan Lake', 'Armstrong Arm');
  // the highest of a table, where it is the first of spring or the last of the summer; the reports give phosphorus to the thousandth of a milligram
  expect([on(centre.c[0], 20240312), on(south.c[1], 20240903), on(kelowna.c[1], 20240903), on(centre.c[1], 20240829), on(arm.c[1], 20240829)]).toEqual([14.1, 10, 9.7, 9.9, 6.2]);
  expect([on(south.c[1], 20230912), on(kelowna.c[1], 20230914), on(arm.c[1], 20230913)]).toEqual([8.3, 7.4, 3.8]);
  expect(Math.round(on(centre.p[1], 20240829)!)).toBe(3); expect(Math.round(on(kelowna.p[1], 20240903)!)).toBe(4);
});
it('agrees with the study of Kalamalka and Wood Lakes for 2025 (table 2, shallow)', () => {
  const k = at('Kalamalka Lake', 'Deep basin'), w = at('Wood Lake', 'Deep basin'); expect([on(k.p[0], 20250408), on(k.p[1], 20250908), on(w.p[0], 20250403), on(w.p[1], 20250909)]).toEqual([6.9, 3.3, 53.7, 14.8]);
});
it('marks what was too little to be measured: "less than 2" is not "2"', () => {
  const l = at('Okanagan Lake', 'Off Kelowna').p; expect(l[0].find((s) => s[0] === 20060301)).toEqual([20060301, 2, 1, 10, 1]); expect(F.lakes.flatMap((q) => q.at.flatMap((p) => p.p.flat())).filter((s) => s[4])).toHaveLength(20); expect(F.lakes.flatMap((q) => q.at.flatMap((p) => p.c.flat())).filter((s) => s[4])).toHaveLength(0);
});
it('has none of the values that cannot be', () => {
  expect(on(at('Skaha Lake', 'Opposite Gillies Creek').c[1], 20060907)).toBeUndefined(); expect(on(at('Okanagan Lake', 'North of Okanagan Centre').c[1], 20080819)).toBeUndefined(); expect(on(at('Ellison Lake', 'Middle of the lake').c[1], 20120917)).toBeUndefined();
});
it('says when and how deep, and takes the later of the two seasons for the last', () => {
  expect(dayOf(20260908)).toBe('8 September 2026'); expect(down([1, 1, 1, 11])).toBe('from 1 to 11 m down'); expect(down([1, 1, 1, 1])).toBe('1 m down'); expect(down([1, 1])).toBe('');
  expect(said([1, 2, 1, 11, 1], 'µg/L')).toBe('less than 2 µg/L'); expect(said([1, 2, 1, 11], 'µg/L')).toBe('2 µg/L');
  expect(newest([[[20250301, 1]], [[20240901, 2]]])).toEqual([20250301, 1]); expect(newest([[], []])).toBeUndefined();
});
it('says nothing on the page of today, of a grade or of what one may do', () => {
  const src = readFileSync(new URL('../../../web/src/ui/lakewater.ts', import.meta.url), 'utf8'), said = src.slice(src.indexOf('export function lakePart')); expect(said).not.toMatch(/\bnow\b|\bsafe|\bgood\b|\bpoor\b|\bclean/i); expect(said).toMatch(/they do not tell how the water is today/);
});
