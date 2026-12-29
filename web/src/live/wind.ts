import * as THREE from 'three';
import type { Engine } from '../engine/engine.ts';
import { windAt, type Met } from './field.ts';

/**
 * The wind, as lines that run over the ground the way it blows. Each starts from its own spot on a grid fixed to the land, so
 * moving the map does not make them jump; the grid is coarser from further away. They run faster and longer where
 * it blows harder, and fade out where no anemometer is near (field.ts): bare hills are unmeasured, not calm.
 */
const STEPS = 12, MAX = 14000;
/** screen pixels a second for each m/s: for the eye, not to scale */
const PACE = 11;
interface Line { p: Float32Array; /** how much each point can be trusted */ s: Float32Array; mps: number; len: number; phase: number }
const hash = (i: number, j: number, k: number) => { let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** one line downwind from a point: STEPS stretches, following the wind as it turns */
export function run(l: Met[], x: number, z: number, cell: number, ground: (x: number, z: number) => number): Omit<Line, 'phase'> | null {
  const w0 = windAt(l, x, z, ground(x, z)), mps = Math.hypot(w0.u, w0.v); if (w0.sure < 0.05 || mps < 0.4) return null;
  const len = cell * Math.min(2.4, 0.7 + mps * 0.17), step = len / STEPS, p = new Float32Array((STEPS + 1) * 3), s = new Float32Array(STEPS + 1); let cx = x, cz = z;
  for (let i = 0; i <= STEPS; i++) { const y = ground(cx, cz), w = windAt(l, cx, cz, y), m = Math.hypot(w.u, w.v); p[i * 3] = cx; p[i * 3 + 1] = y; p[i * 3 + 2] = cz; s[i] = w.sure * Math.min(1, m / 1.2); if (m > 0.05) { cx += (w.u / m) * step; cz += (w.v / m) * step; } }
  return { p, s, mps, len };
}

export class WindLayer {
  private geo = new THREE.InstancedBufferGeometry(); private mat: THREE.ShaderMaterial; private mesh: THREE.Mesh; private list: Met[] = []; private lines = new Map<string, Line | null>(); private at = ''; private key = ''; private fade = 0; private last = 0; private level = NaN; on = false;
  constructor(private en: Engine, private ground: (x: number, z: number) => number, private still = matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const q = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); this.geo.index = new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1); this.geo.setAttribute('position', q.getAttribute('position'));
    for (const [k, n] of [['a', 4], ['b', 4], ['t', 4]] as const) { const b = new THREE.InstancedBufferAttribute(new Float32Array(MAX * n), n); b.setUsage(THREE.DynamicDrawUsage); this.geo.setAttribute(k, b); } this.geo.instanceCount = 0;
    // a white thread with a soft dark edge, so that it reads over snow, water, streets and at night
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uLift: { value: 20 }, uA: { value: 0 }, uW: { value: 3.4 }, uStill: { value: still ? 1 : 0 }, uNight: { value: 0 } },
      vertexShader: 'attribute vec4 a,b,t; uniform vec2 uRes; uniform float uLift,uW; varying float vS,vK,vP,vR,vY; void main(){ vec4 A=projectionMatrix*viewMatrix*vec4(a.x,a.y+uLift,a.z,1.),B=projectionMatrix*viewMatrix*vec4(b.x,b.y+uLift,b.z,1.); vec2 d=B.xy/B.w-A.xy/A.w; d*=uRes; d=length(d)>1e-4?normalize(d):vec2(1.,0.); vec2 n=vec2(-d.y,d.x)/uRes*2.; vec4 p=mix(A,B,position.x); if(min(A.w,B.w)<1.) p=vec4(2.,2.,2.,1.); vY=position.y; p.xy+=n*position.y*uW*p.w; vS=mix(t.x,t.y,position.x); vK=mix(a.w,b.w,position.x); vP=t.z; vR=t.w; gl_Position=p; }',
      fragmentShader: 'precision highp float; uniform float uT,uA,uStill,uNight; varying float vS,vK,vP,vR,vY; void main(){ float x=fract(uT*vR+vP)*1.6-.12, r=x-vS; float pulse=smoothstep(.55,0.,r)*smoothstep(-.015,.01,r); pulse=mix(pulse,vS*vS,uStill); float ends=smoothstep(0.,.12,vS)*smoothstep(1.,.9,vS); float k=(.10+.90*pulse)*ends*vK*uA; float w=abs(vY); float core=1.-smoothstep(.26,.44,w), edge=1.-smoothstep(.40,1.,w); vec3 c=mix(vec3(.03,.13,.24),mix(vec3(1.),vec3(.80,.90,1.),uNight),core); float al=mix(edge*mix(.78,.45,uNight),.97,core)*k; if(al<.004) discard; gl_FragColor=vec4(c,al); }' });
    this.mesh = new THREE.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 47; this.mesh.visible = false; en.scene.add(this.mesh);
  }
  /** the stations, whenever they change */
  /** worked out again, on heights that are better known now: call before `set` */
  again() { this.key = ''; }
  set(l: Met[]) { const w = l.filter((m) => m.mps !== undefined), k = w.map((m) => `${m.id}${m.mps},${m.deg}`).join('|'); if (k === this.key) return; this.key = k; this.list = w; this.lines.clear(); this.at = ''; }
  get any() { return this.list.length > 2; }
  update(dt: number, night: number) {
    const rig = this.en.rig, pose = rig.pose, on = this.on && this.any && pose.dist < 160000, u = this.mat.uniforms;
    // a step in the grid is a power of two, so zooming redraws the lines only now and then: they dim, change and come back
    const want = Math.round(Math.log2(Math.min(pose.dist, 90000) / 20 / (this.en.tier === 'mini' ? 0.8 : 1))), switching = want !== this.level; this.fade += ((on && !switching ? 1 : 0) - this.fade) * (1 - Math.exp(-dt * (switching ? 9 : 4))); this.mesh.visible = this.fade > 0.02; if (switching && (this.fade < 0.05 || Number.isNaN(this.level))) { this.level = want; this.lines.clear(); this.at = ''; }
    if (!on) return; const now = performance.now(), cell = 2 ** this.level, F = rig.focus, k = `${Math.round(F.x / cell / 2)},${Math.round(F.z / cell / 2)},${Math.round(pose.dist / cell)}`; if (k !== this.at && now - this.last > 220) { this.at = k; this.last = now; this.build(F.x, F.z, cell, pose.dist); }
    u.uT.value = (u.uT.value + dt) % 3600; u.uA.value = this.fade; u.uRes.value.set(this.en.canvas.clientWidth, this.en.canvas.clientHeight); u.uLift.value = 6 + pose.dist * 0.004; u.uNight.value = night;
  }
  private build(fx: number, fz: number, cell: number, dist: number) {
    const reach = Math.ceil((dist * 0.95) / cell), ci = Math.round(fx / cell), cj = Math.round(fz / cell), A = this.geo.getAttribute('a') as THREE.InstancedBufferAttribute, B = this.geo.getAttribute('b') as THREE.InstancedBufferAttribute, T = this.geo.getAttribute('t') as THREE.InstancedBufferAttribute; let n = 0;
    const order: [number, number, number][] = []; for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) { const d = i * i + j * j; if (d <= reach * reach) order.push([d, ci + i, cj + j]); } order.sort((a, b) => a[0] - b[0]);
    if (this.lines.size > 6000) this.lines.clear(); const mppAt = cell / 40;
    for (const [, i, j] of order) {
      if (n + STEPS > MAX) break; const key = i + ',' + j; let l = this.lines.get(key);
      if (l === undefined) { const r = run(this.list, (i + hash(i, j, 1)) * cell, (j + hash(i, j, 2)) * cell, cell, this.ground); l = r ? { ...r, phase: hash(i, j, 3) } : null; this.lines.set(key, l); } if (!l) continue;
      const rate = (l.mps * PACE * mppAt) / l.len / 1.6; for (let s = 0; s < STEPS; s++, n++) { const o = s * 3, p = l.p; A.setXYZW(n, p[o], p[o + 1], p[o + 2], l.s[s]); B.setXYZW(n, p[o + 3], p[o + 4], p[o + 5], l.s[s + 1]); T.setXYZW(n, s / STEPS, (s + 1) / STEPS, l.phase, rate); }
    }
    this.geo.instanceCount = n; for (const x of [A, B, T]) { x.clearUpdateRanges(); x.addUpdateRange(0, n * 4); x.needsUpdate = true; }
  }
}
