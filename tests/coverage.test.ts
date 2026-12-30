// The weather's part of what a map knows of an area: by the stations that speak now (web/src/live/coverage.ts).
import { describe, expect, it } from 'vitest';
import { LIMITS, type Measure, type Station } from '../web/src/live/conditions.ts';
import { Coverage, NEAR, weather } from '../web/src/live/coverage.ts';

const st = (name: string, x: number, y = 0): Station => ({ id: name, name, source: 's', x, z: 0, y, t: 0, v: 5 }), by = (o: Partial<Record<Measure, Station[]>> = {}) => ({ temp: [], wind: [], air: [], snow: [], ...o }), here = { x: 0, z: 0, y: 0 }, far = (n: { far: number }) => `${n.far / 1000} km away`;

describe('the weather of an area', () => {
  it('is well covered when all three have a station near enough, and sure when that for the air is close', () => {
    expect(weather(here, by({ temp: [st('A', 2000)], wind: [st('B', 3000)], air: [st('C', 9000)] }), far)).toEqual(['well', 'high', 'Air temperature from A, 2 km away. Wind from B, 3 km away. Air quality from C, 9 km away.']);
    expect(weather(here, by({ temp: [st('A', NEAR + 1)] }), far)).toEqual(['part', 'medium', 'Air temperature from A, 5.001 km away. No station near enough speaks for wind or air quality now.']);
  });
  it('is not known where none speaks for the air, and nothing is sure where none speaks at all', () => {
    expect(weather(here, by({ air: [st('C', 9000)] }), far).slice(0, 2)).toEqual(['part', 'not known']); expect(weather(here, by(), far)).toEqual(['little', null, 'No station near enough speaks for air temperature or wind or air quality now.']);
  });
  it('keeps to the limits of the page: too far or too high is nobody, and while the height is not known nobody speaks', () => {
    expect(weather(here, by({ temp: [st('A', LIMITS.temp.far + 1), st('B', 10, LIMITS.temp.up + 1)] }), far)[0]).toBe('little'); expect(weather({ x: 0, z: 0 }, by({ temp: [st('A', 10)] }), far)[0]).toBe('little');
  });
});
it('an area without words has none, whatever it is called, and what an area has none of is left out', () => {
  const c = new Coverage(); expect(c.of('A')).toBeNull(); c.file = { map: 'm', compared: '2026-12-30', flown: 2018, groups: ['Ground', 'Water'], areas: { A: [['well', 'high', 'Why.'], null] } };
  expect(c.of('A')).toEqual([['Ground', ['well', 'high', 'Why.']]]); expect(c.of('B')).toBeNull(); expect(c.of('constructor')).toBeNull();
});
