// The sums behind the speed runs and the site check: that only like is compared with like, that a limit flags what it should and does
// not cry wolf, and that each city's views and kept results have the form the tools read.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { SETTINGS, guessTier } from '../web/src/engine/device.ts';
// @ts-expect-error a plain script, without types
import { LIMITS, SAME, before, compare, kindOf, site, software, spread, unlike } from '../tools/dev/perf-judge.mjs';

const VIEW = { name: 'Bridge', pose: [0, 0, 900, 20, 30], light: 13, files: 200, fileKB: 15000, codeKB: 9000, calls: 360, triangles: 4e6, shapes: 230, textures: 25, tileMB: 38, heapMB: 130, faults: 0, loadMs: 5000, frameMs: 8 };
const run = (view: object = {}, over: object = {}) => ({ v: 1, city: 'town', map: 'm1', page: 'built', tier: 'high', size: '1280x720', kind: 'no graphics card', browser: '1', at: '2026-12-29T10:00:00Z', views: [{ ...VIEW, ...view }], ...over });
const keys = (l: any[]) => l.map((r) => r.key);

describe('comparing two runs', () => {
  it('finds nothing between two runs that are the same', () => expect(compare(run(), run())).toEqual({ like: true, why: [], worse: [], better: [], left: [], views: 1 }));
  it.each(Object.keys(SAME))('does not compare when %s is another', (k) => { const c = compare(run(), run({ calls: 9999 }, { [k]: 'other' })); expect(c.like).toBe(false); expect(c.why).toHaveLength(1); expect(c.worse).toEqual([]); });
  it('does not compare results of another form', () => expect(unlike(run(), run({}, { v: 2 }))).toHaveLength(1));
  it('flags a rise beyond the limit, in every number that is judged on any machine', () => {
    for (const [k, l] of Object.entries<any>(LIMITS)) { const x = (VIEW as any)[k], up = x + Math.max(l.least, l.share * x) * 1.1 + 1; expect(keys(compare(run(), run({ [k]: up })).worse), k).toEqual(l.card ? [] : [k]); }
  });
  it('lets a small move pass, by share and by size, and tells a gain from a loss', () => {
    expect(compare(run(), run({ calls: 375, triangles: 4.15e6, heapMB: 142 })).worse).toEqual([]);
    expect(compare(run({ textures: 4 }), run({ textures: 6 })).worse).toEqual([]);   // half as many again, and only two
    const c = compare(run(), run({ calls: 200 })); expect(c.worse).toEqual([]); expect(c.better).toMatchObject([{ view: 'Bridge', key: 'calls', was: 360, now: 200 }]);
  });
  it('counts one new error as worse', () => expect(keys(compare(run(), run({ faults: 1 })).worse)).toEqual(['faults']));
  it('judges time only with a graphics card, and only on the same machine', () => {
    const slow = { frameMs: 16, loadMs: 20000 }, card = { kind: 'RTX, i7 x8' }; expect(compare(run(), run(slow)).worse).toEqual([]); expect(keys(compare(run({}, card), run(slow, card)).worse)).toEqual(['loadMs', 'frameMs']);
    expect(compare(run({}, card), run(slow, { kind: 'RTX, i5 x4' })).like).toBe(false);
  });
  it('judges the memory of the page only in the same browser', () => { expect(keys(compare(run(), run({ heapMB: 300 })).worse)).toEqual(['heapMB']); expect(compare(run(), run({ heapMB: 300 }, { browser: '2' })).worse).toEqual([]); });
  it('says what it left out: a view that is missing, new or changed, and a number that was not measured', () => {
    const two = run(); two.views.push({ ...VIEW, name: 'Hill' }); expect(compare(two, run()).left).toEqual(['Hill: not measured this time']); expect(compare(run(), two).left).toEqual(['Hill: new, nothing to compare with']);
    const moved = compare(run(), run({ pose: [0, 0, 100, 20, 30], calls: 999 })); expect(moved).toMatchObject({ views: 0, worse: [] }); expect(moved.left).toHaveLength(1);
    expect(compare(run(), run({ calls: undefined })).left).toEqual(['Bridge: draw calls not measured this time']);
  });
  it('compares with the newest kept run of the same kind, and knows the first', () => {
    const at = (d: number, over = {}) => run({}, { at: `2026-12-0${d}T10:00:00Z`, ...over }), now = at(5), kept = [at(3), at(1), at(4, { map: 'm2' }), at(2), at(6)];
    expect(before(kept, now)).toMatchObject({ last: { at: kept[0].at }, first: { at: kept[1].at } }); expect(before([at(1)], now).first).toBeNull(); expect(before([at(4, { map: 'm2' })], now)).toEqual({ last: null, first: null });
  });
  it('says how far runs of one state lie apart', () => { const s = spread([run(), run({ calls: 366 }), run({ calls: 354 })]); expect(s.calls).toMatchObject({ gap: 12, view: 'Bridge' }); expect(s.calls.share).toBeCloseTo(12 / 354); expect(s.files.gap).toBe(0); });
});

describe('the kind of machine', () => {
  it('knows drawing without a card by the same names as the page', () => { vi.stubGlobal('navigator', {}); /* Node 20 has none */ for (const g of ['ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)', 'llvmpipe (LLVM 15)', 'Microsoft Basic Render Driver']) { expect(software(g)).toBe(true); expect(guessTier(g)).toBe('software'); } expect(software('ANGLE (NVIDIA, GeForce RTX 3060)')).toBe(false); vi.unstubAllGlobals(); });
  it('names the card and the processor, or that there is no card', () => { const m = { gpu: 'RTX 3060', cpu: 'i7', cores: 8 }; expect(kindOf(m)).toBe('RTX 3060, i7 x8'); expect(kindOf({ ...m, gpu: 'SwiftShader' })).toBe('no graphics card'); });
});

describe('a site and its feeds', () => {
  const NOW = 1e12, health = { ok: true, sources: { ok: 4, total: 5 }, uptimeS: 86400 }, feed = (id: string, h: object = {}) => ({ id, name: id, health: { state: 'ok', intervalMs: 60e3, lastSuccess: NOW - 30e3, failures: 0, ...h } });
  const all = (h: object = {}) => [feed('a', h), feed('b'), feed('c'), feed('d'), { id: 'map', name: 'map', health: null }], state = (l: any, h: any = health) => site(h, l, NOW).state;
  it('is well when its feeds answer, also with one that waits for its key', () => { expect(site(health, [...all(), feed('k', { state: 'dormant', lastSuccess: undefined })], NOW)).toEqual({ state: 'well', ill: [], look: [], notes: ['1 feed waits for a key'] }); });
  it('asks for a look when one feed fails or has been silent for long, and names it', () => {
    const r = site(health, all({ state: 'error', error: '503', lastSuccess: NOW - 7200e3 }), NOW); expect(r.state).toBe('look'); expect(r.look).toEqual(['a: failing, last answer 2 h ago (503)']);
    expect(state(all({ lastSuccess: NOW - 3 * 3600e3 }))).toBe('look'); expect(state(all({ state: 'starting', lastSuccess: undefined }))).toBe('look');
  });
  it('does not cry wolf: a missed turn, a slow feed, a server that has just started', () => {
    expect(state(all({ state: 'stale', lastSuccess: NOW - 600e3 }))).toBe('well'); expect(state(all({ intervalMs: 6 * 3600e3, lastSuccess: NOW - 8 * 3600e3 }))).toBe('well'); expect(state(all({ state: 'starting', lastSuccess: undefined }), { ...health, uptimeS: 60 })).toBe('well');
    const woken = all({ state: 'starting', lastSuccess: undefined }), asleep = { ok: false, sources: { ok: 0, total: 5 } }; expect(state(woken, { ...asleep, uptimeS: 4 })).toBe('look'); expect(state(woken, { ...asleep, uptimeS: 300 })).toBe('ill');   // a site that the question itself woke is not ill yet
    expect(site({ ...asleep, uptimeS: 4 }, woken, NOW, true).state).toBe('ill'); expect(site({ ...health, uptimeS: 4 }, all({}), NOW, true).state).toBe('well');   // but one that keeps starting again is
  });
  it('is ill when nothing works, when many feeds are silent at once, or when the answer is not one', () => {
    expect(state(all(), { ...health, ok: false })).toBe('ill'); expect(state([feed('a', { state: 'error' }), feed('b', { state: 'error' }), feed('c'), feed('d')])).toBe('ill'); expect(state(null)).toBe('ill'); expect(state([], {})).toBe('ill'); expect(state([], null)).toBe('ill');
    expect(site({ ...health, ok: false, sources: { ok: 0, total: 0 } }, [], NOW).ill).toEqual(['no feed is switched on']);
  });
});

describe('the views and the kept results', () => {
  const cities = readdirSync('cities').filter((c) => existsSync(join('cities', c, 'city.json')));
  it.each(cities.filter((c) => existsSync(join('cities', c, 'perf.json'))))('%s names ten views, each once', (c) => {
    const f = JSON.parse(readFileSync(join('cities', c, 'perf.json'), 'utf8')); expect(Date.parse(f.at)).toBeGreaterThan(0); expect(new Set(f.views.map((v: any) => v.name)).size).toBe(10); expect(f.views).toHaveLength(10);
    for (const v of f.views) { expect(v.pose, v.name).toHaveLength(5); expect(v.pose.every(Number.isFinite), v.name).toBe(true); expect(v.light, v.name).toBeGreaterThanOrEqual(0); expect([undefined, 'spring', 'summer', 'autumn', 'snow', 'rain', 'fog'], v.name).toContain(v.season); }
  });
  it('keeps only whole runs, that say what they were made on', () => {
    const dir = 'tools/perf/kept'; for (const c of existsSync(dir) ? readdirSync(dir) : []) for (const f of readdirSync(join(dir, c))) {
      const r = JSON.parse(readFileSync(join(dir, c, f), 'utf8')); expect(r.city, f).toBe(c); expect(r.views, f).toHaveLength(10); expect(r.kind, f).toBe(kindOf(r.machine)); expect(Object.keys(SETTINGS), f).toContain(r.tier); for (const k of ['at', 'commit', 'map', 'page', 'size', 'browser']) expect(r[k], `${f} ${k}`).toBeTruthy();
      for (const v of r.views) for (const k of Object.keys(LIMITS)) expect(Number.isFinite(v[k]), `${f} ${v.name} ${k}`).toBe(true);
    }
  });
});
