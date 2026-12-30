import { describe, expect, it, vi } from 'vitest';
import { dayOf, hoursOf, namedAt, previewed, backToNow, turnTo } from '../web/src/ui/hours.ts';
import { sunMoon } from '../web/src/engine/sky.ts';
import { Clock } from '../web/src/ui/clock.ts';
import { hourIn } from '../web/src/ui/dom.ts';
import { CITY } from '../shared/city.ts';

const at = (m: number, d: number) => Date.UTC(2026, m - 1, d, 19), alt = (t: number, hour: number) => sunMoon(t + (hour - hourIn(t)) * 3600e3).sun.alt;
describe('the hours of the light', () => {
  for (const [m, d] of [[1, 15], [4, 25], [7, 15], [12, 30]]) it(`stand where the sun does on ${d}/${m}`, () => {
    const t = at(m, d), o = hoursOf(t); expect(alt(t, o.dawn)).toBeGreaterThan(-5); expect(alt(t, o.dawn)).toBeLessThan(-3); expect(alt(t, o.dusk)).toBeLessThan(-4.5); expect(alt(t, o.dusk)).toBeGreaterThan(-6); expect(alt(t, o.golden)).toBeGreaterThan(3); expect(alt(t, o.golden)).toBeLessThan(6.1); expect(alt(t, o.night)).toBeLessThan(-12);
    for (const h of [0, 3, 6, 9, 15, 18, 21]) expect(alt(t, h)).toBeLessThanOrEqual(alt(t, o.noon) + 0.05); expect(o.dawn).toBeLessThan(o.noon); expect(o.golden).toBeLessThan(o.dusk);
  });
  it.runIf(CITY.id === 'kelowna')('come late in July and early in December', () => { expect(hoursOf(at(7, 15)).golden).toBeGreaterThan(19.5); expect(hoursOf(at(12, 30)).golden).toBeLessThan(16.5); });
  it('have a name only where they are that hour, also across midnight', () => { const o = { dawn: 7, noon: 13, golden: 19, dusk: 21, night: 23.98 }; expect(namedAt(19.02, o)).toBe('golden'); expect(namedAt(18, o)).toBeNull(); expect(namedAt(0.02, o)).toBe('night'); });
});
describe('a season', () => {
  it('has the sun of its middle, six months on in the south, and none where there are no seasons', () => { expect(dayOf('summer', 'north')).toEqual([7, 15]); expect(dayOf('summer', 'south')).toEqual([1, 15]); expect(dayOf('snow', 'south')).toEqual([7, 15]); expect(dayOf('summer', 'evergreen')).toBeNull(); expect(dayOf('rain')).toBeNull(); expect(dayOf(null)).toBeNull(); });
});
describe('what is previewed', () => {
  const o = { dawn: 5, noon: 13, golden: 20, dusk: 21.5, night: 0.5 };
  it('is told in words', () => { expect(previewed('summer', 20, '20:00', o)).toBe('golden hour in summer, 20:00'); expect(previewed(null, 13, '13:00', o)).toBe('noon, 13:00'); expect(previewed('rain', 16, '16:00', o)).toBe('rain, light at 16:00'); expect(previewed('fog', 5, '05:00', o)).toBe('dawn in the fog, 05:00'); expect(previewed('autumn', null, '', o)).toBe('autumn'); expect(previewed('snow', 21.5, '21:30', o)).toBe('dusk in winter snow, 21:30'); });
});
describe('the clock', () => {
  const clock = () => { vi.stubGlobal('fetch', async () => ({ json: async () => ({ from: 0, to: 0, frames: 0 }) })); return new Clock({ now: () => at(12, 30), entities: new Map() } as any, {} as any, {} as any); };
  it('gives everything back with one press, and leaves live time alone meanwhile', () => { const c = clock(); let told = 0; c.onChange.push(() => told++); c.preview = 'summer'; c.day = [7, 15]; c.setLight(20); expect(c.now()).toBe(at(12, 30)); backToNow(c); expect([c.preview, c.day, c.lightOffset, c.lightTime()]).toEqual([null, null, null, at(12, 30)]); expect(told).toBe(2); });
  it.runIf(CITY.hours)('shows a season by its own sun, and keeps the name of the light from one season to the next', () => { const c = clock(); c.preview = 'summer'; expect(new Date(c.lightTime()).getUTCMonth()).toBe(6); expect(hourIn(c.lightTime())).toBeCloseTo(hourIn(at(12, 30)), 1); const w = hoursOf(at(1, 15)).golden; c.preview = 'snow'; c.setLight(w); turnTo(c, 'summer'); expect(c.lightOffset).toBeCloseTo(hoursOf(at(7, 15)).golden, 3); });
  it.runIf(!CITY.hours)('is as it was in a city that does not name its hours', () => { const c = clock(); c.preview = 'summer'; expect(c.lightTime()).toBe(at(12, 30)); });
});
