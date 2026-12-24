/* The popups nobody has managed to uninstall. */
(function(){
"use strict";
const CY=window.CY,{stage,STAGE_W,STAGE_H,toStage}=CY;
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
Object.assign(CY,{cascade});
})();
