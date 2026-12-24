/* Two knees, one picture. */
(function(){
"use strict";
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
})();
