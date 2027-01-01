#pragma once
static const char *VS = R"(#version 450
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 r; layout(location=3) in vec2 ma; layout(location=4) in vec4 bi; layout(location=5) in vec4 bw;
uniform mat4 VP, M, B[24]; uniform int uKind; uniform vec4 uFace; uniform float uMorph, uTime, uWind; uniform mat4 uLag; uniform int uLagK;
out vec3 wp, wn, rs; out float mt, ao, sh; 
void main(){ vec4 q=vec4(p,1); vec3 nn=n; rs=r; mt=ma.x; ao=ma.y; sh=1.;
 if(uKind==1){ // terrain: bi=(h2,n2.xyz) bw.x=shade
   q.y=mix(bi.x,p.y,uMorph); nn=normalize(mix(bi.yzw,n,uMorph)); sh=mix(1.,bw.x,uMorph); ao=mix(1.,ao,uMorph); wp=q.xyz; wn=nn; gl_Position=VP*q; return; }
 if(uKind==2){ // head part, face morphs: x talk y smile z brow
   float f=smoothstep(.045,.07,r.z); float mx=exp(-r.x*r.x*900.); float lo=smoothstep(-.0505,-.0545,r.y)*smoothstep(-.16,-.07,r.y);
   q.y-=uFace.x*.016*lo*mx*f; q.z-=uFace.x*.004*lo*mx*f; q.y+=uFace.x*.003*smoothstep(-.0505,-.047,r.y)*smoothstep(-.03,-.045,r.y)*mx*f;
   vec2 c=vec2(abs(r.x)-.0215,r.y+.0505); float g=exp(-dot(c,c)*6500.)*f; q.y+=uFace.y*.0075*g; q.x+=sign(r.x)*uFace.y*.004*g; q.z-=uFace.y*.003*g;
   vec2 k=vec2(abs(r.x)-.045,r.y+.012); float ch=exp(-dot(k,k)*2600.)*f; q.xyz+=n*uFace.y*.004*ch;
   vec2 b=vec2(abs(r.x)-.033,r.y-.040); q.y+=uFace.z*.006*exp(-dot(b,b)*2500.)*f; }
 if(uKind==3){ float s=sin(uTime*1.7+M[3].x*2.+p.y*.7)*uWind; q.x+=s*p.y*p.y*.0016; q.z+=s*.6*p.y*p.y*.001; }
 mat4 S=B[int(bi.x)]*bw.x+B[int(bi.y)]*bw.y+B[int(bi.z)]*bw.z+B[int(bi.w)]*bw.w; mat4 W=M*S; vec4 lq=q; q=W*q; if(uLagK>0){ float k=uLagK==1?smoothstep(.015,-.15,r.y):uLagK==2?smoothstep(1.02,.12,r.y)*.28:smoothstep(1.42,.90,r.y)*.35; vec3 d=(uLag*lq).xyz*k; float L=length(d); q.xyz+=d/(1.+L*9.); } wp=q.xyz; wn=normalize(mat3(W)*nn); gl_Position=VP*q; })";
static const char *NOISE = R"(
float h3(ivec3 q){ uvec3 u=uvec3(q)*uvec3(1597334673u,3812015801u,2798796415u); uint h=(u.x^u.y^u.z)*1597334673u; h^=h>>15; return float(h&0xffffffu)/16777215.; }
void hc(ivec3 q,out vec4 a,out vec4 b){ uvec3 A=uvec3(1597334673u,3812015801u,2798796415u),u=uvec3(q)*A,w=u+A; uvec4 xy=uvec4(u.x,w.x,u.x,w.x)^uvec4(u.y,u.y,w.y,w.y); uvec4 g=(xy^uvec4(u.z))*1597334673u,h=(xy^uvec4(w.z))*1597334673u; g^=g>>15; h^=h>>15; a=vec4(g&0xffffffu)/16777215.; b=vec4(h&0xffffffu)/16777215.; }
float vn(vec3 p){ vec3 f=floor(p),u=p-f; vec4 a,b; hc(ivec3(f),a,b); u=u*u*(3.-2.*u); vec4 z=mix(a,b,u.z); vec2 y=mix(z.xy,z.zw,u.y); return mix(y.x,y.y,u.x); }
vec3 vg(vec3 p){ vec3 f=floor(p),t=p-f; vec4 a,b; hc(ivec3(f),a,b); vec3 u=t*t*(3.-2.*t),d=6.*t*(1.-t); vec4 z=mix(a,b,u.z),dz=b-a; vec2 y=mix(z.xy,z.zw,u.y),dy=z.zw-z.xy,q=mix(dz.xy,dz.zw,u.y); return vec3(y.y-y.x,mix(dy.x,dy.y,u.x),mix(q.x,q.y,u.x))*d; } // analytic gradient
float fbm(vec3 p){ return .5*vn(p)+.27*vn(p*2.03+3.1)+.14*vn(p*4.1+7.7)+.07*vn(p*8.3); }
float fb2(vec3 p){ return .62*vn(p)+.38*vn(p*2.3+3.1); }
)";
static const char *COMMON = R"(
uniform vec3 uEye,uSun,uSunC,uSky,uGnd,uFog,uHor,uZen; uniform float uFogD,uFogH,uTime,uNight,uCloud;
vec3 sky(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,h),.62)); float s=max(dot(d,uSun),0.);
 c+=uSunC*(pow(s,6.)*.10+pow(s,60.)*.22)*(1.-.6*uNight); if(uNight<.5) c+=uSunC*smoothstep(.99955,.9998,s)*4.; else c+=vec3(1.,.96,.86)*smoothstep(.99895,.99915,s)*(1.5+.5*fb2(d*90.));
 if(uNight>.2&&d.y>0.){ vec3 q=d*190.; vec3 f=floor(q); float r=h3(ivec3(f)); float st=smoothstep(.9965,1.,r)*smoothstep(.55,.0,length(fract(q)-.5)); c+=vec3(.9,.95,1.1)*st*uNight*2.4*(.7+.3*sin(uTime*3.+r*900.)); }
 if(uCloud>0.&&d.y>.005){ vec2 q=d.xz/(d.y+.16); float n=fbm(vec3(q*1.15+uTime*.012,uTime*.01)); float a=smoothstep(.62-.32*uCloud,.92-.22*uCloud,n)*smoothstep(.0,.14,d.y); float l=fbm(vec3(q*1.15+uTime*.012-uSun.xz*.22,uTime*.01)); 
  vec3 cc=mix(uHor*.62+uSky*.25,uHor*.8+uSunC*.42,clamp(.5+(n-l)*4.+s*.35,0.,1.)); c=mix(c,cc,a*.82); } return c; }
vec3 fogf(vec3 c,vec3 w){ vec3 v=w-uEye; float L=length(v); vec3 d=v/L; float f=1.-exp(-L*uFogD*(.35+exp(-max(w.y,0.)*uFogH))); vec3 fc=uFog+uSunC*pow(max(dot(d,uSun),0.),5.)*.22; return mix(c,fc,clamp(f,0.,1.)); }
)";
static const char *FS = R"(
in vec3 wp,wn,rs; in float mt,ao,sh; layout(location=0) out vec4 O;
uniform vec3 pal[8]; uniform vec4 uChr; // age, moustache, beard-stubble, blush
uniform vec4 uFace, uEyeP; uniform vec3 uHV; // eyeP: lookx,looky,blink,wet
uniform sampler2DShadow uSh; uniform sampler2D uShD; uniform float uShW; uniform mat4 uSVP; uniform vec4 uPt[4]; uniform vec3 uPc[4]; uniform vec4 uFt[16]; uniform int uNF; uniform float uAlpha,uEmis,uWet; uniform vec4 uScan; uniform int uKind; uniform float uTint;
// Percentage-closer soft shadows: look for what stands between here and the sun, and the further it is, the softer the edge. Sharp at the feet, soft far off.
float softSh(vec3 wp,vec3 N,float nl){ vec4 sp=uSVP*vec4(wp+N*.016,1.); vec3 sc=sp.xyz*.5+.5; if(any(lessThan(sc,vec3(.003)))||any(greaterThan(sc,vec3(.997)))) return 1.; float tn=min(sqrt(max(0.,1.-nl*nl))/max(nl,.05),4.); const float ro=.6; // one fixed pattern: a turning one leaves grain
 float R=.13/uShW,zb=0.,nb=0.; for(int i=0;i<12;i++){ float r=sqrt((float(i)+.5)/12.),a=float(i)*2.39996+ro; float z=textureLod(uShD,sc.xy+R*r*vec2(cos(a),sin(a)),0.).r; float q=smoothstep(.004,.030,(sc.z-z)*79.-.13*r*tn*.9); zb+=z*q; nb+=q; } if(nb<.01) return 1.;
 float w=clamp((sc.z-zb/nb)*79.*.05,.012,.085); float v=0.; for(int i=0;i<20;i++){ float r=sqrt((float(i)+.5)/20.),a=float(i)*2.39996+ro; v+=texture(uSh,vec3(sc.xy+w/uShW*r*vec2(cos(a),sin(a)),sc.z-(.010+w*r*tn*.9)/79.)); } v/=20.; return mix(1.,v*v*(3.-2.*v),smoothstep(0.,2.5,nb)); }
float gSt=1.; vec3 strata(vec3 w){ float y=w.y*1.0+1.6*fb2(w*.09)+.35*vn(w*.6)+4.; float k=y*.98; float a=vn(vec3(floor(k*1.),3.,1.)); float f=fract(k); float rl=fb2(vec3(w.x*1.5,w.y*.10,w.z*1.5));
 vec3 C[8]=vec3[8](vec3(.50,.13,.075),vec3(.70,.27,.15),vec3(.86,.79,.70),vec3(.36,.17,.21),vec3(.62,.21,.11),vec3(.42,.24,.14),vec3(.82,.60,.45),vec3(.48,.25,.29));
 int i=int(floor(k))&7; vec3 c=mix(C[i],C[(i+1)&7],smoothstep(.72,1.,f)); float th=sin(y*9.+2.*vn(w*.8))*.5+.5; c*=mix(.96,.86+.2*th,gSt); c*=mix(.95,.55+.80*rl,gSt); c*=.78+.44*vn(w*vec3(7.,2.6,7.)); c*=1.-.11*smoothstep(.62,.80,vn(w*vec3(2.6,13.,2.6))); return c*c*.80+c*.05; }
float ikat(vec2 q){ vec2 g=abs(fract(q)-.5); float d=g.x+g.y; return smoothstep(.32,.28,d)-smoothstep(.17,.13,d)+smoothstep(.07,.04,d); }
vec3 ibase(vec3 c,vec3 a,vec2 q){ // ikat bands: q.x around, q.y height
  float b=fract(q.y*3.1); vec3 o=c*(.9+.2*step(.5,fract(q.x*42.))); if(b<.30){ o=mix(c*.55,a,ikat(vec2(q.x*13.,b/.30))); } else if(b<.36||(b>.60&&b<.63)) o=a*.8; else if(b>.68&&b<.84){ o=mix(c*.7,vec3(.86,.78,.62),ikat(vec2(q.x*20.,(b-.68)/.16))); } return o; }
void main(){ vec3 N=normalize(wn),V=normalize(uEye-wp); if(!gl_FrontFacing&&uKind!=1) N=-N; int m=int(mt+.5); vec3 al=vec3(.5); float gl=.012,ro=.6,wrap=.12,tr=0.; vec3 em=vec3(0); float a=ao; vec3 q=rs; bool skin=false; float bump=0.; vec3 bp=vec3(0);
 if(m==0||m==21){ skin=true; al=pal[0]; wrap=.42; gl=.0065; ro=.52; al*=vec3(.90,.83,.86)*(.97+.06*vn(q*60.)); 
  if(uKind==2){ float ax=abs(q.x); float f=smoothstep(.035,.055,q.z); 
   float fem=uEyeP.w; vec2 ck=vec2(ax-.043,q.y+.016); al=mix(al,al*vec3(1.20,.80,.76),(.42*exp(-dot(ck,ck)*1700.)*uChr.w+.12*exp(-dot(q-vec3(0,-.014,.105),q-vec3(0,-.014,.105))*3000.))*f);
   vec2 es=vec2((ax-.0329)/.0166,(q.y-.0108-.06*(ax-.0325))/.0118); float er=length(es); al*=1.-(.13+.10*fem)*smoothstep(1.7,1.,er)*f*smoothstep(-.6,.5,es.y); al*=1.-.34*smoothstep(.13,.0,abs(er-1.03))*smoothstep(.05,.45,es.y)*f; // lid crease
   vec2 b=vec2(ax-.0335,q.y-.0375+uFace.w*(ax-.033)*.35); float t=clamp((b.x+.0205)/.042,0.,1.); float yc=.0016+.0024*(1.-t)*(1.-t)+mix(.0010+.0052*sin(3.1416*pow(t,1.35)*.92)-.0012*t,-.0002+.0036*sin(3.1416*pow(t,1.5)*.88),1.-fem); float bw=mix(mix(.0037,.0029,fem),.0008,smoothstep(.45,1.,t))*smoothstep(-.02,.13,t); float bn=vn(vec3(q.x*620.-q.y*420.*sign(q.x),q.y*160.,2.)); float br=smoothstep(bw+.0011,bw-.0009,abs(b.y-yc)+.0011*(bn-.5))*step(.0005,t)*step(t,.9995)*f; al=mix(al,mix(pal[5]*(.75+.5*bn),al*.10,.35*step(pal[5].r,.2)),br*.94); gl*=1.-br;
   al*=1.-.30*exp(-dot(vec2(q.x/.0125,(q.y+.0262)/.0032),vec2(q.x/.0125,(q.y+.0262)/.0032)))*f; al*=1.-.45*exp(-dot(vec2((ax-.0066)/.0030,(q.y+.0245)/.0017),vec2((ax-.0066)/.0030,(q.y+.0245)/.0017)))*f; // drawn under the nose
   float ly=q.y+.0514-min(ax*ax*5.5,.0024), lw=mix(.0200,.0208,fem), u=ax/lw, up=mix(.0062,.0082,fem)*(1.-u*u)*(1.+.16*exp(-pow((ax-.0052)/.0034,2.))-.10*exp(-ax*ax*90000.)), lo=mix(.0074,.0098,fem)*pow(max(1.-u*u,0.),.75); float lp=u<1.?smoothstep(.0011,-.0005,ly>0.?ly-up:-ly-lo)*f:0.; al=mix(al,pal[6]*(ly>0.?.86:1.04),lp*mix(.55,.88,fem)); if(lp>.4){gl=mix(.02,.045,fem);ro=.36;}
   float ml=smoothstep(.0011,.0003,abs(ly+.0002-.0007*cos(q.x*300.)*exp(-q.x*q.x*9000.)))*smoothstep(.0225,.0185,ax)*f; al*=1.-.66*ml; al*=1.-.22*exp(-dot(vec2(ax-.0215,ly),vec2(ax-.0215,ly))*160000.)*f;
   float in_=smoothstep(-.0552,-.0541,q.y)*smoothstep(-.0499,-.0506,q.y)*smoothstep(.0165,.0125,ax)*f*smoothstep(.12,.35,uFace.x); vec3 mc=mix(vec3(.12,.025,.025),vec3(.84,.81,.76),smoothstep(-.0526,-.0519,q.y)); al=mix(al,mc,in_); if(in_>.5){gl=.02;a*=.8;}
   float ms=smoothstep(.024,.017,ax)*smoothstep(-.0452,-.0432,q.y)*smoothstep(-.0310,-.0350,q.y+ax*.34)*f; al=mix(al,pal[5]*(.7+.7*vn(q*vec3(1100.,260.,300.))),ms*uChr.y);
   float bd=smoothstep(-.060,-.075,q.y)*smoothstep(-.02,.01,q.z)+smoothstep(.052,.064,ax)*smoothstep(-.012,-.040,q.y)*smoothstep(-.005,.015,q.z); al=mix(al,pal[5]*(.7+.6*vn(q*500.)),clamp(bd,0.,1.)*uChr.z*(1.-lp)*(1.-smoothstep(-.115,-.13,q.y)));
   float w=uChr.x; float wr=smoothstep(.0014,.0,abs(q.y-.060-.004*cos(q.x*60.)))+smoothstep(.0014,.0,abs(q.y-.071-.003*cos(q.x*70.)))*.8; wr*=smoothstep(.05,.035,ax); wr+=smoothstep(.0018,.0,abs(ax-.030-(-.03-q.y)*.35))*smoothstep(-.068,-.055,q.y)*smoothstep(-.022,-.032,q.y); wr+=smoothstep(.0013,0.,abs(fract((q.y-.012)*110.+(ax-.05)*30.)-.5)*.009)*smoothstep(.049,.053,ax)*smoothstep(.066,.060,ax)*smoothstep(.022,.010,abs(q.y-.012)); al*=1.-.42*w*clamp(wr,0.,1.)*f; } }
 else if(m==5){ float sd=ao>.5?1.:-1.,fem=uEyeP.w; vec3 d=normalize(q); vec3 c=normalize(vec3(uEyeP.xy*.8,1.)); c=normalize(c+vec3(uHV.xy*.10,0.)); float an=acos(clamp(dot(d,c),-1.,1.))*.90; // iris, limbal ring, pupil, catchlights
   vec3 iv=d-c; float ia=atan(iv.y,iv.x); al=vec3(.78,.75,.71)*mix(1.,.86,smoothstep(.55,.95,abs(d.x))); vec3 ir=mix(vec3(.030,.012,.006),vec3(.34,.150,.050),smoothstep(.22,-.45,iv.y))*(.75+.5*vn(vec3(ia*9.,an*5.,1.))); ir=mix(ir,vec3(.010,.006,.005),smoothstep(.40,.51,an)); al=mix(ir,al,smoothstep(.505,.545,an)); al=mix(vec3(.003),al,smoothstep(.215,.25,an)); gl=.05; ro=.12; a=1.;
   vec2 k=d.xy-c.xy+uHV.xy*.16; float flare=.5+.5*sin(uHV.x*5.2+uHV.y*3.1+.6); em=vec3(.95)*smoothstep(.145,.105,length((k-vec2(-.17,.20))*vec2(1.,1.15)))+vec3(.18+.42*flare*flare)*smoothstep(.085,.05,length(k-vec2(.19,-.20)))+vec3(.20)*smoothstep(.05,.025,length(k-vec2(.06,-.30)));
   float u=(d.x*sd-.02)/.84,g=max(1.-u*u,0.); float tl=(.07+.05*fem)*u; float hi=(.525+.10*uFace.z*.6-.03*uChr.x*2.)*pow(g,.62)+tl,lw=-(.45-.07*uFace.y)*pow(g,.80)+tl; hi=mix(hi,lw+.01,uEyeP.z); 
   al*=mix(vec3(1.),vec3(.60,.56,.60),smoothstep(.17,.13,hi-d.y)); al*=1.-.35*smoothstep(.10,.0,hi-d.y); em*=step(d.y,hi-.02); float th=(.050+.050*fem)*(1.+.9*smoothstep(-.3,1.,u)); bool ld=d.y>hi||d.y<lw||abs(u)>=1.; float wing=fem*smoothstep(.055,.02,abs(d.y-(tl+.02+(u-1.)*.75)))*step(.86,u)*step(u,1.20);
   if(ld){ em=vec3(0); al=pal[0]*vec3(.90,.83,.86)*(d.y>hi?mix(.90,.76,fem):.95); gl=.0065; ro=.5; skin=true; wrap=.42; float ls=abs(u)<1.02?smoothstep(th,th*.55,d.y-hi)*step(hi-.001,d.y):0.; ls=max(ls,wing); al=mix(al,vec3(.012,.008,.007),ls*.96); float ll=abs(u)<1.?smoothstep(.045,.01,lw-d.y)*step(d.y,lw+.001):0.; al=mix(al,al*vec3(.55,.42,.38),ll*.7); } }
 else if(m==1){ al=pal[1]; float wv=.94+.06*sin(q.x*900.)*sin(q.y*900.); al*=wv; bump=2.2; bp=q*vec3(15.,9.,15.); gl=.005; wrap=.2; float ct=smoothstep(.0045,.002,abs(q.x))*step(.02,q.z)*step(.9,q.y)*step(q.y,1.44); al*=1.-.35*ct; }
 else if(m==2){ float an=atan(q.x,q.z)/6.2832; al=ibase(pal[2],pal[3],vec2(an,q.y*1.0)); bump=1.4; bp=vec3(an*30.,q.y*1.5,1.); gl=.004; wrap=.18; }
 else if(m==3){ al=ibase(pal[4],pal[3],vec2(atan(q.x,q.z)/6.2832*.8,q.y*3.2)); bump=1.5; gl=.005; bp=q*vec3(20.,60.,20.); }
 else if(m==4){ float sa=atan(q.x-.020,q.y+.045); float sn=vn(vec3(sa*46.,q.z*14.,q.y*9.)),s2=vn(vec3(sa*130.,q.z*22.,4.)); al=pal[5]*(.50+.65*sn+.45*s2); float by=q.y-.086-uHV.y*.012+.014*(vn(vec3(sa*24.,7.,1.))-.5); al+=(pal[5]*1.1+.008)*smoothstep(.015,.004,abs(by))*smoothstep(.30,.75,vn(vec3(sa*7.,3.,2.)))*smoothstep(-.06,.0,q.z); gl=.0045; ro=.56; }
 else if(m==22){ al=ibase(pal[2]*1.05,pal[3],vec2(q.x*2.2+q.z*2.,(q.x+q.y)*1.4)); bump=1.2; gl=.004; bp=q*vec3(20.,8.,20.); }
 else if(m==23){ al=pal[7]*(.94+.06*sin(q.x*700.)); bump=2.; gl=.005; bp=q*vec3(14.,6.,14.); }
 else if(m==24){ al=vec3(.09,.05,.03); gl=.1; }
 else if(m==6){ gSt=1.-smoothstep(.45,.80,N.y); al=strata(wp); bump=3.4*gSt; bp=wp*vec3(2.3,.16,2.3); float fl=smoothstep(.70,.93,N.y); if(fl>0.){ vec3 sand=mix(vec3(.33,.155,.095),vec3(.46,.28,.185),fbm(wp*.7)); al=mix(al,sand*(.80+.35*vn(wp*9.)),fl*.88); } gl=.004*uWet+.015; ro=mix(.8,.5,uWet); al*=1.-.35*uWet; 
   float gr=smoothstep(.62,.72,fb2(wp*.35))*fl; al=mix(al,vec3(.33,.29,.12)*(.7+.6*vn(wp*22.)),gr*.55); bp=mix(bp,wp*3.7,fl); }
 else if(m==7){ al=vec3(.23,.125,.062)*(.6+.8*vn(q*vec3(26.,3.,26.))); bump=1.2; bp=q*vec3(30.,4.,30.); }
 else if(m==8){ al=vec3(.42,.31,.165)*(.45+.95*vn(q*vec3(46.,7.,46.))); bump=3.; bp=q*vec3(40.,6.,40.); }
 else if(m==9){ al=mix(vec3(.80,.76,.68),vec3(.55,.48,.42),fbm(q*3.)); bump=2.; bp=q*6.; }
 else if(m==10){ al=vec3(.55,.40,.18); gl=.55; ro=.28; }
 else if(m==11){ float an=atan(q.x,q.z)*18.; al=vec3(.55,.37,.17)*(.55+.55*smoothstep(-.3,.3,sin(an)*sin(q.y*330.))); bump=1.; bp=q*60.; }
 else if(m==12){ al=mix(vec3(.55,.18,.07),vec3(.82,.52,.24),vn(q*130.)); bump=2.6; bp=q*110.; }
 else if(m==13){ al=vec3(.16,.24,.07)*(.6+.8*vn(q*vec3(30.,6.,30.))); tr=.5; wrap=.3; }
 else if(m==14){ al=mix(vec3(.16,.26,.06),vec3(.34,.42,.12),vn(q*170.)); bump=2.8; bp=q*160.; gl=.1; ro=.35; }
 else if(m==15){ al=vec3(.80,.68,.47)*(.8+.3*fbm(q*9.)); float ln=step(.55,fract(q.z*22.))*step(abs(q.x),.17)*step(.35,vn(vec3(q.x*90.,floor(q.z*22.),2.))); al=mix(al,vec3(.16,.10,.06),ln*.7); }
 else if(m==16){ em=pal[1]*3.; al=vec3(0); }
 else if(m==17){ al=mix(vec3(.42,.10,.03),vec3(.62,.28,.05),vn(q*vec3(60.,20.,60.))); if(q.z<-.08) al=vec3(.03,.07,.06); if(q.y<-.03) al*=.55; bump=2.; bp=q*vec3(70.,30.,70.); gl=.2; ro=.35; }
 else if(m==18){ al=vec3(.62,.03,.02); }
 else if(m==19){ al=pal[1]; gl=.12; ro=.35; }
 else if(m==27){ al=vec3(.40,.37,.35)*(.7+.6*vn(q*200.)); }
 else if(m==28){ al=mix(vec3(.40,.31,.12),vec3(.62,.50,.24),q.y*3.); tr=.4; wrap=.4; }
 else if(m==20){ al=mix(vec3(.17,.14,.12),vec3(.36,.29,.24),fbm(wp*1.3)); al=mix(al,vec3(.42,.36,.2),smoothstep(.5,.75,vn(wp*2.2))*.35); bump=3.; bp=wp*4.; }
 else if(m==25){ float h=q.y; al=mix(vec3(.40,.31,.17),vec3(.10,.16,.045),smoothstep(.02,.22,h)); al=mix(al,vec3(.24,.16,.07),smoothstep(.35,1.1,h)); al*=.8+.4*fbm(vec3(wp.xz*3.,1.)); bump=1.; bp=wp*8.; }
 else if(m==26){ al=vec3(.42,.27,.15)*(.75+.4*fbm(vec3(q.x*5.,q.y*2.,q.z*5.))); al*=1.-.25*step(.93,fract(q.y*2.2)); bump=1.; bp=q*8.; }
 if(bump>0.&&m==6){ vec3 g=.62*vg(bp)+.874*vg(bp*2.3+3.1); N=normalize(N-g*.16*bump); } else if(bump>0.){ float e=.12; float b0=fb2(bp); vec3 g=vec3(fb2(bp+vec3(e,0,0)),fb2(bp+vec3(0,e,0)),fb2(bp+vec3(0,0,e)))-b0; N=normalize(N-g/e*.16*bump*1.0); }
 vec3 gN=normalize(wn); if(!gl_FrontFacing&&uKind!=1) gN=-gN; float gl0=dot(gN,uSun); float vis=.35; if(gl0>-.02) vis=mix(.35,softSh(wp,gN,gl0),uKind==1?smoothstep(-.02,.20,gl0):smoothstep(.06,.55,gl0)); vis*=sh;
 if(uKind==1) for(int i=0;i<uNF;i++){ vec2 d=(wp.xz-uFt[i].xy)/uFt[i].z; a*=1.-.62*exp(-dot(d,d)*2.2)*uFt[i].w; }
 bool face=uKind==2&&m==0||m==5&&skin; if(face) wrap=.95; float nl=dot(N,uSun); if(face) vis=mix(vis,1.,.55); float df=clamp((nl+wrap)/(1.+wrap),0.,1.); vec3 amb=mix(uGnd,uSky,N.y*.5+.5)*a; vec3 L=uSunC*df*vis+amb; if(skin) L+=uSunC*(face?.45:1.)*vec3(.32,.09,.04)*smoothstep(-.35,.15,nl)*(1.-smoothstep(.1,.5,nl))*vis;
 if(tr>0.) L+=uSunC*tr*clamp(-nl,0.,1.)*vis; vec3 H=normalize(uSun+V); float nv=max(dot(N,V),.001); float pw=2./(ro*ro*ro*ro+.001); float spc=pow(max(dot(N,H),0.),pw)*(pw+2.)*.10; vec3 S=uSunC*spc*vis*step(0.,nl); float fr=pow(1.-nv,4.);
 for(int i=0;i<4;i++) if(uPt[i].w>0.){ vec3 l=uPt[i].xyz-wp; float d=length(l); l/=d; float at=uPt[i].w/(1.+d*d*.55); L+=uPc[i]*at*clamp((dot(N,l)+wrap)/(1.+wrap),0.,1.)*mix(a,1.,.5); S+=uPc[i]*at*pow(max(dot(N,normalize(l+V)),0.),pw)*(pw+2.)*.05; }
 vec3 c=al*L+gl*S*4.*(1.+fr*3.)+em; if(uKind!=1) c+=(uSky*.6+uSunC*.35*clamp(dot(-V,uSun)*.5+.6,0.,1.))*fr*a*(skin?.34:.38); 
 if(uScan.w>0.){ float b=smoothstep(.0,1.,1.-abs(wp.y-uScan.y)/uScan.x); c+=vec3(1.,.8,.4)*b*uScan.w*.30*(uKind==1?1.:0.); }
 if(uEmis>0.) c=mix(c,vec3(1.,.72,.32)*(.6+1.6*fr),uEmis);
 c=min(c,vec3(m==16?4.:1.7)); O=vec4(fogf(c,wp),uAlpha); })";
static const char *SKYVS = R"(#version 450
out vec2 uv; void main(){ uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(uv*2.-1.,.99999,1.); })";
static const char *SKYFS = R"(in vec2 uv; out vec4 O; uniform mat4 IVP; void main(){ vec4 q=IVP*vec4(uv*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-uEye); vec3 c=sky(d); c=mix(c,uFog+uSunC*pow(max(dot(d,uSun),0.),5.)*.22,smoothstep(.10,-.02,d.y)*min(1.,uFogD*70.)); O=vec4(c,1.); })";
static const char *SEAFS = R"(in vec3 wp,wn,rs; in float mt,ao,sh; out vec4 O; uniform vec3 pal[8]; uniform float uAlpha; void main(){ vec3 v=wp-uEye; float L=length(v); vec3 V=-v/L; float k=uAlpha; vec2 p=wp.xz*k; float e=.08; float f=1./(1.+L*k*.012);
 #define W(q) (fb2(vec3((q)*vec2(.55,1.1)+uTime*vec2(.12,.35),uTime*.25))+.35*vn(vec3((q)*3.1-uTime*.5,uTime*.6)))
 float a=W(p); vec3 N=normalize(vec3((a-W(p+vec2(e,0)))/e*.42*f,1.,(a-W(p+vec2(0,e)))/e*.42*f)); vec3 R=reflect(-V,N); R.y=abs(R.y); float fr=.03+.97*pow(1.-max(dot(N,V),0.),4.); vec3 c=mix(pal[1],pal[2],smoothstep(.3,.8,a))*(uSky*.9+uSunC*.35); c=mix(c,sky(R),fr*.85); 
 c+=uSunC*pow(max(dot(R,uSun),0.),220.)*3.*(.4+a); O=vec4(fogf(c,wp),1.); })";
// billboards: soft particles, mist, rays, rain
static const char *PVS = R"(#version 450
layout(location=0) in vec4 c; layout(location=1) in vec4 col; layout(location=2) in vec4 ex; uniform mat4 VP; uniform vec3 uR,uU; out vec2 q; out vec4 cl; flat out vec4 e;
void main(){ q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.; cl=col; e=ex; vec3 w=c.xyz+uR*q.x*c.w+uU*q.y*c.w*ex.x; if(ex.y==2.) { w=c.xyz+uR*q.x*c.w+vec3(ex.z,-1.,ex.w)*q.y*c.w*ex.x; } gl_Position=VP*vec4(w,1.); })";
static const char *PFS = R"(in vec2 q; in vec4 cl; flat in vec4 e; out vec4 O; uniform float uTime; void main(){ float a; if(e.y==1.){ a=smoothstep(1.,.15,length(q)); a*=a*smoothstep(.22,.75,fbm(vec3(q*vec2(2.2,1.3)+e.z,uTime*.10+e.w))); } else if(e.y==2.) a=1.-abs(q.x); else if(e.y==3.){ a=pow(max(0.,1.-abs(q.x)),1.6)*smoothstep(1.,.2,abs(q.y))*(.55+.45*vn(vec3(q.x*7.,q.y*1.5-uTime*.4,uTime*.3+e.z))); } else { a=smoothstep(1.,0.,length(q)); a*=a; } O=vec4(cl.rgb,cl.a*a); })";
static const char *POSTFS = R"(in vec2 uv; out vec4 O; uniform sampler2D A,D,Bl; uniform int uPass; uniform vec2 uPx; uniform vec4 uSunS; uniform vec4 uDof; uniform vec3 uGrade,uLift; uniform float uExp,uTime,uVig,uDark,uSat,uNear;
float lz(float d){ float n=.1,f=600.; return n*f/(f-d*(f-n)); }
vec3 tm(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ if(uPass==0){ vec3 c=vec3(0); for(int i=0;i<4;i++) c+=min(texture(A,uv+(vec2(i&1,i>>1)-.5)*uPx).rgb,vec3(6.)); O=vec4(c*.25,lz(texture(D,uv).r)); return; }
 if(uPass==1){ vec4 s=vec4(0); float w=0.; for(int i=-5;i<=5;i++){ float g=exp(-float(i*i)*.09); s+=texture(A,uv+uPx*float(i))*g; w+=g; } O=s/w; return; }
 if(uPass==2){ vec3 s=vec3(0); if(uSunS.z>0.){ vec2 d=(uSunS.xy-uv)/36.; vec2 p=uv+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5); float w=1.; for(int i=0;i<36;i++){ vec4 t=texture(A,p); s+=max(t.rgb-.35,0.)*step(140.,t.a)*w; w*=.965; p+=d; } s/=22.; } O=vec4(s*uSunS.z,1.); return; }
 vec2 u=uv; float z=lz(texture(D,u).r); vec4 b=texture(Bl,u); vec3 c=texture(A,u).rgb; float coc=0.; for(int i=0;i<5;i++){ vec2 o=i==0?vec2(0):vec2(i<3?(i==1?1:-1):0,i>2?(i==3?1:-1):0)*uPx*.9; float zz=lz(texture(D,u+o).r); coc+=clamp(max((zz-uDof.x)/uDof.y,(uDof.z-zz)/max(uDof.z,.01)*1.6),0.,1.); } coc*=uDof.w*.2; c=mix(c,b.rgb,coc); O=vec4(c,1.); })";
static const char *FINFS = R"(in vec2 uv; out vec4 O; uniform sampler2D A,B2,G; uniform vec3 uGrade,uLift; uniform float uExp,uTime,uVig,uDark,uSat,uBloom;
vec3 tm(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 u=vec2(uv.x,1.-uv.y); vec3 c=texture(A,u).rgb; vec3 b=texture(B2,u).rgb; c+=max(b-.95,0.)*uBloom+texture(G,u).rgb; c*=uExp*uGrade; c=tm(c); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=c+uLift*(1.-c)*.5; c=mix(c,c*c*(3.-2.*c),.22);
 vec2 q=uv-vec2(.5,.42); c*=1.-uVig*smoothstep(.18,.85,dot(q,q)*1.55); c*=1.-uDark*smoothstep(.605,.70,uv.y); float g=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*91.,vec2(12.9898,78.233)))*43758.5453)-.5; c+=g*.022; O=vec4(c,1.); })";
static const char *MIXFS = R"(in vec2 uv; out vec4 O; uniform sampler2D A,B2; uniform float u; uniform int k; void main(){ if(k==0){ O=mix(texture(A,uv),texture(B2,uv),u); return; } vec2 c=vec2(.5,.42); if(k==1){ vec3 a=texture(A,c+(uv-c)/(1.+.9*u*u)).rgb,b=texture(B2,c+(uv-c)/(1.22-.22*u)).rgb; O=vec4(mix(a,b,smoothstep(.15,.85,u)),1.); return; } 
 vec3 s=vec3(0); float bl=.07*sin(3.14159*u); for(int i=0;i<10;i++){ float x=uv.x+u+(float(i)/9.-.5)*bl; s+=x<1.?texture(A,vec2(x,uv.y)).rgb:texture(B2,vec2(x-1.,uv.y)).rgb; } O=vec4(s/10.,1.); })";
