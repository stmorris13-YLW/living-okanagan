import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { stops, toRing, type PlayFile } from '../../../web/src/live/play.ts';
import { DRAWN, piece } from '../../../web/src/live/playgear.ts';

const at = new URL('../static/city/play.json', import.meta.url), f = JSON.parse(readFileSync(at, 'utf8')) as PlayFile, kept = JSON.parse(readFileSync(new URL('../play.json', import.meta.url), 'utf8'));
const listed = f.parks.filter((p) => p.gear);

describe("Kelowna's play parks", () => {
  it('has each once, and stays small', () => { expect(new Set(f.parks.map((p) => p.id)).size).toBe(f.parks.length); expect(f.parks.length).toBeGreaterThan(30); expect(statSync(at).size).toBeLessThan(80_000); });
  it('carries every park of the list kept by hand', () => { expect(listed.map((p) => p.id).sort()).toEqual(kept.parks.map((p: { id: string }) => p.id).sort()); });
  it('has a tractor to climb in Rutland Centennial Park', () => { const p = f.parks.find((q) => q.id === 'rutland-centennial')!; expect(p.gear!.some((g) => g.k === 'tractor')).toBe(true); expect(Math.hypot(p.x - 7799, p.y - 407)).toBeLessThan(40); });
  it('names a source for every list, and one that can be opened', () => { for (const p of listed) { expect(p.from?.length, p.id).toBeGreaterThan(0); for (const s of p.from!) expect(f.sources[s]?.[1], `${p.id} ${s}`).toMatch(/^https:\/\//); } });
  it('tells of what stands elsewhere in the park, and does not draw it among the pieces', () => { const p = f.parks.find((q) => q.id === 'summit')!, g = p.gear!.find((q) => q.k === 'pingpong')!; expect(g.at).toBeUndefined(); expect(stops(p, f.kinds).some((s) => s.i === p.gear!.indexOf(g))).toBe(false); });
  it('says of a playground newer than the survey that its shade is reckoned from before it', () => { for (const p of listed) { const y = +(p.opened?.slice(-4) ?? 0); expect(!!p.m.anew, p.id).toBe(y > 2018); if (y > 2018) expect(p.m.slope, p.id).toBeUndefined(); } });
  it('says nothing of what stands where nobody has published it', () => { for (const p of f.parks.filter((q) => !q.gear)) { expect(p.say, p.id).toBeUndefined(); expect(p.best, p.id).toBeUndefined(); expect(stops(p, f.kinds)).toEqual([]); } });
  // with `keep` the model of the map stands there, and nothing of the list is drawn
  it('knows and can draw every kind that is listed', () => { for (const p of listed) for (const g of p.gear!) { expect(f.kinds[g.k], g.k).toBeDefined(); if (!p.keep) expect(DRAWN, g.k).toContain(g.k); } });
  it('draws a whole playground in few enough triangles for a phone', () => { for (const p of listed) expect(p.gear!.reduce((n, g) => n + piece(g, p.colours).triangles * (g.at?.length ?? 0), 0), p.id).toBeLessThan(60_000); });
  it('sets the pieces out in the playground or right beside it', () => { for (const p of listed) for (const g of p.gear!) for (const [x, n] of g.at ?? []) expect(toRing(p.ring, x, n), `${p.id} ${g.k}`).toBeLessThan(12); });
  it('gives shade only where the outline is the real one', () => { for (const p of f.parks) { if (p.guess) expect(p.m.shade, p.id).toBeUndefined(); for (const s of p.m.shade ?? []) { expect(s).toBeGreaterThanOrEqual(0); expect(s).toBeLessThanOrEqual(100); } } });
});
