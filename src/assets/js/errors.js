/* The 404 and 403 cards. */
(function(){
"use strict";
const CY=window.CY,{FIT,cardPos,toast,posLabel,cardDots,updateLabel}=CY;
/* ---------- 404 AND 403 ----------
   Open with #404 or #403 in the address, or press 4 or 3. */
const errBox=document.getElementById("err"),e404=document.getElementById("e404"),e403=document.getElementById("e403"),lostH=e404.querySelector("h2"),noH=e403.querySelector("h2");CY.errNow="";let stT=0;
const lostV=HoloAd.big(document.getElementById("err-head"),"dahl",()=>CY.errNow==="404",{});lostV.stutter=true;
HoloAd.big(document.getElementById("err-lens"),"lens",()=>CY.errNow==="403",{zoom:4.0,px:1.35});
const LOST=["P-","P-P-","P-P-Page","P-P-Page\nnot","P-P-Page\nnot f-","P-P-Page\nnot f-f-","P-P-Page\nnot f-f-f-","P-P-Page\nnot f-f-found"];
function stutter(){clearInterval(stT);let i=0;stT=setInterval(()=>{if(CY.errNow!=="404"){clearInterval(stT);return}const n=i%30;if(n<LOST.length){lostH.textContent=LOST[n];if(n===0||n===4)SND.stutter()}i++},135)}
function showErr(code){CY.errNow=code;toast.classList.remove("show");errBox.classList.add("on");deck2.classList.add("lost");e404.classList.toggle("on",code==="404");e403.classList.toggle("on",code==="403");document.querySelectorAll(".sdot.on,.cdot.on").forEach(d=>d.classList.remove("on"));CARD();TELL(code==="404"?"READER GOT LOST. THERE IS ONE ROAD":"READER REFUSED ENTRY. READER TAKES IT WELL");posLabel.innerHTML="<b>ERROR</b><span>"+code+"</span>";
  if(code==="404")stutter();else{noH.textContent="I'm sorry, choom";SND.no()}}
function hideErr(){if(!CY.errNow)return;CY.errNow="";errBox.classList.remove("on");deck2.classList.remove("lost");e404.classList.remove("on");e403.classList.remove("on");[...cardDots.children].forEach((d,i)=>d.classList.toggle("on",i===cardPos[CY.si]));updateLabel();if(/^#40[34]$/.test(location.hash))try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}
const deck2=document.getElementById("deck");
document.getElementById("err-home").addEventListener("click",()=>{SND.swipe("x",1);hideErr()});
document.getElementById("err-safe").addEventListener("click",()=>{SND.swipe("x",-1);hideErr()});
const PLEA=["No. But that was nicely asked","I can read your lips","I know you and your thumb were planning this","I'm putting myself in charge of the doors"];let plea=0;
document.getElementById("err-open").addEventListener("click",()=>{noH.textContent=PLEA[plea++%PLEA.length];FIT(noH,37,24);SND.no()});
Object.assign(CY,{hideErr,showErr});
})();
