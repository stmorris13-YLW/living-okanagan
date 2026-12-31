import { describe, expect, it } from 'vitest';
import { CameraRig, cutAt, CLOSE_UP, FAR_OFF, nearing } from '../web/src/engine/camera.ts';
import { thin } from '../web/src/engine/tiles.ts';
import { about, gearRow, shadeWords, stops, toRing, turned, type Kind, type Playground } from '../web/src/live/play.ts';
import { DRAWN, fence, folk, highest, piece, Shape } from '../web/src/live/playgear.ts';
import { Clock } from '../web/src/ui/clock.ts';
import { fit, step } from '../web/src/ui/scout.ts';

const span = (s: Shape, a: number) => { let lo = Infinity, hi = -Infinity; for (let i = a; i < s.p.length; i += 3) { lo = Math.min(lo, s.p[i]); hi = Math.max(hi, s.p[i]); } return [lo, hi]; };
const K: Kind = { n: 'Saucer swing', s: 'Saucer swings', also: 'swing', say: 'A dish on ropes.', size: [4, 3] }, square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];

describe('the pieces of a playground', () => {
  it('draws every kind as whole triangles, on the ground and no taller than a tall tower', () => {
    expect(DRAWN.length).toBeGreaterThan(20);
    for (const k of DRAWN) { const s = piece({ k }), [low, top] = span(s, 1); expect(s.triangles, k).toBeGreaterThan(5); expect(s.p.length % 9, k).toBe(0); expect(s.n.length, k).toBe(s.p.length); expect(s.c.length / 4, k).toBe(s.p.length / 3); expect(s.p.every(Number.isFinite) && s.n.every(Number.isFinite), k).toBe(true); expect(low, k).toBeGreaterThan(-1.5); expect(top, k).toBeLessThan(12); }
  });
  it('draws nothing for a kind it does not know', () => { expect(piece({ k: 'no such thing' }).triangles).toBe(0); });
  it('has two people of the heights it says', () => { expect(span(folk(), 1)[1]).toBeGreaterThan(1.6); expect(span(folk(), 1)[1]).toBeLessThan(1.8); });
  it('puts a fence outside the outline', () => { const f = fence([[-5, -5], [5, -5], [5, 5], [-5, 5]]); expect(span(f, 0)[0]).toBeLessThan(-5.5); expect(span(f, 0)[1]).toBeGreaterThan(5.5); });
  it('sets a shape down turned, x towards z', () => { const s = new Shape().put(new Shape().box(3, 0, 0, 0.1, 1, 0.1, [1, 1, 1, 0]), 10, 0, 0, Math.PI / 2); expect(span(s, 0)[0]).toBeGreaterThan(9.9); expect(span(s, 2)[1]).toBeCloseTo(3.05, 1); });
  it('lays a length along its bearing', () => { const along = (b: number) => { const t = turned(b); return [Math.cos(t), -Math.sin(t)]; }; expect(along(90)[0]).toBeCloseTo(1); expect(Math.abs(along(0)[1])).toBeCloseTo(1); const [e, n] = along(45); expect(e * n).toBeCloseTo(0.5); });
});

describe('what the card of a playground says', () => {
  it('names one piece, and counts several', () => {
    expect(gearRow({ k: 'saucer' }, K)).toEqual(['Saucer swing', 'Yes']); expect(gearRow({ k: 'saucer', t: 'low' }, K)).toEqual(['Saucer swing', 'Low']);
    expect(gearRow({ k: 'saucer', n: 2, t: 'low' }, K)).toEqual(['Saucer swings', '2: low']); expect(gearRow({ k: 'saucer', count: 'several' }, K)).toEqual(['Saucer swings', 'Several']);
  });
  it('tells the shade with the figures and the year it rests on', () => {
    expect(shadeWords(undefined, [10, 13, 16], 2018)).toBeNull(); expect(shadeWords([2, 1, 4], [10, 13, 16], 2018)).toBe('Next to none in July: 2% at 10 am, 1% at 1 pm, 4% at 4 pm. Reckoned from the trees and buildings of 2018');
    expect(shadeWords([70, 60, 90], [10, 12, 16], 2018)).toMatch(/^Mostly shaded.*60% at noon/); expect(shadeWords([5, 5, 5], [10, 13, 16], 2018, true)).toMatch(/of 2018, before the park was last worked on$/); expect(shadeWords([5, 10, 80], [10, 13, 16], 2018)).toMatch(/^At some hours/);
  });
  it('rounds a distance to what can be meant by it', () => { expect(about(2)).toMatch(/^about /); expect(about(347)).not.toMatch(/347/); });
  it('knows inside from outside', () => { expect(toRing(square, 5, 5)).toBeCloseTo(-5); expect(toRing(square, 13, 5)).toBeCloseTo(3); });
  it('stops at each piece, not at benches, with its top above the ground', () => {
    const p = { gear: [{ k: 'saucer', n: 2, at: [[1, 2, 0], [5, 6, 90]] }, { k: 'bench', at: [[3, 3, 0]] }, { k: 'saucer' }] } as unknown as Playground, s = stops(p, { saucer: K, bench: { ...K, n: 'Bench' } }, highest);
    expect(s.map((q) => [q.x, q.z])).toEqual([[1, -2], [5, -6]]); expect(s[0].top).toBeGreaterThan(1.5); expect(s[0].i).toBe(0);
  });
});

describe('looking round it', () => {
  it('goes from piece to piece and by way of the whole', () => { expect(step(-1, 1, 3)).toBe(0); expect(step(2, 1, 3)).toBe(-1); expect(step(-1, -1, 3)).toBe(2); expect(step(0, -1, 3)).toBe(-1); });
  it('stands further off in a narrow window', () => { expect(fit(10, 90, 2)).toBeCloseTo(5); expect(fit(10, 90, 0.5)).toBeCloseTo(10); });
  it('begins the picture before the ground that is nearest, however low it looks', () => {
    for (const t of [CLOSE_UP.tilt, 17, 30, 60, 89]) { const c = cutAt(30, t, CLOSE_UP.fov), a = (t * Math.PI) / 180, half = (CLOSE_UP.fov * Math.PI) / 360, ground = (30 * Math.sin(a) * Math.cos(half)) / Math.sin(a + half); expect(c).toBeGreaterThan(0); expect(c).toBeLessThan(ground); expect(c).toBeLessThan(15); }
    expect(CLOSE_UP.dist).toBeLessThan(FAR_OFF.dist); expect(FAR_OFF).toMatchObject({ dist: 220, tilt: 12, clear: 40, fov: 20, lift: 0 });
  });
  it('goes over to the close view on the way in, and not while it is still far off', () => { expect(nearing(6000)).toBe(0); expect(nearing(900)).toBe(0); expect(nearing(500)).toBeGreaterThan(0.2); expect(nearing(500)).toBeLessThan(0.8); expect(nearing(260)).toBe(1); expect(nearing(20)).toBe(1); });
  it('leaves nobody nearer than the map lets them be, also on a flight begun meanwhile', () => {
    const el = { addEventListener() {}, clientWidth: 100, clientHeight: 100 } as unknown as HTMLElement, had = globalThis.addEventListener; globalThis.addEventListener = (() => {}) as typeof globalThis.addEventListener;
    try { const r = new CameraRig(el, () => null, () => 0); r.reach = CLOSE_UP; r.snap({ x: 0, z: 0, dist: 30, tilt: 8 }); r.flyTo({ x: 100 }, 1, true); r.far(); expect(r.goal).toMatchObject({ dist: FAR_OFF.dist, tilt: FAR_OFF.tilt }); r.update(0.5); r.update(0.6); r.update(0.1); expect(r.goal.x).toBe(100); expect(r.pose.dist).toBeCloseTo(FAR_OFF.dist); expect(r.pose.tilt).toBeCloseTo(FAR_OFF.tilt); } finally { globalThis.addEventListener = had; }
  });
  it('has the light of a July day, and that of today again', () => {
    const c = Object.assign(Object.create(Clock.prototype), { isLive: true, live: { now: () => Date.UTC(2026, 11, 29, 20) }, lightOffset: 13, day: [7, 15] }) as Clock;
    const m = () => new Date(c.lightTime()).getUTCMonth(); expect(m()).toBe(6); c.day = null; expect(m()).toBe(11); c.lightOffset = null; expect(c.lightTime()).toBe(Date.UTC(2026, 11, 29, 20));
  });
});

describe('models that make room', () => {
  // two triangles: one about 10 m east of the middle of the tile, one 100 m east
  const p = () => new Int16Array([[9, 0], [11, 0], [10, 1], [99, 0], [101, 0], [100, 1]].flatMap(([x, z]) => [x * 16, 0, z * 16, 0])), i = () => new Uint16Array([0, 1, 2, 3, 4, 5]);
  it('takes out what stands wholly in the circle, and nothing beside it', () => { const q = i(); thin(p(), q, undefined, 1000, 1000, [[1010, 1000, 5]]); expect([...q]).toEqual([0, 0, 0, 3, 4, 5]); });
  it('leaves what only reaches into it', () => { const q = i(); thin(p(), q, undefined, 1000, 1000, [[1008, 1000, 2]]); expect([...q]).toEqual([0, 1, 2, 3, 4, 5]); });
  it('leaves other tiles alone', () => { const q = i(); thin(p(), q, undefined, 9000, 9000, [[1010, 1000, 5]]); expect([...q]).toEqual([0, 1, 2, 3, 4, 5]); });
});
