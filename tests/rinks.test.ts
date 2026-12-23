import { describe, expect, it } from 'vitest';
import { check } from '../shared/city.ts';
import { crowd, rinkAt, round, type Rink } from '../web/src/live/rinks.ts';
import { KINDS, propGeometry, REACH, runsOf } from '../web/src/engine/props.ts';
import { readFileSync } from 'node:fs';

const r: Rink = { name: 'Town Rink', at: [10, 20], size: [58, 22], bearing: 8, season: ['2026-12-21', '2027-02-28'], hours: [6, 23] }, tz = 'America/Fort_Nelson', at = (s: string) => Date.parse(s + '-07:00');
describe('outdoor rinks', () => {
  it('have ice in their season and skaters in their hours', () => {
    expect(rinkAt(r, at('2026-12-20T12:00'), tz)).toEqual({ ice: false, open: false }); expect(rinkAt(r, at('2026-12-21T06:00'), tz)).toEqual({ ice: true, open: true });
    expect(rinkAt(r, at('2027-02-28T23:00'), tz)).toEqual({ ice: true, open: false }); expect(rinkAt(r, at('2027-07-01T12:00'), tz).ice).toBe(false);
    expect(crowd(r, at('2027-01-06T23:30'), tz)).toBe(0); expect(crowd(r, at('2027-01-09T14:30'), tz)).toBeGreaterThan(crowd(r, at('2027-01-06T14:30'), tz)); expect(crowd(r, at('2027-01-09T14:30'), tz)).toBeLessThanOrEqual(1);
  });
  it('keep the skaters on the ice, going one way round', () => {
    let turn = 0, last = round(r, 0, 0.2);
    for (let i = 1; i <= 400; i++) { const p = round(r, i / 400, 0.2); expect(Math.hypot(p[0] - last[0], p[1] - last[1])).toBeLessThan(1); expect(Math.abs(p[1])).toBeLessThan(11); expect(Math.max(0, Math.abs(p[0]) - 18) ** 2 + p[1] ** 2).toBeLessThan(121); turn += last[0] * p[1] - last[1] * p[0]; last = p; }
    expect(turn).toBeGreaterThan(0);
  });
});

describe('what stands about the streets', () => {
  it('is told apart by kind, a run of each', () => {
    const p = Int16Array.from([1, 2, 3, 5, 1, 2, 3, 511, 1, 2, 3, 512 * 3, 1, 2, 3, 512 * 8 + 4, 1, 2, 3, 512 * 60]); expect(runsOf(p)).toEqual([[0, 0, 2], [3, 2, 1], [8, 3, 1]]);
  });
  it('has a shape for every kind', () => {
    expect(REACH.length).toBe(KINDS.length);
    KINDS.forEach((_, k) => { for (const g of propGeometry(k)) { const n = g.getAttribute('position').count; expect(n).toBeGreaterThan(20); expect(n % 3).toBe(0); expect(g.getAttribute('anc').count).toBe(n); expect(Array.from(g.getAttribute('position').array).every(Number.isFinite)).toBe(true); } });
  });
});

describe('the settings for them', () => {
  const base = JSON.parse(readFileSync(new URL('../cities/toronto/city.json', import.meta.url), 'utf8')), ok = (more: object) => check({ ...base, ...more }, 'toronto');
  it('are checked', () => {
    expect(ok({ rinks: [r], look: 'natural', landmarks: [{ name: 'A', kind: 'Statue', at: [1, 2] }] }).rinks).toHaveLength(1);
    expect(() => ok({ look: 'bright' })).toThrow(/look/); expect(() => ok({ rinks: [{ ...r, size: [22, 58] }] })).toThrow(/rinks/); expect(() => ok({ rinks: [{ ...r, season: ['2027-02-28', '2026-12-21'] }] })).toThrow(/rinks/);
    expect(() => ok({ landmarks: [{ name: 'A', at: [1, 2] }] })).toThrow(/landmarks/); expect(() => ok({ landmarks: [{ name: 'A', kind: 'B', at: [1, 2], link: ['x', 'http://insecure'] }] })).toThrow(/landmarks/);
  });
});
