/* The ads: which one goes where, buffering, answers. */
(function(){
"use strict";
const CY=window.CY,{stage,FIT}=CY;
/* ---------- AD SYSTEM (perimeter) ---------- */
const ACS_LOGO=`<svg xmlns="http://www.w3.org/2000/svg" class="acs-logo" aria-hidden="true" viewBox="0 0 339.4 339.4" enable-background="new 0 0 339.359 339.359" xml:space="preserve"><path fill="#FF7800" d="M240 0H99.4L0 99.4v140.6l99.4 99.4h140.6l63.5-63.5v63.5h35.9v-99.4V169.7 99.4L240 0zM302.2 224.6l-77.6 77.6H114.8l-77.6-77.6V114.8l77.6-77.6h109.7l77.6 77.6v54.9V224.6z"/><polygon fill="#FF7800" points="207 259.8 132.3 259.8 79.5 207 79.5 132.3 132.3 79.5 207 79.5 259.8 132.3 295.2 117.7 221.7 44.2 117.7 44.2 44.2 117.7 44.2 221.7 117.7 295.2 221.7 295.2 295.2 221.7 259.8 207 "/><polygon fill="#FF7800" points="175.4 150.8 175.3 150.8 120.9 150.8 142.7 128.3 149.6 121.3 189.7 121.3 204.1 86.7 135.3 86.7 113.7 108.3 86.7 134.9 86.7 150.8 86.7 186.2 86.7 188.6 164.6 188.6 164.6 188.6 219.1 188.6 197.3 211.1 190.3 218 150.3 218 135.9 252.7 204.7 252.7 226.3 231.1 253.3 204.5 253.3 188.6 253.3 153.2 253.3 150.8 "/></svg>`;
/* companies and ads: src/_data/cybabes/companies.json and ads.json. Every ad has one format only.
   co = company, fmt = wide or tall, lay = layout, h = headline, s = line, cta = button, re = what it answers, ok = what the button says then */
const COMPANIES=DATA.companies,WORDS=DATA.interface.ad,BUF=DATA.interface.buffering;
const ADS=DATA.ads.map(a=>({co:a.company,fmt:a.format,lay:a.layout,h:a.headline,s:a.line,cta:a.button,re:a.reply,ok:a.buttonReply,mq:a.marquee,bill:a.bill}));
function adHTML(a){
  return `<div class="hype-inner">${a.co==="acs"?ACS_LOGO:""}<div class="hype-co${COMPANIES[a.co].name.length>18?" long":""}">${COMPANIES[a.co].name}</div><div class="hype-copy"><div class="hype-h1">${a.h}</div><div class="hype-h2">${a.s}</div><div class="hype-h1 hype-re" aria-hidden="true">${a.re}</div></div><div class="hype-cta${a.cta.length>18?" long":""}">${a.cta}</div></div>`+
    (a.mq?`<div class="hype-marquee"><span>${a.mq.repeat(2)}</span></div>`:"");
}
/* between two ads a slot thinks about you for a while */
const GAPS=BUF.thoughts,money=v=>v.toFixed(2);
function gapHTML(){
  if(Math.random()<.3)return `<div class="hype-inner" data-owe="1"><div class="hype-co">${BUF.rent.name}</div><div class="hype-h1">${BUF.rent.title}</div><div class="buf"><i></i></div><div class="hype-h2">${SAY(BUF.rent.owe,{amount:money(.05)})}</div></div>`;
  return `<div class="hype-inner"><div class="hype-co">${BUF.name}</div><div class="hype-h1">${GAPS[Math.floor(Math.random()*GAPS.length)]}</div><div class="buf"><i></i></div><div class="hype-h2">${SAY(BUF.skip,{seconds:5})}</div></div>`;
}
function think(s){
  s.busy=true;HoloAd.drop(s.holo);SND.dust();
  setTimeout(()=>{
    s.ad=null;s.el.className="hype "+s.fmt+" gap";const c=s.el.querySelector(".hype-content");c.innerHTML=gapHTML();HoloAd.load(s.holo);
    /* the countdown counts the wrong way */
    const box=c.firstElementChild,line=c.querySelector(".hype-h2"),owe=box.dataset.owe;let n=owe?1:5;const t=setInterval(()=>{n++;if(owe)BILL.add("gap");line.textContent=owe?SAY(BUF.rent.owe,{amount:money(n*.05)}):SAY(BUF.skip,{seconds:n})},900);
    /* an auction: grey while they bid, then the box slowly takes the winner's colour */
    setTimeout(()=>{s.next=pickAd(s);const co=s.next.co,a=[138,142,158],b=COMPANIES[co].colour,t0=performance.now();HoloAd.bid(s.holo,co);
      const who=c.querySelector(".hype-co");if(who&&!owe){who.textContent=BUF.sold}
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
function showAd(s){s.ad=s.next||pickAd(s);s.next=null;s.el.style.removeProperty("--g");paint(s,COMPANIES[s.ad.co].class,adHTML(s.ad));s.el.dataset.co=s.ad.co;s.busy=false;HoloAd.show(s.holo,s.ad.co,s.ad.lay,s.fmt);const b=s.el.getBoundingClientRect(),q=stage.getBoundingClientRect();SND.land(s.ad.co,((b.left+b.width/2-q.left)/q.width*2-1)*.75)}
/* click an ad and it answers back */
function reply(s){if(s.busy||!s.ad)return;s.busy=true;const a=s.ad;for(const id of a.bill||[])BILL.add(id);SND.jingle(a.co);HoloAd.poke(s.holo);const re=s.el.querySelector(".hype-re"),cta=s.el.querySelector(".hype-cta");re.style.fontSize="";FIT(re,parseFloat(getComputedStyle(re).fontSize),8.5);{const c=getComputedStyle(cta);[cta.style.width,cta.style.height]=[c.width,c.height]}s.el.classList.add("told");re.removeAttribute("aria-hidden");cta.textContent=a.ok;FIT(cta,parseFloat(getComputedStyle(cta).fontSize),7);
  setTimeout(()=>{if(s.ad===a&&s.busy){s.busy=false;paint(s,COMPANIES[a.co].class,adHTML(a))}},2800)}
function makeSlot(container,fmt){
  const el=document.createElement("div");
  el.tabIndex=0;
  el.innerHTML=`<div class="hype-body"><span class="hype-tag">${WORDS.tag}</span><span class="hype-x" role="button" aria-label="${WORDS.close}">×</span><div class="hype-content"></div></div>`;
  container.appendChild(el);
  const s={el,fmt,ad:null,holo:HoloAd.attach(el.querySelector(".hype-body"))};
  slots.push(s);showAd(s);
  el.querySelector(".hype-x").addEventListener("click",e=>{e.stopPropagation();if(s.ad)TELL(SAY(DATA.ticker.reader.closedAd,{company:COMPANIES[s.ad.co].name.toUpperCase()}));CY.cascade(e)});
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
