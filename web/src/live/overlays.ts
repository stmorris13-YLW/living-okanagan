import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'; import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js'; import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import type { From, Poi } from '../ui/place.ts';
import { LAYERS, addLayer, type Layer } from './layers.ts';

/**
 * Lines and dots a city may bake beside its tiles: things that have a place but are not buildings or feeds, such as an old
 * shoreline, a flood line, power lines. /city/o/meta.json lists them; each is /city/o/<id>.json, in metres east and north
 * of the city's centre: { lines: [[x, n, x, n, ...], ...], points: [x, n, ...] }. Each becomes a layer, off until asked for.
 * They are drawn over the city and show through it: most of them are under the ground or not there yet. Lines are a few
 * pixels wide whatever the distance, with a faint wider band behind, since a hairline is lost against streets and roofs.
 *
 * A file may say what its lines are: `list` has the things, `who` the numbers of those that each line (or point) belongs to. With `card`
 * in meta.json a press on one opens a card. `slot` draws a layer so many places to the right of its road, so that those which share
 * one lie side by side; `dash` draws it broken; and a thing with `per`, how often it goes on a weekday, a Saturday and a Sunday, is
 * drawn thicker the more often it goes today; `day` holds a layer that is about one day to that day. `wide` is how many pixels wide a line
 * without a `per` is, so that two layers of whole lines differ by more than their colour. Where a layer is put together from the lists of
 * several towns, the card's `of` says for each what is different there, and `of` of a thing which town it is.
 */
export interface Thing { n: string; /** a line of its card */ r?: [string, string]; per?: [number, number, number]; /** whose it is, where the card has several */ of?: string }
export interface OverlayCard { /** what is different of the lines of one of several towns */ of?: Record<string, Partial<Omit<OverlayCard, 'of'>>>; /** what it is */ k: string; /** the name of all of them */ name?: string; /** before the name of one, or the names of several */ one?: string; many?: string; say?: string; from?: From; /** where to ask what is not told here */ ask?: string }
export interface OverlayInfo { id: string; name: string; color: string; group?: string; note?: string; card?: OverlayCard; slot?: number; dash?: boolean; wide?: number; day?: number }
/** The key to layers that are read together: their ids in its order, from how many a day a line is thick and from how many middling, and what is missing. */
export interface OverlayKey { name: string; ids: string[]; /** none where the lines say nothing of how often */ thick?: [number, number]; /** the same in words, and for less than both */ often?: [string, string, string]; missing?: string }
interface File { lines?: number[][]; points?: number[]; who?: number[][]; list?: Thing[] }
/** a dot with a name, and the layer it is shown with */
export interface Named { n: string; x: number; z: number; layer: string }
/** what was built of one: the ends of its pieces as they are drawn, and whose each is */
interface Built { o: THREE.Object3D; info: OverlayInfo; file: File; ends: Float32Array; line: Uint32Array; day: number }

/** pixels between lines that lie side by side */ export const APART = 5;
/** how wide a line is, by how often something goes: not today, seldom, now and then, often */ const WIDE = [1.5, 1.8, 3, 4.4], PLAIN = 2.6;
/** how wide the lines of a layer are that say nothing of how often */
export const widthOf = (o: OverlayInfo) => o.wide ?? PLAIN;
/** 0 when nothing goes, 1 seldom, 2 from the second limit, 3 from the first */
export const often = (n: number, [thick, some]: [number, number]) => (n <= 0 ? 0 : n >= thick ? 3 : n >= some ? 2 : 1);
/** The name of what a line belongs to: "Highway 97", "Buses 22 and 97", "North Creek and South Creek". */
export function nameOf(info: OverlayInfo, things: Thing[]): string {
  const c = info.card!, n = [...new Set(things.map((t) => t.n))]; return c.name ?? (n.length ? (n.length > 1 ? (c.many ?? '') : (c.one ?? '')) + (n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n.at(-1)}` : n[0]) : info.name);
}
/** The card of the layer as it is for these things: with what is different where they are. */
const cardOf = (info: OverlayInfo, things: Thing[]): OverlayCard => ({ ...info.card!, ...info.card!.of?.[things.find((t) => t.of)?.of ?? ''] });
/** What a press on it opens. */
export function overlayCard(info: OverlayInfo, things: Thing[], x: number, z: number): Poi {
  const c = cardOf(info, things), rows = things.flatMap((t) => (t.r ? [t.r] : []));
  return { n: nameOf(info, things), k: c.k, x, z, w: 0, layers: ['o:' + info.id], card: () => ({ lies: true, ...(c.say ? { text: c.say } : {}), ...(rows.length ? { rows } : {}), ...(c.from ? { from: c.from } : {}), ...(c.ask ? { site: c.ask } : {}) }) };
}
/** How far a point of the screen is from a piece of a line on it, moved `off` to the right of the way it runs: all in pixels. */
export function toPiece(px: number, py: number, ax: number, ay: number, bx: number, by: number, off = 0): number {
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); if (l > 0 && off) { const sx = (-dy / l) * off, sy = (dx / l) * off; ax += sx; ay += sy; } const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (l * l))) : 0; return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

/** A line [x, n, ...] without the corners that lie closer than `off` metres to it. Far out a line that is drawn beside its road must not follow each bend of a few metres: it would jump from side to side. */
export function coarse(s: number[], off: number): number[] {
  const keep = new Uint8Array(s.length / 2); keep[0] = keep[keep.length - 1] = 1; const todo: [number, number][] = [[0, keep.length - 1]];
  for (let q = todo.pop(); q; q = todo.pop()) { const [a, b] = q; let far = off, at = -1; for (let i = a + 1; i < b; i++) { const d = toPiece(s[2 * i], s[2 * i + 1], s[2 * a], s[2 * a + 1], s[2 * b], s[2 * b + 1]); if (d > far) { far = d; at = i; } } if (at > 0) { keep[at] = 1; todo.push([a, at], [at, b]); } }
  return s.filter((_, i) => keep[i >> 1]);
}

export class Overlays {
  private objs = new Map<string, Built | 'loading'>(); private files = new Map<string, File>(); private info = new Map<string, OverlayInfo>(); private v = ''; private dash = 0; private dashed: LineMaterial[] = []; private tick = 0; key: OverlayKey | null = null; /** all of them, the one with how often first */ keys: OverlayKey[] = [];
  /** @param day what day it is on the map: 0 on a weekday, 1 on a Saturday, 2 on a Sunday */
  constructor(private scene: THREE.Scene, private height: (x: number, z: number) => number, private day: () => number = () => 0) {}

  /** Read the list and add its layers. Quiet in a city that has none. */
  async load(): Promise<boolean> {
    try {
      const r = await fetch('/city/o/meta.json', { priority: 'low' }); if (!r.ok) return false; const m = (await r.json()) as { v: string; overlays: OverlayInfo[]; key?: OverlayKey; keys?: OverlayKey[] }; this.v = m.v; this.key = m.key ?? null; this.keys = [...(m.key ? [m.key] : []), ...(m.keys ?? [])];
      for (const o of m.overlays) { this.info.set(o.id, o); addLayer({ id: 'o:' + o.id, name: o.name, group: o.group ?? 'Under the city', on: false, icon: 'dot', color: /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : '#c9a23f', far: 99, note: o.note, overlay: o.id, ...(o.card ? { pressed: true as const } : {}) }); }
      return m.overlays.length > 0;
    } catch { return false; }
  }

  private free(o: THREE.Object3D) { o.traverse((q) => { const m = q as THREE.Mesh, t = m.material as THREE.Material | undefined, i = this.dashed.indexOf(t as LineMaterial); m.geometry?.dispose(); t?.dispose(); if (i >= 0) this.dashed.splice(i, 1); }); }
  private drop(id: string) { const b = this.objs.get(id); if (!b || b === 'loading') return; this.scene.remove(b.o); this.free(b.o); this.objs.delete(id); }
  /** All of it again, on heights that are better known now. */
  again() { for (const k of [...this.objs.keys()]) this.drop(k); this.sync(); }

  /** Show what is switched on, fetching each the first time. */
  sync() {
    for (const l of LAYERS) {
      if (!l.overlay) continue; const o = this.objs.get(l.overlay);
      if (o && o !== 'loading') o.o.visible = l.on;
      else if (!o && l.on) { this.objs.set(l.overlay, 'loading'); void this.build(l).then((g) => { if (g) { g.o.visible = l.on; this.objs.set(l.overlay!, g); this.scene.add(g.o); } else this.objs.delete(l.overlay!); }); }
    }
  }
  /** Each frame: dashes keep their length on the screen, in steps so that they do not crawl while one zooms; and on another day other lines are thick. */
  update(mpp: number) {
    const step = 2 ** Math.round(Math.log2(Math.max(0.05, mpp))); if (step !== this.dash) { const was = this.fine; this.dash = step; for (const m of this.dashed) m.dashScale = 1 / step; if (this.fine !== was) for (const [id, b] of this.objs) if (b !== 'loading' && beside(b.info)) { if (b.o.visible) void this.redo(id); else this.drop(id); } }
    if (this.tick++ % 60) return; const today = this.day(); for (const [id, b] of this.objs) if (b !== 'loading' && b.day !== (b.info.day ?? today) && b.o.visible && b.file.list?.some((t) => t.per)) void this.redo(id);
  }

  /** how many metres a corner may be off, for the lines that lie beside a road or are broken: none from near by */ private get fine() { return this.dash < 8 ? 0 : this.dash * 1.5; }
  /** One again, for another day or from another height; the old one stands until the new one does. */
  private async redo(id: string) { const l = LAYERS.find((q) => q.overlay === id), b = l && (await this.build(l)), old = this.objs.get(id); if (!b) return; if (!old || old === 'loading') { this.free(b.o); return; } b.o.visible = l!.on; this.drop(id); this.objs.set(id, b); this.scene.add(b.o); }
  /** The layers of a key that are on, in its order; null where there is no key or none of them is on. A layer may be in two keys: where another key tells of everything that is on of this one, that one is enough. */
  shown(key: OverlayKey | null = this.key): { info: OverlayInfo; name: string; color: string }[] | null { const on = (k: OverlayKey) => k.ids.filter((id) => LAYERS.find((q) => q.id === 'o:' + id)?.on), mine = key ? on(key) : [], me = key ? this.keys.indexOf(key) : -1; if (this.keys.some((k, i) => { const l = i === me ? [] : on(k); return i !== me && mine.every((id) => l.includes(id)) && (l.length > mine.length || i < me); })) return null;
    const l = (key?.ids ?? []).flatMap((id) => { const info = this.info.get(id), y = LAYERS.find((q) => q.id === 'o:' + id); return info && y?.on ? [{ info, name: y.name, color: y.color }] : []; }); return l.length ? l : null; }
  /** whose lines are on the map now, by the names on their cards: for a picture of it */
  credits(): string[] { return [...new Set(LAYERS.flatMap((l) => { const c = l.overlay && l.on ? this.info.get(l.overlay)?.card : undefined; return [c, ...Object.values(c?.of ?? {})].flatMap((q) => (q?.from ?? []).map(([n]) => n)); }))]; }
  /** 0 on a weekday, 1 on a Saturday, 2 on a Sunday, on the map's own clock */ get today() { return this.day(); }

  /** What a press at this point of the screen is on: the nearest line or dot of the layers that open a card, within so many pixels. */
  at(px: number, py: number, cam: THREE.Camera, w: number, h: number, reach: number): Poi | null {
    let best = reach, hit: { b: Built; i: number; x: number; z: number } | null = null; const M = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
    const on = (x: number, y: number, z: number): [number, number] | null => { const q = M[3] * x + M[7] * y + M[11] * z + M[15]; return q <= 0.01 ? null : [(((M[0] * x + M[4] * y + M[8] * z + M[12]) / q + 1) * w) / 2, ((1 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / q) * h) / 2]; };
    for (const b of this.objs.values()) {
      if (b === 'loading' || !b.o.visible || !b.info.card) continue; const { ends: E, line: L } = b, off = (b.info.slot ?? 0) * APART * this.ratio(b, h);
      for (let i = 0; i < L.length; i++) { const e = i * 6, p = on(E[e], E[e + 1], E[e + 2]), q = p && on(E[e + 3], E[e + 4], E[e + 5]); if (!q) continue; const d = toPiece(px, py, p![0], p![1], q[0], q[1], off); if (d < best) { best = d; hit = { b, i: L[i], x: (E[e] + E[e + 3]) / 2, z: (E[e + 2] + E[e + 5]) / 2 }; } }
      const D = b.file.points ?? []; for (let i = 0; i + 1 < D.length; i += 2) { const p = on(D[i], this.height(D[i], -D[i + 1]) + 3, -D[i + 1]), d = p ? Math.max(0, Math.hypot(p[0] - px, p[1] - py) - 5) : Infinity; if (d < best) { best = d; hit = { b, i: i / 2, x: D[i], z: -D[i + 1] }; } }
    }
    return hit && overlayCard(hit.b.info, (hit.b.file.who?.[hit.i] ?? []).map((k) => hit!.b.file.list![k]), hit.x, hit.z);
  }
  /** a pixel of the picture in pixels of the page: the picture may be drawn finer or coarser than it is shown */
  private ratio(b: Built, h: number) { let r = 1; b.o.traverse((q) => { const m = (q as THREE.Mesh).material as LineMaterial | undefined; if (m?.isLineMaterial && m.resolution.y > 1) r = h / m.resolution.y; }); return r; }
  /** The dots of a layer that have a name, told once, when its file is here: for the lettering of the map. */
  naming(fn: (l: Named[]) => void) { this.onNames = fn; for (const [id, f] of this.files) this.tell(id, f); }
  private onNames: ((l: Named[]) => void) | null = null; private told = new Set<string>();
  private tell(id: string, f: File) { if (!this.onNames || this.told.has(id) || !f.points?.length || !f.list) return; this.told.add(id); this.onNames(f.points.flatMap((x, i) => { const t = i % 2 ? undefined : f.list![f.who?.[i / 2]?.[0] ?? -1]; return t ? [{ n: t.n, x, z: -f.points![i + 1], layer: 'o:' + id }] : []; })); }

  private async file(id: string): Promise<File | null> { const had = this.files.get(id); if (had) return had; const r = await fetch(`/city/o/${id}.json?v=${this.v}`); if (!r.ok) return null; const f = (await r.json()) as File; this.files.set(id, f); return f; }
  private line(col: THREE.Color, w: number, a: number, info: OverlayInfo, dash: boolean) {
    const m = new LineMaterial({ color: col, linewidth: w, transparent: true, opacity: a, depthTest: false, depthWrite: false, ...(dash ? { dashed: true, dashSize: 10, gapSize: 5, dashScale: 1 / (this.dash || 1) } : {}) }), off = (info.slot ?? 0) * APART;
    // beside its road, by so many pixels to the right of the way it runs
    if (off) { m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('offset *= linewidth;', `offset *= linewidth; offset += vec2( dir.y / aspect, - dir.x * aspect ) * ${(off * 2).toFixed(1)};`); }; m.customProgramCacheKey = () => `beside${off}`; }
    if (dash) this.dashed.push(m); return m;
  }
  private async build(l: Layer): Promise<Built | null> {
    try {
      const d = await this.file(l.overlay!), info = this.info.get(l.overlay!)!; if (!d) return null; this.tell(info.id, d); const day = info.day ?? this.day(), limits = this.key?.thick ?? [1, 1];
      const g = new THREE.Group(), col = new THREE.Color(l.color), ends: number[] = [], line: number[] = [], by = new Map<number, number[]>();
      // long runs are cut every 40 m so they follow the ground instead of cutting through hills
      const off = beside(info) ? this.fine : 0, piece = Math.max(40, off * 4);
      (d.lines ?? []).forEach((all, li) => {
        const s = off ? coarse(all, off) : all, things = (d.who?.[li] ?? []).map((k) => d.list![k]), per = things.some((t) => t.per), c = per ? often(things.reduce((t, q) => t + (q.per?.[day] ?? 0), 0), limits) : -1; if (!by.has(c)) by.set(c, []); const P = by.get(c)!, at = (x: number, n: number) => { const y = this.height(x, -n) + 2.5; P.push(x, y, -n); ends.push(x, y, -n); };
        for (let i = 0; i + 3 < s.length; i += 2) { const k = Math.max(1, Math.ceil(Math.hypot(s[i + 2] - s[i], s[i + 3] - s[i + 1]) / piece)); for (let j = 0; j < k; j++) { line.push(li); for (const f of [j / k, (j + 1) / k]) at(s[i] + (s[i + 2] - s[i]) * f, s[i + 1] + (s[i + 3] - s[i + 1]) * f); } }
      });
      const order = 45 + [...this.info.keys()].indexOf(info.id) * 1e-3;   // the same order everywhere, that of the list
      for (const [c, P] of by) { const geo = new LineSegmentsGeometry().setPositions(P); if (info.dash) run(geo, P); for (const [w, a, dash] of [[info.slot === undefined ? 7 : 5, c === 0 ? 0.08 : 0.22, false], [c < 0 ? widthOf(info) : WIDE[c], c === 0 ? 0.45 : 0.96, !!info.dash]] as [number, number, boolean][]) { const m = new LineSegments2(geo, this.line(col, w, a, info, dash)); m.renderOrder = order; m.frustumCulled = false; g.add(m); } }
      const Q: number[] = []; for (let i = 0; i + 1 < (d.points?.length ?? 0); i += 2) { const x = d.points![i], n = d.points![i + 1]; Q.push(x, this.height(x, -n) + 3, -n); }
      if (Q.length) { const m = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)), new THREE.PointsMaterial({ color: col, size: 8, sizeAttenuation: false, transparent: true, opacity: 0.95, depthTest: false })); m.renderOrder = 46; m.frustumCulled = false; g.add(m); }
      return { o: g, info, file: d, ends: new Float32Array(ends), line: new Uint32Array(line), day };
    } catch { return null; }
  }
}
const beside = (o: OverlayInfo) => !!o.slot || !!o.dash;
/** how far along each piece begins and ends, for the dashes: on through the pieces, so that a dash is not begun again at each */
function run(geo: LineSegmentsGeometry, P: number[]) {
  const D = new Float32Array(P.length / 3); let t = 0; for (let i = 0, k = 0; i < P.length; i += 6, k += 2) { D[k] = t; t += Math.hypot(P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]); D[k + 1] = t; }
  const b = new THREE.InstancedInterleavedBuffer(D, 2, 1); geo.setAttribute('instanceDistanceStart', new THREE.InterleavedBufferAttribute(b, 1, 0)); geo.setAttribute('instanceDistanceEnd', new THREE.InterleavedBufferAttribute(b, 1, 1));
}
