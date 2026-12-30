import * as THREE from 'three';
import { CITY } from '../../../shared/city.ts';
import { POOL } from './sheet.ts';

/** Uniforms shared by reference across every material in the city. */
const v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });
const f = (v = 0) => ({ value: v });
export const U = {
  uSunDir: v3(0.4, 0.7, 0.3), uSunCol: v3(2.6, 2.4, 2.1), uSkyCol: v3(0.5, 0.6, 0.75), uGndCol: v3(0.3, 0.28, 0.25),
  uHorizon: v3(0.8, 0.85, 0.9), uZenith: v3(0.3, 0.5, 0.8), uFogCol: v3(0.8, 0.85, 0.9), uFogDen: f(0.00002), uHaze: f(0), uFocusDist: f(5000),
  uYear: f(9999), uNight: f(0), uLamps: f(0), uTime: f(0), uHour: f(12), uWet: f(0), uLeaf: f(1), uAutumn: f(0), uSpring: f(0), uBloom: f(0), uGrass: f(1),
  /** metres of snow on open ground at eight heights: the first uSnowY.x metres above the sea, the rest uSnowY.y apart */
  uSnowAt: { value: new Float32Array(8) }, uSnowY: { value: new THREE.Vector2(0, 300) }, /** degree-days of frost so far this winter at the same heights */ uFrost: { value: new Float32Array(8) },
  /** how far off the trees stop being drawn one by one, and the share of the woods that keeps its needles */ uTreeFar: f(5000), uEvergreen: f(0.14), /** 1 where the tiles say how closely the woods stand */ uGrown: f(0), /** 1 where the tiles know the slope of the beaches */ uBeach: f(0),
  /** where the haze that hides the map's east edge begins: far out over an ocean, at the edge for a map with land all round */ uEast: f(CITY.lake ? -200 : -30000),
  uShadowMap: { value: null as THREE.Texture | null }, uShadowMat: { value: new THREE.Matrix4() }, uShadowOn: f(1), uShadowTexel: f(1 / 4096), uShadowWorld: f(1),
  uNoise: { value: null as THREE.Texture | null }, uHeight: { value: null as THREE.Texture | null }, uHeightBox: { value: new THREE.Vector4(0, 0, 1, 1) },
  /** the slope of the ground where a city knows it better than the rest (finer.ts), and where that is */ uFine: { value: null as THREE.Texture | null }, uFineBox: { value: new THREE.Vector4(1e9, 1e9, 1, 1) }, /** what covers it: under trees, bare rock, green, open country */ uCover: { value: null as THREE.Texture | null }, uCoverBox: { value: new THREE.Vector4(1e9, 1e9, 1, 1) },
  uCloudOff: { value: new THREE.Vector2() }, uCloud: f(0.2), uWind: { value: new THREE.Vector2(1, 0) }, uTide: f(CITY.lake?.level ?? 0), uWave: f(0.4),
  uRefl: f(0), uReflOn: f(0), uReflTex: { value: null as THREE.Texture | null }, uRes: { value: new THREE.Vector2(1, 1) }, uTraffic: f(0.5), uTrafficOn: f(1), uXray: f(0), uPx: f(0.001), uMoonDir: v3(-0.4, 0.5, 0.2), uMoon: f(0), uFlash: f(0), uPlain: f(0), /** 1 for a city that asks to look as it does from the air (city.json "look") */ uLook: f(CITY.look === 'natural' ? 1 : 0),
  /** a colour laid over the land (web/src/live/warmth.ts), as strong as its alpha times uWarmOn */ uWarm: { value: null as THREE.Texture | null }, uWarmOn: f(0),
  /** a lake with a level of its own (sheet.ts): west, north, east and south of its part of the map, and how high it stands; and the level the reflections are mirrored about */ uPool: { value: POOL ? new THREE.Vector4(POOL.x0, POOL.z0, POOL.x1, POOL.z1) : new THREE.Vector4(1, 1, 0, 0) }, uPoolY: f(POOL?.level ?? 0), uMirror: f(CITY.lake?.level ?? 0),
};
/** how high the open water stands at a point */
const STANDS = /* glsl */ `uniform vec4 uPool; uniform float uPoolY; float stands(vec2 p){ return p.x>=uPool.x&&p.y>=uPool.y&&p.x<uPool.z&&p.y<uPool.w?uPoolY:uTide; }`;

export const COMMON_FRAG = /* glsl */ `
precision highp float; precision highp sampler2D; precision highp sampler2DShadow;
uniform vec3 uSunDir,uSunCol,uSkyCol,uGndCol,uHorizon,uZenith,uFogCol,uMoonDir;
uniform float uFogDen,uHaze,uFocusDist,uNight,uLamps,uTime,uHour,uWet,uLeaf,uAutumn,uSpring,uBloom,uGrass,uShadowOn,uShadowTexel,uShadowWorld,uCloud,uXray,uPx,uMoon,uFlash,uPlain,uTraffic,uTrafficOn,uTide,uWave,uRefl,uReflOn,uTreeFar,uEvergreen,uGrown,uBeach,uEast,uLook; uniform float uSnowAt[8],uFrost[8]; uniform vec2 uSnowY;
uniform vec2 uCloudOff,uWind; uniform vec4 uHeightBox,uFineBox;
uniform sampler2DShadow uShadowMap; uniform sampler2D uNoise,uHeight,uFine,uWarm; uniform float uWarmOn; uniform mat4 uShadowMat;
// true where a 4 km far tile must give way to a loaded 1 km tile. Integer maths, because floating-point powers of two are not exact on every GPU.
bool farMasked(vec2 L,float mask){ vec2 c=floor((vec2(L.x,-L.y)+2000.)/1000.); if(c.x<0.||c.x>3.||c.y<0.||c.y>3.) return false; int b=int(c.y)*4+int(c.x); return ((int(mask+.5)>>b)&1)==1; }
${STANDS} uniform float uMirror;
// the mirrored pass for water reflections keeps only what stands above the water
#define REFLCLIP if(uRefl>.5&&vW.y<uMirror+.05) discard;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float noise(vec2 p){return texture(uNoise,p).r;}
// snow lies by height: metres of it on open ground at y. How much of a surface d metres hide is tanh(d/s), after Yang and others (1997), with s the roughness of the surface
float snowDepth(float y){ float f=clamp((y-uSnowY.x)/uSnowY.y,0.,6.999); int i=int(f); return mix(uSnowAt[i],uSnowAt[i+1],f-float(i)); }
float frost(float y){ float f=clamp((y-uSnowY.x)/uSnowY.y,0.,6.999); int i=int(f); return mix(uFrost[i],uFrost[i+1],f-float(i)); }
float hides(float d,float s){ return tanh(min(d/s,6.)); } // a GPU's tanh of a large number is not a number
// a thin fall lies in patches: k of the surface is white, chosen by the noise n
float patchy(float k,float n){ return clamp((k*1.5-.25-(n-.5)*(1.-k)*2.4),0.,1.)*step(.004,k); }
float shadowAt(vec3 wp, vec3 N){
  if(uShadowOn<.5) return 1.;
  float ndl=clamp(dot(N,uSunDir),0.,1.);
  vec3 p=wp+N*uShadowWorld*(1.4-ndl)*1.6;
  vec4 c=uShadowMat*vec4(p,1.); vec3 s=c.xyz/c.w*.5+.5;
  if(s.z>1.||s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.;
  float e=min(min(s.x,1.-s.x),min(s.y,1.-s.y)); float fade=smoothstep(0.,.06,e);
  s.z-=.0006; float a=h21(gl_FragCoord.xy)*6.283; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a)); float r=0.;
  for(int i=0;i<7;i++){float t=(float(i)+.5)/7.;vec2 o=R*(vec2(cos(float(i)*2.4),sin(float(i)*2.4))*sqrt(t)*2.1);r+=texture(uShadowMap,vec3(s.xy+o*uShadowTexel,s.z));}
  return mix(1.,r/7.,fade);
}
float cloudAt(vec2 xz){
  vec2 p=xz*.000055+uCloudOff; float n=noise(p)*.62+noise(p*2.7+.3)*.26+noise(p*7.1+.7)*.12;
  return smoothstep(.74-uCloud*.5,.98-uCloud*.42,n+.06);
}
float cloudShadow(vec3 wp){ return 1.-.5*cloudAt(wp.xz-uSunDir.xz/max(uSunDir.y,.25)*1400.)*smoothstep(0.,.15,uCloud)*(1.-smoothstep(.8,1.,uCloud)); }
vec3 sky(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uHorizon,uZenith,1.-exp(-h*3.6)); float s=max(dot(d,uSunDir),0.); c+=uSunCol*(pow(s,350.)*1.2+pow(s,9.)*.055)*(1.-uCloud*.85); return c; }
vec3 lit(vec3 alb, vec3 N, vec3 wp, float ao){
  float ndl=max(dot(N,uSunDir),0.); float sh=ndl>0.?shadowAt(wp,N)*cloudShadow(wp):0.;
  vec3 amb=mix(uGndCol,uSkyCol,N.y*.5+.5);
  vec3 moon=vec3(.10,.14,.24)*uMoon*max(dot(N,uMoonDir),0.);
  return alb*(uSunCol*ndl*sh+(amb+moon)*ao+uFlash*vec3(1.6,1.7,2.1));
}
vec3 fog(vec3 c, vec3 wp, vec3 cam){
  if(uWarmOn>.003){ vec4 w=texture(uWarm,(wp.xz-uHeightBox.xy)/uHeightBox.zw); vec3 t=pow(w.rgb,vec3(2.2)); float l=dot(c,vec3(.25,.6,.15)); c=mix(c,t*(l*.85+(.04+.10*uLamps)*(1.-.62*uNight)+.30*dot(uSkyCol+uGndCol,vec3(.17))),w.a*uWarmOn*.82); }
  float d=distance(wp,cam), k=1./(1.+uFocusDist/7000.); float x=max(0.,d-uFocusDist*.8);
  float f=1.-exp(-x*uFogDen*(.25+.75*k)); f=max(f,uHaze*(1.-exp(-d/uFocusDist*1.1))*(.35+.65*k)); f*=mix(1.,exp(-max(wp.y,0.)*.0016),.6);
  vec4 b=uHeightBox; float e=min(wp.x-b.x-700.,min(wp.z-b.y-1200.,b.y+b.w-1700.-wp.z)); e-=(noise(wp.xz*.00017)-.5)*2600.; f=max(f,1.-smoothstep(-200.,3000.,e)); float east=b.x+b.z-wp.x; f=max(f,1.-smoothstep(uEast,3000.,east));
  return mix(c,uFogCol,clamp(f,0.,1.));
}
vec3 terrainN(vec2 xz,float k){
  vec2 uv=(xz-uHeightBox.xy)/uHeightBox.zw, e=1./vec2(textureSize(uHeight,0)); if(e.x*uHeightBox.z>100.) e*=.5;   // to the next height on either side; on the coarse ones half as far, which is as sharp as they can be without edges
  float l=texture(uHeight,uv-vec2(e.x,0.)).r,r=texture(uHeight,uv+vec2(e.x,0.)).r,d=texture(uHeight,uv-vec2(0.,e.y)).r,t=texture(uHeight,uv+vec2(0.,e.y)).r;
  return normalize(vec3((l-r)*k,2.*e.x*uHeightBox.z,(d-t)*k));
}
// the ground where it is known better: how it falls to the east and to the south, how far it stands above the ground about it (-1 to 1, a hollow to a ridge), and how much of this to go by
vec4 finer(vec2 xz){ vec2 uv=(xz-uFineBox.xy)/uFineBox.zw, q=min(uv,1.-uv)*uFineBox.zw; vec3 t=(texture(uFine,uv).rgb*255.-128.)/127.; return vec4(t.xy*2.5,t.z,smoothstep(15.,100.,min(q.x,q.y))); }
`;
export const COMMON_VERT = /* glsl */ `precision highp float; uniform float uTime,uTide; ${STANDS}`;

/** Tileable value-noise texture: cheap clouds, water and surface variation. */
export function makeNoise(n = 256): THREE.DataTexture {
  const d = new Uint8Array(n * n), oct = [8, 16, 32, 64], acc = new Float32Array(n * n);
  let seed = 1337; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  oct.forEach((k, o) => {
    const g = Float32Array.from({ length: k * k }, rnd), amp = 0.5 ** o;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = (x / n) * k, fy = (y / n) * k, ix = Math.floor(fx), iy = Math.floor(fy);
      let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      const G = (a: number, b: number) => g[((b % k) * k) + (a % k)];
      acc[y * n + x] += amp * ((G(ix, iy) * (1 - u) + G(ix + 1, iy) * u) * (1 - v) + (G(ix, iy + 1) * (1 - u) + G(ix + 1, iy + 1) * u) * v);
    }
  });
  let lo = Infinity, hi = -Infinity; for (const a of acc) { lo = Math.min(lo, a); hi = Math.max(hi, a); }
  for (let i = 0; i < acc.length; i++) d[i] = ((acc[i] - lo) / (hi - lo)) * 255;
  const t = new THREE.DataTexture(d, n, n, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}
