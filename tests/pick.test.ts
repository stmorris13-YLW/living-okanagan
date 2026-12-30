import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { NOT_PRESSED, opens, ORDER, pick, type Under, type What } from '../web/src/ui/pick.ts';

const read = (f: string) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
/** a point of the map with these things under it, and what was asked about */
function at(there: Partial<Record<What, object>>) { const asked: What[] = [], u = Object.fromEntries(ORDER.map((k) => [k, () => { asked.push(k); return there[k] ?? null; }])) as unknown as Under; return { asked, u }; }
const all = Object.fromEntries(ORDER.map((k, i) => [k, { k, dist: 100 + i }])) as Record<What, object>;

describe('what a press on the map opens', () => {
  it('is the first in the order that is there, however many lie under it', () => {
    ORDER.forEach((k, i) => { const left = Object.fromEntries(Object.entries(all).filter(([q]) => ORDER.indexOf(q as What) >= i)); expect(pick(at(left).u)).toEqual({ what: k, hit: all[k] }); });
    expect(pick(at({}).u)).toBeNull();
  });
  it('settles every pair the same way', () => { for (const a of ORDER) for (const b of ORDER) if (ORDER.indexOf(a) < ORDER.indexOf(b)) expect([a, b, pick(at({ [a]: all[a], [b]: all[b] }).u)?.what]).toEqual([a, b, a]); });
  it('takes the nearer of a building that stands and one that is planned', () => {
    const near = { dist: 50 }, far = { dist: 60 }; expect(pick(at({ building: near, planned: far }).u)?.what).toBe('building'); expect(pick(at({ building: far, planned: near }).u)?.what).toBe('planned'); expect(pick(at({ building: near, planned: { ...near } }).u)?.what).toBe('planned');
  });
  it('looks no farther than it has to', () => { const a = at(all); pick(a.u); expect(a.asked).toEqual(['mark']); const b = at({ building: { dist: 1 } }); pick(b.u); expect(b.asked).not.toContain('name'); });
  it('takes only what stands out from the map when the press put a panel away', () => {
    expect(pick(at({ building: { dist: 1 }, trail: {} }).u, true)).toBeNull(); expect(pick(at({ vehicle: {}, building: { dist: 1 } }).u, true)?.what).toBe('vehicle'); const a = at({}); pick(a.u, true); expect(a.asked).toEqual(['mark', 'vehicle']);
    expect(pick(at({ line: {}, building: { dist: 1 } }).u, true)).toBeNull();
  });
});

describe('what is written down of it', () => {
  const doc = read('ARCHITECTURE.md').split('## What a click selects')[1].split('\n## ')[0];
  it('has the order of the code', () => { expect([...doc.matchAll(/^\d+\. \*\*(.+?)\*\* \(`(\w+)`\)/gm)].map((m) => m[2])).toEqual([...ORDER]); });
  it('names every layer that opens nothing', () => { for (const id of Object.keys(NOT_PRESSED)) expect(doc).toContain('`' + id + '`'); });
  it('leaves out no layer of any city', async () => {
    for (const city of ['boston', 'kelowna', 'seattle', 'toronto']) {
      vi.resetModules(); vi.stubEnv('CITY', city); const { LAYERS, hidden } = await import('../web/src/live/layers.ts'), table = [...LAYERS, ...hidden], listed = read(`cities/${city}/tests/layers.txt`).split('\n').slice(4).filter((l) => /\s(on|off)\s/.test(l)).map((l) => l.split(/\s+/)[0]); expect(listed.length).toBeGreaterThan(30);
      for (const id of listed) { const l = table.find((q) => q.id === id) ?? { id, ...(id.startsWith('o:') ? { overlay: id.slice(2) } : {}) }; expect([city, id, opens(l) === undefined]).toEqual([city, id, false]); }
    }
    vi.unstubAllEnvs(); vi.resetModules(); expect(opens({ id: 'o:sewers', overlay: 'sewers' })).toBeNull(); expect(opens({ id: 'o:road', overlay: 'road', pressed: true })).toBe('line'); expect(opens({ id: 'something new' })).toBeUndefined();
  });
});
