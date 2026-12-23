import { describe, expect, it } from 'vitest';
import file from '../static/courses.json' with { type: 'json' };
import fairways from '../fairways.geojson?raw';
import type { FactsFile } from '../../../web/src/live/golf.ts';
import { inBounds } from '../../../shared/model.ts';

const F = file as unknown as FactsFile, day = /^(0[1-9]|1[0-2])-([0-2]\d|3[01])$/;

describe('what is known about the golf courses', () => {
  it('has each once, on the map, with a season and hours', () => {
    expect(new Set(F.courses.map((c) => c.n)).size).toBe(F.courses.length); expect(F.courses.length).toBeGreaterThan(30); for (const c of F.courses) expect([c.n, inBounds(...c.at)]).toEqual([c.n, true]);
    for (const s of [F.season!, ...F.courses.flatMap((c) => (c.season ? [c.season] : []))]) { expect(s[0]).toMatch(day); expect(s[1]).toMatch(day); } expect(F.hours![0]).toBeLessThan(F.hours![1]);
  });
  it('says where every par, length, designer and year was read', () => {
    for (const c of F.courses) { if (c.par || c.yards || c.by || c.year || c.parts || c.closed) expect([c.n, c.s?.length ?? 0]).not.toEqual([c.n, 0]); for (const u of [...(c.s ?? []), ...(c.u ? [c.u] : [])]) expect(u).toMatch(/^https:\/\//); }
  });
  it('has numbers a golf course could have', () => { for (const c of F.courses.flatMap((c) => [c, ...(c.parts ?? [])])) { if (c.holes) expect([9, 18]).toContain(c.holes); if (typeof c.par === 'number') { expect(c.par).toBeGreaterThanOrEqual(3 * c.holes!); expect(c.par).toBeLessThanOrEqual(4.1 * c.holes!); } if (c.yards && c.holes) expect(c.yards / c.holes).toBeLessThan(420); } });
  it('credits the satellites that saw the fairways', () => { expect(JSON.parse(fairways).source ?? fairways.slice(0, 600)).toContain('Copernicus Sentinel'); });
});
