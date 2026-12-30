import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const file = new URL('../static/city/signals.json', import.meta.url), d = JSON.parse(readFileSync(file, 'utf8')) as { release: string; reserve: number; signals: number[]; stops: number[]; walks: number[] };
const has = (l: number[], x: number, n: number, r = 30) => l.some((v, i) => i % 2 === 0 && Math.hypot(v - x, l[i + 1] - n) < r);
describe('the traffic signals and stop signs of the valley', () => {
  it('are pairs of whole metres on the map', () => { for (const l of [d.signals, d.stops, d.walks]) { expect(l.length % 2).toBe(0); expect(l.every((v) => Number.isInteger(v) && Math.abs(v) < 80000)).toBe(true); } });
  it('are as many as the map has', () => { expect(d.signals.length / 2).toBeGreaterThan(500); expect(d.stops.length / 2).toBeGreaterThan(600); });
  it('has the lights where Harvey Avenue crosses Richter Street and Water Street', () => { expect(has(d.signals, 577, -382)).toBe(true); expect(has(d.signals, -220, -374)).toBe(true); });
  it('keeps no crossing far from a signal or a sign', () => { for (let i = 0; i < d.walks.length; i += 2) expect(has(d.signals, d.walks[i], d.walks[i + 1], 36) || has(d.stops, d.walks[i], d.walks[i + 1], 36)).toBe(true); });
  it('says how many on reserve land are left out', () => expect(d.reserve).toBeGreaterThan(0));
  it('is small', () => expect(statSync(file).size).toBeLessThan(45000));
});
