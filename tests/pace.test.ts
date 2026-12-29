import { describe, expect, it } from 'vitest';
import { displayRhythm, FRAME, PROBE, SETTINGS, TIERS, type Tier } from '../web/src/engine/device.ts';
import { Engine } from '../web/src/engine/engine.ts';

/** The engine's own pacing with nothing to draw on. `ms` is the frame time at a scale; `display` what an idle display ticks at. */
function run(seconds: number, ms: (scale: number, tier: Tier, t: number) => number, display: (t: number) => number, tier: Tier = 'low', phone = false) {
  const e = Object.create(Engine.prototype); Object.assign(e, { auto: true, settle: 0, city: { pending: 0 }, tier, scale: 1, cap: 1, capUntil: 0, raisedAt: -1e9, dire: 0, slow: 0, fast: 0, ceiling: phone ? TIERS.indexOf('low') : 3, phone, rhythm: FRAME, probe: null, probeAfter: 0, resize() {}, apply(t: Tier) { this.tier = t; this.scale = 1; this.slow = this.fast = 0; } });
  let low = 1, probes = 0, rough = 0;
  for (let t = 1; t <= seconds; t += 0.5) {
    e.frameMs = ms(e.scale, e.tier, t); e.adapt(t * 1000); low = Math.min(low, e.scale); if (e.frameMs > 17.6) rough += 0.5;
    if (e.probe) { probes++; e.rhythm = displayRhythm(Array(PROBE).fill(display(t))); e.probe = null; }   // what the frame loop does
  }
  return { scale: e.scale as number, tier: e.tier as Tier, low, probes, rough };
}

describe('pacing', () => {
  it('reads the rhythm of a display left alone', () => {
    expect(displayRhythm([60, 50, 34, 17, 16, 17, 18, 16, 17])).toBe(FRAME); expect(displayRhythm([8, 9, 8, 8, 9, 8, 8, 8, 9])).toBe(FRAME);
    expect(displayRhythm([90, 33, 34, 33, 34, 33, 33, 34, 33])).toBe(FRAME * 2); expect(displayRhythm([])).toBe(FRAME);
  });
  it('keeps its resolution on a phone held at 30 frames a second, and its tier', () => { expect(run(180, () => 33.3, () => 33.3)).toEqual({ scale: 1, tier: 'low', low: 1, probes: 1, rough: 179.5 }); });
  it('still gives way where the machine is what is slow', () => { const r = run(20, () => 33.3, () => 16.7); expect(r.scale).toBeCloseTo(SETTINGS.low.minScale); expect(r.probes).toBe(1); });
  it('still gives way on a held display when even 30 is too much', () => { const r = run(60, (s) => (s > 0.85 ? 50 : 33.3), () => 33.3); expect(r.scale).toBeLessThan(0.85); });
  it('gets its resolution back when a slow start turns out to be a held display', () => { const r = run(240, (_s, _t, t) => (t < 12 ? 50 : 33.3), () => 33.3); expect(r.low).toBeLessThan(1); expect(r.scale).toBeCloseTo(1); });
  it('climbs again once the display is let go', () => { const r = run(120, (_s, _t, t) => (t < 30 ? 33.3 : 16.7), (t) => (t < 30 ? 33.3 : 16.7)); expect(r.tier).toBe('high'); });
  it('leaves a phone on the phone tier, however smooth, and lets a computer climb', () => {
    expect(run(300, () => 16.7, () => 16.7, 'low', true)).toEqual({ scale: 1, tier: 'low', low: 1, probes: 0, rough: 0 }); expect(run(300, () => 16.7, () => 16.7, 'mini', true).tier).toBe('low'); expect(run(60, () => 16.7, () => 16.7).tier).toBe('high');
  });
  it('gives way on a phone that misses a frame in ten, where a computer holds on', () => {
    const ms = (s: number) => (s > 0.85 ? 18.6 : 16.7); const r = run(600, ms, () => 16.7, 'low', true); expect(r.scale).toBeCloseTo(0.8); expect(r.rough).toBeLessThan(12);   // seconds of ten minutes: finding its level, and one try at more
    expect(run(20, ms, () => 16.7).scale).toBe(1);
    expect(run(20, () => 17.2, () => 16.7, 'low', true).scale).toBe(1);   // one missed frame in half a second is nothing
  });
  it('pauses to time the display once in five minutes at most', () => { expect(run(280, () => 33.3, () => 16.7, 'low', true).probes).toBe(1); });
  it('draws a phone at two pixels a point within its budget', () => { expect(SETTINGS.low.dpr).toBe(2); expect(393 * 852 * 4).toBeLessThan(SETTINGS.low.maxPx); });
});
