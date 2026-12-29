import { readdirSync, readFileSync } from 'node:fs';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { City } from '../shared/city.ts';

const box = new Map<string, string>(), KEY = 'lb.layers', kept = () => JSON.parse(box.get(KEY) ?? '{}');
vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) });
const late = (id: string, on: boolean, group = 'Nature') => ({ id, name: id, group, on, icon: 'dot', color: '#fff', far: 9 }) as any;
/** a visit to a city with these layers of its own, afresh */
async function visit(layers?: City['layers'], saved?: object) {
  vi.resetModules(); if (saved) box.set(KEY, JSON.stringify(saved)); const { CITY } = await import('../shared/city.ts'); CITY.layers = layers;
  return { ...(await import('../web/src/live/layers.ts')), ...(await import('../web/src/live/layer-list.ts')) };
}
const MINE: City['layers'] = { groups: [{ name: 'Out', ids: ['wild', 'trees', 'o:pipes'] }, { name: 'About', ids: ['air', 'bus'] }], hide: ['subway', 'stage'], presets: [{ name: 'Sky', on: ['air', 'o:pipes', 'nowhere'] }], keep: ['trees'] };
beforeEach(() => { box.clear(); box.set('lb.windOff', '1'); }); afterAll(() => { vi.unstubAllGlobals(); });

describe('the groups of a city', () => {
  it('stand in its order, and so do the layers in them', async () => {
    const { LAYERS, addLayer, arranged, layer } = await visit(MINE); addLayer(late('o:pipes', false, 'Under the city')); const g = arranged(); expect(g.slice(0, 2).map((x) => [x.name, x.layers.map((l) => l.id)])).toEqual([['Out', ['trees', 'o:pipes']], ['About', ['air', 'bus']]]);
    expect(layer('o:pipes').group).toBe('Out'); expect(g.flatMap((x) => x.layers).map((l) => l.id).sort()).toEqual(LAYERS.map((l) => l.id).sort());
  });
  it('leave out no layer that nobody thought of', async () => { const { addLayer, arranged } = await visit(MINE); addLayer(late('new', true, 'About')); addLayer(late('newer', true, 'Elsewhere')); const g = arranged(); expect(g.find((x) => x.name === 'About')!.layers.at(-1)!.id).toBe('new'); expect(g.map((x) => x.name)).toContain('Elsewhere'); });
  it('are those of the table where a city sets none', async () => { const { LAYERS, arranged, hidden } = await visit(undefined); expect(arranged().map((g) => g.name)).toEqual([...new Set(LAYERS.map((l) => l.group))]); expect(hidden).toEqual([]); });
});

describe('a layer the city has not got', () => {
  it('is off and out of the list, and what was saved for it stays', async () => {
    const { LAYERS, chooseLayers, hidden, layerOfEvent, saveLayers, asks, presets } = await visit(MINE, { subway: true, stage: false, bus: false }); expect(hidden.map((l) => [l.id, l.on])).toEqual([['subway', false], ['stage', false]]); expect(LAYERS.some((l) => l.id === 'subway')).toBe(false);
    saveLayers(); for (const p of presets()) chooseLayers(asks(p)); expect(kept()).toMatchObject({ subway: true, stage: false }); expect(layerOfEvent({ kind: 'concert', source: 'x' } as any)?.on).toBe(false);
  });
  it('does no harm in a link, and is put into none', async () => { const { changedLayers, layer, lendLayers, hidden } = await visit(MINE); lendLayers(new Map([['subway', true], ['bus', false]])); expect(layer('bus').on).toBe(false); expect(hidden.every((l) => !l.on)).toBe(true); expect([...changedLayers().keys()]).toEqual(['bus']); });
});

describe('a preset', () => {
  it('switches its own on and the others off, leaves alone what it is to keep, and is saved', async () => {
    const { LAYERS, asks, chooseLayers, holds, layer, presets } = await visit(MINE, { trees: false }), sky = presets()[1]; expect(holds(asks(sky))).toBe(false); chooseLayers(asks(sky));
    expect(LAYERS.filter((l) => l.on).map((l) => l.id)).toEqual(['air']); expect(layer('trees').on).toBe(false); expect(kept()).toMatchObject({ air: true, bus: false, trees: false }); expect(holds(asks(sky))).toBe(true); layer('bus').on = true; expect(holds(asks(sky))).toBe(false);
  });
  it('holds for a layer that comes later', async () => { const { addLayer, asks, chooseLayers, layer, presets } = await visit(MINE), [first, sky] = presets(); chooseLayers(asks(sky)); chooseLayers(asks(first)); expect('o:pipes' in kept()).toBe(false); chooseLayers(asks(sky)); addLayer(late('o:pipes', false)); expect(layer('o:pipes').on).toBe(true); });
  it('called "As it opens" is the map’s own choice', async () => { const { LAYERS, asks, changedLayers, chooseLayers, presets } = await visit(MINE, { bus: false, radar: true }); expect(changedLayers().size).toBe(2); chooseLayers(asks(presets()[0])); expect(changedLayers().size).toBe(0); expect(LAYERS.some((l) => l.on)).toBe(true); });
  it('can be undone', async () => { const { addLayer, asks, chooseLayers, layer, presets } = await visit(MINE, { bus: false, radar: true, 'o:pipes': true }), was = kept(), back = chooseLayers(asks(presets()[0])); expect(layer('bus').on).toBe(true); expect('o:pipes' in kept()).toBe(false); expect(back()).toBe(true); expect(kept()).toMatchObject(was); addLayer(late('o:pipes', false)); expect([layer('bus').on, layer('radar').on, layer('o:pipes').on]).toEqual([false, true, true]); });
});

describe('a shared link and the presets', () => {
  const link = new Map([['air', false], ['radar', true]]);
  it('opened, leaves the visitor’s own preset as it was', async () => {
    const { asks, chooseLayers, holds, lendLayers, presets, saveLayers } = await visit(MINE), sky = asks(presets()[1]); chooseLayers(sky); const was = kept(); lendLayers(new Map(link)); expect(holds(sky)).toBe(false); saveLayers(); expect(kept()).toEqual(was); lendLayers(null); expect(holds(sky)).toBe(true);
  });
  it('a preset chosen while one is open is the visitor’s, all of it', async () => {
    const { addLayer, asks, chooseLayers, holds, lendLayers, layer, presets } = await visit(MINE, { bus: true, air: false }), sky = asks(presets()[1]); lendLayers(new Map([['air', true], ['bus', false]])); chooseLayers(sky); expect(kept()).toMatchObject({ air: true, bus: false }); addLayer(late('o:pipes', false)); expect(layer('o:pipes').on).toBe(true); lendLayers(null); expect(holds(sky)).toBe(true);
  });
  it('undone, gives back the link’s layers without making them the visitor’s', async () => {
    const { asks, chooseLayers, layer, lendLayers, presets } = await visit(MINE, { bus: false, air: true }); lendLayers(new Map(link)); const back = chooseLayers(asks(presets()[1])); expect(back()).toBe(true); expect([layer('air').on, layer('radar').on, layer('bus').on]).toEqual([false, true, true]); expect(kept()).toMatchObject({ air: true, bus: false }); expect(kept().radar).not.toBe(true);
    const again = chooseLayers(asks(presets()[1])); lendLayers(new Map(link)); expect(again()).toBe(false); expect(layer('radar').on).toBe(true);
  });
});

describe('the filter', () => {
  it('looks in name, note, group, source, how it is known and state, for every word', async () => {
    const { answers, layer } = await visit(MINE), bus = { ...layer('bus'), note: 'shuttles too, places are about right' }, t = { id: 'bus', basis: ['observed'], sources: [{ id: 'b', name: 'Buses of Québec', provider: 'BC Transit', licence: '' }], ill: [{ state: 'late' }] } as any;
    for (const q of ['', ' ', 'bus', 'BUS transit', 'about', 'quebec', 'observed', 'late']) expect(answers(q, bus, t), q).toBe(true); for (const q of ['bus simulated', 'tram', 'stopped']) expect(answers(q, bus, t), q).toBe(false); expect(answers('shuttles', bus)).toBe(true);
  });
});

describe('source, basis and age in words', () => {
  it('name each source once, and say when nothing is known', async () => {
    const { knownWords, shortName, sourceWords } = await import('../web/src/ui/known-lines.ts'), of = (...p: string[]) => ({ sources: p.map((provider) => ({ provider })) }) as any;
    expect([shortName('Environment and Climate Change Canada, with NAV CANADA'), shortName('Water Survey of Canada (Environment)'), shortName('European Union, Copernicus; files by X')]).toEqual(['Environment and Climate Change Canada', 'Water Survey of Canada', 'European Union, Copernicus']);
    expect([sourceWords(of()), sourceWords(of('A', 'A')), sourceWords(of('A', 'B', 'C; d'))]).toEqual(['', 'A', 'A and 2 more']);
    expect(knownWords({ id: 'x', sources: [], ill: [], basis: ['recorded', 'simulated'], asOf: null }, 0)).toBe('Recorded, Simulated · date not known'); expect(knownWords({ id: 'x', sources: [], ill: [], basis: [] }, 0)).toBe('');
  });
});

it('every city that says something of its layers names ones that are there', async () => {
  const { LAYERS } = await visit(undefined), table = new Map(LAYERS.map((l) => [l.id, l])), dirs = readdirSync(new URL('../cities/', import.meta.url)); expect(dirs).toContain('kelowna');
  for (const c of dirs) {
    let q: City; try { q = JSON.parse(readFileSync(new URL(`../cities/${c}/city.json`, import.meta.url), 'utf8')); } catch { continue; } if (!q.layers) continue; const { groups = [], hide = [], presets = [], keep = [] } = q.layers, rows = readFileSync(new URL(`../cities/${c}/tests/layers.txt`, import.meta.url), 'utf8').split('\n').map((l) => l.split(' ')[0]), ids = groups.flatMap((g) => g.ids);
    expect(new Set(ids).size, `${c}: a layer in two groups`).toBe(ids.length); expect(ids.filter((id) => !rows.includes(id)), `${c}: groups`).toEqual([]); expect([...presets.flatMap((p) => p.on), ...keep].filter((id) => !ids.includes(id)), `${c}: presets`).toEqual([]);
    expect(hide.filter((id) => ids.includes(id) || !table.get(id) || !(table.get(id)!.kinds || table.get(id)!.events)), `${c}: only what a feed would fill can be hidden`).toEqual([]);
  }
});
