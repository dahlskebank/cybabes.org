/* Turning pages: three sections sideways, cards up and down, both endless. Keys, wheel, drag, touch. */
(function(){
"use strict";
const CY=window.CY;
/* ---------- DECK NAVIGATION ----------
   Horizontal = sections, infinite loop.
   Vertical   = cards within section; last card is an ad;
                past the ad you loop back to card 1 (both directions). */
const secs=[...document.querySelectorAll(".sec")];
const cardsOf=secs.map(s=>[...s.querySelectorAll(".cardf")]);
const cardPos=secs.map(()=>0);
CY.si=0;let locked=false;const BAR=DATA.interface.statusBar;

/* build section dots */
const secDots=document.getElementById("sec-dots");
secs.forEach((s,i)=>{
  const d=document.createElement("div");
  d.className="sdot"+(i===0?" on":"");d.tabIndex=0;d.setAttribute("role","button");
  d.setAttribute("aria-label",s.dataset.title);
  d.addEventListener("click",()=>goSec(i,i>CY.si?1:-1));
  secDots.appendChild(d);
});
const sdots=[...secDots.children];
const cardDots=document.getElementById("card-dots");
const posLabel=document.getElementById("pos-label");

function buildCardDots(){
  cardDots.innerHTML="";
  cardsOf[CY.si].forEach((c,i)=>{
    const d=document.createElement("div");
    d.className="cdot"+(c.dataset.hype!==undefined?" hypedot":"")+(i===cardPos[CY.si]?" on":"");
    d.tabIndex=0;d.setAttribute("role","button");
    d.setAttribute("aria-label",SAY(BAR.labels.card,{number:i+1}));
    d.addEventListener("click",()=>goCard(i));
    cardDots.appendChild(d);
  });
}
function updateLabel(){
  sdots.forEach((d,i)=>d.classList.toggle("on",i===CY.si));
  const total=cardsOf[CY.si].length,cur=cardPos[CY.si];
  const isAd=cardsOf[CY.si][cur].dataset.hype!==undefined;
  posLabel.innerHTML=`<b>${secs[CY.si].dataset.title}</b><span>${isAd?BAR.sponsor:BAR.card+" "+(cur+1)+"/"+(total-1)}</span>`;if(window.CARD)CARD();
}
function showCard(){
  cardsOf[CY.si].forEach((c,i)=>{
    c.classList.toggle("active",i===cardPos[CY.si]);
    c.classList.remove("leave-u","enter-u");
  });
  [...cardDots.children].forEach((d,i)=>d.classList.toggle("on",i===cardPos[CY.si]));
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
  if(CY.errNow){CY.hideErr();return}
  if(locked)return;
  const n=((i%secs.length)+secs.length)%secs.length; /* infinite loop */
  if(n===CY.si)return;
  SND.swipe("x",dir);SND.mood(n);if(window.CITY)CITY.turn(dir);
  locked=true;
  const old=secs[CY.si];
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
  CY.si=n;
  /* sync the incoming section's remembered card silently — no animation */
  cardsOf[CY.si].forEach((c,ci)=>{
    c.style.transition="none";
    c.classList.remove("leave-u","enter-u");
    c.classList.toggle("active",ci===cardPos[CY.si]);
  });
  void nx.offsetWidth;
  cardsOf[CY.si].forEach(c=>c.style.transition="");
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
  if(CY.errNow){CY.hideErr();return}
  if(locked)return;
  const cards=cardsOf[CY.si];
  const n=((i%cards.length)+cards.length)%cards.length; /* loops through the ad */
  if(n===cardPos[CY.si])return;
  if(dir===undefined)dir=n>cardPos[CY.si]?1:-1;
  SND.swipe("y",dir);if(window.CITY)CITY.nod(dir);
  locked=true;
  const old=cards[cardPos[CY.si]];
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
  cardPos[CY.si]=n;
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
const nextCard=()=>goCard(cardPos[CY.si]+1,1);
const prevCard=()=>goCard(cardPos[CY.si]-1,-1);

/* mouse-drag swipe (desktop): drag anywhere on the content to swipe */
let mx=null,my=null,dragging=false;
window.addEventListener("mousedown",e=>{
  if(e.target.closest(".hype,.popup,#hud,#qd,#joi,#toast,#bill,button,a"))return;
  mx=e.clientX;my=e.clientY;dragging=true;
});
window.addEventListener("mouseup",e=>{
  if(!dragging)return;dragging=false;
  const dx=mx-e.clientX,dy=my-e.clientY;
  if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>48)goSec(CY.si+(dx>0?1:-1),dx>0?1:-1);
  else if(Math.abs(dy)>48)dy>0?nextCard():prevCard();
});

/* keys: ←→ sections, ↑↓ cards */
window.addEventListener("keydown",e=>{
  if(document.getElementById("qd").classList.contains("open")){
    if(e.key==="Escape")CY.closeQD();return;}
  if(CY.legalOpen()){if(e.key==="Escape")CY.closeLegal();return}
  if(e.key==="4"){CY.showErr("404");return}if(e.key==="3"){CY.showErr("403");return}
  if(e.key==="Escape"&&BILL.open){BILL.show(false);return}if(e.key===" "&&e.target.matches&&e.target.matches("button"))return;
  if(CY.errNow){if(/^(Arrow|Page|Escape| )/.test(e.key))CY.hideErr();return}
  if(e.key==="ArrowRight")goSec(CY.si+1,1);
  if(e.key==="ArrowLeft")goSec(CY.si-1,-1);
  if(e.key==="ArrowDown"||e.key===" "||e.key==="PageDown")nextCard();
  if(e.key==="ArrowUp"||e.key==="PageUp")prevCard();
  if(e.key==="m"||e.key==="M"){e.preventDefault();CY.openQD()}
});

/* wheel: deltaY = cards, deltaX (trackpads) = sections */
let wl=false;
window.addEventListener("wheel",e=>{
  if(wl||CY.qd.classList.contains("open")||CY.legalOpen())return;
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>14){
    wl=true;goSec(CY.si+(e.deltaX>0?1:-1),e.deltaX>0?1:-1);
  }else if(Math.abs(e.deltaY)>12){
    wl=true;e.deltaY>0?nextCard():prevCard();
  }else return;
  setTimeout(()=>wl=false,700);
},{passive:true});

/* touch: dominant axis wins */
let tx=null,tyy=null;
window.addEventListener("touchstart",e=>{tx=e.touches[0].clientX;tyy=e.touches[0].clientY},{passive:true});
window.addEventListener("touchend",e=>{
  if(tx===null||CY.legalOpen())return;
  const dx=tx-e.changedTouches[0].clientX,dy=tyy-e.changedTouches[0].clientY;
  if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>48)goSec(CY.si+(dx>0?1:-1),dx>0?1:-1);
  else if(Math.abs(dy)>48)dy>0?nextCard():prevCard();
  tx=tyy=null;
},{passive:true});
Object.assign(CY,{cardsOf,cardPos,posLabel,cardDots,updateLabel});
})();
