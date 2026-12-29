import { describe, expect, it } from 'vitest';
import { HIGHER, nearer, ONGROUND } from '../web/src/engine/onground.ts';

/** Level ground, seen by an eye `up` metres over it, `far` metres away along the line of sight: does a street that lies `deep` metres under it win? */
const seen = (up: number, far: number, deep: number) => { const d = (far * (up + deep)) / up; return d * nearer(d, up + deep) < far; };

describe('what is laid on the ground', () => {
  it.each([[60, 62], [200, 230], [100, 300], [60, 380]])('is seen from %i m up and %i m away, as deep under it as a bake may leave it', (up, far) => { expect(seen(up, far, .16)).toBe(true); });
  it('stays hidden where it lies far below, as behind a hill', () => { for (const [up, far] of [[20, 25], [200, 230], [60, 380]] as const) expect(seen(up, far, 3)).toBe(false); });
  it('is seen deeper down from afar', () => { expect(seen(100, 110, .5)).toBe(false); expect(seen(500, 550, .9)).toBe(true); });
  it('is never drawn much nearer, however flat the view', () => { for (const d of [30, 300, 3000, 30000]) for (const y of [0, 1, -1, d / 50]) { const by = d * (1 - nearer(d, y)); expect(by).toBeGreaterThan(0); expect(by).toBeLessThanOrEqual(HIGHER.most / HIGHER.low + 1e-9); } });
  it('is not pushed past the eye', () => { expect(nearer(.01, 0)).toBeGreaterThanOrEqual(.5); });
  it('counts the same on the graphics card', () => {   // the shader's own lines, worked out here
    const js = (d: number, y: number) => { const c = ONGROUND.replace(/[\s\S]*h=clamp\((.*?)\), s=max\((.*?),abs\(e\.y\)\/d\);[\s\S]*min\(\.5,h\/s\/d\)[\s\S]*/, '$1|$2').split('|'), [f, lo, hi] = c[0]!.split(',').map((v) => Number(v.replace('d*', ''))); return 1 - Math.min(.5, Math.min(hi!, Math.max(lo!, d * f!)) / Math.max(Number(c[1]), Math.abs(y) / d) / d); };
    for (const d of [5, 80, 700, 9000]) for (const y of [0, .3 * d, .9 * d]) expect(js(d, y)).toBeCloseTo(nearer(d, y), 9);
  });
});
