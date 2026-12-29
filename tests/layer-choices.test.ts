import { beforeEach, describe, expect, it, vi } from 'vitest';

// Two faults that docs/LAYER-ARCHITECTURE.md describes: a choice lost, and all marks gone with one file.
const box = new Map<string, string>(), KEY = 'lb.layers';
vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) });
const late = (id: string, on: boolean) => ({ id, name: id, group: 'Places' as const, on, icon: 'dot', color: '#fff', far: 9 }) as any;

describe('a choice of layers', () => {
  beforeEach(() => { box.clear(); vi.resetModules(); });
  it('is kept for a layer that has not come yet', async () => {
    box.set(KEY, JSON.stringify({ wineries: false, 'o:sewers': true })); box.set('lb.windOff', '1');
    const { LAYERS, addLayer, layer, saveLayers } = await import('../web/src/live/layers.ts'); LAYERS[0].on = !LAYERS[0].on; saveLayers();
    addLayer(late('wineries', true)); addLayer(late('o:sewers', false)); expect([layer('wineries').on, layer('o:sewers').on]).toEqual([false, true]);
    expect(JSON.parse(box.get(KEY)!)[LAYERS[0].id]).toBe(LAYERS[0].on); layer('wineries').on = true; saveLayers(); expect(JSON.parse(box.get(KEY)!).wineries).toBe(true);
  });
  it('can be saved over something that cannot be read', async () => { const { LAYERS, saveLayers } = await import('../web/src/live/layers.ts'); for (const bad of ['{"wine', '[]', 'null', '7']) { box.set(KEY, bad); saveLayers(); expect(Object.keys(JSON.parse(box.get(KEY)!))).toHaveLength(LAYERS.length); } });
});

describe('the names of the base map', () => {
  it('are none when their file fails, and never an error', async () => {
    const { namesOf } = await import('../web/src/ui/place.ts'), none = { places: [], poi: [], streets: [] }, at = (r: Response | Error) => namesOf(r instanceof Error ? Promise.reject(r) : Promise.resolve(r));
    for (const r of [new Error('offline'), new Response('busy', { status: 500 }), new Response('<html>'), new Response('null'), new Response('{"error":1}')]) expect(await at(r)).toEqual(none);
    expect(await at(new Response('{"places":[{"n":"Elm"}],"poi":[],"streets":[["Oak",1,2]]}'))).toEqual({ places: [{ n: 'Elm' }], poi: [], streets: [['Oak', 1, 2]] });
  });
});
