import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from '../engine/env.ts';
import type { Engine } from '../engine/engine.ts';
import { propDepth, propGeometry, propMaterial, SIGNAL } from '../engine/props.ts';
import { CARS, FETCH, LOOK, NAMES, numbered, shapesU, vehicleTable } from '../engine/vehicles.ts';
import { Drivers, type Car, type Kind } from './drivers.ts';
import { RoadNet, spot, type Marks } from './roadnet.ts';

/**
 * Ambient traffic: simulated vehicles on the streets of the map, as many as the hour would have. The people who drive them are live/drivers.ts, the lanes and the lights
 * live/roadnet.ts; here they are let onto the streets that are in view and drawn. Nobody's car is shown: only the buses are real, and the others keep clear of them.
 */
const T = (name: string, share: number, len: number, w: number, pep: number, o: Partial<Kind> = {}): Kind => ({ name, share, len, w, pep, ...o });
/** what is on the road here, of a hundred. A valley of orchards, building sites and boats: many pickups, a few lorries */
export const KINDS: Kind[] = [
  T('sedan', 14, 4.72, 1.84, 1), T('suv', 17, 4.62, 1.87, 1), T('crew', 11, 5.85, 2.03, 0.95, { hitch: 3.0, pulls: [['boat', 0.05], ['caravan', 0.03]] }), T('hatch', 8, 4.24, 1.79, 1), T('crossover', 12, 4.36, 1.8, 1), T('wagon', 4, 4.82, 1.86, 1), T('minivan', 5, 5.14, 1.99, 0.95), T('big', 5, 5.34, 2.05, 0.95, { hitch: 2.75, pulls: [['boat', 0.05]] }), T('off', 3, 4.32, 1.88, 0.95), T('coupe', 2, 4.5, 1.88, 1.15), T('electric', 6, 4.76, 1.92, 1.15), T('work', 3.5, 5.92, 2.03, 0.9), T('van', 2.2, 5.95, 2.04, 0.85), T('ladder', 1.8, 5.3, 2.04, 0.85),
  T('parcel', 1.2, 7.1, 2.24, 0.7), T('box', 1.2, 7.7, 2.48, 0.65), T('dump', 0.8, 7.95, 2.48, 0.6, { big: true }), T('mixer', 0.35, 8.4, 2.44, 0.55, { big: true }), T('refuse', 0.4, 8.7, 2.5, 0.6), T('tractor', 1.3, 6.95, 2.5, 0.55, { big: true, hitch: 2.1, pulls: [['trailer', 0.55], ['lumber', 0.25], ['tank', 0.12]] }), T('camper', 0.35, 7.4, 2.36, 0.65), T('school', 0.2, 10.9, 2.4, 0.6),
  T('trailer', 0, 14.6, 2.6, 1, { tow: [6.3, 11.9] }), T('lumber', 0, 14.6, 2.6, 1, { tow: [6.3, 11.9] }), T('tank', 0, 13.4, 2.5, 1, { tow: [5.9, 11.3] }), T('caravan', 0, 6.6, 2.4, 1, { tow: [4.5, 5.0] }), T('boat', 0, 6.9, 2.3, 1, { tow: [4.6, 5.2] }),
];
/** the most of them, by what the machine can draw */
const MOST = { mini: 90, low: 160, medium: 320, high: 520 }, FAR = 2.9;
const V = COMMON_VERT + FETCH + /* glsl */ `attribute vec4 iA,iB,iC; uniform float uLod; varying vec3 vW,vN; varying vec4 vI; varying float vPart,vUp;
void main(){ vec3 n; vec4 c=corner(position.x,iC.x,uLod,n); vec3 f=normalize(vec3(iB.x,iB.z,iB.y)), r=normalize(vec3(-iB.y,iB.w,iB.x)), u=cross(r,f); r=cross(f,u); mat3 M=mat3(f,u,r);
  vec3 w=iA.xyz+M*(c.xyz*iA.w); vW=w; vN=M*n; vPart=c.w; vUp=c.y; vI=iC; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const F = COMMON_FRAG + LOOK + /* glsl */ `varying vec3 vW,vN; varying vec4 vI; varying float vPart,vUp;
void main(){ float r=vI.y; if(vI.z<.995&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>vI.z) discard;
  vec3 V=normalize(cameraPosition-vW), N=normalize(vN); if(dot(N,V)<0.) N=-N; float g=floor(vI.w+.5); vec4 on=vec4(mod(g,2.),mod(floor(g*.5),2.),mod(floor(g*.25),2.),1.);
  bool school=abs(vI.x-${NAMES.indexOf('school')}.)<.5, lorry=vI.x>${(CARS - 0.5).toFixed(1)}; vec3 ac=school?vec3(.72,.36,.015):accentOf(fract(r*5.3)), p=school?ac:paintOf(lorry?fract(r*3.7)*.86:r); vec3 a,e; float s; lookOf(int(vPart+.5),r,on,p,ac,a,s,e);
  ${'' /* dust, salt and rain: thin near the sills, and only a little */} a=mix(a,vec3(.20,.18,.155),smoothstep(.95,.25,vUp)*(.10+.30*fract(r*9.1))*step(vPart,4.5)); float sn=hides(snowDepth(vW.y),.05)*smoothstep(.75,.95,N.y)*.55*step(.45,fract(r*6.3)); a=mix(a,vec3(.86,.88,.92),sn); s*=1.-sn;
  vec3 c=lit(a,N,vW,mix(.45,1.,smoothstep(.1,.9,vUp))); vec3 R=reflect(-V,N); float fr=.045+.8*pow(1.-max(dot(N,V),0.),4.5); c=mix(c,sky(vec3(R.x,max(R.y,.02),R.z))*mix(.35,1.,smoothstep(-.15,.35,R.y)),s*fr); c+=uSunCol*pow(max(dot(R,uSunDir),0.),70.)*s*.5*(1.-uCloud);
  c+=a*uLamps*.09*vec3(1.,.8,.55)+e; if(uXray>.01) c=mix(c,c*.3,uXray); gl_FragColor=vec4(fog(c,vW,cameraPosition),1.); }`;
/** on the road under and before each one: its shadow, and at night the light of its lamps */
const GV = COMMON_VERT + /* glsl */ `attribute vec4 iA,iB,iC,iD; uniform float uLamps; varying vec2 vQ; varying vec3 vW; varying vec4 vD; varying float vF; varying vec2 vH;
void main(){ vec3 f=normalize(vec3(iB.x,iB.z,iB.y)), r=normalize(vec3(-iB.y,iB.w,iB.x)); float L=iD.x,W=iD.y,m=iD.z*2.2+.8,a=mix(m,max(m,15.),step(.02,uLamps)*iD.w); vec2 q=vec2(mix(-L-m,L+a,position.x),mix(-W-m,W+m,position.y)); if(uLamps>.02&&iD.w>.5) q.y*=1.+position.x*.3; vQ=q; vH=iB.xy; vD=iD; vF=iC.z; vec3 w=iA.xyz+(f*q.x+r*q.y)*iA.w+vec3(0.,.05,0.); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const GF = COMMON_FRAG + /* glsl */ `varying vec2 vQ; varying vec3 vW; varying vec4 vD; varying float vF; varying vec2 vH;
float bx(vec2 p,vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
void main(){ vec2 b=vD.xy-.12; float under=(1.-smoothstep(-.35,.42,bx(vQ,b)))*.62, sun=0.; float up=max(uSunDir.y,.2); vec2 s=-vec2(uSunDir.x*vH.x+uSunDir.z*vH.y,-uSunDir.x*vH.y+uSunDir.z*vH.x)/up*vD.z; for(int i=1;i<5;i++) sun=max(sun,1.-smoothstep(-.12,.12,bx(vQ-s*float(i)*.25,b*(1.-.05*float(i)))));
  float day=clamp((uSunCol.x+uSunCol.y)*.3,0.,1.)*(1.-uCloud*.8); if(sun>.01&&day>.02) sun*=day*shadowAt(vW,vec3(0.,1.,0.))*.60; else sun=0.; float k=max(under,sun)*vF;
  float x=vQ.x-vD.x, pool=uLamps*vD.w*smoothstep(-.2,1.8,x)*exp(-x*x*.012)*(exp(-pow((abs(vQ.y)-.62)/(.55+x*.10),2.))); vec3 c=vec3(1.,.93,.80)*pool*.17*vF; float fg=exp(-distance(vW,cameraPosition)*uFogDen); gl_FragColor=vec4(c*fg,k*fg); }`;

interface Layer { mesh: THREE.Mesh; at: THREE.InstancedBufferAttribute[]; n: number; cap: number }
export class Traffic {
  group = new THREE.Group(); net: RoadNet; drive: Drivers; /** its switch */ on = true; /** buses that are really there: x, z, which way they head, how fast, how long */ others: () => Iterable<{ id: string; x: number; z: number; hd: number; v: number; len: number }> = () => [];
  private layers: Layer[] = []; private under!: Layer; private real = new Map<string, Car>(); private posts: THREE.Mesh | null = null; private asked = false; private fromMap = false; private known = false; private seen = -1; private built = -1; private due = 0; private open = 0; private cx = 1e9; private cz = 1e9; private o = spot(); private sph = new THREE.Sphere(new THREE.Vector3(), 9); private wasOn = false;
  constructor(private en: Engine) {
    this.net = new RoadNet(); this.drive = new Drivers(this.net, KINDS, 20261230); this.group.matrixAutoUpdate = false; en.scene.add(this.group);
  }
  private make() {
    const { counts } = vehicleTable(), geo = (n: number, k: number) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', numbered(n)); const cap = 64, at = Array.from({ length: k }, () => new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute); return { g, at, cap }; };
    const add = (g: THREE.InstancedBufferGeometry, m: THREE.Material, at: THREE.InstancedBufferAttribute[], cap: number, order: number): Layer => { ['iA', 'iB', 'iC', 'iD'].slice(0, at.length).forEach((k, i) => g.setAttribute(k, at[i])); g.instanceCount = 0; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; o.matrixAutoUpdate = false; o.visible = false; this.group.add(o); return { mesh: o, at, n: 0, cap }; };
    for (const [i, n] of [counts[0], counts[1], counts[2], counts[3], counts[4]].entries()) { const { g, at, cap } = geo(n, 3); this.layers.push(add(g, new THREE.ShaderMaterial({ uniforms: { ...U, ...shapesU, uLod: { value: i % 3 } }, vertexShader: V, fragmentShader: F, side: THREE.DoubleSide }), at, cap, 10)); }
    const { g, at, cap } = geo(4, 4); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.under = add(g, new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: GV, fragmentShader: GF, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), at, cap, 6.5);
  }
  private push(l: Layer, v: number[][]) {
    if (l.n >= l.cap) { l.cap *= 2; const g = l.mesh.geometry as THREE.InstancedBufferGeometry; l.at = l.at.map((a, i) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(l.cap * 4), 4); b.setUsage(THREE.DynamicDrawUsage); (b.array as Float32Array).set(a.array as Float32Array); g.setAttribute(['iA', 'iB', 'iC', 'iD'][i], b); return b; }); g.dispose(); }
    v.forEach((q, i) => (l.at[i].array as Float32Array).set(q, l.n * 4)); l.n++;
  }
  private flush(l: Layer) { l.mesh.visible = l.n > 0; (l.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = l.n; if (l.n) for (const a of l.at) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * 4); a.needsUpdate = true; } l.n = 0; }
  /** What the map says of signals and stop signs, where a city has a file of them: metres east and north. */
  private async ask() { this.asked = true; try { const r = await fetch('/city/signals.json', { priority: 'low' }); if (!r.ok) throw new Error(String(r.status)); const j = (await r.json()) as Marks, z = (l: ArrayLike<number>) => Array.from(l, (v, i) => (i % 2 ? -v : v)); this.net.mark({ signals: z(j.signals), stops: z(j.stops), walks: z(j.walks ?? []) }); this.fromMap = true; } catch { /* then the posts that stand in the tiles are all there is */ } this.known = true; }
  /** Lays the streets about the place looked at, a tile a frame, and takes up those far off. Tells whether all of them are there. */
  private lay(x: number, z: number, r: number): boolean {
    const c = this.en.city, need = new Set<string>(); let whole = true, one = false;
    for (let ty = Math.floor((-z - r) / 1000); ty <= Math.floor((-z + r) / 1000); ty++) for (let tx = Math.floor((x - r) / 1000); tx <= Math.floor((x + r) / 1000); tx++) { const k = `${tx}_${ty}`; need.add(k); if (this.net.has(k)) continue; const l = c.streets(tx, ty); if (l === undefined) { whole = false; continue; } if (one || !l) { if (l) whole = false; continue; } this.net.add(k, l, tx * 1000 + 500, -(ty * 1000 + 500)); one = true; }
    if (!one) for (const k of this.net.laid) { if (need.has(k)) continue; const [tx, ty] = k.split('_').map(Number); if (Math.max(Math.abs(tx * 1000 + 500 - x), Math.abs(-(ty * 1000 + 500) - z)) > r + 1400) { this.net.remove(k, (p) => this.drive.lost(p)); break; } }
    this.net.settle(); return whole;
  }
  /** The signal posts of the tiles show what the drivers obey; where the map has a signal and the tile no post, one is stood up. */
  private light(x: number, z: number) {
    const c = this.en.city, mine: number[] = [], ph: number[] = [], X = Math.round(x / 100) * 100, Z = Math.round(z / 100) * 100, near = new Map<string, { x: number; z: number; hx: number; hz: number }[]>(); let y0 = 0;
    for (const t of c.signalPosts()) {
      const a = t.mesh.geometry.getAttribute('ph') as THREE.InstancedBufferAttribute, l: { x: number; z: number; hx: number; hz: number }[] = [];
      for (let i = 0; i < a.count; i++) { const q = { x: t.p[i * 4] / 16 + t.cx, z: t.p[i * 4 + 2] / 16 + t.cz, hx: 0, hz: 0 }, w = (t.p[i * 4 + 3] % 512) / 512 * Math.PI * 2; q.hx = Math.cos(w); q.hz = -Math.sin(w); l.push(q); (a.array as Float32Array)[i] = this.phase(q.x, q.z, q.hx, q.hz); } a.needsUpdate = true; near.set(`${t.tx}_${t.ty}`, l); }
    const all = [...near.values()].flat(); for (const s of this.net.signals) for (const p of this.net.posts(s)) {
      if (Math.abs(p.x - X) > 1900 || Math.abs(p.z - Z) > 1900 || c.posted(p.x, p.z) === undefined) continue; if (all.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 22 && q.hx * p.hx + q.hz * p.hz > 0.7)) continue;
      if (!mine.length) y0 = Math.round(p.y); const w = Math.atan2(-p.hz, p.hx), a = Math.round(((w / (Math.PI * 2) + 1) % 1) * 512) % 512; mine.push(Math.round((p.x - X) * 16), Math.round((p.y - y0) * 16), Math.round((p.z - Z) * 16), SIGNAL * 512 + a); ph.push(p.phase + 1); }
    if (this.posts) { this.group.remove(this.posts); const i = this.en.casters.indexOf(this.posts); if (i >= 0) this.en.casters.splice(i, 1); this.posts.geometry.dispose(); this.posts = null; } if (!mine.length) return;
    const src = propGeometry(SIGNAL)[0], g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', src.getAttribute('position')); g.setAttribute('anc', src.getAttribute('anc')); g.setAttribute('inst', new THREE.InstancedBufferAttribute(new Int16Array(mine), 4, true)); g.setAttribute('ph', new THREE.InstancedBufferAttribute(new Float32Array(ph), 1)); g.instanceCount = ph.length;
    const m = (this.posts = new THREE.Mesh(g, propMaterial)); m.position.set(X, y0 + c.base, Z); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 7; m.userData.depth = propDepth; m.onBeforeRender = (_r, _s, _c, _g, mat: any) => { if (mat.uniforms?.uKind) { mat.uniforms.uKind.value = SIGNAL; mat.uniformsNeedUpdate = true; } }; this.group.add(m); this.en.casters.push(m);
  }
  /** Seconds into the cycle, and one more, for a post at x, z that looks along hx, hz: that of the street it looks up. 0 where no junction of ours is by. */
  private phase(x: number, z: number, hx: number, hz: number) { let best = 0, score = 42; for (const s of this.net.signals) { if (Math.abs(s.x - x) > 60 || Math.abs(s.z - z) > 60) continue; for (const n of s.nodes) for (const a of n.arms) { if (a.phase === null) continue; const d = Math.hypot(n.x - x, n.z - z) + (1 - (a.ux * hx + a.uz * hz)) * 40; if (d < score) { score = d; best = a.phase + 1; } } } return best; }
  /** The lane a bus is in: it is told where it is along its route, which runs down the middle of the street. */
  lane(x: number, z: number, hd: number): { x: number; z: number } | null { const a = (hd * Math.PI) / 180, q = this.net.edges.size ? this.net.lane(x, z, Math.sin(a), -Math.cos(a)) : null; return q ? q.lane.at(q.s, this.o) : null; }
  private meet() { // the buses that are there take their place in the lanes for a moment, so that the others see them
    const D = this.drive, now = new Set<string>(); for (const b of this.others()) {
      if (Math.abs(b.x - this.cx) > 2500 || Math.abs(b.z - this.cz) > 2500) continue; const a = (b.hd * Math.PI) / 180, q = this.net.lane(b.x, b.z, Math.sin(a), -Math.cos(a), 6); let c = this.real.get(b.id); if (c) D.leave(c); if (!q) continue; now.add(b.id);
      if (!c) { c = { id: -1, kind: 0, tow: -1, path: q.lane, s: q.s, v: b.v, a: 0, nose: b.len / 2, tail: b.len / 2, keen: 1, gap: 1, plan: [], leave: [], halted: 0, stood: 0, fade: 1, going: false, tint: 0, seed: 0, at: spot(), hx: 1, hz: 0, steer: 0, blink: 0, roll: 0, real: true }; this.real.set(b.id, c); } c.v = b.v; c.s = q.s; D.enter(c, q.lane); }
    for (const [k, c] of this.real) if (!now.has(k)) { D.leave(c); this.real.delete(k); }
  }
  update(dt: number) {
    const en = this.en, mpp = en.mpp, show = this.on && mpp < FAR; if (show !== this.wasOn) { this.wasOn = show; if (!show) for (const l of [...this.layers, this.under]) if (l) l.mesh.visible = false; }
    if (mpp >= FAR || !en.city.meta) return; if (!this.layers.length) this.make(); if (!this.asked) void this.ask(); if (!this.known) return;
    const f = en.rig.focus, r = Math.max(420, Math.min(1700, mpp * 850 + 180)), whole = this.lay(f.x, f.z, r + 60);
    if (!this.fromMap) { if (this.built !== en.city.built) { this.built = en.city.built; const l: number[] = []; for (const t of en.city.signalPosts()) for (let i = 0; i < t.p.length; i += 4) l.push(t.p[i] / 16 + t.cx, t.p[i + 2] / 16 + t.cz); this.net.mark({ signals: l }); this.net.settle(); } }
    const key = this.net.version * 1e4 + en.city.built; if ((this.due -= dt) <= 0) { this.due = 0.4; if (key !== this.seen) { this.seen = key; this.light(f.x, f.z); } this.people(f.x, f.z, r, whole); }
    if (!this.on) { if (this.drive.cars.length) for (const c of this.drive.cars.slice()) this.drive.drop(c); this.cx = 1e9; return; }
    this.drive.time = U.uTime.value - dt; this.meet(); if (this.warm > 0) { this.warm--; for (let i = 0; i < 8; i++) this.drive.step(0.1); return; }   /* a few seconds of driving before the first look, a few steps in each picture */ let left = Math.min(dt, 0.4); while (left > 1e-4) { const h = Math.min(left, 0.06); this.drive.step(h); left -= h; } this.draw(mpp);
  }
  private warm = 0;
  private people(x: number, z: number, r: number, whole: boolean) {
    if (!this.on) return; const jump = Math.hypot(x - this.cx, z - this.cz) > r * 0.9; if (jump) { this.open = 0; this.cx = x; this.cz = z; } if (!whole && this.open++ < 12) return; const D = this.drive, cap = MOST[this.en.tier], fr = this.en.frustum, s = this.sph, y = this.en.rig.focus.y;
    const soon = this.open < 100; this.open = 100; if (soon) for (const c of D.cars) if (Math.hypot(c.at.x - x, c.at.z - z) > r * 1.3) c.going = true; this.cx = x; this.cz = z;
    D.fill(x, z, r, Math.min(1, U.uTraffic.value), cap, soon, (a, b) => { s.center.set(a, y, b); s.radius = 14; return !fr.intersectsSphere(s); }); if (soon) this.warm = 5;
  }
  private draw(mpp: number) {
    const cam = this.en.rig.cam.position, fr = this.en.frustum, base = this.en.city.base, big = Math.max(1, Math.min(1.75, mpp / 0.75)), out = 1 - THREE.MathUtils.smoothstep(mpp, FAR * 0.8, FAR), q = Math.max(0.6, this.en.city.quality), day = U.uLamps.value < 0.3, s = this.sph, one = (row: number, x: number, y: number, z: number, hx: number, hz: number, up: number, roll: number, seed: number, fade: number, on: number, L: number, W: number, H: number, lamps: number) => {
      s.center.set(x, y, z); s.radius = L * big + 14; if (!fr.intersectsSphere(s)) return; const d = Math.hypot(cam.x - x, cam.y - y, cam.z - z) / big, lod = d < 75 * q ? 0 : d < 380 * q ? 1 : 2, l = this.layers[row < CARS ? lod : 3 + Math.min(1, lod)], A = [x, y + 0.02, z, big], B = [hx, hz, up, roll], C = [row, seed, fade * out, on]; this.push(l, [A, B, C]); if (d < 900 * q || !day) this.push(this.under, [A, B, C, [L / 2, W / 2, H, lamps]]); };
    for (const c of this.drive.cars) {
      const k = KINDS[c.kind], a = c.at, on = (c.a < -0.7 || (c.v < 0.4 && c.a < 0.25) ? 1 : 0) + (c.blink < 0 ? 2 : c.blink > 0 ? 4 : 0), y = a.y + base; one(c.kind, a.x, y, a.z, a.hx, a.hz, a.up, a.roll, c.seed, c.fade, on, k.len, k.w, c.kind < CARS ? 1.5 : 2.9, 1);
      if (c.tow >= 0) { const t = KINDS[c.tow], h = k.hitch!, m = t.tow![0]; const x = a.x - (a.hx * h + c.hx * m) * big, z = a.z - (a.hz * h + c.hz * m) * big, dy = -(h + m) * a.up * big; one(c.tow, x, y + dy, z, c.hx, c.hz, a.up, a.roll, (c.seed * 7.31) % 1, c.fade, on, t.len, t.w, t.len > 10 ? 3.6 : 2.4, 0); }
    }
    for (const l of this.layers) this.flush(l); this.flush(this.under);
  }
}
