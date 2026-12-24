/* ============================================================
   CITY: the world outside your eyes. Out-of-focus streets behind
   wet glass, drawn in code. Pass 1 paints a small blurred city,
   pass 2 lets the rain bend it.
   ============================================================ */
(function(){
"use strict";
const cv=document.getElementById("city"),gl=cv.getContext("webgl2",{alpha:false,antialias:false,powerPreference:"high-performance"});
if(!gl)return;
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const V=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const H=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform float T,asp;
float h(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
float sq(float x){return x*x;}
float h2(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
`;
const CITY=H+`uniform vec2 pan; /* how far the reader has turned and tilted the head. Near things move more than far things */
vec3 hue(float r){return r<.34?vec3(1.,.16,.52):r<.60?vec3(.10,.72,1.):r<.78?vec3(1.,.62,.16):r<.90?vec3(.52,.28,1.):vec3(.95,.95,1.);}
float disc(vec2 d,float r){float l=length(d);return smoothstep(r,r*.80,l)*(.55+.45*smoothstep(r*.35,r*.95,l));}
/* a street of towers: dark shapes with lit windows melted into soft discs */
vec4 towers(vec2 q,float w,float base,float tall,float seed,float win){
  float c=floor(q.x/w),f=fract(q.x/w),k=h(c+seed);float top=base+tall*(.25+.75*k*k);
  float edge=smoothstep(.0,.10,f)*smoothstep(1.,.90,f);float m=edge*smoothstep(top+.02,top-.02,q.y);
  vec2 g=vec2(f*w/win,q.y/win);vec2 id=floor(g)+c*17.;float r=h2(id+seed);float lit=step(.80,r)*disc(fract(g)-.5,.44);
  vec3 col=mix(vec3(1.,.70,.38),hue(h(c*3.1+seed)),.55)*lit*(.35+.65*h2(id+9.))*(.86+.14*sin(T*.4+r*60.));
  return vec4(col,m);}
float bar(vec2 q,vec2 c,vec2 s){vec2 d=abs(q-c)-s;return length(max(d,0.))+min(max(d.x,d.y),0.);}
vec3 lanes(vec2 q){q.x+=pan.x*.9;vec3 c=vec3(0.);
  for(int i=0;i<3;i++){float I=float(i),dir=mod(I,2.)<.5?1.:-1.,s=.17+.05*I;float x=q.x*(3.2-I*.6)+dir*T*(.05+.030*I)*3.;float id=floor(x),k=h(id+I*31.);
    vec2 d=vec2((fract(x)-.5)/(3.2-I*.6),q.y-(.155-.038*I)-.010*k);
    c+=step(.42,k)*disc(d,.017+.012*I)*(dir>0.?vec3(1.,.13,.10):vec3(1.,.86,.66))*(.5+.4*I);}
  return c;}
vec3 scene(vec2 q){
  vec3 c=mix(vec3(.050,.014,.060),vec3(.006,.008,.022),smoothstep(.12,.95,q.y));
  c+=vec3(.16,.03,.12)*exp(-sq((q.y-.24)*4.2))+vec3(.02,.07,.10)*exp(-sq((q.y-.42)*3.2))*.6;
  vec4 t=towers(q+vec2(T*.0009+pan.x*.35,0.),.105,.30,.46,3.,.020);c=mix(c,vec3(.026,.016,.045)+t.rgb*.30,t.a*.85);
  t=towers(q+vec2(.31+T*.0018+pan.x*.6,0.),.170,.20,.62,11.,.031);c=mix(c,vec3(.014,.010,.028)+t.rgb*.62,t.a*.94);
  /* neon, one of them tired */
  float tired=.45+.55*smoothstep(.25,.75,.5+.5*sin(T*1.7)*sin(T*.63+1.));
  for(int i=0;i<9;i++){float I=float(i),k=h(I*5.3+2.),x=mod(I*.253+k*.12-T*.0018-pan.x*.6,2.4)-.05;vec2 s=k<.55?vec2(.009,.045+.05*k):vec2(.040+.03*k,.010);
    float d=bar(q,vec2(x,.34+.30*h(I+40.)),s);float gl=exp(-max(d,0.)*34.)*.46+exp(-max(d,0.)*9.)*.20;c+=hue(h(I*9.1))*gl*(i==4?tired:1.)*.85;}
  t=towers(q+vec2(.77+T*.0036+pan.x,0.),.330,.08,.62,29.,.052);c=mix(c,vec3(.006,.005,.014)+t.rgb*.95,t.a*.97*step(.45,h(floor((q.x+.77+T*.0036+pan.x)/.330)+80.)));
  return c;}
void main(){vec2 q=vec2(uv.x*asp,uv.y+pan.y);vec3 c;
  if(q.y>.115)c=scene(q)+lanes(q);
  else{float d=.115-q.y;vec2 r=vec2(q.x+sin(q.y*190.+T*.8)*.006,.115+d*2.6);c=(scene(r)*.62+lanes(vec2(r.x,.115+d*.9))*.7)*(1.-d*4.);c+=vec3(.012,.008,.022);}
  o=vec4(c,1.);}`;
const RAIN=H+`uniform sampler2D C;uniform float lvl;
/* one drop per column: hangs, lets go, leaves beads behind */
vec3 runner(vec2 q,float s,float seed){
  float c=floor(q.x*s),r=h(c+seed),per=9.+r*13.,k=T/per+r*7.,n=floor(k),f=fract(k),r2=h(c+n*3.7+seed);
  if(r2<.35)return vec3(0.);
  float hang=.22+.25*r,fall=f<hang?f*.06:hang*.06+pow(max(0.,f-hang)/(1.-hang),1.7)*1.35;
  float y=1.08-fall+.012*sin(fall*38.+r*9.);
  float x=(fract(q.x*s)-.5)/s,path=(r2-.5)*.42/s+sin(q.y*19.+r*30.)*.05/s;
  float R=(.0082+.0072*r2)*(f<hang?.55+.45*f/hang:1.);
  vec2 d=vec2(x-path,(q.y-y)*.74);float l=length(d);float m=smoothstep(R,R*.62,l);vec3 a=vec3(d/R,1.)*m;
  if(q.y>y&&q.y<y+.42){float by=q.y*58.,id=floor(by);float kk=h2(vec2(id,c+seed+n));float br=R*(.22+.34*kk)*(1.-(q.y-y)/.42);
    vec2 e=vec2(x-path+(kk-.5)*R*.7,(fract(by)-.5)/58.);float mm=smoothstep(br,br*.5,length(e))*step(.35,kk);a+=vec3(e/max(br,1e-4),1.)*mm;}
  return a;}
vec3 mist(vec2 q,float s,float seed){vec2 g=q*s,id=floor(g);float r=h2(id+seed),life=fract(T*(.018+.03*r)+r*13.);vec2 off=(vec2(h2(id+3.1),h2(id+7.7))-.5)*.62;
  vec2 d=fract(g)-.5-off;float R=(.07+.13*r)*smoothstep(0.,.12,life)*smoothstep(1.,.75,life);float m=smoothstep(R,R*.55,length(d))*step(.52,r);return vec3(d/max(R,1e-3),1.)*m;}
void main(){vec2 q=vec2(uv.x*asp,uv.y);
  vec3 d=runner(q,9.,1.)+runner(q+.037,15.,57.)+runner(q+.071,24.,91.)*.9+mist(q,34.,5.)+mist(q+.4,62.,23.)*.8;
  float m=min(d.z,1.);vec2 n=d.xy;
  vec3 c=texture(C,uv).rgb*.12;for(int i=0;i<11;i++){float a=float(i)*2.399,R=.0045*sqrt(float(i)+.6);c+=texture(C,uv+vec2(cos(a)/asp,sin(a))*R).rgb*.08;} /* out of focus */
  if(m>.001){vec2 u=uv-n*vec2(.085/asp,.095);u.y=clamp(u.y,.01,.99);vec3 w=texture(C,u).rgb*1.55+vec3(.004,.006,.010);w+=vec3(.55,.75,1.)*pow(max(0.,dot(normalize(vec3(-n,.7)),normalize(vec3(-.5,.75,.45)))),14.)*.10;c=mix(c,w,m*.92);}
  vec2 v=uv-.5;c*=1.-dot(v,v)*.55;c*=lvl;
  c+=(h2(uv*913.+fract(T))-.5)*.006;
  o=vec4(pow(max(c,0.),vec3(.94)),1.);}`;
function prog(f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(x));return null}gl.attachShader(p,x)}gl.bindAttribLocation(p,0,"p");gl.linkProgram(p);const u={};for(const n of["T","asp","C","lvl","pan"])u[n]=gl.getUniformLocation(p,n);return{p,u}}
const A=prog(CITY),B=prog(RAIN);if(!A||!B)return;
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tex=gl.createTexture(),fb=gl.createFramebuffer();let W=0,HH=0,w1=0,h1=0;
gl.bindTexture(gl.TEXTURE_2D,tex);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
function size(q){const k=Math.min(1,1500/innerWidth)*q;const w=Math.max(2,Math.round(innerWidth*k)),h=Math.max(2,Math.round(innerHeight*k));if(w===W&&h===HH)return;W=cv.width=w;HH=cv.height=h;w1=Math.round(420*Math.max(1,w/h/1.78));h1=Math.round(w1*h/w);
  gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w1,h1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)}
let n=0;
/* the reader's head: turn() for a swipe sideways, nod() for a card up or down (it comes back), look() for the mouse */
let goal=0,x=0,dip=0,y=0,lx=0,ly=0,was=0;
function head(t){const dt=Math.min(.1,t-was);was=t;x+=(goal-x)*(1-Math.exp(-dt*3.8));dip*=Math.exp(-dt*3.2);y+=(dip-y)*(1-Math.exp(-dt*8));return window.CITY.hold?[0,0]:[x+lx*.040,y-ly*.016]}
/* called by the main loop; runs at half speed */
window.CITY={level:1,turn(dir){goal+=dir*.44},nod(dir){dip-=dir*.075},look(a,b){lx=a;ly=b},frame(t,q){if(n++%2&&n>3)return;if(still&&n>3)return;size(Math.max(.6,q));const T=t%3600+40;
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w1,h1);gl.useProgram(A.p);gl.uniform1f(A.u.T,T);gl.uniform1f(A.u.asp,W/HH);gl.uniform2f(A.u.pan,...head(t));gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,HH);gl.useProgram(B.p);gl.uniform1f(B.u.T,T);gl.uniform1f(B.u.asp,W/HH);gl.uniform1f(B.u.lvl,window.CITY.level);gl.drawArrays(gl.TRIANGLES,0,3)}};
})();
