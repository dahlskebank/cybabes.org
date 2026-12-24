/* The popups nobody has managed to uninstall. */
(function(){
"use strict";
const CY=window.CY,{stage,STAGE_W,STAGE_H,toStage}=CY;
/* ---------- POPUP CASCADE ----------
   You clicked the ×. Everyone in 2077 knows: never click the ×. */
const POPUPS=DATA.popups;                            /* src/_data/cybabes/popups.json */
let popupCount=0,popBag=[];
function spawnPopup(x,y){
  if(popupCount>=30)return;
  popupCount++;
  if(!popBag.length)popBag=POPUPS.slice().sort(()=>Math.random()-.5);const d=popBag.pop(); /* all of them once before any comes back */
  const p=document.createElement("div");
  p.className="popup"+(d.loud?" loud":"");
  p.style.left=Math.max(6,Math.min(STAGE_W-240,x))+"px";
  p.style.top=Math.max(6,Math.min(STAGE_H-140,y))+"px";
  p.innerHTML=`<div class="bar"><span>${d.title}</span><span class="dots"><i>—</i><i>□</i><i class="px">×</i></span></div>
    <div class="body">${d.warning?'<div class="p-warn"></div>':''}
    <div class="p-big">${d.big}</div><div class="p-mid">${d.text}</div>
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
Object.assign(CY,{cascade});
})();
