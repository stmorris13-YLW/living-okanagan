import * as THREE from 'three';
import { LOCALE, METRIC, height as tall } from '../../../shared/units.ts';
import type { Engine } from '../engine/engine.ts';
import { COMMON_FRAG, COMMON_VERT, U } from '../engine/env.ts';
import type { Circle } from '../engine/tiles.ts';
import type { Place } from '../ui/labels.ts';
import { MAP, type From, type PlaceCard, type Poi } from '../ui/place.ts';
import { addLayer, layer } from './layers.ts';
import { Part } from './late.ts';
import type { Gear, Shape } from './playgear.ts';
import type { Spot } from './world.ts';

/**
 * The playgrounds of a city, for parents: what stands in each, how such a piece is drawn, and what can be measured about the place.
 * /city/play.json is written by cities/<name>/bake/play.py from a list kept by hand; a city without it goes without. Which pieces a
 * playground has is from the city's own news and from local guides. Where each one stands inside it is published nowhere: they are set
 * out here so that nothing overlaps, and every card says so.
 */
export interface Kind { n: string; s: string; also: string; say: string; size: [number, number] }
/** what was measured or looked up on the map: shade at three hours in per cent, slope in per cent, metres to the nearest of each */
export interface Measured { shade?: [number, number, number]; slope?: number; street?: number; water?: [number, string]; toilets?: number; parking?: number; stop?: number; fence?: 1; /** made anew since the survey that the shade is reckoned from */ anew?: 1 }
export interface Playground {
  id: string; n: string; x: number; y: number; /** square metres */ a: number; /** its outline, [x, n] */ ring: [number, number][]; m: Measured; at?: string; ha?: number; dogs?: string;
  /** none where nobody has published what stands there */ gear?: Gear[]; say?: string; best?: string; surface?: string; floor?: 'rubber' | 'chips' | 'sand' | 'gravel'; opened?: string; colours?: string[]; fence?: 1; also?: string[]; facts?: Record<string, string>; unsure?: string; from?: string[];
  /** the model of the map stays, and nothing is drawn here */ keep?: 1; /** the outline is a plain shape, about where it lies */ guess?: 1; /** models of the map that are in its place */ clear?: [number, number, number][];
}
export interface PlayFile { read: string; map: string; flown: number; hours: number[]; sources: Record<string, [string, string]>; kinds: Record<string, Kind>; parks: Playground[] }

const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
/** a piece in a list: "Two saucer swings" says less than a name and a number, which can be looked down */
export function gearRow(g: Gear, k: Kind): [string, string] { const n = g.n ?? 1, many = n > 1 || !!g.count; return [many ? k.s : k.n, [many ? cap(g.count ?? String(n)) : null, g.t ? (many ? g.t : cap(g.t)) : null].filter(Boolean).join(': ') || 'Yes']; }
/** how far, as somebody with a child would say it: to 5 m close by, to 10 m further off */
export const about = (m: number) => (METRIC ? `about ${Math.max(5, Math.round(m / (m < 60 ? 5 : 10)) * (m < 60 ? 5 : 10))} m` : `about ${tall(m)}`);
const clockTime = (h: number) => (h === 12 ? 'noon' : `${((h + 11) % 12) + 1} ${h < 12 ? 'am' : 'pm'}`);
/** the shade of a July day in words, with the figures it rests on */
export function shadeWords(s: number[] | undefined, hours: number[], year: number, anew = false): string | null {
  if (!s) return null; const most = Math.max(...s), least = Math.min(...s), w = most < 10 ? 'Next to none' : least >= 60 ? 'Mostly shaded' : least >= 30 ? 'Good' : most >= 50 ? 'At some hours' : 'A little';
  return `${w} in July: ${s.map((v, i) => `${v}% at ${clockTime(hours[i])}`).join(', ')}. Reckoned from the trees and buildings of ${year}${anew ? ', before the park was last worked on' : ''}`;
}
const flat = (s: number | undefined) => (s === undefined ? null : s < 2 ? 'Level' : s < 5 ? `Nearly level (${s}%)` : `On a slope (${s}%)`);
/** metres from a point to the outline: less than nothing inside it */
export function toRing(r: [number, number][], x: number, y: number): number {
  let d = Infinity, on = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [ax, ay] = r[j], [bx, by] = r[i], ex = bx - ax, ey = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)); if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) on = !on; } return on ? -d : d;
}
/** a piece that can be looked at: which line of the list it is, and where it stands on the page's map */
export interface Stop { /** its line in the list */ i: number; name: string; note: string; say: string; x: number; z: number; /** metres across */ size: number; /** its top, above the ground */ top: number; maybe: boolean }
export function stops(p: Playground, kinds: Record<string, Kind>, /** see playgear.ts */ highest: (g: Gear) => number = () => 0): Stop[] {
  return (p.gear ?? []).flatMap((g, i) => { const k = kinds[g.k]; if (!k || !g.at?.length || g.k === 'bench' || g.k === 'table') return []; const [, note] = gearRow(g, k); return g.at.map(([x, y]) => ({ i, name: k.n, note: note === 'Yes' ? '' : note, say: k.say, x, z: -y, size: Math.max(...k.size), top: highest(g), maybe: !!g.maybe })); });
}
/** the bearing of a length on the ground, to the turn that lays it along x */
export const turned = (bearing: number) => { const t = (bearing * Math.PI) / 180; return Math.atan2(-Math.cos(t), Math.sin(t)); };

const FLOOR = { rubber: 0, chips: 1, sand: 2, gravel: 3 };
const SV = COMMON_VERT + 'attribute float sd; varying float vS; varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vS=sd; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const SF = COMMON_FRAG + /* glsl */ `varying float vS; varying vec3 vW; uniform float uFar,uFloor; uniform vec3 uA,uB;
void main(){
  REFLCLIP float px=max(length(dFdx(vW)),length(dFdy(vW)))*.8, al=clamp(.5-(vS-.16)/max(px,.02),0.,1.), n=noise(vW.xz*.045), f=noise(vW.xz*1.9), g=noise(vW.xz*.52), near=smoothstep(.09,.012,px); if(al<.01) discard; vec3 a; float rough=.02; int k=int(uFloor+.5);
  if(k==0){ float e=smoothstep(.0,.05+px*.05,n-.60+.10*(noise(vW.xz*.013)-.5)); a=mix(uA,uB,e); a*=.93+.14*mix(.5,f,near)+.05*g; rough=.012; }                       ${'' /* poured rubber, in two colours */}
  else if(k==1){ a=mix(vec3(.30,.185,.095),vec3(.42,.28,.16),g)*(.68+.62*mix(.5,f,near)); }
  else if(k==2){ a=mix(vec3(.60,.49,.33),vec3(.68,.57,.40),n)*(.92+.14*mix(.5,f,near)); }
  else { a=mix(vec3(.40,.38,.35),vec3(.52,.49,.44),g)*(.62+.72*mix(.5,f,near)); }
  float curb=clamp((.16+vS)/max(px,.02)+.5,0.,1.); a=mix(a,k==1||k==2?vec3(.30,.20,.115):vec3(.46,.455,.44),curb*.9); a*=1.-.22*smoothstep(-.5,-.16,vS)*(1.-curb);
  float dp=snowDepth(vW.y), sn=dp>.0005?patchy(hides(dp,rough),noise(vW.xz*.071)*.6+noise(vW.xz*.013)*.4):0.; a=mix(a,vec3(.86,.88,.92),sn); a*=1.-.28*uWet*(1.-sn);
  vec3 c=lit(a,terrainN(vW.xz,2.1),vW,1.); if(uXray>.01) c=mix(c,c*.3,uXray); gl_FragColor=vec4(fog(c,vW,cameraPosition),al*uFar);
}`;
const GV = COMMON_VERT + 'attribute vec4 paint; varying vec4 vC; varying vec3 vW,vN,vL; void main(){ vC=paint; vL=position; vN=normal; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';   // only ever moved, never turned
const GF = COMMON_FRAG + /* glsl */ `varying vec4 vC; varying vec3 vW,vN,vL; uniform float uFar;
void main(){ REFLCLIP if(uFar<.999&&h21(gl_FragCoord.xy)>uFar) discard; vec3 N=normalize(vN), V=normalize(cameraPosition-vW), a=vC.rgb; if(dot(N,V)<0.) N=-N; int k=int(vC.a+.5); float px=length(dFdx(vW))+length(dFdy(vW)), fine=smoothstep(.12,.015,px), shine=0., gloss=30.;
  if(k==0){ shine=.05; a*=.94+.1*noise(vL.xz*.6+vL.y*.4); } else if(k==1){ shine=.34; gloss=60.; a*=.8; }
  else if(k==2){ float g=noise(vec2(vL.x*.35+vL.z*.31,vL.y*.35)+vec2(vL.y*2.1,vL.x*1.7)*.35); a*=1.-.34*g*fine; a*=.86+.28*noise(vL.xz*.21+3.); }
  else if(k==4){ float s=noise(vW.xz*.05), r=noise(vW.xz*.9); a=mix(vec3(.142,.228,.074),mix(vec3(.47,.45,.29),vec3(.40,.41,.27),s)*.72,(1.-uGrass)*.72)*(.74+.5*mix(.5,r,fine)); } else if(k==5) a*=.9+.2*noise(vW.xz*1.7)*fine; else if(k==6) a*=.62+.7*noise(vL.xz*.4+vL.y*.3); else if(k==7){ shine=.5; N=normalize(N+vec3(noise(vW.xz*.7+uTime*.05)-.5,0.,noise(vW.zx*.7-uTime*.04)-.5)*.3); }
  a=mix(a,vec3(.86,.88,.92),hides(snowDepth(vW.y),.03)*smoothstep(.55,.9,N.y)*.9); vec3 c=lit(a,N,vW,.62+.38*clamp(vL.y*.9+.25,0.,1.));
  if(shine>0.){ vec3 R=reflect(-V,N); float fr=shine+(1.-shine)*.5*pow(1.-max(dot(N,V),0.),5.); c+=sky(R)*fr*(k==1?.75:.6)*step(0.,R.y); c+=uSunCol*pow(max(dot(normalize(uSunDir+V),N),0.),gloss)*shine*shadowAt(vW,N)*.6; }
  if(uXray>.01) c=mix(c,c*.3,uXray); gl_FragColor=vec4(fog(c,vW,cameraPosition),1.); }`;
const cast = new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', side: THREE.DoubleSide });
const GONE = 2300, SEEN = 1900;   // metres off at which the pieces are no longer drawn, and at which they begin to go

interface Built { group: THREE.Group; far: { value: number }; solid: THREE.Mesh; folk: THREE.Mesh; at: [number, number]; r: number }

export class PlayParks {
  file: PlayFile | null = null; private built = new Map<number, Built>(); private ready = false; /** the playground being looked round, by its place in the list */ inside = -1; /** begins the look round, where there is a way to */ scout: ((i: number) => void) | null = null;
  /** how the pieces are drawn, which is much, and wanted only near a playground */ private gear = new Part(() => import('./playgear.ts'));
  constructor(private en: Engine) {}
  /** before a look round: whether the pieces can be shown */ async pieces(): Promise<boolean> { return !!(await this.gear.want(true)); }
  async load(): Promise<PlayFile | null> {
    try { const r = await fetch('/city/play.json', { priority: 'low', cache: 'no-cache' }); if (!r.ok) return null; this.file = (await r.json()) as PlayFile; } catch { return null; }
    const f = this.file; addLayer({ id: 'play', name: 'Play parks', group: 'City life', on: true, icon: 'play', color: '#d2622a', far: 5, drawn: true, n: f.parks.length });
    this.en.city.clear(f.parks.flatMap((p) => (p.clear ?? []).map(([x, y, r]): Circle => [x, -y, r]))); this.en.city.whenExact(() => (this.ready = true)); return f;
  }
  stops(i: number): Stop[] { const f = this.file; return f?.parks[i] && !f.parks[i].keep ? stops(f.parks[i], f.kinds, this.gear.got?.highest) : []; }
  /** how far from its middle a playground reaches */
  reach(i: number) { const p = this.file!.parks[i]; return Math.max(...p.ring.map(([x, y]) => Math.hypot(x - p.x, y - p.y))); }
  spots(): Spot[] { return (this.file?.parks ?? []).map((p, i) => ({ id: `play:${i}`, n: p.n, x: p.x, z: -p.y, layer: 'play', size: p.gear ? 9 : 7 })); }
  names(): Place[] {
    const en = this.en; return (this.file?.parks ?? []).flatMap((p, i) => (this.own.has(i) ? [] : [Object.defineProperty({ n: p.n, x: p.x, z: -p.y, rank: p.gear ? 36 : 43, cls: 'mark', lo: 0, hi: p.gear ? 1.8 : 1, when: () => !!layer('play')?.on } as Place, 'pad', { enumerable: true, get: () => -16 * en.mpp })]));
  }
  /** the city's own landmarks that are one of these: the one card tells what is known here */
  private own = new Map<number, Poi>();
  join(marks: Poi[]) { this.file?.parks.forEach((p, i) => { const m = marks.find((q) => q.n === p.n && Math.hypot(q.x - p.x, q.z + p.y) < 150); if (!m) return; const q = this.place(i); Object.assign(m, { id: q.id, k: q.k, also: q.also, layers: q.layers, card: q.card }); this.own.set(i, m); }); }
  place(i: number): Poi {
    const p = this.file!.parks[i], K = this.file!.kinds, words = [...new Set((p.gear ?? []).flatMap((g) => [K[g.k].n, K[g.k].also]))]; return { id: `play:${i}`, n: p.n, k: 'Playground', x: p.x, z: -p.y, w: p.gear ? 1 : 0.5, also: ['play park', ...words, ...(p.fence || p.m.fence ? ['fenced'] : [])].join(', '), layers: ['play'], card: () => this.tell(i) };
  }
  card(id: string): Poi | null { const [k, i] = id.split(':'); return k === 'play' && this.file?.parks[+i] ? this.own.get(+i) ?? this.place(+i) : null; }
  poi(): Poi[] { return (this.file?.parks ?? []).map((_, i) => i).filter((i) => !this.own.has(i)).map((i) => this.place(i)); }
  /** for the list of play parks: those with the most to them first, and what is in them in a few words */
  list(): [Poi, string][] {
    const f = this.file; if (!f) return []; const n = (p: Playground) => p.gear?.filter((g) => g.k !== 'bench' && g.k !== 'table').length ?? 0;
    return f.parks.map((p, i) => ({ p, i })).sort((a, b) => n(b.p) - n(a.p) || a.p.n.localeCompare(b.p.n, LOCALE)).map(({ p, i }) => [this.own.get(i) ?? this.place(i), n(p) ? `${n(p)} kinds of equipment` : 'equipment not listed']);
  }
  private sources(p: Playground): From { const f = this.file!; const of = (...k: string[]) => k.map((q) => f.sources[q]).filter(Boolean); return [...of(...(p.from ?? []), 'layer'), [`${MAP[1][0]} (${f.map.slice(0, 7)})`, MAP[1][1]!], MAP[0], ...of('laser')]; }
  private tell(i: number): PlaceCard {
    const f = this.file!, p = f.parks[i], m = p.m, has = p.facts ?? {}, near = (k: 'toilets' | 'parking', what: string) => has[what] ?? (m[k] !== undefined ? `The nearest on the map ${about(m[k]!)} off` : 'Not known here');
    const gear = (p.gear ?? []).filter((g) => f.kinds[g.k]).map((g) => gearRow(g, f.kinds[g.k])), day = new Date(f.read + 'T12:00:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
    const water = m.water && `${m.water[1] === 'creek' ? 'A creek or river' : 'The nearest'} ${m.water[0] < 5 ? 'right beside it' : `${about(m.water[0])} off`}`;
    return {
      dist: 300, lies: true, text: [p.say ?? 'Nobody has published what stands here in a list that could be read, so no equipment is told or drawn. What can be measured about the place is below.', p.unsure].filter(Boolean).join('\n\n'),
      open: gear.length ? `Read on ${day}. Things are added, mended and taken away: look before you promise anything.` : undefined,
      acts: this.stops(i).length && this.scout ? [['Look round the playground', () => this.scout!(i), true]] : [], ...(p.gear && !p.keep ? { shape: 'representative' as const } : {}),
      rows: [...gear, ['Best for', p.best], ['Ground', p.surface ?? (p.gear ? 'Not known here' : null)], ['Shade', [has.Shade, shadeWords(m.shade, f.hours, f.flown, !!m.anew)].filter(Boolean).join('. ') || 'Not known here'], ['Fence', has.Fence ?? (m.fence ? 'Most or all of the way round, on the map' : 'None on the map, or in what was read')], ['Nearest street', m.street !== undefined ? `${cap(about(m.street))} off` : null], ['Water', water], ['Washrooms', near('toilets', 'Washrooms')], ['Parking', near('parking', 'Parking')], ['Bus stop', m.stop !== undefined ? `${cap(about(m.stop))} off` : null], ['Hours', has.Hours], ['Lie of the land', flat(m.slope)], ['Dogs in the park', p.dogs], ['Also in the park', p.also?.join('; ')], ['Opened', p.opened], ['Playground', `${Math.round(p.a / 10) * 10} m²${p.guess ? ', guessed' : ''}`], ['Address', p.at]],
      drawn: !p.gear ? undefined : p.keep ? 'What is drawn here is the general model of the map, not this list.' : `Which pieces there are is as listed. How each one looks, down to its slides, seats and colours, and where it stands inside the playground are our own reading${p.guess ? ', and so are the outline and just where in the park it lies' : ''}. Distances are in a straight line, on the map.`, from: this.sources(p),
    };
  }
  private build(i: number, { fence, folk, piece, Shape }: typeof import('./playgear.ts')): Built {
    const f = this.file!, p = f.parks[i], H = (x: number, z: number) => this.en.city.height(x, z), y0 = H(p.x, -p.y), group = new THREE.Group(), far = { value: 1 }, loc = (x: number, n: number) => H(x, -n) - y0; group.position.set(p.x, y0, -p.y);
    const xs = p.ring.map((q) => q[0]), ns = p.ring.map((q) => q[1]), [x0, x1, n0, n1] = [Math.min(...xs) - 1, Math.max(...xs) + 1, Math.min(...ns) - 1, Math.max(...ns) + 1], w = Math.ceil(x1 - x0) + 1, h = Math.ceil(n1 - n0) + 1, P: number[] = [], S: number[] = [], I: number[] = [];
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const x = x0 + a, n = n0 + b; P.push(x - p.x, loc(x, n) + 0.13, p.y - n); S.push(toRing(p.ring, x, n)); }
    for (let b = 0; b + 1 < h; b++) for (let a = 0; a + 1 < w; a++) { const o = b * w + a; if (Math.min(S[o], S[o + 1], S[o + w], S[o + w + 1]) < 0.3) I.push(o, o + 1, o + w, o + 1, o + w + 1, o + w); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('sd', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I); const hue = (hex: string, k: number) => { const c = new THREE.Color(hex); return new THREE.Vector3(c.r, c.g, c.b).multiplyScalar(k); };
    const ground = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uFar: far, uFloor: { value: FLOOR[p.floor ?? 'chips'] }, uA: { value: hue('#8d7f74', 0.66) }, uB: { value: hue('#667a86', 0.62) } }, vertexShader: SV, fragmentShader: SF, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -2000 })); ground.renderOrder = 3; group.add(ground);   // over the sand of a beach too, which the map draws a little proud
    const all = new Shape(), base = 0.12; for (const q of p.gear ?? []) for (const [x, n, b] of q.at ?? []) all.put(piece(q, p.colours), x - p.x, loc(x, n) + base, p.y - n, turned(b)); if (p.fence) { const o = fence(p.ring.map(([x, n]): [number, number] => [x - p.x, p.y - n]), 1.4, (x, z) => loc(p.x + x, p.y - z)); all.put(o, 0, 0, 0); }
    const mat = new THREE.ShaderMaterial({ uniforms: { ...U, uFar: far }, vertexShader: GV, fragmentShader: GF, side: THREE.DoubleSide }), mesh = (s: Shape) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3)); o.setAttribute('paint', new THREE.Float32BufferAttribute(s.c, 4)); const e = new THREE.Mesh(o, mat); e.renderOrder = 8; e.userData.cast = true; e.userData.depth = cast; group.add(e); return e; };
    const solid = mesh(all); const [fx, fn] = this.standAt(p), who = new Shape().put(folk(), fx - p.x, loc(fx, fn) + base, p.y - fn, 0.4), people = mesh(who); people.visible = false; group.updateMatrixWorld(true); for (const o of group.children) { o.matrixWorldAutoUpdate = false; } this.en.scene.add(group); return { group, far, solid, folk: people, at: [p.x, -p.y], r: this.reach(i) };
  }
  /** a free spot in the playground, near its middle, for the two who stand there for scale */
  private standAt(p: Playground): [number, number] {
    const K = this.file!.kinds, own = (p.gear ?? []).flatMap((g) => (g.at ?? []).map(([x, n, b]) => { const t = (b * Math.PI) / 180; return { x, n, s: Math.sin(t), c: Math.cos(t), l: K[g.k].size[0] / 2, w: K[g.k].size[1] / 2 }; })), free = (x: number, n: number) => own.reduce((d, q) => Math.min(d, Math.hypot(Math.max(0, Math.abs((x - q.x) * q.s + (n - q.n) * q.c) - q.l), Math.max(0, Math.abs((x - q.x) * q.c - (n - q.n) * q.s) - q.w))), 9);
    let best: [number, number] = [p.x, p.y], top = -Infinity; const r = this.reach(this.file!.parks.indexOf(p)); for (let a = -r; a <= r; a += 0.75) for (let b = -r; b <= r; b += 0.75) { const x = p.x + a, n = p.y + b; if (toRing(p.ring, x, n) > -0.8) continue; const s = Math.min(1.4, free(x, n)) * 10 - Math.hypot(a, b) * 0.25; if (s > top) { top = s; best = [x, n]; } } return best;
  }
  /** where the two stand who are there for scale, on the page's map */ folkAt(i: number): [number, number] { const [x, n] = this.standAt(this.file!.parks[i]); return [x, -n]; }
  private casting: THREE.Object3D[] = [];
  update() {
    const f = this.file; if (!f || !this.ready) return; const c = this.en.rig.cam.position, off = (p: Playground) => Math.hypot(c.x - p.x, c.z + p.y, c.y - this.en.city.height(p.x, -p.y)); const k = Math.min(1, this.en.rig.cam.fov / 20);   // a long lens sees further
    let made = false; f.parks.forEach((p, i) => { if (!p.gear || p.keep) return; const d = off(p) * k; let b = this.built.get(i); if (!b) { if (d > 2 * GONE) return; const G = this.gear.got; if (!G) { void this.gear.want(); return; } if (d > GONE || made) return; made = true; this.built.set(i, (b = this.build(i, G))); this.en.sDirty = true; } b.group.visible = d < GONE; b.far.value = Math.min(1, Math.max(0, (GONE - d) / (GONE - SEEN))); b.folk.visible = this.inside === i; });
    const now = [...this.built.values()].filter((b) => b.group.visible).flatMap((b) => [b.solid, b.folk]); if (now.length !== this.casting.length || now.some((o, i) => o !== this.casting[i])) { this.en.casters = this.en.casters.filter((o) => !this.casting.includes(o)).concat(now); this.casting = now; }
  }
}
