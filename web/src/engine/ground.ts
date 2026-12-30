import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from './env.ts';
import { CITY } from '../../../shared/city.ts';
import { ONGROUND } from './onground.ts';

// index order must match MAT in tools/bake/bake.py  [day colour]
const PAL: [string, string][] = [
  ['land', '#cdc5b3'], ['park', '#a3b57c'], ['wood', '#869b68'], ['grass', '#adbb85'], ['pitch', '#93b070'], ['cemetery', '#a9b68c'], ['golf', '#a6ba7d'], ['beach', '#e6d8b4'], ['wetland', '#a5ad84'], ['rock', '#b3ada2'],
  ['residential', '#c9c4ae'], ['commercial', '#d4cabb'], ['industrial', '#c9c3b8'], ['campus', '#d2cfb4'], ['railyard', '#b8b0a3'], ['construction', '#cdb997'], ['parking', '#b9b4aa'], ['plaza', '#d9cbb3'], ['aerodrome', '#b9bd96'], ['apron', '#bdb9b0'],
  ['pier', '#b39f84'], ['seawall', '#a1988a'], ['track', '#b56a50'], ['playground', '#cdb58b'], ['scrub', '#9ba878'], ['reserve', '#9fb07c'], ['pool', '#6fb7c4'], ['sidewalk', '#c3bbac'], ['footpath', '#d6cbb4'], ['service', '#a19b90'],
  ['street', '#86837f'], ['avenue', '#7a7774'], ['highway', '#6f6d6b'], ['runway', '#6e6f72'], ['taxiway', '#8a8987'], ['rail', '#8d8274'], ['breakwater', '#9c948a'], ['water', '#4f7f8e'], ['deckside', '#b2aca2'], ['busway', '#a0685a'], ['concourse', '#c8c0b0'],
  ['piste', '#a9b487'], ['orchard', '#a3b27c'], ['vineyard', '#b1b288'], ['kerbside', '#86837f'], ['paint', '#efece4'], ['trail', '#d6cbb4'], ['cycleway', '#d6cbb4'], ['infield', '#c39b72'], ['turf', '#6d9a5c'], ['shingle', '#b9b1a2'],
  ['rough', '#9aaf72'], ['fairway', '#89ae62'], ['green', '#74aa57'], ['tee', '#82ad60'], ['bunker', '#ecdfbd'],
];
/** The same as they look from the air, for a city that asks for it (city.json "look": "natural"): asphalt, concrete, lawn and dry ground. */
const NATURAL: Record<string, string> = {
  land: '#a8a08a', park: '#798d56', wood: '#66794c', grass: '#75894f', pitch: '#6c964c', cemetery: '#839c5e', golf: '#7ba054', beach: '#dacba4', wetland: '#7f8a5e', rock: '#9c958a', residential: '#9c9b82', commercial: '#a5a29b', industrial: '#a29e95', campus: '#a3a48a',
  railyard: '#8f877b', construction: '#b39c79', parking: '#737270', plaza: '#bcae98', aerodrome: '#979d6e', apron: '#a7a6a2', pier: '#97836a', seawall: '#8d877b', track: '#a5563f', playground: '#bda371', scrub: '#8a9465', reserve: '#889a66', pool: '#4aaecb', sidewalk: '#b9b6ae', footpath: '#bfbbb1', service: '#72716e',
  street: '#5d5d5e', avenue: '#58585a', highway: '#555557', runway: '#66676a', taxiway: '#7b7b7a', rail: '#7f766a', deckside: '#aaa59c', busway: '#7b5a52', concourse: '#b8b3a8', orchard: '#7d9455', vineyard: '#8d935e', kerbside: '#5f5f60', paint: '#ecebe6', trail: '#b8a27e', cycleway: '#6c6b69', infield: '#a97e58', turf: '#457a3f', shingle: '#99948a',
  rough: '#7c9252', fairway: '#719f4b', green: '#64a04b', tee: '#6b9c4b', bunker: '#e4d7b3',
};
const col = PAL.map(([n, day]) => [n, (CITY.look === 'natural' && NATURAL[n]) || day]).map(([, c]) => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b); });
export const MATS = Object.fromEntries(PAL.map(([n], i) => [n, i]));

const VERT = COMMON_VERT + /* glsl */ `
attribute vec4 pos4; attribute vec4 attr; varying vec3 vW; varying float vAlong; varying float vMat; varying float vW8; varying float vInfo; varying float vAcross; varying vec2 vL;
void main(){ vec4 A=floor(attr*255.+.5); vec4 w=modelMatrix*vec4(pos4.xyz,1.); vW=w.xyz; vL=pos4.xz*2047.9375; vMat=A.x; vAcross=A.y/127.5-1.; vW8=A.z*.25; vInfo=A.w; vAlong=pos4.w*8191.75; gl_Position=projectionMatrix*viewMatrix*w;
#ifdef LAID
${ONGROUND}
#endif
}`;

const FRAG = COMMON_FRAG + /* glsl */ `
varying vec3 vW; varying float vAlong; varying float vMat; varying float vW8; varying float vInfo; varying float vAcross; varying vec2 vL;
uniform sampler2D uCover; uniform vec4 uCoverBox; uniform vec3 uPal[${PAL.length}]; uniform float uMode; uniform vec2 uFarO; uniform float uMaskLo;
// Light under street lamps: round pools 44 m apart on a grid that belongs to the place and not to a street, so that streets agree where they meet;
// turned a little, or a street laid out north to south could run between two rows of them. Never quite dark between.
float lampPools(vec2 p){ p*=.1649; return .18+.84*(cos(dot(p,vec2(.956,.292)))+cos(dot(p,vec2(.225,.974)))+cos(dot(p,vec2(-.731,.682)))+1.5)/4.5; }
float band(float x,float c,float w,float aa){return 1.-smoothstep(w,w+aa,abs(x-c));}
void main(){
  int m=int(vMat+.5);
  ${'' /* far tiles give way, cell by cell, to loaded near tiles */}
  REFLCLIP
  if(uMode>1.5&&farMasked(vL,uMaskLo)) discard;
  float px=max(length(dFdx(vW)),length(dFdy(vW)));
  vec3 alb=uPal[m]; vec3 N=terrainN(vW.xz,2.1); vec4 F=finer(vW.xz); if(F.w>0.) N=normalize(mix(N,normalize(vec3(-F.x*1.25,1.,-F.y*1.25)),F.w)); float rough=noise(vW.xz*.011)*.6+noise(vW.xz*.0017)*.4; vec3 emit=vec3(0.); float road=0., rows=0., canopy=0.;
  bool veg=(m>=1&&m<=6)||m==8||m==18||m==24||m==25||m>=41&&m<=43||m>=51&&m<=54;
  if(m==21||m==38||m==20&&abs(normalize(cross(dFdx(vW),dFdy(vW))).y)<.4){ N=normalize(cross(dFdx(vW),dFdy(vW))); if(m==21) alb*=.82+.18*step(.12,fract(vW.y*.8)); }
  if(veg||m==10||m==13){
    float g=veg?1.:.35; float s=noise(vW.xz*.05);
    vec3 dorm=mix(vec3(.47,.45,.29),vec3(.40,.41,.27),s); alb=mix(alb,dorm,(1.-uGrass)*.72*g);
    if(m==2||m==24||m==25) alb=mix(alb,mix(vec3(.44,.25,.09),vec3(.50,.36,.12),s),uAutumn*uLeaf*.4);
    alb*=.86+.26*rough; if(m==4&&px<2.) alb*=.97+.06*step(.5,fract(dot(vW.xz,vec2(.7,.7))*.1));
    ${'' /* rows of vines, or of fruit trees, along the field (info: their bearing) */}
    if(m==42||m==43){ float a=vInfo*3.14159/256., gap=m==43?2.6:4.2, u=dot(vW.xz,vec2(sin(a),cos(a)))/gap, row=1.-smoothstep(.10,.10+px/gap,abs(fract(u)-.5)); vec3 vine=mix(vec3(.20,.15,.11),m==43?vec3(.13,.21,.06):vec3(.12,.19,.07),uLeaf); vine=mix(vine,vec3(.62,.44,.10),uAutumn*uLeaf*.8); rows=mix(row,.24,smoothstep(gap*.3,gap*.8,px)); alb=mix(alb,vine,rows*.85); }
    ${'' /* golf: the light and dark stripes a mower leaves, along the hole on a fairway, both ways on a green */}
    if(m>=52&&m<=54){ float a=vInfo*3.14159/256., gap=m==52?7.:1.8; vec2 q=vec2(dot(vW.xz,vec2(sin(a),cos(a))),dot(vW.xz,vec2(cos(a),-sin(a))))/gap, w=smoothstep(-.12-px/gap,.12+px/gap,abs(fract(q*.5)-.5)-.25)-.5; alb*=1.+(m==53?w.x+w.y*.8:w.x)*(m==52?.10:.06)*(1.-smoothstep(gap*.25,gap*.9,px)); }
  } else if(m==0||m==11||m==12||m==15||m==16) alb*=.93+.13*rough;
  if(m==20){ alb*=.9+.14*step(.5,fract(vW.x*.35+vW.z*.2))*smoothstep(1.5,.2,px); }
  if(m==7&&uBeach<.5) alb*=(.95+.1*rough)*(1.+(noise(vW.xz*.31)*.6+noise(vW.xz*.93)*.4-.5)*.22*smoothstep(1.2,.15,px)); ${'' /* trodden sand */}
  else if(m==7){ ${'' /* a beach: sand (info 0) or stones (1), raked and trodden where it is dry, dark and firm where the water has just been */}
    float fine=1.-smoothstep(.08,.7,px), near=1.-smoothstep(.02,.12,px), n1=noise(vW.xz*.23), n2=noise(vW.xz*.049), stone=step(.5,vInfo)*step(vInfo,1.5);
    alb*=.90+.10*rough+.12*n2; alb=mix(alb,vec3(dot(alb,vec3(.33)))*vec3(.80,.78,.74),stone*.85);
    float gr=h21(floor(vW.xz*mix(26.,7.,stone)))-.5; alb*=1.+gr*mix(.10,.42,stone)*mix(near,fine,stone); alb*=1.-(1.-stone)*fine*(.09*smoothstep(.45,.75,n1)+.05*step(.5,fract((vW.x*.6+vW.z*.8)*1.6+n2*3.)));
    float up=vW.y-stands(vW.xz); float wet=1.-smoothstep(.05,.24,up+(n2-.5)*.16), line=smoothstep(.05,.0,abs(up-.30-(noise(vW.xz*.031)-.5)*.22))*smoothstep(.45,.7,noise(vW.xz*.17))*fine;
    alb=mix(alb,alb*vec3(.60,.57,.55),wet); alb=mix(alb,vec3(.23,.19,.13),line*.45);
  }
  ${'' /* a ball diamond's dirt, artificial turf laid in bands, and a creek's cobbles */}
  if(m==48) alb*=(.90+.16*noise(vW.xz*.09))*(1.+(h21(floor(vW.xz*7.))-.5)*.10*(1.-smoothstep(.05,.16,px)));
  if(m==49) alb*=.95+.10*noise(vW.xz*.03);
  if(m==50){ float near=1.-smoothstep(.10,.5,px); vec2 q=vW.xz*2.4+noise(vW.xz*.4)*2.; float st=h21(floor(q)), gap=smoothstep(.30,.50,length(fract(q)-.5)); alb*=mix(1.,(.72+.56*st)*(1.-.35*gap),near)*(.82+.34*noise(vW.xz*.06)); }
  if(m==55) alb*=.97+.05*step(.5,fract(length(vW.xz-floor(vW.xz/40.)*40.)*1.1))*smoothstep(.5,.1,px); ${'' /* raked */}
  ${'' /* as from the air: grain and patches in asphalt, joints in concrete, mown and worn grass */}
  if(uLook>.5){
    float fine=1.-smoothstep(.10,.55,px), n1=noise(vW.xz*.31), n2=noise(vW.xz*.057);
    if(m==16||m==29||m>=30&&m<=32||m==44||m==47){ alb*=.84+.30*n2; alb*=1.-.13*smoothstep(.52,.72,n1)*fine; alb*=1.+(h21(floor(vW.xz*9.))-.5)*.10*(1.-smoothstep(.04,.14,px)); }
    else if(m==27||m==28||m==17||m==40){ vec2 g=abs(fract(vW.xz/(m==17?1.:1.6))-.5); float j=max(smoothstep(.47,.495,g.x),smoothstep(.47,.495,g.y))*(1.-smoothstep(.03,.12,px)); alb*=(.90+.18*n2)*(1.-.16*j); if(m==17) alb*=.92+.16*h21(floor(vW.xz))*fine; }
    else if(veg&&m<41) alb*=mix(1.,.80+.34*n1+.10*n2,.75); else if(m==10||m==11||m==12||m==0){ alb*=.86+.28*n2; if(m==10) alb=mix(alb,vec3(.20,.26,.10)*(.7+.5*n1),smoothstep(.40,.62,noise(vW.xz*.021+.3))*.6*mix(.5,1.,uGrass)); }
  }
  ${'' /* open country a city knows closely (finer.ts): dry grass, green in the damp and the shade, needles under the pines, rock where it is steep */}
  float wild=0., pines=0., ao=1.;
  if(F.w>0.&&uLook>.5&&(veg&&m!=4&&m!=5&&m!=6&&m<41||m==0||m==9||m==28||m==46)){
    vec4 K=texture(uCover,(vW.xz-uCoverBox.xy)/uCoverBox.zw); wild=K.a*F.w; pines=K.r;
    if(m==28||m==46) alb=mix(alb,vec3(.56,.47,.34)*(.88+.24*noise(vW.xz*.05))*(1.-.22*smoothstep(.55,1.,abs(vAcross))),wild);
    else if(wild>.003){
      ${'' /* a noise's grain is an eighth of its period: patches of about 50 m, 12 m, 3 m and 1 m */}
      float n0=noise(vW.xz*.0025), n1=noise(vW.xz*.010+.37), n2=noise(vW.xz*.041+.11), n3=noise(vW.xz*.13), mid=1.-smoothstep(1.2,5.,px), close=1.-smoothstep(.25,1.3,px), steep=length(F.xy);
      vec3 gold=mix(vec3(.225,.205,.115),vec3(.345,.305,.180),clamp(n1*.65+n0*.55-.1,0.,1.)), green=mix(vec3(.105,.135,.055),vec3(.175,.195,.085),n1), straw=mix(vec3(.27,.235,.155),vec3(.37,.325,.225),n1);
      vec3 g=mix(straw,mix(gold,green,clamp(max(uSpring*.9,smoothstep(.28,.92,K.b+(n0-.5)*.35+(n2-.5)*.35))-uAutumn*.3,0.,1.)),smoothstep(.15,.75,uGrass));
      ${'' /* soil shows between the tufts, more of it the steeper; sagebrush and rose bushes stand about in it */}
      g=mix(g,vec3(.235,.185,.125),smoothstep(.50,.78,n2)*(.22+.45*smoothstep(.25,.7,steep))*mix(.6,1.,mid));
      float n4=noise(vW.xz*.55), sage=smoothstep(.585,.66,noise(vW.xz*.052+.7)*.8+n1*.2+(K.b-.45)*.14+((n3-.5)*.16+(n4-.5)*.22)*close)*mid; g=mix(g,mix(vec3(.105,.125,.070),vec3(.165,.180,.125),n3),sage*mix(.80,.45+.5*n4,close)); g*=.80+.40*mix(.5,n3*.55+n4*.45,close);
      float bare=smoothstep(.36,.60,K.g+smoothstep(.72,1.10,steep)*.55+((n2-.5)*.75+(n3-.5)*.35*close)*step(.02,K.g+steep*.4)); float bed=noise(vec2(vW.y*.026+n1*.25,vW.x*.0015+vW.z*.0011)); vec3 rock=mix(mix(vec3(.150,.132,.105),vec3(.310,.275,.215),smoothstep(.3,.7,bed)),vec3(.26,.215,.155),n1*.45)*(.70+.60*mix(.5,n3,close));
      g=mix(g,rock,bare*.92); g=mix(g,vec3(.150,.110,.070)*(.75+.5*n2),pines*.60*(1.-bare)); alb=mix(alb,g,wild); ao=mix(1.,clamp(1.+F.z*.55,.62,1.12),wild); } }
  if(m==45){ road=1.; vec3 tar=uPal[30]; vec3 c0=vInfo>.5?vec3(.74,.50,.08):alb; float worn=.82+.18*noise(vW.xz*.4); alb=mix(tar,c0,worn*(1.-.55*smoothstep(.35,2.2,px))); }
  if(m>=28&&m<=34||m==39||m==44||m==47){
    road=1.; float ax=abs(vAcross), hw=vW8*.5, d=vAcross*hw, aa=px*.9; float n=floor(mod(vInfo,16.)+.5), one=step(15.5,mod(vInfo,32.));
    alb*=.94+.1*noise(vW.xz*.021);
    if(m>=30&&m<=32){
      float vis=smoothstep(1.3,.25,px), dash=step(.6,fract(vAlong/12.)); vec3 wl=vec3(.93,.91,.86), yl=vec3(.86,.66,.2);
      float lw=(hw*2.-(m==32?(mod(vInfo,128.)>63.5?.6:2.4):m==31?1.6:2.))/max(n,1.);
      if(n>1.5&&vInfo<127.5){ for(float k=1.;k<n;k++){ float c=-lw*n*.5+lw*k; bool ctr=one<.5&&abs(k-floor(n*.5))<.1; if(ctr) alb=mix(alb,yl,(band(d,c-.16,.05,aa)+band(d,c+.16,.05,aa))*.8*vis*step(30.5,float(m)+.6)); else alb=mix(alb,wl,band(d,c,.07,aa)*dash*.75*vis); } }
      if(m>=31&&vInfo<63.5) alb=mix(alb,wl,band(abs(d),hw-.55,.07,aa)*.5*vis);
    } else if(m==33){ float c=band(d,0.,.45,aa)*step(.45,fract(vAlong/60.)); alb=mix(alb,vec3(.95),max(c,band(abs(d),hw-1.2,.4,aa))*.8*smoothstep(6.,1.,px)); float el=step(.93,fract(vAlong/60.))*step(.96,ax); emit+=vec3(1.,.95,.7)*el*uLamps*6.; }
    else if(m==34){ alb=mix(alb,vec3(.8,.62,.15),band(d,0.,.18,aa)*.8*smoothstep(2.5,.5,px)); float el=step(.9,fract(vAlong/30.))*step(.93,ax); emit+=vec3(.15,.35,1.)*el*uLamps*3.; }
    if(m==39) alb=mix(vec3(.52,.36,.31),vec3(.45),.35);
    if(m==44&&vInfo>.5) alb=mix(alb,uPal[27]*1.06,smoothstep(hw-.26-aa,hw-.20,d)*smoothstep(1.6,.3,px)); ${'' /* the kerb */}
    if(m==47){ alb=mix(alb,vec3(.78,.58,.16),band(d,0.,.05,aa)*step(.5,fract(vAlong/4.))*.8*smoothstep(.6,.1,px)); }
  }
  ${'' /* street track (tram, light rail: info 1) is set in the pavement: two thin steel lines, gauge about 1.5 m, no sleepers */}
  if(m==35&&vInfo>.5){ road=1.; alb=uPal[30]; float d=abs(vAcross*vW8*.5), vis=smoothstep(.5,.12,px); float ra=band(d,.75,.035,px*.8)+band(d,.68,.02,px*.8)*.5; alb=mix(alb,vec3(.33,.34,.36),min(1.,ra)*vis); }
  else if(m==35){ road=.3; float vis=smoothstep(1.4,.3,px); float tie=step(.55,fract(vAlong/1.6)); float ra=band(abs(vAcross*1.5),.72,.06,px*.6); alb=mix(mix(alb,vec3(.50,.46,.40),.5),mix(vec3(.52,.47,.41)*(.75+.35*tie),vec3(.40,.38,.37),ra),vis); }
  ${'' /* winter */}
  float dp=snowDepth(vW.y), sn=0.;
  if(dp>.0005){
    float k=hides(dp,veg?.020:.013), n=(noise(vW.xz*.071)*.55+noise(vW.xz*.013)*.45-.22)*1.8, far=smoothstep(2.,14.,px); sn=mix(clamp((k-n)/.4+.5,0.,1.),k,max(far,smoothstep(.85,1.,k)))*smoothstep(.2,.75,N.y);
    ${'' /* streets are ploughed in town, and keep a packed white surface where the snow is deep */}
    if(road>.5) sn*=mix(mix(.55,.12,smoothstep(28.5,31.5,m==44||m==45?31.:m==47?29.:float(m))),.80,smoothstep(.12,.8,dp)); else if(road>.1) sn*=.6; if(m==26||m==37) sn*=.15; sn*=1.-rows*(.75-.35*smoothstep(.3,1.,dp));
  }
  ${'' /* woods: the ground under them near by, their crowns from afar, where the trees are no longer drawn one by one */}
  if(m==2||wild>.003&&m!=28&&m!=46){
    ${'' /* info: how much of the ground the crowns hide, seen aslant */}
    float shut=m==2?mix(1.,vInfo/255.,uGrown):0., ev=mix(uEvergreen,1.,wild), s=noise(vW.xz*.021)*.6+noise(vW.xz*.0043)*.4, spot=noise(vW.xz*.093)*.55+noise(vW.xz*.22)*.45; canopy=smoothstep(.40,.95,distance(vW,cameraPosition)/uTreeFar);
    shut=mix(shut,min(1.,pines*1.15),wild); vec3 flr=mix(alb,mix(vec3(.20,.18,.105),vec3(.135,.145,.075),s),m==2?uEvergreen*.75*(1.-wild):0.); flr=mix(flr,vec3(.74,.82,.95),clamp(sn,0.,1.)); flr*=mix(1.,mix(.80,.36,smoothstep(.5,4.,px)),shut*shut*uEvergreen*(1.-wild));   // in the shade of the trees
    vec3 crown=mix(alb,mix(vec3(.028,.058,.045),vec3(.047,.082,.059),s),ev); float load=clamp(dp/.12,0.,1.)*.022+smoothstep(.05,.42,dp)*.10+smoothstep(1.1,2.1,dp)*.55;
    crown=mix(crown,mix(vec3(.56,.74,1.),vec3(.80,.84,.90),smoothstep(.15,.5,load)),clamp(mix(sn,load*(.55+.9*s),ev),0.,.95)); float k=clamp(shut+(spot-.5)*1.5*(1.-abs(shut*2.-1.)*.6),0.,1.);
    ${'' /* rough crowns shade each other when the sun is low */}
    float low=mix(mix(.42,1.,smoothstep(.12,.75,uSunDir.y)),1.,uCloud); alb=mix(flr,crown,canopy*mix(k,shut,smoothstep(12.,50.,px)))*mix(1.,low,uEvergreen*shut*uGrown); sn=0.;
  }
  if(m==41&&sn>.4){ float hard=mod(vInfo,8.); alb=vec3(.9); sn=1.; if(px<.7&&hard<2.5) sn-=.10*step(.5,fract(vAcross*vW8*1.6))*smoothstep(.7,.2,px); } ${'' /* groomed: the comb marks of the snowcat */}
  alb=mix(alb,road>.5?vec3(.74,.77,.81):vec3(.86,.88,.92),clamp(sn,0.,1.)); alb*=1.-.34*uWet*(1.-sn)*(road>.5||!veg?1.:.45);
  vec3 c=lit(alb,N,vW,ao)*mix(1.,ao,.5);
  if(uWet>.02&&!veg&&sn<.5){ vec3 V=normalize(cameraPosition-vW); vec3 R=reflect(-V,normalize(N+vec3(noise(vW.xz*.09)-.5,0.,noise(vW.zx*.09+.4)-.5)*.05)); float fr=.03+.6*pow(1.-max(V.y,0.),5.); c+=sky(R)*fr*uWet*(road>.5?1.:.35); }
  ${'' /* street lamps */}
  if(road>.5&&m!=33&&m!=34&&uLamps>.01){
${'' /* pools of light that belong to the place and not to the street: where streets meet they all have the same */}
    { float q=lampPools(vW.xz);
    ${'' /* arterials carry the light; side streets are dim; paths in parks are dark; paint is far lighter than tar, and is lined over car parks too, so it takes little */}
    float far=smoothstep(1.,6.,px), lum=mix(q,.24,far), k=m==28?0.:m==29||m==47?.13:m==45?.22:m==30||m==44?.56:m==31?.98:m==39?.6:1.;
    vec3 lc=m==32?vec3(1.,.70,.40):mix(vec3(1.,.62,.30),vec3(1.,.83,.60),smoothstep(.35,.65,noise(vW.xz*.0006+.37)));
    emit+=lc*lum*k*uLamps*.8*(alb+.12); }
  } else if(uLamps>.01&&(m==27||m==16||m==17||m==19||m==20||m==11)) emit+=vec3(1.,.75,.5)*alb*uLamps*(m==19?.22:m==27?.09:.045);
  ${'' /* representative traffic: simulated, density follows observed/typical conditions */}
  if(uTrafficOn>.5&&m>=30&&m<=32&&vInfo<250.){
    float n=max(1.,floor(mod(vInfo,16.)+.5)), one=step(15.5,mod(vInfo,32.)), hw=vW8*.5, lw=(hw*2.-(m==32?(mod(vInfo,128.)>63.5?.6:2.4):m==31?1.6:2.))/n, d=vAcross*hw+lw*n*.5, ln=floor(d/lw);
    if(ln>=0.&&ln<n){
      float dir=one>.5?1.:(ln>=n*.5?1.:-1.); float spd=(m==32?24.:m==31?10.:7.5)*(.9+.2*h11(ln+3.)); float gap=m==32?42.:m==31?38.:74.;
      float s=dir*vAlong-uTime*spd; float cell=floor(s/gap); float r=h21(vec2(cell+ln*17.,floor(mod(vInfo,64.)+.5)+7.)); float den=uTraffic*(m==32?.95:m==31?.7:.42);
      if(r<den){
        float o=fract(s/gap)*gap-gap*.5+(h11(cell*3.7+ln)-.5)*gap*.4, x=d-(ln+.5)*lw, big=step(.93,h11(cell+9.)); float L=2.2+big*2.4, W=.92+big*.25;
        float vis=smoothstep(2.6,.9,px); float body=(1.-smoothstep(L-.1,L+px*.6,abs(o)))*(1.-smoothstep(W-.1,W+px*.6,abs(x)));
        float sh=(1.-smoothstep(L,L+.6+px,abs(o+.3)))*(1.-smoothstep(W,W+.6+px,abs(x-.3))); c*=1.-sh*.4*vis;
        vec3 cc=h11(cell*7.3)<.24?vec3(.82):h11(cell*5.1)<.35?vec3(.12,.13,.15):h11(cell*2.9)<.4?vec3(.42,.44,.47):mix(vec3(.36,.07,.06),vec3(.10,.17,.32),step(.5,h11(cell*1.7)));
        float cab=(1.-smoothstep(1.1,1.2,abs(o+.2)))*(1.-smoothstep(.7,.8,abs(x))); cc=mix(cc,vec3(.05,.06,.08),cab*.55); c=mix(c,lit(cc,vec3(0.,1.,0.),vW,1.),body*vis);
        ${'' /* head and tail lamps */}
        float hl=exp(-pow(max(0.,o-L)/7.,2.)-x*x*.5)*step(L-.3,o); float tl=exp(-pow((o+L)/1.1,2.)-x*x*.9); float gl=max(uLamps,uWet*.35); float k=mix(1.,2.1,smoothstep(1.,5.,px));
        emit+=(vec3(1.,.92,.76)*hl*.8+vec3(1.,.06,.03)*tl*.9)*gl*k;
      }
    }
  }
  if(m==41&&vInfo>7.5) emit+=alb*vec3(1.,.90,.74)*uLamps*.26*mix(.62+.85*exp(-pow(fract(vAlong/48.+.08)-.5,2.)*16.),1.05,smoothstep(.6,2.6,px)); ${'' /* a run lit for skiing at night */}
  c+=emit;
  if(uXray>.01){ float g=max(0.,1.-abs(fract(vW.x/200.)-.5)*200./max(px*1.2,.6))*0.; c=mix(c,c*.32+vec3(.012,.018,.026),uXray); }
  gl_FragColor=vec4(fog(c,vW,cameraPosition),1.);
}`;

export function groundMaterial(mode: 'base' | 'overlay' | 'structure' | 'far' | 'faroverlay' | 'farstructure') {
  const far = mode.startsWith('far'), ov = mode === 'overlay' || mode === 'faroverlay';
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uPal: { value: col }, uMode: { value: far ? 2 : 0 }, uMaskLo: { value: 0 }, uFarO: { value: new THREE.Vector2() } },
    vertexShader: VERT, fragmentShader: FRAG, side: mode.endsWith('structure') || mode === 'base' || mode === 'far' ? THREE.DoubleSide : THREE.FrontSide,
  });
  if (ov) { m.defines.LAID = 1; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1.5; m.polygonOffsetUnits = -6; }
  else if (mode.endsWith('structure')) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1600; }
  else { m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 4; }
  return m;
}
