import * as THREE from 'three';
import { U } from '../engine/env.ts';
import type { Engine } from '../engine/engine.ts';
import { CITY } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { MAP, sites, type PlaceCard } from '../ui/place.ts';
import { boxes, CLOTH, DARK, GLASS, instanced, OWN, SKIN, WHITE, type Instances } from './props.ts';

/**
 * Golf courses. The turf is painted on the ground by the bake; this adds what stands on it: a flag on every mapped green, markers
 * on every mapped tee, and in the season, by day, golfers and carts going round. Who is playing is published nowhere, so they
 * are simulated, and which tee plays to which green is worked out from the map (tools/bake/golf.py). What is known about each
 * course (holes, par, who designed it, its season) is the city's own file, cities/<id>/static/courses.json.
 */
/** what the traced fairways were traced from */
const SPACE: [string, string] = ['Copernicus programme', 'https://sentinels.copernicus.eu/web/sentinel/missions/sentinel-2'];
export interface Course { n: string; /** a point on it: x, north */ c: [number, number]; /** hectares */ a: number; /** rings round it: x, north, x, north … */ o: number[][]; greens: [number, number][]; /** x, north, bearing of the long side, length, width */ tees: [number, number, number, number, number][]; /** tee to green, in an order to walk them */ holes: number[][]; /** down the middle of fairways seen from space, where the map has none */ lanes: number[][]; k: Record<string, number> }
export interface Part { n: string; holes?: number; par?: number | string; yards?: number; by?: string; year?: number }
export interface Facts extends Part { /** latitude, longitude */ at: [number, number]; /** what it is, when not a golf course */ k?: string; t?: string; u?: string; /** where the facts were read */ s?: string[]; season?: [string, string]; /** shut for good, or nothing says it has opened again */ closed?: boolean; parts?: Part[] }
export interface FactsFile { /** first and last day of a usual season, MM-DD */ season?: [string, string]; /** first and last hour golfers are out */ hours?: [number, number]; s?: string[]; courses: Facts[] }
export interface Links { n: string; kind: string; x: number; z: number; f: Facts | null; c: Course | null; /** what a golfer walks: holes, or bare fairways */ r: Round | null; reach: number }

/** Put what is known beside what is mapped: each course takes the nearest entry within 900 m, and each entry one course. */
export function pair(courses: Course[], facts: Facts[]): { c: Course | null; f: Facts | null }[] {
  const D = courses.flatMap((c, i) => facts.map((f, j) => ({ i, j, d: Math.hypot(toX(f.at[1]) - c.c[0], -toZ(f.at[0]) - c.c[1]) }))).filter((q) => q.d < 900).sort((a, b) => a.d - b.d), to = new Map<number, number>(), used = new Set<number>();
  for (const { i, j } of D) if (!to.has(i) && !used.has(j)) { to.set(i, j); used.add(j); }
  return [...facts.map((f, j) => ({ f, c: courses[[...to].find(([, q]) => q === j)?.[0] ?? -1] ?? null })), ...courses.map((c, i) => ({ c, f: null, i })).filter((q) => !to.has(q.i) && q.c.n).map(({ c, f }) => ({ c, f }))];
}

/** Is a day (MM-DD) in a season? One that runs over the new year works too. */
export const inSeason = (s: [string, string], day: string) => (s[0] <= s[1] ? day >= s[0] && day <= s[1] : day >= s[0] || day <= s[1]);
export const dayIn = (ms: number, tz = CITY.tz) => { const f = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, month: '2-digit', day: '2-digit' }).formatToParts(ms).map((p) => [p.type, p.value])); return `${f.month}-${f.day}`; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "mid-March", "early April", "the end of October" */
export const about = (day: string) => { const [m, d] = day.split('-').map(Number); return (d <= 7 ? 'early ' : d >= 26 ? 'the end of ' : d >= 11 && d <= 19 ? 'mid-' : d < 11 ? 'early ' : 'late ') + MONTHS[m - 1]; };

/** One way round a course: along each hole and on to the next, with the time it takes, standing at each tee, lie and green. */
export interface Round { x: number[]; z: number[]; /** metres along at each point */ s: number[]; /** [from, to] metres along of each hole */ holes: [number, number][]; /** the walk: seconds, and metres along by then */ t: number[]; at: number[]; /** shots: [second hit, second landed, metres along from, to] */ shots: [number, number, number, number][]; length: number; time: number }
const PACE = 1.6, SHOT = 165;
export function round(ways: number[][]): Round {
  const r: Round = { x: [], z: [], s: [], holes: [], t: [0], at: [0], shots: [], length: 0, time: 0 };
  const go = (x: number, z: number) => { const i = r.x.length - 1, d = i < 0 ? 0 : Math.hypot(x - r.x[i], z - r.z[i]); if (i >= 0 && d < 0.05) return; r.length += d; r.x.push(x); r.z.push(z); r.s.push(r.length); };
  for (const w of ways) { go(w[0], -w[1]); const a = r.length; for (let i = 2; i + 1 < w.length; i += 2) go(w[i], -w[i + 1]); r.holes.push([a, r.length]); }
  if (!r.x.length) return r; go(r.x[0], r.z[0]);
  let last = 0; const walk = (s: number, stand: number) => { r.time += (s - last) / PACE; last = s; r.t.push(r.time); r.at.push(s); r.time += stand; r.t.push(r.time); r.at.push(s); };
  for (const [a, b] of r.holes) { const n = Math.max(1, Math.round((b - a) / SHOT)); for (let k = 0; k <= n; k++) { const s = a + ((b - a) * k) / n; walk(s, k === 0 ? 55 : k === n ? 70 : 24); if (k < n) r.shots.push([r.time - 9, r.time - 4, s, a + ((b - a) * (k + 1)) / n]); } }
  walk(r.length, 0); return r;
}
const find = (a: number[], v: number) => { let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] <= v) lo = m; else hi = m; } return lo; };
/** metres along a round after `t` seconds, and whether walking just then */
export function along(r: Round, t: number): { s: number; moving: boolean } { const v = ((t % r.time) + r.time) % r.time, i = find(r.t, v), d = r.t[i + 1] - r.t[i], m = r.at[i + 1] - r.at[i]; return { s: r.at[i] + (d > 0 ? (m * (v - r.t[i])) / d : 0), moving: m > 0 }; }
/** a point so many metres along, and the way it leads */
export function point(r: Round, s: number): { x: number; z: number; dx: number; dz: number } { const i = Math.min(find(r.s, s), r.x.length - 2), l = Math.max(1e-6, r.s[i + 1] - r.s[i]), f = Math.min(1, Math.max(0, (s - r.s[i]) / l)), dx = r.x[i + 1] - r.x[i], dz = r.z[i + 1] - r.z[i]; return { x: r.x[i] + dx * f, z: r.z[i] + dz * f, dx: dx / l, dz: dz / l }; }
/** how far four golfers have drifted apart: together at a tee, a green and between holes, 1 out on the fairway */
export function apart(r: Round, s: number): number { for (const [a, b] of r.holes) if (s >= a && s <= b) { const f = Math.min(1, Math.min(s - a, b - s) / 60); return f * f * (3 - 2 * f); } return 0; }
/** is a point inside rings given as x, north, x, north …? */
export function within(rings: number[][], x: number, n: number): boolean { let on = false; for (const q of rings) for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if (q[i + 1] > n !== q[j + 1] > n && x < ((q[j] - q[i]) * (n - q[i + 1])) / (q[j + 1] - q[i + 1]) + q[i]) on = !on; return on; }

// all face along x
const GOLFER = () => boxes([[0, 0.42, 0.1, 0.17, 0.84, 0.16, CLOTH], [0, 0.42, -0.1, 0.17, 0.84, 0.16, CLOTH], [0, 1.13, 0, 0.26, 0.6, 0.44, OWN], [0.02, 1.56, 0, 0.2, 0.24, 0.2, SKIN], [0.05, 1.7, 0, 0.3, 0.08, 0.24, WHITE], [0.2, 1.05, 0, 0.3, 0.12, 0.34, SKIN]]);
const CART = () => boxes([[0, 0.5, 0, 2.3, 0.42, 1.15, OWN], [-0.25, 0.95, 0, 0.5, 0.5, 1.05, WHITE], [-0.95, 0.95, 0, 0.45, 0.55, 0.8, DARK], [0.05, 1.86, 0, 1.75, 0.07, 1.2, WHITE], [0.75, 1.3, 0, 0.05, 1.1, 1.05, GLASS], [-0.75, 1.35, 0.52, 0.05, 1, 0.05, DARK], [-0.75, 1.35, -0.52, 0.05, 1, 0.05, DARK], [0.75, 0.24, 0.5, 0.48, 0.48, 0.18, DARK], [0.75, 0.24, -0.5, 0.48, 0.48, 0.18, DARK], [-0.75, 0.24, 0.5, 0.48, 0.48, 0.18, DARK], [-0.75, 0.24, -0.5, 0.48, 0.48, 0.18, DARK]]);
const FLAG = () => boxes([[0, 1.15, 0, 0.06, 2.3, 0.06, WHITE], [0.42, 2, 0, 0.78, 0.52, 0.03, OWN]]);
const SHIRTS = [[0.75, 0.12, 0.1], [0.08, 0.22, 0.5], [0.82, 0.8, 0.76], [0.9, 0.55, 0.08], [0.08, 0.36, 0.2], [0.45, 0.12, 0.36], [0.2, 0.55, 0.72], [0.12, 0.13, 0.15]];
/** tee markers from the back tee forward, as many clubs paint them */
const MARKERS = [[0.05, 0.05, 0.06], [0.06, 0.2, 0.6], [0.85, 0.85, 0.82], [0.75, 0.08, 0.07]];
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** pixels a golfer is kept at least wide */
const FOLK = 4;

/** what `byDay` needs of the page's clock */
interface Light { preview: string | null; lightOffset: number | null; onChange: (() => void)[]; setLight: (h: number | null) => void; fire: () => void }
const DAY = 14;
/** "See it in summer" and back, for a clock: when the sun is down the course is shown in early afternoon light, for a black one shows nothing. However
 *  the visitor leaves the season again, the light is as they had it, and a light they choose meanwhile is theirs to keep. */
export function byDay(clock: Light, dark: () => boolean): (p: 'summer' | null) => void {
  let lent: { was: number | null } | null = null;
  clock.onChange.push(() => { if (!lent || (clock.preview && clock.lightOffset === DAY)) return; const { was } = lent; lent = null; if (!clock.preview && clock.lightOffset === DAY) clock.setLight(was); });
  return (p) => { clock.preview = p; if (p && dark()) { lent = { was: clock.lightOffset }; clock.setLight(DAY); } else clock.fire(); };
}

interface Crew { l: Links; r: Round; groups: number }
export class Golf {
  group = new THREE.Group(); list: Links[] = []; private season: [string, string] = ['04-01', '10-31']; private hours: [number, number] = [7, 19]; private sources: string[] = [];
  private flags: Instances | null = null; private pins: { l: Links; x: number; y: number; z: number; i: number }[] = []; private marks: Instances | null = null; private people!: Instances; private carts!: Instances; private balls!: Instances; private crews: Crew[] = [];
  private checked = 0; private open = new Map<Links, boolean>(); private light = false; private flight: { l: Links; r: Round; s: number; az: number; fn: () => THREE.Vector3 } | null = null;
  constructor(private en: Engine, private env: { now: () => number; /** the time of day being shown */ hour: () => number; /** another season being looked at, if one is */ preview: () => string | null; setPreview: (s: 'summer' | null) => void; on: () => boolean; changed: () => void }) { this.group.visible = false; en.scene.add(this.group); }

  async load(): Promise<Links[] | null> {
    if (!this.en.city.meta?.golf) return null;
    const get = async (u: string) => { try { const r = await fetch(u, { priority: 'low' }); return r.ok ? await r.json() : null; } catch { return null; } };
    const [map, known] = (await Promise.all([get('/city/golf.json?v=' + this.en.city.version), get('/courses.json')])) as [{ courses: Course[] } | null, FactsFile | null]; if (!map) return null;
    if (known?.season) this.season = known.season; if (known?.hours) this.hours = known.hours; this.sources = known?.s ?? [];
    this.list = pair(map.courses, known?.courses ?? []).map(({ c, f }) => {
      const x = c ? c.c[0] : toX(f!.at[1]), z = c ? -c.c[1] : toZ(f!.at[0]), ways = c ? (c.holes.length > 1 ? c.holes : c.lanes) : [];
      return { n: f?.n ?? c!.n, kind: f?.k ?? 'Golf course', x, z, f, c, r: ways.length > 1 ? round(ways) : null, reach: c ? Math.sqrt(c.a * 1e4) : 0 };
    });
    this.en.city.whenExact(() => this.build()); return this.list;
  }
  private build() {
    const h = (x: number, z: number) => this.en.city.height(x, z), pins = this.list.flatMap((l) => (l.c && !l.f?.closed ? l.c.greens.map(([x, n]) => ({ l, x, y: h(x, -n), z: -n, i: 0 })) : []));
    if (pins.length) { this.flags = instanced(FLAG(), pins.length, 7, 0.8, 6); pins.forEach((p, i) => { p.i = i; this.flags!.col.set([0.8, 0.1, 0.07], i * 3); }); this.pins = pins; this.group.add(this.flags.mesh); }
    const marks: number[][] = [];
    for (const l of this.list) if (l.c && !l.f?.closed) for (const [x, n, b, len, wide] of l.c.tees) {
      // towards its own hole, where one starts beside it; otherwise along the tee
      let dx = Math.cos(b), dn = Math.sin(b), back = 0, near = 70; for (const w of l.c.holes) { const d = Math.hypot(w[0] - x, w[1] - n); if (d < near) { near = d; const m = Math.hypot(w[2] - w[0], w[3] - w[1]) || 1; dx = (w[2] - w[0]) / m; dn = (w[3] - w[1]) / m; back = (x - w[0]) * dx + (n - w[1]) * dn; } }
      const side = Math.min(2.6, Math.min(len, wide) * 0.36), fore = Math.min(len, wide) * 0.2, col = MARKERS[near < 70 ? Math.min(3, Math.floor(Math.max(0, back) / 13)) : 2];
      for (const s of [-side, side]) { const mx = x + dx * fore - dn * s, mn = n + dn * fore + dx * s; marks.push([mx, h(mx, -mn), -mn, 0, ...col]); }
    }
    if (marks.length) { this.marks = instanced(boxes([[0, 0.16, 0, 0.32, 0.32, 0.32, OWN]]), marks.length, 1.6, 0.32, 4); marks.forEach((m, i) => { this.marks!.pos.set(m.slice(0, 4), i * 4); this.marks!.col.set(m.slice(4), i * 3); }); this.group.add(this.marks.mesh); }
    for (const l of this.list) if (l.r && !l.f?.closed) this.crews.push({ l, r: l.r, groups: Math.max(1, Math.round(l.r.holes.length * 0.7)) });
    const most = Math.max(1, this.crews.reduce((s, c) => s + c.groups, 0));
    this.people = instanced(GOLFER(), most * 4, FOLK, 0.7, 4); this.carts = instanced(CART(), most * 2, FOLK, 1.7, 3); this.balls = instanced(boxes([[0, 0.1, 0, 0.2, 0.2, 0.2, WHITE]]), most, 1.7, 0.2, 9);
    for (const s of [this.people, this.carts, this.balls]) { s.count(0); this.group.add(s.mesh); }
  }
  /** in season on the day being shown? */
  private now(l: Links): boolean { const p = this.env.preview(); if (l.f?.closed) return false; return p === 'summer' || p === 'spring' || p === 'autumn' ? true : p === 'snow' ? false : inSeason(l.f?.season ?? this.season, dayIn(this.env.now())); }

  update(dt: number) {
    if (!this.list.length) return; this.tour(dt); if (!this.people) return; const cam = this.en.rig.cam.position, mpp = this.en.mpp; this.group.visible = this.env.on() && mpp < 9; if (!this.group.visible) return;
    const wall = performance.now(); if (wall - this.checked > 400) { this.checked = wall; const h = this.env.hour(); this.light = h >= this.hours[0] && h < this.hours[1] && this.en.night < 0.35; for (const l of this.list) this.open.set(l, this.now(l)); }
    const t = this.env.now() / 1000, some = [...this.open.values()].some(Boolean), big = Math.max(1, (Math.min(4, (FOLK * mpp) / 0.7)) * 0.6);   // golfers drawn larger than life stand further apart
    if (this.flags) { this.flags.mesh.visible = some; if (some) {
      // the cloth is turned across the view, to the side the wind blows, so that it is never seen edge on
      const w = U.uWind.value, v = (this.en.rig.pose.az * Math.PI) / 180, rx = Math.cos(v), rz = Math.sin(v), k = w.x * rx + w.y * rz < 0 ? -1 : 1, a = Math.atan2(rz * k, rx * k); for (const p of this.pins) this.flags.pos.set([p.x, this.open.get(p.l) ? p.y : -9999, p.z, a + Math.sin(wall / 450 + p.i * 1.7) * 0.16], p.i * 4); this.flags.touch(); } }
    if (this.marks) this.marks.mesh.visible = some && mpp < 1.4;
    let P = 0, C = 0, B = 0; const h = (x: number, z: number) => this.en.city.height(x, z);
    if (this.light && mpp < 4) for (const { l, r, groups } of this.crews) {
      if (!this.open.get(l) || Math.hypot(cam.x - l.x, cam.z - l.z) > l.reach * 1.5 + 5000) continue; const seed = Math.round(l.x);
      for (let g = 0; g < groups; g++) {
        const u = (((t + (g * r.time) / groups) % r.time) + r.time) % r.time, { s, moving } = along(r, u), q = point(r, s), k = apart(r, s), face = Math.atan2(q.dz, q.dx);
        for (let i = 0; i < 4; i++) {
          const a = i * 1.7 + g, side = (i - 1.5) * 9 * k + Math.cos(a) * 2.4 * big * (1 - k), fore = (rnd(seed + g * 9 + i) - 0.5) * 16 * k + Math.sin(a) * 2.4 * big * (1 - k), x = q.x + q.dx * fore - q.dz * side, z = q.z + q.dz * fore + q.dx * side;
          this.people.pos.set([x, h(x, z), z, moving ? face : i ? Math.atan2(q.z - z, q.x - x) : face + Math.PI / 2], P * 4); this.people.col.set(SHIRTS[Math.floor(rnd(seed + g * 31 + i * 7) * SHIRTS.length)], P * 3); P++;
        }
        if (g % 3) for (let i = 0; i < 2; i++) { const side = (i ? -1 : 1) * (6 + 9 * (1 - k)), back = i ? 7 : 4, x = q.x - q.dx * back - q.dz * side, z = q.z - q.dz * back + q.dx * side; this.carts.pos.set([x, h(x, z), z, face], C * 4); this.carts.col.set(rnd(seed) > 0.5 ? [0.78, 0.77, 0.72] : [0.1, 0.26, 0.18], C * 3); C++; }
        const shot = r.shots.find((q) => u >= q[0] && u <= q[1]); if (shot) { const f = (u - shot[0]) / (shot[1] - shot[0]), a = point(r, shot[2]), b = point(r, shot[3]), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f, y0 = h(a.x, a.z), y1 = h(b.x, b.z); this.balls.pos.set([x, y0 + (y1 - y0) * f + 4 * f * (1 - f) * Math.min(28, (shot[3] - shot[2]) * 0.17), z, 0], B * 4); B++; }
      }
    }
    const put = (s: Instances, n: number) => { s.count(n); s.mesh.visible = n > 0; if (n) { s.touch(); (s.mesh.geometry.getAttribute('iCol') as THREE.InstancedBufferAttribute).needsUpdate = true; } }; put(this.people, P); put(this.carts, C); put(this.balls, B);
  }

  /** the course at a point on the ground, the smallest where two lie together */
  hit(x: number, z: number): Links | null { let best: Links | null = null; for (const l of this.list) if (l.c && within(l.c.o, x, -z) && (!best || l.c.a < best.c!.a)) best = l; return best; }

  // ------------------------------------------------------------ low over the course, hole after hole
  fly(l: Links | null) {
    const rig = this.en.rig; if (this.flight && rig.follow === this.flight.fn) rig.follow = null; this.flight = null; if (l?.r) {
      const r = l.r, p = point(r, 0), az = this.heading(r, 0), v = new THREE.Vector3(p.x, 0, p.z), f = { l, r, s: 0, az, fn: () => { const q = point(r, f.s); return v.set(q.x, this.en.city.height(q.x, q.z), q.z); } }; this.flight = f;
      rig.startFollow(f.fn); rig.goal.dist = 430; rig.goal.tilt = 24; rig.goal.az = rig.pose.az + ((((az - rig.pose.az) % 360) + 540) % 360) - 180;
    }
    this.env.changed();
  }
  flying(l: Links) { return this.flight?.l === l; }
  private heading(r: Round, s: number) { const a = point(r, s), b = point(r, Math.min(r.length, s + 110)); return (Math.atan2(b.x - a.x, a.z - b.z) * 180) / Math.PI; }
  private tour(dt: number) {
    const f = this.flight; if (!f) return; const rig = this.en.rig; if (rig.follow !== f.fn) { this.flight = null; this.env.changed(); return; } if (f.s >= f.r.holes[f.r.holes.length - 1][1]) { this.fly(null); return; }
    const d = Math.min(dt, 0.1); f.s += (apart(f.r, f.s) > 0 ? 30 : 48) * d; const want = this.heading(f.r, f.s); f.az += ((((want - f.az) % 360) + 540) % 360 - 180) * (1 - Math.exp(-d * 0.9)); rig.goal.az = rig.pose.az + ((((f.az - rig.pose.az) % 360) + 540) % 360) - 180;
  }

  /** what to say about a course */
  card(l: Links): PlaceCard {
    const f = l.f, c = l.c, out = !this.now(l), p = this.env.preview(), rows: PlaceCard['rows'] = [], len = (y?: number) => (y ? `${y.toLocaleString('en')} yards` : null);
    if (f?.parts) for (const q of f.parts) rows.push([q.n, [q.holes ? `${q.holes} holes` : null, q.par ? `par ${q.par}` : null, len(q.yards), q.by ? `designed by ${q.by}` : null, q.year ? `opened ${q.year}` : null].filter(Boolean).join(', ')]);
    else if (f) rows.push(['Holes', f.holes], ['Par', f.par], ['Length', len(f.yards)], ['Designer', f.by], ['Opened', f.year]);
    // a range or a putting green keeps hours nobody has told us; of one that has shut, its text says so
    const [a, b] = f?.season ?? this.season, open = f?.closed ? undefined : f?.k ? null : `Usually open ${about(a)} to ${about(b)}, as the weather allows.`;
    const some = (n: number | undefined, w: string) => (n ? `${n} ${w}${n > 1 ? 's' : ''}` : null), seen = c ? [some(c.greens.length, 'green'), some(c.k.tee, 'tee'), some(c.k.bunker, 'bunker')].filter(Boolean) : [];
    if (seen.length) rows.push(['On the map', seen.join(', ')]);
    const walks = !!l.r && !f?.closed, acts: PlaceCard['acts'] = [];
    if (l.r) acts.push(this.flying(l) ? ['Stop flying', () => this.fly(null), true] : ['Fly the course', () => this.fly(l), true]);
    if (walks && p === 'summer') acts.push(['Back to today', () => this.env.setPreview(null)]); else if (walks && out) acts.push(['See it in summer', () => this.env.setPreview('summer')]);
    const drawn = [walks ? (out ? 'This is outside its usual season, so no golfers are drawn.' : 'The golfers and carts are simulated, and the order of the holes is a guess from the map.') : null, c?.lanes.length ? 'The fairways were traced from satellite pictures. The greens, tees and bunkers are not mapped yet, so none are drawn.' : c && !c.greens.length ? 'Only the outline of this course is mapped.' : null].filter(Boolean).join(' ');
    const src = [...(f?.s ?? []), ...(f && !f.k && !f.closed && !f.season ? this.sources : [])];
    return { text: f?.t, open, rows, acts, site: f?.u, drawn, from: [...(c ? MAP.slice(0, 1) : []), ...(CITY.cards && c?.lanes.length ? [SPACE] : []), ...sites(src)] };
  }
}
