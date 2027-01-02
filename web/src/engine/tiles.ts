import * as THREE from 'three';
import { U } from './env.ts';
import { groundMaterial, MATS } from './ground.ts';
import { beyond } from './beyond.ts';
import { meetGround, relief } from './relief.ts';
import { CITY } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { buildingMaterial, depthMaterial } from './buildings.ts';
import { waterMaterial, shore } from './water.ts';
import { POOL, mirrorOf, squares } from './sheet.ts';
import { inside } from './inside.ts';
import { decodeHeight, type Sections } from './codec.ts';
import { landOf, type Land } from './land.ts';
import { EVERY, left, worthThinning } from '../../../shared/heights.ts';
import type { Job } from './tile.worker.ts';
import { download } from './download.ts';
import { deckAt, type DeckMeta } from './decks.ts';
import { Finer, type FineMeta } from './finer.ts';
import { plant, type Wood } from './canopy.ts';
import { shallowsMaterial } from './shallows.ts';
import { streetsFrom } from './streets.ts';
import type { Line } from './lanes.ts';
import { propDepth, propGeometry, propMaterial, REACH, runsOf, SIGNAL } from './props.ts';
import { lampMaterial, treeDepth, treeGeometry, treeMaterial, treeUniforms } from './trees.ts';

export interface CityMeta {
  lat0: number; lon0: number; tile: number; cell: number; gx0: number; gn0: number; gw: number; gh: number; built: string; v?: string;
  /** whether its tiles know the slope of the beaches (tools/bake/beach.py) */ beaches?: boolean;
  /** what tile heights are counted from, metres above the sea (0 where the bake does not say) */ base?: number; /** the kinds of wood its tiles name (canopy.ts), and the share that keeps its needles */ canopy?: Wood[]; evergreen?: number; /** there are ski lifts and runs in ski.json */ ski?: boolean; /** the tiles have golf courses, listed in golf.json */ golf?: boolean; /** ground known better than the rest (finer.ts) */ fine?: FineMeta[]; /** bridges whose height is known (decks.ts) */ decks?: DeckMeta[];
  tiles: Record<'g' | 'f' | 'b' | 'm' | 'l' | 't', [number, number][]>; hoods: { n: string; x: number; y: number; a: number; r: [number, number][] }[]; styles: string[];
}
type Decoded = { head: any; s: Sections; bytes: number; /** the middle lines of its streets, of a tile of ground */ lines?: Line[] };
/** the signal posts of a tile, as it gives them */ export interface Posts { tx: number; ty: number; cx: number; cz: number; p: Int16Array; mesh: THREE.Mesh }
interface Tile { key: string; kind: string; tx: number; ty: number; cx: number; cz: number; state: 0 | 1 | 2 | 3; objs: THREE.Object3D[]; used: number; info?: Int16Array; names?: string[]; bytes: number; wantT: number; fails: number }

/** how far a crag may stand out of the coarse heights, metres: nothing is to be thought out of sight for that */
const SLACK = 80;
/** normalized int16 -> metres */
const SC = 32767 / 16;
/** Free the CPU copy once the GPU has it; a lost context reloads the page. */
function once<T extends THREE.BufferAttribute>(a: T): T { a.onUpload(function (this: any) { this.array = null; } as any); return a; }
function geom(p: Int16Array, a: Uint8Array, i: Uint16Array | Uint32Array, r: number, y: number): THREE.BufferGeometry {
  // normalized formats only: SSCALED/USCALED have no native D3D/Metal equivalent and get converted on the CPU
  const g = new THREE.BufferGeometry();
  g.setAttribute('pos4', once(new THREE.BufferAttribute(p, 4, true)));
  g.setAttribute('attr', once(new THREE.BufferAttribute(a, 4, true))); g.setIndex(once(new THREE.BufferAttribute(i, 1)));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, y / SC, 0), r / SC);
  return g;
}

/** a circle on the map: x, z, metres */ export type Circle = [x: number, z: number, r: number];
/**
 * Takes out of a tile whatever stands wholly within one of the circles: every triangle with its three corners in it is drawn as nothing,
 * and a building whose box is in it can no longer be pointed at. p: four numbers to a corner, 16 to a metre, from the middle of the tile.
 */
export function thin(p: Int16Array, i: Uint16Array | Uint32Array, info: Int16Array | undefined, cx: number, cz: number, circles: Circle[]) {
  for (const [x, z, r] of circles) {
    const X = (x - cx) * 16, Z = (z - cz) * 16, R = (r * 16) ** 2, on = (a: number, b: number) => (a - X) ** 2 + (b - Z) ** 2 < R; if (Math.abs(X) > 32767 + r * 16 || Math.abs(Z) > 32767 + r * 16) continue;
    for (let k = 0; k < i.length; k += 3) if (on(p[i[k] * 4], p[i[k] * 4 + 2]) && on(p[i[k + 1] * 4], p[i[k + 1] * 4 + 2]) && on(p[i[k + 2] * 4], p[i[k + 2] * 4 + 2])) i[k + 1] = i[k + 2] = i[k];
    if (info) for (let k = 0; k < info.length; k += 7) if (on(info[k] * 4, -info[k + 1] * 4) && on(info[k + 2] * 4, -info[k + 3] * 4)) info.fill(32767, k, k + 6);
  }
}

/** Streams and level-of-details the baked city. */
export class City {
  group = new THREE.Group();
  heightData!: Float32Array; meta!: CityMeta; version = ''; /** what the tiles count their heights from */ base = 0; /** the highest ground */ top = 0; /** the GPU can filter 32-bit float textures */ floatTex = false;
  private finer: { at: Finer; tex: THREE.DataTexture; cover: THREE.DataTexture | null; box: [number, number, number, number] }[] = [];
  private have: Record<string, Set<string>> = {};
  private tiles = new Map<string, Tile>();
  private queue: Tile[] = []; private inflight = 0; private ready: (() => void)[] = [];
  private mats = { base: groundMaterial('base'), overlay: groundMaterial('overlay'), structure: groundMaterial('structure'), far: groundMaterial('far'), farov: groundMaterial('faroverlay'), farst: groundMaterial('farstructure'), bld: buildingMaterial(false), bldFar: buildingMaterial(true), water: waterMaterial('inland'), waterFar: waterMaterial('far'), sea: waterMaterial('sea') };
  private treeGeo = [treeGeometry(1), treeGeometry(0)]; private propGeo = new Map<number, THREE.BufferGeometry[]>();
  quality = 1; showTrees = true; /** the Trees layer: hides the trees and keeps the street lamps that share their tiles */ treesOn = true; frame = 0; /** counts tiles built, so dependants know the city changed */ built = 0; sea!: THREE.Mesh; /** the water level outside the map: the lowest point of its edge */ private outWater = -Infinity; loadedOnce = false; pending = 0;
  casters: THREE.Object3D[] = []; /** street lamps, for the water to reflect */ lights: THREE.Object3D[] = [];
  /** bytes of decoded tiles kept on the GPU */
  budget = 260e6;

  private workers: Worker[] = []; private jobs = new Map<number, { ok: (d: Decoded) => void; no: (e: unknown) => void }>(); private jid = 0;
  private decode(url: string, land?: Job['land']): Promise<Decoded> {
    if (!this.workers.length) for (let i = 0; i < Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 4) - 1)); i++) { const w = new Worker(new URL('./tile.worker.ts', import.meta.url), { type: 'module' }); w.onmessage = (e) => { const j = this.jobs.get(e.data.id); this.jobs.delete(e.data.id); if (e.data.error) j?.no(e.data.error); else j?.ok(e.data); }; this.workers.push(w); }
    return new Promise((ok, no) => { const id = ++this.jid; this.jobs.set(id, { ok, no }); this.workers[id % this.workers.length].postMessage({ id, url: new URL(url, location.href).href, land } satisfies Job); });
  }
  /** `onProgress` is told what is being fetched, and for the largest file how much of it is here, 0 to 1 */
  async init(onProgress: (s: string, k: number) => void) {
    this.began = performance.now(); this.meta = await (await fetch('/city/meta.json', { cache: 'no-cache' })).json(); this.version = this.meta.v ?? this.meta.built;
    for (const [k, v] of Object.entries(this.meta.tiles)) this.have[k] = new Set(v.map(([x, y]) => `${x}_${y}`));
    const told = (k: number) => onProgress('terrain', k < 0.5 ? k * 1.9 : 0.9 + k * 0.1);   // the low bytes come first and hardly pack; the high ones after them weigh next to nothing
    told(0); const m = this.meta, B = (this.base = m.base ?? 0);
    if (!(await this.sketch(told))) this.lay(landOf(await download(await fetch('/city/height.bin?v=' + this.version), m.gw * m.gh * 2, told), m.gw, m.gh, m.cell, B, this.floatTex));
    U.uEvergreen.value = m.evergreen ?? 0.14; U.uGrown.value = m.canopy ? 1 : 0; U.uBeach.value = m.beaches ? 1 : 0;
    await Promise.all((m.fine ?? []).map(async (f, k) => {
      const r = await fetch(`/city/fine_${k}.bin?v=${this.version}`); if (!r.ok) throw new Error('no fine ground'); const at = new Finer(f, Float32Array.from(decodeHeight(await r.arrayBuffer(), f.w, f.h), (v) => v / 16 + B));
      const smooth = (d: Uint8Array, w: number, h: number) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
      const c = f.cover ? await fetch(`/city/cover_${k}.bin?v=${this.version}`).then((r) => (r.ok ? r.arrayBuffer() : null)) : null, q = c && at.covering(new Uint8Array(c));
      this.finer.push({ at, tex: smooth(at.shading(), f.w, f.h), cover: q && smooth(q.data, q.w, q.h), box: q ? q.box : [1e9, 1e9, 1, 1] }); this.top = Math.max(this.top, at.range().hi);
    }));
    try {
      const b = await (await fetch('/city/shore.bin?v=' + this.version)).arrayBuffer(), dv = new Float32Array(b, 0, 6), [x, z, w, hh, nw, nh] = dv; this.shoreData = new Uint8Array(b, 24); this.shoreBox = [x, z, w, hh, nw, nh];
      const st = new THREE.DataTexture(new Uint8Array(b, 24), nw, nh, THREE.RedFormat); st.minFilter = st.magFilter = THREE.LinearFilter; st.wrapS = st.wrapT = THREE.ClampToEdgeWrapping; st.needsUpdate = true;
      shore.uShore.value = st; shore.uShoreBox.value.set(x, z, w, hh);
    } catch { /* sea still renders, without depth tint */ }
    // in 4 km squares: across a triangle hundreds of kilometres long, depth is too coarse on some machines, and the water covers low shores
    const sq = squares(130000, 4000), at4 = new Float32Array(sq.at.length * 2), at3 = new Float32Array(sq.at.length * 1.5); for (let i = 0; i < sq.at.length / 2; i++) { at4.set([sq.at[i * 2], 0, sq.at[i * 2 + 1], 0], i * 4); at3.set([sq.at[i * 2], 0, sq.at[i * 2 + 1]], i * 3); }
    const p4 = new THREE.BufferAttribute(at4, 4), p3 = new THREE.BufferAttribute(at3, 3), flat = (ix: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', p3); g.setAttribute('pos4', p4); g.setIndex(ix); const o = new THREE.Mesh(g, this.mats.sea); o.frustumCulled = false; o.renderOrder = 9; /* after the land, so hidden water costs nothing */ this.group.add(o); return o; };
    this.sea = flat(sq.open); if (POOL) flat(sq.pool).position.y = POOL.level;   // a lower lake stands at its own height (sheet.ts)
    this.outside();
  }
  /** Of a large map, every fourth height, in a tenth of the time: false where the server has no such file, or the map is small. The whole follows once the first view is there. */
  private async sketch(told: (k: number) => void): Promise<boolean> {
    const m = this.meta, w = left(m.gw), h = left(m.gh); if (!worthThinning(m.gw, m.gh)) return false;
    try { const r = await fetch('/city/height_4.bin?v=' + this.version); if (!r.ok) return false; this.lay(landOf(await download(r, w * h * 2, told), w, h, m.cell * EVERY, this.base, this.floatTex)); this.exact = false; return true; } catch { return false; }
  }
  /** The whole heights, read and unpacked beside the page. Asked for again until they come: the map works without them, only not to the metre. */
  private asked = false; private resting = false; private async rest(tries = 0): Promise<void> {
    this.asked = this.resting = true; const m = this.meta;
    try { this.lay(((await this.decode('/city/height.bin?v=' + this.version, { w: m.gw, h: m.gh, cell: m.cell, base: this.base, whole: this.floatTex })) as unknown as { land: Land }).land); }
    catch { this.resting = false; setTimeout(() => void this.rest(tries + 1), Math.min(300e3, 5000 * 2 ** tries)); return; }
    this.exact = true; this.resting = false; this.outside(); for (const t of this.tiles.values()) { if ((t as any).wood) this.due.push(() => this.replant(t)); if (t.kind === 'g' && t.state === 2 && (t as any).wet !== undefined) (t as any).wet = this.wet(t); }
    this.due.unshift(...this.waiting.splice(0));
  }
  /** Are these the heights of the whole file? Until then they are off by a metre or so, and by tens of metres on a crag. */
  exact = true; private waiting: (() => void)[] = []; private due: (() => void)[] = [];
  /** Runs `fn` when the exact heights are there: at once where they are, otherwise later, one such thing a frame so that nothing stutters. */
  private cleared: Circle[] = [];
  /** Models of the map that something better takes the place of: gone up close, still there from far off. Tiles that are already here are asked for again. */
  clear(circles: Circle[]) {
    this.cleared.push(...circles);
    for (const t of this.tiles.values()) if ((t.kind === 'b' || t.kind === 'm') && t.state === 2 && circles.some(([x, z, r]) => Math.abs(x - t.cx) < 500 + r && Math.abs(z - t.cz) < 500 + r)) this.drop(t);
  }
  private drop(t: Tile) { for (const o of t.objs) { this.group.remove(o); (o as THREE.Mesh).geometry.dispose(); const c = o.userData.close as THREE.Mesh | undefined; if (c) { this.group.remove(c); c.geometry.dispose(); } } t.objs = []; t.state = 0; t.info = undefined; delete (t as any).wood; }
  whenExact(fn: () => void) { if (this.exact) fn(); else this.waiting.push(fn); }
  private grid!: Land; private began = 0;
  private lay(l: Land) {
    const m = this.meta, F = this.floatTex, old = U.uHeight.value; this.grid = l; this.heightData = l.metres; this.top = Math.max(l.top, ...this.finer.map((f) => f.at.range().hi)); this.reliefs.clear();
    const t = new THREE.DataTexture(l.tex, l.w, l.h, THREE.RedFormat, F ? THREE.FloatType : THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    U.uHeight.value = t; const z0 = -(m.gn0 + (l.h - 1) * l.cell); U.uHeightBox.value.set(m.gx0 - l.cell / 2, z0 - l.cell / 2, l.w * l.cell, l.h * l.cell); old?.dispose();
  }
  /** Past the edge of the map the land carries on at the edge's height, and the water outside stands at the lowest edge (a lake's surface, not the sea). */
  private around: THREE.Mesh | null = null; private outside() {
    const m = this.meta, B = CITY.bounds, b = beyond((x, z) => this.height(x, z), { x0: toX(B.west), x1: toX(B.east), z0: toZ(B.north), z1: toZ(B.south) }, Math.max(m.cell, 250));   // from the bounds, where the ground is clipped
    this.outWater = b.water - 1; if (this.around) { this.group.remove(this.around); this.around.geometry.dispose(); this.around = null; } if (!b.positions.length) return;
    const n = b.positions.length / 3, p4 = new Float32Array(n * 4), at = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { p4.set([b.positions[i * 3], b.positions[i * 3 + 1], b.positions[i * 3 + 2], 0], i * 4); at.set([MATS.land, 128, 0, 0], i * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.positions, 3)); g.setAttribute('pos4', new THREE.BufferAttribute(p4, 4)); g.setAttribute('attr', new THREE.BufferAttribute(at, 4, true));
    const o = (this.around = new THREE.Mesh(g, this.mats.base)); o.frustumCulled = false; o.renderOrder = 1; this.group.add(o);
  }
  /** the height of what one drives on: the deck of a bridge, if its height is known, and the ground elsewhere */
  road(x: number, z: number): number { return deckAt(this.meta.decks, x, z) ?? this.height(x, z); }
  height(x: number, z: number): number {
    for (const f of this.finer) if (f.at.holds(x, z)) return f.at.height(x, z);
    const m = this.meta, q = this.grid, fx = Math.min(Math.max((x - m.gx0) / q.cell, 0), q.w - 1.001), fn = Math.min(Math.max((-z - m.gn0) / q.cell, 0), q.h - 1.001), i = fx | 0, j = fn | 0, a = fx - i, b = fn - j, H = q.metres, o = j * q.w + i;
    return (H[o] * (1 - a) + H[o + 1] * a) * (1 - b) + (H[o + q.w] * (1 - a) + H[o + q.w + 1] * a) * b;
  }
  private reliefs = new Map<string, { lo: number; hi: number }>();
  /** The lowest and highest ground under a square of side `size` about a point: a mountain tile stands far from sea level. */
  private relief(cx: number, cz: number, size: number) {
    const k = `${cx},${cz},${size}`; let r = this.reliefs.get(k); if (r) return r;
    const m = this.meta, g = this.grid; r = relief(g.metres, g.w, g.h, (cx - size / 2 - m.gx0) / g.cell, (-cz - size / 2 - m.gn0) / g.cell, size / g.cell); if (!this.exact) { r.lo -= SLACK; r.hi += SLACK; } this.reliefs.set(k, r); return r;
  }
  waterInView = true; private shoreData: Uint8Array | null = null; private shoreBox = [0, 0, 1, 1, 1, 1]; private ray = new THREE.Raycaster();
  /** The open water on screen, at up to `most` of a few points tested against the shore raster; null if there is none yet. */
  private seaSeen(cam: THREE.PerspectiveCamera, most: number): { x: number; z: number }[] | null {
    const d = this.shoreData; if (!d) return null; const [x0, z0, w, h, nw, nh] = this.shoreBox, v = new THREE.Vector2(), out: { x: number; z: number }[] = [];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6 && out.length < most; i++) {
      this.ray.setFromCamera(v.set((i + 0.5) / 3 - 1, (j + 0.5) / 2 - 1), cam); const r = this.ray.ray; if (r.direction.y > -0.02) continue; const k = (U.uTide.value - r.origin.y) / r.direction.y, x = r.origin.x + r.direction.x * k, z = r.origin.z + r.direction.z * k;
      const u = Math.floor(((x - x0) / w) * nw), q = Math.floor(((z - z0) / h) * nh); if (u < 0 || q < 0 || u >= nw || q >= nh || d[q * nw + u] > 0) out.push({ x, z });
    }
    return out;
  }
  private seaInView(cam: THREE.PerspectiveCamera) { const s = this.seaSeen(cam, 1); return !s || s.length > 0; }
  /** The level the water in view is mirrored about. */
  mirror(cam: THREE.PerspectiveCamera) { return mirrorOf((POOL && this.seaSeen(cam, 99)) || [], U.uTide.value); }
  /** Scene objects for a loaded tile, hidden until chosen. */
  private build(t: Tile, d: Decoded) {
    const { head, s } = d; t.bytes = d.bytes; if (d.lines) this.ways.set(`${t.tx}_${t.ty}`, d.lines);
    const add = (o: THREE.Mesh, order: number, cast = false) => {
      o.position.set(t.cx, this.base, t.cz); o.scale.setScalar(SC); o.renderOrder = order; o.matrixAutoUpdate = false; o.updateMatrix(); o.visible = false; if (cast) { o.userData.cast = true; o.userData.depth = depthMaterial; }
      this.group.add(o); t.objs.push(o); o.updateMatrixWorld(true);
    };
    const masked = (o: THREE.Mesh, which: 'gmask' | 'bmask') => { o.onBeforeRender = (_r, _s, _c, _g, mat: any) => { if (!mat.uniforms?.uMaskLo) return; mat.uniforms.uMaskLo.value = (t as any)[which] ?? 0; mat.uniformsNeedUpdate = true; }; };
    const g_ = this.relief(t.cx, t.cz, t.kind === 'f' || t.kind === 'l' ? 4000 : 1000), Y = (g_.lo + g_.hi) / 2 + 40 - this.base, R = (t.kind === 'f' || t.kind === 'l' ? 2900 : 740) + (g_.hi - g_.lo) / 2;
    if (t.kind === 'g') {
      { const w = s.wp ? new Int16Array((s.wp.length / 4) * 3) : null; if (w) for (let i = 0, j = 0; i < s.wp.length; i += 4) { w[j++] = s.wp[i]; w[j++] = s.wp[i + 1]; w[j++] = s.wp[i + 2]; } this.lakes.set(`${t.tx}_${t.ty}`, w); }
      if (s.bp) add(new THREE.Mesh(geom(s.bp, s.ba, s.bi, R, Y), this.mats.base), 0);
      if (s.wp) { add(new THREE.Mesh(geom(s.wp, s.wa, s.wi, R, Y), this.mats.water), 4); (t as any).wet = this.wet(t); }
      if (s.op) {
        const from = streetsFrom(s.oa, s.oi), n = s.oi.length, under = geom(s.op, s.oa, s.oi, R, Y);
        if (from < n) {   // its streets, over the pavements of every tile: the same corners, drawn in two parts
          const ways = new THREE.BufferGeometry(); for (const k of ['pos4', 'attr']) ways.setAttribute(k, under.getAttribute(k)); ways.setIndex(under.getIndex()); ways.boundingSphere = under.boundingSphere!.clone();
          under.setDrawRange(0, from); ways.setDrawRange(from, n - from); add(new THREE.Mesh(ways, this.mats.overlay), 1.5);
        }
        if (from) add(new THREE.Mesh(under, this.mats.overlay), 1);
      }
      if (s.rp) add(new THREE.Mesh(geom(s.rp, s.ra, s.ri, R, Y), this.mats.overlay), 2);   // streets drawn in detail, over the pavements of every tile
      if (s.sp) add(new THREE.Mesh(geom(s.sp, s.sa, s.si, R + 500, Y), this.mats.structure), 6, true);
      if (s.hp) add(new THREE.Mesh(geom(s.hp, s.ha, s.hi, R, Y), shallowsMaterial), 10);   // the water over a beach, after the lake it lies on
    } else if (t.kind === 'f') {
      if (s.bp) { const o = new THREE.Mesh(geom(s.bp, s.ba, s.bi, R, Y), this.mats.far); masked(o, 'gmask'); add(o, 0); }
      if (s.wp) { const o = new THREE.Mesh(geom(s.wp, s.wa, s.wi, R, Y), this.mats.waterFar); masked(o, 'gmask'); add(o, 4); }
      if (s.op) { const o = new THREE.Mesh(geom(s.op, s.oa, s.oi, R, Y), this.mats.farov); masked(o, 'gmask'); add(o, 1); }
      if (s.sp) { const o = new THREE.Mesh(geom(s.sp, s.sa, s.si, R, Y), this.mats.farst); masked(o, 'gmask'); add(o, 2); } /* bridge decks: solid, or the water drawn after them would cover them */
    } else if (t.kind === 'b' || t.kind === 'm') {
      if (this.cleared.length) thin(s.p, s.i, t.kind === 'b' ? s.info : undefined, t.cx, t.cz, this.cleared);
      const o = new THREE.Mesh(geom(s.p, s.a, s.i, R + 200, Y), this.mats.bld); add(o, 7, true); if (t.kind === 'b') { t.info = s.info.slice(); t.names = head.names; } (t as any).bmesh = o; (t as any).dated = false; if (this.yearOn) void this.dated(t);
    } else if (t.kind === 'l') { const o = new THREE.Mesh(geom(s.p, s.a, s.i, R, Y), this.mats.bldFar); masked(o, 'bmask'); add(o, 7, true); (t as any).bmesh = o; (t as any).dated = false; if (this.yearOn) void this.dated(t); }
    else if (t.kind === 't') {
      // the trees somebody has listed, and the woods grown from what the tile says grows there
      if (s.t) this.stand(t, s.t, false); if (s.c && this.meta.canopy) { const n = this.stand(t, this.grow(t, s.c), true); t.bytes += n * 2; if (!this.exact) (t as any).wood = s.c; }
      for (const [kind, from, n] of s.p ? runsOf(s.p) : []) {   // what stands about the streets drawn in detail
        if (kind === 1 || kind === 2) { const k = `${t.tx}_${t.ty}`, b = this.boats.get(k) ?? []; for (let i = from; i < from + n; i++) b.push(s.p[i * 4] / 16 + t.cx, s.p[i * 4 + 2] / 16 + t.cz); this.boats.set(k, b); }
        if (!this.propGeo.has(kind)) this.propGeo.set(kind, propGeometry(kind)); const src = this.propGeo.get(kind)![0], g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', src.getAttribute('position')); g.setAttribute('anc', src.getAttribute('anc')); g.setAttribute('inst', once(new THREE.InstancedBufferAttribute(s.p.slice(from * 4, (from + n) * 4), 4, true))); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, Y - 20, 0), R);
        const o = new THREE.Mesh(g, propMaterial); o.position.set(t.cx, this.base, t.cz); o.renderOrder = 7; o.visible = false; o.matrixAutoUpdate = false; o.updateMatrix(); o.userData.cast = true; o.userData.depth = propDepth; o.userData.prop = kind; o.onBeforeRender = (_r, _s, _c, _g, mat: any) => { if (mat.uniforms?.uKind) { mat.uniforms.uKind.value = kind; mat.uniforms.uCarNear.value = o.userData.near ?? 0; mat.uniformsNeedUpdate = true; } }; this.group.add(o); t.objs.push(o); o.updateMatrixWorld(true);
        if (kind === 0) o.userData.cars = s.p.slice(from * 4, (from + n) * 4);
        if (kind === SIGNAL) { g.setAttribute('ph', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); this.posts.set(`${t.tx}_${t.ty}`, { tx: t.tx, ty: t.ty, cx: t.cx, cz: t.cz, p: s.p.slice(from * 4, (from + n) * 4), mesh: o }); }
      }
      if (s.l) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', once(new THREE.BufferAttribute(s.l, 4, true))); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, (Y - 20) / SC, 0), R / SC);
        const o = new THREE.Points(g, lampMaterial); o.position.set(t.cx, this.base, t.cz); o.scale.setScalar(SC); o.renderOrder = 30; o.visible = false; o.matrixAutoUpdate = false; o.updateMatrix(); o.userData.lamp = true; this.group.add(o); t.objs.push(o); o.updateMatrixWorld(true);
      }
    }
  }
  /** Draws one tile's trees; tells how many numbers they take. */
  private stand(t: Tile, inst: Int16Array, wild: boolean): number {
    if (!inst.length) return 0; const g_ = this.relief(t.cx, t.cz, 1000), Y = (g_.lo + g_.hi) / 2 + 40 - this.base, R = 740 + (g_.hi - g_.lo) / 2;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', this.treeGeo[0].getAttribute('position')); g.setAttribute('inst', once(new THREE.InstancedBufferAttribute(inst, 4, true))); g.instanceCount = inst.length / 4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, Y - 20, 0), R);
    const o = new THREE.Mesh(g, treeMaterial); o.position.set(t.cx, this.base, t.cz); o.renderOrder = 8; o.visible = false; o.matrixAutoUpdate = false; o.updateMatrix(); o.userData.cast = true; o.userData.depth = treeDepth; o.userData.n = inst.length / 4; o.userData.wild = wild; o.userData.fat = 1; o.onBeforeRender = (_r, _s, _c, _g, mat: any) => { if (mat.uniforms?.uFat) { mat.uniforms.uFat.value = o.userData.fat; mat.uniformsNeedUpdate = true; } }; this.group.add(o); t.objs.push(o); o.updateMatrixWorld(true);
    return inst.length;
  }
  // ---- what the traffic needs to know (live/traffic.ts)
  private ways = new Map<string, Line[]>(); private posts = new Map<string, Posts>();
  /** The middle lines of a tile's streets, metres from its middle: null where the map has no tile, undefined until it is here. */
  streets(tx: number, ty: number): Line[] | null | undefined { const k = `${tx}_${ty}`; return this.have.g?.has(k) ? this.ways.get(k) : null; }
  signalPosts(): Iterable<Posts> { return this.posts.values(); }
  /** Does the tile about a point bring signal posts of its own? undefined until that is known. */
  posted(x: number, z: number): boolean | undefined { const k = `${Math.floor(x / 1000)}_${Math.floor(-z / 1000)}`; if (!this.have.t?.has(k)) return false; return this.tiles.get('t' + k)?.state === 2 ? this.posts.has(k) : undefined; }
  /** The parked cars nearest to the eye in all their detail: a few dozen, each tile's in a mesh of its own, and left out of that of the rest. */
  private wasNear: THREE.Mesh[] = [];
  private closeUp(cp: THREE.Vector3, l: THREE.Mesh[]) {
    let R = 85; const d2 = (o: THREE.Mesh, p: Int16Array, i: number) => (p[i] / 16 + o.position.x - cp.x) ** 2 + (p[i + 1] / 16 + o.position.y - cp.y) ** 2 + (p[i + 2] / 16 + o.position.z - cp.z) ** 2;
    for (;;) { let n = 0; for (const o of l) { const p = o.userData.cars as Int16Array; for (let i = 0; i < p.length; i += 4) if (d2(o, p, i) < R * R) n++; } if (n <= 60 || R < 12) break; R *= 0.82; }
    for (const o of l) {
      const p = o.userData.cars as Int16Array, u: number[] = []; for (let i = 0; i < p.length; i += 4) if (d2(o, p, i) < (R + 1) ** 2) u.push(p[i], p[i + 1], p[i + 2], p[i + 3]); let c = o.userData.close as THREE.Mesh | undefined; o.userData.near = u.length ? R : 0; if (!u.length) { if (c) c.visible = false; continue; }
      if (!c) { const g = new THREE.InstancedBufferGeometry(), src = this.propGeo.get(0)![0]; g.setAttribute('position', src.getAttribute('position')); g.setAttribute('anc', src.getAttribute('anc')); g.setAttribute('inst', new THREE.InstancedBufferAttribute(new Int16Array(256 * 4), 4, true).setUsage(THREE.DynamicDrawUsage)); c = new THREE.Mesh(g, propMaterial); c.position.copy(o.position); c.frustumCulled = false; c.renderOrder = 7; c.matrixAutoUpdate = false; c.updateMatrix(); c.updateMatrixWorld(true); c.onBeforeRender = (_r, _s, _c, _g, mat: any) => { if (mat.uniforms?.uKind) { mat.uniforms.uKind.value = 0; mat.uniforms.uCarNear.value = 0; mat.uniformsNeedUpdate = true; } }; o.userData.close = c; this.group.add(c); /* beside it, not in it: what is in a mesh is drawn with it into the shadows */ }
      const g = c.geometry as THREE.InstancedBufferGeometry, a = g.getAttribute('inst') as THREE.InstancedBufferAttribute, n = Math.min(1024, u.length); (a.array as Int16Array).set(u.slice(0, n)); a.needsUpdate = true; g.instanceCount = n / 4; c.visible = true;
    }
  }
  private grow(t: Tile, grid: Uint8Array) { return plant(grid, this.meta.canopy!, t.cx, t.cz, (x, z) => this.height(x, z), this.base); }
  /** The woods of a tile again, on the exact ground. */
  private replant(t: Tile) {
    const grid = (t as any).wood as Uint8Array | undefined; delete (t as any).wood; if (!grid || t.state !== 2) return;
    t.objs = t.objs.filter((o) => { if (!o.userData.wild) return true; this.group.remove(o); (o as THREE.Mesh).geometry.dispose(); return false; }); this.stand(t, this.grow(t, grid), true);
  }
  private wet(t: Tile) { return Math.abs(this.height(t.cx, t.cz) - 2 - U.uTide.value) < 6; }
  // What is moored on the water is drawn by others (live/docks.ts): they ask how high a tile draws its inland water, and which boats it has already
  private lakes = new Map<string, Int16Array | null>(); private boats = new Map<string, number[]>();
  /** The height of the inland water drawn nearest to a point: null where that is none within `near` metres, undefined until the ground there has come. */
  water(x: number, z: number, near = 80): number | null | undefined {
    const tx = Math.floor(x / 1000), ty = Math.floor(-z / 1000), w = this.lakes.get(`${tx}_${ty}`); if (!w) return w; const u = (x - tx * 1000 - 500) * 16, v = (z + ty * 1000 + 500) * 16; let d = (near * 16) ** 2, y: number | null = null;
    for (let i = 0; i < w.length; i += 3) { const q = (w[i] - u) ** 2 + (w[i + 2] - v) ** 2; if (q < d) { d = q; y = w[i + 1]; } } return y === null ? null : y / 16 + this.base;
  }
  /** Is a point on one of the big lakes? They are in the shore raster (4 is 28 m from land). */
  onBig(x: number, z: number): boolean { const d = this.shoreData, [x0, z0, w, h, nw, nh] = this.shoreBox, i = Math.floor(((x - x0) / w) * nw), j = Math.floor(((z - z0) / h) * nh); if (!d) throw new Error('no shore'); return i >= 0 && j >= 0 && i < nw && j < nh && d[j * nw + i] >= 4; }
  /** Is a point on open water? The big lakes are in the shore raster; the others are asked of the tile there, which is read for it. */
  async onWater(x: number, z: number): Promise<boolean> {
    if (this.onBig(x, z)) return true;
    const tx = Math.floor(x / 1000), ty = Math.floor(-z / 1000), k = `${tx}_${ty}`; if (!this.have.g?.has(k)) return false;
    const { s } = await this.decode(`/city/g/${k}.bin?v=${this.version}`); return !!s.wp && inside(s.wp, s.wi, (x - tx * 1000 - 500) * 16, (z + ty * 1000 + 500) * 16);
  }
  /** the inland water of the tiles that were asked of last: a line that is measured asks for all of them again with each point */
  private pools = new Map<string, Promise<{ wp: Int16Array; wi: ArrayLike<number> } | null>>();
  private pool(k: string) {
    let p = this.pools.get(k); if (p) return p; p = this.decode(`/city/g/${k}.bin?v=${this.version}`).then(({ s }) => (s.wp ? { wp: s.wp.slice(), wi: s.wi.slice() } : null)); p.catch(() => this.pools.delete(k));
    if (this.pools.size >= 200) this.pools.delete(this.pools.keys().next().value!); this.pools.set(k, p); return p;
  }
  /** The same for many points: false on land, true on the big lakes, and on other water the height at which its tile draws it. Each tile is read once, six at a time. */
  async onWaterAll(l: { x: number; z: number }[]): Promise<(boolean | number)[]> {
    const out: (boolean | number)[] = l.map(() => false), by = new Map<string, number[]>(), d = this.shoreData, [x0, z0, w, h, nw, nh] = this.shoreBox; if (!d) throw new Error('no shore');
    l.forEach(({ x, z }, n) => { const i = Math.floor(((x - x0) / w) * nw), j = Math.floor(((z - z0) / h) * nh); if (i >= 0 && j >= 0 && i < nw && j < nh && d[j * nw + i] >= 4) { out[n] = true; return; } const k = `${Math.floor(x / 1000)}_${Math.floor(-z / 1000)}`; if (this.have.g?.has(k)) (by.get(k) ?? by.set(k, []).get(k)!).push(n); });
    const todo = [...by]; await Promise.all(Array.from({ length: 6 }, async () => { for (let q; (q = todo.pop()); ) { const [k, at] = q, [tx, ty] = k.split('_').map(Number), w = await this.pool(k); if (w) for (const n of at) { const u = (l[n].x - tx * 1000 - 500) * 16, v = (l[n].z + ty * 1000 + 500) * 16; if (!inside(w.wp, w.wi, u, v)) continue; let d = Infinity, y = 0; for (let i = 0; i < w.wp.length; i += 4) { const q = (w.wp[i] - u) ** 2 + (w.wp[i + 2] - v) ** 2; if (q < d) { d = q; y = w.wp[i + 1]; } } out[n] = y / 16 + this.base; } } })); return out;
  }
  /** The boats a tile brings with it, as x, z, x, z. */
  moored(tx: number, ty: number): number[] { return this.boats.get(`${tx}_${ty}`) ?? []; }
  private get(kind: string, tx: number, ty: number): Tile | null {
    const k = `${tx}_${ty}`; if (!this.have[kind]?.has(k)) return null;
    const key = kind + k; let t = this.tiles.get(key);
    if (!t) { const S = kind === 'f' || kind === 'l' ? 4000 : 1000; t = { key, kind, tx, ty, cx: tx * S + S / 2, cz: -(ty * S + S / 2), state: 0, objs: [], used: 0, bytes: 0, wantT: 0, fails: 0 }; this.tiles.set(key, t); }
    return t;
  }
  private want(t: Tile | null, pri: number) { if (!t) return; t.used = this.frame; t.wantT = pri; if (t.state === 0) { t.state = 1; this.queue.push(t); } }
  private pump() {
    if (this.queue.length > 1) this.queue.sort((a, b) => a.wantT - b.wantT);
    while (this.inflight < 10 && this.queue.length) {
      const t = this.queue.shift()!;
      if (this.frame - t.used > 90) { t.state = 0; continue; }
      this.inflight++;
      this.decode(`/city/${t.kind}/${t.tx}_${t.ty}.bin?v=${this.version}`)
        .then((d) => this.ready.push(() => { this.build(t, d); t.state = 2; this.built++; }))
        .catch(() => { t.fails++; setTimeout(() => { t.state = 0; }, Math.min(30000, 1000 * 2 ** t.fails)); })
        .finally(() => { this.inflight--; });
    }
  }
  private show(t: Tile | null, on: boolean) { if (t && t.state === 2) for (const o of t.objs) o.visible = on; }

  /** The shading of the fine ground nearest to what is looked at: one piece at a time, for a city with several. */
  private fineNear(focus: THREE.Vector3) {
    let best = this.finer[0], d = Infinity; for (const f of this.finer) { const e = Math.hypot(Math.max(f.at.m.x0 - focus.x, 0, focus.x - f.at.x1), Math.max(f.at.m.n0 + focus.z, 0, -focus.z - f.at.n1)); if (e < d) { d = e; best = f; } }
    if (best && U.uFine.value !== best.tex) { U.uFine.value = best.tex; U.uFineBox.value.set(...best.at.box()); U.uCover.value = best.cover; U.uCoverBox.value.set(...best.box); }
  }
  /** Choose levels for this frame. `dist` is camera distance to each tile in metres. */
  update(cam: THREE.PerspectiveCamera, frustum: THREE.Frustum, focus: THREE.Vector3, budgetMs = 5) {
    this.frame++; this.fineNear(focus); this.due.shift()?.(); if (!this.exact && !this.asked && (this.loadedOnce || performance.now() - this.began > 60e3)) void this.rest();
    const end = performance.now() + budgetMs; while (this.ready.length && performance.now() < end) this.ready.shift()!();
    const pxScale = Math.tan((cam.fov * Math.PI) / 360) * 2, q = this.quality, sph = new THREE.Sphere();
    const NEAR_G = (3300 * q) / pxScale, FULL = (2100 * q) / pxScale, MID = (6400 * q) / pxScale, TREE = (2700 * q) / pxScale, TREE1 = (1000 * q) / pxScale, PROP = (1500 * q) / pxScale; let water = false;
    for (const t of this.tiles.values()) if (t.state === 2) for (const o of t.objs) o.visible = false;
    const gmask = new Map<string, number>(), bmask = new Map<string, number>(); this.casters.length = 0; this.lights.length = 0;
    const cp = cam.position; let miss = 0; U.uTreeFar.value = this.treesOn && this.showTrees ? TREE : 1; const woods: THREE.Mesh[] = [], near: THREE.Mesh[] = [], eye = cp.distanceTo(focus); let stems = 0;
    const X0 = this.meta.gx0 / 1000, X1 = X0 + (this.meta.gw - 1) / 32, Y0 = this.meta.gn0 / 1000, Y1 = Y0 + (this.meta.gh - 1) / 32;
    // near tiles in a window around the focus
    const reach = Math.ceil(Math.min(MID, cp.distanceTo(focus) * 2.2) / 1000) + 1, fx = Math.floor(focus.x / 1000), fy = Math.floor(-focus.z / 1000), rr = Math.min(reach, 20);
    for (let ty = Math.max(Y0, fy - rr); ty <= Math.min(Y1 - 1, fy + rr); ty++) for (let tx = Math.max(X0, fx - rr); tx <= Math.min(X1 - 1, fx + rr); tx++) {
      const cx = tx * 1000 + 500, cz = -(ty * 1000 + 500), g_ = this.relief(cx, cz, 1000), gy = (g_.lo + g_.hi) / 2, up = (g_.hi - g_.lo) / 2, d = Math.max(1, Math.hypot(cp.x - cx, Math.max(0, cp.y - gy), cp.z - cz) - 500);
      if (d > MID) continue;
      sph.center.set(cx, gy + 60, cz); sph.radius = 800 + up; const vis = frustum.intersectsSphere(sph); sph.radius = 1500 + up; const nearVis = vis || frustum.intersectsSphere(sph);
      if (!nearVis) continue;
      const pk = `${Math.floor(tx / 4)}_${Math.floor(ty / 4)}`, bit = 2 ** ((((ty % 4) + 4) % 4) * 4 + (((tx % 4) + 4) % 4)), pri = d + (vis ? 0 : 1e5);
      if (d < NEAR_G) { const g = this.get('g', tx, ty); if (g) { this.want(g, pri); if (g.state === 2) { if (vis) { this.show(g, true); if ((g as any).wet) water = true; } gmask.set(pk, (gmask.get(pk) ?? 0) + bit); } else if (vis) miss++; } }
      const full = d < FULL, b = full ? this.get('b', tx, ty) : null, m = this.get('m', tx, ty); this.want(b, pri + 50); let shown: Tile | null = null;
      if (b && b.state === 2) shown = b; else { this.want(m, pri + 20); if (m && m.state === 2) shown = m; else if (full === false) { const b2 = this.tiles.get(`b${tx}_${ty}`); if (b2?.state === 2) shown = b2; } if (vis && (full ? b : m && !shown)) miss++; }
      if (shown) { shown.used = this.frame; bmask.set(pk, (bmask.get(pk) ?? 0) + bit); for (const o of shown.objs) { o.visible = vis; this.casters.push(o); } }
      const gt = this.tiles.get(`g${tx}_${ty}`); if (gt?.state === 2 && d < NEAR_G) for (const o of gt.objs) if (o.userData.cast) this.casters.push(o);
      if (d < TREE && this.showTrees) { const t = this.get('t', tx, ty); this.want(t, pri + 400); if (t?.state === 2) for (const o of t.objs) { if (o.userData.lamp) { o.visible = vis && U.uLamps.value > 0.02; if (U.uLamps.value > 0.02) this.lights.push(o); } else if (o.userData.prop !== undefined) {
        const k = o.userData.prop as number, far = d > PROP * REACH[k]; o.visible = vis && !far; if (far) continue; const g = (o as THREE.Mesh).geometry as THREE.InstancedBufferGeometry, src = this.propGeo.get(k)![k ? (d < PROP * 0.25 ? 0 : 1) : d < PROP * 0.25 && eye < 420 * q ? 1 : 2]; if (!k && vis && eye < 500 && d < 100) near.push(o as THREE.Mesh); if (g.getAttribute('position') !== src.getAttribute('position')) { g.setAttribute('position', src.getAttribute('position')); g.setAttribute('anc', src.getAttribute('anc')); } if (d < PROP * 0.5) this.casters.push(o);
      } else { o.visible = vis && this.treesOn; if (!this.treesOn) continue; const g = (o as THREE.Mesh).geometry as THREE.InstancedBufferGeometry, wild = !!o.userData.wild, src = this.treeGeo[d < TREE1 * (wild ? 0.4 : 1) ? 0 : 1].getAttribute('position'); if (g.getAttribute('position') !== src) g.setAttribute('position', src); const k = Math.min(1, Math.max(0.22, 1.25 - d / TREE)); g.instanceCount = Math.round(o.userData.n * k * (0.4 + 0.6 * Math.min(1, q))); o.userData.fat = 1; if (wild) { woods.push(o as THREE.Mesh); if (vis) stems += g.instanceCount; } if (d < TREE * (wild ? 0.4 : 0.6)) this.casters.push(o); } } }
    }
    for (const o of this.wasNear) if (!near.includes(o)) { o.userData.near = 0; if (o.userData.close) o.userData.close.visible = false; } if (near.length) this.closeUp(cp, near); this.wasNear = near;
    // a view over forest holds hundreds of thousands of trees: draw as many as the machine can, and those stouter, so the woods stay as dark
    { const cap = 150000 * q * q, k = Math.min(1, cap / Math.max(1, stems)); for (const o of woods) { const g = o.geometry as THREE.InstancedBufferGeometry; g.instanceCount = Math.round(g.instanceCount * k); o.userData.fat = Math.min(1.55, Math.sqrt(o.userData.n / Math.max(1, g.instanceCount))); } }
    for (const kind of ['f', 'l'] as const) for (const k of this.have[kind] ?? []) {
      const [tx, ty] = k.split('_').map(Number), cx = tx * 4000 + 2000, cz = -(ty * 4000 + 2000), g_ = this.relief(cx, cz, 4000), gy = (g_.lo + g_.hi) / 2; sph.center.set(cx, gy + 60, cz); sph.radius = 3000 + (g_.hi - g_.lo) / 2;
      const full = (kind === 'f' ? gmask : bmask).get(k) ?? 0; if (!frustum.intersectsSphere(sph)) continue;
      const d = Math.hypot(cp.x - cx, Math.max(0, cp.y - gy), cp.z - cz), t = this.get(kind, tx, ty)!; this.want(t, d * 0.5 + (kind === 'l' ? 3000 : 0)); (t as any).gmask = (t as any).bmask = full;
      if (t.state === 2 && full < 65535) { for (const o of t.objs) { o.visible = true; if (kind === 'l' && d < MID * 1.6) this.casters.push(o); } } else if (t.state !== 2) miss++;
    }
    // Distant terrain and skyline are small. Once the first view is in, fetch all of it so no flight ever outruns the ground.
    if (this.loadedOnce && !this.resting && q >= 0.7 && this.queue.length === 0 && this.inflight < 3) for (const kind of ['f', 'l'] as const) { let n = 0; for (const k of this.have[kind]) { const [tx, ty] = k.split('_').map(Number), t = this.get(kind, tx, ty)!; if (t.state === 0 && n++ < 2) this.want(t, 9e5); else if (t.state !== 0) t.used = this.frame; } }
    this.waterInView = water || this.seaInView(cam);
    this.pending = miss + this.ready.length; if (!this.loadedOnce && miss === 0 && this.frame > 5) this.loadedOnce = true;
    this.pump(); if (this.frame % 120 === 0) this.evict();
    this.sea.position.set(0, Math.max(U.uTide.value, this.outWater), 0);
    treeUniforms.uKeep.value = 1;
  }
  private evict() {
    const list = [...this.tiles.values()].filter((t) => t.state === 2 && t.kind !== 'f' && t.kind !== 'l').sort((a, b) => a.used - b.used); let bytes = list.reduce((s, t) => s + t.bytes, 0); const cap = this.budget * Math.min(1, this.quality);
    for (const t of list) { if (bytes < cap || this.frame - t.used < 240) break; bytes -= t.bytes; this.drop(t); if (t.kind === 'g') { this.lakes.delete(`${t.tx}_${t.ty}`); this.ways.delete(`${t.tx}_${t.ty}`); } if (t.kind === 't') { this.boats.delete(`${t.tx}_${t.ty}`); this.posts.delete(`${t.tx}_${t.ty}`); } }
  }
  /** March a ray through building boxes of loaded tiles. Returns the first building hit; its id is the tile and the record's place in it. */
  // ---- the city in a chosen year. A city may bake, beside its tiles, the year of the building each vertex belongs to
  // (years/meta.json and years/<kind>/<tx>_<ty>.bin, runs of [count, year] as uint16 pairs). Nothing is fetched until asked for.
  private yearOn = false; private yearMeta: { v: string; from: number; to: number; tiles: Record<string, string[]> } | null | undefined; private yearHas = new Set<string>();
  /** The span of years this city can show, or null when it has none baked. */
  async yearSpan(): Promise<{ from: number; to: number } | null> {
    if (this.yearMeta === undefined) { try { const r = await fetch('/city/years/meta.json', { priority: 'low' }); this.yearMeta = r.ok ? await r.json() : null; } catch { this.yearMeta = null; } for (const [k, l] of Object.entries(this.yearMeta?.tiles ?? {})) for (const key of l) this.yearHas.add(k + key); }
    return this.yearMeta ? { from: this.yearMeta.from, to: this.yearMeta.to } : null;
  }
  /** Show only what stood in a year; null for the city as it is. Buildings of unknown age always show. */
  async showYear(y: number | null) {
    if (y != null && !(await this.yearSpan())) return; U.uYear.value = y ?? 9999; if (y == null || this.yearOn) return;
    this.yearOn = true; for (const t of this.tiles.values()) if ((t as any).bmesh) void this.dated(t);
  }
  private async dated(t: Tile) {
    const m = (t as any).bmesh as THREE.Mesh | undefined, key = `${t.tx}_${t.ty}`; if (!m || (t as any).dated || !this.yearHas.has(t.kind + key)) return; (t as any).dated = true;
    try {
      const r = await fetch(`/city/years/${t.kind}/${key}.bin?v=${this.yearMeta!.v}`); if (!r.ok) return; const runs = new Uint16Array(await r.arrayBuffer()), n = m.geometry.getAttribute('pos4')?.count ?? 0, a = new Uint8Array(n * 4); let v = 0;
      for (let i = 0; i + 1 < runs.length && v < n; i += 2) { const y = runs[i + 1], end = Math.min(n, v + runs[i]); if (y) for (; v < end; v++) { a[v * 4] = y & 255; a[v * 4 + 1] = y >> 8; } else v = end; }
      if ((t as any).bmesh === m) m.geometry.setAttribute('yr4', once(new THREE.BufferAttribute(a, 4, true)));
    } catch { (t as any).dated = false; }
  }
  pick(ray: THREE.Ray): { id: string; name: string; x: number; z: number; base: number; top: number; box: [number, number, number, number]; point: THREE.Vector3 } | null {
    // A few models are whole complexes or bridges, with boxes hundreds of metres wide that a ray enters long before it
    // reaches anything. One of those is only the answer when no ordinary building is hit.
    let best: any = null, bt = Infinity, wide: any = null, wt = Infinity; const o = ray.origin, d = ray.direction;
    for (const t of this.tiles.values()) {
      if (!t.info || t.state !== 2 || this.frame - t.used > 5) continue;
      const g_ = this.relief(t.cx, t.cz, 1000), hit = new THREE.Sphere(new THREE.Vector3(t.cx, (g_.lo + g_.hi) / 2 + 60, t.cz), 820 + (g_.hi - g_.lo) / 2); if (!ray.intersectsSphere(hit)) continue;
      const I = t.info; for (let k = 0; k < I.length; k += 7) {
        const x0 = t.cx + I[k] / 4, z1 = t.cz - I[k + 1] / 4, x1 = t.cx + I[k + 2] / 4, z0 = t.cz - I[k + 3] / 4, y0 = I[k + 4] / 4, y1 = I[k + 5] / 4; const big = x1 - x0 > 250 || z0 - z1 > 250 || z1 - z0 > 250; let lo = 0, hi = big ? wt : bt;
        let a = (x0 - o.x) / d.x, b = (x1 - o.x) / d.x; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); a = (z0 - o.z) / d.z; b = (z1 - o.z) / d.z; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); a = (y0 - o.y) / d.y; b = (y1 - o.y) / d.y; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b));
        if (big) { if (lo <= hi && lo < wt) { wt = lo; wide = { id: `${t.key}:${k / 7}`, name: t.names?.[I[k + 6]] ?? '', x: (x0 + x1) / 2, z: (z0 + z1) / 2, base: y0, top: y1, box: [x0, z0, x1, z1], point: o.clone().addScaledVector(d, lo) }; } continue; }
        if (lo <= hi && lo < bt) { bt = lo; best = { id: `${t.key}:${k / 7}`, name: t.names?.[I[k + 6]] ?? '', x: (x0 + x1) / 2, z: (z0 + z1) / 2, base: y0, top: y1, box: [x0, z0, x1, z1], point: o.clone().addScaledVector(d, lo) }; }
      }
    }
    return best ?? wide;
  }
  /** Where a ray meets the ground (or water). */
  ground(ray: THREE.Ray, out = new THREE.Vector3()): THREE.Vector3 | null {
    if (ray.direction.y > -0.01) return null;
    const o = ray.origin, d = ray.direction, t = meetGround((x, z) => Math.max(0, this.height(x, z)), [o.x, o.y, o.z], [d.x, d.y, d.z], this.top); return out.copy(o).addScaledVector(d, t);
  }
  stats() { let n = 0, b = 0; for (const t of this.tiles.values()) if (t.state === 2) { n++; b += t.bytes; } return { tiles: n, mb: Math.round(b / 1e6), queue: this.queue.length, pending: this.pending }; }
}
