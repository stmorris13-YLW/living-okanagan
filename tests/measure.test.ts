import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { areaOff, between, crosses, heightOff, inside, length, lineOff, NOT, surface, told, type Spot, surfaceAt } from '../web/src/ui/measure.ts';
import { toX, toZ } from '../shared/geo.ts';
import { CITY } from '../shared/city.ts';

const read = (f: string) => JSON.parse(readFileSync(new URL('../cities/kelowna/' + f, import.meta.url), 'utf8')), kelowna = read('city.json'), rule = kelowna.measure;
const p = (lat: number, lon: number, off = 2): Spot => ({ x: toX(lon), z: toZ(lat), off }), at = (x: number, z: number, off = 2): Spot => ({ x, z, off });

describe('a distance', () => {
  // the lengths are those of PROJ's geodesic on WGS 84, worked out apart from this page (pyproj, 30 December 2026)
  const PAIRS: [string, [number, number], [number, number], number][] = [['the airports of Kelowna and Penticton', [49.9561, -119.3778], [49.4631, -119.6022], 57171.9], ['Big White and SilverStar', [49.7245, -118.9287], [50.3596, -119.0573], 71240.2], ['Kelowna and Vernon', [49.8872, -119.4965], [50.267, -119.272], 45198.5], ['Peachland and Big White', [49.774, -119.737], [49.7245, -118.9287], 58511.8], ['downtown Kelowna and its airport', [49.8872, -119.4965], [49.9561, -119.3778], 11462.6]];
  for (const [n, a, b, m] of PAIRS) it.runIf(CITY.id === 'kelowna')(`is within a thousandth between ${n}`, () => { expect(Math.abs(between(p(...a), p(...b)) / m - 1)).toBeLessThan(0.001); });
  it('is said no more finely than it is known', () => { expect(length(1234.4, 3, true)).toBe('1.234 km'); expect(length(1234.4, 12, true)).toBe('1.23 km'); expect(length(57171.9, 150, true)).toBe('57.2 km'); expect(length(341.7, 2, true)).toBe('342 m'); expect(length(341.7, 25, true)).toBe('340 m'); expect(length(100, 1, false)).toBe('328 ft'); expect(length(16093.44, 20, false)).toBe('10.00 mi'); });
  it('is out by more with every point', () => { expect(lineOff([at(0, 0, 3), at(9, 0, 4)])).toBeCloseTo(5); expect(lineOff([at(0, 0, 3), at(5, 0, 3), at(9, 0, 4)])).toBeGreaterThan(5); });
  it('says that it is straight, and how sure it is', () => { const t = told('line', [at(0, 0), at(300, 400)], { rule, metric: true }); expect(t.big).toBe('500 m'); expect(t.small).toMatch(/not along the roads\. To within about 5 m/); expect(told('line', [at(0, 0)], { rule }).big).toBe(''); });
});

describe('an area', () => {
  it.runIf(CITY.id === 'kelowna')('agrees with PROJ on 161 square kilometres in the south of the map', () => { const l = [p(49.45, -119.6), p(49.45, -119.4), p(49.55, -119.4), p(49.55, -119.6)]; expect(Math.abs(inside(l) / 161126884 - 1)).toBeLessThan(0.001); });
  it('does not mind which way round it is drawn', () => { const l = [at(0, 0), at(100, 0), at(100, 100), at(0, 100)]; expect(inside(l)).toBeCloseTo(inside([...l].reverse()), 6); expect(inside(l) / 1e4).toBeCloseTo(1, 1); });
  it('is none where the outline crosses itself', () => { const bow = [at(0, 0), at(100, 100), at(100, 0), at(0, 100)]; expect(crosses(bow)).toBe(true); expect(told('area', bow, { rule }).big).toBe(''); expect(told('area', bow, { rule }).small).toContain('crosses itself'); expect(crosses([at(0, 0), at(100, 0), at(100, 100), at(0, 100)])).toBe(false); });
  it('is written in the unit for its size', () => { expect(surface(850, 10, true)).toBe('850 m²'); expect(surface(77e4, 4e4, true)).toBe('77 ha'); expect(surface(1.234e7, 1e5, true)).toBe('12.3 km²'); expect(surface(4046.86 * 40, 4046.86, false)).toBe('40 acres'); });
  it('is out by more when its points are', () => { const l = (o: number) => [at(0, 0, o), at(100, 0, o), at(100, 100, o), at(0, 100, o)]; expect(areaOff(l(10))).toBeCloseTo(areaOff(l(5)) * 2, 6); });
});

describe('a height', () => {
  const high = () => 412.3, one = [at(0, 0)];
  it('says what the ground was read from and how far out it may be', () => {
    expect(told('height', one, { high, surveyed: true, slope: 0, rule, metric: true })).toEqual({ big: '412 m', small: `Above sea level: the ground, not a roof or a treetop. Read from ${rule.survey}, and likely right to within 1 m.` });
    expect(told('height', one, { high, surveyed: false, slope: 0.3, rule, metric: true }).small).toContain(`Read from ${rule.rest}, and likely right to within 7 m`);
  });
  it('is less sure on a slope, and where there was no survey', () => { expect(heightOff(rule, true, 0)).toBeLessThan(heightOff(rule, true, 0.2)); expect(heightOff(rule, true, 0.2)).toBeLessThan(heightOff(rule, false, 0)); expect(heightOff(rule, false, 0)).toBeLessThan(heightOff(rule, false, 0.2)); });
  it('tells water from land, and waits for the heights', () => { expect(told('height', one, { high, water: 342, rule, metric: true })).toMatchObject({ big: '342 m' }); expect(told('height', one, { high, water: 342, rule }).small).toContain('not its depth'); expect(told('height', one, { high, loading: true, rule }).big).toBe(''); });
});

describe('the ground that counts as surveyed', () => {
  it('is ground the bake takes from the survey', () => { const b = read('bake.json'), l = new Set([...b.lidar, ...b.lidar_ground, ...b.lidar_land.flatMap((q: any) => q.areas)]); expect(rule.surveyed.filter((n: string) => !l.has(n))).toEqual([]); });
  it('leaves out Okanagan Landing, which holds a reserve that kept the older ground', () => expect(rule.surveyed).not.toContain('Okanagan Landing'));
});
it('is never offered for more than looking', () => expect(NOT).toMatch(/Not for navigation, building/));
describe('what a review found', () => {
  const rule = { surveyed: [], survey: 'a survey', rest: 'a coarse model', right: [[1, 3], [4, 6]] as [[number, number], [number, number]] }, p = (x: number, z: number, off = 2) => ({ x, z, off });
  it('gives no height where the map has none, nor before it is known whether it is water', () => { const o = { rule, high: () => 400, metric: true }; expect(told('height', [p(0, 0)], { ...o, out: true }).big).toBe(''); expect(told('height', [p(0, 0)], { ...o, wet: 'asked' }).big).toBe(''); expect(told('height', [p(0, 0)], { ...o, wet: 'failed' }).small).toMatch(/could not be looked up/); });
  it('says more doubt for a height on a slope whose point may be far off', () => { const say = (off: number) => told('height', [p(0, 0, off)], { rule, high: () => 400, slope: 0.3, metric: true }).small; expect(say(2)).toMatch(/within 7 m/); expect(say(40)).toMatch(/within 18 m/); });
  it('never says less than the error of an area, in acres too', () => { const l = [p(0, 0, 9), p(300, 0, 9), p(300, 300, 9), p(0, 300, 9)], m = /within about ([\d.,]+) acres?/.exec(told('area', l, { rule, metric: false }).small); expect(Number(m![1].replace(',', '')) * 4046.86).toBeGreaterThanOrEqual(areaOff(l)); });
});

describe('the height of water', () => {
  const box = (x: number) => [x, 0, x + 1000, 0, x + 1000, 1000, x, 1000], c = { lake: { names: ['Long Lake'], level: 342 }, lakes: [{ names: ['Green Lake'], level: 391.6 }], shores: { 'Long Lake': box(0), 'Low Lake': box(5000), 'Green Lake': box(9000) } } as unknown as Parameters<typeof surfaceAt>[3];
  const at = (x: number, ground = 342, drawn: number | null = null, city = c) => surfaceAt(x, -500, { tide: 341.26, ground, drawn: () => drawn }, city);
  it('is that of its own lake: the gauge, its own level, or none where the map has it wrong', () => { expect([at(500), at(5500), at(9500, 391)]).toEqual([341.26, 'unsure', 391.6]); });
  it('is not that of a lake for a creek or a pond beside it, and is for its own water a little outside the outline', () => { expect([at(1080, 366.9), at(1080, 343, 343)]).toEqual([366.9, 343]); expect([at(1300), at(6300)]).toEqual([341.26, 'unsure']); });
  it('is that of the lake on the raster of the big lakes, however high the ground is there', () => { const big = (x: number) => surfaceAt(x, -500, { tide: 341.26, ground: 351.2, drawn: () => null, big: true }, c); expect([big(500), big(1200), big(6300)]).toEqual([341.26, 341.26, 'unsure']); });
  it('is as the map draws it on any other water, and in a city that gives no shores', () => { expect([at(20000, 600, 612), at(20000, 600), at(20000, 341)]).toEqual([612, 600, 341.26]); expect(at(9500, 391, 390, {})).toBe(390); });
  it('is not the open water for a river that falls to a lower lake', () => { const pool = { x0: 20000, z0: 0, x1: 30000, z1: 9000, level: 337.8 }, q = (x: number, ground: number) => surfaceAt(x, 500, { tide: 341.26, ground, drawn: () => 339.5 }, c, pool); expect([q(25000, 339.4), q(25000, 337.9), q(19000, 339.4)]).toEqual([339.5, 337.8, 341.26]); });
  it('says no figure where it is not sure', () => { const t = told('height', [{ x: 0, z: 0, off: 2 }], { rule, water: 'unsure' }); expect(t.big).toBe(''); expect(t.small).toMatch(/another height than it has/); });
});
