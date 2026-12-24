/* The ads: which one goes where, buffering, answers. */
(function(){
"use strict";
const CY=window.CY,{stage,FIT}=CY;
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
  el.querySelector(".hype-x").addEventListener("click",e=>{e.stopPropagation();if(s.ad)TELL("READER CLOSED AN AD. "+COMPANIES[s.ad.co].name.toUpperCase()+" ▲4%");CY.cascade(e)});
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
})();
