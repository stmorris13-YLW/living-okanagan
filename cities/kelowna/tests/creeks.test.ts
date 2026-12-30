// Where the water of each creek goes, as cities/kelowna/bake/creeks.py followed it down the Province's map of streams.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { byId, idOf } from '../../../web/src/ui/search.ts';
import { Creeks, large, type CreeksFile } from '../../../web/src/live/creeks.ts';

const F = JSON.parse(readFileSync(new URL('../static/city/creeks.json', import.meta.url), 'utf8')) as CreeksFile, C = new Creeks(); C.file = F;
const way = (n: string) => F.creeks.filter((c) => c[0] === n).map((c) => c[4].map((k) => F.names[k]).join(' > '));

describe('the creeks', () => {
  it('are named, on the map, and each has a way that ends in a great river', () => {
    expect(F.creeks.length).toBeGreaterThan(250); for (const [n, x, y, km2, w] of F.creeks) { expect(n).toBeTruthy(); expect(Math.abs(x) < 60e3 && Math.abs(y) < 60e3, n).toBe(true); expect(km2, n).toBeGreaterThan(0); expect(['Columbia River', 'Fraser River'], n).toContain(F.names[w.at(-1)!]); for (let i = 1; i < w.length; i++) expect(w[i]).not.toBe(w[i - 1]); }
  });
  const down = 'Okanagan Lake > Okanagan River > Skaha Lake > Okanagan River > Columbia River';
  it.each([['Mission Creek', down], ['Joe Rich Creek', `Mission Creek > ${down}`], ['Trout Creek', down], ['Ellis Creek', 'Okanagan River > Skaha Lake > Okanagan River > Columbia River'], ['Winfield Creek', `Wood Lake > Vernon Creek > Kalamalka Lake > Vernon Creek > ${down}`],
    ['Duteau Creek', 'Bessette Creek > Shuswap River > Little River > South Thompson River > Thompson River > Fraser River'], ['Trapping Creek', 'West Kettle River > Kettle River > Columbia River']])('take %s where it goes', (n, w) => expect(way(n)).toEqual([w]));
  it('name the lakes that a creek runs through itself, but not the one it ends in', () => {
    const own = (n: string) => F.creeks.filter((c) => c[0] === n).map((c) => c[5].map((k) => F.names[k])); expect(own('Vernon Creek')[0].slice(-3)).toEqual(['Swalwell Lake', 'Wood Lake', 'Kalamalka Lake']); expect(own('B.X. Creek')).toEqual([['Swan Lake']]); expect(own('Mission Creek')).toEqual([['Mission Lake']]); expect(own('Trout Creek')).toEqual([[]]);
  });
  it('leave out those that lie for a good part on reserves', () => { for (const n of ['Skaha Creek', 'Gurney Creek', 'Shingle Creek', 'Shatford Creek', 'Keefe Creek', 'Westbank Creek']) expect(F.creeks.map((c) => c[0])).not.toContain(n); });
  it('leave out what waits for a word with the communities', () => { for (const n of ['Equesis Creek', 'Naswhito Creek', 'Quilpituk Creek', 'Skulaow Creek', 'Isintok Creek']) expect([...F.names, ...F.creeks.map((c) => c[0])]).not.toContain(n); });
  it('have names that last, and those that share one say where they go', () => {
    const l = C.poi().map((p) => ({ ...p, sort: p.sort! })), ids = l.map(idOf); expect(new Set(ids).size).toBe(l.length); for (const [i, id] of ids.entries()) { expect(id).toMatch(/^creek:/); if (i % 20 === 0) expect(byId(id, l)).toBe(l[i]); }
    const two = l.filter((p) => p.n === 'Harris Creek').map((p) => p.s); expect(two).toHaveLength(2); expect(new Set(two).size).toBe(2); expect(l.find((p) => p.n === 'Mission Creek')!.s).toBe('to Okanagan Lake');
  });
  it('say it in words on their card, and that water in it is not known', () => {
    const i = F.creeks.findIndex((c) => c[0] === 'Mission Creek'), p = C.card(i)!, c = p.card!(); expect(p.k).toBe('Creek'); expect(c.text).toBe('Its water goes to Okanagan Lake, then Okanagan River, Skaha Lake, Okanagan River, Columbia River.'); expect(c.rows).toEqual([['Runs through', 'Mission Lake'], ['Land that drains into it', '845 km²']]); expect(c.open).toMatch(/not known/); expect(c.drawn).toMatch(/only the rivers are named/);
    expect(C.spots()).toHaveLength(C.count); expect(large(845)).toBeGreaterThan(large(9)); expect(C.card(99999)).toBeNull();
  });
});
