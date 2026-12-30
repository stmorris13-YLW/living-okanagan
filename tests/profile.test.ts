import { describe, expect, it } from 'vitest';
import { scale, shapes, steps, sum, times, word, type Step } from '../web/src/ui/profile.ts';
import { between } from '../web/src/ui/measure.ts';

const hill = (x: number) => 400 + 200 * Math.sin(x / 700), line = [{ x: 0, z: 0 }, { x: 3000, z: 500 }, { x: 5000, z: -900 }];

describe('the points of a profile', () => {
  const s = steps(line, (x) => hill(x));
  it('begin and end with the line, and have its corners among them', () => { for (const c of line) expect(s.some((p) => p.x === c.x && p.z === c.z)).toBe(true); expect(s[s.length - 1].m).toBeCloseTo(between(line[0], line[1]) + between(line[1], line[2]), 6); expect(s.length).toBeLessThan(250); for (let i = 1; i < s.length; i++) expect(s[i].m).toBeGreaterThan(s[i - 1].m); });
  it('have the height of the map where they are', () => { for (let i = 0; i < 10; i++) { const p = s[i * 24]; expect(p.y).toBe(hill(p.x)); } });
  it('are none for a line without a length', () => { expect(steps([{ x: 5, z: 5 }, { x: 5, z: 5 }], () => 1)).toEqual([]); });
});

describe('how much taller it is drawn', () => {
  const at = (long: number, lo: number, hi: number): Step[] => [{ x: 0, z: 0, m: 0, y: lo }, { x: 0, z: 0, m: long, y: hi }];
  it('is worked out from both scales, and said', () => { const k = scale(at(20000, 342, 1163), 400, 68); expect(k.times).toBeCloseTo(68 / (1163 - 342) / (400 / 20000), 6); expect(times(k.times)).toBe('Drawn about 4.1 times taller than it is.'); });
  it('is never less than it is, and flat land does not look like a range of hills', () => { expect(scale(at(100, 342, 900), 400, 68).times).toBeGreaterThanOrEqual(1); expect(scale(at(60, 342, 342), 400, 68).times).toBe(1); expect(times(1)).toMatch(/same scale/); const f = scale(at(90000, 342, 343), 400, 68); expect(f.hi - f.lo).toBeGreaterThanOrEqual(20); });
});

describe('water and the edge of the map', () => {
  const run = (wet: (boolean | undefined)[], y: (number | null)[] = wet.map((w) => (w ? 342 : 400))): Step[] => wet.map((w, i) => ({ x: i, z: 0, m: i * 100, y: y[i], ...(w === undefined ? {} : { wet: w }) }));
  it('leaves the bed of a lake empty: only its surface is drawn', () => { const d = shapes(run([false, false, true, true, true, false, false])); expect(d.land.match(/Z/g)).toHaveLength(2); expect(d.water.match(/M/g)).toHaveLength(1); expect(sum(run([false, true, false]), true)).toBe('Ground from 400 m to 400 m above sea level. Empty under water: its bed is not known here.'); });
  it('fills nothing while it is not known what is water', () => { const d = shapes(run([undefined, undefined, undefined])); expect(d.land).toBe(''); expect(d.line).not.toBe(''); });
  it('breaks off where the map ends', () => { const s = run([false, false, false, false, false], [400, 410, null, 420, 430]); expect(shapes(s).line.match(/M/g)).toHaveLength(2); expect(word(s[2], true)).toBe('200 m along: off the map'); });
  it('says of a point how far along it is, and what is there', () => { const s = run([false, true]); expect(word(s[0], true)).toBe('0 m along: 400 m'); expect(word(s[1], true)).toBe('100 m along: water, its surface at 342 m'); expect(sum(run([true, true]), true)).toBe('All of it is water.'); });
  it('says so where the level of the water is not known, and goes on after it', () => { const s = run([false, true, true, false], [400, null, null, 420]); expect(word(s[1], true)).toBe('100 m along: water, its level not known here'); expect(sum(s, true)).toBe('Ground from 400 m to 420 m above sea level. Empty under water: its bed is not known here.'); expect(shapes(s).water).toBe(''); expect(Number.isFinite(scale(run([true, true], [null, null])).lo)).toBe(true); });
});
