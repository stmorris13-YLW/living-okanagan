import { describe, expect, it } from 'vitest';
import { faded } from '../web/src/ui/age.ts';
import { chipOf } from '../web/src/ui/chips.ts';
import { digits, extent, isTrace } from '../web/src/ui/spark.ts';
import { against, airStory, airTold, instruments, ticks } from '../web/src/ui/readings.ts';
import { span, tint } from '../web/src/live/warmth.ts';
import { run } from '../web/src/live/wind.ts';
import { layerOfEntity } from '../web/src/live/layers.ts';
import { METRIC } from '../shared/units.ts';
import type { Entity } from '../shared/model.ts';

const e = (kind: Entity['kind'], source: string, props: object): Entity => ({ id: source + ':1', kind, source, label: 'One', lat: 0, lon: 0, t: 0, basis: 'observed', props: props as Entity['props'] }), r = (value: number, unit: string) => ({ readings: [{ name: 'x', value, unit }] });
describe('what is written beside an instrument', () => {
  it('is its first reading, its own words, or nothing', () => {
    expect(chipOf(e('gauge', 'g', r(1.9, 'm³/s')))).toEqual({ text: '1.9 m³/s' }); expect(chipOf(e('gauge', 'g', { ...r(4.58, 'm'), chip: '' }))).toBeNull(); expect(chipOf(e('sensor', 's', { ...r(2, ''), chip: 'AQHI 2' }))).toEqual({ text: 'AQHI 2' }); expect(chipOf(e('bus', 'b', r(1, 'm')))).toBeNull(); expect(chipOf(e('sensor', 's', r(7, '')))).toBeNull();
  });
  it('says how old it is once it is over two hours old, by the reading itself where that has a time of its own', () => {
    const H = 3600e3, g = e('gauge', 'g', r(1.9, 'm³/s')); expect(chipOf(g, 2 * H)).toEqual({ text: '1.9 m³/s' }); expect(chipOf(g, 3 * H)).toEqual({ text: '1.9 m³/s', old: '3 h' }); expect(chipOf(g)).toEqual({ text: '1.9 m³/s' });
    const own = { ...g, t: 5 * H, props: { readings: [{ name: 'x', value: 1.9, unit: 'm³/s', t: 0 }] } as Entity['props'] }; expect(chipOf(own, 5 * H)!.old).toBe('5 h'); expect(chipOf({ ...g, t: 5 * H }, 5 * H)!.old).toBeUndefined();
    expect(faded(0, 49 * H)).toBe('2 d'); expect(faded(0, 3 * H, 9 * H)).toBe('3 h');   // a time in the future is no time
  });
  it('points an arrow where the wind blows to, once there is some', () => { const c = chipOf(e('sensor', 's', { ...r(3, '°C'), met: { mps: 8.6, deg: 180 } }))!; expect(c.to).toBe(0); expect(c.wind).toBe(METRIC ? '31' : '19'); expect(chipOf(e('sensor', 's', { ...r(3, '°C'), met: { mps: 1, deg: 180 } }))!.to).toBeUndefined(); });
});
describe('the line of the last day', () => {
  it('takes only a day it can draw', () => { expect(isTrace({ t0: 0, v: [1, 2, null, 4, 5, 6] })).toBe(true); expect(isTrace({ t0: 0, v: [1, 2] })).toBe(false); expect(isTrace({ t0: 0, v: [1, 2, 3, 4, 5, 'x'] })).toBe(false); expect(isTrace(undefined)).toBe(false); });
  it('makes room for the usual range, and does not blow up a flat day', () => { expect(extent([341.26, 341.27, null], [341.65, 341.79])).toEqual([341.26, 341.79]); const [a, b] = extent([341.26, 341.26]); expect(b - a).toBeGreaterThan(0.2); expect((a + b) / 2).toBeCloseTo(341.26); });
  it('writes a number no finer than its scale', () => { expect(digits(-3.24, 10)).toBe('−3.2'); expect(digits(341.264, 0.5)).toBe('341.26'); expect(digits(1840.4, 900)).toBe('1,840'); expect(digits(-0.0001, 10)).toBe('0'); });
});
describe('the instruments panel', () => {
  const m = (name: string, y: number, c: number) => ({ id: name, name, x: 0, z: 0, y, c });
  it('says which way up the air is', () => {
    const low = [m('A', 350, -8), m('B', 400, -7), m('C', 450, -7)]; expect(airStory([...low, m('D', 1500, 1), m('E', 1800, 2)])).toMatch(/^Upside down/); expect(airStory([...low, m('D', 1500, -14), m('E', 1800, -16)])).toMatch(/^Colder with height/); expect(airStory([...low, m('D', 1500, -7), m('E', 1800, -7)])).toMatch(/^About the same/); expect(airStory(low)).toMatch(/^From .* at A to .* at [BC]\.$/);
  });
  it('leaves out of the sentence what is too old, and says how many that is', () => {
    const l = [m('A', 350, -8), m('B', 400, -7), m('C', 450, -7), m('Old', 1800, 9)], old = (...n: string[]) => (q: { name: string }) => n.includes(q.name); expect(airTold(l, old())).toEqual([airStory(l)]);
    expect(airTold(l, old('Old'))).toEqual([airStory(l.slice(0, 3)), expect.stringMatching(/^One reading is over two hours old: .*not in what is said above/)]); expect(airTold(l, old('Old', 'A'))).toEqual([expect.stringMatching(/^2 readings are .*are too few/)]);
    const hill = [m('H', 1250, -6), m('I', 1400, -7), m('J', 1900, -10)]; expect(airTold([...l.slice(0, 2), ...hill], old('A', 'B')).join(), 'no hill is called the valley floor').not.toMatch(/valley floor/);
  });
  it('compares with what is usual', () => { expect([0.5, 2, 9].map((v) => against(v, [1, 3])!.word)).toEqual(['below usual', 'usual', 'above usual']); expect(against(1)).toBeNull(); });
  it('has round marks on its axes', () => { expect(ticks(-9.2, -1.5)).toEqual([-8, -6, -4, -2]); expect(ticks(300, 1900, 4)).toEqual([500, 1000, 1500]); });
  it('lists only what has a reading', () => { expect(instruments([e('sensor', 's', r(1, 'm')), e('sensor', 's', {}), e('bus', 'b', r(1, 'm')), e('gauge', 'g', { readings: [] })])).toHaveLength(1); });
  it('has a layer of its own for each kind of instrument, and leaves the others where they were', () => {
    expect([['sensor', 'weather-stations'], ['sensor', 'devices'], ['gauge', 'river-gauges'], ['sensor', 'air-quality-health'], ['gauge', 'tides-currents'], ['gauge', 'groundwater'], ['sensor', 'airnow'], ['sensor', 'mountain-snow']].map(([k, s]) => layerOfEntity(e(k as Entity['kind'], s, {}))?.id)).toEqual(['weatherstations', 'weatherstations', 'waterlevels', 'airquality', 'buoys', 'groundwater', 'air-sensors', 'snowstations']);
  });
});
describe('the wind lines', () => {
  const st = { id: 'a', name: 'A', x: 0, z: 0, y: 400, mps: 6, deg: 180, h: 10 }, flat = () => 400;
  it('run downwind, longer where it blows harder', () => { const l = run([st], 0, 0, 512, flat)!, n = l.p.length; expect(l.p[n - 1]).toBeLessThan(-300); expect(Math.abs(l.p[n - 3])).toBeLessThan(1); expect(run([{ ...st, mps: 12 }], 0, 0, 512, flat)!.len).toBeGreaterThan(l.len); });
  it('are not drawn in a calm, nor where nobody measures', () => { expect(run([{ ...st, mps: 0.2 }], 0, 0, 512, flat)).toBeNull(); expect(run([st], 40000, 0, 512, flat)).toBeNull(); expect(run([st], 0, 0, 512, () => 1500)).toBeNull(); });
});
describe('the temperature colours', () => {
  it('lie either side of the middle of the readings, at least 3 degrees each way', () => { expect(span([1, 1, 2, 2])).toEqual({ mid: 1.5, reach: 3 }); expect(span([-8, -4, -3])).toEqual({ mid: -4, reach: 4 }); expect(span([1])).toBeNull(); });
  it('are blue, grey and orange, and stop at the ends', () => { expect(tint(-1)).toEqual(tint(-5)); const [r0, , b0] = tint(-0.7), [r1, , b1] = tint(0.7), mid = tint(0); expect(b0).toBeGreaterThan(r0); expect(r1).toBeGreaterThan(b1); expect(Math.max(...mid) - Math.min(...mid)).toBeLessThan(10); });
});
