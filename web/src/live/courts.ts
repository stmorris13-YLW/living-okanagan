import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from '../engine/env.ts';

/**
 * Courts and playing fields up close: the painted surface and its lines, worked out in the shader so that they stay sharp at any
 * distance, and what stands about them. Where a court is, which way it lies and how many share an outline comes from the map
 * (tools/bake/outdoors.py); nets, hoops, goals, fences and the colour of the paint are what such a court usually has.
 */
/** [sport, x, n, bearing of the long side, length, width, how many along, how many across, 1 where they lie across, length and width of the lines, 1 lit | 2 half a court | 4 its floodlights are on the list of masts | 8 artificial turf] */
export type Pad = [string, number, number, number, number, number, number, number, number, number, number, number];
/** a ball field: [sport, x, n of home plate, bearing to second base, how far it reaches, metres between the bases, 1 lit | 4 as above | 16 fenced all round] */
export type Diamond = [string, number, number, number, number, number, number];
/** a running track: [sport, x, n, bearing, length, width, lanes, 1 lit] */
export type Oval = [string, number, number, number, number, number, number, number];
export type Court = Pad | Diamond | Oval;
export const SPORTS = ['tennis', 'pickleball', 'basketball', 'volleyball', 'soccer', 'gridiron', 'baseball', 'softball', 'track'];
const isPad = (c: Court): c is Pad => c.length === 12, isBall = (c: Court): c is Diamond => c.length === 7;
type Height = (x: number, z: number) => number;
/** from a court's own (along, across) to the map's [x, z] */
export const placer = (x: number, n: number, bearing: number) => { const t = (bearing * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t); return (a: number, b: number): [number, number] => [x + a * s + b * c, -(n + a * c - b * s)]; };
/** the courts that share an outline: the middle of each, along and across it */
export function cells(p: Pad): [number, number][] { const [, , , , l, w, i, j] = p, out: [number, number][] = []; for (let b = 0; b < j; b++) for (let a = 0; a < i; a++) out.push([-l / 2 + ((a + 0.5) * l) / i, -w / 2 + ((b + 0.5) * w) / j]); return out; }

/** what the boxes are made of */
export const STUFF = { metal: 0, dark: 1, white: 2, ring: 3, wood: 4, lamp: 5, yellow: 6, board: 7, net: 10, fence: 11, tape: 12 } as const;
/** [x, z, metres above the ground, turn (radians, x towards z), length, height, width, what of] */
export type Box = [number, number, number, number, number, number, number, number];
export function furniture(c: Court): Box[] {
  const out: Box[] = [], [k, x, n, bearing] = c, at = placer(x, n, bearing), t = Math.atan2(-Math.cos((bearing * Math.PI) / 180), Math.sin((bearing * Math.PI) / 180)), last = c[c.length - 1] as number, lit = (last & 5) === 1;   // poles are put up where the map says only that it is lit
  const put = (a: number, b: number, up: number, l: number, h: number, w: number, of: number, turn = 0) => { const [px, pz] = at(a, b); out.push([px, pz, up, t + turn, l, h, w, of]); };
  const pole = (a: number, b: number, h: number) => { put(a, b, 0, 0.2, h, 0.2, STUFF.metal); put(a, b, h, 0.5, 0.45, 1.7, STUFF.lamp); };
  if (isPad(c)) {
    const [, , , , l, w, , , across, L, W, flag] = c;
    for (const [a0, b0] of cells(c)) {
      const q = (p: number, r: number, up: number, len: number, h: number, wid: number, of: number) => (across ? put(a0 + r, b0 + p, up, wid, h, len, of) : put(a0 + p, b0 + r, up, len, h, wid, of));   // the court's own length and width
      if (k === 'tennis' || k === 'pickleball') { const s = k === 'tennis' ? L / 23.77 : L / 13.41, half = W / 2 + (k === 'tennis' ? 0.91 : 0.3) * s, h = k === 'tennis' ? 1 : 0.89; q(0, 0, 0.02, 0.04, h, half * 2, STUFF.net); q(0, 0, h - 0.04, 0.06, 0.07, half * 2, STUFF.tape); for (const e of [-1, 1]) q(0, e * half, 0, 0.1, h + 0.08, 0.1, STUFF.dark); }
      if (k === 'volleyball') { const half = W / 2 + 0.7; q(0, 0, 1.43, 0.04, 1, W, STUFF.net); q(0, 0, 2.4, 0.06, 0.08, W, STUFF.tape); q(0, 0, 1.4, 0.06, 0.06, W, STUFF.tape); for (const e of [-1, 1]) q(0, e * half, 0, 0.12, 2.6, 0.12, STUFF.metal); }
      if (k === 'basketball') for (const e of flag & 2 ? [1] : [-1, 1]) { const b = (d: number) => e * (L / 2 - d); q(b(-0.9), 0, 0, 0.16, 3.3, 0.16, STUFF.dark); q(b(0.1), 0, 3.2, 2, 0.1, 0.1, STUFF.dark); q(b(1.2), 0, 2.9, 0.05, 1.05, 1.8, STUFF.board); q(b(1.52), 0, 3.05, 0.5, 0.04, 0.5, STUFF.ring); }
      if (k === 'soccer') { const s = Math.min(1, Math.max(0.55, Math.min(L / 105, W / 68))), g = 7.32 * s, h = 2.44 * s; for (const e of [-1, 1]) { for (const r of [-1, 1]) { q((e * L) / 2, (r * g) / 2, 0, 0.12, h, 0.12, STUFF.white); q(e * (L / 2 + 0.75), (r * g) / 2, 0, 1.5, h, 0.03, STUFF.net); } q((e * L) / 2, 0, h - 0.06, 0.12, 0.12, g, STUFF.white); q(e * (L / 2 + 1.5), 0, 0, 0.03, h, g, STUFF.net); } }
      if (k === 'gridiron') { const s = L / 137.2; for (const e of [-1, 1]) { const p = e * (L / 2 - 18.3 * s); q(p, 0, 0, 0.2, 3.05, 0.2, STUFF.yellow); q(p, 0, 3.05, 0.12, 0.12, 5.64, STUFF.yellow); for (const r of [-1, 1]) q(p, r * 2.82, 3.05, 0.12, 6.1, 0.12, STUFF.yellow); } }
    }
    if (k === 'tennis' || k === 'pickleball') { const a = l / 2 - 0.3, b = w / 2 - 0.3, h = k === 'tennis' ? 3 : 2.4; for (const e of [-1, 1]) { put(e * a, 0, 0, 0.05, h, b * 2, STUFF.fence); put(0, e * b, 0, a * 2, h, 0.05, STUFF.fence); } }
    if (lit) { const big = k === 'soccer' || k === 'gridiron', h = big ? 18 : 8.5; for (const a of big ? [-0.36, 0, 0.36] : [-0.25, 0.25]) for (const e of [-1, 1]) pole(a * l, e * (w / 2 + (big ? 3 : 0.4)), h); }
  } else if (isBall(c)) {
    const [, , , , reach, base] = c, s = base / 27.4, r = Math.SQRT1_2, line = (d: number, off: number, side: number): [number, number] => [d * r - off * r, side * (d * r + off * r)];
    put(-7 * s - 1, 0, 0, 0.05, 5, 8, STUFF.fence); for (const e of [-1, 1]) { const [a, b] = line(1, 7.6 * s + 1, e); put(a, b, 0, 8, 5, 0.05, STUFF.fence, (e * Math.PI) / 4); const [a1, b1] = line(base * 0.72, 8 * s + 1, e); put(a1, b1, 0, base * 0.9, 1.8, 0.05, STUFF.fence, (e * Math.PI) / 4); const [a2, b2] = line(base * 0.55, 6.4 * s + 1, e); put(a2, b2, 0, 6, 0.45, 0.4, STUFF.wood, (e * Math.PI) / 4); }
    if (last & 16) {   // out along the foul lines, and round the outfield from one to the other
      const off = 3, from = base * 1.25, R = reach - 1, to = Math.sqrt(R * R - off * off), len = to - from, end = Math.PI / 4 + Math.asin(off / R), n = 12, seg = (2 * end) / n;
      for (const e of [-1, 1]) { const [a, b] = line(from + len / 2, off, e); put(a, b, 0, len, 1.8, 0.05, STUFF.fence, (e * Math.PI) / 4); }
      for (let i = 0; i < n; i++) { const g = -end + (i + 0.5) * seg, r0 = R * Math.cos(seg / 2); put(r0 * Math.cos(g), r0 * Math.sin(g), 0, 2 * R * Math.sin(seg / 2), 2.4, 0.05, STUFF.fence, g + Math.PI / 2); }
    }
    if (lit) for (const e of [-1, 1]) for (const d of [base * 0.6, reach * 0.62]) { const [a, b] = line(d, 11, e); pole(a, b, 18); }
  } else if (lit) for (const a of [-0.3, 0.3]) for (const e of [-1, 1]) pole(a * c[4], e * (c[5] / 2 + 3), 16);
  return out;
}

/** a floodlight mast that stands where the city's own list has it, turned to the nearest court */
export function mast([x, n]: [number, number], list: Court[]): Box[] {
  let best = Infinity, t = 0; for (const c of list) { const ball = isBall(c), [a, b] = placer(c[1], c[2], c[3])(ball ? c[4] * 0.45 : 0, 0), d = Math.hypot(a - x, b + n); if (d < best) { best = d; t = Math.atan2(b + n, a - x); } }
  return [[x, -n, 0, t, 0.28, 18, 0.28, STUFF.metal], [x, -n, 18, t, 0.5, 0.45, 3.4, STUFF.lamp], [x, -n, 17.2, t, 0.5, 0.45, 3.4, STUFF.lamp]];
}

/** metres that the ground of a court reaches past its outline, to cover the line the map itself draws there */
export const EDGE = 0.9;
/** The ground a court covers, as squares that follow the land: position, place on it (q), and what is painted there (A, B) */
export function surfaces(list: Court[], height: Height, step = 12) {
  const P: number[] = [], Q: number[] = [], A: number[] = [], B: number[] = [], I: number[] = [];
  for (const c of list) {
    const [k, x, n, bearing] = c, at = placer(x, n, bearing), kind = SPORTS.indexOf(k), seed = Math.abs(Math.sin(x * 12.9898 + n * 78.233) * 43758.5453) % 1; if (kind < 0) continue;
    let a0: number, a1: number, b0: number, b1: number, qa = 0, qb = 0, a: number[], b: number[];
    if (isPad(c)) { const [, , , , l, w, i, j, turn, L, W, flag] = c; [a0, a1, b0, b1] = [-l / 2 - EDGE, l / 2 + EDGE, -w / 2 - EDGE, w / 2 + EDGE]; qa = l / 2; qb = w / 2; a = [l / i, w / j, L, W]; b = [kind, turn + 2 * i + 128 * j, flag, seed]; }
    else if (isBall(c)) { const [, , , , reach, base, lit] = c, r = Math.max(reach, base * 1.6); [a0, a1, b0, b1] = [-9, r, -r * 0.74, r * 0.74]; a = [base, r, 0, 0]; b = [kind, 0, lit, seed]; }
    else { const [, , , , l, w, lanes, lit] = c; [a0, a1, b0, b1] = [-l / 2, l / 2, -w / 2, w / 2]; a = [l, w, lanes, 0]; b = [kind, 0, lit, seed]; }
    const i = Math.max(1, Math.ceil((a1 - a0) / step)), j = Math.max(1, Math.ceil((b1 - b0) / step)), o = P.length / 3;
    for (let v = 0; v <= j; v++) for (let u = 0; u <= i; u++) { const p = a0 + ((a1 - a0) * u) / i, r = b0 + ((b1 - b0) * v) / j, [px, pz] = at(p, r); P.push(px, height(px, pz) + 0.12, pz); Q.push(p + qa, r + qb); A.push(...a); B.push(...b); }
    for (let v = 0; v < j; v++) for (let u = 0; u < i; u++) { const m = o + v * (i + 1) + u; I.push(m, m + i + 1, m + 1, m + 1, m + i + 1, m + i + 2); }
  }
  return { P, Q, A, B, I };
}

const GV = COMMON_VERT + 'attribute vec2 q; attribute vec4 A,B; varying vec3 vW; varying vec2 vQ; varying vec4 vA,vB; void main(){ vW=position; vQ=q; vA=A; vB=B; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }';
const GF = COMMON_FRAG + /* glsl */ `
varying vec3 vW; varying vec2 vQ; varying vec4 vA,vB; uniform float uFar; float px;
float ink(float d,float w){ return clamp((w*.5-abs(d))/px+.5,0.,1.)*min(1.,w/px+.08); }                      ${'' /* a line w metres wide, never harder than a pixel */}
float box(vec2 p,vec2 h){ vec2 d=abs(p)-h; return length(max(d,0.))+min(max(d.x,d.y),0.); }
float inside(float d){ return clamp(.5-d/px,0.,1.); }
float along(float d,float w,float t,float a,float b){ return ink(d,w)*step(a,t)*step(t,b); }                  ${'' /* and only from a to b */}
vec3 turf(float m){ float s=noise(vW.xz*.05), r=noise(vW.xz*.31); vec3 g=mix(vec3(.142,.228,.074),mix(vec3(.47,.45,.29),vec3(.40,.41,.27),s)*.72,(1.-uGrass)*.72); return g*(.80+.30*r+.10*s)*(1.+m*.07); }
vec3 clay(){ return mix(vec3(.40,.225,.125),vec3(.47,.29,.17),noise(vW.xz*.23))*(.92+.16*noise(vW.xz*1.7)); }
void main(){
  REFLCLIP px=max(length(dFdx(vW)),length(dFdy(vW)))*.8; int k=int(vB.x+.5); float fl=vB.z+.1, lights=step(.5,mod(fl,2.)), half_=step(1.5,fl), sd=vB.w; vec3 a=vec3(.2), white=vec3(.80,.80,.77); float al=1., l=0., hard=0., w=.05, lamp=.6;
  if(k<=5){
    float m0=floor(vB.y+.5), cj=floor(m0/128.), ci=floor((m0-cj*128.)*.5); vec2 c=vA.xy, cnt=vec2(ci,cj), p=vQ-c*(clamp(floor(vQ/c),vec2(0.),cnt-1.)+.5); float out0=box(vQ-c*cnt*.5,c*cnt*.5); al=inside(out0-.7); if(mod(m0,2.)>.5) p=p.yx; vec2 h=vA.zw*.5, r=abs(p); float d=box(p,h); w=max(.05,.0021*vA.z);
    if(k==0){ hard=1.; float s=h.x/11.885; vec3 in_=sd<.42?vec3(.045,.115,.265):sd<.72?vec3(.055,.165,.095):sd<.86?vec3(.075,.20,.31):vec3(.27,.085,.055), out_=sd<.42?(fract(sd*9.)<.6?vec3(.065,.155,.085):vec3(.10,.115,.125)):sd<.72?vec3(.255,.085,.06):sd<.86?vec3(.045,.115,.225):vec3(.06,.15,.085);
      a=mix(out_,in_,inside(d)); w=.06*s; l=max(ink(d+w*.5,w),max(along(r.y-h.y*.75,w,r.x,-1.,h.x),max(along(r.x-6.4*s,w,r.y,-1.,h.y*.75),max(along(p.y,w,r.x,-1.,6.4*s),along(p.y,w,r.x,h.x-.25,h.x))))); }
    else if(k==1){ hard=1.; float s=h.x/6.705, nv=2.13*s; vec3 in_=sd<.5?vec3(.045,.125,.29):sd<.8?vec3(.06,.18,.10):vec3(.09,.10,.28); a=mix(sd<.5?vec3(.065,.165,.09):sd<.8?vec3(.05,.12,.24):vec3(.12,.13,.14),mix(in_,sd<.5?vec3(.06,.19,.12):vec3(.27,.10,.06),step(r.x,nv)),inside(d)); l=max(ink(d+w*.5,w),max(along(r.x-nv,w,r.y,-1.,h.y),along(p.y,w,r.x,nv,h.x))); }
    else if(k==2){ hard=1.; bool hf=half_>.5; float s=hf?h.x/7.:h.x/14., e=hf?h.x-p.x:h.x-r.x; vec2 b=vec2(e-1.575*s,p.y); vec3 key=sd<.45?vec3(.30,.075,.055):sd<.75?vec3(.05,.11,.24):vec3(.06,.16,.09); a=sd<.6?vec3(.135,.135,.135):sd<.8?vec3(.06,.15,.085):vec3(.17,.16,.15); a*=.86+.28*noise(vW.xz*.6);
      float lane=box(vec2(e-2.9*s,p.y),vec2(2.9,2.45)*s); if(sd>.3) a=mix(a,key,inside(lane)*inside(d)*.9); float arc=min(6.75*s,h.y-.45*s);
      l=max(ink(d+w*.5,w),max(ink(lane+w*.5,w),max(along(length(vec2(e-5.8*s,p.y))-1.8*s,w,e,0.,99.),along(length(b)-arc,w,b.x,0.,99.)))); l=max(l,along(r.y-arc,w,e,0.,1.575*s)); l*=step(-w,-d); if(!hf) l=max(l,max(along(p.x,w,r.y,-1.,h.y),ink(length(p)-1.8*s,w))); }
    else if(k==3){ a=mix(vec3(.66,.56,.40),vec3(.58,.48,.33),noise(vW.xz*.17))*(.93+.14*noise(vW.xz*vec2(2.1,.7))*smoothstep(.4,.05,px)); l=ink(d+.04,.09)*.9; white=vec3(.06,.16,.38); al=smoothstep(0.,1.2,min(min(vQ.x,vQ.y),1.2)); }
    else { float s=min(h.x/52.5,h.y/34.), m=0.; w=.12; al=smoothstep(.9,.35,out0+(noise(vW.xz*.9)-.5)*.3); { vec2 u=vQ/(c*cnt); lamp=mix(.10,.46,smoothstep(0.,9.,-out0))+.20*smoothstep(.34,.10,min(u.y,1.-u.y))*(.5+.5*cos((u.x-.5)*17.45))*smoothstep(-.5,3.,-out0); }
      if(k==4){ m=step(.5,fract(p.x/11.))*2.-1.; vec2 g=vec2(h.x-r.x,r.y); float pb=box(vec2(g.x,p.y),vec2(16.5,20.16)*s), gb=box(vec2(g.x,p.y),vec2(5.5,9.16)*s);
        l=max(ink(d,w),max(along(p.x,w,r.y,-1.,h.y),max(ink(length(p)-9.15*s,w),max(ink(length(p),.5),ink(length(vec2(g.x-11.*s,p.y)),.4))))); l=max(l,max(ink(pb,w),ink(gb,w))*step(0.,g.x)); l=max(l,along(length(vec2(g.x-11.*s,p.y))-9.15*s,w,g.x,16.5*s,99.)); l=max(l,along(length(vec2(g.x,r.y-h.y))-1.*s,w,d,-9.,0.)); }
      else { s=h.x/68.6; float yd=.9144*s, f=h.x-18.3*s, z=mod(r.x+2.5*yd,5.*yd)-2.5*yd; l=max(ink(d,.2),max(along(r.x-f,.2,r.y,-1.,h.y),along(z,w,r.y,-1.,step(r.x,f)*h.y))); float ht=mod(r.x+.5*yd,yd)-.5*yd; l=max(l,along(ht,w,abs(r.y-h.y+21.9*s),-1.,.35)*step(r.x,f)); m=step(.5,fract(p.x/(10.*yd)))*2.-1.; }
      a=turf(m*smoothstep(4.,1.,px)*.8); if(fl>8.) a=vec3(.060,.150,.052)*(.93+.10*noise(vW.xz*.31))*(1.+m*.05*smoothstep(4.,1.,px)); }                ${'' /* artificial turf: darker, even, and green all year */}
  } else if(k==8){
    hard=.6; vec2 p=abs(vQ); float R=vA.y*.5, s=vA.x*.5-R, d=length(vec2(max(p.x-s,0.),p.y))-R, W=vA.z*1.22; al=inside(d)*inside(-d-W); a=vec3(.40,.085,.045); a*=.9+.2*noise(vW.xz*.4);
    float n=mod(-d+.61,1.22)-.61; w=.06; l=ink(n,w); l=max(l,along(vQ.x-s*.92,.08,vQ.y,R-W,R)); if(al<.01) discard;
  } else {
    float b=vA.x, s=b/27.4, R=length(vQ), off=(abs(vQ.y)-vQ.x)*.70711, in_=(vQ.x+abs(vQ.y))*.70711; vec2 mound=vec2(k==6?18.44*s:b*.72,0.);   ${'' /* off: metres outside the foul line; in_: metres along it */}
    float skin=length(vQ-mound)-(k==6?28.96*s:19.8*s*1.5), dirt=max(skin,off-2.4*s); vec2 g=vec2(vQ.x-b*.70711,vQ.y), dia=vec2(g.x+g.y,g.x-g.y)*.70711; float sq=box(dia,vec2(b*.5-1.7*s)); if(k==6) dirt=max(dirt,-sq);
    dirt=min(dirt,R-4.*s); if(k==6) dirt=min(dirt,length(vQ-mound)-2.75*s); float ed=(noise(vW.xz*.7)-.5)*.5, out_=max(max(off-9.*s,R-vA.y+1.),-vQ.x-7.*s);
    float stripe=step(.5,fract((vQ.x+vQ.y)/13.))*2.-1.; a=mix(turf(stripe*smoothstep(4.,1.,px)*.7),clay(),inside(dirt+ed)); al=smoothstep(1.5,-1.5,out_+ed*2.);
    w=.1; l=along(off,w,in_,1.2,vA.y*.94); vec2 q1=vec2(abs(in_-b),off+.2), q2=dia-vec2(b*.5); l=max(l,max(inside(box(q1,vec2(.24))),max(inside(box(q2,vec2(.24))),inside(box(vQ,vec2(.24)))))); l=max(l,inside(box(vQ-mound,vec2(.08,.32)))); if(al<.01) discard;
  }
  a=mix(a,white,l*mix(.95,.72,float(k>=4&&k!=8)));
  if(hard>.5) a*=.93+.12*noise(vW.xz*.09);
  float dp=snowDepth(vW.y), sn=0.; if(dp>.0005) sn=patchy(hides(dp,hard>.5?.013:.020),noise(vW.xz*.071)*.6+noise(vW.xz*.013)*.4); a=mix(a,vec3(.86,.88,.92),sn); a*=1.-.3*uWet*hard*(1.-sn);
  vec3 N=terrainN(vW.xz,2.1), c=lit(a,N,vW,1.); if(uWet>.02&&hard>.5){ vec3 V=normalize(cameraPosition-vW); c+=sky(reflect(-V,N))*(.03+.5*pow(1.-max(V.y,0.),5.))*uWet*(1.-sn); }
  c+=a*vec3(1.,.95,.86)*uLamps*lights*(1.-sn)*step(6.,uHour)*step(uHour,22.5)*lamp;                              ${'' /* floodlit in the evening, unless it lies under snow */}
  if(uXray>.01) c=mix(c,c*.3,uXray); gl_FragColor=vec4(fog(c,vW,cameraPosition),al*uFar);
}`;
const BV = COMMON_VERT + /* glsl */ `attribute vec4 iPos,iSize; attribute float iOf; uniform float uPx; varying vec3 vW,vN,vL; varying float vOf;
void main(){ float c=cos(iPos.w), s=sin(iPos.w), d=length((viewMatrix*vec4(iPos.xyz,1.)).xyz), t=uPx*d*.8; vec3 g=mix(vec3(1.),clamp(vec3(t)/iSize.xyz,vec3(1.),vec3(3.)),step(iSize.xyz,vec3(.4)));   ${'' /* a post or a rail is kept wide enough to see */}
  vec3 z=iSize.xyz*g, p=(position+vec3(0.,.5,0.))*z; vL=vec3(position.x,position.y+.5,position.z)*iSize.xyz; vOf=iOf; vN=vec3(c*normal.x-s*normal.z,normal.y,s*normal.x+c*normal.z); vec4 w=vec4(iPos.xyz+vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z),1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const BF = COMMON_FRAG + /* glsl */ `varying vec3 vW,vN,vL; varying float vOf; uniform float uFar;
void main(){ REFLCLIP int k=int(vOf+.5); vec3 N=normalize(vN), V=normalize(cameraPosition-vW), a=vec3(.36,.37,.38), e=vec3(0.); float al=1., px=length(dFdx(vW))+length(dFdy(vW)); if(dot(N,V)<0.) N=-N;
  if(k==1) a=vec3(.045,.055,.05); else if(k==2||k==12) a=vec3(.78); else if(k==3){ float r=length(vL.xz); if(r>.25||r<.20) discard; a=vec3(.62,.13,.03); } else if(k==4) a=vec3(.30,.20,.12); else if(k==6) a=vec3(.70,.52,.05);
  else if(k==5){ a=vec3(.5); e=vec3(1.,.95,.86)*uLamps*step(6.,uHour)*step(uHour,22.5)*2.2*(1.-hides(snowDepth(vW.y),.02)); } else if(k==7){ vec2 q=vec2(abs(vL.z),vL.y); a=vec3(.72); float t=max(step(.85,q.x),max(step(q.y,.05),step(1.,q.y))); t=max(t,step(q.x,.30)*step(.17,q.y)*step(q.y,.62)*(1.-step(q.x,.25)*step(.22,q.y)*step(q.y,.57))); a=mix(a,vec3(.40,.06,.04),t*smoothstep(.12,.03,px)); }
  else if(k>=10){ float u=abs(vL.x)>abs(vL.z)?vL.x:vL.z, v=vL.y; ${'' /* netting and chain link: seen as wires close by, as a grey veil from further off */}
    float s=k==11?.075:.05, f=smoothstep(.010,.035,px); vec2 q=k==11?vec2(u+v,u-v)/s:vec2(u,v)/s; vec2 g=abs(fract(q)-.5); float wire=smoothstep(.36,.44,max(g.x,g.y)); al=mix(wire,.26,f)*(k==11?.75:.6); a=k==11?vec3(.05,.06,.055):vec3(.10);
    if(k==11){ float post=abs(fract(u/3.)-.5)*3.; float bar=max(smoothstep(1.46-px*.5,1.47,post),step(v,.05)); al=max(al,bar*.9*mix(1.,.5,smoothstep(.05,.4,px))); } }
  a=mix(a,vec3(.86,.88,.92),hides(snowDepth(vW.y),.02)*smoothstep(.6,.9,N.y)*step(vOf,9.5)*.85); vec3 c=lit(a,N,vW,.9)+e; if(uXray>.01) c=mix(c,c*.3,uXray); gl_FragColor=vec4(fog(c,vW,cameraPosition),al*uFar); }`;

/** every court of the city: two draws for the ground and the solid things, one for what is netting */
export class Courts {
  group = new THREE.Group(); private far = { value: 1 }; private near = { value: 1 }; private solid: THREE.Object3D[] = []; private spots: [number, number][];
  constructor(list: Court[], private height: Height, masts: [number, number][] = []) {
    const s = surfaces(list, height), g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', s.P, 3], ['q', s.Q, 2], ['A', s.A, 4], ['B', s.B, 4]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); g.setIndex(s.I);
    const ground = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uFar: this.far }, vertexShader: GV, fragmentShader: GF, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -40 })); ground.frustumCulled = false; ground.renderOrder = 3; this.group.add(ground);
    const all = [...list.flatMap(furniture), ...masts.flatMap((m) => mast(m, list))]; for (const net of [false, true]) { const b = all.filter((q) => q[7] >= 10 === net); if (b.length) { const m = this.boxes(b, net); this.solid.push(m); this.group.add(m); } }
    this.spots = list.map((c) => [c[1], -c[2]]);
  }
  private boxes(b: Box[], net: boolean) {
    const u = new THREE.BoxGeometry(1, 1, 1), g = new THREE.InstancedBufferGeometry(), pos = new Float32Array(b.length * 4), size = new Float32Array(b.length * 4), of = new Float32Array(b.length); g.index = u.index; g.setAttribute('position', u.getAttribute('position')); g.setAttribute('normal', u.getAttribute('normal'));
    b.forEach(([x, z, up, t, l, h, w, o], i) => { pos.set([x, this.height(x, z) + 0.12 + up, z, t], i * 4); size.set([l, h, w, 0], i * 4); of[i] = o; });
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(pos, 4)); g.setAttribute('iSize', new THREE.InstancedBufferAttribute(size, 4)); g.setAttribute('iOf', new THREE.InstancedBufferAttribute(of, 1)); g.instanceCount = b.length;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uFar: this.near }, vertexShader: BV, fragmentShader: BF, transparent: net, depthWrite: !net, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = net ? 11 : 8; return m;
  }
  update(on: boolean, cam: THREE.Vector3, dist: number) {
    let d = Infinity; if (on && dist < 9000) for (const [x, z] of this.spots) { const q = Math.hypot(x - cam.x, z - cam.z); if (q < d) d = q; } this.group.visible = d < 9000; if (!this.group.visible) return;
    this.far.value = Math.min(1, Math.max(0, (9000 - dist) / 2500)); const close = dist < 2600; for (const o of this.solid) o.visible = close; this.near.value = Math.min(1, Math.max(0, (2600 - dist) / 500));
  }
}
