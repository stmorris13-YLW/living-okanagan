import { describe, expect, it } from 'vitest';
import { entries, entry, fileOf, join, MOST, read, shifted, type Saved } from '../web/src/ui/saved.ts';
import { byId, idOf } from '../web/src/ui/search.ts';

const p = { x: 100, z: -200, dist: 3000, az: 10, tilt: 45 }, view = (n: string, x = 0): Saved => ({ n, p: { ...p, x } }), place = (n: string, id: string): Saved => ({ n, p, id });

describe('what was saved before', () => {
  it('opens as it did: a name, a view, and whether it was saved where the visitor was', () => { expect(entries([{ n: 'Home', p }, { n: 'Dock', p, me: true }])).toEqual([{ n: 'Home', p }, { n: 'Dock', p, me: true }]); });
  it('is nothing where the browser had nothing, or something else', () => { for (const v of [null, undefined, {}, 'x', 4]) expect(entries(v)).toEqual([]); });
});

describe('an entry', () => {
  it('needs a name and a view on this map', () => { expect(entry({ n: ' ', p })).toBeNull(); expect(entry({ n: 'a' })).toBeNull(); expect(entry({ n: 'a', p: { ...p, x: NaN } })).toBeNull(); expect(entry({ n: 'a', p: { ...p, x: 9e6 } })).toBeNull(); expect(entry({ n: 'a', p: { ...p, dist: '3' } })).toBeNull(); });
  it('keeps nothing that a file has no business to bring', () => { const e = entry({ n: ' a \n b ', p: { ...p, evil: 1, dist: 1, tilt: 200 }, id: 'javascript', k: 'x', more: 1, me: 'yes' })!; expect(e).toEqual({ n: 'a b', p: { ...p, dist: 220, tilt: 89 } }); expect(entry({ n: 'x'.repeat(500), p })!.n).toHaveLength(60); });
});

describe('a file', () => {
  const l = [view('Lake'), place('My beach', 'place:gyro-beach@49.861,-119.491')];
  it('brings back what was put in it', () => expect(read(fileOf(l, 'kelowna'), 'kelowna')).toEqual(l));
  it('says so, and changes nothing, when it is of no use', () => { expect(read('{', 'kelowna')).toMatch(/does not hold saved places\. Nothing was changed/); expect(read('[]', 'kelowna')).toMatch(/does not hold/); expect(read(fileOf(l, 'boston'), 'kelowna')).toMatch(/another city/); expect(read(fileOf([], 'kelowna'), 'kelowna')).toMatch(/nothing in that file/); });
  it('adds nothing twice and changes nothing that is there', () => { const mine = [place('Gyro', l[1].id!), view('Lake')], j = join(mine, [...l, view('New', 5)]); expect(j.list).toEqual([...mine, view('New', 5)]); expect([j.came, j.left]).toEqual([1, 0]); });
  it('says how many found no room', () => { const full = Array.from({ length: MOST - 1 }, (_, i) => view('v' + i, i)); expect(join(full, [view('a', 5000), view('b', 6000)])).toMatchObject({ came: 1, left: 1 }); });
});

it('moves one up or down, and not past the end', () => { const l = [view('a'), view('b'), view('c')]; expect(shifted(l, 1, -1).map((s) => s.n).join('')).toBe('bac'); expect(shifted(l, 0, -1)).toBe(l); expect(shifted(l, 2, 1)).toBe(l); expect(l.map((s) => s.n).join('')).toBe('abc'); });
it('finds a saved place again in a map of a later release, where its coordinates have moved a little', () => { const was = { n: 'Gyro Beach', sort: 'place' as const, x: 500, z: 2500 }, id = idOf(was), now = { ...was, x: 540, z: 2460 }; expect(byId(id, [now])).toBe(now); expect(byId(id, [{ ...was, n: 'Boyce-Gyro Beach' }])).toBeNull(); });
describe('what a review found', () => {
  const at = (o: Partial<Saved['p']> = {}): Saved['p'] => ({ x: 100, z: 200, dist: 900, az: 10, tilt: 40, ...o });
  it('keeps two views from one spot that look different ways, and not the same one twice', () => { const a = { n: 'V', p: at() }, l = [a, { n: 'V', p: at({ az: 190 }) }, { n: 'V', p: at({ tilt: 70 }) }]; expect(join([], l).came).toBe(3); expect(join([a], [{ n: 'V', p: at({ az: 370 }) }]).came).toBe(0); });
  it('keeps a view saved far out, where an aircraft was followed', () => { expect(entry({ n: 'Far', p: at({ x: 60000 }) })?.p.x).toBe(60000); expect(entry({ n: 'Off the earth', p: at({ x: 2e5 }) })).toBeNull(); });
});
