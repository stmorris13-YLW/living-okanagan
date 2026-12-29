import { expect, it } from 'vitest';
import { beside, dayOf, type Row } from '../web/src/live/climate.ts';

it('finds the day of the year in the city, with a place for 29 February', () => {
  const tz = 'America/Vancouver', at = (s: string) => dayOf(Date.parse(s), tz);
  expect(at('2026-01-01T12:00:00Z')).toBe(0); expect(at('2027-01-01T06:59:00Z')).toBe(365); expect(at('2028-02-29T20:00:00Z')).toBe(59); expect(at('2027-03-01T20:00:00Z')).toBe(60);
});
it('calls no figure out of the ordinary that reads the same as the usual', () => {
  const r: Row = [0.4, -5.4, 9.8, 2011, -34.8, 1990, 125]; expect([0.49, -5.4, 9.9, 10.6, -35.2, -36].map((c) => beside(c, r))).toEqual([null, null, 'above the usual high', 'higher than any on this date', 'below the usual low', 'lower than any on this date']);
  expect(beside(5, [null, null, 9.8, 2011, -34.8, 1990, 20])).toBeNull();
});
