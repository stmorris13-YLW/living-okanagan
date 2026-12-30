// The climb of a trail, reckoned from the ground (web/src/live/climb.ts), and how it is told (web/src/ui/climb.ts)
import { describe, expect, it } from 'vitest';
import { along, climbOf, even, through, upDown, type Climb } from '../web/src/live/climb.ts';
import { climbWords, room } from '../web/src/ui/climb.ts';
import { METRIC } from '../shared/units.ts';
import type { Trail } from '../web/src/live/trails.ts';

/** a trail due east, of parts [from, to] in metres, kept in steps of 2 m as the file has them */
const trail = (...parts: [number, number][]): Trail => ({ n: 'T', m: 0, k: 'path', p: parts.map(([a, b]) => [a / 2, 0, ...Array.from({ length: (b - a) / 100 }, () => [50, 0]).flat()]) });
const c = (o: Partial<Climb>): Climb => ({ m: 4600, all: 4600, up: 550, down: 0, loop: false, y: [0, 1], ...o });

describe('up and down', () => {
  it('adds every rise and fall that comes to ten metres, and leaves out the small ones', () => {
    expect(upDown([0, 50, 100])).toEqual([100, 0]); expect(upDown([100, 40, 0])).toEqual([0, 100]); expect(upDown([0, 60, 30, 90])).toEqual([90 + 30, 30]);
    expect(upDown([0, 60, 52, 90])).toEqual([90, 0]); expect(upDown([0, 5, 0, 5, 0, 5])).toEqual([5, 0]); expect(upDown([20, 15, 60])).toEqual([45, 5]); expect(upDown([10, 15, 0, 3])).toEqual([5, 15]);
  });
  it('never differs from the height between the ends by more than one small turn', () => {
    let v = 0, q = 7; const y = Array.from({ length: 4000 }, () => (v += ((q = (q * 1103515245 + 12345) % 2147483648) / 2147483648 - 0.5) * 8)), [up, down] = upDown(y); expect(up).toBeGreaterThan(100); expect(Math.abs(up - down - (y.at(-1)! - y[0]))).toBeLessThan(10);
  });
});
describe('the climb of a trail', () => {
  it('is told from the lower end, whichever way the line was drawn', () => {
    for (const s of [1, -1]) { const r = climbOf(trail([0, 2000]), (x) => 500 + s * x * 0.1)!; expect(Math.round(r.up)).toBe(200); expect(r.down).toBe(0); expect(r.y[0]).toBeLessThan(r.y.at(-1)!); expect(r.m).toBe(2000); expect(r.y.length).toBeLessThanOrEqual(140); }
  });
  it('does not take the wavering of the ground for climbing', () => { const r = climbOf(trail([0, 3000]), (x) => 400 + 4 * Math.sin(x / 9))!; expect([Math.round(r.up / 10), Math.round(r.down / 10)]).toEqual([0, 0]); });
  it('is that of the longest open stretch where the trail is broken, and not told of a very short one', () => {
    const t = trail([0, 1000], [1500, 4500]), r = climbOf({ ...t, x: [[5000, 0, 5000, 0]] }, (x) => x * 0.1)!; expect([r.m, r.all]).toEqual([3000, 4000]); expect(Math.round(r.up)).toBe(300); expect(climbOf(trail([0, 200]), () => 0)).toBeNull();
  });
  it('goes on through pieces that touch, whichever way each was drawn, and over no gap', () => {
    const p = (a: number, b: number): [number, number][] => [[a, 0], [b, 0]]; expect(through([p(0, 100), p(300, 102), p(-50, 0), p(320, 900)]).map((q) => q[0]).sort((a, b) => a - b)).toEqual([320, 900]); expect(through([p(0, 100), p(300, 102), p(-50, 0)]).map((q) => q[0]).sort((a, b) => a - b)).toEqual([-50, 0, 0, 100, 102, 300]);
    expect(through([])).toEqual([]); const r = climbOf(trail([0, 1000], [1000, 2500]), (x) => x * 0.1)!; expect([r.m, r.all, Math.round(r.up)]).toEqual([2500, 2500, 250]);
  });
  it('reads the ground along the line, at both ends too', () => { const a = along([[0, 0], [30, 0], [30, 25]], (x, z) => x - z); expect(a.y[0]).toBe(0); expect(a.y.at(-1)).toBeCloseTo(55); expect(a.step).toBeCloseTo(55 / 6); expect(even([0, 3, 0, 3, 0], 1)).toEqual([0, 1, 2, 1, 0]); });
});
describe('what is said', () => {
  it.runIf(METRIC)('rounds to ten metres, names the end it starts from, and says of what stretch it is told', () => {
    expect(climbWords(c({}))).toBe('About 550 m up along 4.6 km, from the lower end.'); expect(climbWords(c({ up: 286, down: 12 }))).toBe('About 290 m up and 10 m down along 4.6 km, from the lower end.');
    expect(climbWords(c({ up: 4, down: 6 }))).toBe('Nearly level along 4.6 km.'); expect(climbWords(c({ loop: true, up: 130, down: 131 }))).toContain('It comes back to where it began.'); expect(climbWords(c({ m: 3700, all: 5300 }))).toContain('one stretch of it without a break');
  });
  it('shows a level trail as level', () => { expect(room([400, 410])).toEqual([375, 435]); expect(room([400, 900])).toEqual([400, 900]); });
});
