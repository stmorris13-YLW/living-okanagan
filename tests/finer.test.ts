import { describe, expect, it } from 'vitest';
import { blur, Finer, SLOPE, type FineMeta } from '../web/src/engine/finer.ts';

/** a patch 40 m by 60 m with a height every 5 m and the ground drawn on every second one; f(x, n) its height */
const m: FineMeta = { x0: 100, n0: 2000, cell: 5, w: 9, h: 13, k: 2, cover: 4 };
const patch = (f: (x: number, n: number) => number, q = m) => new Finer(q, Float32Array.from({ length: q.w * q.h }, (_, i) => f(q.x0 + (i % q.w) * q.cell, q.n0 + Math.floor(i / q.w) * q.cell)));

describe('finer ground', () => {
  it('lies where the bake says, z counted south', () => {
    const p = patch(() => 400); expect([p.x1, p.n1]).toEqual([140, 2060]);
    expect(p.holds(120, -2030)).toBe(true); expect(p.holds(100, -2000)).toBe(true); expect(p.holds(140, -2060)).toBe(true);
    for (const [x, z] of [[99, -2030], [141, -2030], [120, -1999], [120, -2061], [120, 2030]]) expect(p.holds(x, z)).toBe(false);
  });
  it('gives a slope back exactly, and stays finite at every edge', () => {
    const p = patch((x, n) => 400 + (x - 100) * .5 + (n - 2000) * .25);
    for (const [x, n] of [[100, 2000], [113, 2041], [139, 2059]]) expect(p.height(x, -n)).toBeCloseTo(400 + (x - 100) * .5 + (n - 2000) * .25, 3);
    expect(p.height(140, -2060)).toBeCloseTo(435, 1); expect(p.range()).toEqual({ lo: 400, hi: 435 });
  });
  it('stands things on the drawn ground, not on the heights kept for the shading alone', () => {
    const p = patch((x) => (x === 105 ? 409 : 400)); expect(p.height(105, -2030)).toBe(400); expect(p.range().hi).toBe(409);
  });
  it('shades a slope by its fall to the east and to the south, the north row first', () => {
    const p = patch((x, n) => (n >= 2030 ? 400 + (x - 100) : 400)), t = p.shading(), at = (i: number, row: number) => t[(row * m.w + i) * 4]; expect(t.length).toBe(m.w * m.h * 4);
    expect(at(4, 1)).toBe(Math.round(127 / SLOPE + 128)); expect(at(4, m.h - 1)).toBe(128);
    const up = patch((_, n) => 400 + (n - 2000)).shading(); expect(up[(6 * m.w + 4) * 4 + 1]).toBe(Math.round(-127 / SLOPE + 128));   // it rises to the north, so it falls to the south
    const cliff = patch((x) => (x > 120 ? 900 : 400)).shading(); expect(Math.max(...cliff)).toBe(255);
  });
  it('knows a knoll from a hollow', () => {
    const big = { ...m, w: 61, h: 61 }, mid = (30 * 61 + 30) * 4 + 2, bump = (h: number) => patch((x, n) => 400 + h * Math.exp(-((x - 250) ** 2 + (n - 2150) ** 2) / 800), big).shading();
    expect(bump(10)[mid]).toBeGreaterThan(150); expect(bump(-10)[mid]).toBeLessThan(106); expect(bump(0)[mid]).toBe(128);
  });
  it('turns the cover the right way up, one byte a kind', () => {
    const p = patch(() => 400), w = 5, h = 7, b = new Uint8Array(4 * w * h); b[0] = 11; b[w * h * 2 + (h - 1) * w + 4] = 22;    // trees in the south-west corner, green in the north-east one
    const c = p.covering(b); expect([c.w, c.h]).toEqual([w, h]); expect(c.data[(h - 1) * w * 4]).toBe(11); expect(c.data[4 * 4 + 2]).toBe(22); expect(c.data.reduce((a, v) => a + v, 0)).toBe(33);
    expect(c.box).toEqual([95, -2065, 50, 70]); expect(p.box()).toEqual([97.5, -2062.5, 45, 65]);      // every point in the middle of its texel
  });
  it('blurs without moving or losing anything', () => {
    const flat = blur(new Float32Array(35).fill(7), 7, 5, 9); for (const v of flat) expect(v).toBeCloseTo(7, 5);
    const one = new Float32Array(49); one[24] = 9; const b = blur(one, 7, 7, 1); expect(b[24]).toBeCloseTo(1, 5); expect(b[16]).toBeCloseTo(1, 5); expect(b[22]).toBeCloseTo(0, 5); expect(b.reduce((a, v) => a + v, 0)).toBeCloseTo(9, 4);
  });
});
