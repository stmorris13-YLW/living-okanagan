import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from './env.ts';

/**
 * The water over a beach: clear enough to see the sand through at the edge, and gone into the colour of the lake where it is a
 * metre or two deep. The tile gives the bed (tools/bake/beach.py); the lake stands on it at whatever level it has today,
 * so the edge of the water moves up and down the sand with it.
 */
const V = COMMON_VERT + /* glsl */ `
attribute vec4 pos4,attr; varying vec3 vW; varying float vBed,vOut,vStone;
void main(){ vec4 A=floor(attr*255.+.5), w=modelMatrix*vec4(pos4.xyz,1.); vBed=w.y; vStone=A.x; vOut=A.w/255.; w.y=stands(w.xz)+.012; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const F = COMMON_FRAG + /* glsl */ `
varying vec3 vW; varying float vBed,vOut,vStone;
void main(){
  if(uRefl>.5) discard;
  float d=stands(vW.xz)-vBed; if(d<-.02) discard;
  float px=max(length(dFdx(vW)),length(dFdy(vW))), fine=1.-smoothstep(.25,2.5,px); vec2 p=vW.xz, w=uWind;
  ${'' /* small waves run up the sand and draw back: the edge itself moves a hand's breadth */}
  float swash=(noise(p*.021+w*uTime*.004)-.5)*.10+sin(uTime*.55+noise(p*.013)*18.)*.022*(.5+uWave); d+=swash; if(d<.004) discard;
  vec3 V=normalize(cameraPosition-vW);
  vec3 sand=mix(vec3(.60,.52,.38),vec3(.36,.34,.30),vStone)*(.86+.22*noise(p*.31)); if(vStone>.5) sand*=.8+.4*h21(floor(p*3.))*fine;
  sand*=1.-.16*fine*smoothstep(.35,.65,noise(vec2(p.x*.5+p.y*.2,p.y*.5-p.x*.2)*.34)); ${'' /* ripples in the sand */}
  ${'' /* the net of light the waves throw on the bed */}
  float a=noise(p*.055+w*uTime*.011), b=noise(p*.047-w.yx*uTime*.009+.4); float net=pow(1.-abs(a-b)*3.2>0.?1.-abs(a-b)*3.2:0.,6.);
  float sh=cloudShadow(vW), sun=max(uSunDir.y,0.); sand+=vec3(.55,.58,.50)*net*fine*smoothstep(.05,.35,d)*sun*(1.-uCloud*.9);
  ${'' /* red goes first, then green: clear lake water over pale sand is turquoise */}
  float path=d*(1.+.9*(1.-max(V.y,0.))); vec3 through=exp(-path*vec3(1.35,.42,.36)); vec3 scat=vec3(.030,.150,.165);
  vec3 alb=sand*through+scat*(1.-through); vec3 c=alb*(uSunCol*sun*(.45+.4*sh)+uSkyCol*.95);
  vec2 sl=vec2(noise(p*.041+w*uTime*.012)-.5,noise(p.yx*.043-w*uTime*.011)-.5)*(.10+.22*uWave); vec3 N=normalize(vec3(sl.x,1.,sl.y));
  float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); R.y=abs(R.y); c=mix(c,sky(R),clamp(fr,0.,1.)*smoothstep(.0,.12,d));
  c+=uSunCol*pow(max(dot(N,normalize(V+uSunDir)),0.),260.)*.6*(1.-uCloud*.8)*sh;
  ${'' /* a line of foam where a wave has just broken */}
  float edge=smoothstep(.09,.0,d-.015)*smoothstep(.30,.62,noise(p*.09+vec2(uTime*.02,0.)))+.55*smoothstep(.028,.0,abs(d-.17-.07*sin(uTime*.4+noise(p*.009)*20.)))*smoothstep(.52,.70,noise(p*.05-w*uTime*.01))*uWave;
  float foam=clamp(edge,0.,1.)*smoothstep(3.5,.8,px)*(.35+.5*uWave); c=mix(c,vec3(.86)*(uSunCol*(.25+.5*sun)*.55+uSkyCol*.75),foam*.7);
  float clear=exp(-max(d-.12,0.)*1.05); float al=max(clear,foam)*smoothstep(0.,.35,vOut)*smoothstep(.0,.05,d);
  if(uXray>.01) c=mix(c,c*.3+vec3(.008,.016,.026),uXray);
  gl_FragColor=vec4(fog(c,vW,cameraPosition),al);
}`;
export const shallowsMaterial = new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false });
