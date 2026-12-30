// Which lake a place is near, and so above which one its height is told (web/src/live/shores.ts)
import { describe, expect, it } from 'vitest';
import { lakeBy, offShore } from '../web/src/live/shores.ts';

const box = (x: number, n: number, s = 1000) => [x, n, x + s, n, x + s, n + s, x, n + s];
const c: any = { lake: { names: ['Big', 'Joined'], level: 342 }, lakes: [{ names: ['High', 'Next'], level: 391.6, basis: 'surveyed', source: 's', date: '2018' }], shores: { Big: box(0, 0), Joined: box(0, -20000), High: box(8000, 0) } };

describe('the lake a place is near', () => {
  it('is measured from the shore, and a place on the water is on it', () => { expect(offShore(500, 500, box(0, 0))).toBe(0); expect(offShore(1300, 400, box(0, 0))).toBe(300); expect(offShore(-300, -400, box(0, 0))).toBe(500); });
  it('is the nearest, with its own level', () => { expect(lakeBy(2000, 500, c)).toEqual({ name: 'Big', level: 342, main: true, off: 1000 }); expect(lakeBy(7000, 500, c)).toEqual({ name: 'High', level: 391.6, main: false, off: 1000 }); });
  it('is none for a place in the hills, far from every lake', () => { expect(lakeBy(0, 30000, c)).toBeNull(); expect(lakeBy(1500, 7000, c)).toBeNull(); });
  it('has no level where the map draws it at that of another lake', () => { expect(lakeBy(500, -21000, c)).toEqual({ name: 'Joined', level: undefined, main: false, off: 1000 }); });
  it('is the one lake of a city that gives no shores, wherever the place is, and none in a city without a lake', () => { expect(lakeBy(90000, 0, { lake: c.lake })).toEqual({ name: 'Big', level: 342, main: true, off: 0 }); expect(lakeBy(0, 0, {})).toBeNull(); });
});
