import * as THREE from 'three';
import { COMMON_FRAG, COMMON_VERT, U } from './env.ts';

const V_BODY = /* glsl */ `
attribute vec4 inst; varying vec3 vW; varying vec3 vN; varying float vR; varying float vY; varying vec3 vLp; varying float vG,vTall; varying vec3 vQ; uniform float uKeep,uLeaf,uFat; uniform float uSnowAt[8]; uniform vec2 uSnowY; varying float vLoad;
float deep(float y){ float f=clamp((y-uSnowY.x)/uSnowY.y,0.,6.999); int i=int(f); return mix(uSnowAt[i],uSnowAt[i+1],f-float(i)); }
float hh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
void main(){
  vec4 I=inst*32767.; float r=hh(I.xyz*.01); ${'' /* group × 1000 + height in decimetres (tools/bake/solids.py TREE): 0 unknown, 1 broad, 2 oak, 3 airy, 4 columnar, 5 spruce, 6 pine, 7 flowering, 8 subalpine fir */}
  float code=floor(I.w+.5), G=floor(code/1000.), H=mod(code,1000.)*.1; vG=G; vec3 p=position;
  float rad=min(H*(.30+.14*r),6.4)*(G==1.?1.12:G==2.?1.18:G==3.?.95:G==7.?1.15:1.); if(G==4.) rad=min(H*(.12+.04*r),2.6);
  bool con=G==5.||G==6.||G==8.||(G==0.&&r>.86); if(!con) rad*=mix(.84,1.,uLeaf); vR=G==0.?r:(con?.87+.12*r:.85*r); vY=position.y;
  if(con){ float t=clamp((p.y-.12)/.88,0.,1.); p.xz*=G==6.?mix(.75,.9,sin(t*3.1416))*.62*(1.-.35*t):mix(1.25,.18,t)*.62; rad*=G==6.?1.05:.85; H*=1.08; if(G==8.){ p.xz*=mix(.72,.9,t); H*=1.1; } } ${'' /* pine: a rounder, flatter crown; subalpine fir: a spire */}
  else { float w=.82+.36*hh(position*3.1+I.xyz*.01); p.xz*=w; p.y*=.92+.16*hh(position+I.zxy*.013); }
  ${'' /* where the snow is deeper than a man, rime and snow build up until the trees are snow ghosts: stout white shapes */}
  float dp=deep((modelMatrix*vec4(I.xyz*.0625,1.)).y); vLoad=con?clamp(dp/.12,0.,1.)*.30+smoothstep(.3,1.3,dp)*.18+smoothstep(1.,2.1,dp)*.52:clamp(dp/.12,0.,1.)*.4; if(con&&p.y>.1) rad*=1.+.35*smoothstep(1.1,2.3,dp); rad*=uFat;
  float a=r*40.; p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; vec3 q=vec3(p.x*rad,p.y*H,p.z*rad); vQ=q; vTall=H; q.x+=sin(uTime*1.3+I.x*.02+I.z*.013)*.02*H*p.y*p.y; vLp=position;
  if(hh(I.zyx*.017)>uKeep) q*=0.;
  vec4 w=modelMatrix*vec4(I.xyz*.0625+q,1.); vW=w.xyz; vN=normalize(vec3(p.x/max(rad*.4,.1),(position.y-.55)*1.6,p.z/max(rad*.4,.1)));
  gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = COMMON_FRAG + /* glsl */ `
uniform float uA2C,uCut; varying float vLoad; varying vec3 vW; varying vec3 vN; varying float vR; varying float vY; varying vec3 vLp; varying float vG,vTall; varying vec3 vQ;
void main(){
  if(uCut>0.&&smoothstep(uCut*.9,uCut,distance(vW,cameraPosition))<h21(gl_FragCoord.xy)+.004) discard; ${'' /* close up, a tree before what is looked at is left out; its shade stays */}
  bool con=vR>.86; float r2=fract(vR*13.7), r3=fract(vR*31.3); vec3 N=normalize(vN); float bloom=vG==7.?uBloom:0., bare=con?0.:(1.-uLeaf)*(1.-bloom); ${'' /* fruit trees flower before they have leaves: the crown is there all the same */}
  float alpha=1.;
  if(bare>.02){
    ${'' /* winter: limbs and twigs up close, a faint haze of branches from afar */}
    float px=length(dFdx(vW)), ang=atan(vLp.x,vLp.z), crown=smoothstep(.14,.36,vLp.y);
    float l1=abs(fract(ang*3.5+vR*9.)-.5), reach=.62+.6*h11(floor(ang*3.5+vR*9.)+vR*31.);
    float limb=smoothstep(.17,.06,l1)*step(vLp.y,reach), l2=abs(fract(ang*9.3+vR*3.+vLp.y*1.7)-.5), twig=smoothstep(.22,.08,l2)*.55*smoothstep(.3,.62,vLp.y);
    if(uLook>.5){ ${'' /* boughs, branches and twigs fanning out from the top of the trunk, in the plane that faces the eye */}
      vec3 V=normalize(cameraPosition-vW), rt=normalize(vec3(V.z,0.,-V.x)+1e-4), uu=cross(V,rt), d=vQ-vec3(0.,.24*vTall,0.); if(uu.y<0.) uu=-uu; vec2 b=vec2(dot(d,rt),dot(d,uu)); float r=length(b), f=r/max(vTall,1.), t=atan(b.x,b.y)+(noise(b*.34+vR*90.)-.5)*.62*smoothstep(0.,.3,f)+(noise(b*.9+vR*40.)-.5)*.10;
      vec3 w=vec3(.15,.07,.034)*(1.25-f), off=abs(fract(vec3(t*1.43+vR*9.,t*3.5+vR*23.,t*8.6+vR*5.))-.5)/vec3(1.43,3.5,8.6)*r, on=vec3(1.,smoothstep(.10,.16,f),smoothstep(.22,.30,f)), c=clamp((w-off)/px+.5,0.,1.)*min(vec3(1.),w*2./px)*on; limb=max(c.x,c.y); twig=c.z; }
    float a=mix(max(limb,twig)*.9+(uLook>.5?.02:.05),uLook>.5?.25:.2,smoothstep(uLook>.5?.17:.05,uLook>.5?.55:.28,px)); alpha=mix(1.,a,bare*crown);
    if(alpha<.1||(uA2C<.5&&alpha<fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))) discard;
  }
  vec3 g=mix(vec3(.115,.170,.070),vec3(.185,.225,.095),r2); if(con) g=mix(vec3(.060,.112,.072),vec3(.092,.140,.084),r2);
  vec3 fall=r3<.28?vec3(.62,.20,.07):r3<.55?vec3(.70,.40,.08):r3<.78?vec3(.66,.52,.12):vec3(.42,.30,.12);
  ${'' /* autumn by kind: oaks russet, honey locust and birch yellow, ginkgo gold, flowering trees red */}
  if(vG==2.) fall=mix(vec3(.45,.20,.08),vec3(.36,.24,.12),r3); else if(vG==3.) fall=mix(vec3(.72,.60,.14),vec3(.62,.52,.18),r3); else if(vG==4.) fall=vec3(.82,.66,.10); else if(vG==7.) fall=mix(vec3(.62,.12,.10),vec3(.50,.16,.24),r3);
  if(vG==3.) g=mix(g,vec3(.20,.26,.10),.5); if(vG==5.&&r2>.55) g=mix(g,vec3(.20,.30,.33),.6); ${'' /* airy foliage lighter; some spruces blue */} vec3 spr=mix(vec3(.42,.50,.20),vec3(.82,.55,.60),step(.9,r3));
  if(!con){ g=mix(g,fall,uAutumn*smoothstep(0.,.35,uAutumn+.35-r2*.5)); g=mix(g,spr,uSpring*.6); g=mix(g,mix(vec3(.20,.17,.15),vec3(.27,.23,.20),r2),bare); g=mix(g,mix(vec3(.80,.77,.72),vec3(.80,.58,.62),smoothstep(.55,1.,r3)),bloom*.86); }
  ${'' /* as from the air: a crown is clumps of leaves with gaps between them, not a smooth ball */}
  if(uLook>.5){ float px=length(dFdx(vW)), near=smoothstep(.8,.10,px); vec3 q=vQ+vR*70., w=normalize(cross(dFdx(vQ),dFdy(vQ))); w*=w; ${'' /* in metres: clumps of about two, sprays of leaves in them */}
    vec3 a=vec3(noise(q.zy*.55),noise(q.xz*.55),noise(q.xy*.55)), b=vec3(noise(q.zy*2.1),noise(q.xz*2.1),noise(q.xy*2.1)); float fb=smoothstep(.30,.09,px), fa=smoothstep(1.2,.35,px); a=mix(vec3(.5),a,fa); b=mix(vec3(.5),b,fb); float m1=dot(a,w), m2=dot(b,w), leaf=smoothstep(.26,.72,m1*.62+m2*.38);
    if(near>.05&&vLp.y>.2&&bare<.5&&leaf<(.46-abs(dot(N,normalize(cameraPosition-vW)))*1.15)*near) discard;
    N=normalize(N+((a-.48)*1.2+(b-.48)*1.5)*(con?.7:1.)); g*=mix(.50,1.28,leaf); }
  float ao=mix(.42,1.,smoothstep(.05,.85,vY)); ${'' /* snow lies on the upper side of a branch, then all over as the load grows */}
  float lay=con?vLoad*smoothstep(mix(.15,-.9,vLoad*vLoad),mix(.85,.25,vLoad),N.y+(h21(floor(vLp.xy*11.)+vR*53.)-.5)*.7*(1.-vLoad*.6)):vLoad*smoothstep(.1,.8,N.y); vec3 alb=mix(g,vec3(.84,.87,.92),clamp(lay*1.15,0.,.97)); alb*=.9+.2*h21(floor(vLp.xy*9.)+vR*77.);
  vec3 c=lit(alb,N,vW,ao); float back=pow(max(dot(normalize(vW-cameraPosition),uSunDir),0.),3.); c+=g*uSunCol*back*.35*(1.-bare);
  c+=vec3(1.,.72,.42)*alb*uLamps*.10*(1.-vY);
  if(uXray>.01) c=mix(c,c*.25,uXray);
  gl_FragColor=vec4(fog(c,vW,cameraPosition),alpha);
}`;
export const treeUniforms = { uKeep: { value: 1 }, uA2C: { value: 1 }, /** how much stouter the trees that are left are drawn, when the far ones are thinned out */ uFat: { value: 1 }, /** metres from the eye within which trees are left out; 0 for none */ uCut: { value: 0 } };
export const treeMaterial = new THREE.ShaderMaterial({ uniforms: { ...U, ...treeUniforms }, vertexShader: COMMON_VERT + V_BODY, fragmentShader: FRAG, alphaToCoverage: true });
export const treeDepth = new THREE.ShaderMaterial({
  uniforms: { ...U, ...treeUniforms }, vertexShader: COMMON_VERT + V_BODY,
  fragmentShader: 'precision highp float; uniform float uLeaf,uBloom; varying vec3 vLp; varying float vR,vG; void main(){ if(vR<=.86&&vLp.y>.2&&fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<(1.-uLeaf)*(vG==7.?1.-uBloom:1.)*.72) discard; }', colorWrite: false,
});
export function treeGeometry(detail: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(detail ? 0.62 : 0.68, detail), p = g.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * 1.55, 0.58 + y * 0.68, p.getZ(i) * 1.55); }
  const t = new THREE.CylinderGeometry(0.07, 0.11, 0.34, 5, 1, true).toNonIndexed(); t.translate(0, 0.1, 0);
  if (!detail) return new THREE.BufferGeometry().setAttribute('position', p);
  const a = p.array as Float32Array, b = t.getAttribute('position').array as Float32Array, out = new Float32Array(a.length + b.length); out.set(a); out.set(b, a.length);
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(out, 3)); return r;
}

export const lampMaterial = new THREE.ShaderMaterial({
  uniforms: { ...U }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: COMMON_VERT + `uniform float uPx; varying float vA; void main(){ vec4 w=modelMatrix*vec4(position.xyz,1.); w.y+=7.5; vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv; float s=2.4/(uPx*-mv.z); gl_PointSize=clamp(s,1.6,22.); vA=min(1.,s/1.6); }`,
  fragmentShader: `precision highp float; uniform float uLamps; varying float vA; void main(){ vec2 p=gl_PointCoord*2.-1.; float d=dot(p,p); if(d>1.) discard; gl_FragColor=vec4(vec3(1.,.70,.40)*(exp(-d*5.)*1.2+exp(-d*28.)*3.2)*uLamps*vA,1.); }`,
});
