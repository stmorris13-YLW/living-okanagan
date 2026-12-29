// The watersheds of cities/kelowna/bake/watersheds.mjs: how the outlines are made, and that they lie where the ground of the map has its ridges.
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodeHeight } from '../../../shared/heights.ts';
// @ts-expect-error a script without types
import { edges, straight, thin } from '../bake/watersheds.mjs';

const at = (f: string) => new URL(f, import.meta.url), text = (f: string) => readFileSync(at(f), 'utf8'), O = '../static/city/o/', CITY = '../../../web/public/city/';
type Pt = [number, number]; const lines = (id: string) => (JSON.parse(text(`${O}${id}.json`)) as { lines: number[][] }).lines.map((s) => Array.from({ length: s.length / 2 }, (_, i): Pt => [s[2 * i], s[2 * i + 1]]));

describe('making them', () => {
  it('takes the creeks that run straight into the Okanagan, not those that run into another creek, and not the Similkameen', () => {
    const code = (...n: string[]) => ['300', '432687', ...n, '000000', '000000'].join('-');
    expect([code('797326'), code('797326', '123456'), code('380566'), code(), '300-571168-528107-000000', undefined].map(straight)).toEqual([true, false, false, false, false, false]);
  });
  it('draws a ridge that two of them share once, and leaves out what is off the map', () => {
    const a: Pt[] = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]], b: Pt[] = [[10, 0], [10, 10], [20, 10], [20, 0], [10, 0]], all = edges([a, b], () => true) as Pt[][], n = all.flatMap((l) => l.slice(1).map((q, i) => [l[i], q].map(String).sort().join(' ')));
    expect(n.length).toBe(7); expect(new Set(n).size).toBe(7); expect((edges([a, b], ([x]: Pt) => x < 5) as Pt[][]).flat().some(([x]) => x > 10)).toBe(false);
  });
  it('leaves out corners that matter little, and none that matter', () => { expect(thin([[0, 0], [50, 5], [100, 0], [100, 100]], 20)).toEqual([[0, 0], [100, 0], [100, 100]]); expect(thin([[0, 0], [50, 50], [0, 0]], 20)).toHaveLength(3); });
});

describe('where they are', () => {
  it('are listed with what they are, off until asked for', () => { const m = JSON.parse(text(O + 'meta.json')) as { overlays: { id: string; note: string; group: string }[] }; expect(m.overlays.filter((o) => ['watersheds', 'divides'].includes(o.id)).map((o) => o.group)).toEqual(['Nature', 'Nature']); });
  it.skipIf(!existsSync(at(CITY + 'height.bin.gz')))('lie on the ridges of the ground as drawn: higher than the land to both sides', () => {
    const m = JSON.parse(text(CITY + 'meta.json')), raw = gunzipSync(readFileSync(at(CITY + 'height.bin.gz'))), H = decodeHeight(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) as ArrayBuffer, m.gw, m.gh), B = { w: m.gx0, s: m.gn0, e: m.gx0 + (m.gw - 1) * m.cell, n: m.gn0 + (m.gh - 1) * m.cell }, high = (x: number, n: number) => H[Math.round((n - B.s) / m.cell) * m.gw + Math.round((x - B.w) / m.cell)] / 16;
    /** of the stretches of a layer, moved by so much, the share that is higher than the land 250 m to both sides, and how many were asked */
    const ridge = (id: string, east: number, north: number) => {
      let on = 0, all = 0; const R = 250;
      for (const l of lines(id)) for (let i = 1; i < l.length; i++) {
        const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2 + east, n = (a[1] + b[1]) / 2 + north, dx = -(b[1] - a[1]) / L, dn = (b[0] - a[0]) / L; if (L < 80 || x - R < B.w || x + R > B.e || n - R < B.s || n + R > B.n) continue;
        const top = Math.max(...[-60, -30, 0, 30, 60].map((d) => high(x + d * dx, n + d * dn))); all++; if (top > high(x + R * dx, n + R * dn) && top > high(x - R * dx, n - R * dn)) on++;
      }
      return [on / all, all];
    };
    for (const id of ['watersheds', 'divides']) {   // an outline also runs down a slope to the mouth of its creek, so not all of it is a ridge; but moved a little it lies on far fewer
      const [here, all] = ridge(id, 0, 0), moved = [[400, 0], [-400, 0], [0, 400], [0, -400]].map(([e, n]) => ridge(id, e, n)[0]);
      expect(all).toBeGreaterThan(300); expect(here, id).toBeGreaterThan(0.6); expect(Math.max(...moved), id).toBeLessThan(here - 0.2);
    }
  });
});
