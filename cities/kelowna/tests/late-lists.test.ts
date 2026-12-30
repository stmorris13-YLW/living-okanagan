// The lists of stops, creeks and places to stay when the server refuses them (web/src/live/outdoors.ts): what asks at every frame or every drawing of a card must not ask a server that fails again and again.
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { Outdoors } from '../../../web/src/live/outdoors.ts';

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
const place = { n: 'X', k: 'Arena', x: 0, z: 0, w: 1 };
const turn = () => new Promise((r) => setTimeout(r, 0));

it('a layer, a card and the search ask once, and then not for a while; a link asks at once', async () => {
  const all = readFileSync(new URL('../static/city/outdoors.json', import.meta.url), 'utf8'), en = { scene: { add() {} }, city: { height: () => 0, whenExact() {} } }; vi.stubGlobal('fetch', async () => new Response(all)); const o = new Outdoors(en as any); await o.load();   // the layers are known once this list is there
  let ok = false; const f = vi.fn(async (_u: string) => (ok ? { ok, json: async () => ({ read: '', systems: [], stops: [], land: [] }) } : { ok, status: 503 })); vi.stubGlobal('fetch', f);
  for (let i = 0; i < 40; i++) { void o.want('stop'); o.bus(place); void o.want(); await turn(); } expect(f.mock.calls.map((c) => c[0]).sort()).toEqual(['/city/creeks.json', '/city/farms.json', '/city/stay.json', '/city/stops.json']);
  ok = true; expect(await o.want('stop')).toBe(false); expect(f).toHaveBeenCalledTimes(4); expect(await o.want('stop', true)).toBe(true); expect(f).toHaveBeenCalledTimes(5); await o.want('stop', true); o.bus(place); expect(f).toHaveBeenCalledTimes(5);
});
it('only a link passes over the wait', () => { const src = (n: string) => readFileSync(new URL(`../../../web/src/${n}`, import.meta.url), 'utf8'); expect(src('main.ts').match(/want\(sort, true\)/g)).toHaveLength(1); expect(src('live/outdoors.ts')).not.toMatch(/want\([^)]*, true\)/); });
