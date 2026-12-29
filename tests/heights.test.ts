import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { decodeHeight, encodeHeight, EVERY, left, thin, worthThinning } from '../shared/heights.ts';
import { coarse, keep } from '../server/src/core/coarse.ts';
import { DataUtils } from 'three';
import { half, landOf } from '../web/src/engine/land.ts';
import { City } from '../web/src/engine/tiles.ts';
import { WindLayer } from '../web/src/live/wind.ts';

const buf = (b: Uint8Array) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer;
/** hills, a cliff, and heights at both ends of what 16 bits hold */
const hills = (w: number, h: number) => Int16Array.from({ length: w * h }, (_, i) => { const c = i % w, r = (i / w) | 0; return i === 3 ? 32767 : i === 4 ? -32768 : Math.round(900 * Math.sin(c / 9) * Math.cos(r / 7) + (c > w / 2 ? 4000 : 0)); });

describe('the coarse heights', () => {
  it('packs heights so that they unpack to the same', () => { const a = hills(41, 23); expect(decodeHeight(buf(encodeHeight(a, 41, 23)), 41, 23)).toEqual(a); });
  it('packs as the bake does, byte for byte', () => {
    const f = new URL('../web/public/city/', import.meta.url).pathname; if (!existsSync(f + 'height.bin.gz')) return;
    const m = JSON.parse(readFileSync(f + 'meta.json', 'utf8')), raw = gunzipSync(readFileSync(f + 'height.bin.gz')); if (raw.toString('latin1', 0, 4) !== 'LBH2') return;
    expect(Buffer.compare(Buffer.from(encodeHeight(decodeHeight(buf(raw), m.gw, m.gh), m.gw, m.gh)), raw)).toBe(0);
  });
  it('keeps every fourth height, and the far edge', () => {
    const w = 10, h = 9, a = Int16Array.from({ length: w * h }, (_, i) => i), t = thin(a, w, h); expect([left(w), left(h)]).toEqual([4, 3]);
    expect([...t]).toEqual([0, 4, 8, 9, 40, 44, 48, 49, 80, 84, 88, 89]);
  });
  it('gives the page the same land at the points both have, and the north first to the graphics card', () => {
    const w = 41, h = 21, a = hills(w, h), W = left(w), H = left(h), whole = landOf(buf(encodeHeight(a, w, h)), w, h, 31.25, 342, true), few = landOf(buf(encodeHeight(thin(a, w, h), W, H)), W, H, 31.25 * EVERY, 342, true);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { expect(few.metres[r * W + c]).toBe(whole.metres[r * 4 * w + c * 4]); expect(few.tex[(H - 1 - r) * W + c]).toBe(few.metres[r * W + c] - 342); }
    expect(few.top).toBeLessThanOrEqual(whole.top); expect((W - 1) * few.cell).toBe((w - 1) * whole.cell); expect(() => landOf(new ArrayBuffer(8), w, h, 1, 0, true)).toThrow();
  });
  it('makes the same half floats as three does', () => { for (let i = -32768; i < 32768; i++) if (half(i / 16) !== DataUtils.toHalfFloat(i / 16)) expect([i, half(i / 16)]).toEqual([i, DataUtils.toHalfFloat(i / 16)]); });
});

describe('the server', () => {
  let dir = ''; beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'heights-')); }); afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const put = async (name: string, w: number, h: number, data: Uint8Array | null) => { const d = mkdtempSync(join(dir, name)); writeFileSync(join(d, 'meta.json'), JSON.stringify({ gw: w, gh: h })); if (data) writeFileSync(join(d, 'height.bin.gz'), gzipSync(data)); return coarse(d); };
  it('thins the heights of a large map', async () => { const w = 1201, h = 901, a = hills(w, h), b = (await put('big', w, h, encodeHeight(a, w, h)))!; expect(decodeHeight(buf(gunzipSync(b)), left(w), left(h))).toEqual(thin(a, w, h)); });
  it('reads one that was kept, and only for the very same map', async () => {
    const w = 1201, h = 901, a = hills(w, h), d = mkdtempSync(join(dir, 'kept')), v = `test${process.pid}`, make = (x: Int16Array) => { writeFileSync(join(d, 'meta.json'), JSON.stringify({ gw: w, gh: h, v })); writeFileSync(join(d, 'height.bin.gz'), gzipSync(encodeHeight(x, w, h))); };
    make(a); const f = (await keep(d))!; try { expect(readFileSync(f).length).toBeGreaterThan(1000); writeFileSync(f, 'as kept'); expect(String(await coarse(d))).toBe('as kept'); const e = mkdtempSync(join(dir, 'other')); writeFileSync(join(e, 'meta.json'), JSON.stringify({ gw: w, gh: h, v })); const b = a.map((q) => q ^ 5); writeFileSync(join(e, 'height.bin.gz'), gzipSync(encodeHeight(b, w, h))); expect(decodeHeight(buf(gunzipSync((await coarse(e))!)), left(w), left(h))).toEqual(thin(b, w, h)); } finally { rmSync(f, { force: true }); }
  });
  it('has none for a small map, or one without heights', async () => { expect(worthThinning(641, 641)).toBe(false); expect(await put('small', 41, 23, encodeHeight(hills(41, 23), 41, 23))).toBeNull(); expect(await put('none', 2000, 2000, null)).toBeNull(); });
  it('has none where the file is not what the map says', async () => { const e = vi.spyOn(console, 'error').mockImplementation(() => {}); expect(await put('bad', 1201, 901, encodeHeight(hills(41, 23), 41, 23))).toBeNull(); expect(e).toHaveBeenCalled(); e.mockRestore(); });
});

describe('the page', () => {
  const w = 1201, h = 901, a = hills(w, h), files: Record<string, Uint8Array> = { 'height.bin': encodeHeight(a, w, h), 'height_4.bin': encodeHeight(thin(a, w, h), left(w), left(h)) }, meta = { gw: w, gh: h, cell: 31.25, gx0: -100, gn0: -200, base: 5, tiles: {}, v: 'x' };
  const load = async (have: string[]) => {
    const asked: string[] = []; vi.stubGlobal('fetch', async (u: string) => { const n = u.replace(/^\/city\/|\?.*$/g, ''); asked.push(n); return n === 'meta.json' ? new Response(JSON.stringify(meta)) : have.includes(n) ? new Response(files[n] as BodyInit) : new Response(null, { status: 404 }); });
    const c = Object.assign(Object.create(City.prototype), { finer: [], have: {}, reliefs: new Map(), tiles: new Map(), waiting: [], due: [], exact: true, top: 0, group: { add() {}, remove() {} }, mats: {}, floatTex: true }) as any; await c.init(() => {}); return { c, asked };
  };
  it('begins on the coarse heights, and does what waited once the exact ones are in', async () => {
    const { c, asked } = await load(['height.bin', 'height_4.bin']), ran = vi.fn(); expect(asked).toContain('height_4.bin'); expect(asked).not.toContain('height.bin'); expect(c.exact).toBe(false);
    const at = (i: number, j: number) => c.height(-100 + i * 31.25, 200 - j * 31.25); expect(at(40, 80)).toBeCloseTo(a[80 * w + 40] / 16 + 5, 3); const off = at(42, 82); c.whenExact(ran); expect(ran).not.toHaveBeenCalled();
    c.decode = async (_u: string, l: any) => ({ land: landOf(buf(files['height.bin']), l.w, l.h, l.cell, l.base, l.whole) }); await c.rest(); expect(c.exact).toBe(true); c.due.shift()(); expect(ran).toHaveBeenCalledOnce();
    expect(at(42, 82)).toBeCloseTo(a[82 * w + 42] / 16 + 5, 3); expect(at(42, 82)).not.toBe(off); const now = vi.fn(); c.whenExact(now); expect(now).toHaveBeenCalledOnce(); vi.unstubAllGlobals();
  });
  it('takes the whole file from a server that has no coarse one', async () => { const { c, asked } = await load(['height.bin']); expect(asked).toEqual(expect.arrayContaining(['height_4.bin', 'height.bin'])); expect(c.exact).toBe(true); expect(c.height(-100 + 42 * 31.25, 200 - 82 * 31.25)).toBeCloseTo(a[82 * w + 42] / 16 + 5, 3); vi.unstubAllGlobals(); });
  it('asks again for the exact heights when they do not come', async () => {
    const { c } = await load(['height.bin', 'height_4.bin']); vi.useFakeTimers(); let n = 0; c.decode = async (_u: string, l: any) => { if (++n < 3) throw new Error('503'); return { land: landOf(buf(files['height.bin']), l.w, l.h, l.cell, l.base, l.whole) }; };
    await c.rest(); expect([c.exact, c.resting]).toEqual([false, false]); await vi.advanceTimersByTimeAsync(5000); expect(n).toBe(2); await vi.advanceTimersByTimeAsync(10000); expect([n, c.exact]).toEqual([3, true]); vi.useRealTimers(); vi.unstubAllGlobals();
  });
  it('works the wind out again on the exact heights, though no reading has changed', () => { const w = Object.assign(Object.create(WindLayer.prototype), { lines: new Map(), list: [], key: '', at: '' }) as any, l = [{ id: 'a', name: 'A', x: 0, z: 0, y: 1, mps: 3, deg: 90 }]; w.set(l); w.lines.set('0,0', {}); w.set([{ ...l[0], y: 2 }]); expect(w.lines.size).toBe(1); w.again(); w.set([{ ...l[0], y: 2 }]); expect(w.lines.size).toBe(0); expect(w.list[0].y).toBe(2); });
});
