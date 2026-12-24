/* ============================================================
   HOLO on the page: which hologram goes where, mouse, ripples,
   depth, reticle, spec lines and automatic quality.
   ============================================================ */
(function(){
"use strict";
const stage=document.getElementById("stage"),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* look of each hologram: colours, size, how it moves. spin = turns all the way round, sway = looks left and right */
const LOOK={
  acs:{A:"#ffb067",B:"#ff5a00",C:"#ffe3bd",zoom:4.0,spin:.62,coin:1,pitch:.10},
  pyramid:{A:"#ff8ad0",B:"#5a7bff",C:"#ffe28a",zoom:3.2,yaw:.62,sway:.10,pitch:.30,off:[0,.16,0],K:5,creep:.34},
  arm:{A:"#ffe7b0",B:"#c8952c",C:"#ffd24a",zoom:3.9,yaw:.30,sway:.42,pitch:.04,off:[0,-.10,0],K:1},
  heart:{A:"#ff7a7a",B:"#d0142f",C:"#ffc0c0",zoom:4.0,sway:.14,pitch:.08,beat:1,jump:.26,off:[0,-.06,0]},
  case:{A:"#ff8a8a",B:"#b3122a",C:"#ff3b3b",zoom:3.7,sway:.8,pitch:.32,beat:.5},
  mask:{A:"#ffa0d4",B:"#c24bff",C:"#ff3d7f",zoom:5.2,Y:"#8fe6ff",sway:.34,pitch:.04,off:[0,-.13,.2],K:4},
  drop:{A:"#efff6a",B:"#58e000",C:"#ffffff",zoom:3.3,sway:.06,pitch:.26,off:[0,.0,0],K:2},
  shells:{A:"#a9f1ff",B:"#2a86ff",C:"#ffffff",zoom:4.3,sway:.16,pitch:.13,off:[0,-.06,0],K:11},
  ghost:{A:"#8df5ff",B:"#2a7bff",C:"#ffffff",zoom:3.8,yaw:-.28,sway:.22,pitch:.04,off:[.10,.0,0],K:7},
  brain:{A:"#b7caff",B:"#4664ff",C:"#ffffff",zoom:4.0,spin:.5,pitch:.12,off:[0,-.03,0],K:3},
  kseries:{A:"#ffd9ae",B:"#ff6a3c",C:"#fff0a8",px:1.42,zoom:3.75,yaw:1.12,sway:.30,pitch:.06,off:[0,-.03,0],K:12},
  knee:{A:"#9fe8ff",B:"#7a5cff",C:"#ffb800",zoom:4.15,yaw:1.12,sway:.30,pitch:.06,off:[0,.02,0],K:8},
  stem:{A:"#7dffd8",B:"#2a8cff",C:"#ffb800",zoom:3.6,sway:.9,yaw:2.6,pitch:.05},
  logo:{A:"#ffffff",B:"#ff2d95",C:"#24e0ff",zoom:3.7,spin:.5,pitch:.10,off:[0,-.04,0]},
  /* H = hair, Y = eyes, L = lips */
  vanta:{A:"#ff5fb0",B:"#5a7bff",C:"#ffc02e",L:"#ff1e46",yaw:-.34,face:1},
  dolly:{A:"#ffb347",B:"#ff5a7a",C:"#ff7a55",D:"#2fd6c8",H:"#dfe9ff",yaw:-.18,face:1},
  armitage:{A:"#ffa892",B:"#c04a8c",C:"#ff3a3a",H:"#3d74ff",L:"#ff2f4a",yaw:.30,face:1,fade:.45,zoom:3.55,off:[0,-.34,0]},
  motoko:{A:"#24e0ff",B:"#8c5cff",C:"#ff4d9d",yaw:.26,face:1},
  dahl:{A:"#7fe9ff",B:"#ff3d9a",C:"#ffc02e",yaw:-.10,face:1,turn:1.3,round:1,head:2,zoom:3.35,off:[0,-.06,0]},
  mind:{A:"#b7caff",B:"#4664ff",C:"#ffc02e",zoom:4.12,spin:.34,pitch:.08,calm:.22,off:[0,-.13,0],fade:.16}
};
LOOK.loader={A:"#d9dbe3",B:"#747a8c",C:"#f2f3f7",zoom:3.9,spin:1.15,pitch:.42};
LOOK.lens={A:"#ff5038",B:"#8a0010",C:"#ff3018",zoom:4.0,gaze:1,slow:1};
LOOK.eye={A:"#ffd98a",B:"#b46a10",C:"#ffc02e",zoom:3.7,gaze:1};
const BUST={zoom:3.62,off:[0,-.36,0],fade:.7,pitch:.03,head:1};
/* ad layouts: how much bigger, and pushed where */
const LAYOUT={wide:{big:{k:1.75,sx:.34,sy:.02},max:{k:2.75,sx:.46,sy:-.04},mid:{k:1.95,sx:0,sy:0}},tall:{top:{k:1.10,sx:0,sy:0},low:{k:1.06,sx:0,sy:0},big:{k:1.02,sx:0,sy:.20},max:{k:1.85,sx:.12,sy:.24},mid:{k:1.30,sx:0,sy:.02}}};
/* some logos sit better a little bigger, smaller or higher when they are huge */
const TRIM={top:{brain:{k:1.22,sy:-.02},drop:{k:1}},max:{arm:{k:.95,sy:-.30},mask:{k:.86,sy:-.06},ghost:{k:.62,sy:-.62},heart:{k:.47,sy:.06},pyramid:{k:.66,sy:-.02},brain:{k:.70},drop:{k:.74,sy:.26},acs:{k:.86}},mid:{drop:{k:.90},heart:{k:.80},brain:{k:.86},ghost:{k:.98,sy:-.04},mask:{k:.96}}};
const COMPANY={acs:"acs",wt:"pyramid",serif:"arm",union:"heart",derma:"mask",brawn:"drop",ghost:"ghost",mnem:"brain"};
const ok=HOLO.start();document.documentElement.classList.add(ok?"holo-on":"holo-off");
const views=[],now=()=>performance.now()/1000;
let quality=1,stir=0,mx=-1e4,my=-1e4,lookX=0,lookY=0,tick=0,frames=0,since=now(),fps=0;

/* ---------- sculpting happens in the background, so the page never freezes ---------- */
const src=document.getElementById("holo-sculpt").src;let loading;
function sculpt(names){
  const got=(n,d)=>HOLO.add(n,d);
  try{const w=new Worker(src);
    w.onmessage=e=>got(e.data.n,e.data.d);w.onerror=e=>{e.preventDefault();here()};w.postMessage(names)}
  catch(err){here()}
  /* no workers here: load the same file as a normal script, once */
  function here(){loading=loading||new Promise(r=>{const s=document.createElement("script");s.src=src;s.onload=r;document.head.append(s)});
    loading.then(()=>names.forEach((n,i)=>setTimeout(()=>got(n,(SCULPT.OBJ[n]||SCULPT.CAST[n])()),i*60)))}
}
/* a phone only gets one figure. The rest is made when the real magazine opens */
let woke=false;window.WAKE=()=>{if(woke||!ok)return;woke=true;sculpt(["loader","acs","pyramid","arm","heart","drop","ghost","shells","brain","mask","logo","knee","kseries","stem","case","eye","lens","mind","dahl"]);sculpt(window.SMALL&&HOLO.has("vanta")?["armitage"]:["vanta","armitage"]);sculpt(["dolly","motoko"])};
if(ok&&window.SMALL)sculpt(["vanta"]);else WAKE();

/* ---------- one view = one small canvas on the page ---------- */
function view(canvas,name,extra){
  const v={c:canvas,ctx:canvas.getContext("2d"),name,extra:extra||{},born:0,dying:0,hover:0,R:[9,9,9],rip:-9,turn:Math.random()*6,w:0,h:0,yaw:0,pitch:0,shown:false};
  views.push(v);return v}
document.querySelectorAll("canvas[data-holo]").forEach(c=>{
  const v=view(c,c.dataset.holo,c.dataset.zoom?{zoom:+c.dataset.zoom}:{});v.card=c.closest(".cardf");v.sec=c.closest(".sec")});
function active(v){return v.when?v.when():!v.card||(v.card.classList.contains("active")&&v.sec.classList.contains("active"))}
/* used by the ad system: an ad falls apart, the next one builds itself */
window.HoloAd={
  attach(el){const c=document.createElement("canvas");c.className="holo";c.setAttribute("aria-hidden","true");el.prepend(c);return view(c,null)},
  show(v,co,lay,fmt){v.name=co==="ghost"&&fmt==="tall"?"shells":COMPANY[co];v.born=0;v.dying=0;v.bid=null;v.turn=Math.random()*6;v.ph=Math.random()*9;v.flip=fmt==="wide";v.lay=(LAYOUT[fmt]||{})[lay]||null;v.layN=lay},
  poke(v,x,y){v.R=[x||0,y||0];v.rip=now()},
  drop(v){v.dying=now()},
  /* a picture on a card becomes another one: dust, then the new shape */
  swap(canvas,name){const v=views.find(q=>q.c===canvas);if(!v||v.next===name||(!v.next&&v.name===name))return false;v.next=name;v.dying=now();setTimeout(()=>{v.name=v.next;v.next="";v.born=0;v.dying=0},still?0:640);return true},
  /* the buffering ring starts grey and takes the colours of whoever wins the slot */
  bid(v,co){v.bid={L:LOOK[COMPANY[co]],t:now()}},
  load(v){v.name="loader";v.bid=null;v.ph=0;v.flip=false;v.born=0;v.dying=0;v.lay=null;v.wake=0},
  big(canvas,name,when,extra){const v=view(canvas,name,extra);v.big=true;v.when=when;return v}
};
const mix=(a,b,q)=>{q=Math.round(q*24)/24;let r='#';for(const i of[1,3,5]){const x=parseInt(a.substr(i,2),16),y=parseInt(b.substr(i,2),16);r+=Math.round(x+(y-x)*q).toString(16).padStart(2,'0')}return r};
function render(v,t,i){
  const on=active(v);
  if(!on){if(v.shown&&t-v.left>.6){v.ctx.clearRect(0,0,v.w,v.h);v.shown=false;v.born=0}else if(!v.left||!v.shown)v.left=t;if(v.wasOn){v.left=t;v.wasOn=false;v.sung=false}return}
  v.wasOn=true;
  if(!v.name||!HOLO.has(v.name,!v.card||v.big?LOOK[v.name].K||0:v.name==="heart"?10:v.name==="arm"&&!still?9:LOOK[v.name].K||0))return;
  const small=!v.card&&!v.big;if(small&&(tick+i)%2)return;                         /* ads run at half speed, nobody can tell */
  const r=v.c.getBoundingClientRect(),W=v.c.clientWidth,Hh=v.c.clientHeight;if(!W||!r.width)return;
  const k=Math.min(2,r.width/W*Math.min(devicePixelRatio||1,2))*quality,w=Math.round(W*k),h=Math.round(Hh*k);
  if(v.w!==w||v.h!==h){v.c.width=v.w=w;v.c.height=v.h=h}
  if(!v.born){v.born=t;v.last=t}
  const dt=Math.min(.1,t-v.last);v.last=t;
  const L=LOOK[v.name],o=Object.assign({},L.face?BUST:{px:small?1.55:1.15},L,v.extra);
  let F=Math.min(1,(t-v.born)/(L.face?1.9:1.25));if(v.dying)F=Math.min(F,1-(t-v.dying)/.65);if(still)F=v.dying?0:1;
  const px=(mx-r.left)/r.width,py=(my-r.top)/r.height,inside=px>-.05&&px<1.05&&py>-.05&&py<1.05;
  v.hover+=((inside?1:0)-v.hover)*Math.min(1,dt*7);v.lift=(v.lift||0)+((v.wake||(small&&inside)?1:0)-(v.lift||0))*Math.min(1,dt*3);
  v.turn+=dt*(1+(v.lift||0)*2.2);if(small){o.zoom*=1+.08*v.lift;o.px*=1+.14*v.lift}
  if(v.lay){const q=(TRIM[v.layN]||{})[v.name]||{};o.zoom*=v.lay.k*(q.k||(v.layN==="big"&&(v.name==="heart"||v.name==="brain")?.80:1));o.sx=v.lay.sx;o.sy=v.lay.sy+(q.sy||0);const m={max:1.55,mid:1.35,big:1.12}[v.layN]||1;o.px*=m;o.dens=.62*m}
  /* every logo has its own way of moving; S is its own clock */
  if(v.flip){o.yaw=-(o.yaw||0);if(o.spin)o.spin=-o.spin}o.S=still?2.6:t-v.born+(v.ph||0);if(v.bid){const q=Math.min(1,(t-v.bid.t)/1.5);for(const c of['A','B','C'])o[c]=mix(L[c],v.bid.L[c],q)}if(L.creep&&!still){const c=(o.S%9)/9;o.zoom*=1+L.creep*(c<.88?c/.88:(1-c)/.12)}
  /* on the big cards two of them do more */
  if(!small&&!v.big&&v.name==="heart"){o.K=10;o.beat=0}
  if(!small&&!v.big&&v.name==="arm"&&!still){o.K=9;const c=o.S%11.2;if(c>10.1)o.F=Math.max(0,(11.2-c)/1.1);else if(o.S>11.2&&c<1.3)o.F=c/1.3;const m=Math.min(1,Math.max(0,(c-4)/1.6));o.zoom*=1+.24*m*m*(3-2*m)}
  if(L.jump&&!still&&o.K!==10)o.zoom*=1+L.jump*(small?1:.45)*Math.pow(Math.max(0,Math.sin((t+(v.ph||0))*4.2)),6);
  let ty=(o.yaw||0)+(L.spin?v.turn*o.spin:Math.sin(v.turn*.62)*(L.sway||0)),tp=(o.pitch||0);
  if(L.gaze){const gx=L.slow?.36:.16;ty=Math.max(-.85,Math.min(.85,(px-.5)*gx));tp=Math.max(-.7,Math.min(.7,(py-.5)*gx))}else if(L.face){ty=L.yaw+Math.sin(t*.42)*.10+lookX*.42*(L.turn||1);tp+=lookY*.24+Math.sin(t*.6)*.012}else if(!small){tp+=lookY*.35*(L.calm||1);ty+=lookX*.5}
  if(L.spin||still)v.yaw=ty;else v.yaw+=(ty-v.yaw)*Math.min(1,dt*4.5);v.pitch+=(tp-v.pitch)*Math.min(1,dt*4.5);
  /* now and then he turns all the way round, to show the plumbing */
  if(L.round&&!still&&!v.dying){const c=(t-v.born)%17-11.5;v.about=c>0&&c<4.2?(e=>e*e*(3-2*e))(c/4.2)*6.2832:0}
  /* a signal that sticks: the head jumps between two poses, then catches up */
  if(v.stutter&&!still&&!v.about){const c=t%3.1;if(c<1.05){const q=(c/.13|0)%3;o.sx=(o.sx||0)+[0,.055,-.03][q];v.yaw=L.yaw+[.27,-.25,.08][q]}}
  o.yaw=v.yaw+(v.about||0);if(L.coin){const h=Math.PI;o.yaw-=.40*Math.sin(2*o.yaw);o.yaw=((o.yaw+h/2)%h+h)%h-h/2}o.pitch=v.pitch;o.F=Math.max(0,Math.min(F,o.F??1));
  o.M=[px*2-1,1-py*2,v.hover*(.06+stir)];const age=t-v.rip;o.R=age<2.4?[v.R[0],v.R[1],age]:[9,9,9];
  HOLO.draw(v.name,v.ctx,still?2:t,o);v.shown=true;v.o=o;if(v.card&&!v.sung){v.sung=true;SND.form()}}

/* ---------- click: rings and sparks ---------- */
const fx=document.getElementById("fx"),fc=fx.getContext("2d"),dust=[],rings=[];
const HUE=["#ff2d95","#24e0ff","#ffb800","#ffffff"];
const S=()=>stage.getBoundingClientRect().width/1280;
const at=e=>{const r=stage.getBoundingClientRect(),s=S();return[(e.clientX-r.left)/s,(e.clientY-r.top)/s]};
addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY;lookX=Math.max(-1,Math.min(1,mx/innerWidth*2-1));lookY=Math.max(-1,Math.min(1,my/innerHeight*2-1));
  const d=Math.hypot(e.movementX||0,e.movementY||0);stir=Math.min(1,stir+d*.006)},{passive:true});
document.addEventListener("pointerleave",()=>{mx=my=-1e4});
addEventListener("pointerdown",e=>{if(still||!stage.contains(e.target))return;const t=now(); /* the city outside does not react */
  for(const v of views){if(!active(v))continue;const r=v.c.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;if(Math.abs(x)<1.6&&Math.abs(y)<1.6){v.R=[x,y];v.rip=t}}
  SND.click();const[x,y]=at(e);rings.push({x,y,a:0});for(let i=0;i<34;i++){const a=Math.random()*6.283,s=30+Math.random()*130;dust.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,s:Math.random()*1.7+.5,c:HUE[Math.random()*4|0]})}},{passive:true});
function overlay(dt){if(window.SMALL)return;
  const s=Math.min(2,S()*Math.min(devicePixelRatio||1,1.5)),w=Math.round(1280*s),h=Math.round(800*s);if(fx.width!==w){fx.width=w;fx.height=h}
  if(!dust.length&&!rings.length){if(overlay.dirty){fc.clearRect(0,0,w,h);overlay.dirty=false}return}
  overlay.dirty=true;fc.setTransform(s,0,0,s,0,0);fc.clearRect(0,0,1280,800);fc.globalCompositeOperation="lighter";
  for(let i=dust.length;i--;){const p=dust[i];p.l-=dt*1.5;if(p.l<=0){dust.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;
    fc.fillStyle=p.c;fc.globalAlpha=p.l*.16;fc.beginPath();fc.arc(p.x,p.y,p.s*3.4,0,6.283);fc.fill();fc.globalAlpha=p.l*.9;fc.beginPath();fc.arc(p.x,p.y,p.s*.8,0,6.283);fc.fill()}
  for(let i=rings.length;i--;){const r=rings[i];r.a+=dt*1.5;if(r.a>=1){rings.splice(i,1);continue}
    for(const[m,c]of[[1,"#24e0ff"],[.62,"#ff2d95"]]){fc.globalAlpha=(1-r.a)*(1-r.a)*.8;fc.strokeStyle=c;fc.lineWidth=1.6*(1-r.a)+.3;fc.beginPath();fc.arc(r.x,r.y,170*m*(1-Math.pow(1-r.a,2)),0,6.283);fc.stroke()}}
  fc.globalAlpha=1}

/* ---------- depth: layers follow your gaze ---------- */
let ex=0,ey=0,sentX=9,sentY=9;const deck=document.getElementById("deck");
function depth(dt){if(window.SMALL)return;ex+=(lookX-ex)*Math.min(1,dt*5);ey+=(lookY-ey)*Math.min(1,dt*5);
  if(Math.abs(ex-sentX)>.003||Math.abs(ey-sentY)>.003){sentX=ex;sentY=ey;stage.style.setProperty("--px",ex.toFixed(3));stage.style.setProperty("--py",ey.toFixed(3));
    const r=deck.getBoundingClientRect(),k=S();deck.style.setProperty("--mx",((mx-r.left)/k|0)+"px");deck.style.setProperty("--my",((my-r.top)/k|0)+"px")}}

/* ---------- reticle: brackets lock on to what you aim at ---------- */
const lock=document.getElementById("lock"),/* the popups are too old: the reticle does not know what they are */AIM=".hype-x,.hype,.qd-node,button,.sdot,.cdot,#hud-logo,.facts a";let aim=null;
function lockOn(el){if(el===aim)return;aim=el;if(!el){lock.classList.remove("on");return}SND.tick();place();lock.classList.add("on")}
function place(){if(!aim)return;if(!aim.isConnected){lockOn(null);return}const r=aim.getBoundingClientRect(),q=stage.getBoundingClientRect(),k=S(),g=aim.classList.contains("hype")?-3:3,co=aim.closest(".hype");
  lock.style.width=r.width/k+g*2+"px";lock.style.height=r.height/k+g*2+"px";lock.style.transform=`translate(${(r.left-q.left)/k-g}px,${(r.top-q.top)/k-g}px)`;lock.style.color=aim.matches(".hype-x,.px")?"#ff3b3b":co?`rgb(${getComputedStyle(co).getPropertyValue("--g")})`:"#24e0ff"}
addEventListener("pointerover",e=>{if(e.pointerType==="touch")return;lockOn(e.target.closest?e.target.closest(AIM):null)},{passive:true});

/* ---------- spec lines: the words point at the body ---------- */
const NS="http://www.w3.org/2000/svg",wires=[];
document.querySelectorAll(".spec").forEach(sp=>{const rows=[...sp.querySelectorAll(".sr")];if(!rows.length)return;const card=sp.closest(".cardf"),v=views.find(q=>q.card===card);if(!v)return;
  const rgb=getComputedStyle(card.querySelector(".media")).getPropertyValue("--m")||"36,224,255";card.style.setProperty("--l",rgb);
  const svg=document.createElementNS(NS,"svg");svg.setAttribute("class","wire");svg.setAttribute("aria-hidden","true");const add=(n,c)=>{const e=document.createElementNS(NS,n);e.setAttribute("class",c);svg.append(e);return e};
  const dots=rows.map(()=>{const d=add("circle","dot");d.setAttribute("r",1.7);return d}),path=add("path",""),hit=add("circle","hit");path.setAttribute("pathLength",1);path.setAttribute("stroke-dasharray","1 1");card.append(svg);
  const w={v,card,rows,dots,path,hit,at:0,t0:0,hold:false,a:rows.map(r=>r.dataset.a.split(",").map(Number)),show:0};wires.push(w);
  rows.forEach((r,i)=>{r.addEventListener("pointerenter",()=>{w.hold=true;pick(w,i);SND.tick()});r.addEventListener("pointerleave",()=>{w.hold=false;w.t0=now()})})});
function pick(w,i){w.rows[w.at].classList.remove("on");w.at=i;w.t0=now();w.rows[i].classList.add("on")}
/* same maths as the shader, so the line ends exactly on the skin */
function project(p,o,W,Hh){let x=p[0]-o.off[0],y=p[1]-o.off[1],z=p[2]-o.off[2];const a=Math.cos(o.yaw),b=Math.sin(o.yaw),c=Math.cos(o.pitch),d=Math.sin(o.pitch);const X=x*a+z*b,Z=-x*b+z*a,Y=y*c-Z*d,Q=5.6-(y*d+Z*c);return[(X*o.zoom/(W/Hh)/Q*.5+.5)*W,(.5-Y*o.zoom/Q*.5)*Hh]}
function wire(w,t){const v=w.v,on=active(v)&&v.o&&v.born&&t-v.born>1.5;w.show+=((on?1:0)-w.show)*.09;w.path.parentNode.style.opacity=w.show.toFixed(2);if(!on){if(w.live){w.live=false;w.rows[w.at].classList.remove("on")}return}
  if(!w.live){w.live=true;pick(w,0)}else if(!w.hold&&t-w.t0>3.4)pick(w,(w.at+1)%w.rows.length);
  const k=S(),c=w.card.getBoundingClientRect(),q=v.c.getBoundingClientRect(),W=v.c.clientWidth,Hh=v.c.clientHeight,ox=(q.left-c.left)/k,oy=(q.top-c.top)/k;
  const P=w.a.map(p=>{const r=project(p,v.o,W,Hh);return[r[0]+ox,r[1]+oy]});P.forEach((p,i)=>{w.dots[i].setAttribute("cx",p[0].toFixed(1));w.dots[i].setAttribute("cy",p[1].toFixed(1));w.dots[i].style.opacity=i===w.at?0:.5});
  const r=w.rows[w.at].getBoundingClientRect(),rx=(r.left-c.left)/k-16,ry=(r.top+r.height/2-c.top)/k,p=P[w.at],e=still?1:Math.min(1,(t-w.t0)/.55),n=1-Math.pow(1-e,3),bend=rx-18-Math.min(60,Math.abs(ry-p[1])*.35);
  /* far below the row: go down beside the portrait first, never across the face */
  const far=p[1]-ry>130,gx=rx-13,X0=far?gx:bend,Y0=far?p[1]:ry,dx=p[0]-X0,dy=p[1]-Y0,l=Math.hypot(dx,dy)||1,q2=v=>v.toFixed(1);
  w.path.setAttribute("d",`M${q2(rx)} ${q2(ry)}L${q2(far?gx+7:bend)} ${q2(ry)}`+(far?`L${q2(gx)} ${q2(ry+7)}L${q2(gx)} ${q2(p[1]-7)}L${q2(gx-7)} ${q2(p[1])}`:"")+`L${q2(p[0]-dx/l*7)} ${q2(p[1]-dy/l*7)}`);w.path.setAttribute("stroke-dashoffset",1-n);
  w.hit.setAttribute("cx",p[0].toFixed(1));w.hit.setAttribute("cy",p[1].toFixed(1));w.hit.setAttribute("r",(7+Math.sin(t*3)*.8+(1-n)*22).toFixed(1));w.hit.style.opacity=n}

/* ---------- main loop, with automatic quality ---------- */
/* inside a frame (the preview): a click also hands the keyboard to the page */
if(window!==window.top)addEventListener("pointerup",()=>window.focus(),{passive:true});
/* F: the clock in the status bar shows the frame rate instead */
const meter=document.getElementById("clock"),qFps=document.getElementById("qd-fps");let fpsOn=false;const showFps=()=>{meter.textContent=Math.round(fps||0)+" FPS"};
addEventListener("keydown",e=>{if((e.key==="f"||e.key==="F")&&!e.ctrlKey&&!e.metaKey){fpsOn=window.FPS_ON=!fpsOn;meter.classList.toggle("fps",fpsOn);if(fpsOn)showFps();else window.CLOCK()}});
let prev=now(),start=now();
function loop(){const t=now(),dt=Math.min(.05,t-prev);prev=t;tick++;frames++;stir*=Math.pow(.18,dt);
  if(ok){views.forEach((v,i)=>render(v,t,i));HOLO.flush()}overlay(dt);if(window.CITY)CITY.frame(t,quality);depth(dt);wires.forEach(w=>wire(w,t));if(aim&&tick%6===0)place();
  if(t-since>1.5){fps=frames/(t-since);frames=0;since=t;if(t-start>8&&!document.hidden){if(fps<38&&quality>.5)quality=Math.max(.5,quality*.82);else if(fps>57&&quality<1)quality=Math.min(1,quality*1.06)}
    if(fpsOn)showFps();if(qFps)qFps.textContent=Math.round(fps)+" FPS";if(window.SMALL)document.getElementById("sm-fps").textContent=Math.round(fps)+" FPS"}
  if(!(still&&t-start>12))requestAnimationFrame(loop);else setTimeout(loop,400)}
document.addEventListener("visibilitychange",()=>{frames=0;since=now();prev=now()});
requestAnimationFrame(loop);
window.HOLO_VIEWS=views;
})();
