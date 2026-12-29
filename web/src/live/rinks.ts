import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from '../engine/env.ts';
import type { Engine } from '../engine/engine.ts';
import { CITY, type City } from '../../../shared/city.ts';

/**
 * Outdoor ice rinks (city.json "rinks"): the ice for as long as its season lasts, and skaters going round while it is open. Nobody
 * publishes who is on the ice, so the skaters are simulated: how many follows the hour and the day of the week.
 */
export type Rink = NonNullable<City['rinks']>[number];
const local = (ms: number, tz: string) => { const f = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' }).formatToParts(ms).map((p) => [p.type, p.value])); return { day: `${f.year}-${f.month}-${f.day}`, h: +f.hour + +f.minute / 60, off: f.weekday === 'Sat' || f.weekday === 'Sun' }; };
/** Is there ice, and is the rink open, at this moment? */
export function rinkAt(r: Rink, ms: number, tz = CITY.tz): { ice: boolean; open: boolean } {
  const { day, h } = local(ms, tz), ice = day >= r.season[0] && day <= r.season[1]; return { ice, open: ice && h >= r.hours[0] && h < r.hours[1] };
}
/** How full the ice is thought to be, 0 to 1: quiet at dawn, fullest after school and work and on weekend afternoons, thinning late. */
export function crowd(r: Rink, ms: number, tz = CITY.tz): number {
  if (!rinkAt(r, ms, tz).open) return 0; const { h, off } = local(ms, tz), bump = (at: number, w: number) => Math.exp(-(((h - at) / w) ** 2));
  return Math.min(1, 0.05 + (off ? 0.95 * bump(14.5, 2.6) + 0.7 * bump(19, 1.9) : 0.3 * bump(12.5, 1.4) + 0.45 * bump(16, 1.5) + 0.75 * bump(19, 1.8)));
}
/** A place on the way round: `s` 0 to 1 anticlockwise seen from above, `lane` 0 at the edge to 1 at the middle line. [along the length, across it, heading from the length] */
export function round(r: Rink, s: number, lane: number): [number, number, number] {
  const R = (r.size[1] / 2) * (1 - 0.72 * lane) - 0.9, a = r.size[0] / 2 - r.size[1] / 2, P = 4 * a + 2 * Math.PI * R; let d = (((s % 1) + 1) % 1) * P;
  if (d < 2 * a) return [-a + d, -R, 0]; d -= 2 * a; if (d < Math.PI * R) { const t = d / R - Math.PI / 2; return [a + R * Math.cos(t), R * Math.sin(t), t + Math.PI / 2]; }
  d -= Math.PI * R; if (d < 2 * a) return [a - d, R, Math.PI]; d -= 2 * a; const t = d / R + Math.PI / 2; return [-a + R * Math.cos(t), R * Math.sin(t), t + Math.PI / 2];
}

const V = COMMON_VERT + /* glsl */ `attribute vec4 iPos; attribute float iHue,part; varying vec3 vW,vN; varying float vK,vHue;
void main(){ float c=cos(iPos.w), s=sin(iPos.w), sw=sin(uTime*4.2+iHue*37.); vec3 p=position; if(part<.5) p.x+=sw*.22*(1.-p.y/.85)*sign(p.z); ${'' /* legs swing by turns; the body leans into the stride */}
  p.x+=p.y*.10; p.z+=p.y*.05*sw; p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); vN=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c); vec4 w=vec4(iPos.xyz+p,1.); vW=w.xyz; vK=part; vHue=iHue; gl_Position=projectionMatrix*viewMatrix*w; }`;
const F = COMMON_FRAG + /* glsl */ `varying vec3 vW,vN; varying float vK,vHue;
void main(){ REFLCLIP float r=fract(vHue*7.31); vec3 coat=r<.2?vec3(.55,.05,.05):r<.36?vec3(.04,.10,.28):r<.5?vec3(.03):r<.62?vec3(.62,.36,.04):r<.74?vec3(.05,.24,.20):r<.86?vec3(.45,.10,.26):vec3(.62,.62,.60);
  vec3 a=vK<.5?mix(vec3(.03,.035,.05),vec3(.10,.11,.15),fract(vHue*3.7)):vK<1.5?coat:vK<2.5?vec3(.50,.34,.25):mix(vec3(.5,.06,.06),vec3(.08),step(.5,fract(vHue*13.1))); vec3 c=lit(a,normalize(vN),vW,1.)+a*uLamps*.7; gl_FragColor=vec4(fog(c,vW,cameraPosition),1.); }`;
const IV = COMMON_VERT + 'attribute float up; varying vec3 vW; varying vec2 vQ; varying float vUp; attribute vec2 q; void main(){ vW=position; vQ=q; vUp=up; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }';
const IF = COMMON_FRAG + /* glsl */ `varying vec3 vW; varying vec2 vQ; varying float vUp;
void main(){ REFLCLIP float px=length(dFdx(vW)); vec3 V=normalize(cameraPosition-vW), N=vec3(0.,1.,0.);
  if(vUp<.5){ gl_FragColor=vec4(fog(lit(vec3(.46,.45,.43),N,vW,.9)+vec3(1.,.8,.55)*uLamps*.10,vW,cameraPosition),1.); return; } ${'' /* the kerb round it */}
  ${'' /* cut and dusted by blades, most of all along the way everyone goes round */}
  float cut=noise(vec2(vQ.x*.9+noise(vQ*.35)*5.,vQ.y*3.7))*.6+noise(vQ.yx*vec2(5.3,.8)+3.)*.4; vec3 a=mix(vec3(.70,.80,.87),vec3(.90,.93,.95),smoothstep(.35,.75,cut)*mix(.45,1.,smoothstep(.3,.05,px)*.6+.4));
  vec3 c=lit(a,N,vW,1.); vec3 R=reflect(-V,N); c=mix(c,sky(R),.10+.55*pow(1.-max(V.y,0.),4.)); c+=uSunCol*pow(max(dot(R,uSunDir),0.),220.)*.8*(1.-uCloud); c+=a*vec3(1.,.93,.80)*uLamps*.42; gl_FragColor=vec4(fog(c,vW,cameraPosition),1.); }`;
/** a small person on skates, facing along x: legs, coat, face, hat */
function skater(): THREE.BufferGeometry {
  const P: number[] = [], N: number[] = [], K: number[] = [], put = (x: number, y: number, z: number, w: number, h: number, d: number, k: number) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.getAttribute('position'), n = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(k); } };
  put(0, 0.42, 0.1, 0.17, 0.85, 0.15, 0); put(0, 0.42, -0.1, 0.17, 0.85, 0.15, 0); put(0, 1.12, 0, 0.27, 0.58, 0.44, 1); put(0.03, 1.1, 0.29, 0.14, 0.52, 0.12, 1); put(0.03, 1.1, -0.29, 0.14, 0.52, 0.12, 1); put(0.02, 1.52, 0, 0.2, 0.2, 0.19, 2); put(0, 1.66, 0, 0.23, 0.12, 0.22, 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(K, 1)); return g;
}
const h1 = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

interface Sheet { r: Rink; group: THREE.Group; people: THREE.Mesh; pos: THREE.InstancedBufferAttribute; most: number; y: number; go: Float32Array }
export class Rinks {
  group = new THREE.Group(); private sheets: Sheet[] = []; private due = 0; private full = new Map<Rink, number>();
  constructor(private en: Engine, private now: () => number, /** another season is being previewed */ private thaw: () => boolean = () => false, private list: Rink[] = CITY.rinks ?? []) { for (const r of list) en.city.whenExact(() => this.build(r)); en.scene.add(this.group); }
  /** a point of the rink's own (along, across) on the map: [x, z] */
  private at(r: Rink, a: number, b: number): [number, number] { const t = (r.bearing * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t); return [r.at[0] + a * s - b * c, -(r.at[1] + a * c + b * s)]; }
  private build(r: Rink) {
    const [cx, cz] = this.at(r, 0, 0), group = new THREE.Group(), y = this.en.city.height(cx, cz) + 0.14, P: number[] = [], Q: number[] = [], S: number[] = [], R = r.size[1] / 2, a = r.size[0] / 2 - R, ring = (d: number) => Array.from({ length: 48 }, (_, i): [number, number] => { const t = ((i + 0.5) / 48) * Math.PI * 2, c = Math.cos(t); return [(c > 0 ? a : -a) + (R + d) * c, (R + d) * Math.sin(t)]; });
    const v = (q: [number, number], h: number, up: number) => { const [x, z] = this.at(r, q[0], q[1]); P.push(x, y + h, z); Q.push(q[0], q[1]); S.push(up); }, ice = ring(0), kerb = ring(0.45), n = ice.length;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; v([0, 0], 0, 1); v(ice[i], 0, 1); v(ice[j], 0, 1); v(ice[i], 0.16, 0); v(kerb[i], 0.16, 0); v(kerb[j], 0.16, 0); v(ice[i], 0.16, 0); v(kerb[j], 0.16, 0); v(ice[j], 0.16, 0); v(kerb[i], 0.16, 0); v(kerb[i], -0.6, 0); v(kerb[j], -0.6, 0); v(kerb[i], 0.16, 0); v(kerb[j], -0.6, 0); v(kerb[j], 0.16, 0); v(ice[i], 0, 0); v(ice[i], 0.16, 0); v(ice[j], 0.16, 0); v(ice[i], 0, 0); v(ice[j], 0.16, 0); v(ice[j], 0, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(Q, 2)); g.setAttribute('up', new THREE.Float32BufferAttribute(S, 1));
    const sheet = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: IV, fragmentShader: IF, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -40 })); sheet.renderOrder = 6; group.add(sheet);
    // about one skater to 15 square metres when it is full
    const most = Math.round((r.size[0] * r.size[1]) / 15), ig = new THREE.InstancedBufferGeometry(), src = skater(), pos = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); pos.setUsage(THREE.DynamicDrawUsage); for (const k of ['position', 'normal', 'part']) ig.setAttribute(k, src.getAttribute(k));
    ig.setAttribute('iPos', pos); ig.setAttribute('iHue', new THREE.InstancedBufferAttribute(Float32Array.from({ length: most }, (_, i) => h1(i + 3)), 1)); ig.instanceCount = 0; const people = new THREE.Mesh(ig, new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: V, fragmentShader: F })); people.frustumCulled = false; people.renderOrder = 8; group.add(people);
    group.visible = false; this.group.add(group); this.sheets.push({ r, group, people, pos, most, y, go: Float32Array.from({ length: most }, (_, i) => h1(i + 91)) });
  }
  /** what a card or a label says of a rink at this moment */
  state(name: string): string | null { const r = this.list.find((q) => q.name === name); if (!r) return null; const { ice, open } = this.thaw() ? { ice: false, open: false } : rinkAt(r, this.now()); return open ? 'Open for skating now; the skaters are simulated' : ice ? 'Closed for the night' : 'No ice at this date'; }
  update(dt: number) {
    const cam = this.en.rig.cam.position, t = this.now(), check = (this.due -= dt) <= 0; if (check) this.due = 0.5;
    for (const s of this.sheets) {
      const [x, z] = this.at(s.r, 0, 0), d = Math.hypot(cam.x - x, cam.y - s.y, cam.z - z); if (check) { s.group.visible = d < 9000 && !this.thaw() && rinkAt(s.r, t).ice; this.full.set(s.r, crowd(s.r, t)); }
      const n = d < 1500 ? Math.round(s.most * (this.full.get(s.r) ?? 0)) : 0; (s.people.geometry as THREE.InstancedBufferGeometry).instanceCount = n; s.people.visible = n > 0; if (!s.group.visible || !n) continue;
      const len = 2 * s.r.size[0], a = s.pos.array as Float32Array, b = (s.r.bearing * Math.PI) / 180;
      for (let i = 0; i < n; i++) { const lane = h1(i + 7) ** 1.3, v = 1.3 + 2.6 * h1(i + 17) * (1 - lane * 0.6); s.go[i] = (s.go[i] + (v * Math.min(dt, 0.2)) / (len * (1 - lane * 0.45))) % 1; const [p, q, hd] = round(s.r, s.go[i], Math.min(1, Math.max(0, lane + 0.07 * Math.sin(s.go[i] * 40 + i)))), [px, pz] = this.at(s.r, p, q); a.set([px, s.y, pz, Math.PI / 2 - b + hd], i * 4); }
      s.pos.needsUpdate = true;
    }
  }
}
