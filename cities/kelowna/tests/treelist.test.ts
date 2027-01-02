// The City's trees as the page reads them (bake/treelist.py).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { CITY } from '../../../shared/city.ts';
import { decodeTile } from '../../../web/src/engine/codec.ts';
import { type Kinds, type Square, unpack } from '../../../web/src/live/citytrees.ts';

const at = new URL('../static/city/trees/', import.meta.url), read = <T>(f: string) => JSON.parse(readFileSync(new URL(f, at), 'utf8')) as T, K = read<Kinds>('kinds.json'), all = K.squares.map((q) => [q, unpack(read<Square>(q + '.json'))] as const);

it('has every tree once, in the square it stands in, and no file that is not named', () => {
  expect(readdirSync(at).sort()).toEqual([...K.squares.map((q) => q + '.json'), 'kinds.json'].sort()); expect(all.reduce((n, [, l]) => n + l.length, 0)).toBe(K.trees); expect(K.trees).toBeGreaterThan(24_000);
  for (const [q, l] of all) for (const t of l) if (`${Math.floor(Math.round(t.x * 10) / 10 / K.side)}_${Math.floor(Math.round(-t.z * 10) / 10 / K.side)}` !== q) expect([q, t]).toBeNull();
});
it('gives only what can be true of a tree', () => {
  const l = all.flatMap(([, l]) => l); expect(l.filter((t) => !(t.h >= 2 && t.h <= 26))).toEqual([]); expect(l.filter((t) => t.d < 0 || t.d >= 150)).toEqual([]); expect(l.filter((t) => t.y && (t.y < 2015 || t.y > 2030))).toEqual([]); expect(l.filter((t) => !K.kinds[t.k])).toEqual([]);
  expect(K.kinds.filter(([n, latin]) => (!n && !!latin) || /\bsp{1,2}\.?(\s|$)/i.test(latin))).toEqual([]);
});
const TILES = new URL('../../../web/public/city/t/', import.meta.url);
it.skipIf(!existsSync(TILES))('opens no card where the map draws no tree: after a map release, run bake/treelist.py again', () => {
  const cell = (x: number, z: number) => `${Math.floor(x)}_${Math.floor(z)}`, drawn = new Map<string, [number, number][]>(), tiles = new Set(all.flatMap(([, l]) => l.map((t) => `${Math.floor(t.x / 1000)}_${Math.floor(-t.z / 1000)}`)));
  for (const q of tiles) {
    const f = new URL(q + '.bin.gz', TILES); if (!existsSync(f)) continue; const b = gunzipSync(readFileSync(f)), [c, r] = q.split('_').map(Number), t = decodeTile(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer).s.t ?? [];
    for (let i = 0; i < t.length; i += 4) { const x = t[i] / 16 + (c + .5) * 1000, z = t[i + 2] / 16 - (r + .5) * 1000, k = cell(x, z); drawn.set(k, [...drawn.get(k) ?? [], [x, z]]); }
  }
  const near = (x: number, z: number) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => drawn.get(cell(x + i, z + j))?.some(([a, b]) => Math.hypot(a - x, b - z) < 0.2)));
  expect(all.flatMap(([, l]) => l.filter((t) => !near(t.x, t.z)))).toEqual([]);
});
it('says who keeps the list', () => { expect(CITY.treelist?.by).toBe('the City of Kelowna'); expect(CITY.treelist?.from[1]).toMatch(/^https:/); });
