import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from '../engine/env.ts';

/** Small things drawn many times over, each a few boxes: ski chairs and towers, golfers, carts and flags. */

/** what a box is made of: the last number of its row */
export const DARK = 0, /** the thing's own colour */ OWN = 1, GLASS = 2, /** a panel lit at night */ LAMP = 3, SKIN = 4, WHITE = 5, CLOTH = 6;

/** boxes [x, y, z, width, height, depth, made of], as triangles */
export function boxes(list: number[][]): THREE.BufferGeometry {
  const P: number[] = [], N: number[] = [], S: number[] = [];
  for (const [x, y, z, w, h, d, s] of list) { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.getAttribute('position'), n = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); S.push(s); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('shade', new THREE.Float32BufferAttribute(S, 1)); return g;
}

const VERT = COMMON_VERT + /* glsl */ `
attribute float shade; attribute vec4 iPos; attribute vec3 iSize,iCol; varying vec3 vW,vN,vC; varying float vS; uniform float uMin,uPx,uWide,uMost;
// iPos: place and bearing; iSize: scale along x, y, z. A thing uWide metres wide is kept at least uMin pixels wide from afar, up to uMost times its size
void main(){ float c=cos(iPos.w), s=sin(iPos.w); vec3 p=position*iSize; float d=length((viewMatrix*vec4(iPos.xyz,1.)).xyz); p*=max(1.,min(uMost,uMin*uPx*d/uWide)); p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z); vec4 w=vec4(iPos.xyz+p,1.); vW=w.xyz; vN=vec3(c*normal.x-s*normal.z,normal.y,s*normal.x+c*normal.z); vS=shade; vC=iCol; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = COMMON_FRAG + /* glsl */ `
varying vec3 vW,vN,vC; varying float vS;
void main(){ REFLCLIP float s=vS; vec3 N=normalize(vN);
  vec3 a=s<.5?vec3(.20,.215,.23):s<1.5?vC:s<2.5?vec3(.09,.12,.15):s<3.5?vec3(.40,.38,.35):s<4.5?vec3(.56,.37,.26):s<5.5?vec3(.80,.80,.77):vec3(.34,.31,.26); a=mix(a,vec3(.86,.89,.93),hides(snowDepth(vW.y),.02)*smoothstep(.6,.9,N.y)*.85);
  vec3 c=lit(a,N,vW,.9); if(s>1.5&&s<3.5) c+=vec3(1.,.74,.42)*uLamps*(s>2.5?.55:.35); if(uXray>.01) c=mix(c,c*.3,uXray); gl_FragColor=vec4(fog(c,vW,cameraPosition),1.); }`;

export interface Instances { mesh: THREE.Mesh; /** x, y, z, bearing */ pos: Float32Array; size: Float32Array; col: Float32Array; /** draw only the first so many */ count: (n: number) => void; touch: () => void }
/** `n` copies of a shape. One `wide` metres wide stays at least `min` pixels wide on the screen, until it is `most` times its real size. */
export function instanced(geo: THREE.BufferGeometry, n: number, min: number, wide = 2.2, most = 4): Instances {
  const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'shade']) g.setAttribute(k, geo.getAttribute(k));
  const pos = new Float32Array(n * 4), size = new Float32Array(n * 3).fill(1), col = new Float32Array(n * 3), a = new THREE.InstancedBufferAttribute(pos, 4); a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iPos', a); g.setAttribute('iSize', new THREE.InstancedBufferAttribute(size, 3)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(col, 3)); g.instanceCount = n;
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uMin: { value: min }, uWide: { value: wide }, uMost: { value: most } }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide })); mesh.frustumCulled = false; mesh.renderOrder = 7;
  return { mesh, pos, size, col, count: (k) => { g.instanceCount = k; }, touch: () => { a.needsUpdate = true; } };
}
