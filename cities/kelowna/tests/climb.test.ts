// The climb of the valley's trails beside what the bodies in charge of them publish (docs/DISCOVERY-DATA.md, "How much a trail climbs")
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodeHeight } from '../../../shared/heights.ts';
import { climbOf } from '../../../web/src/live/climb.ts';
import type { Trail } from '../../../web/src/live/trails.ts';

const MAP = new URL('../../../web/public/city/', import.meta.url).pathname, trails = JSON.parse(readFileSync(new URL('../static/city/outdoors.json', import.meta.url), 'utf8')).trails as Trail[];
/** The figures were read in a search engine's extracts and not on the pages themselves, which are closed to this work: see docs/DISCOVERY-DATA.md. */
/** name, metres long and metres of climb as published, and how far ours may be off in metres of climb: BC Parks' trail report for Okanagan Mountain Park, and the City of Kelowna's page for the last */
const TOLD: [string, number, number, number][] = [['Mountain Goat Trail', 4600, 540, 25], ["Goode's Basin Trail", 2300, 270, 25], ['CN Trail', 1900, 183, 45], ['Divide Lake Trail', 11000, 1070, 90], ['Lochview Trail', 1500, 95, 45]];

describe.skipIf(!existsSync(MAP + 'height.bin.gz'))('the climb of the trails', () => {
  // read when a test asks for it: what stands in a suite that is skipped is run all the same, and a machine that only checks the code has no map
  const load = () => { const m = JSON.parse(readFileSync(MAP + 'meta.json', 'utf8')), raw = gunzipSync(readFileSync(MAP + 'height.bin.gz')); return { m, H: decodeHeight(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) as ArrayBuffer, m.gw, m.gh) }; };
  let map: ReturnType<typeof load> | null = null; const ground = (x: number, z: number) => { const { m, H } = (map ??= load()), fx = (x - m.gx0) / m.cell, fn = (-z - m.gn0) / m.cell, i = Math.floor(fx), j = Math.floor(fn), a = fx - i, b = fn - j, o = j * m.gw + i; return ((H[o] * (1 - a) + H[o + 1] * a) * (1 - b) + (H[o + m.gw] * (1 - a) + H[o + m.gw + 1] * a) * b) / 16 + (m.base ?? 0); };
  it('comes near the published figures where there are some', () => {
    for (const [n, , told, off] of TOLD) { const c = climbOf(trails.find((t) => t.n === n)!, ground)!, most = Math.max(c.up, c.down); expect(Math.abs(most - told), n).toBeLessThan(off); }
  });
  it('can be told of every trail longer than 300 m in one piece, and is never less than from its lowest to its highest point', () => {
    let told = 0; for (const t of trails) { const c = climbOf(t, ground); if (!c) continue; told++; expect(Number.isFinite(c.up + c.down), t.n).toBe(true); expect(Math.max(c.up, c.down) + 12, t.n).toBeGreaterThan(Math.max(...c.y) - Math.min(...c.y)); expect(c.up + c.down, t.n).toBeLessThan(c.m * 0.6); } expect(told).toBeGreaterThan(360);
  });
  it('keeps the old railways nearly level: under 2 m up or down in 100, over the whole', () => {
    for (const n of ['Kettle Valley Rail Trail', 'Okanagan Rail Trail']) { const c = climbOf(trails.find((t) => t.n === n)!, ground)!; expect((c.up + c.down) / c.m, n).toBeLessThan(0.02); }
  });
});
