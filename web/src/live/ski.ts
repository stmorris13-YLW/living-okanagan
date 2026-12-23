import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from '../engine/env.ts';
import type { Engine } from '../engine/engine.ts';
import { CITY, type City } from '../../../shared/city.ts';

/**
 * A ski hill: its lifts, with chairs going round, and its runs in the colours of the trail map. Where the lifts stand, what
 * they carry and most of their ride times are mapped (OpenStreetMap, by way of tools/bake/ski.py). No lift company publishes
 * which are turning at this minute, so the chairs move by the hours in city.json "ski" and are marked simulated.
 */
export interface Lift { n: string; k: string; s: number; /** metres a second */ v: number; /** metres between chairs */ gap: number; /** [x, north, ground], from the bottom up */ p: [number, number, number][]; /** [metres along, height] of each tower */ t: [number, number][]; timed: boolean }
export interface Run { n: string; /** 1 easiest to 4 experts only */ d: number; g: number; l: number; a: number; p: number[] }
export interface SkiFile { lifts: Lift[]; runs: Run[] }
export const GRADE = ['', 'easiest', 'more difficult', 'most difficult', 'experts only'], GRADE_COLOR = ['#8a8f96', '#2f9a4c', '#2a74c9', '#2b2e34', '#2b2e34'];
const KIND: Record<string, string> = { gondola: 'Gondola', cable_car: 'Cable car', chair_lift: 'Chair lift', mixed_lift: 'Chair and gondola lift', 't-bar': 'T-bar', 'j-bar': 'J-bar', drag_lift: 'Drag lift', platter: 'Platter lift', rope_tow: 'Rope tow', magic_carpet: 'Magic carpet' };
export const liftKind = (l: Lift) => (KIND[l.k] ?? 'Lift') + (l.s > 1 && l.k !== 't-bar' ? `, ${l.s} seats` : '');
const GROUND = new Set(['magic_carpet', 'rope_tow']), /** half the way between the two ropes */ HALF = 3;

/** Does a lift turn at this moment? By its city's season and hours; one without a name, or none given for the city, stands still. */
export function turning(l: Lift, ms: number, ski: City['ski'] | null = CITY.ski, tz = CITY.tz): boolean {
  if (!ski || !l.n) return false;
  const f = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(ms).map((p) => [p.type, p.value])), day = `${f.year}-${f.month}-${f.day}`, h = +f.hour + +f.minute / 60;
  if (day < ski.season[0] || day > ski.season[1]) return false; const [a, b] = ski.lifts?.[l.n] ?? ski.hours; return h >= a && h < b;
}

/** Is this lift part of the ski hill: does a run pass within 300 m of either end? Another kind of lift (a sightseeing gondola) does not keep a ski hill's hours. */
export function onHill(l: Lift, runs: Run[]): boolean {
  const ends = [l.p[0], l.p[l.p.length - 1]]; return runs.some((r) => { for (let i = 0; i + 1 < r.p.length; i += 2) for (const e of ends) if (Math.hypot(r.p[i] - e[0], r.p[i + 1] - e[1]) < 300) return true; return false; });
}

/** A lift's rope: points every few metres, hung from tower to tower with a little sag and never into the snow. */
export function rope(l: Lift): { s: number[]; x: number[]; y: number[]; z: number[]; length: number; towers: [number, number, number, number][] } {
  const S = [0]; for (let i = 1; i < l.p.length; i++) S.push(S[i - 1] + Math.hypot(l.p[i][0] - l.p[i - 1][0], l.p[i][1] - l.p[i - 1][1])); const L = S[S.length - 1];
  const at = (s: number, k: 0 | 1 | 2) => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const f = Math.min(1, Math.max(0, (s - S[i - 1]) / Math.max(1e-6, S[i] - S[i - 1]))); return l.p[i - 1][k] + (l.p[i][k] - l.p[i - 1][k]) * f; };
  const low = GROUND.has(l.k), end = low ? 0.5 : l.k === 'gondola' || l.k === 'cable_car' ? 5 : 4, sup: [number, number][] = low ? [[0, at(0, 2) + end], [L, at(L, 2) + end]] : [[0, at(0, 2) + end], ...l.t.map(([s, h]): [number, number] => [s, at(s, 2) + h]), [L, at(L, 2) + end]];
  const out = { s: [] as number[], x: [] as number[], y: [] as number[], z: [] as number[], length: L, towers: l.t.map(([s, h]): [number, number, number, number] => [at(s, 0), at(s, 2), -at(s, 1), h]) };
  for (let j = 0; j + 1 < sup.length; j++) {
    const [a, u] = sup[j], [b, v] = sup[j + 1], n = Math.max(1, Math.ceil((b - a) / 12));
    for (let i = j ? 1 : 0; i <= n; i++) { const f = i / n, s = a + (b - a) * f, g = at(s, 2), y = low ? g + end : Math.max(g + 3.5, u + (v - u) * f - 4 * f * (1 - f) * Math.min(6, (b - a) * 0.022)); out.s.push(s); out.x.push(at(s, 0)); out.y.push(y); out.z.push(-at(s, 1)); }
  }
  return out;
}
/** Where on its loop a chair is after going `u` metres round: metres along the rope, and whether it is on the way up. */
export function onLoop(u: number, L: number): { s: number; up: boolean } { const v = ((u % (2 * L)) + 2 * L) % (2 * L); return v < L ? { s: v, up: true } : { s: 2 * L - v, up: false }; }

/** boxes [x, y, z, width, height, depth, shade], as triangles with their shade */
function boxes(list: number[][]): THREE.BufferGeometry {
  const P: number[] = [], N: number[] = [], S: number[] = [];
  for (const [x, y, z, w, h, d, s] of list) { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.getAttribute('position'), n = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); S.push(s); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('shade', new THREE.Float32BufferAttribute(S, 1)); return g;
}
// each hangs from the rope at y 0 and faces along x; shade: 0 dark steel, 1 the lift's colour, 2 glass, 3 light panel lit at night
const seat = (n: number) => boxes([[0, -1.6, 0, 0.12, 3.2, 0.12, 0], [0, -3.3, 0, 0.5, 0.14, 0.55 * n + 0.2, 1], [-0.32, -2.9, 0, 0.1, 0.8, 0.55 * n + 0.2, 1], [0.25, -2.75, 0, 0.06, 0.06, 0.55 * n + 0.2, 0]]);
const SHAPES: Record<string, () => THREE.BufferGeometry> = {
  cabin: () => boxes([[0, -0.9, 0, 0.14, 1.8, 0.14, 0], [0, -2.9, 0, 2.1, 1.1, 2.2, 1], [0, -2.0, 0, 2.0, 0.9, 2.1, 2], [0, -1.5, 0, 2.1, 0.16, 2.2, 1]]), seat2: () => seat(2), seat4: () => seat(4), seat6: () => seat(6), bar: () => boxes([[0, -1.7, 0, 0.07, 3.4, 0.07, 0], [0, -3.4, 0, 0.1, 0.1, 1.1, 1]]),
};
const shapeOf = (l: Lift) => (GROUND.has(l.k) ? null : l.k === 'gondola' || l.k === 'cable_car' ? 'cabin' : /bar|drag|platter/.test(l.k) ? 'bar' : l.s >= 6 ? 'seat6' : l.s >= 3 ? 'seat4' : 'seat2');

const VERT = COMMON_VERT + /* glsl */ `
attribute float shade; attribute vec4 iPos; attribute vec4 iSize; varying vec3 vW,vN; varying float vS; uniform float uMin,uPx;
// iPos: place and bearing; iSize: scale along x, y, z, and a colour number. Something a few metres wide is kept at least uMin pixels wide from afar
void main(){ float c=cos(iPos.w), s=sin(iPos.w); vec3 p=position*iSize.xyz; float d=length((viewMatrix*vec4(iPos.xyz,1.)).xyz); p*=max(1.,min(4.,uMin*uPx*d/2.2)); p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z); vec4 w=vec4(iPos.xyz+p,1.); vW=w.xyz; vN=vec3(c*normal.x-s*normal.z,normal.y,s*normal.x+c*normal.z); vS=shade+iSize.w*10.; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = COMMON_FRAG + /* glsl */ `
varying vec3 vW,vN; varying float vS;
void main(){ REFLCLIP float k=floor(vS/10.+.01), s=vS-k*10.; vec3 own=k<.5?vec3(.16,.18,.20):k<1.5?vec3(.62,.09,.07):k<2.5?vec3(.07,.20,.42):vec3(.60,.61,.62); vec3 N=normalize(vN);
  vec3 a=s<.5?vec3(.20,.215,.23):s<1.5?own:s<2.5?vec3(.09,.12,.15):vec3(.40,.38,.35); a=mix(a,vec3(.86,.89,.93),hides(snowDepth(vW.y),.02)*smoothstep(.6,.9,N.y)*.85);
  vec3 c=lit(a,N,vW,.9); if(s>1.5) c+=vec3(1.,.74,.42)*uLamps*(s>2.5?.55:.35); if(uXray>.01) c=mix(c,c*.3,uXray); gl_FragColor=vec4(fog(c,vW,cameraPosition),1.); }`;
const material = (min: number) => new THREE.ShaderMaterial({ uniforms: { ...U, uMin: { value: min } }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
function instanced(geo: THREE.BufferGeometry, n: number, min: number): { mesh: THREE.Mesh; pos: Float32Array; size: Float32Array; touch: () => void } {
  const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'shade']) g.setAttribute(k, geo.getAttribute(k)); const pos = new Float32Array(n * 4), size = new Float32Array(n * 4), a = new THREE.InstancedBufferAttribute(pos, 4), b = new THREE.InstancedBufferAttribute(size, 4); a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iPos', a); g.setAttribute('iSize', b); g.instanceCount = n; const mesh = new THREE.Mesh(g, material(min)); mesh.frustumCulled = false; mesh.renderOrder = 7; return { mesh, pos, size, touch: () => { a.needsUpdate = true; } };
}

interface Rig { l: Lift; r: ReturnType<typeof rope>; n: number; first: number; set: ReturnType<typeof instanced>; go: number; round: number }
export class Ski {
  group = new THREE.Group(); private lines = new THREE.Group(); private rigs: Rig[] = []; private mid = new THREE.Vector3(); private reach = 0; file!: SkiFile;
  constructor(private en: Engine, private now: () => number, private on: () => { lifts: boolean; runs: boolean }) { this.group.visible = this.lines.visible = false; en.scene.add(this.group, this.lines); }
  async load(): Promise<SkiFile | null> {
    if (!this.en.city.meta?.ski) return null;
    try { const r = await fetch('/city/ski.json?v=' + this.en.city.version, { priority: 'low' }); if (!r.ok) return null; this.file = await r.json(); } catch { return null; }
    this.build(); return this.file;
  }
  private build() {
    const groups = new Map<string, { l: Lift; r: ReturnType<typeof rope>; n: number }[]>(), towers: number[][] = [], ends: number[][] = [], P: number[] = [], box = new THREE.Box3();
    for (const l of this.file.lifts) {
      const r = rope(l), k = shapeOf(l), n = k && l.n && (onHill(l, this.file.runs) || CITY.ski?.lifts?.[l.n]) ? Math.max(2, Math.round((2 * r.length) / l.gap)) : 0; if (k && n) groups.set(k, [...(groups.get(k) ?? []), { l, r, n }]);
      const head = (i: number) => { const a = Math.max(0, i - 1), b = Math.min(r.x.length - 1, i + 1), dx = r.x[b] - r.x[a], dz = r.z[b] - r.z[a], d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; }, low = GROUND.has(l.k), half = low ? 0.5 : /bar|drag|platter/.test(l.k) ? 1.6 : HALF;
      for (let i = 0; i + 1 < r.x.length; i++) { const [ax, az] = head(i), [bx, bz] = head(i + 1); for (const s of low && l.k === 'rope_tow' ? [1] : [1, -1]) P.push(r.x[i] - az * half * s, r.y[i], r.z[i] + ax * half * s, r.x[i + 1] - bz * half * s, r.y[i + 1], r.z[i + 1] + bx * half * s); }
      for (const [x, g, z, h] of r.towers) { let i = 0, d = Infinity; for (let j = 0; j < r.x.length; j++) { const e = Math.hypot(r.x[j] - x, r.z[j] - z); if (e < d) { d = e; i = j; } } const [dx, dz] = head(i); towers.push([x, g, z, Math.atan2(dz, dx), 1, h, 1, 3]); }
      if (!low) for (const i of [0, r.x.length - 1]) { const [dx, dz] = head(i), big = l.k === 'gondola' ? 1.5 : /bar|drag|platter/.test(l.k) ? 0.4 : l.gap > 25 ? 1.2 : 0.8; ends.push([r.x[i], this.en.city.height(r.x[i], r.z[i]), r.z[i], Math.atan2(dz, dx), big, big, big, 0]); }
      if (l.n) for (const i of [0, r.x.length - 1]) box.expandByPoint(new THREE.Vector3(r.x[i], r.y[i], r.z[i]));
    }
    for (const [k, list] of groups) {
      const set = instanced(SHAPES[k](), list.reduce((s, q) => s + q.n, 0), k === 'cabin' ? 2.2 : 1.6); let first = 0;
      list.forEach((q, i) => { for (let j = 0; j < q.n; j++) set.size.set([1, 1, 1, k === 'cabin' ? 1 : i % 2 ? 2 : 0], (first + j) * 4); this.rigs.push({ ...q, first, set, go: 0, round: 0 }); first += q.n; }); this.group.add(set.mesh);
    }
    const put = (geo: THREE.BufferGeometry, rows: number[][], min: number) => { if (!rows.length) return; const s = instanced(geo, rows.length, min); rows.forEach((r, i) => { s.pos.set(r.slice(0, 4), i * 4); s.size.set(r.slice(4), i * 4); }); this.group.add(s.mesh); };
    put(boxes([[0, 0.5, 0, 0.7, 1, 0.7, 1], [0, 1, 0, 0.5, 0.06, 7.2, 1], [0, 0.97, 3, 2.6, 0.05, 0.4, 0], [0, 0.97, -3, 2.6, 0.05, 0.4, 0]]), towers, 0);   // unit height, stretched to each tower's
    put(boxes([[0, 1.6, 0, 1.6, 3.2, 1.6, 0], [0, 4.6, 0, 12, 2.6, 7.6, 1], [0, 3.2, 0, 11.4, 0.3, 7, 3]]), ends, 0);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    const wires = new THREE.LineSegments(lg, new THREE.ShaderMaterial({ uniforms: { ...U }, transparent: true, vertexShader: COMMON_VERT + 'varying vec3 vW; void main(){ vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: COMMON_FRAG + 'varying vec3 vW; void main(){ REFLCLIP float px=distance(vW,cameraPosition)*uPx; gl_FragColor=vec4(fog(vec3(.05,.055,.06)*(uSkyCol+uSunCol*.4),vW,cameraPosition),clamp(1.2/(1.+px*.5),.35,1.)); }' })); wires.frustumCulled = false; wires.renderOrder = 8; this.group.add(wires);
    // the runs, as the trail map colours them: a line laid on the snow, thin enough to leave the slope to be seen
    const V: number[] = [], C: number[] = [], h = (x: number, z: number) => this.en.city.height(x, z);
    for (const r of this.file.runs) { const c = new THREE.Color(GRADE_COLOR[r.d] ?? GRADE_COLOR[0]); for (let i = 0; i + 3 < r.p.length; i += 2) { const [x0, n0, x1, n1] = r.p.slice(i, i + 4), k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, n1 - n0) / 15)); for (let j = 0; j < k; j++) for (const f of [j / k, (j + 1) / k]) { const x = x0 + (x1 - x0) * f, z = -(n0 + (n1 - n0) * f); V.push(x, h(x, z) + 2.2, z); C.push(c.r, c.g, c.b); } } }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); rg.setAttribute('col', new THREE.Float32BufferAttribute(C, 3));
    const runs = new THREE.LineSegments(rg, new THREE.ShaderMaterial({ uniforms: { ...U, uA: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: COMMON_VERT + 'attribute vec3 col; varying vec3 vC,vW; void main(){ vC=col; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); gl_Position.z-=.0009*gl_Position.w; }', fragmentShader: COMMON_FRAG + 'varying vec3 vC,vW; uniform float uA; void main(){ gl_FragColor=vec4(fog(vC*(uSunCol*.35+uSkyCol*.8+.10),vW,cameraPosition),uA); }' })); runs.frustumCulled = false; runs.renderOrder = 9; this.lines.add(runs);
    if (!box.isEmpty()) { box.getCenter(this.mid); this.reach = box.getSize(new THREE.Vector3()).length() / 2; }
  }
  update(dt: number) {
    if (!this.file) return; const cam = this.en.rig.cam.position, d = Math.max(0, cam.distanceTo(this.mid) - this.reach), on = this.on(), t = this.now();
    this.group.visible = on.lifts && d < 16000; this.lines.visible = on.runs && d < 26000; for (const o of this.lines.children) ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uA.value = 0.85 * (1 - Math.min(1, Math.max(0, (d - 14000) / 12000)));
    if (!this.group.visible) return; const dirty = new Set<Rig['set']>();
    for (const g of this.rigs) {
      const L = g.r.length, to = turning(g.l, t) ? 1 : 0; g.go += (to - g.go) * Math.min(1, dt * 0.5); g.round = (g.round + g.l.v * g.go * dt) % (2 * L); const step = (2 * L) / g.n, half = /bar|drag|platter/.test(g.l.k) ? 1.6 : HALF, { s: S, x: X, y: Y, z: Z } = g.r, avg = L / (S.length - 1);
      for (let j = 0; j < g.n; j++) {
        const { s, up } = onLoop(g.round + j * step, L); let i = Math.min(S.length - 2, Math.max(0, Math.floor(s / avg))); while (i > 0 && S[i] > s) i--; while (i < S.length - 2 && S[i + 1] < s) i++;
        const f = (s - S[i]) / Math.max(1e-6, S[i + 1] - S[i]), dx = X[i + 1] - X[i], dz = Z[i + 1] - Z[i], m = Math.hypot(dx, dz) || 1, side = up ? half : -half;
        g.set.pos.set([X[i] + dx * f - (dz / m) * side, Y[i] + (Y[i + 1] - Y[i]) * f, Z[i] + dz * f + (dx / m) * side, Math.atan2(up ? dz : -dz, up ? dx : -dx)], (g.first + j) * 4);
      }
      dirty.add(g.set);
    }
    for (const s of dirty) s.touch();
  }
}
