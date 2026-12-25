import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from './env.ts';

const VERT = COMMON_VERT + /* glsl */ `
attribute vec4 pos4; attribute vec4 attr; attribute vec4 yr4; uniform float uYear; varying vec3 vW; varying vec3 vP; varying float vH; varying vec4 vA; varying vec2 vL;
// yr4 holds the year a building was built, low byte then high; a tile without it reads as zero, which always shows
void main(){ vec4 w=modelMatrix*vec4(pos4.xyz,1.); vW=w.xyz; vP=pos4.xyz*2047.9375; vL=vP.xz; vH=pos4.w*4095.875; vA=floor(attr*255.+.5); gl_Position=projectionMatrix*viewMatrix*w;
  if(floor(yr4.x*255.+.5)+floor(yr4.y*255.+.5)*256.>uYear) gl_Position=vec4(2.,2.,2.,1.); }`;

// styles: 0 wood 1 brick 2 brownstone 3 stone 4 concrete 5 glass 6 industrial 7 civic 8 structure 9 modern
const FRAG = COMMON_FRAG + /* glsl */ `
varying vec3 vW; varying vec3 vP; varying float vH; varying vec4 vA; varying vec2 vL; uniform float uMode,uMaskLo;
vec3 pick(vec3 a,vec3 b,vec3 c,vec3 d,float r){return r<.25?a:r<.5?b:r<.75?c:d;}
void main(){
  REFLCLIP
  if(uMode>1.5&&farMasked(vL,uMaskLo)) discard;
  vec3 N=normalize(cross(dFdx(vP),dFdy(vP))); vec3 V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N;
  int st=int(vA.x+.5); float r=floor(vA.y+.5)/255., Hb=floor(vA.z+.5), H=Hb<=200.?Hb:200.+(Hb-200.)*4.; ${'' /* height byte: exact to 200 m, then 4 m steps (tools/bake/solids.py hbyte) */} int tint=int(vA.w+.5); float r2=fract(r*7.31+.13), r3=fract(r*17.7+.41); float px=max(length(dFdx(vP)),length(dFdy(vP)));
  vec3 wall,roof; float fh=3.3, ww=2.6, wf=.46, wfh=.5; float glass=0.;
  if(st==0){ wall=pick(vec3(.72,.69,.60),vec3(.62,.64,.60),vec3(.76,.72,.65),vec3(.50,.55,.57),r); wall=mix(wall,pick(vec3(.62,.47,.36),vec3(.66,.60,.42),vec3(.44,.50,.43),vec3(.80,.79,.75),r2),step(.55,r3)); roof=pick(vec3(.30,.28,.27),vec3(.37,.33,.30),vec3(.34,.35,.36),vec3(.42,.34,.29),r2); fh=2.9; ww=2.9; wf=.3; wfh=.42; }
  else if(st==1){ wall=pick(vec3(.43,.235,.18),vec3(.50,.295,.225),vec3(.39,.225,.18),vec3(.54,.37,.29),r); roof=pick(vec3(.34,.32,.31),vec3(.46,.44,.42),vec3(.28,.27,.27),vec3(.52,.50,.47),r2); fh=3.2; ww=2.3; wf=.38; wfh=.52; }
  else if(st==2){ wall=pick(vec3(.40,.25,.20),vec3(.46,.30,.23),vec3(.52,.36,.28),vec3(.42,.22,.17),r); roof=pick(vec3(.30,.29,.29),vec3(.36,.36,.38),vec3(.41,.38,.35),vec3(.27,.26,.27),r2); fh=3.4; ww=2.2; wf=.42; wfh=.56; }
  else if(st==3){ wall=pick(vec3(.72,.67,.58),vec3(.66,.61,.53),vec3(.76,.72,.65),vec3(.60,.56,.50),r); roof=vec3(.48,.47,.45); fh=3.6; ww=2.4; wf=.42; wfh=.55; }
  else if(st==4){ wall=pick(vec3(.60,.58,.54),vec3(.66,.63,.57),vec3(.54,.53,.51),vec3(.58,.52,.46),r); roof=vec3(.50,.49,.47); fh=3.5; ww=2.2; wf=.62; wfh=.5; }
  else if(st==5){ wall=pick(vec3(.22,.30,.36),vec3(.28,.36,.40),vec3(.18,.24,.30),vec3(.34,.38,.40),r); roof=vec3(.42,.43,.44); fh=3.9; ww=1.6; wf=.88; wfh=.84; glass=1.; }
  else if(st==6){ wall=pick(vec3(.60,.59,.56),vec3(.52,.42,.35),vec3(.66,.64,.60),vec3(.48,.50,.52),r); roof=pick(vec3(.60,.60,.59),vec3(.70,.70,.69),vec3(.50,.50,.50),vec3(.44,.43,.42),r2); fh=4.6; ww=5.5; wf=.4; wfh=.28; }
  else if(st==7){ wall=pick(vec3(.70,.66,.58),vec3(.55,.31,.24),vec3(.64,.62,.58),vec3(.73,.70,.64),r); roof=pick(vec3(.40,.39,.38),vec3(.38,.46,.42),vec3(.45,.43,.41),vec3(.32,.33,.35),r2); fh=3.9; ww=3.; wf=.4; wfh=.56; }
  else if(st==8){ wall=vec3(.62,.60,.57); roof=vec3(.60,.585,.56); wf=0.; }
  else { wall=pick(vec3(.56,.55,.53),vec3(.64,.60,.55),vec3(.40,.38,.37),vec3(.58,.40,.31),r); roof=vec3(.52,.51,.49); fh=3.4; ww=2.1; wf=.6; wfh=.62; glass=.35; }
  ${'' /* as from the air: stucco, dark cladding and wood tones, and roofs of white membrane, gravel and tar */}
  if(uLook>.5){
    if(st==1) wall=mix(wall,vec3(dot(wall,vec3(.333)))*vec3(1.06,1.,.94),.34);
    if(st==9) wall=pick(vec3(.70,.69,.66),vec3(.52,.50,.47),vec3(.19,.19,.20),vec3(.56,.46,.36),r); else if(st==3) wall=pick(vec3(.68,.61,.49),vec3(.74,.70,.61),vec3(.56,.47,.36),vec3(.62,.58,.51),r);
    else if(st==0){ wall=pick(vec3(.72,.71,.67),vec3(.50,.52,.50),vec3(.66,.58,.45),vec3(.30,.36,.40),r); wall=mix(wall,pick(vec3(.46,.33,.24),vec3(.58,.52,.40),vec3(.33,.38,.30),vec3(.80,.79,.76),r2),step(.55,r3)); roof=pick(vec3(.20,.19,.185),vec3(.27,.24,.22),vec3(.24,.25,.265),vec3(.31,.25,.21),r2); }
    if(st!=0&&st!=8) roof=pick(vec3(.62,.62,.60),vec3(.37,.36,.345),vec3(.17,.17,.175),vec3(.46,.43,.385),r2);
  }
  bool shops=tint==18, store=tint==19; ${'' /* shops along the street, and one behind its own car park: plain walls, its front built on (tools/bake/detail.py look, store) */}
  if(store){ wall=r<.22?vec3(.70,.65,.55):r<.42?vec3(.60,.58,.54):r<.62?vec3(.76,.75,.71):r<.78?vec3(.53,.47,.39):r<.9?vec3(.42,.42,.42):vec3(.62,.50,.40); wf=0.; }
  if(tint==2){ wall=vec3(.13,.21,.30); fh=3.8; ww=1.5; wf=.97; wfh=.9; glass=1.; }
  if(tint==9){ wall=vec3(.84,.84,.82); roof=vec3(.80,.80,.78); }
  ${'' /* materials from OSM parts and hand-built landmarks (tools/bake/solids.py TINT): 10 gold glass, 11 titanium,
        12 bright metal, 13 dark glass, 14 concrete, 15 stadium */}
  if(tint==10){ wall=vec3(.72,.53,.19); fh=3.8; ww=1.5; wf=.97; wfh=.9; glass=1.; }
  if(tint==13){ wall=vec3(.055,.065,.08); roof=vec3(.16,.16,.17); fh=3.8; ww=1.5; wf=.97; wfh=.9; glass=1.; }
  if(tint==14){ wall=vec3(.74,.72,.67); roof=vec3(.62,.61,.58); wf=0.; }
  if(tint==15){ wall=vec3(.80,.80,.78); roof=vec3(.82,.83,.84); wf=0.; }
  ${'' /* 16 sandstone (pink-brown, small windows), 17 screens (lit panels slowly changing colour) */}
  if(tint==16){ wall=vec3(.60,.42,.35)*(.92+.12*r2); roof=vec3(.30,.34,.33); fh=4.4; ww=3.6; wf=.28; wfh=.6; }
  if(tint==17){ wall=vec3(.04); roof=vec3(.08); wf=0.; }
  ${'' /* 128 and up: a plain colour: greys, stone, then hues by strength and shade (solids.py palette) */}
  if(tint>=128){ int q=tint-128; if(q<16){ float k=float(q%8)/7.; wall=(.03+.80*k*k)*(q<8?vec3(1.):vec3(1.,.90,.72)); } else { q-=16; int sk=(q/3)%3, vk=q%3; float s=sk==0?.35:sk==1?.65:.92, v=vk==0?.10:vk==1?.30:.62; wall=v*(1.-s+s*clamp(abs(fract(float(q/9)/12.+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.)); } if(st==8) roof=wall; }
  else { wall=mix(vec3(dot(wall,vec3(.333))),wall,.92); wall*=.92+.18*r3; }
  float up=N.y, spec=0.; vec3 alb; vec3 emit=vec3(0.); float ao=1.;
  if(up>.32){ alb=roof*(.9+.2*r3); float pitched=1.-smoothstep(.93,.985,up); alb*=.94+.1*noise(vP.xz*.07+r);
    if(pitched>.5&&px<.5) alb*=.93+.09*step(.5,fract(vP.y*3.2));
    if(uLook>.5&&pitched<.5&&st!=8){ float sunk=step(vH,H-.35); vec2 q=vP.xz; ${'' /* patches, seams, the pale metal along the top of a parapet */}
      alb*=.80+.34*noise(q*.043+r); alb*=1.-.16*smoothstep(.56,.70,noise(q*.17+r2)); alb*=1.-.12*(1.-smoothstep(.03,.03+px,abs(fract(q.x*.36+q.y*.05)-.5)*2.7))*smoothstep(.4,.08,px); if(sunk<.5&&H>4.) alb=mix(alb,vec3(.56,.56,.55),.6); }
    else if(uLook>.5&&pitched>.5&&px<.35) alb*=.90+.2*h21(floor(vec2(dot(vP.xz,vec2(.8,.6))*2.2,vP.y*5.)))*smoothstep(.35,.05,px);
    if(pitched<.5&&st!=0&&st!=8&&(uLook<.5||vH>H-.35)){ float g=h21(floor(vP.xz/5.)+r*91.); alb=mix(alb,alb*.72,step(.94,g)*smoothstep(3.,.8,px)); } ao=1.;
  } else {
    ${'' /* the facade tangent comes from a quantized bearing, so windows hold still however noisy the derivative normal is */}
    float tk=uLook>.5?10.18592:162.97466, th=floor(atan(N.x+1e-5,-N.z)*tk+.5)/tk; ${'' /* never atan(0,-1): not every renderer makes that half a turn */} vec2 tq=vec2(cos(th),sin(th)); float way=uLook>.5?floor(tq.x*3.+.4)+floor(tq.y*3.+.4)*7.:floor(th*20.); float u=dot(vP.xz,tq); float v=vH;
    float bay=0., b1=0., b2=0.; if(shops){ bay=u/11.3+r*3.; b1=h21(vec2(floor(bay),r*57.+way)); b2=fract(b1*17.3); ${'' /* a long block is a row of shops, each with a front of its own */}
      if(b1<.62) wall=b1<.14?vec3(.37,.235,.19):b1<.26?vec3(.70,.66,.57):b1<.36?vec3(.25,.255,.26):b1<.46?vec3(.55,.42,.31):b1<.54?vec3(.76,.75,.72):vec3(.34,.40,.41); }
    alb=wall; if(uLook>.5&&tint<128) alb*=.93+.13*noise(vec2(u*.09+r,v*.031));
    float win=0., lum=0., id=0.; float top=step(v,H-.5);
    if(wf>.01&&v>0.){
      float fu=u/ww, fv=(shops?v-4.1:v)/fh; vec2 ce=floor(vec2(fu,fv)); vec2 fr=fract(vec2(fu,fv))-.5; float ax=px/ww, ay=px/fh; float lod=smoothstep(.95,.34,max(ax,ay*.8)), lodF=smoothstep(1.25,.5,ay);
      float wx=smoothstep(wf*.5+ax*.5,wf*.5-ax*.5,abs(fr.x)), wy=smoothstep(wfh*.5+ay*.5,wfh*.5-ay*.5,abs(fr.y-.04)); if(st==5&&r2<.4) wx=1.; if(st==4&&r2>.6) wx=1.;
      ${'' /* too far to resolve windows, a facade still shows its floors as bands of glazing */}
      win=mix(mix(wf*wfh*.92,wy*wf*.96,lodF),wx*wy,lod)*top; id=h21(ce+vec2(r*311.,way));
      vec3 gl=mix(vec3(.13,.15,.17),vec3(.26,.31,.35),r3); alb=mix(alb,mix(gl,wall*.55,glass*.35),win*(.86));
      if(st!=5&&px<.45&&lod>.5) alb*=1.-.18*smoothstep(wf*.5+.06,wf*.5,abs(fr.x))*smoothstep(wfh*.5+.02,wfh*.5+.10,-(fr.y-.04)+.02)*(1.-win);
      ${'' /* who is awake: homes peak in the evening, offices in the day with a sparse late floor */}
      float hr=uHour, home=smoothstep(16.,19.5,hr)*(1.-smoothstep(21.8,25.,hr))+(1.-smoothstep(0.,1.2,hr))*.28+smoothstep(5.2,7.,hr)*(1.-smoothstep(7.5,9.5,hr))*.6, off=smoothstep(6.,8.5,hr)*(1.-smoothstep(17.5,21.5,hr))+.11;
      bool office=H>42.||st==5||st==4||st==7||st==6; float occ=office?off*.56+.06:home*.42+.03; if(st==6) occ*=.35; if(st==3) occ*=.8;
      occ*=mix(.12,1.15,smoothstep(.12,.55,fract(r*29.3))); ${'' /* some buildings are simply dark tonight */}
      float fl=h21(vec2(ce.y,r*97.)); float oc=office?occ*(.25+1.15*step(.45,fl)*fl)*(.45+.75*r3):occ*(.5+r3); float on=step(id,oc); float flick=h21(ce+r*13.);
      vec3 lc=office?mix(vec3(1.,.83,.60),vec3(.80,.89,1.),step(.62,h21(vec2(ce.y*.37,r*71.)))*.85):mix(vec3(1.,.58,.26),vec3(1.,.77,.50),flick); if(flick>.965&&!office) lc=vec3(.45,.6,1.);
      float blk=h21(floor(vec2(u/11.,v/(fh*3.)))+r*53.); float Lf=office?step(h21(vec2(ce.y,r*191.)),oc*1.15)*(.3+.6*blk):oc*(.3+1.2*blk*blk);
      float L=mix(mix(oc*(.25+1.3*blk*blk),Lf,lodF),on*(.35+1.1*flick*flick),lod); lum=win*L*uLamps*(tint==2?.4:1.); emit+=lc*lum*(office?.95:1.05);
      float floorLine=smoothstep(.06,.0,abs(fract(fv)-.02))*lod; if(st==4||st==3||st==9) alb*=1.-.1*floorLine;
      ${'' /* ground-floor glow for shops */}
      if((st==1||st==3||st==9||st==5)&&v<4.&&r3>.45) emit+=vec3(1.,.78,.5)*uLamps*.3*smoothstep(.2,1.,v)*(h21(vec2(floor(u/7.),r*31.))>.45?1.:.1)*(1.-smoothstep(1.5,6.,px)*.6);
      spec=win*(.35+glass*.5); if(uLook>.5) spec=min(1.,spec*1.35);
      if(uLook>.5&&st!=5&&px<.14&&win>.01){ float fx=(wf*.5-abs(fr.x))*ww, fy=(wfh*.5-abs(fr.y-.04))*fh, m1=1.-smoothstep(.05,.05+px,min(fx,fy)), m2=ww>2.2?1.-smoothstep(.03,.03+px,abs(fr.x)*ww):0.; alb=mix(alb,st==9||st==6?vec3(.07):vec3(.66),max(m1,m2)*win*smoothstep(.14,.05,px)); } ${'' /* frames and mullions */}
      if(shops&&v<4.1){ ${'' /* a glazed front between piers, and the sign over it */}
        float e=min(fract(bay),1.-fract(bay))*11.3, a=px*.7, g=smoothstep(.45-a,.45+a,e)*smoothstep(.42-a,.42+a,v)*(1.-smoothstep(2.72-a,2.72+a,v)), sg=smoothstep(.45-a,.45+a,e)*smoothstep(2.95-a,2.95+a,v)*(1.-smoothstep(3.6-a,3.6+a,v));
        emit*=0.; alb=wall*.94; alb=mix(alb,mix(vec3(.045,.05,.055),vec3(.17,.135,.10),b2*h21(vec2(floor(u/3.4),r*31.))),g*.94); alb=mix(alb,vec3(.09),(1.-smoothstep(.035,.035+px,abs(fract(u/1.7)-.5)*1.7))*g*smoothstep(.3,.06,px));
        vec3 sc=b2<.2?vec3(.05,.13,.20):b2<.4?vec3(.42,.06,.05):b2<.55?vec3(.05):b2<.7?vec3(.70,.68,.62):b2<.85?vec3(.09,.24,.14):vec3(.62,.40,.08); alb=mix(alb,sc,sg*step(.3,fract(b1*7.7))); spec=g*.7;
        float late=smoothstep(8.,9.5,uHour)*(1.-smoothstep(19.5,22.5,uHour)); emit+=vec3(1.,.80,.56)*g*uLamps*(.10+.62*late*step(.12,b2))+sc*sg*uLamps*.5*step(.3,fract(b1*7.7)); }
    }
    if(store){ alb*=1.-.20*(1.-smoothstep(1.05,1.05+px,v)); alb=mix(alb,mix(wall*.62,vec3(.80,.79,.76),step(.5,r3)),smoothstep(H-1.15-px,H-1.15,v)*.75); alb*=1.-.13*(1.-smoothstep(.03,.03+px,abs(fract(u/7.4)-.5)*7.4))*smoothstep(.6,.08,px); }
    if(st==0&&px<.25) alb*=.95+.07*step(.5,fract(v*4.));
    if(st==2&&v<1.4) alb*=.85; if(v>H-.7&&st!=0&&st!=8&&H>6.) alb*=1.1;
    ao=mix(.52,1.,smoothstep(-1.,9.,v)); if(glass>.5) ao=mix(ao,1.,.3);
  }
  if(tint==1&&H>40.&&up>.12&&up<.93&&vH>H*.72){ alb=vec3(.93,.66,.17); spec=.6; emit+=vec3(1.,.72,.28)*uLamps*.3; } ${'' /* only the curved dome is gilded */}
  if(tint==3&&vH>H*.6){ alb=vec3(.88,.87,.83); emit*=0.; spec=0.; }
  if(tint==5&&up<=.32) alb=mix(alb,vec3(.09,.23,.16),.85);
  if(tint==10){ alb*=vec3(1.06,.96,.74); spec=max(spec,.55); }
  if(tint==11){ alb=vec3(.26,.40,.58)*(.88+.18*noise(vP.xz*.35+vP.y*.4)); spec=.5; emit*=.15; }
  if(tint==12){ alb=vec3(.72,.74,.76)*(.9+.14*noise(vP.xz*.3+vP.y*.5)); spec=.65; emit*=.12; }
  if(tint==13) spec=max(spec,.45);
  if(tint==17&&up<.5){ float cell=h21(floor(vP.xz/9.)+floor(vP.y/7.)); vec3 k=.55+.45*cos(6.2832*(vec3(0.,.33,.67)+fract(uTime*.03+cell)));
    alb=vec3(.04); emit+=k*(.35+uLamps*1.7)*(.85+.15*sin(uTime*2.+cell*20.)); }
  if(tint==6){ alb=vec3(.92,.92,.94); emit=mix(vec3(1.,.96,.92),vec3(1.,.12,.08),smoothstep(.22,.3,abs(vH/max(H,1.)-.55)))*uLamps*1.4; }
  if(st==8&&tint>=128){ ao=.97; spec=max(spec,.08); } else if(st==8){ ao=.95; if(up>.93){ alb=mix(alb,vec3(.235,.235,.24),.72); emit+=vec3(1.,.72,.42)*uLamps*.12*(.6+.8*noise(vP.xz*.02)); } else emit+=vec3(1.,.8,.55)*uLamps*(tint==9?.09:.03); }
  if(uPlain>0.){ vec3 pc=up>.32?vec3(.80,.78,.73):vec3(.72,.70,.65); alb=mix(alb,pc,uPlain); spec*=1.-uPlain; }
  float sn=hides(snowDepth(vW.y-vH),.012)*smoothstep(.45,.8,up)*(st==8?.3:.94); alb=mix(alb,vec3(.88,.90,.94),sn); alb*=1.-.2*uWet*(1.-sn);
  vec3 c=lit(alb,N,vW,ao);
  if(spec>.01){ vec3 R=reflect(-V,N); float fr=.06+.82*pow(1.-max(dot(N,V),0.),4.); vec3 s=sky(vec3(R.x,max(R.y,.02),R.z)); float skyK=mix(.55,1.,smoothstep(-.1,.4,R.y)); s=mix(uGndCol*1.2,s,skyK);
    c=mix(c,s*(.75+.25*r3),spec*fr*(st==5?.95:.6)); c+=uSunCol*pow(max(dot(R,uSunDir),0.),90.)*spec*.55*(1.-uCloud); }
  c+=emit*1.15;
  ${'' /* aviation beacons on the tallest roofs */}
  if(H>120.&&vH>H-1.6&&up<.5&&fract((vP.x+vP.z)*.06+r)>.93) c+=vec3(1.,.05,.02)*uLamps*.9*(.35+.65*smoothstep(-.2,.8,sin(uTime*1.6+r*20.)));
  if(uXray>.01){ c=mix(c,c*.28+vec3(.012,.018,.026),uXray); }
  gl_FragColor=vec4(fog(c,vW,cameraPosition),1.);
}`;
export function buildingMaterial(far: boolean) {
  return new THREE.ShaderMaterial({ uniforms: { ...U, uMode: { value: far ? 2 : 0 }, uMaskLo: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
}

/** Depth-only material used by the shadow pass for static meshes. */
export const depthMaterial = new THREE.ShaderMaterial({
  uniforms: { uYear: U.uYear }, vertexShader: 'attribute vec4 pos4; attribute vec4 yr4; uniform float uYear; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(pos4.xyz,1.); if(floor(yr4.x*255.+.5)+floor(yr4.y*255.+.5)*256.>uYear) gl_Position=vec4(2.,2.,2.,1.); }', fragmentShader: 'void main(){}', side: THREE.DoubleSide, colorWrite: false,
  polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 2,
});
