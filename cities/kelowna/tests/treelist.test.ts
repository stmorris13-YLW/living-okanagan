// The City's trees as the page reads them (bake/treelist.py).
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { CITY } from '../../../shared/city.ts';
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
it('says who keeps the list', () => { expect(CITY.treelist?.by).toBe('the City of Kelowna'); expect(CITY.treelist?.from[1]).toMatch(/^https:/); });
