// A radar picture that does not come is asked for once more after a while, and then not before the feed speaks again (web/src/live/radar.ts)
import * as THREE from 'three';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

let asked: string[] = [], down = true;
beforeEach(() => { vi.useFakeTimers(); asked = []; down = true; vi.stubGlobal('matchMedia', () => ({ matches: false })); vi.spyOn(THREE.TextureLoader.prototype, 'loadAsync').mockImplementation(async (u: string) => { asked.push(decodeURIComponent(u.split('u=')[1])); if (down) throw new Error('404'); return new THREE.Texture() as any; }); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const env = (...urls: string[]) => ({ bounds: { west: -120, south: 49, east: -119, north: 50 }, frames: urls.map((url, i) => ({ t: i, url })) });
const loop = async () => { const { RadarLoop } = await import('../web/src/live/radar.ts'); return new RadarLoop(new THREE.Mesh()); };

it('asks once more after twenty seconds, and shows the picture that came then', async () => {
  const l = await loop(); l.set(env('a', 'b'), true); await vi.advanceTimersByTimeAsync(100); expect(asked).toEqual(['b']); expect(l.ready).toEqual([]);
  down = false; await vi.advanceTimersByTimeAsync(19e3); expect(asked).toEqual(['b']); await vi.advanceTimersByTimeAsync(2e3); expect(asked).toEqual(['b', 'b', 'a']); expect(l.ready.map((f) => f.url)).toEqual(['a', 'b']);
});
it('does not go on asking while the pictures are down, but does when the feed speaks again', async () => {
  const l = await loop(); l.set(env('a', 'b'), true); await vi.advanceTimersByTimeAsync(10 * 60e3); expect(asked).toEqual(['b', 'b']);
  l.set(env('b', 'c'), true); await vi.advanceTimersByTimeAsync(10 * 60e3); expect(asked).toEqual(['b', 'b', 'c', 'c']);
});
it('asks for nothing once the layer is off', async () => { const l = await loop(); l.set(env('a'), true); await vi.advanceTimersByTimeAsync(100); l.set(env('a'), false); await vi.advanceTimersByTimeAsync(60e3); expect(asked).toEqual(['a']); });
