import { describe, expect, it } from 'vitest';
import { about, along, apart, inSeason, pair, point, round, within, type Course, type Facts } from '../web/src/live/golf.ts';
import { toLat, toLon } from '../shared/geo.ts';

const course = (n: string, x: number, north: number): Course => ({ n, c: [x, north], a: 40, o: [], greens: [], tees: [], holes: [], lanes: [], k: {} });
const facts = (n: string, x: number, north: number): Facts => ({ n, at: [toLat(-north), toLon(x)] });
// two holes, 330 m and 100 m, with 50 m between them
const ways = [[0, 0, 0, 330], [50, 330, 50, 230]];

describe('golf', () => {
  it('puts what is known beside what is mapped, nearest first and each once', () => {
    const p = pair([course('East', 500, 0), course('', 0, 0), course('Unknown', 9000, 0), course('', 20000, 0)], [facts('A', 10, 0), facts('B', 480, 0), facts('C', -5000, 0)]);
    expect(p.map((q) => [q.f?.n ?? null, q.c ? q.c.c[0] : null])).toEqual([['A', 0], ['B', 500], ['C', null], [null, 9000]]);   // one with neither a name nor facts is left out
  });
  it('knows its season, over the new year too', () => {
    expect(['03-14', '03-15', '10-31', '11-01'].map((d) => inSeason(['03-15', '10-31'], d))).toEqual([false, true, true, false]);
    expect(['09-01', '01-01', '06-01'].map((d) => inSeason(['09-01', '04-30'], d))).toEqual([true, true, false]);
    expect([about('03-15'), about('10-31'), about('04-01'), about('09-22')]).toEqual(['mid-March', 'the end of October', 'early April', 'late September']);
  });
  it('walks every hole and comes back to where it began', () => {
    const r = round(ways); expect(r.length).toBeCloseTo(330 + 50 + 100 + Math.hypot(50, 230)); expect(r.holes).toEqual([[0, 330], [380, 480]]);
    let last = -1; for (let t = 0; t < r.time; t += 5) { const { s } = along(r, t); expect(s).toBeGreaterThanOrEqual(last); last = s; } expect(along(r, r.time + 10).s).toBe(along(r, 10).s);
    expect(along(r, 20)).toEqual({ s: 0, moving: false }); expect(point(r, 165)).toMatchObject({ x: 0, z: -165, dx: 0, dz: -1 }); expect(point(r, r.length)).toMatchObject({ x: 0 });
  });
  it('hits a ball from each lie to the next, while standing at it', () => {
    const r = round(ways); expect(r.shots.map((q) => [q[2], q[3]])).toEqual([[0, 165], [165, 330], [380, 480]]);
    for (const [a, b, from] of r.shots) { expect(b).toBeGreaterThan(a); expect(along(r, a)).toEqual({ s: from, moving: false }); expect(along(r, b).s).toBe(from); }
  });
  it('gathers its golfers at tees and greens', () => { const r = round(ways); expect([0, 330, 355, 380, 480].map((s) => apart(r, s))).toEqual([0, 0, 0, 0, 0]); expect(apart(r, 165)).toBe(1); });
  it('says nothing about a course without holes', () => { const r = round([]); expect(r.x).toEqual([]); expect(r.time).toBe(0); });
  it('tells which course is clicked, in either of two pieces', () => { const o = [[0, 0, 10, 0, 10, 10, 0, 10], [20, 0, 30, 0, 30, 10]]; expect([within(o, 5, 5), within(o, 28, 4), within(o, 15, 5), within(o, 21, 9)]).toEqual([true, true, false, false]); });
});
