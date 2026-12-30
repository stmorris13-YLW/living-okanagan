import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from '../engine/env.ts';
import type { Engine } from '../engine/engine.ts';
import { propDepth, propGeometry, propMaterial } from '../engine/props.ts';
import { CITY } from '../../../shared/city.ts';
import { restsAt } from '../engine/sheet.ts';

/**
 * Docks and what is tied up at them. The docks are the map's; the planks, the piles, the boats and the lifts they hang in are what
 * such a dock usually has, and are simulated. A floating dock and every boat go up and down with the lake; a dock on piles does not.
 */
export const FLOATS = 1, MARINA = 2, INLAND = 4, TYPICAL = 8;
/** d: [flags, width in decimetres, x, n, then steps, in decimetres]; b: x, n in sixteenths of a metre from the middle of the tile, and what it is and faces (props.ts), three by three */
export interface DockTile { d?: number[][]; b?: number[] }
/** the line of a dock in metres: [x, n][] */
export function lineOf(d: number[]): [number, number][] { const out: [number, number][] = [[d[2] / 10, d[3] / 10]]; for (let i = 4, x = d[2], n = d[3]; i + 1 < d.length; i += 2) out.push([(x += d[i]) / 10, (n += d[i + 1]) / 10]); return out; }
const h1 = (a: number, b: number) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

/** Deck, skirts and piles. at: x, metres above the water, z; q: metres along and across; lv: the water's height, 1 if it floats, and what of (0 boards, 1 edge, 2 pile, 3 canopy, 4 a marina's boards) */
export class DockShape {
  at: number[] = []; q: number[] = []; lv: number[] = []; ix: number[] = [];
  quad(p: number[][], q: number[][], lv: number[]) { const o = this.at.length / 3; for (let i = 0; i < 4; i++) { this.at.push(...p[i]); this.q.push(...q[i]); this.lv.push(...lv); } this.ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  /** an upright box about a point, turned so that its length lies along (c, s) in x and z */
  box(x: number, z: number, y0: number, y1: number, l: number, w: number, c: number, s: number, lv: number[], up = 0) {
    const k = [[-l, -w], [l, -w], [l, w], [-l, w]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]);
    for (let i = 0; i < 4; i++) { const a = k[i], b = k[(i + 1) % 4]; this.quad([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [[0, y0], [l * 2, y0], [l * 2, y1], [0, y1]], lv); }
    if (!up) this.quad(k.map(([a, b]) => [a, y1, b]), [[0, 0], [l * 2, 0], [l * 2, w * 2], [0, w * 2]], lv);
    else { const m = [[x - l * c, z - l * s], [x + l * c, z + l * s]]; for (const [i, j] of [[0, 1], [3, 2]]) this.quad([[k[i][0], y1, k[i][1]], [k[j][0], y1, k[j][1]], [m[1][0], y1 + up, m[1][1]], [m[0][0], y1 + up, m[0][1]]], [[0, 0], [l * 2, 0], [l * 2, w], [0, w]], lv); }
  }
  dock(d: number[], level: number) {
    const p = lineOf(d), h = d[1] / 20, f = d[0], fl = f & FLOATS ? 1 : 0, top = fl ? 0.45 : f & INLAND ? 0.7 : 1, low = top - (fl ? 0.55 : 0.28), deck = [level, fl, f & MARINA ? 4 : 0], edge = [level, fl, 1], pile = [level, 0, 2], n = p.length; let s = 0;
    const dir = (i: number) => { const a = p[i], b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
    const side = p.map((q, i) => { const a = dir(Math.max(0, i - 1)), b = dir(Math.min(n - 2, i)), m = [-(a[1] + b[1]), a[0] + b[0]], l = Math.hypot(m[0], m[1]) || 1, k = Math.min(2, 1 / Math.max(0.3, (-a[1] * m[0] + a[0] * m[1]) / l)); return [(m[0] / l) * h * k, (m[1] / l) * h * k]; });
    const v = (i: number, e: number, y: number) => [p[i][0] + side[i][0] * e, y, -(p[i][1] + side[i][1] * e)];
    for (let i = 0; i + 1 < n; i++) {
      const [ux, un, l] = dir(i), t = s + l; this.quad([v(i, -1, top), v(i + 1, -1, top), v(i + 1, 1, top), v(i, 1, top)], [[s, -h], [t, -h], [t, h], [s, h]], deck);
      for (const e of [-1, 1]) this.quad([v(i, e, low), v(i + 1, e, low), v(i + 1, e, top), v(i, e, top)], [[s, low], [t, low], [t, top], [s, top]], edge);
      const gap = fl ? 9 : 3.6, m = Math.max(1, Math.round(l / gap)); for (let j = i ? 1 : 0; j <= m; j++) for (const e of fl ? [j % 2 ? 1 : -1] : [-1, 1]) { const w = (j / m) * l, off = h + (fl ? 0.12 : -0.1), x = p[i][0] + ux * w - un * off * e, z = -(p[i][1] + un * w + ux * off * e); this.box(x, z, -2.6, fl ? 1.75 : top - 0.04, 0.1, 0.1, 1, 0, pile); }
      s = t;
    }
    for (const i of [0, n - 1]) this.quad([v(i, -1, low), v(i, 1, low), v(i, 1, top), v(i, -1, top)], [[0, low], [h * 2, low], [h * 2, top], [0, top]], edge);
  }
  /** a lift that holds a boat clear of the waves, with a canopy over it; turn: radians from east towards north */
  lift(x: number, z: number, turn: number, level: number) { const c = Math.cos(turn), s = -Math.sin(turn), lv = [level, 0, 2]; for (const a of [-2.1, 2.1]) for (const b of [-1.65, 1.65]) this.box(x + a * c - b * s, z + a * s + b * c, -2.4, 2.75, 0.05, 0.05, 1, 0, lv); this.box(x, z, 2.45, 2.8, 3.3, 1.8, c, s, [level, 0, 3], 0.55); }
  geometry(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(this.q, 2)); g.setAttribute('lv', new THREE.Float32BufferAttribute(this.lv, 3)); g.setIndex(this.ix); g.computeBoundingSphere(); g.boundingSphere!.center.y += this.lv[0] ?? 0; g.boundingSphere!.radius += 8; return g; }
}

const V = COMMON_VERT + 'attribute vec2 q; attribute vec3 lv; varying vec3 vW; varying vec2 vQ; varying float vOf; void main(){ float l=lv.x; float on=stands(position.xz); if(lv.y>.5&&abs(l-on)<3.) l=on; vec4 w=vec4(position.x,position.y+l,position.z,1.); vW=w.xyz; vQ=q; vOf=lv.z; gl_Position=projectionMatrix*viewMatrix*w; }';
const F = COMMON_FRAG + /* glsl */ `varying vec3 vW; varying vec2 vQ; varying float vOf;
void main(){ REFLCLIP vec3 N=normalize(cross(dFdx(vW),dFdy(vW))), V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N; int k=int(vOf+.5); float px=max(length(dFdx(vQ)),length(dFdy(vQ))), n=noise(vW.xz*.09), near=smoothstep(.10,.02,px); vec3 a, e=vec3(0.);
  if(k==0||k==4){ float b=vQ.x/.145, id=floor(b), r=h11(id+floor(vW.x*.02)*7.); vec3 wood=mix(vec3(.300,.235,.165),vec3(.350,.325,.285),smoothstep(.3,.7,n)); if(k==4) wood=mix(vec3(.33,.31,.28),vec3(.40,.385,.355),n); a=wood*mix(1.,.80+.36*r,near)*(1.-.55*smoothstep(.42,.49,abs(fract(b)-.5))*near); if(k==4) e=vec3(1.,.80,.55)*uLamps*.55*exp(-pow((fract(vQ.x/9.)-.5)*9.,2.)*.35); }
  else if(k==1) a=vec3(.20,.155,.11)*(.8+.4*n); else if(k==2) a=mix(vec3(.17,.135,.10),vec3(.30,.31,.31),step(.5,h21(floor(vW.xz*.05)))); else { float r=h21(floor(vW.xz*.11)); a=r<.35?vec3(.045,.095,.22):r<.6?vec3(.42,.37,.28):r<.8?vec3(.05,.15,.10):vec3(.30,.31,.32); }
  float sn=hides(snowDepth(vW.y),.02)*smoothstep(.5,.85,N.y)*.92; a=mix(a,vec3(.86,.88,.92),sn); a*=1.-.3*uWet*(1.-sn);
  vec3 c=lit(a,N,vW,.95)+a*e; if(uXray>.01) c=mix(c,c*.3,uXray); gl_FragColor=vec4(fog(c,vW,cameraPosition),1.); }`;
const material = new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: V, fragmentShader: F, side: THREE.DoubleSide }), depth = new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: V, fragmentShader: 'void main(){}', side: THREE.DoubleSide, colorWrite: false });

interface Built { deck: THREE.Mesh | null; boats: THREE.Mesh[]; had: number }
export class Docks {
  group = new THREE.Group(); private built = new Map<string, Built>(); private keys: { k: string; tx: number; ty: number }[]; private shapes = new Map<number, THREE.BufferGeometry[]>(); private due = 0;
  constructor(private en: Engine, private tiles: Record<string, DockTile>) { this.keys = Object.keys(tiles).map((k) => { const [tx, ty] = k.split('_').map(Number); return { k, tx, ty }; }); }
  /** The water a dock stands in: the big lake's own height, or that of the lake the tile draws there; undefined until that is known. */
  private level(x: number, z: number, inland: boolean) { const big = restsAt(x, z); if (!inland) return big; const w = this.en.city.water(x, z); return w === undefined ? undefined : w ?? big; }
  private build(k: string, tx: number, ty: number): Built | null {
    const T = this.tiles[k], shape = new DockShape(), cx = tx * 1000 + 500, cz = -(ty * 1000 + 500), lines: { p: [number, number][]; y: number; f: number }[] = [];
    if (this.en.city.water(cx, cz) === undefined && (T.d ?? []).some((d) => d[0] & INLAND)) return null;
    for (const d of T.d ?? []) { const p = lineOf(d), e = p[p.length - 1], y = this.level(e[0], -e[1], !!(d[0] & INLAND)) ?? this.level(p[0][0], -p[0][1], false)!; shape.dock(d, y); lines.push({ p, y, f: d[0] }); }
    // a boat has the water of the dock it lies at; one the tile brings itself is not drawn again
    const had = this.en.city.moored(tx, ty), of = new Map<number, number[]>(), base = this.en.city.base, b = T.b ?? [];
    for (let i = 0; i + 2 < b.length; i += 3) {
      const x = b[i] / 16 + cx, z = cz - b[i + 1] / 16, kind = Math.floor(b[i + 2] / 512); let near: (typeof lines)[number] | null = null, d = 40; for (const l of lines) for (const [px, pn] of l.p) { const q = Math.hypot(px - x, -pn - z) - (l.p.length > 1 ? 0 : 4); if (q < d) { d = q; near = l; } }
      const y = near ? near.y : restsAt(x, z); if (near && !(near.f & MARINA) && kind === 1 && h1(x, z) < 0.45) shape.lift(x, z, ((b[i + 2] % 512) / 512) * Math.PI * 2, y);
      let twice = false; for (let j = 0; j < had.length && !twice; j += 2) twice = Math.hypot(had[j] - x, had[j + 1] - z) < 5; if (twice) continue; const a = of.get(kind) ?? []; a.push(b[i], Math.round((y - base) * 16), -b[i + 1], b[i + 2]); of.set(kind, a);
    }
    const out: Built = { deck: null, boats: [], had: had.length };
    if (shape.ix.length) { const m = (out.deck = new THREE.Mesh(shape.geometry(), material)); m.renderOrder = 7; m.userData.depth = depth; this.add(m); }
    for (const [kind, a] of of) {
      if (!this.shapes.has(kind)) this.shapes.set(kind, propGeometry(kind)); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('inst', new THREE.InstancedBufferAttribute(new Int16Array(a), 4, true)); g.instanceCount = a.length / 4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, a[1] / 16, 0), 760);
      const m = new THREE.Mesh(g, propMaterial); this.dress(m, kind, 0); m.position.set(cx, base, cz); m.updateMatrixWorld(true); m.renderOrder = 7; m.userData.depth = propDepth; m.userData.kind = kind; m.onBeforeRender = (_r, _s, _c, _g, mat: any) => { if (mat.uniforms?.uKind) { mat.uniforms.uKind.value = kind; mat.uniformsNeedUpdate = true; } }; out.boats.push(m); this.add(m);
    }
    return out;
  }
  private dress(m: THREE.Mesh, kind: number, far: number) { const s = this.shapes.get(kind)![far], g = m.geometry; if (g.getAttribute('position') === s.getAttribute('position')) return; g.setAttribute('position', s.getAttribute('position')); g.setAttribute('anc', s.getAttribute('anc')); }
  private add(o: THREE.Mesh) { this.group.add(o); this.en.casters.push(o); }
  private drop(k: string) { const b = this.built.get(k); if (!b) return; this.built.delete(k); for (const o of [b.deck, ...b.boats]) if (o) { this.group.remove(o); const i = this.en.casters.indexOf(o); if (i >= 0) this.en.casters.splice(i, 1); o.geometry.dispose(); } }
  /** Build what has come near and let go of what is far. */
  update(on: boolean, cam: THREE.Vector3, dt: number) {
    if (this.group.visible !== on) { this.group.visible = on; for (const b of this.built.values()) for (const o of [b.deck, ...b.boats]) if (o) o.visible = on; } if (!on || (this.due -= dt) > 0) return; this.due = 0.15; let made = 0; const y0 = CITY.lake?.level ?? 0, R = 3000 * Math.min(1.2, Math.max(0.6, this.en.city.quality));
    for (const { k, tx, ty } of this.keys) {
      const d = Math.max(0, Math.hypot(cam.x - tx * 1000 - 500, Math.max(0, cam.y - y0), cam.z + ty * 1000 + 500) - 600), b = this.built.get(k); if (d > R * 1.25) { if (b) this.drop(k); continue; }
      if (b && b.had !== this.en.city.moored(tx, ty).length) { this.drop(k); this.due = 0; continue; }   // its own boats have come, or gone
      if (!b) { if (d < R && made < 2) { const n = this.build(k, tx, ty); if (n) { this.built.set(k, n); made++; } } continue; }
      for (const m of b.boats) { m.visible = d < R * 0.75; this.dress(m, m.userData.kind, d < 350 ? 0 : 1); }
    }
  }
}
