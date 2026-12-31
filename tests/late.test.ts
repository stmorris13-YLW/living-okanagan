// Lists that come only when they are needed (web/src/live/late.ts): one refusal must not make a good link a dead one.
import { afterEach, expect, it, vi } from 'vitest';
import { isOld, Late, Part } from '../web/src/live/late.ts';

class L extends Late<number[]> { constructor() { super('/x.json'); } }
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
const answers = (...ok: boolean[]) => { const f = vi.fn(async () => { if (!(ok.shift() ?? false)) throw new Error('refused'); return { ok: true, json: async () => [1] }; }); vi.stubGlobal('fetch', f); return f; };

it('is not asked for again within seconds of a failure by a layer or the search', async () => { const f = answers(false, true), l = new L(); await l.load(() => {}); await l.load(() => {}); expect(f).toHaveBeenCalledTimes(1); expect(l.file).toBeNull(); });
it('is asked for again at once by a link, and twice', async () => {
  vi.useFakeTimers(); const f = answers(false, false, true), l = new L(), done = vi.fn(); await l.load(done); const p = l.load(done, true); await vi.advanceTimersByTimeAsync(1000); await p; expect(f).toHaveBeenCalledTimes(3); expect(l.file).toEqual([1]); expect(done).toHaveBeenCalledTimes(1);
  await l.load(done, true); expect(f).toHaveBeenCalledTimes(3);
});
it('is fetched once for two who ask together', async () => { const f = answers(true, true), l = new L(); await Promise.all([l.load(() => {}), l.load(() => {}, true)]); expect(f).toHaveBeenCalledTimes(1); });
it('is busy while it is on its way, and no longer when it has come or was refused', async () => { answers(false, true); const l = new L(); expect(l.busy).toBe(false); const p = l.load(() => {}); expect(l.busy).toBe(true); await p; expect(l.busy).toBe(false); const q = l.load(() => {}, true); expect(l.busy).toBe(true); await q; expect(l.busy).toBe(false); expect(l.file).toEqual([1]); });
it('is waited for by the search while a link asks again soon after a failure: else the search would ask and ask', async () => {
  let give = () => {}; vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new Error('refused')).mockImplementation(() => new Promise((r) => { give = () => r({ ok: true, json: async () => [1] }); })));
  const l = new L(); await l.load(() => {}); void l.load(() => {}, true); expect(l.busy).toBe(true); let settled = false; const p = l.load(() => {}).then(() => { settled = true; }); await new Promise((r) => setTimeout(r, 5)); expect(settled).toBe(false); give(); await p; expect(l.file).toEqual([1]);
});
it('fetches a part of the program once for all who ask, and not again within seconds of a failure unless somebody pressed for it', async () => {
  const get = vi.fn(async () => 'here'), p = new Part(get); expect(p.got).toBeNull(); expect(await Promise.all([p.want(), p.want()])).toEqual(['here', 'here']); expect(await p.want()).toBe('here'); expect(p.got).toBe('here'); expect(get).toHaveBeenCalledTimes(1);
  const bad = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error('gone')).mockResolvedValue('here'), q = new Part(bad); expect(await q.want()).toBeNull(); expect(await q.want()).toBeNull(); expect(bad).toHaveBeenCalledTimes(1); expect(await q.want(true)).toBe('here'); expect(bad).toHaveBeenCalledTimes(2);
});
it('stops asking for a part once the site has had a new release, for its name is gone with the old one', async () => {
  const was = Part.old, get = vi.fn(async () => { throw new Error('404'); }), p = new Part(get); try { Part.old = async () => true; expect(await p.want()).toBeNull(); expect(await p.want(true)).toBeNull(); expect(get).toHaveBeenCalledTimes(1); Part.old = async () => { throw new Error('no connection'); }; const q = new Part(get); await q.want(); await q.want(true); expect(get).toHaveBeenCalledTimes(3); } finally { Part.old = was; }
  const page = '<script type="module" crossorigin src="/assets/index-nZz-BGbU.js"></script>'; expect(isOld(page, 'https://a.example/assets/index-nZz-BGbU.js')).toBe(false); expect(isOld(page, 'https://a.example/assets/index-CSh6I0VZ.js?x')).toBe(true); expect(isOld('<h1>Asleep</h1>', 'https://a.example/assets/index-CSh6I0VZ.js')).toBe(false); expect(isOld('<script src="/src/main.ts">', 'http://localhost:5173/src/main.ts')).toBe(false);
});
