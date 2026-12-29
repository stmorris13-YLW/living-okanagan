import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from '../engine/env.ts';

/** Named trails as lines laid on the land: solid where most of the way is paved, dashed where it is not, and short red dashes where it is not open; a few pixels wide from any distance. */
export interface Trail { n: string; /** metres of it on this map */ m: number; k: 'path' | 'cycle' | 'track'; /** share paved; none where nobody says */ h?: number; /** the list of its owner, and what that says: its length in metres, its park, how hard, the colour of its marks */ o?: string; l?: number; w?: string; d?: string; c?: string; /** the list its line is from */ s?: string; /** lines: x, n, then steps, in units of 2 m */ p: number[][]; /** lines of it that are not open, in the same form; they count in m */ x?: number[][] }
type Height = (x: number, z: number) => number;
/** its lines in metres: those that are open, or of what is not (t.x) */
export function pathsOf(t: Trail, of = t.p): [number, number][][] { return of.map((q) => { const out: [number, number][] = [[q[0] * 2, q[1] * 2]]; for (let i = 2, x = q[0], n = q[1]; i + 1 < q.length; i += 2) out.push([(x += q[i]) * 2, (n += q[i + 1]) * 2]); return out; }); }
/** every line of it, open or not */
const all = (t: Trail) => (t.x ? [...t.p, ...t.x] : t.p);
export const long = (p: [number, number][]) => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
/** a point part of the way along a line */
export function partWay(p: [number, number][], f: number): [number, number] { let s = long(p) * f; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= l) { const k = l ? s / l : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; } s -= l; } return p[p.length - 1]; }
/** Where to write its name: once in the middle of its longest stretch, and more often along a way of many kilometres. */
export function namesAt(t: Trail): [number, number][] { const p = pathsOf(t).sort((a, b) => long(b) - long(a))[0], k = Math.min(6, Math.max(1, Math.round(long(p) / 9000))); return Array.from({ length: k }, (_, i) => partWay(p, (i + 0.5) / k)); }
/** the lowest and the highest ground along it */
export function heights(t: Trail, height: Height): [number, number] { let lo = Infinity, hi = -Infinity; for (const p of pathsOf(t, all(t))) for (const [x, n] of p) { const y = height(x, -n); if (y < lo) lo = y; if (y > hi) hi = y; } return [lo, hi]; }
/** which trail passes within `near` metres of a point: the nearest, or -1 */
export function nearestTrail(list: Trail[], x: number, z: number, near: number): number {
  let at = -1, d = near * near; const n = -z;
  list.forEach((t, k) => { for (const q of all(t)) { let ax = q[0] * 2, an = q[1] * 2; for (let i = 2; i + 1 < q.length; i += 2) { const dx = q[i] * 2, dn = q[i + 1] * 2, f = Math.min(1, Math.max(0, ((x - ax) * dx + (n - an) * dn) / (dx * dx + dn * dn || 1))), e = (ax + dx * f - x) ** 2 + (an + dn * f - n) ** 2; if (e < d) { d = e; at = k; } ax += dx; an += dn; } } });
  return at;
}
/** from 0 for a kilometre to 1 for forty: how far off a trail is still drawn */
export const rankOf = (m: number) => Math.min(1, Math.max(0, Math.log(m / 1000) / Math.log(40)));

const V = COMMON_VERT + /* glsl */ `attribute vec4 dir; attribute vec3 way; uniform float uPx,uSel; varying vec3 vW; varying float vS,vA,vHard,vRank,vMe,vPx;
void main(){ float d=length((viewMatrix*vec4(position,1.)).xyz), px=d*uPx, me=step(abs(way.z-uSel),.5), h=max(.8,px*mix(1.35,2.6,me)); vec3 p=position+vec3(-dir.y,0.,dir.x)*dir.z*h; vW=p; vS=way.x; vA=dir.z; vHard=way.y; vRank=dir.w; vMe=me; vPx=px; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_Position.z-=.0009*gl_Position.w; }`;
const F = COMMON_FRAG + /* glsl */ `varying vec3 vW; varying float vS,vA,vHard,vRank,vMe,vPx; uniform float uSel,uAll;
void main(){ float lim=mix(9.,75.,vRank), show=1.-smoothstep(lim*.6,lim,vPx); if(vMe>.5) show=1.; if(show<.01) discard; float period=5.*pow(2.,ceil(log2(max(vPx*9./5.,1.)))), t=fract(vS/period), aa=vPx*1.2/period, shut=step(1.5,vHard), duty=mix(.62,.34,shut), on=mix(smoothstep(0.,aa,t)*(1.-smoothstep(duty,duty+aa,t)),1.,step(.5,vHard)*(1.-shut)); float e=abs(vA), core=1.-smoothstep(.50,.72,e), rim=1.-smoothstep(.80,1.,e);
  vec3 c=vMe>.5?vec3(.95,.56,.08):vHard>1.5?vec3(.55,.05,.04):vHard>.5?vec3(.03,.27,.32):vec3(.36,.15,.06); vec3 halo=vMe>.5?vec3(.10,.05,.01):vec3(.93,.90,.82); c=mix(halo,c,core)*(uSunCol*.30+uSkyCol*.75+.14+.25*vMe);
  float al=max(core,rim*.55)*mix(on,1.,vMe*(1.-shut))*show*mix(.30,1.,smoothstep(.10,.7,vPx))*(uSel>-.5&&vMe<.5?.45:1.); gl_FragColor=vec4(fog(c,vW,cameraPosition),al*mix(uAll,1.,vMe)); }`;

/** a stretch of trail t, from s metres along its line */
interface Piece { t: number; p: [number, number][]; s: number; shut: boolean }
export class Trails {
  group = new THREE.Group(); private sel = { value: -1 }; private shown = { value: 0 }; private mat = new THREE.ShaderMaterial({ uniforms: { ...U, uSel: this.sel, uAll: this.shown }, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, side: THREE.DoubleSide }); private due: Piece[][] = [];
  /** the trail whose card is open, or -1 */ set selected(i: number) { this.sel.value = i; } get selected() { return this.sel.value; }
  constructor(readonly list: Trail[], private height: Height) {
    this.group.visible = false; const cell = new Map<string, Piece[]>();   // pieces of a kilometre or so, by 5 km square, so that only what is in view is drawn
    list.forEach((t, k) => { for (const [p, shut] of [...pathsOf(t).map((p) => [p, false] as const), ...pathsOf(t, t.x ?? []).map((p) => [p, true] as const)]) { let from = 0, s = 0, s0 = 0; for (let i = 1; i < p.length; i++) { s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s - s0 > 1200 || i === p.length - 1) { const q = p.slice(from, i + 1), id = `${Math.floor(q[0][0] / 5000)}_${Math.floor(q[0][1] / 5000)}`, c = cell.get(id) ?? []; c.push({ t: k, p: q, s: s0, shut }); cell.set(id, c); from = i; s0 = s; } } } });
    this.due = [...cell.values()];
  }
  private build(parts: Piece[]) {
    const P: number[] = [], D: number[] = [], W: number[] = [], I: number[] = [];
    for (const { t, p, s: s0, shut } of parts) {
      const q: [number, number][] = [p[0]]; for (let i = 1; i < p.length; i++) { const [ax, an] = p[i - 1], [bx, bn] = p[i], k = Math.max(1, Math.ceil(Math.hypot(bx - ax, bn - an) / 18)); for (let j = 1; j <= k; j++) q.push([ax + ((bx - ax) * j) / k, an + ((bn - an) * j) / k]); }
      const tr = this.list[t], hard = shut ? 2 : (tr.h ?? 0) >= 0.5 ? 1 : 0, r = rankOf(tr.m); let s = s0;
      for (let i = 0; i < q.length; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = q[i][0], z = -q[i][1], y = this.height(x, z) + 1; if (i) s += Math.hypot(x - q[i - 1][0], z + q[i - 1][1]); for (const e of [-1, 1]) { P.push(x, y, z); D.push((b[0] - a[0]) / l, -(b[1] - a[1]) / l, e, r); W.push(s, hard, t); } if (i) { const o = P.length / 3 - 4; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('dir', new THREE.Float32BufferAttribute(D, 4)); g.setAttribute('way', new THREE.Float32BufferAttribute(W, 3)); g.setIndex(I); g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mat); m.renderOrder = 12; this.group.add(m);
  }
  update(on: boolean, dt: number) { this.shown.value += ((on ? 1 : 0) - this.shown.value) * Math.min(1, dt * 6); this.group.visible = this.shown.value > 0.02 || this.sel.value >= 0; if (this.group.visible) for (let i = 0; i < 3 && this.due.length; i++) this.build(this.due.pop()!); }
}
