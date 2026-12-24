/* VisionPlus: your eyes expire. */
(function(){
"use strict";
const CY=window.CY,{stage,FIT}=CY;
const toast=document.getElementById("toast"),vpH=toast.querySelector(".t-h"),vpP=toast.querySelector(".t-p");let vpT;
HoloAd.big(document.getElementById("vp-eye"),"eye",()=>toast.classList.contains("show"));
function notice(h,p,ms){if(h){vpH.textContent=h;vpP.textContent=p;FIT(vpH,14,9.5);FIT(vpP,13,11)}toast.classList.add("show");SND.notice();clearTimeout(vpT);vpT=setTimeout(()=>toast.classList.remove("show"),ms||11000)}
/* it comes back about every third minute, and the days run out */
const TEXT=DATA.visionplus,DAYS=TEXT.days;
/* day two is no empty threat: the magazine loses its colour for a while. The ads keep theirs, they have paid */
const page=document.getElementById("viewport");let greyT;
function grey(){page.classList.remove("back");page.classList.add("grey");clearTimeout(greyT);greyT=setTimeout(colour,12200)}
function colour(){if(!page.classList.contains("grey"))return;clearTimeout(greyT);page.classList.remove("grey");page.classList.add("back");setTimeout(()=>page.classList.remove("back"),1300)}
let vpDay=0,vpOwed=0;const vpBars=[...toast.querySelectorAll(".t-days i")],vpNow=()=>DAYS.map(d=>d.still)[Math.max(0,Math.min(vpDay,4)-1)];
const vpBusy=()=>document.hidden||window.SMALL||stage.classList.contains("dial")||document.getElementById("err").classList.contains("on")||toast.classList.contains("show")||!!document.querySelector(".popup")||BILL.open;
function vpTick(){if(vpBusy()){setTimeout(vpTick,6000);return}
  if(vpDay<4){const{title:h,text:p}=DAYS[vpDay];vpBars.forEach((b,i)=>b.classList.toggle("on",i<3-vpDay));if(vpDay===1)grey();vpDay++;notice(h,p)}
  else{vpOwed+=DATA.bill.prices.goodwill.price;BILL.add("goodwill");notice(TEXT.goodwill.title,SAY(TEXT.goodwill.text,{amount:vpOwed.toFixed(2)}))}
  setTimeout(vpTick,150000+Math.random()*50000)}
setTimeout(vpTick,8000);
document.getElementById("toast-btn").addEventListener("click",()=>{toast.classList.remove("show");
  const again=()=>vpBusy()?setTimeout(again,6000):notice(TEXT.ignored.title,SAY(TEXT.ignored.text,{still:vpNow()}));setTimeout(again,30000)});
document.getElementById("vp-up").addEventListener("click",()=>{SND.deny();colour();BILL.add("up");BLINKS();notice(TEXT.upgraded.title,TEXT.upgraded.text,6000)});
Object.assign(CY,{toast});
})();
