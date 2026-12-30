// What the measuring tool tells on the two big lakes, at every cell of the map's own raster of open water
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodeHeight } from '../../../shared/heights.ts';
import { surfaceAt } from '../../../web/src/ui/measure.ts';
import { lakeBy } from '../../../web/src/live/shores.ts';

const MAP = new URL('../../../web/public/city/', import.meta.url).pathname, open = (f: string) => { const r = gunzipSync(readFileSync(MAP + f)); return r.buffer.slice(r.byteOffset, r.byteOffset + r.length) as ArrayBuffer; };

describe.skipIf(!existsSync(MAP + 'shore.bin.gz') || !existsSync(MAP + 'height.bin.gz'))('the height told on the big lakes', () => {
  it('is the gauge everywhere on Okanagan Lake, by a steep shore too, and the level of Skaha Lake on that one', () => {
    const b = open('shore.bin.gz'), [x0, z0, w, h, nw, nh] = new Float32Array(b, 0, 6), d = new Uint8Array(b, 24), m = JSON.parse(readFileSync(MAP + 'meta.json', 'utf8')), H = decodeHeight(open('height.bin.gz'), m.gw, m.gh);
    const ground = (x: number, z: number) => { const fx = (x - m.gx0) / m.cell, fn = (-z - m.gn0) / m.cell, i = Math.floor(fx), j = Math.floor(fn), a = fx - i, c = fn - j, o = j * m.gw + i; return ((H[o] * (1 - a) + H[o + 1] * a) * (1 - c) + (H[o + m.gw] * (1 - a) + H[o + m.gw + 1] * a) * c) / 16 + (m.base ?? 0); };
    const told: Record<string, number> = {}, steep = { n: 0 };
    for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) {
      if (d[j * nw + i] < 4) continue; const x = x0 + ((i + 0.5) * w) / nw, z = z0 + ((j + 0.5) * h) / nh, y = ground(x, z); if (y > 343) steep.n++; else if ((i * 7 + j) % 11) continue;   // each cell where the ground is steep, and one in eleven of the rest
      const k = `${lakeBy(x, -z, undefined, 1000)?.name}: ${surfaceAt(x, z, { tide: 341.26, ground: y, drawn: () => null, big: true })}`; told[k] = (told[k] ?? 0) + 1;
    }
    expect(steep.n).toBeGreaterThan(300); expect(Object.keys(told).sort()).toEqual(['Okanagan Lake: 341.26', 'Skaha Lake: 337.8']);
  });
});
