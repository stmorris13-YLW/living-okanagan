// Lines laid over the city that say what they are when they are pressed, and lie side by side: web/src/live/overlays.ts and its key.
import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { APART, coarse, nameOf, often, overlayCard, Overlays, toPiece, type OverlayInfo } from '../web/src/live/overlays.ts';
import { forDay, forToday } from '../web/src/ui/keys.ts';
import { LAYERS } from '../web/src/live/layers.ts';

const card = { k: 'Highway', one: 'Highway ', many: 'Highways ', say: 'Something.', from: [['Who says so', 'https://example.org/']] as [string, string][], ask: 'https://example.org/ask' }, road: OverlayInfo = { id: 'road', name: 'Roads', color: '#ff0000', card };

describe('what a line is called', () => {
  it('has the word for one, or for several', () => { expect(nameOf(road, [{ n: '97' }])).toBe('Highway 97'); expect(nameOf(road, [{ n: '6' }, { n: '97' }, { n: '97' }])).toBe('Highways 6 and 97'); expect(nameOf(road, [{ n: '6' }, { n: '33' }, { n: '97' }])).toBe('Highways 6, 33 and 97'); });
  it('is the name of all of them where none has its own, or else that of the layer', () => { expect(nameOf({ ...road, card: { ...card, name: 'Painted lane' } }, [])).toBe('Painted lane'); expect(nameOf(road, [])).toBe('Roads'); });
  it('opens a card with its source and a line for each thing that has one', () => {
    const p = overlayCard(road, [{ n: '97', r: ['97 North', '10 on a weekday'] }, { n: '6' }], 5, 6); expect(p).toMatchObject({ n: 'Highways 97 and 6', k: 'Highway', x: 5, z: 6, layers: ['o:road'] }); expect(p.card!()).toMatchObject({ lies: true, rows: [['97 North', '10 on a weekday']], from: card.from, site: card.ask, text: 'Something.' });
  });
  it('says what is different where it is, in a layer put together from several towns', () => {
    const both: OverlayInfo = { ...road, card: { ...card, of: { there: { k: 'Highway, There', from: [['Who says so there', 'https://example.org/there']], ask: '' } } } }, at = (t: { n: string; of?: string }[]) => { const p = overlayCard(both, t, 0, 0); return { k: p.k, ...p.card!() }; };
    expect(at([{ n: '6' }])).toMatchObject({ k: 'Highway', from: card.from, site: card.ask }); expect(at([{ n: '6', of: 'elsewhere' }])).toMatchObject({ k: 'Highway', from: card.from }); const there = at([{ n: '6', of: 'there' }]); expect(there).toMatchObject({ k: 'Highway, There', text: 'Something.', from: [['Who says so there', 'https://example.org/there']] }); expect(there).not.toHaveProperty('site');
  });
});

describe('where a line is on the screen', () => {
  it('is as far off as its nearest point, not farther than its ends reach', () => { expect(toPiece(5, 3, 0, 0, 10, 0)).toBe(3); expect(toPiece(13, 4, 0, 0, 10, 0)).toBe(5); expect(toPiece(3, 4, 0, 0, 0, 0)).toBe(5); });
  it('lies to the right of the way it runs, where it is drawn beside its road', () => { expect(toPiece(10, 50, 0, 100, 0, 0, 10)).toBe(0); expect(toPiece(-10, 50, 0, 0, 0, 100, 10)).toBe(0); expect(toPiece(10, 50, 0, 0, 0, 100, 10)).toBe(20); });
  it('keeps its ends and the corners that matter when it is seen from far off', () => { expect(coarse([0, 0, 50, 3, 100, 0, 100, 100], 5)).toEqual([0, 0, 100, 0, 100, 100]); expect(coarse([0, 0, 50, 3, 100, 0], 1)).toHaveLength(6); expect(coarse([0, 0, 9, 9], 50)).toEqual([0, 0, 9, 9]); });
  it('is thick by how often something goes', () => { expect([0, 1, 13, 14, 55, 56, 90].map((n) => often(n, [56, 14]))).toEqual([0, 1, 1, 2, 2, 3, 3]); });
});

describe('the key of the lines', () => {
  it('says for which day each is drawn', () => {
    const bus = { dash: true }, sunday = { dash: true, day: 2 }, none = { dash: true, day: 0 }; expect([bus, sunday, none, { day: 0 }].map(forDay)).toEqual(['', ' (Sunday service)', ' (weekday service)', '']);
    expect(forToday([bus, {}], 1)).toBe('for a Saturday'); expect(forToday([bus, none], 1)).toBe('for a Saturday, or the service beside the name'); expect(forToday([sunday, none, {}], 1)).toBe('for the service beside the name');
  });
});

describe('a press', () => {
  afterEach(() => { vi.unstubAllGlobals(); for (let i = LAYERS.length; i--; ) if (LAYERS[i].overlay) LAYERS.splice(i, 1); });
  const files: Record<string, unknown> = {
    meta: { v: '1', key: { name: 'All', ids: ['bus', 'road'], thick: [56, 14] }, overlays: [road, { ...road, id: 'sunday', name: 'On a Sunday', dash: true, day: 2 }, { ...road, id: 'bus', name: 'Buses', slot: 2, dash: true, card: { k: 'Bus', one: 'Bus ' } }, { id: 'pipe', name: 'Pipes', color: '#0000ff' }, { ...road, id: 'dots', name: 'Dots', card: { k: 'Dot' } }] },
    road: { lines: [[0, -100, 0, 100]], who: [[0]], list: [{ n: '97' }] }, bus: { lines: [[0, -100, 0, 100]], who: [[0]], list: [{ n: '1', per: [60, 0, 0] }] }, sunday: { lines: [[0, -100, 0, 100]], who: [[0]], list: [{ n: '1', per: [60, 0, 0] }] }, pipe: { lines: [[-100, 50, 100, 50]] }, dots: { points: [60, -60], who: [[0]], list: [{ n: 'A dot' }] },
  };
  /** seen from straight above, north up, one metre to a pixel, the middle of the map at 200, 200 */
  const open = async (on: string[], day = 0) => {
    vi.stubGlobal('fetch', async (u: string) => ({ ok: true, json: async () => structuredClone(files[/o\/(\w+)\.json/.exec(u)![1]]) })); const cam = new THREE.OrthographicCamera(-200, 200, 200, -200, 1, 2000); cam.position.set(0, 1000, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    const now = { day }, scene = new THREE.Scene(), o = new Overlays(scene, () => 0, () => now.day); await o.load(); for (const l of LAYERS) if (l.overlay) l.on = on.includes(l.overlay); o.sync(); await vi.waitFor(() => expect(scene.children.length).toBe(on.length)); return { o, scene, now, at: (x: number, y: number) => o.at(x, y, cam, 400, 400, 6)?.n ?? null };
  };
  it('opens the nearest line that is on, where it is drawn', async () => {
    const { at } = await open(['road', 'bus']); expect(at(200, 180)).toBe('Highway 97'); expect(at(200 + 2 * APART, 180)).toBe('Bus 1'); expect(at(200 - 2 * APART, 180)).toBeNull(); expect(at(203, 180)).toBe('Highway 97'); expect(at(300, 180)).toBeNull();
  });
  it('opens nothing on a layer without a card, or one that is off', async () => { const { at } = await open(['pipe']); expect(at(250, 150)).toBeNull(); expect(at(200, 180)).toBeNull(); });
  it('opens a dot, and says its name for the map once', async () => { const { at, o } = await open(['dots']), named: string[] = []; o.naming((l) => named.push(...l.map((q) => `${q.n} ${q.x} ${q.z} ${q.layer}`))); expect(at(262, 260)).toBe('A dot'); expect(named).toEqual(['A dot 60 60 o:dots']); o.again(); await vi.waitFor(() => expect(at(262, 260)).toBe('A dot')); expect(named).toHaveLength(1); });
  it('has the layers of the key that are on, in the order of the key', async () => { const { o } = await open(['road', 'bus']); expect(o.shown()!.map((q) => q.name)).toEqual(['Buses', 'Roads']); for (const l of LAYERS) l.on = false; expect(o.shown()).toBeNull(); });
  it('has one key or the other for a layer that is in two, not both', async () => {
    const had = files.meta, two = { name: 'Two', ids: ['dots', 'road'] }; files.meta = { ...(had as object), keys: [two] }; try {
      const names = (o: Overlays) => o.keys.map((k) => o.shown(k)?.map((q) => q.name) ?? null); const { o } = await open(['road', 'bus']); expect(o.keys.map((k) => k.name)).toEqual(['All', 'Two']); expect(names(o)).toEqual([['Buses', 'Roads'], null]);
      const set = (...on: string[]) => { for (const l of LAYERS) if (l.overlay) l.on = on.includes(l.overlay); return names(o); }; expect(set('road')).toEqual([['Roads'], null]); expect(set('road', 'dots')).toEqual([null, ['Dots', 'Roads']]); expect(set('road', 'dots', 'bus')).toEqual([['Buses', 'Roads'], ['Dots', 'Roads']]); expect(set()).toEqual([null, null]);
    } finally { files.meta = had; }
  });
  it('is drawn anew on a day when something else goes, and seen from far off', async () => {
    const { o, scene, now, at } = await open(['bus']), wide = () => { let w = 0; scene.traverse((q) => { const m = (q as THREE.Mesh).material as unknown as { dashed?: boolean; linewidth: number } | undefined; if (m?.dashed) w = m.linewidth; }); return w; }; expect(wide()).toBe(4.4);
    now.day = 2; o.update(1); await vi.waitFor(() => expect(wide()).toBe(1.5)); expect(scene.children).toHaveLength(1); o.update(200); await new Promise((r) => setTimeout(r, 20)); expect(scene.children).toHaveLength(1); expect(at(200 + 2 * APART, 180)).toBe('Bus 1');
  });
  it('holds a layer that is about one day to that day', async () => { const { scene } = await open(['sunday']); let w = 0; scene.traverse((q) => { const m = (q as THREE.Mesh).material as unknown as { dashed?: boolean; linewidth: number } | undefined; if (m?.dashed) w = m.linewidth; }); expect(w).toBe(1.5); });
});
