import { describe, expect, it, vi } from 'vitest';
import { CityTrees, type Kinds, meets, pressed, type Square, unpack } from '../web/src/live/citytrees.ts';
import { CITY } from '../shared/city.ts';
import { METRIC } from '../shared/units.ts';

const down = (o: { x: number; y: number; z: number }, to: { x: number; y: number; z: number }) => { const d = { x: to.x - o.x, y: to.y - o.y, z: to.z - o.z }, l = Math.hypot(d.x, d.y, d.z); return { x: d.x / l, y: d.y / l, z: d.z / l }; };
const KINDS: Kinds = { read: '2026-12-30', side: 4000, trees: 4, squares: ['0_0', '-1_0'], kinds: [['Norway maple', 'Acer platanoides', 'Crimson King'], ['Pine', 'Pinus', ''], ['Green ash', 'Fraxinus pennsylvanica', '']] };
/** at 100, 100: a maple of 10 m, with an ash 30 cm beside it; at 120, 100 a pine with neither trunk nor year; and one 3 m west of the edge */
const HERE: Square = { x: [1000, 3, 197], n: [1000, 0, 0], h: [100, 80, 200], k: [0, 2, 1], d: [34, 12, 0], y: [24, 0, 0] }, WEST: Square = { x: [-30], n: [1000], h: [100], k: [1], d: [20], y: [25] };
const flat = () => 0;
function serve(files: Record<string, unknown>) { const asked: string[] = []; vi.stubGlobal('fetch', async (u: string) => { const f = u.split('/').pop()!; asked.push(f); return { ok: f in files, status: 404, json: async () => files[f] }; }); return asked; }
/** from 60 m south and 60 m up, at a point above the ground */
const look = (x: number, n: number, up: number) => { const o = { x, y: 60, z: -n + 60 }, d = down(o, { x, y: up, z: -n }), t = o.y / -d.y; return { o, d, g: { x: o.x + d.x * t, y: 0, z: o.z + d.z * t } }; };

describe('a press on a tree of the city’s list', () => {
  it('reads a square back to metres', () => { expect(unpack(HERE)).toEqual([{ x: 100, z: -100, h: 10, k: 0, d: 34, y: 2024 }, { x: 100.3, z: -100, h: 8, k: 2, d: 12, y: 0 }, { x: 120, z: -100, h: 20, k: 1, d: 0, y: 0 }]); });
  it('meets the crown, and not the air beside, above or under it', () => {
    const t = { x: 0, z: 0, h: 10 }, o = { x: 0, y: 5, z: 50 }; expect(meets(o, { x: 0, y: 0, z: -1 }, t, 0)).toBeCloseTo(46.6); expect(meets({ ...o, x: 4 }, { x: 0, y: 0, z: -1 }, t, 0)).toBeNull(); expect(meets({ ...o, y: 11 }, { x: 0, y: 0, z: -1 }, t, 0)).toBeNull(); expect(meets({ ...o, y: 0.5 }, { x: 0, y: 0, z: -1 }, t, 0)).toBeNull();
    expect(meets({ x: 0, y: 100, z: 0 }, { x: 0, y: -1, z: 0 }, t, 0)).toBe(90); expect(meets({ x: 9, y: 100, z: 0 }, { x: 0, y: -1, z: 0 }, t, 0)).toBeNull(); expect(meets({ x: 0, y: 100, z: 0 }, { x: 0, y: -1, z: 0 }, t, 60)).toBe(30); expect(meets({ x: 0, y: 5, z: -50 }, { x: 0, y: 0, z: -1 }, t, 0)).toBeNull();
  });
  it('fetches nothing before it is asked, the names once, and only the squares that are looked over', async () => {
    const asked = serve({ 'kinds.json': KINDS, '0_0.json': HERE, '-1_0.json': WEST }), c = new CityTrees(), a = look(100, 100, 6); expect(asked).toEqual([]); expect(c.hit(a.o, a.d, a.g, flat)).toBeNull();
    await Promise.all([c.want(a.g, a.d), c.want(a.g, a.d)]); expect(asked).toEqual(['kinds.json', '0_0.json']); expect(c.knows(a.g, a.d)).toBe(true); expect(c.want(a.g, a.d)).toBeNull(); const far = look(9000, 9000, 0); expect(c.want(far.g, far.d)).toBeNull();
    const b = look(-3, 100, 6); await c.want(b.g, b.d); expect(asked).toEqual(['kinds.json', '0_0.json', '-1_0.json']); expect(c.hit(b.o, b.d, b.g, flat)?.trees[0].x).toBe(-3);
  });
  it('lets the press go on where the list cannot be had, and does not ask again at once', async () => { const asked = serve({}), c = new CityTrees(), a = look(100, 100, 6); await c.want(a.g, a.d); expect(asked).toEqual(['kinds.json']); expect(c.knows(a.g, a.d)).toBe(false); expect(c.want(a.g, a.d)).toBeNull(); expect(c.hit(a.o, a.d, a.g, flat)).toBeNull(); });
  it('takes the nearest crown, by the eye and not by the ground behind it, and none that is left out close up', async () => {
    serve({ 'kinds.json': KINDS, '0_0.json': HERE }); const c = new CityTrees(), a = look(100, 100, 6); await c.want(a.g, a.d); const h = c.hit(a.o, a.d, a.g, flat)!; expect(h.trees.map((t) => t.k)).toEqual([0, 2]); expect(h.dist).toBeGreaterThan(70); expect(h.dist).toBeLessThan(82); expect(c.hit(a.o, a.d, a.g, flat, 90)).toBeNull(); const b = look(110, 100, 6); expect(c.hit(b.o, b.d, b.g, flat)).toBeNull();
  });
  it('says what the list has, and that the rest is estimated or not known', async () => {
    serve({ 'kinds.json': KINDS, '0_0.json': HERE }); const c = new CityTrees(), a = look(100, 100, 6), b = look(120, 100, 10); await c.want(a.g, a.d); (CITY as { treelist?: unknown }).treelist = { by: 'the City', from: ['The City, its trees', 'https://example.org/'] };
    try {
      const p = c.card(c.hit(a.o, a.d, a.g, flat)!.trees)!, q = p.card!(); expect([p.n, p.k, p.id]).toEqual(['Norway maple', 'Tree', undefined]); expect(q.text).toBe('Recorded by the City. Another tree stands at the same spot in the list: Green ash.');
      expect(q.rows).toEqual([['Kind', 'Acer platanoides'], ['Variety', 'Crimson King'], ['Trunk', `${METRIC ? '34 cm' : '13 in'} across, recorded in 2024`], ['Height', `about ${METRIC ? '10 m' : '33 ft'}, estimated`]]); expect(q.drawn).toMatch(/neither was measured/); expect(q.from).toEqual([['The City, its trees (read 2026-12-30)', 'https://example.org/']]);
      const s = c.card(c.hit(b.o, b.d, b.g, flat)!.trees)!.card!(); expect(s.text).toBe('Recorded by the City. The record names no species.'); expect(s.rows![2]).toEqual(['Trunk', 'not recorded']);
    } finally { delete (CITY as { treelist?: unknown }).treelist; }
  });
});

describe('a press whose list comes late', () => {
  /** a press at 0: the list comes after `after` ms, `lies` is what is there without it, and `moved` is when the visitor does something else */
  const press = async (after: number | null, o: { lies?: boolean; tree?: boolean; moved?: number } = {}) => {
    vi.useFakeTimers(); const log: string[] = []; let open = false, t = 0; const has = () => after === null || t >= after, tick = setInterval(() => { t += 100; }, 100);
    const p = pressed(after === null ? null : new Promise((r) => setTimeout(r, after)), { open: () => { open = !!o.lies || (has() && o.tree !== false); log.push(open ? 'opened' : 'nothing'); }, empty: () => !open, still: () => o.moved === undefined || t < o.moved, found: () => has() && o.tree !== false, looking: () => log.push('looking'), none: () => log.push('none') });
    await vi.advanceTimersByTimeAsync(10000); await p; clearInterval(tick); vi.useRealTimers(); return log;
  };
  it('opens at once with the list, and after a short wait too', async () => { expect(await press(null)).toEqual(['opened']); expect(await press(500)).toEqual(['opened']); });
  it('says that it looks, and opens the tree when the list has come', async () => { expect(await press(5000)).toEqual(['nothing', 'looking', 'opened']); });
  it('keeps what else lay there, and says so where no tree stands', async () => { expect(await press(5000, { lies: true })).toEqual(['opened']); expect(await press(5000, { tree: false })).toEqual(['nothing', 'looking', 'none']); });
  it('leaves a visitor alone who has gone on', async () => { expect(await press(5000, { moved: 3000 })).toEqual(['nothing', 'looking']); expect(await press(5000, { moved: 500 })).toEqual([]); });
});
