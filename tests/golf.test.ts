import { describe, expect, it } from 'vitest';
import { about, along, apart, byDay, Golf, inSeason, pair, point, round, within, type Course, type Facts } from '../web/src/live/golf.ts';
import { toLat, toLon } from '../shared/geo.ts';

const course = (n: string, x: number, north: number): Course => ({ n, c: [x, north], a: 40, o: [], greens: [], tees: [], holes: [], lanes: [], k: {} });
const facts = (n: string, x: number, north: number): Facts => ({ n, at: [toLat(-north), toLon(x)] });
// two holes, 330 m and 100 m, with 50 m between them
const ways = [[0, 0, 0, 330], [50, 330, 50, 230]];

describe('golf', () => {
  it('puts what is known beside what is mapped, nearest first and each once', () => {
    const p = pair([course('East', 500, 0), course('', 0, 0), course('Unknown', 9000, 0), course('', 20000, 0)], [facts('A', 10, 0), facts('B', 480, 0), facts('C', -5000, 0)]);
    expect(p.map((q) => [q.f?.n ?? null, q.c ? q.c.c[0] : null])).toEqual([['A', 0], ['B', 500], ['C', null], [null, 9000]]);   // one with neither a name nor facts is left out
  });
  it('knows its season, over the new year too', () => {
    expect(['03-14', '03-15', '10-31', '11-01'].map((d) => inSeason(['03-15', '10-31'], d))).toEqual([false, true, true, false]);
    expect(['09-01', '01-01', '06-01'].map((d) => inSeason(['09-01', '04-30'], d))).toEqual([true, true, false]);
    expect([about('03-15'), about('10-31'), about('04-01'), about('09-22')]).toEqual(['mid-March', 'the end of October', 'early April', 'late September']);
  });
  it('walks every hole and comes back to where it began', () => {
    const r = round(ways); expect(r.length).toBeCloseTo(330 + 50 + 100 + Math.hypot(50, 230)); expect(r.holes).toEqual([[0, 330], [380, 480]]);
    let last = -1; for (let t = 0; t < r.time; t += 5) { const { s } = along(r, t); expect(s).toBeGreaterThanOrEqual(last); last = s; } expect(along(r, r.time + 10).s).toBe(along(r, 10).s);
    expect(along(r, 20)).toEqual({ s: 0, moving: false }); expect(point(r, 165)).toMatchObject({ x: 0, z: -165, dx: 0, dz: -1 }); expect(point(r, r.length)).toMatchObject({ x: 0 });
  });
  it('hits a ball from each lie to the next, while standing at it', () => {
    const r = round(ways); expect(r.shots.map((q) => [q[2], q[3]])).toEqual([[0, 165], [165, 330], [380, 480]]);
    for (const [a, b, from] of r.shots) { expect(b).toBeGreaterThan(a); expect(along(r, a)).toEqual({ s: from, moving: false }); expect(along(r, b).s).toBe(from); }
  });
  it('gathers its golfers at tees and greens', () => { const r = round(ways); expect([0, 330, 355, 380, 480].map((s) => apart(r, s))).toEqual([0, 0, 0, 0, 0]); expect(apart(r, 165)).toBe(1); });
  it('says nothing about a course without holes', () => { const r = round([]); expect(r.x).toEqual([]); expect(r.time).toBe(0); });
  it('tells which course is clicked, in either of two pieces', () => { const o = [[0, 0, 10, 0, 10, 10, 0, 10], [20, 0, 30, 0, 30, 10]]; expect([within(o, 5, 5), within(o, 28, 4), within(o, 15, 5), within(o, 21, 9)]).toEqual([true, true, false, false]); });
});

describe('summer by daylight', () => {
  const page = (light: number | null, down: boolean) => { const c = { preview: null as string | null, lightOffset: light, onChange: [] as (() => void)[], setLight(h: number | null) { this.lightOffset = h; this.fire(); }, fire() { this.onChange.forEach((f) => f()); } }; return { c, go: byDay(c, () => down) }; };
  const now = (c: { preview: string | null; lightOffset: number | null }) => [c.preview, c.lightOffset];
  it('lights the course when the sun is down, and gives the night back', () => { const { c, go } = page(null, true); go('summer'); expect(now(c)).toEqual(['summer', 14]); go(null); expect(now(c)).toEqual([null, null]); });
  it('leaves the light alone by day', () => { const { c, go } = page(null, false); go('summer'); expect(now(c)).toEqual(['summer', null]); go(null); expect(now(c)).toEqual([null, null]); });
  it('gives back a light chosen before', () => { const { c, go } = page(22, true); go('summer'); expect(c.lightOffset).toBe(14); go(null); expect(c.lightOffset).toBe(22); const d = page(10, false); d.go('summer'); d.go(null); expect(d.c.lightOffset).toBe(10); });
  it('keeps a light chosen while looking', () => { const { c, go } = page(null, true); go('summer'); c.setLight(19); go(null); expect(now(c)).toEqual([null, 19]); });
  it('leaves no afternoon behind when the season is left elsewhere: the bar, or Actual in the drawer', () => {
    const bar = page(22, true); bar.go('summer'); bar.c.preview = null; bar.c.setLight(null); bar.c.fire(); expect(now(bar.c)).toEqual([null, null]);
    const drawer = page(null, true); drawer.go('summer'); drawer.c.preview = null; drawer.c.fire(); expect(now(drawer.c)).toEqual([null, null]);
  });
  it('stays light from summer to autumn', () => { const { c, go } = page(null, true); go('summer'); c.preview = 'autumn'; c.fire(); expect(now(c)).toEqual(['autumn', 14]); c.preview = null; c.fire(); expect(now(c)).toEqual([null, null]); });
});

describe('what the card of a course says', () => {
  const golf = (now: string, preview: string | null = null) => new Golf({ scene: { add() {} } } as never, { now: () => Date.parse(now + 'T20:00:00Z'), hour: () => 13, preview: () => preview, setPreview: () => {}, on: () => true, changed: () => {} });
  const mapped: Course = { ...course('Home', 0, 0), greens: [[0, 0]] as never, holes: ways }, link = (f: Partial<Facts> | null, c: Course | null = mapped) => ({ n: 'Home', kind: 'Golf course', x: 0, z: 0, f: f && { ...facts('Home', 0, 0), ...f }, c, r: c ? round(ways) : null, reach: 0 });
  it('is open in its season, and what is only drawn is in the small print', () => {
    const c = golf('2026-07-01').card(link({ t: 'By the lake.', u: 'https://home.example/', holes: 18, season: ['03-15', '10-31'], s: ['https://www.facts.example/a'] }));
    expect(c).toMatchObject({ text: 'By the lake.', open: 'Usually open mid-March to the end of October, as the weather allows.', site: 'https://home.example/' }); expect(c.drawn).toMatch(/simulated.*guess/); expect(c.from!.map(([n]) => n)).toEqual(['OpenStreetMap', 'facts.example']); expect(c.acts!.map(([n]) => n)).toEqual(['Fly the course']);
  });
  it('offers the summer when it is shut, and the way back', () => {
    const c = golf('2026-12-24').card(link({})); expect(c.acts!.map(([n]) => n)).toEqual(['Fly the course', 'See it in summer']); expect(c.drawn).toMatch(/no golfers are drawn/); expect(golf('2026-12-24', 'summer').card(link({})).acts!.map(([n]) => n)).toEqual(['Fly the course', 'Back to today']);
  });
  it('does not claim hours nobody has told it', () => { expect(golf('2026-07-01').card(link({ k: 'Driving range' }, null)).open).toBeNull(); expect(golf('2026-07-01').card(link({ closed: true, t: 'It burned.' })).open).toBeUndefined(); expect(golf('2026-07-01').card(link({ k: 'Driving range' }, null)).from).toEqual([]); });
});
