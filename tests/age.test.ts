import { describe, expect, it } from 'vitest';
import { newest, oldest, told, unreached, reading } from '../web/src/ui/age.ts';
import { metOf } from '../web/src/live/field.ts';
import { Search, shortFor } from '../web/src/ui/search.ts';

const H = 3600e3, now = Date.UTC(2026, 0, 5, 20);
describe('the age of a reading', () => {
  it('is told once it is over an hour and a half old', () => { expect(told(now - 60 * 60e3, now)).toBe(''); expect(told(now - 90 * 60e3, now)).toBe(''); expect(told(now - 91 * 60e3, now)).toBe('2 h ago'); expect(told(now - 3 * H, now)).toBe('3 h ago'); expect([told(undefined, now), told(null, now)]).toEqual(['', '']); });
  it('is that of the oldest part of a line, and of the newest snow station', () => { expect(oldest([now, undefined, now - H])).toBe(now - H); expect(oldest([undefined])).toBeUndefined(); expect(newest([{ at: 5 }, { at: 9 }, { at: 0 }, {}])).toBe(9); expect(newest(undefined)).toBeUndefined(); expect(newest([{}, { at: 0 }])).toBeUndefined(); });
  it('comes with each station', () => { expect(metOf([{ id: 'a', kind: 'sensor', source: 's', basis: 'observed', label: 'A', lat: 49.9, lon: -119.5, t: 7, props: { met: { c: 1 } } } as any], () => 0)[0].at).toBe(7); });
});
describe('weather warnings', () => {
  it('are said to be out of reach after two hours without an answer, with the time of the last one', () => { expect(unreached({ state: 'error', lastSuccess: now - 2 * H }, now)).toBeNull(); expect(unreached({ state: 'error', lastSuccess: now - 2 * H - 1 }, now)).toEqual({ since: now - 2 * H - 1 }); expect(unreached({ state: 'stale', lastSuccess: now - 3 * H }, now)).toEqual({ since: now - 3 * H }); });
  it('at once when they were never reached, and not before they were asked for', () => { expect(unreached({ state: 'error' }, now)).toEqual({}); expect(unreached({ state: 'starting' }, now)).toBeNull(); expect(unreached({ state: 'dormant' }, now)).toBeNull(); expect(unreached(undefined, now)).toBeNull(); });
});
it('a short name finds the thing it stands for before what only has it in its name', () => {
  const T = (n: string, w: number) => ({ n, k: 'Place', sort: 'place' as const, x: 0, z: 0, w, also: shortFor(n, { ELM: 'The Elm Tree University', X: 'Oak' }), open() {} }), s = new Search(); s.learn([T('ELM Downtown', 1.4), T('Elmwood', 1.8), T('The Elm Tree University', 1)]);
  expect(shortFor('Oak', { X: 'Oak', Y: 'Oak' })).toEqual([['X', 0.9], ['Y', 0.9]]); expect(shortFor('Pine')).toEqual([]); expect(s.find('elm').hits[0].t.n).toBe('The Elm Tree University');
});

describe('a reading older than the rest of its instrument', () => {
  const now = 1.8e12;
  it('tells its own age, and one that is as new as the rest does not', () => { expect(reading({ value: 48, unit: 'cm', t: now - 3 * 3600e3 }, now)).toMatch(/^48 cm, read 3 h.* ago$/); expect(reading({ value: -4, unit: '°C' }, now)).toBe('-4 °C'); expect(reading({ value: 'calm' }, now)).toBe('calm'); });
  it('says nothing of an age while a time before it is shown', () => expect(reading({ value: 48, unit: 'cm', t: now + 60e3 }, now)).toBe('48 cm'));
});
