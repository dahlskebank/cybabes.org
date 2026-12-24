(function(){
"use strict";
const stage=document.getElementById("stage");
const STAGE_W=1280,STAGE_H=800;

/* ---------- STAGE SCALING (uncapped — 48" TVs welcome) ---------- */
let scale=1;
function fit(){
  scale=Math.min(window.innerWidth/STAGE_W,window.innerHeight/STAGE_H);
  stage.style.transform=`translate(-50%,-50%) scale(${scale})`;
  stage.style.setProperty("--s",scale);
}
fit();window.addEventListener("resize",fit);
/* client → stage coordinates (popups etc.) */
function toStage(cx,cy){
  const r=stage.getBoundingClientRect();
  return[(cx-r.left)/scale,(cy-r.top)/scale];
}

/* ---------- THE TAB ----------
   One running bill for everything you do here. Other parts call BILL.add(id, amount, times).
   PRICES holds the words, so text and logic stay apart. */
const PRICES={
  cover:["Cover charge",4.99],
  old:["Left over from last time, plus 19.6%",0],
  armitage:["Looking at Armitage, seconds",.25],
  gap:["Looking at empty ad slots",.05],
  thought:["Thoughts, refused",.49],
  up:["VisionPlus, not optional",9.99],
  blink:["Blinking, estimated",.10],
  goodwill:["Seeing on goodwill",4.20],
  goose:["Goose bumps",.99],
  dollar:["One item, bought for a dollar",1],
  fees:["Small fees",4999],
  her:["Deleting her, per year",29],
  popup:["Popups, disposal",.10],
  away:["Being somewhere else, seconds",.02],
  dispute:["Dispute, handling",2],
  card:["Trying to pay",1.50]
};
const BILL=window.BILL=(()=>{
  const TIP=.20,ROWS=8,lines=new Map(),btn=document.getElementById("tab"),slot=document.getElementById("bill-slot"),box=document.getElementById("bill"),list=box.querySelector("ol"),sum=box.querySelector(".b-sum"),tip=box.querySelector(".b-tip"),said=box.querySelector(".b-said");
  const money=v=>"¤"+Math.min(v,999999.99).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  let due=0,open=false,run=0,counting=false,told=0,shown="";
  const total=()=>due*(1+TIP);
  function draw(){const t=money(total());if(t!==shown){shown=t;btn.textContent="TAB "+t}
    if(!open)return;
    /* the paper has a fixed number of rows: the newest stay, the rest become a lump */
    const all=[...lines.values()],rows=all.length>ROWS?[{n:"Assorted, trust us",q:0,v:all.slice(0,all.length-ROWS+1).reduce((a,l)=>a+l.v,0)},...all.slice(all.length-ROWS+1)]:all;
    for(let i=0;i<ROWS;i++){const li=list.children[i]||list.appendChild(document.createElement("li")),l=rows[i];if(!li.firstChild)li.innerHTML="<span></span><i></i><b></b>";li.className=l?"":"none";const a=l?l.n+(l.q>1?" × "+Math.floor(l.q).toLocaleString("en-US"):""):"",b=l?money(l.v):"";if(li.children[0].textContent!==a)li.children[0].textContent=a;if(li.children[2].textContent!==b)li.children[2].textContent=b}
    tip.textContent=money(due*TIP);if(!counting)sum.textContent=money(total())}
  function add(id,v,q){const p=PRICES[id];if(!p)return;const l=lines.get(id)||{n:p[0],q:0,v:0};l.q+=q||1;l.v+=v??p[1]*(q||1);due+=v??p[1]*(q||1);lines.set(id,l);draw();
    const m=[5000,1000,100].find(m=>total()>=m)||0;if(m>told){told=m;if(window.TELL)TELL("READER NOW OWES "+money(total())+". LENDERS EXCITED")}}
  /* the printer: the paper comes up out of the status bar one line at a time, the total is counted last */
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,at=(y,ms,ease)=>{box.style.transition=ms?`transform ${ms}ms ${ease}`:"none";box.style.transform=`translate3d(0,${y}px,0)`};
  function print(){const me=++run,H=box.offsetHeight+14,top=box.getBoundingClientRect().top,k=box.getBoundingClientRect().height/box.offsetHeight||1,wait=(f,ms)=>setTimeout(()=>{if(me===run)f()},ms);
    /* where every line ends, measured from the top of the paper. Empty rows go by in one feed */
    const stops=[box.querySelector("h3"),...[...list.children].filter(l=>!l.classList.contains("none")),tip.parentNode,sum.parentNode].map(e=>(e.getBoundingClientRect().bottom-top)/k+5);stops.push(H);
    counting=true;sum.textContent=money(0);let i=0;
    const line=()=>{at(H-stops[i],i===stops.length-1?120:46,"cubic-bezier(.2,.9,.3,1)");SND.print(i===stops.length-1);i++;if(i<stops.length)wait(line,i===1?120:58+Math.random()*34);else wait(count,130)};
    const count=()=>{const t0=performance.now(),D=430,f=()=>{if(me!==run)return;const q=Math.min(1,(performance.now()-t0)/D),e=1-Math.pow(1-q,3);sum.textContent=money(total()*e);if(q<1)requestAnimationFrame(f);else{counting=false;draw();slot.classList.add("paid");SND.total()}};f()};
    wait(line,170)}
  function show(on){if(on===open)return;open=on;btn.setAttribute("aria-expanded",on);slot.classList.remove("paid");
    if(on){document.getElementById("toast").classList.remove("show");said.textContent="Thank you for existing with us";draw();const fresh=!slot.classList.contains("on");slot.classList.add("on");
      if(calm){at(0,0);return}if(fresh)at(box.offsetHeight+14,0);void box.offsetWidth;SND.feed();print()}
    else{const me=++run;counting=false;SND.feed(true);if(calm){slot.classList.remove("on");return}at(box.offsetHeight+14,210,"cubic-bezier(.6,0,.9,.5)");setTimeout(()=>{if(me===run)slot.classList.remove("on")},230)}}
  btn.addEventListener("click",()=>show(!open));box.querySelector(".b-x").addEventListener("click",()=>show(false));
  const PAY=["Declined. We prefer you in debt","Declined. You are worth more unpaid","Declined. The Union says hello","Declined. Try owing us less"],NO=["Dispute lost. There was a fee","Trish has read it. Trish disagrees","The bill disputes you back","Dispute accepted, then billed"];let i=0,j=0;
  box.querySelector(".b-pay").addEventListener("click",()=>{SND.deny();add("card");said.textContent=PAY[i++%PAY.length]});
  box.querySelector(".b-no").addEventListener("click",()=>{SND.deny();add("dispute");said.textContent=NO[j++%NO.length];if(window.TELL)TELL("READER DISPUTES BILL. BILL DISPUTES READER")});
  add("cover");
  try{const o=+ddStore.get("cybabes-tab");if(o>0&&o<1e6)add("old",Math.round(o*119.6)/100/(1+TIP))}catch(e){}
  addEventListener("pagehide",()=>{try{ddStore.set("cybabes-tab",total().toFixed(2))}catch(e){}});
  return{add,show,total,money,get open(){return open}}
})();

/* ---------- AD SYSTEM (perimeter) ---------- */
const ACS_LOGO=`<svg xmlns="http://www.w3.org/2000/svg" class="acs-logo" aria-hidden="true" viewBox="0 0 339.4 339.4" enable-background="new 0 0 339.359 339.359" xml:space="preserve"><path fill="#FF7800" d="M240 0H99.4L0 99.4v140.6l99.4 99.4h140.6l63.5-63.5v63.5h35.9v-99.4V169.7 99.4L240 0zM302.2 224.6l-77.6 77.6H114.8l-77.6-77.6V114.8l77.6-77.6h109.7l77.6 77.6v54.9V224.6z"/><polygon fill="#FF7800" points="207 259.8 132.3 259.8 79.5 207 79.5 132.3 132.3 79.5 207 79.5 259.8 132.3 295.2 117.7 221.7 44.2 117.7 44.2 44.2 117.7 44.2 221.7 117.7 295.2 221.7 295.2 295.2 221.7 259.8 207 "/><polygon fill="#FF7800" points="175.4 150.8 175.3 150.8 120.9 150.8 142.7 128.3 149.6 121.3 189.7 121.3 204.1 86.7 135.3 86.7 113.7 108.3 86.7 134.9 86.7 150.8 86.7 186.2 86.7 188.6 164.6 188.6 164.6 188.6 219.1 188.6 197.3 211.1 190.3 218 150.3 218 135.9 252.7 204.7 252.7 226.3 231.1 253.3 204.5 253.3 188.6 253.3 153.2 253.3 150.8 "/></svg>`;
/* 8 companies: 1 wide + 2 tall ads each. Every ad has one format only. */
const COMPANIES={
  acs:{name:"Alpha Consumer Services",cls:"hype-acs"},
  wt:{name:"Weyland-Tyrell",cls:"hype-gradient-anim"},
  serif:{name:"Serif Enterprises",cls:"hype-serif"},
  union:{name:"The Union",cls:"hype-red"},
  derma:{name:"DermaTrue™",cls:"hype-pink"},
  brawn:{name:"Brawnoil",cls:"hype-brawn"},
  ghost:{name:"Ghost & Shell",cls:"hype-cyan"},
  mnem:{name:"Mnemonic Storage",cls:"hype-mnem"},
};
const ADS=[
  {co:"acs",fmt:"wide",lay:"right",h:"We provide everything",re:"Thank you for complying",s:"Including this ad",cta:"Comply"},
  {co:"wt",fmt:"wide",lay:"mid",h:"More babe than babe™",re:"Yours arrives in 4 years",s:"Building better bodies",cta:"Order a body"},
  {co:"serif",fmt:"wide",lay:"left",h:"You asked for this",re:"It's all small print",s:"Arms, legs, regrets",cta:"Read small print"},
  {co:"union",fmt:"wide",lay:"mid",h:"96 days past due?",re:"He saw that. He's waving",s:"Stay home. We'll come to you.",cta:"Wave back ♥"},
  {co:"derma",fmt:"wide",lay:"max",h:"Skin that blushes back",re:"Skin activated. Itching is normal",s:"Feel something again",cta:"Subscribe",mq:"pores • goosebumps • regret • all in Tier 3 • "},
  {co:"brawn",fmt:"wide",lay:"left",h:"It's what joints crave",re:"Glug",s:"Now with lubrolytes",cta:"Pour it on"},
  {co:"ghost",fmt:"wide",lay:"max",h:"Is your sleeve insured?",re:"Checking… nobody home",s:"1 in 3 goes missing",cta:"Stack sold separately"},
  {co:"mnem",fmt:"wide",lay:"mid",h:"Remember it wholesale",re:"Childhood deleted to make room",s:"Rent out the space in your head",cta:"From 80 GB"},
  {co:"acs",fmt:"tall",lay:"max",h:"Dead or alive",re:"Renewed for life",s:"You're still a customer",cta:"Renew now"},
  {co:"acs",fmt:"tall",lay:"mid",h:"Buy it for a dollar",re:"Sold. That's ¤5,000",s:"Plus ¤4,999 in small fees",cta:"Buy it",bill:["dollar","fees"]},
  {co:"wt",fmt:"tall",lay:"max",h:"Third Type",re:"You are number 41,208",s:"Made on Mars. Banned on Earth. In stock.",cta:"Join the queue"},
  {co:"wt",fmt:"tall",lay:"low",h:"4-year life span",re:"Signed. Clock started",s:"5-year payment plan",cta:"Sign here"},
  {co:"serif",fmt:"tall",lay:"max",h:"Arm sale",re:"It likes you",s:"Buy one. You already own the other.",cta:"Try it on"},
  {co:"serif",fmt:"tall",lay:"top",h:"Sans arms?",re:"Kerning your elbow",s:"We can fix that",cta:"Get Serif"},
  {co:"union",fmt:"tall",lay:"mid",h:"Missed a payment?",re:"We're outside",s:"We miss you too",cta:"See you soon ♥"},
  {co:"union",fmt:"tall",lay:"max",h:"Costs an arm and a leg?",re:"Please lie down",s:"We accept both",cta:"Trade in"},
  {co:"derma",fmt:"tall",lay:"mid",h:"Goose bumps",re:"That's ¤0.99",s:"Now only ¤0.99 each",cta:"Shiver",bill:["goose"]},
  {co:"derma",fmt:"tall",lay:"big",h:"Pores are back",re:"Too open. Closing",s:"Tier 3 members only",cta:"Open up"},
  {co:"brawn",fmt:"tall",lay:"mid",h:"Water?",re:"It has lubrolytes",s:"On your joints? Like from the toilet?",cta:"Get Brawnoil"},
  {co:"brawn",fmt:"tall",lay:"max",h:"Stop the squeak",re:"Please mop the floor",s:"The squeak mutilator",cta:"Drench it"},
  {co:"ghost",fmt:"tall",lay:"low",h:"Lost your ghost?",re:"Claim denied. Boo",s:"The shell is still under warranty",cta:"File a claim"},
  {co:"ghost",fmt:"tall",lay:"top",h:"New sleeve?",re:"Mind the previous owner",s:"Bring your own stack",cta:"Resleeve me"},
  {co:"mnem",fmt:"tall",lay:"max",h:"Forget your ex",re:"Who?",s:"From ¤29 a year",cta:"Delete her",bill:["her"]},
  {co:"mnem",fmt:"tall",lay:"top",h:"Nose bleed?",re:"Tilt your head back",s:"That means it's full",cta:"Go to 160 GB"},
];
function adHTML(a){
  return `<div class="hype-inner">${a.co==="acs"?ACS_LOGO:""}<div class="hype-co${COMPANIES[a.co].name.length>18?" long":""}">${COMPANIES[a.co].name}</div><div class="hype-copy"><div class="hype-h1">${a.h}</div><div class="hype-h2">${a.s}</div><div class="hype-h1 hype-re" aria-hidden="true">${a.re}</div></div><div class="hype-cta${a.cta.length>18?" long":""}">${a.cta}</div></div>`+
    (a.mq?`<div class="hype-marquee"><span>${a.mq.repeat(2)}</span></div>`:"");
}
/* between two ads a slot thinks about you for a while */
const GAPS=["Choosing what you want","Reading your mood","Asking your fridge","Raising the price","Weighing your wallet","Noticing you noticed"];
function gapHTML(){
  if(Math.random()<.3)return `<div class="hype-inner" data-owe="1"><div class="hype-co">Ad slot</div><div class="hype-h1">This space is for rent</div><div class="buf"><i></i></div><div class="hype-h2">You looked. You owe ¤0.05</div></div>`;
  return `<div class="hype-inner"><div class="hype-co">Buffering ad</div><div class="hype-h1">${GAPS[Math.floor(Math.random()*GAPS.length)]}</div><div class="buf"><i></i></div><div class="hype-h2">Skip ad in 5</div></div>`;
}
const HUES={acs:[255,122,20],wt:[214,96,255],serif:[226,172,64],union:[255,48,62],derma:[255,64,168],brawn:[150,240,20],ghost:[36,200,255],mnem:[92,124,255]};
function think(s){
  s.busy=true;HoloAd.drop(s.holo);SND.dust();
  setTimeout(()=>{
    s.ad=null;s.el.className="hype "+s.fmt+" gap";const c=s.el.querySelector(".hype-content");c.innerHTML=gapHTML();HoloAd.load(s.holo);
    /* the countdown counts the wrong way */
    const box=c.firstElementChild,line=c.querySelector(".hype-h2"),owe=box.dataset.owe;let n=owe?1:5;const t=setInterval(()=>{n++;if(owe)BILL.add("gap");line.textContent=owe?"You looked. You owe ¤"+(n*.05).toFixed(2):"Skip ad in "+n},900);
    /* an auction: grey while they bid, then the box slowly takes the winner's colour */
    setTimeout(()=>{s.next=pickAd(s);const co=s.next.co,a=[138,142,158],b=HUES[co],t0=performance.now();HoloAd.bid(s.holo,co);
      const who=c.querySelector(".hype-co");if(who&&!owe){who.textContent="Sold"}
      const m=setInterval(()=>{const q=Math.min(1,(performance.now()-t0)/1500);s.el.style.setProperty("--g",a.map((v,i)=>Math.round(v+(b[i]-v)*q)).join(","));if(q===1)clearInterval(m)},60)},2100);
    setTimeout(()=>HoloAd.drop(s.holo),3900);
    setTimeout(()=>{clearInterval(t);showAd(s)},4500);
  },600);
}
const slots=[];
/* do two ad boxes touch, also round a corner? */
function touch(a,b){const p=a.el.getBoundingClientRect(),q=b.el.getBoundingClientRect(),g=stage.getBoundingClientRect().width/1280*14;return p.left<q.right+g&&q.left<p.right+g&&p.top<q.bottom+g&&q.top<p.bottom+g}
function pickAd(slot){
  /* never the same ad twice on screen, never the same company twice in one format, and never next to itself in the other */
  const has=o=>o.ad||o.next,taken=slots.filter(o=>o!==slot&&has(o)&&(o.fmt===slot.fmt||touch(o,slot))).map(o=>has(o).co);
  const huge=slots.filter(o=>o!==slot&&has(o)&&has(o).lay==="max").length;                 /* at most two huge logos at a time */
  /* a blocker can hide the boxes: then they all lie on top of each other and every company looks taken. Any ad will do */
  const same=ADS.filter(a=>a.fmt===slot.fmt&&a!==slot.ad),left=same.filter(a=>!taken.includes(a.co)),fits=left.length?left:same,calm=fits.filter(a=>a.lay!=="max"||huge<2),free=calm.length?calm:fits;
  /* neighbours should not share a layout */
  const i=slots.indexOf(slot),near=[slots[i-1],slots[i+1]].filter(o=>o&&o.ad&&o.fmt===slot.fmt&&o.el.parentNode===slot.el.parentNode).map(o=>o.ad.lay),best=free.filter(a=>!near.includes(a.lay));
  /* 11 boxes and 8 companies: some are on screen twice. Then the one furthest away is the best choice */
  const mid=o=>{const r=o.el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},[x,y]=mid(slot),far=a=>Math.min(9e9,...slots.filter(o=>o!==slot&&has(o)&&has(o).co===a.co).map(o=>{const m=mid(o);return Math.hypot(m[0]-x,m[1]-y)})),W=stage.getBoundingClientRect().width;
  const all=best.length?best:free,wide=all.filter(a=>far(a)>W*.42),from=wide.length?wide:all;return from[Math.floor(Math.random()*from.length)];
}
function paint(s,cls,html){
  s.el.className="hype "+s.fmt+" "+cls+(s.ad?" lay-"+s.ad.lay:"");
  s.el.querySelector(".hype-content").innerHTML=html;
}
function showAd(s){s.ad=s.next||pickAd(s);s.next=null;s.el.style.removeProperty("--g");paint(s,COMPANIES[s.ad.co].cls,adHTML(s.ad));s.el.dataset.co=s.ad.co;s.busy=false;HoloAd.show(s.holo,s.ad.co,s.ad.lay,s.fmt);const b=s.el.getBoundingClientRect(),q=stage.getBoundingClientRect();SND.land(s.ad.co,((b.left+b.width/2-q.left)/q.width*2-1)*.75)}
/* click an ad and it answers back */
function reply(s){if(s.busy||!s.ad)return;s.busy=true;const a=s.ad;for(const id of a.bill||[])BILL.add(id);SND.jingle(a.co);HoloAd.poke(s.holo);const re=s.el.querySelector(".hype-re"),cta=s.el.querySelector(".hype-cta");re.style.fontSize="";FIT(re,parseFloat(getComputedStyle(re).fontSize),8.5);{const c=getComputedStyle(cta);[cta.style.width,cta.style.height]=[c.width,c.height]}s.el.classList.add("told");re.removeAttribute("aria-hidden");cta.textContent="OK";
  setTimeout(()=>{if(s.ad===a&&s.busy){s.busy=false;paint(s,COMPANIES[a.co].cls,adHTML(a))}},2800)}
function makeSlot(container,fmt){
  const el=document.createElement("div");
  el.tabIndex=0;
  el.innerHTML=`<div class="hype-body"><span class="hype-tag">AD</span><span class="hype-x" role="button" aria-label="Close ad (do not)">×</span><div class="hype-content"></div></div>`;
  container.appendChild(el);
  const s={el,fmt,ad:null,holo:HoloAd.attach(el.querySelector(".hype-body"))};
  slots.push(s);showAd(s);
  el.querySelector(".hype-x").addEventListener("click",e=>{e.stopPropagation();if(s.ad)TELL("READER CLOSED AN AD. "+COMPANIES[s.ad.co].name.toUpperCase()+" ▲4%");cascade(e)});
  el.addEventListener("click",()=>reply(s));el.addEventListener("keydown",e=>{if(e.key==="Enter")reply(s)});
}
for(let i=0;i<5;i++)makeSlot(document.getElementById("hype-top"),"wide");
for(let i=0;i<3;i++)makeSlot(document.getElementById("rail-left"),"tall");
for(let i=0;i<3;i++)makeSlot(document.getElementById("rail-right"),"tall");
/* one ad changes at a time, never the one you are looking at */
let awake=null;
setInterval(()=>{
  const free=slots.filter(s=>s!==awake&&!s.busy&&!s.el.matches(":hover"));if(!free.length||document.hidden||window.SMALL)return;
  think(free[Math.floor(Math.random()*free.length)]);
},7000);
/* one ad at a time wakes up and tries to catch your eye */
setInterval(()=>{
  if(awake){awake.el.classList.remove("awake");awake.holo.wake=0}
  const free=slots.filter(s=>s!==awake&&!s.busy&&s.ad);awake=free[Math.floor(Math.random()*free.length)]||null;
  if(awake){awake.el.classList.add("awake");awake.holo.wake=1}
},5200);

/* ---------- DATA TICKER FEED ---------- */
const TK=[
  `<span class="tk-tag">NCX</span> <span class="tk-up">22,417.06 ▲0.8%</span>`,
  `<span class="tk-tag">WEYLAND-TYRELL</span> <span class="tk-up">▲2.4%</span>`,
  `<span class="tk-tag">SERIF</span> <span class="tk-dn">▼6.1%</span>`,
  `<span class="tk-news">WEYLAND-TYRELL IN TALKS TO BUY SERIF. SERIF HAS NO COMMENT, OR LEGS</span>`,
  `<span class="tk-tag">UNION-CR</span> <span class="tk-dn">▼0.8%</span>`,
  `<span class="tk-tag">BRAWNOIL</span> <span class="tk-up">▲11.3%</span>`,
  `<span class="tk-alert">⚠ ALERT: SMOG ADVISORY LVL 4 — BREATHE RESPONSIBLY™</span>`,
  `<span class="tk-tag">DERMA</span> <span class="tk-dn">▼0.2%</span>`,
  `<span class="tk-tag">ACS</span> <span class="tk-up">▲0.3% (ACS PROVIDES THIS TICKER)</span>`,
  `<span class="tk-news">RECALL: K-SERIES KNEES, BATCH 77-C. SQUEAK NOT DANGEROUS, JUST SAD</span>`,
  `<span class="tk-tag">GHOST+SHELL</span> <span class="tk-up">▲1.1%</span>`,
  `<span class="tk-news">MOTORBALL: ZALEM 4–2 IRON CITY</span>`,
  `<span class="tk-tag">MNEMONIC</span> <span class="tk-dn">▼80 GB</span>`,
  `<span class="tk-alert">⚠ WANTED: NETRUNNER. ARMED, POLITE.</span>`,
  `<span class="tk-news">WEATHER: RAIN (SPONSORED)</span>`,
  `<span class="tk-news">RESLEEVING CLINIC APOLOGISES: ONE SLEEVE, TWO CUSTOMERS</span>`,
  `<span class="tk-news">SHODAN CALLS FANS “INSECTS”. FANS THRILLED</span>`,
  `<span class="tk-news">YOUR DATA WAS SOLD 14× WHILE READING THIS</span>`,
  `<span class="tk-alert">PRESS 4 TO GET LOST. PRESS 3 TO BE REFUSED</span>`,
];
const TK_SPEED=62;                                   /* pixels per second */
/* the feed is one belt: what leaves on the left goes back to the end. News about you is slipped in
   just outside the right edge and thrown away once it has been read */
(()=>{const track=document.getElementById("tk-track"),box=document.getElementById("ticker"),still=matchMedia("(prefers-reduced-motion:reduce)").matches,news=[],said=new Map();
  const make=(html,once)=>{const s=document.createElement("span");s.className="tk-item";s.innerHTML=html+'<span class="tk-sep">■</span>';s.once=once;return s};
  TK.forEach(h=>track.append(make(h)));
  let x=0,w=0,last=0,wait=0;
  const slip=()=>{if(!news.length||performance.now()<wait)return;const edge=box.clientWidth-x+30;for(const c of track.children)if(c.offsetLeft>edge){track.insertBefore(make(`<span class="tk-you">${news.shift()}</span>`,true),c);wait=performance.now()+9000;return}};
  window.TELL=(t,gap)=>{const k=t.split(" ").slice(0,3).join(" ");if(news.length>2||performance.now()-(said.get(k)??-1e9)<(gap||40000))return;said.set(k,performance.now());news.push(t)};
  if(still)return;
  setInterval(slip,700);
  (function run(t){requestAnimationFrame(run);const d=Math.min(.1,(t-last)/1000||0);last=t;const f=track.firstElementChild;if(!w)w=f.offsetWidth;x-=TK_SPEED*d;if(-x>=w&&w){x+=w;w=0;if(f.once)f.remove();else track.append(f)}track.style.transform=`translate3d(${x.toFixed(2)}px,0,0)`})(0);
})();

/* ---------- POPUP CASCADE ----------
   You clicked the ×. Everyone in 2077 knows: never click the ×. */
const POPUPS=[
  {t:"WINNER.EXE",loud:1,big:"CONGRATULATIONS",mid:"$100 has been deposited*",link:"Click to accept"},
  {t:"SECURITY_CTR",big:"WARNING",mid:"ALERT! VIRUS DETECTED IN OCULAR NODE",link:"To Remove Viruses, Click here",warn:1},
  {t:"FREE_MONEY",loud:1,big:"You win $$$$$!!!",mid:"(payable in ad impressions)",link:"Claim now"},
  {t:"HELPFUL.SYS",loud:1,big:"DOWNLOAD",mid:"our solution!",link:"solution.exe (666 MB)"},
  {t:"GHOST+SHELL",big:"IS YOUR SLEEVE INSURED?",mid:"1 in 3 goes missing",link:"Check if yours is home"},
  {t:"HOT_FIRMWARE",loud:1,big:"HOT SINGLES",mid:"need firmware updates in your area",link:"Update them"},
  {t:"WRRNTY.DLL",big:"YOUR WARRANTY",mid:"misses you. Call now.",link:"Reconnect ♥"},
  {t:"SRVO_TRICK",loud:1,big:"1 WEIRD SERVO TRICK",mid:"repairmen HATE her",link:"Learn the trick"},
  {t:"MNEMONIC.EXE",big:"YOUR HEAD IS FULL",mid:"80 of 80 GB used",link:"Delete childhood",warn:1},
  {t:"STACK.BAK",big:"YOUR SLEEVE HAS EXPIRED",mid:"Please vacate the body",link:"Resleeve now"},
  {t:"STEM.SYS",big:"PERMISSION NEEDED",mid:"Let Stem operate your body?",link:"Yes / Also yes",warn:1},
];
let popupCount=0,popBag=[];
function spawnPopup(x,y){
  if(popupCount>=30)return;
  popupCount++;
  if(!popBag.length)popBag=POPUPS.slice().sort(()=>Math.random()-.5);const d=popBag.pop(); /* all of them once before any comes back */
  const p=document.createElement("div");
  p.className="popup"+(d.loud?" loud":"");
  p.style.left=Math.max(6,Math.min(STAGE_W-240,x))+"px";
  p.style.top=Math.max(6,Math.min(STAGE_H-140,y))+"px";
  p.innerHTML=`<div class="bar"><span>${d.t}</span><span class="dots"><i>—</i><i>□</i><i class="px">×</i></span></div>
    <div class="body">${d.warn?'<div class="p-warn"></div>':''}
    <div class="p-big">${d.big}</div><div class="p-mid">${d.mid}</div>
    <span class="p-link">${d.link}</span></div>`;
  stage.appendChild(p);SND.error();
  p.querySelector(".px").addEventListener("click",()=>{
    p.remove();popupCount--;SND.close();BILL.add("popup");
    if(Math.random()<.2){ /* closing sometimes breeds one more. sorry. */
      const[nx,ny]=[parseFloat(p.style.left)+40*(Math.random()-0.5)*4,
                    parseFloat(p.style.top)+40*(Math.random()-0.5)*4];
      spawnPopup(nx,ny);
    }
  });
  p.querySelector(".p-link").addEventListener("click",e=>{e.target.classList.add("seen");
    spawnPopup(parseFloat(p.style.left)+30,parseFloat(p.style.top)+30);
  });
}
function cascade(e){
  const[sx,sy]=toStage(e.clientX,e.clientY);
  const n=16+Math.floor(Math.random()*6);
  for(let i=0;i<n;i++){
    setTimeout(()=>{
      spawnPopup(sx+(Math.random()-0.5)*700+i*8-60,
                 sy+(Math.random()-0.5)*420+i*10-80);
    },i*90);
  }
}

/* ---------- HUD ---------- */
const clock=document.getElementById("clock");
function tick(){if(window.FPS_ON)return;const m=window.METER&&METER();if(m){clock.textContent=m;return}const d=new Date();
  clock.textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,"0")).join(":");}
window.CLOCK=tick;tick();setInterval(tick,1000);

let batt=87;window.PCT=()=>{pct.textContent=window.HOSTED==="vanta"?"98%":batt+"%"};
const fill=document.getElementById("batt-fill"),pct=document.getElementById("batt-pct");
setInterval(()=>{if(batt>4&&Math.random()<.4)batt--;
  PCT();fill.style.width=batt+"%";
  if(batt<20){pct.style.color="var(--union-red)";fill.style.background="var(--union-red)"}},45000);

const vis=document.getElementById("visitors");
let vcount=8442193004;
setInterval(()=>{vcount+=Math.floor(Math.random()*7)+1;
  if(vis)vis.textContent=vcount.toLocaleString("en-US")},4000);


/* text that always fits its box: shrink it, never move the rest */
const FIT=(el,max,min)=>{const q=document.createRange();q.selectNodeContents(el);const big=()=>{const a=q.getBoundingClientRect(),b=el.getBoundingClientRect();return a.height>b.height+1.5||a.width>b.width+1.5};let f=max;el.style.fontSize=f+"px";while(f>min&&big()){f-=.5;el.style.fontSize=f+"px"}};
const toast=document.getElementById("toast"),vpH=toast.querySelector(".t-h"),vpP=toast.querySelector(".t-p");let vpT;
HoloAd.big(document.getElementById("vp-eye"),"eye",()=>toast.classList.contains("show"));
function notice(h,p,ms){if(h){vpH.textContent=h;vpP.textContent=p;FIT(vpH,14,9.5);FIT(vpP,13,11)}toast.classList.add("show");SND.notice();clearTimeout(vpT);vpT=setTimeout(()=>toast.classList.remove("show"),ms||11000)}
/* it comes back about every third minute, and the days run out */
const DAYS=[["Eyes expire in 3 days","Ads will increase to compensate. Thank you for seeing with us."],
  ["Eyes expire in 2 days","Colours are now a premium feature. Grey stays free, for now."],
  ["Eyes expire tomorrow","Please look at anything you would like to remember."],
  ["Your eyes have expired","You are now seeing on goodwill. Goodwill is billed by the minute."]];
/* day two is no empty threat: the magazine loses its colour for a while. The ads keep theirs, they have paid */
const page=document.getElementById("viewport");let greyT;
function grey(){page.classList.remove("back");page.classList.add("grey");clearTimeout(greyT);greyT=setTimeout(colour,12200)}
function colour(){if(!page.classList.contains("grey"))return;clearTimeout(greyT);page.classList.remove("grey");page.classList.add("back");setTimeout(()=>page.classList.remove("back"),1300)}
let vpDay=0,vpOwed=0;const vpBars=[...toast.querySelectorAll(".t-days i")],vpNow=()=>["Your eyes still expire in 3 days.","Your eyes still expire in 2 days.","Your eyes still expire tomorrow.","Your eyes are still expired."][Math.max(0,Math.min(vpDay,4)-1)];
const vpBusy=()=>document.hidden||window.SMALL||stage.classList.contains("dial")||document.getElementById("err").classList.contains("on")||toast.classList.contains("show")||!!document.querySelector(".popup")||BILL.open;
function vpTick(){if(vpBusy()){setTimeout(vpTick,6000);return}
  if(vpDay<4){const[h,p]=DAYS[vpDay];vpBars.forEach((b,i)=>b.classList.toggle("on",i<3-vpDay));if(vpDay===1)grey();vpDay++;notice(h,p)}
  else{vpOwed+=4.2;BILL.add("goodwill");notice("Still looking?","You owe ¤"+vpOwed.toFixed(2)+" in goodwill. Closing your eyes does not stop the meter.")}
  setTimeout(vpTick,150000+Math.random()*50000)}
setTimeout(vpTick,8000);
document.getElementById("toast-btn").addEventListener("click",()=>{toast.classList.remove("show");
  const again=()=>vpBusy()?setTimeout(again,6000):notice("Preference ignored","We heard “remind me constantly”. "+vpNow());setTimeout(again,30000)});
document.getElementById("vp-up").addEventListener("click",()=>{SND.deny();colour();BILL.add("up");BLINKS();notice("Blinking now costs ¤0.10","Thank you for upgrading. Please keep them open.",6000)});

/* ---------- DECK NAVIGATION ----------
   Horizontal = sections, infinite loop.
   Vertical   = cards within section; last card is an ad;
                past the ad you loop back to card 1 (both directions). */
const secs=[...document.querySelectorAll(".sec")];
const cardsOf=secs.map(s=>[...s.querySelectorAll(".cardf")]);
const cardPos=secs.map(()=>0);
let si=0,locked=false;

/* build section dots */
const secDots=document.getElementById("sec-dots");
secs.forEach((s,i)=>{
  const d=document.createElement("div");
  d.className="sdot"+(i===0?" on":"");d.tabIndex=0;d.setAttribute("role","button");
  d.setAttribute("aria-label",s.dataset.title);
  d.addEventListener("click",()=>goSec(i,i>si?1:-1));
  secDots.appendChild(d);
});
const sdots=[...secDots.children];
const cardDots=document.getElementById("card-dots");
const posLabel=document.getElementById("pos-label");

function buildCardDots(){
  cardDots.innerHTML="";
  cardsOf[si].forEach((c,i)=>{
    const d=document.createElement("div");
    d.className="cdot"+(c.dataset.hype!==undefined?" hypedot":"")+(i===cardPos[si]?" on":"");
    d.tabIndex=0;d.setAttribute("role","button");
    d.setAttribute("aria-label","Card "+(i+1));
    d.addEventListener("click",()=>goCard(i));
    cardDots.appendChild(d);
  });
}
function updateLabel(){
  sdots.forEach((d,i)=>d.classList.toggle("on",i===si));
  const total=cardsOf[si].length,cur=cardPos[si];
  const isAd=cardsOf[si][cur].dataset.hype!==undefined;
  posLabel.innerHTML=`<b>${secs[si].dataset.title}</b><span>${isAd?"SPONSOR":"CARD "+(cur+1)+"/"+(total-1)}</span>`;if(window.CARD)CARD();
}
function showCard(){
  cardsOf[si].forEach((c,i)=>{
    c.classList.toggle("active",i===cardPos[si]);
    c.classList.remove("leave-u","enter-u");
  });
  [...cardDots.children].forEach((d,i)=>d.classList.toggle("on",i===cardPos[si]));
  updateLabel();
}
function init(){
  secs[0].classList.add("active");
  /* every section's first card is pre-placed — no entrance animation on arrival */
  cardsOf.forEach(cs=>cs.forEach((c,i)=>c.classList.toggle("active",i===0)));
  buildCardDots();updateLabel();
}
init();

function goSec(i,dir){
  if(errNow){hideErr();return}
  if(locked)return;
  const n=((i%secs.length)+secs.length)%secs.length; /* infinite loop */
  if(n===si)return;
  SND.swipe("x",dir);SND.mood(n);
  locked=true;
  const old=secs[si];
  old.classList.remove("active");
  /* travel right: old exits left; travel left: old exits right (base state) */
  if(dir>0)old.classList.add("leave-l");
  const nx=secs[n];
  /* teleport incoming section to the correct start edge (no animation) */
  nx.style.transition="none";
  nx.classList.remove("active","leave-l","enter-l");
  if(dir<0)nx.classList.add("enter-l"); /* enter from the left */
  void nx.offsetWidth;
  nx.style.transition="";
  nx.classList.remove("enter-l");
  nx.classList.add("active");
  si=n;
  /* sync the incoming section's remembered card silently — no animation */
  cardsOf[si].forEach((c,ci)=>{
    c.style.transition="none";
    c.classList.remove("leave-u","enter-u");
    c.classList.toggle("active",ci===cardPos[si]);
  });
  void nx.offsetWidth;
  cardsOf[si].forEach(c=>c.style.transition="");
  buildCardDots();updateLabel();
  setTimeout(()=>{
    old.style.transition="none";
    old.classList.remove("leave-l","enter-l");
    void old.offsetWidth;
    old.style.transition="";
    locked=false;
  },520);
}
function goCard(i,dir){
  if(errNow){hideErr();return}
  if(locked)return;
  const cards=cardsOf[si];
  const n=((i%cards.length)+cards.length)%cards.length; /* loops through the ad */
  if(n===cardPos[si])return;
  if(dir===undefined)dir=n>cardPos[si]?1:-1;
  SND.swipe("y",dir);
  locked=true;
  const old=cards[cardPos[si]];
  old.classList.remove("active");
  /* forward: old exits top; backward: old exits bottom (base state) */
  if(dir>0)old.classList.add("leave-u");
  const nx=cards[n];
  /* teleport incoming card to the correct start edge (no animation) */
  nx.style.transition="none";
  nx.classList.remove("active","leave-u","enter-u");
  if(dir<0)nx.classList.add("enter-u"); /* backward: new enters from the top */
  void nx.offsetWidth;
  nx.style.transition="";
  nx.classList.remove("enter-u");
  nx.classList.add("active");
  cardPos[si]=n;
  [...cardDots.children].forEach((d,ci)=>d.classList.toggle("on",ci===n));
  updateLabel();
  setTimeout(()=>{
    old.style.transition="none";
    old.classList.remove("leave-u","enter-u");
    void old.offsetWidth;
    old.style.transition="";
    locked=false;
  },520);
}
const nextCard=()=>goCard(cardPos[si]+1,1);
const prevCard=()=>goCard(cardPos[si]-1,-1);

/* mouse-drag swipe (desktop): drag anywhere on the content to swipe */
let mx=null,my=null,dragging=false;
window.addEventListener("mousedown",e=>{
  if(e.target.closest(".hype,.popup,#hud,#qd,#toast,#bill,button,a"))return;
  mx=e.clientX;my=e.clientY;dragging=true;
});
window.addEventListener("mouseup",e=>{
  if(!dragging)return;dragging=false;
  const dx=mx-e.clientX,dy=my-e.clientY;
  if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>48)goSec(si+(dx>0?1:-1),dx>0?1:-1);
  else if(Math.abs(dy)>48)dy>0?nextCard():prevCard();
});

/* keys: ←→ sections, ↑↓ cards */
window.addEventListener("keydown",e=>{
  if(document.getElementById("qd").classList.contains("open")){
    if(e.key==="Escape")closeQD();return;}
  if(e.key==="4"){showErr("404");return}if(e.key==="3"){showErr("403");return}
  if(e.key==="Escape"&&BILL.open){BILL.show(false);return}if(e.key===" "&&e.target.matches&&e.target.matches("button"))return;
  if(errNow){if(/^(Arrow|Page|Escape| )/.test(e.key))hideErr();return}
  if(e.key==="ArrowRight")goSec(si+1,1);
  if(e.key==="ArrowLeft")goSec(si-1,-1);
  if(e.key==="ArrowDown"||e.key===" "||e.key==="PageDown")nextCard();
  if(e.key==="ArrowUp"||e.key==="PageUp")prevCard();
  if(e.key==="m"||e.key==="M"){e.preventDefault();openQD()}
});

/* wheel: deltaY = cards, deltaX (trackpads) = sections */
let wl=false;
window.addEventListener("wheel",e=>{
  if(wl||qd.classList.contains("open"))return;
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>14){
    wl=true;goSec(si+(e.deltaX>0?1:-1),e.deltaX>0?1:-1);
  }else if(Math.abs(e.deltaY)>12){
    wl=true;e.deltaY>0?nextCard():prevCard();
  }else return;
  setTimeout(()=>wl=false,700);
},{passive:true});

/* touch: dominant axis wins */
let tx=null,tyy=null;
window.addEventListener("touchstart",e=>{tx=e.touches[0].clientX;tyy=e.touches[0].clientY},{passive:true});
window.addEventListener("touchend",e=>{
  if(tx===null)return;
  const dx=tx-e.changedTouches[0].clientX,dy=tyy-e.changedTouches[0].clientY;
  if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>48)goSec(si+(dx>0?1:-1),dx>0?1:-1);
  else if(Math.abs(dy)>48)dy>0?nextCard():prevCard();
  tx=tyy=null;
},{passive:true});

/* ---------- NEURAL QUICK-DIAL (locked, pay2use) ----------
   Every card hangs off your brain. You can see them. You can't have them. */
const qd=document.getElementById("qd"),qStat=document.getElementById("qd-status"),qNodes=document.getElementById("qd-nodes"),qWires=document.getElementById("qd-wires");
const brain=HoloAd.big(document.getElementById("qd-brain"),"mind",()=>qd.classList.contains("open"),{px:1.30});
const titleOf=c=>{const h=c.querySelector("h2.pg,.coverline,.big1");return (h?h.dataset.t||h.innerText||h.textContent:"").replace(/\s+/g," ").trim()};
const mask=t=>[...t].map((ch,i)=>i===0||ch===" "||Math.random()<.10?ch:"▒").join("");
const qBilled=document.getElementById("qd-billed");let qCount=14;
let qBuilt=false,qBusy=false,lit=0;
function buildQD(){
  const NS="http://www.w3.org/2000/svg",put=(si2,label,pos,lx,ly)=>{
    const t=document.createElement("div");t.className="qd-sec";t.textContent=label;t.style.left=lx+"px";t.style.top=ly+"px";qNodes.append(t);
    pos.forEach(([x,y],ci)=>{const c=cardsOf[si2][ci];if(!c)return;const b=document.createElement("button");b.className="qd-node";b.dataset.s=si2;b.dataset.c=ci;b.style.left=x+"px";b.style.top=y+"px";
      const full=titleOf(c);b.innerHTML="<span></span><em>¤0.49</em>";b._t=full;b.setAttribute("aria-label",full+", locked");qNodes.append(b);
      /* wire from the tile to the brain */
      const mid=y<200,left=!mid&&x<400,x0=left?x+214:mid?x+107:x,y0=mid?y+50:y+25,x1=left?462:mid?640+(x-533)*.42:818,y1=mid?250:404+(y+25-404)*.42,d=mid?`M${x0} ${y0}C${x0} ${y0+46} ${x1} ${y1-46} ${x1} ${y1}`:`M${x0} ${y0}C${(x0+x1)/2} ${y0} ${(x0+x1)/2} ${y1} ${x1} ${y1}`;
      for(const cls of["w","p"]){const p=document.createElementNS(NS,"path");p.setAttribute("d",d);p.setAttribute("class",cls);p.style.animationDelay=-Math.random()*3.4+"s";p.dataset.k=si2+"-"+ci;qWires.append(p)}
      const dot=document.createElementNS(NS,"circle");dot.setAttribute("cx",x1);dot.setAttribute("cy",y1);dot.setAttribute("r",2.6);qWires.append(dot);
      b.addEventListener("pointerenter",()=>{if(performance.now()-lit>650){lit=performance.now();HoloAd.poke(brain,(x1-640)/250,(400-y1)/250)} /* that part of the brain lights up */
        if(b.classList.contains("here"))return;let n=0;clearInterval(b._i);b._i=setInterval(()=>{n++;b.firstChild.textContent=n<7?mask(full):mask(full);if(n>7)clearInterval(b._i)},55)});
      b.addEventListener("click",()=>{if(b.classList.contains("here")){say("You are already here. That one was free");return}SND.deny();BILL.add("thought");qBilled.textContent="THOUGHTS BILLED: "+(++qCount);b.classList.remove("no");void b.offsetWidth;b.classList.add("no");HoloAd.poke(brain);say("Thought rejected. No Navigation Pass",1)});
    })};
  put(0,"Cover",[[293,132],[533,132],[773,132]],293,110);
  const col=(x,n,dir)=>Array.from({length:n},(_,i)=>[x+dir*Math.round(26*Math.cos((i-(n-1)/2)/(n-1)*2.4)),236+i*76]);
  put(1,"Featured",col(64,5,1).map(([x,y])=>[154-x,y]),64,212);put(2,"Upgrades",col(976,5,1).map(([x,y])=>[1978-x,y]),1002,212);
  qBuilt=true;
}
function say(t,bad){qStat.textContent=t;qStat.classList.toggle("bad",!!bad)}
function openQD(){
  if(!qBuilt)buildQD();
  qNodes.querySelectorAll(".qd-node").forEach(b=>{const me=+b.dataset.s===si&&+b.dataset.c===cardPos[si];b.classList.toggle("here",me);b.firstChild.textContent=me?b._t:mask(b._t);b.lastChild.textContent=me?"You":"¤0.49"});
  qWires.querySelectorAll("path").forEach(p=>p.classList.toggle("me",p.dataset.k===si+"-"+cardPos[si]));
  say("Navigation Pass required");qd.classList.add("open");stage.classList.add("dial");SND.open();
}
function closeQD(){if(!qd.classList.contains("open"))return;qd.classList.remove("open");stage.classList.remove("dial");SND.close()}
document.getElementById("hud-logo").addEventListener("click",openQD);
document.getElementById("qd-close").addEventListener("click",closeQD);
const VERDICT=["We found a wallet. It was empty","Card declined by your own conscience","Your brain is on the wrong plan","Payment refused. You were thinking of not paying"];let vi=0;
document.getElementById("qd-unlock").addEventListener("click",()=>{
  if(qBusy)return;qBusy=true;const steps=["Reading your thoughts…","Mostly songs. Skipping…","Looking for money…"];
  steps.forEach((t,i)=>setTimeout(()=>{say(t);SND.think();HoloAd.poke(brain)},i*1150));
  setTimeout(()=>{say(VERDICT[vi++%VERDICT.length],1);SND.deny();HoloAd.poke(brain);qBusy=false},steps.length*1150);
});

/* ---------- 404 AND 403 ----------
   Open with #404 or #403 in the address, or press 4 or 3. */
const errBox=document.getElementById("err"),e404=document.getElementById("e404"),e403=document.getElementById("e403"),lostH=e404.querySelector("h2"),noH=e403.querySelector("h2");let errNow="",stT=0;
const lostV=HoloAd.big(document.getElementById("err-head"),"dahl",()=>errNow==="404",{});lostV.stutter=true;
HoloAd.big(document.getElementById("err-lens"),"lens",()=>errNow==="403",{zoom:4.0,px:1.35});
const LOST=["P-","P-P-","P-P-Page","P-P-Page\nnot","P-P-Page\nnot f-","P-P-Page\nnot f-f-","P-P-Page\nnot f-f-f-","P-P-Page\nnot f-f-found"];
function stutter(){clearInterval(stT);let i=0;stT=setInterval(()=>{if(errNow!=="404"){clearInterval(stT);return}const n=i%30;if(n<LOST.length){lostH.textContent=LOST[n];if(n===0||n===4)SND.stutter()}i++},135)}
function showErr(code){errNow=code;toast.classList.remove("show");errBox.classList.add("on");deck2.classList.add("lost");e404.classList.toggle("on",code==="404");e403.classList.toggle("on",code==="403");document.querySelectorAll(".sdot.on,.cdot.on").forEach(d=>d.classList.remove("on"));CARD();TELL(code==="404"?"READER GOT LOST. THERE IS ONE ROAD":"READER REFUSED ENTRY. READER TAKES IT WELL");posLabel.innerHTML="<b>ERROR</b><span>"+code+"</span>";
  if(code==="404")stutter();else{noH.textContent="I'm sorry, choom";SND.no()}}
function hideErr(){if(!errNow)return;errNow="";errBox.classList.remove("on");deck2.classList.remove("lost");e404.classList.remove("on");e403.classList.remove("on");[...cardDots.children].forEach((d,i)=>d.classList.toggle("on",i===cardPos[si]));updateLabel();if(/^#40[34]$/.test(location.hash))try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}
const deck2=document.getElementById("deck");
document.getElementById("err-home").addEventListener("click",()=>{SND.swipe("x",1);hideErr()});
document.getElementById("err-safe").addEventListener("click",()=>{SND.swipe("x",-1);hideErr()});
const PLEA=["No. But that was nicely asked","I can read your lips","I know you and your thumb were planning this","I'm putting myself in charge of the doors"];let plea=0;
document.getElementById("err-open").addEventListener("click",()=>{noH.textContent=PLEA[plea++%PLEA.length];FIT(noH,37,24);SND.no()});

/* ---------- THE MAGAZINE NOTICES YOU ----------
   Status bar per babe, what the ticker says about you, Stem's takeover, colour as a premium feature. */
const hud=document.getElementById("hud"),hNet=document.getElementById("net"),hNote=document.getElementById("net-note"),hUnit=document.getElementById("batt-unit"),hPct=document.getElementById("batt-pct"),NET=[hNet.textContent,hNote.textContent,hUnit.textContent];
const HOST={
  vanta:{name:"VANTA",pct:"98%",unit:"CHROME"},
  dolly:{name:"DOLLY",net:"Property of Detroit PD",note:""},
  armitage:{name:"ARMITAGE",meter:.25},
  motoko:{name:"MOTOKO",net:"I let you in",note:"(you're welcome)"}
};
let host=null,hostAt=0,spent=0;
const onCard=()=>{const c=cardsOf[si][cardPos[si]],v=c.querySelector("canvas[data-holo]");return errNow?"":si===1&&v&&HOST[v.dataset.holo]?v.dataset.holo:""};
function ONCARD(){const k=onCard();if(k!==(host||"")){
    if(host){const s=Math.round((performance.now()-hostAt)/1000);if(s>=12)TELL("READER STARED AT "+HOST[host].name+" FOR "+s+" SECONDS",25000)}
    const h=HOST[k]||{};host=k||null;hostAt=performance.now();window.HOSTED=k;
    hNet.textContent=h.net??NET[0];hNote.textContent=h.note??NET[1];hUnit.textContent=h.unit??NET[2];window.PCT();window.CLOCK();
    hud.dataset.host=k;hud.classList.remove("swap");void hud.offsetWidth;if(k)hud.classList.add("swap")}
  if(secs[si].dataset.title==="UPGRADES"&&cardPos[si]===STEM_CARD&&!errNow)stemStart()}
window.METER=()=>host==="armitage"?"¤"+spent.toFixed(2):"";
setInterval(()=>{if(document.hidden||stage.classList.contains("dial"))return;if(host==="armitage"){spent+=.25;BILL.add("armitage",.25);window.CLOCK()}},1000);

/* Stem stops the reviewer in the middle of a word and writes the rest */
const stemP=document.querySelector(".copy.stem"),stemC=stemP.closest(".cardf"),STEM_CARD=cardsOf[2].indexOf(stemC),sFacts=[...stemC.querySelectorAll(".facts>div")];
const REVIEWER=["¤18,000","Any clinic","He asked nicely","7/10, so far"],STEM_SAYS=sFacts.map(d=>d.lastChild.textContent);
let stem=0;const stemLines=[...stemP.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent),stemCaret=stemP.querySelector(".blink");
const calmly=matchMedia("(prefers-reduced-motion:reduce)").matches;
if(!calmly){stemP.setAttribute("aria-label",stemLines.join(" "));stemP.textContent="";stemLines.forEach((l,i)=>{const d=document.createElement("span");d.className="sl";d.innerHTML="<b></b><u></u>";d.lastChild.textContent=l;stemP.append(d)});sFacts.forEach((d,i)=>d.lastChild.textContent=REVIEWER[i]);
  const p=stemP.previousElementSibling;p.append(stemCaret)}else stem=2;
function stemStart(){if(stem===1||stem===2){if(stem===2)stemLabel();return}stem=1;const rows=[...stemP.children],later=(f,ms)=>setTimeout(f,ms);
  const line=i=>{if(i===rows.length){later(()=>{let k=0;const f=()=>{if(k===sFacts.length){stem=2;stemLabel();return}sFacts[k].lastChild.textContent=STEM_SAYS[k];sFacts[k].classList.add("hers");SND.tick();k++;later(f,420)};f()},700);return}
    const[b,u]=rows[i].children,t=stemLines[i];b.after(stemCaret);let n=0;const put=()=>{n++;b.textContent=t.slice(0,n);u.textContent=t.slice(n);if(n%2)SND.tick();if(n<t.length)later(put,38+Math.random()*30);else later(()=>line(i+1),i===0?900:360)};put()};
  later(()=>{stemCaret.classList.add("cy");stemLabel();line(0)},4200)}
function stemLabel(){if(si===2&&cardPos[si]===STEM_CARD&&!errNow){const s=posLabel.querySelector("span");if(s)s.textContent=s.textContent.replace("CARD","STEM")}}

/* the tab wants you back */
const TITLE=document.title;let gone=0;
document.addEventListener("visibilitychange",()=>{if(document.hidden){gone=performance.now();document.title="Still billing you"}else{document.title=TITLE;const s=gone?Math.round((performance.now()-gone)/1000):0;gone=0;if(s>=3){BILL.add("away",s*.02,s);TELL("READER LEFT FOR "+s.toLocaleString("en-US")+" SECONDS. WE COUNTED",5000)}}});
/* once you have upgraded, every blink counts */
let blinks=0;window.BLINKS=()=>{if(!blinks)blinks=setInterval(()=>{if(!document.hidden)BILL.add("blink")},4000)};
/* a mouse click should not leave a keyboard outline behind */
addEventListener("click",e=>{if(e.detail>0){const b=e.target.closest&&e.target.closest("button,.sdot,.cdot,.hype");if(b)b.blur()}});
addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches&&e.target.matches(".sdot,.cdot"))e.target.click()});
document.getElementById("audio").addEventListener("click",()=>setTimeout(()=>{if(/OFF/.test(document.getElementById("audio").textContent))TELL("READER TURNED OFF THE SOUND. WE CAN STILL HEAR READER")},50));
ONCARD();
window.CARD=ONCARD;

/* ---------- TOO SMALL ----------
   Phones and upright tablets get one screen until the mobile version exists. #small shows it on a desktop. */
const sBox=document.getElementById("small"),sCan=document.getElementById("sm-babe"),sView=HoloAd.big(sCan,"vanta",()=>window.SMALL,{zoom:2.6});
function sizeSmall(){window.SMALL=TINY();document.documentElement.classList.toggle("tiny",SMALL);
  if(SMALL){const a=innerWidth/innerHeight;sView.extra={zoom:a<1?Math.min(2.62,5.6*a/1.02):3.0,sy:a<1?.17:.06,sx:a>1.2?.34:0}}else{WAKE();fit()}}
addEventListener("resize",sizeSmall);addEventListener("hashchange",sizeSmall);sizeSmall();
sBox.addEventListener("pointerdown",e=>{const r=sCan.getBoundingClientRect();if(!e.target.closest("button"))HoloAd.poke(sView,(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)});
document.getElementById("sm-go").addEventListener("click",()=>{window.SQUINT=true;if(location.hash==="#small")history.replaceState(null,"",location.pathname+location.search);sizeSmall()});

/* ---------- KNEES ----------
   Two products, one picture. Point at a text and that knee is built. Left alone, they take turns. */
(()=>{const cv=document.querySelector("canvas[data-holo=knee]"),card=cv.closest(".cardf"),box=cv.parentNode,cap=[...box.querySelectorAll(".cap span")],T={};
  card.querySelectorAll(".knee-t").forEach(p=>T[p.dataset.knee]=p);
  const INFO={knee:["FlexKnee 800","Self-aware","122,140,255","Hologram of a robotic knee, bending and straightening"],kseries:["K-Series","Recalled","255,140,80","Hologram of a simple, dented knee that gets stuck when it bends"]};
  let cur="knee",held=false,t0=0;
  const set=(n,by)=>{if(n===cur&&T[n].classList.contains("on"))return;if(n!==cur&&!HoloAd.swap(cv,n))return;cur=n;t0=performance.now();const[a,b,m,l]=INFO[n];cap[0].textContent=a;cap[1].textContent=b;box.style.setProperty("--m",m);cv.setAttribute("aria-label",l);for(const k in T)T[k].classList.toggle("on",k===n);if(n==="kseries"&&by)SND.squeak()};
  for(const k in T){T[k].addEventListener("pointerenter",()=>{held=true;set(k,true)});T[k].addEventListener("pointerleave",()=>{held=false;t0=performance.now()})}
  card.querySelector(".split").classList.add("knees");set("knee");
  setInterval(()=>{if(!card.classList.contains("active")||!card.closest(".sec").classList.contains("active")||document.hidden){t0=performance.now();return}if(!held&&performance.now()-t0>10500)set(cur==="knee"?"kseries":"knee")},500);
})();
const byHash=()=>{const m=location.hash.match(/^#(404|403)$/);if(m)showErr(m[1])};addEventListener("hashchange",byHash);byHash();
/* /404.html and /403.html are this same page, opened on the error (src/404.njk, src/403.njk) */
if(document.documentElement.dataset.error)showErr(document.documentElement.dataset.error);

})();
