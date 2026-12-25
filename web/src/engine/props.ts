import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from './env.ts';

/**
 * What stands about a place drawn in detail: parked cars, moored boats, lamp posts, benches, signals, the lamps of a car park; and in its parks the
 * fences, goals, dugouts and floodlights of the fields and the railings of the footbridges. The tile gives the
 * place, the way it faces and the kind (tools/bake/detail.py PROP); its size and colour come from the place, so they hold still.
 */
export const KINDS = ['car', 'launch', 'yacht', 'davit', 'post', 'bench', 'signal', 'shelter', 'table', 'fence', 'backstop', 'goal', 'mast', 'dugout', 'stand', 'railing', 'board', 'bed', 'lotlamp'] as const;
/** how far off each kind stops being drawn, as a share of the farthest */
export const REACH = [1, 1, 1, 0.55, 0.55, 0.3, 0.6, 0.45, 0.3, 0.4, 0.7, 0.5, 1, 0.6, 0.6, 0.4, 0.35, 0.35, 0.6];
// a corner is an anchor, stretched to the size of the car it is on, and an offset in metres from it; and what it is made of
const enum P { Body, Glass, Top, Dark, White, Metal, Wood, Lamp, Cloth, Red, Amber, Green, Pole, Net, Leaf }
type Mesh = { off: number[]; anc: number[] };
const quadIx = [0, 1, 2, 0, 2, 3];
function face(m: Mesh, q: number[][], part: number, anchored = false) { for (const i of quadIx) { const v = q[i]; if (anchored) { m.off.push(0, 0, 0); m.anc.push(v[0], v[1], v[2], part); } else { m.off.push(v[0], v[1], v[2]); m.anc.push(0, 0, 0, part); } } }
/** a box, or a frustum where the top is drawn in by `t`; the first part is its sides, the second its top */
function boxy(m: Mesh, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, side: number, top = side, t = [0, 0, 0], anchored = false) {
  const a = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], b = [[x0 + t[0], y1, z0 + t[2]], [x1 - t[1], y1, z0 + t[2]], [x1 - t[1], y1, z1 - t[2]], [x0 + t[0], y1, z1 - t[2]]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; face(m, [a[i], a[j], b[j], b[i]], side, anchored); } face(m, b, top, anchored);
}
function wheels(m: Mesh) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2, b = ((k + 1) / 6) * Math.PI * 2, r = 0.34, A = [Math.cos(a) * r, 0.34 + Math.sin(a) * r], B = [Math.cos(b) * r, 0.34 + Math.sin(b) * r], z = sz * 0.02, w = -sz * 0.22;
    for (const v of [[0, 0.34, z], [A[0], A[1], z], [B[0], B[1], z], [A[0], A[1], z], [A[0], A[1], w], [B[0], B[1], z], [B[0], B[1], z], [A[0], A[1], w], [B[0], B[1], w]]) { m.off.push(...v); m.anc.push(sx * 0.61, 0, sz, P.Dark); }
  }
}
function hull(m: Mesh, L: number, W: number, h: number) {
  const top = [[-L, W * 0.88], [L * 0.25, W], [L * 0.72, W * 0.62], [L, 0]], lo = [[-L * 0.96, W * 0.7], [L * 0.2, W * 0.78], [L * 0.6, W * 0.42], [L * 0.86, 0]];
  for (const s of [1, -1]) {
    for (let i = 0; i < 3; i++) face(m, [[lo[i][0], -0.15, s * lo[i][1]], [lo[i + 1][0], -0.15, s * lo[i + 1][1]], [top[i + 1][0], h + (i + 1) * 0.06, s * top[i + 1][1]], [top[i][0], h + i * 0.06, s * top[i][1]]], P.White);
    for (let i = 1; i < 3; i++) face(m, [[top[i][0], h - 0.04 + i * 0.06, 0], [top[i][0], h - 0.04 + i * 0.06, s * top[i][1]], [top[i + 1][0], h - 0.04 + (i + 1) * 0.06, s * top[i + 1][1]], [top[i + 1][0], h - 0.04 + (i + 1) * 0.06, 0]], P.White);
    face(m, [[-L, h - 0.3, 0], [-L, h - 0.3, s * W * 0.84], [L * 0.25, h - 0.3, s * W * 0.92], [L * 0.25, h - 0.3, 0]], P.Wood);
  }
  face(m, [[-L * 0.96, -0.15, -W * 0.7], [-L * 0.96, -0.15, W * 0.7], [-L, h, W * 0.88], [-L, h, -W * 0.88]], P.White); face(m, [[L * 0.25, h - 0.3, -W * 0.9], [L * 0.25, h - 0.3, W * 0.9], [L * 0.25, h + 0.05, W * 0.95], [L * 0.25, h + 0.05, -W * 0.95]], P.White);
}
const pole = (m: Mesh, x: number, z: number, y0: number, y1: number, a: number, b: number, part = P.Pole) => boxy(m, x - a, x + a, y0, y1, z - a, z + a, part, part, [a - b, a - b, a - b]);
function shape(kind: string, near: boolean): Mesh {
  const m: Mesh = { off: [], anc: [] };
  if (kind === 'car') { boxy(m, -1, 1, 0, 1, -1, 1, P.Body, P.Body, [0.03, 0.05, 0.05], true); const c: Mesh = { off: [], anc: [] }; boxy(c, -1, 1, 0, 1, -1, 1, P.Glass, P.Top, [0, 0, 0], true); m.off.push(...c.off); m.anc.push(...c.anc); if (near) wheels(m); }
  if (kind === 'launch') { hull(m, 3.8, 1.25, 0.85); boxy(m, 0.2, 1.35, 0.8, 1.5, -0.95, 0.95, P.Glass, P.Glass, [0.1, 0.6, 0.15]); boxy(m, -2.9, -2.2, 0.55, 1.0, -0.9, 0.9, P.Cloth); boxy(m, -1.3, -0.7, 0.55, 1.15, 0.2, 0.8, P.Cloth); boxy(m, -1.3, -0.7, 0.55, 1.15, -0.8, -0.2, P.Cloth); boxy(m, -4.1, -3.75, 0.2, 1.25, -0.25, 0.25, P.Dark); if (near) boxy(m, -2.4, 0.3, 2.05, 2.15, -1.0, 1.0, P.Cloth); }
  if (kind === 'yacht') { hull(m, 4.3, 1.3, 0.95); boxy(m, -0.6, 2.2, 0.95, 1.45, -0.75, 0.75, P.White, P.White, [0.1, 0.5, 0.12]); boxy(m, -0.5, 1.6, 1.1, 1.3, -0.76, 0.76, P.Glass); pole(m, 0.7, 0, 1.2, 11.4, 0.09, 0.05, P.Metal); boxy(m, -3.2, 0.7, 2.1, 2.45, -0.14, 0.14, P.Cloth, P.Cloth, [0.1, 0, 0.06]); }
  if (kind === 'davit') { pole(m, 0, 0, 0, 8.6, 0.12, 0.07, P.Metal); boxy(m, 0, 2.3, 8.5, 8.62, -0.05, 0.05, P.Metal); boxy(m, 1.8, 2.6, 8.42, 8.56, -0.16, 0.16, P.Metal); face(m, [[1.85, 8.41, -0.14], [2.55, 8.41, -0.14], [2.55, 8.41, 0.14], [1.85, 8.41, 0.14]], P.Lamp); }
  if (kind === 'post') { pole(m, 0, 0, 0, 0.7, 0.17, 0.11); pole(m, 0, 0, 0.7, 3.7, 0.08, 0.06); boxy(m, -0.2, 0.2, 3.7, 4.25, -0.2, 0.2, P.Lamp, P.Pole, [-0.06, -0.06, -0.06]); boxy(m, -0.3, 0.3, 4.25, 4.5, -0.3, 0.3, P.Pole, P.Pole, [0.22, 0.22, 0.22]); }
  if (kind === 'bench') { boxy(m, -0.22, 0.24, 0.42, 0.48, -0.85, 0.85, P.Wood); boxy(m, -0.3, -0.22, 0.5, 0.92, -0.85, 0.85, P.Wood); for (const z of [-0.7, 0.62]) boxy(m, -0.24, 0.2, 0, 0.42, z, z + 0.08, P.Dark); }
  if (kind === 'signal') { pole(m, 0, 0, 0, 6.3, 0.13, 0.09, P.Metal); boxy(m, -0.05, 0.05, 5.75, 5.87, 0, 5.6, P.Metal); for (const z of [2.7, 5.2]) { boxy(m, -0.1, 0.1, 4.75, 5.8, z, z + 0.36, P.Dark); for (const [i, c] of [P.Red, P.Amber, P.Green].entries()) face(m, [[0.12, 5.5 - i * 0.32, z + 0.07], [0.12, 5.5 - i * 0.32, z + 0.29], [0.12, 5.72 - i * 0.32, z + 0.29], [0.12, 5.72 - i * 0.32, z + 0.07]], c); } }
  if (kind === 'shelter') { boxy(m, -0.8, 0.9, 2.35, 2.47, -1.9, 1.9, P.Metal); face(m, [[-0.7, 0.2, -1.8], [-0.7, 0.2, 1.8], [-0.7, 2.3, 1.8], [-0.7, 2.3, -1.8]], P.Glass); for (const z of [-1.8, 1.8]) { face(m, [[-0.7, 0.2, z], [0.3, 0.2, z], [0.3, 2.3, z], [-0.7, 2.3, z]], P.Glass); pole(m, 0.75, z, 0, 2.35, 0.04, 0.04, P.Dark); pole(m, -0.7, z, 0, 2.35, 0.04, 0.04, P.Dark); } boxy(m, -0.55, -0.15, 0.42, 0.48, -1.3, 1.3, P.Wood); }
  if (kind === 'table') { boxy(m, -0.4, 0.4, 0.7, 0.76, -0.9, 0.9, P.Wood); for (const x of [-0.85, 0.6]) boxy(m, x, x + 0.25, 0.4, 0.45, -0.9, 0.9, P.Wood); boxy(m, -0.7, 0.7, 0, 0.7, -0.5, -0.42, P.Dark, P.Dark, [0.5, 0.5, 0]); boxy(m, -0.7, 0.7, 0, 0.7, 0.42, 0.5, P.Dark, P.Dark, [0.5, 0.5, 0]); }
  // a piece of fence stands along z and is 3 m long, a piece of railing 2 m (tools/bake/detail.py PANEL, RAIL); what has a front faces +x
  const net = (x0: number, y0: number, x1: number, y1: number, z: number) => face(m, [[x0, y0, -z], [x0, y0, z], [x1, y1, z], [x1, y1, -z]], P.Net);
  if (kind === 'fence') { net(0, 0.05, 0, 1.2, 1.5); pole(m, 0, 1.5, 0, 1.28, 0.03, 0.03, P.Metal); boxy(m, -0.025, 0.025, 1.18, 1.23, -1.5, 1.5, P.Metal); }
  if (kind === 'backstop') { net(0, 0.05, 0, 5.5, 1.5); pole(m, 0, 1.5, 0, 5.6, 0.06, 0.05, P.Metal); for (const y of [1.2, 3.3, 5.45]) boxy(m, -0.03, 0.03, y, y + 0.06, -1.5, 1.5, P.Metal); }
  if (kind === 'goal') { for (const z of [-3.66, 3.66]) { pole(m, 0, z, 0, 2.44, 0.06, 0.06, P.White); face(m, [[0, 0, z], [-1.9, 0, z], [-0.7, 2.4, z], [0, 2.4, z]], P.Net); } boxy(m, -0.06, 0.06, 2.4, 2.52, -3.72, 3.72, P.White); net(-1.9, 0, -0.7, 2.4, 3.66); net(-0.7, 2.4, 0, 2.44, 3.66); }
  if (kind === 'mast') { pole(m, 0, 0, 0, 18.2, 0.24, 0.11, P.Metal); for (const y of [16.6, 17.8]) { boxy(m, -0.06, 0.06, y, y + 0.12, -1.9, 1.9, P.Metal); for (const z of [-1.6, -0.55, 0.55, 1.6]) boxy(m, 0.02, 0.4, y - 0.28, y + 0.24, z - 0.3, z + 0.3, P.White, P.Dark, [0, 0.16, 0.04]); } }
  if (kind === 'dugout') { boxy(m, -1.1, -1, 0, 2.3, -3.6, 3.6, P.Pole); for (const z of [-3.6, 3.5]) boxy(m, -1.1, 0.7, 0, 2.2, z, z + 0.1, P.Pole); boxy(m, -1.4, 1.3, 2.3, 2.42, -3.9, 3.9, P.Cloth); boxy(m, -0.8, -0.4, 0.42, 0.48, -3.2, 3.2, P.Metal); net(0.7, 0.05, 0.7, 1.2, 3.5); }
  if (kind === 'stand') { for (let i = 0; i < 5; i++) { boxy(m, 0.9 - i * 0.62, 1.2 - i * 0.62, 0.42 + i * 0.38, 0.47 + i * 0.38, -3, 3, P.Metal); boxy(m, 0.55 - i * 0.62, 0.85 - i * 0.62, 0.12 + i * 0.38, 0.16 + i * 0.38, -3, 3, P.Metal); } for (const z of [-2.8, 0, 2.7]) face(m, [[1.1, 0, z], [-1.7, 0, z], [-1.7, 1.9, z], [1.1, 0.4, z]], P.Dark); boxy(m, -1.78, -1.72, 1.9, 2.9, -3, 3, P.Metal); }
  if (kind === 'railing') { pole(m, 0, 1, -0.2, 1.2, 0.05, 0.05, P.Wood); boxy(m, -0.06, 0.06, 1.14, 1.2, -1, 1, P.Wood); for (const y of [0.15, 0.45, 0.8]) boxy(m, -0.025, 0.025, y, y + 0.09, -1, 1, P.Wood); }
  if (kind === 'board') { for (const z of [-0.62, 0.56]) boxy(m, -0.04, 0.04, 0, 2.0, z, z + 0.08, P.Wood); boxy(m, -0.03, 0.05, 0.85, 1.75, -0.54, 0.56, P.White); boxy(m, -0.3, 0.35, 2.0, 2.08, -0.85, 0.85, P.Wood, P.Wood, [0, 0, 0.05]); }
  if (kind === 'bed') { boxy(m, -0.6, 0.6, 0, 0.36, -1.5, 1.5, P.Wood, P.Leaf); for (let i = 0; i < 6; i++) boxy(m, -0.45 + (i % 2) * 0.5, 0.0 + (i % 2) * 0.5, 0.3, 0.55 + (i % 3) * 0.12, -1.35 + i * 0.46, -0.98 + i * 0.46, P.Leaf, P.Leaf, [0.1, 0.1, 0.1]); }
  if (kind === 'lotlamp') { boxy(m, -0.3, 0.3, 0, 0.75, -0.3, 0.3, P.Metal); pole(m, 0, 0, 0.75, 9.4, 0.1, 0.07, P.Metal); boxy(m, -0.05, 0.05, 9.3, 9.4, -1.0, 1.0, P.Metal); for (const z of [-1.15, 1.15]) { boxy(m, -0.22, 0.22, 9.28, 9.44, z - 0.35, z + 0.35, P.Pole); face(m, [[-0.2, 9.27, z - 0.32], [0.2, 9.27, z - 0.32], [0.2, 9.27, z + 0.32], [-0.2, 9.27, z + 0.32]], P.Lamp); } }
  return m;
}
/** [near, far] geometry of a kind; only a car has a plainer one for far off */
export function propGeometry(kind: number): THREE.BufferGeometry[] {
  const make = (near: boolean) => { const m = shape(KINDS[kind], near), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m.off), 3)); g.setAttribute('anc', new THREE.BufferAttribute(new Float32Array(m.anc), 4)); return g; };
  const near = make(true); return [near, kind <= 1 ? make(false) : near];
}

const V = COMMON_VERT + /* glsl */ `
attribute vec4 inst,anc; uniform float uKind,uLeaf; varying vec3 vW,vP; varying vec2 vQ; varying float vPart,vR,vAng;
float hh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
void main(){
  vec4 I=inst*32767.; float code=floor(I.w+.5), a=mod(code,512.)*6.2831853/512., r=hh(I.xyz*.01), r2=hh(I.zxy*.013); vPart=anc.w; vR=r; vAng=a; vec3 p=position; vec3 q=anc.xyz;
  if(uKind<.5){
    ${'' /* the usual run of a parking lot here: saloons, a third of them SUVs, a fifth pickups, a few vans */}
    int t=r2<.40?0:r2<.74?1:r2<.93?2:3; float L=t==0?2.25:t==1?2.32:t==2?2.8:2.6, belt=t==0?.84:t==1?1.:t==2?1.04:1.02, W=t==0?.89:t==1?.95:t==2?.99:1.;
    if(anc.w==1.||anc.w==2.){ vec4 c=t==0?vec4(-1.55,1.05,-.85,.35):t==1?vec4(-2.1,1.0,-1.85,.35):t==2?vec4(-.75,1.35,-.55,.6):vec4(-2.5,1.75,-2.45,1.1); float top=t==0?1.44:t==1?1.72:t==2?1.82:2.05;
      q=vec3(mix(q.x<0.?c.x:c.y,q.x<0.?c.z:c.w,q.y),mix(belt,top,q.y),q.z*W*mix(.93,t==3?.86:.74,q.y)); }
    else q=vec3(q.x*L,anc.w==3.?0.:mix(.26,belt,q.y),q.z*W);
    p+=q;
  } else if(uKind<2.5){ p*=vec3(.86+.3*r2); if(r>mix(.30,.79,uLeaf)) p*=0.; ${'' /* most boats are out of the water in winter */}
    p.y+=sin(uTime*1.1+r*40.)*.035; p.z+=p.y*sin(uTime*.8+r*70.)*.02; }
  vQ=p.zy; float s=sin(a), c=cos(a); p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); vP=p; vec4 w=modelMatrix*vec4(I.xyz*.0625+p,1.); if(uKind>.5&&uKind<2.5&&abs(w.y-p.y-uTide)<3.) w.y=uTide+p.y; ${'' /* boats float at whatever height the water has; on another lake, at that lake's */} vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const F = COMMON_FRAG + /* glsl */ `
varying vec3 vW,vP; varying vec2 vQ; varying float vPart,vR,vAng; uniform float uKind;
void main(){
  REFLCLIP
  ${'' /* wire netting: its strands near by, and from farther off as thin a veil as they would make */}
  if(vPart>12.5&&vPart<13.5){ float w=fwidth(vQ.x)+fwidth(vQ.y); vec2 g=abs(fract(vec2(vQ.x+vQ.y,vQ.x-vQ.y)*7.)-.5); if(w<.05?max(g.x,g.y)<.41:fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>.2) discard; }
  vec3 N=normalize(cross(dFdx(vP),dFdy(vP))), V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N; int k=int(vPart+.5); float r=fract(vR*17.3), spec=.12; vec3 alb=vec3(.5), emit=vec3(0.);
  vec3 cloth=r<.20?vec3(.05,.09,.20):r<.62?vec3(.68,.66,.60):r<.65?vec3(.28,.05,.06):r<.74?vec3(.09,.19,.18):r<.86?vec3(.40,.40,.39):vec3(.12,.12,.13);
  if(k==0||k==2){ alb=r<.26?vec3(.80,.80,.79):r<.46?vec3(.035,.037,.04):r<.62?vec3(.42,.43,.44):r<.76?vec3(.16,.17,.18):r<.85?vec3(.05,.12,.30):r<.93?vec3(.38,.03,.03):r<.97?vec3(.10,.16,.10):vec3(.50,.42,.30); spec=.4; }
  else if(k==1){ alb=vec3(.035,.045,.05); spec=.75; } else if(k==3) alb=vec3(.03);
  else if(k==4){ alb=vec3(.82); if(vP.y>.42&&vP.y<.6&&N.y<.5&&r>.35) alb=cloth; spec=.3; }
  else if(k==5) alb=vec3(.42,.44,.45); else if(k==6) alb=uKind>4.5?vec3(.30,.19,.11):vec3(.52,.44,.33); else if(k==7){ alb=vec3(.78,.76,.70); emit=vec3(1.,.80,.55)*uLamps*(uKind<3.5?2.6:1.7); }
  else if(k==8) alb=cloth; else if(k==12) alb=r<.5?vec3(.03,.12,.08):vec3(.03); else if(k==13) alb=vec3(.46,.48,.48);
  else if(k==14){ alb=mix(vec3(.10,.07,.045),r<.4?vec3(.09,.17,.04):r<.75?vec3(.13,.20,.06):vec3(.20,.16,.05),uLeaf); spec=0.; }
  if(k>=9&&k<=11){ ${'' /* the streets that cross take turns */}
    float t=mod(uTime+step(.7,abs(cos(vAng+.2)))*32.,64.), on=t<27.?11.:t<31.?10.:9.; vec3 lc=k==9?vec3(1.,.06,.03):k==10?vec3(1.,.55,.04):vec3(.04,1.,.42); alb=lc*.12; emit=abs(on-vPart)<.5?lc*mix(1.,2.4,uLamps):vec3(0.); }
  float sn=hides(snowDepth(vW.y),.02)*smoothstep(.45,.8,N.y)*.92; alb=mix(alb,vec3(.86,.88,.92),sn); spec*=1.-sn;
  vec3 c=lit(alb,N,vW,uKind<.5?mix(.55,1.,smoothstep(.1,.9,vP.y)):1.);
  vec3 R=reflect(-V,N); float fr=.05+.75*pow(1.-max(dot(N,V),0.),4.); c=mix(c,sky(vec3(R.x,max(R.y,.02),R.z))*mix(.4,1.,smoothstep(-.1,.4,R.y)),spec*fr); c+=uSunCol*pow(max(dot(R,uSunDir),0.),60.)*spec*.4*(1.-uCloud); c+=emit;
  if(uXray>.01) c=mix(c,c*.25,uXray);
  gl_FragColor=vec4(fog(c,vW,cameraPosition),1.);
}`;
const kindU = { uKind: { value: 0 } };
export const propMaterial = new THREE.ShaderMaterial({ uniforms: { ...U, ...kindU }, vertexShader: V, fragmentShader: F, side: THREE.DoubleSide });
export const propDepth = new THREE.ShaderMaterial({ uniforms: { ...U, ...kindU }, vertexShader: V, fragmentShader: 'varying float vPart; void main(){ if(vPart>12.5&&vPart<13.5) discard; }', side: THREE.DoubleSide, colorWrite: false });
/** A tile's things of one kind apiece: [kind, where its run starts, how many], the tile holding them kind by kind. */
export function runsOf(p: Int16Array): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let i = 0; i < p.length; i += 4) { const k = Math.floor(p[i + 3] / 512), l = out[out.length - 1]; if (l && l[0] === k) l[2]++; else out.push([k, i / 4, 1]); }
  return out.filter(([k]) => k >= 0 && k < KINDS.length);
}
