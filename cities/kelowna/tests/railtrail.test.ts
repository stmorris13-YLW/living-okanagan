// The rail trail's tour: its line is whole and as long as the trail, and its stops stand on it, in order.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { toX, toZ } from '../../../shared/geo.ts';
import { cityFiles, type City } from '../../../shared/city.ts';
import * as THREE from 'three';
import { addLayer, layer, stageLayers } from '../../../web/src/live/layers.ts';
import { long as length, pathsOf, type Trail } from '../../../web/src/live/trails.ts';
import { FARTHEST } from '../../../web/src/ui/link.ts';
import { pieces, Tours, type Tour, type TourPath } from '../../../web/src/live/tours.ts';

const read = (f: string) => JSON.parse(readFileSync(new URL('../static/city/tours/' + f, import.meta.url), 'utf8'));
const tour = (read('tours.json').tours as Tour[]).find((t) => t.id === 'okanagan-rail-trail')!, path = read(tour.path + '.json') as TourPath;
const city = cityFiles('kelowna') as City;
const [north, south] = path.open as [number[], number[]], gap = path.gap![0]!;
const pts = (l: number[]) => Array.from({ length: l.length / 2 }, (_, i) => [l[2 * i]!, l[2 * i + 1]!] as const);
const long = (l: number[]) => pts(l).reduce((s, [x, z], i, a) => (i ? s + Math.hypot(x - a[i - 1]![0], z - a[i - 1]![1]) : 0), 0);
/** how far along a line its nearest point to x, z is, and how far off that lies */
function along(l: number[], x: number, z: number) {
  let s = 0, best = { at: 0, off: Infinity };
  for (const [i, [bx, bz]] of pts(l).entries()) { if (!i) continue; const [ax, az] = pts(l)[i - 1]!, d = Math.hypot(bx - ax, bz - az), f = d ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / d ** 2)) : 0, off = Math.hypot(ax + (bx - ax) * f - x, az + (bz - az) * f - z); if (off < best.off) best = { at: s + d * f, off }; s += d; }
  return best;
}

describe('the Okanagan Rail Trail', () => {
  const whole = [...north, ...gap, ...south];
  it('runs from Coldstream to downtown Kelowna in one piece, 2.6 km of it not open', () => {
    expect([path.open.length, path.gap!.length]).toEqual([2, 1]); expect(gap.slice(0, 2)).toEqual(north.slice(-2)); expect(south.slice(0, 2)).toEqual(gap.slice(-2));
    expect(long(gap) / 1000).toBeCloseTo(2.6, 1); expect(long(whole) / 1000).toBeGreaterThan(49); expect(long(whole) / 1000).toBeLessThan(52);
  });
  it('passes the City\'s kilometre markers at the kilometres they give', () => {
    for (const [km, lon, lat] of [[38, -119.38457, 49.94635], [44, -119.41303, 49.8977], [50, -119.48569, 49.89684]] as const) { const p = along(whole, toX(lon), toZ(lat)); expect(p.off, `${km}`).toBeLessThan(12); expect(Math.abs(p.at / 1000 - km), `${km}`).toBeLessThan(0.25); }
  });
  it('has its stops on the line, in order, and only the one that tells of the gap stands in it', () => {
    const at = tour.stops.map((s) => along(whole, toX(s.at![1]), toZ(s.at![0]))); for (const [i, p] of at.entries()) expect(p.off, tour.stops[i]!.n).toBeLessThan(15);
    expect(at.map((p) => p.at)).toEqual(at.map((p) => p.at).sort((a, b) => a - b)); const from = long(north), to = from + long(gap);
    expect(tour.stops.filter((_, i) => at[i]!.at > from && at[i]!.at < to).map((s) => s.n)).toEqual(['The missing piece']);
  });
  it('is drawn on the map with the same piece not open, and nothing of it left out or drawn twice', () => {
    const t = (JSON.parse(readFileSync(new URL('../static/city/outdoors.json', import.meta.url), 'utf8')).trails as Trail[]).find((q) => q.n === 'Okanagan Rail Trail')!, [shut, ...more] = pathsOf(t, t.x), open = pathsOf(t);
    expect(more).toEqual([]); expect(length(shut!) / 1000).toBeCloseTo(2.6, 1); for (const [x, n] of shut!) expect(along(gap, x, -n).off).toBeLessThan(8);
    for (const p of open) for (const [x, n] of p) { const q = along(gap, x, -n); expect(q.off > 8 || q.at < 25 || q.at > long(gap) - 25, `${x}, ${n}`).toBe(true); }
    expect(Math.abs(open.reduce((s, p) => s + length(p), length(shut!)) - t.m)).toBeLessThan(250);
  });
  it('has its cards on the line: one for the whole, one in the piece that is not open, and the City\'s markers at their kilometres', () => {
    const card = (n: string) => { const l = city.landmarks!.filter((m) => m.name === n); expect(l, n).toHaveLength(1); return along(whole, l[0]!.at[0], -l[0]!.at[1]); }, from = long(north);
    expect(card('Okanagan Rail Trail').off).toBeLessThan(15); expect(card('Okanagan Rail Trail, kilometre 0').at).toBeLessThan(50);
    const gone = card('Okanagan Rail Trail, the missing piece'); expect(gone.off).toBeLessThan(15); expect(gone.at).toBeGreaterThan(from); expect(gone.at).toBeLessThan(from + long(gap));
    for (let k = 38; k <= 50; k++) { const p = card(`Kilometre ${k}`); expect(p.off, `${k}`).toBeLessThan(12); expect(Math.abs(p.at / 1000 - k), `${k}`).toBeLessThan(0.25); }
    expect(city.places!.filter(([n]) => n === 'Okanagan Rail Trail')).toHaveLength(1);
  });
});

describe('a line laid on the ground', () => {
  it('is cut in even pieces that meet, and loses every second one where it is dashed', () => {
    const all = pieces([0, 0, 90, 0, 90, 60], 30); expect(all).toEqual([[0, 0, 30, 0], [30, 0, 60, 0], [60, 0, 90, 0], [90, 0, 90, 30], [90, 30, 90, 60]]);
    expect(pieces([0, 0, 90, 0, 90, 60], 30, true)).toEqual([all[0], all[2], all[4]]); expect(pieces([5, 5], 30)).toEqual([]);
  });
});

describe('a tour that follows a path', () => {
  it('and any other looks from no farther than a link can carry', () => expect((read('tours.json').tours as Tour[]).flatMap((t) => t.stops.flatMap((s) => [s.v, s.phone])).filter((v) => v && v.dist > FARTHEST)).toEqual([]));
  it('puts the trails of the map away while it runs, and brings back only what it put away', () => {
    addLayer({ id: 'trails', name: 'Trails', group: 'Nature', on: true, icon: 'walk', color: '#000', far: 99, drawn: true });
    const t = new Tours(new THREE.Scene(), () => 0), stop = { n: 'A', x: 0, z: 0, t: '' }; t.tours = [{ id: 'way', title: '', about: '', credit: '', path: 'none', stops: [stop] }, { id: 'plain', title: '', about: '', credit: '', stops: [stop] }];
    const go = (id: string | null) => { t.start(id); stageLayers(new Map(t.away().map((l) => [l, false]))); };   // as the page does it
    go('plain'); expect(layer('trails').on).toBe(true); go('way'); expect(layer('trails').on).toBe(false); go('plain'); expect(layer('trails').on).toBe(true);
    go('way'); go(null); expect(layer('trails').on).toBe(true); layer('trails').on = false; go('way'); go(null); expect(layer('trails').on).toBe(false);
  });
});
