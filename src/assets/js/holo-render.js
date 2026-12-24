/* ============================================================
   HOLO renderer. One WebGL2 context draws every hologram, then
   copies the picture into each small canvas on the page.
   ============================================================ */
const HOLO=(function(){
"use strict";
const VS=k=>`#version 300 es
#define KK ${k}
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 a;
uniform float T,yaw,pitch,px,zoom,asp,glow,sway,F,beat,head;uniform vec3 A,B,C,D,HC,YC,LC,off,M,R;uniform vec2 yr,sh;uniform float fade,HK,S;
out vec4 c;
float h(float x){return fract(sin(x*91.7)*43758.5);}
vec2 rot(vec2 v,float q){float c=cos(q),s=sin(q);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
/* piston between A (fixed) and B (moving): the cylinder turns, the rod turns and slides */
vec2 piston(vec2 v,vec2 A,vec2 B0,vec2 B1,bool rod){vec2 d0=B0-A,d1=B1-A;float q=atan(d1.y,d1.x)-atan(d0.y,d0.x);return A+rot(v-A,q)+(rod?normalize(d1)*(length(d1)-length(d0)):vec2(0.));}
const vec4 FJ[4]=vec4[4](vec4(-.195,.55,.79,.96),vec4(-.065,.61,.88,1.07),vec4(.065,.60,.85,1.03),vec4(.190,.52,.72,.86));
/* the forearm: leans back a little, swings down, goes a touch too far and settles, then nods */
float swing(float t){float q=clamp((t-4.05)/.95,0.,1.),u=max(t-4.93,0.);q=q*q*(3.-2.*q);return -.16*smoothstep(3.5,4.,t)*(1.-smoothstep(4.,4.45,t))+1.30*q+.085*exp(-u*4.2)*sin(u*10.5)-.07*sin(3.1416*clamp((t-5.75)/.55,0.,1.));}
void main(){
  vec3 P=p,N=n;float tone=a.x,s=a.y,part=floor(a.z*.1),size=a.z-part*10.,vis=1.,hot=0.;int pt=int(part+.5);const int k=KK;
  float turn=0.;
#if KK==1||KK==9
  if((k==1||k==9)&&pt>0){                                                                       /* the arm */
    float t=k==9?mod(S,11.2):mod(S,9.),keep=k==9?1.:0.;
    if(pt<13){int f=(pt-1)/3,g=(pt-1)-f*3;float st=1.5+float(3-f)*.30,q=smoothstep(st,st+.55,t)*(1.-smoothstep(6.8,7.6,t)*(1.-keep));vec4 j=FJ[f];
      if(g>1){P.yz=rot(P.yz-vec2(j.w,0.),q*1.10)+vec2(j.w,0.);N.yz=rot(N.yz,q*1.10);}if(g>0){P.yz=rot(P.yz-vec2(j.z,0.),q*1.72)+vec2(j.z,0.);N.yz=rot(N.yz,q*1.72);}
      P.yz=rot(P.yz-vec2(j.y,0.),q*1.42)+vec2(j.y,0.);N.yz=rot(N.yz,q*1.42);}
    else if(pt<15){float q=smoothstep(3.0,3.7,t)*(1.-(k==9?smoothstep(5.15,5.40,t):smoothstep(6.5,7.2,t)));if(pt==14){P.xy=rot(P.xy-vec2(.322,.345),q*.75)+vec2(.322,.345);N.xy=rot(N.xy,q*.75);}
      P.xz=rot(P.xz-vec2(.185,.03),q*1.75)+vec2(.185,.03);N.xz=rot(N.xz,q*1.75);P.z+=q*.06;
      if(k==9){float u=clamp((t-5.20)/.42,0.,1.)-1.;u=-1.10*(1.+2.7*u*u*u+1.7*u*u);P.xy=rot(P.xy-vec2(.185,.085),u)+vec2(.185,.085);N.xy=rot(N.xy,u);}}
    if(pt<13||(pt<15&&k==1))vis=1.-.45*smoothstep(1.8,3.2,t)*(1.-smoothstep(6.6,7.6,t)*(1.-keep));
    float tw=.30*sin(S*.7)*(1.-keep*smoothstep(3.4,4.4,t));if(pt<17){P.xz=rot(P.xz,tw);N.xz=rot(N.xz,tw);}}
#endif

#if KK==9
  if(k==9){                                                                             /* thumbs up: the forearm swings down from the elbow, the wrist follows, the dust stays where it was let go */
    float t=mod(S,11.2);bool free=tone>2.5&&tone<3.5;if(free){float rt=(.05+.09*s)*2.6;t=max(t-fract(T*rt+s*7.)/rt,0.);}
    vec2 E=vec2(0.,-1.42),W=vec2(0.,-.205);float q=swing(t),mid=sin(3.1416*clamp((t-4.05)/.95,0.,1.));
    if(pt>0&&pt<17){float b=.27*smoothstep(4.6,5.35,t)+(swing(t-.12)-q)*.85;P.xy=rot(P.xy-W,b)+W;N.xy=rot(N.xy,b);}
    if(pt<17&&!(tone>5.5&&tone<6.5)){float tw=-.40*mid,up=.46*mid+.10*smoothstep(4.1,5.,t);P.xz=rot(P.xz,tw);N.xz=rot(N.xz,tw);P.yz=rot(P.yz-vec2(E.y,0.),up)+vec2(E.y,0.);N.yz=rot(N.yz,up);P.xy=rot(P.xy-E,q)+E;N.xy=rot(N.xy,q);}
    if(pt==17)vis=smoothstep(-1.92,-1.60,p.y);                                          /* fades out above the caption */
    P.xy+=vec2(1.28,.86)*smoothstep(4.15,5.75,mod(S,11.2));}
#endif

#if KK==2
  if(k==2){                                                                             /* the drop */
    float u=fract(S/3.6+.02),w=u-.44;
    if(pt==1){float tY=off.y+(1.-sh.y)*5.6/(cos(pitch)*zoom+(1.-sh.y)*sin(pitch))+.02,g=smoothstep(0.,.29,u),f=clamp((u-.315)/.130,0.,1.),R=.29*(.40+.60*g),cH=tY+R*1.05-R*3.05*g*g,cc=mix(cH,-.90,f*f),ph=p.y*3.14159,up=max(cos(ph),0.);
      float neck=max(tY-(cH+R),0.),tail=mix(neck,R*.95,smoothstep(0.,.35,f)),r=R*sin(ph)*pow(sin(ph*.5),mix(.25,1.15,g))+.030*pow(up,6.)*(1.-smoothstep(0.,.30,f))*g;
      P=vec3(p.x*r,cc+R*cos(ph)+tail*pow(up,4.),p.z*r);vis=step(-.92,P.y)*step(u,.450);}
    if(pt==2){float v=clamp(w/.36,0.,1.),q=atan(p.z,p.x),sp=.42+.58*pow(abs(sin(q*5.)),1.6);float hh=sin(3.1416*pow(v,.62))*.66*sp;float r=.20+.62*sqrt(v)+.16*p.y*v;P=vec3(p.x*r,-.90+p.y*hh,p.z*r);vis=step(.001,v)*(1.-v*v)*1.15;}
    if(pt==3){float d=w-s*.26;if(d<0.)d+=1.;float r=.10+d*2.25;P=vec3(p.x*r,-.90+.045*sin(d*26.)*exp(-d*3.),p.z*r);vis=exp(-d*3.3)*1.3*step(d,.80);}
    if(pt==4){float v=clamp(w/.40,0.,1.);P=vec3(p.x*v*.95,-.90+p.y*v-2.35*v*v,p.z*v*.95)+n*.035*(.6+h(s*5.));vis=step(.001,v)*step(-.92,P.y)*step(v,.999);}
    if(pt==5){float v=clamp((w-.13)/.30,0.,1.),hh=sin(3.1416*v)*.72;P=vec3(p.x*(1.+.9*(1.-p.y)),-.90+p.y*hh,p.z*(1.+.9*(1.-p.y)));vis=step(.001,v)*step(v,.999);}}
#endif

#if KK==4
  if(k==4&&pt>0){                                                                       /* the eyes */
    float t=mod(S,8.),o=smoothstep(2.0,2.5,t)*(1.-smoothstep(5.9,6.3,t));o*=1.-smoothstep(4.0,4.08,t)*(1.-smoothstep(4.12,4.24,t));
    float u=(abs(p.x)-.218)/.105,shut=.030+.030*u*u,top=.052+.040*(1.-u*u);
    if(pt<3){P.y+=(top-shut)*o;P.z+=.012*o;if(pt==2)P.y+=o*(shut-p.y)*1.7;}
    else{vis=o;if(tone>11.9)P.x-=clamp(sin(yaw),-.5,.5)*.055;}}
#endif

#if KK==5
  if(k==5){                                                                             /* the building */
    float t=mod(S,9.),lv=clamp((t-.4)/5.,0.,1.)*6.2,off2=smoothstep(8.1,8.9,t),fy=(p.y+.8)/1.5*6.;
    if(pt==1){float q=fract((p.y-.7)/1.1+S*(.34+.16*s)),b=clamp((t-5.4)/1.3,0.,1.),w=1.+q*2.6;P=vec3(p.x*w+sin(q*9.-S*3.)*.02*q,.70+q*2.0,p.z*w);vis=step(q,b)*(1.-q*q)*1.35*(1.-off2);}
    else if(p.y<.705&&tone<2.6){float fl=floor(min(fy,5.99)),on=smoothstep(fl,fl+.18,lv)*(1.-off2);vis=.30+.95*on;hot=on*exp(-max(lv-fl-.18,0.)*2.6)*1.5;if(tone<.5)vis*=.55+.75*step(.35,h(floor(p.x*9.)+floor(p.z*9.)*7.+floor(fy*3.)*13.));}
    }
#endif

#if KK==7
  if(k==7){                                                                             /* the ghost */
    float t=mod(S,9.),g=smoothstep(1.2,3.6,t)*(1.-smoothstep(6.2,8.,t));
    if(pt==1){float leg=step(abs(p.x),.34)*step(p.y,.0),q=clamp((-.05-p.y)/1.25,0.,1.)*leg,m=g*smoothstep(0.,.22,q),wag=sin(T*1.5+p.y*3.2)*.20*q;P.x=mix(P.x,(P.x-sign(p.x)*.145*smoothstep(0.,.25,q))*(1.-q)*1.25+wag,m);P.z*=1.-q*m*.8;P+=g*vec3(.50,.20+.05*sin(T*1.1),.42);P.x+=sin(T*1.7+p.y*4.)*.03*g;vis=(.10+1.05*g)*(1.-q*q*m*.55);}
    else if(tone<2.6)vis=1.05-.45*g;}
#endif

#if KK==10
  if(k==10){                                                                            /* heart: it turns, its light beats, the lines go their own way */
    if(pt==1){float q=-S*.55;P.xz=rot(P.xz,q);N.xz=rot(N.xz,q);float l=.34*sin(S*.43);P.xy=rot(P.xy,l);P.yz=rot(P.yz,.22*cos(S*.31));P*=1.16+.05*sin(S*.9+p.y*3.);}
    else if(tone<2.6){float d=length(p),b=pow(max(sin(S*4.2-d*2.3),0.),7.)+.6*pow(max(sin(S*4.2-d*2.3-.95),0.),9.);P+=N*b*(.02+.10*h(s*17.));hot=b*1.1*h(s*5.+1.);size*=1.+b*1.5*h(s*9.);vis=.72+.55*b;float q=S*.62;P.xz=rot(P.xz,q);N.xz=rot(N.xz,q);}}
#endif

#if KK==11
  if(k==11&&pt>0){                                                                      /* the shells */
    float t=mod(S,10.5),op=smoothstep(2.0,2.7,t)*(1.-smoothstep(8.0,8.35,t)),b=exp(-max(t-8.35,0.)*7.)*step(8.35,t)*sin((t-8.35)*34.);vec2 hg=vec2(-.78,.05);
    if(pt<3){float q=pt==1?op*1.02+b*.05:-op*.30;P.yz=rot(P.yz-hg,q)+hg;N.yz=rot(N.yz,q);float k0=.10*sin(t*9.)*smoothstep(1.2,1.4,t)*(1.-smoothstep(1.8,2.0,t));P.xy=rot(P.xy-vec2(0.,-.78),k0)+vec2(0.,-.78);}
    else if(pt<5){float c=pt==3?-.80:.80,st=pt==3?.2:.7,e=clamp((t-st)/.5,0.,1.),q=.22*sin(e*12.566)*(1.-e)+.05*sin(S*1.3+c*3.)*op;P.xy=rot(P.xy-vec2(c,-.78),q)+vec2(c,-.78+.10*abs(b)+.05*sin(e*3.1416));N.xy=rot(N.xy,q);}
    else{float g=smoothstep(2.4,4.1,t)*(1.-smoothstep(7.1,8.05,t)),q=clamp(.26-p.y,0.,1.);float lk=.55*sin(clamp((t-4.2)/2.6,0.,1.)*6.283);P*=.30+.85*g;P.xz=rot(P.xz,lk);N.xz=rot(N.xz,lk);P.x+=sin(T*2.1+p.y*5.)*.17*q*q*2.2*g+.10*sin(T*.8)*g;P.y+=mix(-.52,.42+.05*sin(T*1.4),g);P.z+=.05+.10*g;vis=g*1.35;}}
#endif

#if KK==8
  if(k==8){                                                                             /* the knee */
    float b=.10+1.05*(.5-.5*cos(S*.80));vec2 pv=vec2(0.,.05);
    if(pt==1){P.yz=rot(P.yz-pv,b)+pv;N.yz=rot(N.yz,b);}if(pt==2){P.yz=rot(P.yz-pv,-b*2.)+pv;}if(pt==5){P.yz=rot(P.yz-pv,b*.5)+pv;N.yz=rot(N.yz,b*.5);}
    if(pt==3||pt==4){vec2 A2=vec2(.70,-.27),B0=vec2(-.56,-.238);P.yz=piston(P.yz,A2,B0,rot(B0-pv,b)+pv,pt==4);}
    if(pt>5){vec2 A2=vec2(.60,.235),B0=vec2(-.36,.275);P.yz=piston(P.yz,A2,B0,rot(B0-pv,b)+pv,pt==7);}}
#endif

#if KK==12
  if(k==12){                                                                            /* the K-Series: bends a bit, gets stuck, shakes, gives in with a jerk */
    float t=mod(S,5.2),b=.62*smoothstep(.5,1.15,t)-.10*smoothstep(1.15,1.22,t)+.48*smoothstep(2.35,2.47,t)+.07*exp(-max(t-2.47,0.)*5.)*sin(max(t-2.47,0.)*34.)*step(2.47,t);b*=1.-smoothstep(3.7,4.7,t);
    float jam=smoothstep(1.2,1.4,t)*(1.-step(2.4,t))+.5*smoothstep(3.7,3.9,t)*(1.-smoothstep(4.4,4.7,t));b+=jam*.030*sin(T*61.);
    float w=smoothstep(.13,-.13,p.y);vec2 pv=vec2(0.,.05);P.yz=rot(P.yz-pv,b*w)+pv;N.yz=rot(N.yz,b*w);P.x+=jam*.007*sin(T*83.);}
#endif

  if(tone>2.5&&tone<3.5){float k=fract(T*(.05+.09*s)*(KK==9?2.6:1.)+s*7.);P+=(n*vec3(.55,.75,.5)+vec3(-.25,.35,-.1))*k*k;P.x+=sin(T*.6+s*40.)*.05*k;s=k;}
  if(tone>3.5&&tone<4.5)P.x+=sin(T*.9+P.y*2.2+p.x*3.)*.10*s*sway;
  if((tone>11.&&tone<11.9)||(tone>14.5&&tone<15.5)){P.x+=sin(T*.8+p.y*1.9+p.x*2.)*.055*s*s;P.z+=cos(T*.7+p.x*3.)*.04*s*s;}   /* hair and light fibres drift */
  if(tone>15.9&&tone<17.5){float f=fract(tone)*40.;P+=vec3(sin(T*.62+f+s*2.6),cos(T*.51+f*1.7+s*2.2)*.7,sin(T*.44+f*2.3)*.8)*.085*s*s;}   /* cables think */
  if(tone>13.5&&tone<14.5){float a=sin(T*.75)*.92+p.x*.085;P=vec3(sin(a)*.612,p.y,cos(a)*.624+.165);N=vec3(sin(a),0.,cos(a));}   /* the light inside the visor */
  P.y+=sin(T*1.1)*.008;
  P*=1.+beat*(.035*pow(max(sin(T*4.2),0.),6.)+.022*pow(max(sin(T*4.2-.9),0.),6.));
  /* materialise: every point flies in from dust, bottom first */
  float k0=clamp(F*2.1-clamp((p.y-yr.x)/(yr.y-yr.x),0.,1.)*.75-h(s+p.x)*.35,0.,1.);k0=1.-pow(1.-k0,3.);
  vec3 hd=vec3(h(p.x*3.1+s),h(p.y*2.7+s),h(p.z*4.3+s))-.5;
  P+=(1.-k0)*(hd*vec3(1.9,1.2,1.9)+vec3(0.,-.5,0.));
  float g=floor(P.y*9.+floor(T*7.)*3.7);float dim=1.;if(h(floor(T*.22))>.80&&fract(T*.22)<.10&&h(g)>.80){P.x+=(h(g+3.)-.5)*.16;dim=.45;}
  float cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch);
  P-=off;
  P=vec3(P.x*cy+P.z*sy,P.y,-P.x*sy+P.z*cy);N=vec3(N.x*cy+N.z*sy,N.y,-N.x*sy+N.z*cy);
  P=vec3(P.x,P.y*cx-P.z*sx,P.y*sx+P.z*cx);N=vec3(N.x,N.y*cx-N.z*sx,N.y*sx+N.z*cx);
  float w=5.6-P.z;vec2 sp=vec2(P.x*zoom/asp,P.y*zoom)/w+sh;
  vec2 dm=(sp-M.xy)*vec2(asp,1.);float near=exp(-dot(dm,dm)*16.)*M.z;
  vec2 push=normalize(dm+1e-4)*near*(.07+.17*h(s*3.+p.y));
  vec2 dr=(sp-R.xy)*vec2(asp,1.);float wave=exp(-pow((length(dr)-R.z*1.7)*7.,2.))*exp(-R.z*1.9);
  push+=normalize(dr+1e-4)*wave*.13;
  sp+=push/vec2(asp,1.);gl_Position=vec4(sp*w,0.,w);
  vec3 V=normalize(vec3(0,0,5.6)-P);float nv=dot(N,V),rim=pow(1.-clamp(abs(nv),0.,1.),3.);
  float key=max(dot(N,normalize(vec3(-.62,.50,.60))),0.),fill=max(dot(N,normalize(vec3(.9,-.1,.35))),0.);
  float front=smoothstep(-.12,.10,nv);
  float z19=1.;float al=.02+front*(.045+.80*pow(key,2.2)+.22*fill*fill)+rim*(.16+.50*front);
  float gy=clamp((p.y-yr.x)/(yr.y-yr.x),0.,1.);
  vec3 col=mix(B,A,smoothstep(0.,.85,gy+N.x*.18));
  if(tone>6.5&&tone<7.5){col=mix(D,vec3(1),rim*.35);}
  col=mix(col,vec3(1),rim*.45+key*key*.18);
  if(tone>.5&&tone<1.5){al*=.62;col=mix(col,HC,.6+.25*HK);}
  if(tone>4.5&&tone<5.5){al=.04+front*(.26+.70*pow(key,1.4)+.30*fill)+rim*.35;col=mix(col,HC,.35+.55*HK);}
  if(tone>14.5&&tone<15.5){al=(.05+front*(.22+.80*pow(key,1.3)+.34*fill)+rim*.22)*(1.-s*s*.55);col=mix(HC,mix(A,HC,.35),s*s);col=mix(col,vec3(1),key*key*.30);}
  if(tone>13.5&&tone<14.5){float yy=(p.y-.085)/.017;al=1.0*exp(-p.x*p.x*3.4-yy*yy)*(.1+.9*front);col=mix(C,vec3(1),.45);}
  if(tone>12.5&&tone<13.5){al=.03+front*(.13+1.0*pow(key,1.4)+.36*fill)+rim*.5;col=mix(C,vec3(1),key*key*.35+rim*.3);}
  if(tone>11.9&&tone<12.5){al=.42*(.12+.88*front);col=mix(YC,vec3(1),.06);}
  if(tone>11.&&tone<11.9){float pu=pow(max(0.,sin(s*9.-T*2.1+p.x*7.)),14.);al=(.72+1.1*pu)*(1.-s*.35);col=mix(HC,vec3(1),.25+.6*pu);}
  if(tone>9.9&&tone<11.){float l=fract(tone);al=(.012+1.22*pow(l,1.65))*smoothstep(-.35,.15,nv);col=mix(B,A,smoothstep(.05,.75,l));col=mix(col,vec3(1),l*l*l*.42);}
  if(tone>1.5&&tone<2.5){al=(.16+.95*front)*(.86+.14*sin(T*3.+p.x*5.));col=mix(C,vec3(1),.18);}
  if(tone>7.5&&tone<8.5){al=front*(.16+.75*key+.25*fill)+rim*.12;col=mix(LC,vec3(1),.12+key*.3);}
  if((tone>8.5&&tone<9.5)||(tone>15.9&&tone<16.99)){al=.02+front*(.10+.85*pow(key,1.5)+.34*fill)+rim*.45;col=mix(vec3(.66,.76,.96),A,.24);col=mix(col,vec3(1),key*.18);} /* steel */
  if(tone>19.5){al=(.16+.55*rim+.30*front);col=mix(A,vec3(1),.55);}   /* the ghost itself */
  else if(k==3&&tone>18.5){float ep=mod(S+1.6,5.4),e=smoothstep(1.7,1.8,ep)*(1.-smoothstep(3.1,3.5,ep)),fl=step(.52,h(s*7.+floor(T*15.)));al=(.02+1.25*e*fl)*(.3+.7*front);col=mix(A,vec3(1),.75);z19=1.+e*fl*.15;}   /* lightning */
  else if(tone>18.5){float pu=pow(max(0.,sin(s*6.283-T*1.7)),26.);al=(.05+2.3*pu)*(.15+.85*front);col=mix(C,vec3(1),.25+.6*pu);z19=1.+pu*1.3;}   /* neurons fire */
  else if(tone>17.5){al=1.05*front;col=vec3(1.,.98,.94);}   /* teeth */
  else if(tone>16.99){al=1.05*(.2+.8*front);col=mix(C,vec3(1),.25);}
  if(tone>2.5&&tone<3.5){al=.42*(1.-s)*smoothstep(0.,.12,s);col=mix(A,B,h(p.x*9.));}
  if(tone>3.5&&tone<4.5){al=.46*(1.-s*s*.92);col=mix(A,B,s);}
  al*=1.-.75*smoothstep(.25,.85,-N.y)*step(tone,1.5);
  if(tone>5.5&&tone<6.5){al=.55;col=mix(B,A,.35);}
  if(k==3&&tone<18.5){float ep=mod(S+1.6,5.4);al*=1.+.55*smoothstep(1.7,1.8,ep)*(1.-smoothstep(3.1,3.5,ep))*step(.45,h(floor(T*18.)));}
  al*=vis*(1.+hot);col=mix(col,vec3(1),clamp(hot*.35,0.,.6));
  al*=.90+.10*sin(p.y*120.-T*6.);
  if(head>.5&&P.z<-.12&&!(tone>9.9&&tone<11.)&&length((P.xy+off.xy*vec2(1.,1.)-vec2(.30*sy,.10))/(head>1.5?vec2(.66,1.12):vec2(.56,.86)))<1.)al*=head>1.5?0.:.03;
  if(fade>0.&&(tone<5.5||tone>6.5))al*=smoothstep(yr.x,yr.x+fade,p.y);
  al*=dim*(.10+.90*k0)*smoothstep(0.,.06,F);
  col=mix(col,vec3(1),clamp(near*.3+wave*.55,0.,1.));al*=1.+near*.5+wave*1.6;
  float z=px*size*z19*(6./w)*(1.+rim*.5);
  if(glow>.5){z*=11.;al*=.020;}
  gl_PointSize=max(z,1.);al*=min(z,1.);
  c=vec4(col*al,al);}`;
const FS=`#version 300 es
precision mediump float;in vec4 c;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;if(r>1.)discard;o=c*(1.-r)*(1.-r)*1.9;}`;
const KINDS=[2,5,1,11,7,3,4,8,9,10,12],NAMES=["T","yaw","pitch","px","zoom","asp","glow","sway","F","beat","fade","head","A","B","C","D","HC","YC","LC","M","R","off","yr","sh","HK","S"],progs={};let par,fsh;
function build(k){const pr=gl.createProgram(),v=gl.createShader(gl.VERTEX_SHADER);gl.shaderSource(v,VS(k));gl.compileShader(v);gl.attachShader(pr,v);gl.attachShader(pr,fsh);gl.linkProgram(pr);progs[k]={pr,v,U:null,t0:performance.now(),ms:0,bad:false}}
/* is this program ready? Asking too early would freeze the page, so ask the card first */
function ready(k){const g=progs[k];if(!g||g.bad)return false;if(g.U)return true;if(par&&!gl.getProgramParameter(g.pr,par.COMPLETION_STATUS_KHR))return false;
  if(!gl.getProgramParameter(g.pr,gl.LINK_STATUS)){console.error("holo program "+k,gl.getShaderInfoLog(g.v),gl.getProgramInfoLog(g.pr));g.bad=true;return false}
  g.ms=Math.round(performance.now()-g.t0);g.U={};for(const u of NAMES)g.U[u]=gl.getUniformLocation(g.pr,u);return true}
let gl,cv,U={},quality=1;const meshes={};
function start(){
  cv=document.createElement("canvas");gl=cv.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:"high-performance"});
  if(!gl)return false;
  par=gl.getExtension("KHR_parallel_shader_compile");fsh=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(fsh,FS);gl.compileShader(fsh);
  /* the plain program first, then one for every way of moving. The graphics card builds them in the background */
  for(const k of[0,...KINDS])build(k);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.enable(gl.SCISSOR_TEST);return true}
function add(name,data){const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
  let lo=1e9,hi=-1e9;for(let i=1;i<data.length;i+=9){lo=Math.min(lo,data[i]);hi=Math.max(hi,data[i])}
  meshes[name]={vao,n:data.length/9,lo,hi}}
const cache={},rgb=h=>cache[h]||(cache[h]=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255));
/* One sheet for all holograms of a frame: draw() paints each on its own spot, flush() hands them out.
   Firefox reads back the WHOLE WebGL canvas for every copy made from it, so it is copied once per frame, to a
   plain 2D canvas, and the small canvases get their picture from there. The sheet is no bigger than it has to be */
const sheet=document.createElement("canvas"),sc=sheet.getContext("2d");let jobs=[],X=0,Y=0,row=0;
function flush(){if(!jobs.length)return;if(sheet.width!==cv.width||sheet.height!==cv.height){sheet.width=cv.width;sheet.height=cv.height}else sc.clearRect(0,0,sheet.width,sheet.height);sc.drawImage(cv,0,0);
  for(const[ctx,x,y,w,h]of jobs){ctx.clearRect(0,0,w,h);ctx.drawImage(sheet,x,y,w,h,0,0,w,h)}jobs=[];X=Y=row=0}
function spot(w,h){if(X+w>cv.width){X=0;Y+=row;row=0}
  if(w>cv.width||Y+h>cv.height){const need=Y+h;flush();if(cv.width<w)cv.width=w;if(cv.height<need&&need<=4096)cv.height=need;else if(cv.height<h)cv.height=h} /* a new size empties the canvas, so hand out first */
  const x=X,y=Y;X+=w;row=Math.max(row,h);return[x,y]}
function draw(name,ctx,t,o){
  const m=meshes[name],w=ctx.canvas.width,h=ctx.canvas.height,kind=o.K||0;if(!m||!w||!h||!ready(kind))return false;U=progs[kind].U;gl.useProgram(progs[kind].pr);
  const[x,top]=spot(w,h),y=cv.height-top-h;gl.viewport(x,y,w,h);gl.scissor(x,y,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindVertexArray(m.vao);
  const f1=(k,v)=>gl.uniform1f(U[k],v),f3=(k,v)=>gl.uniform3fv(U[k],v);
  f1("T",t);f1("yaw",o.yaw||0);f1("pitch",o.pitch||0);f1("zoom",o.zoom||2);f1("asp",w/h);f1("sway",1);f1("F",o.F??1);f1("beat",o.beat||0);f1("fade",o.fade||0);f1("head",o.head||0);f1("HK",o.H?1:0);f1("S",o.S||0);
  f3("A",rgb(o.A));f3("B",rgb(o.B));f3("C",rgb(o.C||o.A));f3("D",rgb(o.D||o.A));f3("HC",rgb(o.H||o.B));f3("YC",rgb(o.Y||o.C||o.A));f3("LC",rgb(o.L||o.C||o.A));f3("off",o.off||[0,0,0]);f3("M",o.M||[9,9,0]);f3("R",o.R||[9,9,9]);gl.uniform2f(U.yr,m.lo,m.hi);gl.uniform2f(U.sh,o.sx||0,o.sy||0);
  /* small pictures need fewer points: about one point per 1.6 pixels is plenty */
  const n=Math.min(m.n,Math.max(4500,w*h*(o.dens||.62)))|0;
  f1("px",(o.px||1)*h/533*Math.sqrt(Math.min(2.2,m.n/n))*Math.min(1.7,Math.max(1,Math.sqrt(w*h*.16/m.n))));
  f1("glow",1);gl.drawArrays(gl.POINTS,0,n/3|0);f1("glow",0);gl.drawArrays(gl.POINTS,0,n);
  jobs.push([ctx,x,top,w,h]);return true}
return{start,add,draw,flush,ready,progs,has:(n,k)=>!!meshes[n]&&(k===undefined||ready(k))}})();

