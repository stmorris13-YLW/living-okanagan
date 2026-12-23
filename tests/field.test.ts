import { describe, expect, it } from 'vitest';
import { at10m, metOf, nearest, warmth, windAt, type Met } from '../web/src/live/field.ts';
import { toLat, toLon } from '../shared/geo.ts';
import type { Entity } from '../shared/model.ts';

const st = (o: Partial<Met>): Met => ({ id: 'a', name: 'A', x: 0, z: 0, y: 400, ...o });
describe('the wind between stations', () => {
  it('is what the station has where it stands, blowing away from where it comes from', () => {
    const w = windAt([st({ mps: 10, deg: 180, h: 10 })], 0, 0, 400);   // from the south: toward the north, which is -z
    expect(w.u).toBeCloseTo(0, 6); expect(w.v).toBeCloseTo(-10, 6); expect(w.sure).toBe(1);
    const e = windAt([st({ mps: 4, deg: 270, h: 10 })], 0, 0); expect(e.u).toBeCloseTo(4, 6); expect(e.v).toBeCloseTo(0, 6);
  });
  it('leans to the nearer of two', () => {
    const l = [st({ mps: 10, deg: 180 }), st({ x: 10000, mps: 0 })]; const v = (x: number) => -windAt(l, x, 0).v;
    expect(v(1000)).toBeGreaterThan(9); expect(v(5000)).toBeCloseTo(5, 6); expect(v(9000)).toBeLessThan(1);
  });
  it('is not claimed far from every station, nor high above them', () => {
    const l = [st({ mps: 5, deg: 0 })]; expect(windAt(l, 20000, 0, 400).sure).toBe(0); expect(windAt(l, 0, 0, 1200).sure).toBe(0); expect(windAt([], 0, 0).sure).toBe(0);
    const mid = windAt(l, 9000, 0, 400).sure; expect(mid).toBeGreaterThan(0.2); expect(mid).toBeLessThan(0.8);
  });
  it('leaves out a wind whose direction is not given, but counts a calm', () => {
    expect(windAt([st({ mps: 6 })], 0, 0).sure).toBe(0); expect(windAt([st({ mps: 0 })], 0, 0)).toMatchObject({ u: 0, sure: 1 });
  });
  it('allows for a sensor close to the ground', () => { expect(at10m(3, 10)).toBe(3); expect(at10m(3)).toBe(3); expect(at10m(3, 1.53)).toBeCloseTo(5.06, 1); });
});
describe('warmth by place and height', () => {
  const valley = [st({ x: 0, y: 350, c: -3 }), st({ x: 8000, y: 450, c: -5 }), st({ x: 4000, y: 500, c: -4 })];
  it('needs three stations', () => { expect(warmth(valley.slice(0, 2))).toBeNull(); expect(warmth(valley)).not.toBeNull(); });
  it('is close to each station where it stands', () => { const t = warmth(valley)!; for (const m of valley) { const r = t(m.x, m.z, m.y); expect(Math.abs(r.c - m.c!)).toBeLessThan(0.8); expect(r.sure).toBe(1); } });
  it('shows an inversion where stations stand on the hills, and cools again above the highest', () => {
    const t = warmth([...valley, st({ x: 20000, y: 1300, c: 3 }), st({ x: 21000, y: 1800, c: 1 })])!;
    expect(t(2000, 0, 1300).c).toBeGreaterThan(t(2000, 0, 400).c + 5); expect(t(20000, 0, 2300).c).toBeLessThan(t(20000, 0, 1800).c - 2); expect(t(2000, 0, 1300).sure).toBeGreaterThan(0.9);
  });
  it('says nothing about hills when only the valley is measured', () => { expect(warmth(valley)!(2000, 0, 1300).sure).toBe(0); });
});
describe('stations on the map', () => {
  const e = (o: Partial<Entity>): Entity => ({ id: 'x:1', kind: 'sensor', source: 'x', label: 'One', lat: toLat(100), lon: toLon(200), t: 0, basis: 'observed', props: {}, ...o });
  it('are the sensors that say what the air is doing, with the land’s height where they give none', () => {
    const l = metOf([e({ props: { met: { c: 3, mps: 2, deg: 90, h: 10 } } }), e({ id: 'x:2', alt: 700, props: { met: { c: 1 } } }), e({ id: 'x:3', props: { readings: [] } }), e({ id: 'x:4', kind: 'gauge', props: { met: { c: 3 } } }), e({ id: 'x:5', props: { met: { c: 'warm' } } })], () => 420);
    expect(l.map((m) => [m.id, m.y, m.c])).toEqual([['x:1', 420, 3], ['x:2', 700, 1]]); expect(l[0].x).toBeCloseTo(200, 3);
  });
  it('one speaks for a place only when it is near and at its height', () => {
    const l = [st({ c: 1 }), st({ id: 'b', x: 3000, c: 2 })]; expect(nearest(l, 2500, 0, 420, 'c')?.id).toBe('b'); expect(nearest(l, 2500, 0, 900, 'c')).toBeUndefined(); expect(nearest(l, 30000, 0, 420, 'c')).toBeUndefined(); expect(nearest(l, 0, 0, 420, 'mps')).toBeUndefined();
  });
});
