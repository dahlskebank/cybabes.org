/* Two knees, one picture. */
(function(){
"use strict";
/* ---------- KNEES ----------
   Two products, one picture. Point at a text and that knee is built. Left alone, they take turns. */
(()=>{const cv=document.querySelector("canvas[data-holo=knee]"),card=cv.closest(".cardf"),box=cv.parentNode,cap=[...box.querySelectorAll(".cap span")],T={};
  card.querySelectorAll(".knee-t").forEach(p=>T[p.dataset.knee]=p);
  const INFO=Object.fromEntries(DATA.upgrades.find(u=>u.id==="knees").products.map(p=>[p.hologram,p]));
  let cur="knee",held=false,t0=0;
  const set=(n,by)=>{if(n===cur&&T[n].classList.contains("on"))return;if(n!==cur&&!HoloAd.swap(cv,n))return;cur=n;t0=performance.now();const p=INFO[n];cap[0].textContent=p.caption[0];cap[1].textContent=p.caption[1];box.style.setProperty("--m",p.colour);cv.setAttribute("aria-label",p.alt);for(const k in T)T[k].classList.toggle("on",k===n);if(n==="kseries"&&by)SND.squeak()};
  for(const k in T){T[k].addEventListener("pointerenter",()=>{held=true;set(k,true)});T[k].addEventListener("pointerleave",()=>{held=false;t0=performance.now()})}
  card.querySelector(".split").classList.add("knees");set("knee");
  setInterval(()=>{if(!card.classList.contains("active")||!card.closest(".sec").classList.contains("active")||document.hidden){t0=performance.now();return}if(!held&&performance.now()-t0>10500)set(cur==="knee"?"kseries":"knee")},500);
})();
})();
