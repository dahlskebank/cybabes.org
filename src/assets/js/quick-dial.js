/* The Neural Quick-Dial: every card hangs off your brain. */
(function(){
"use strict";
const CY=window.CY,{stage,cardsOf,cardPos}=CY;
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
  qNodes.querySelectorAll(".qd-node").forEach(b=>{const me=+b.dataset.s===CY.si&&+b.dataset.c===cardPos[CY.si];b.classList.toggle("here",me);b.firstChild.textContent=me?b._t:mask(b._t);b.lastChild.textContent=me?"You":"¤0.49"});
  qWires.querySelectorAll("path").forEach(p=>p.classList.toggle("me",p.dataset.k===CY.si+"-"+cardPos[CY.si]));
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
Object.assign(CY,{closeQD,openQD,qd});
})();
