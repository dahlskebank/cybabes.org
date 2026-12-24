/* The screen that phones get, until the mobile version exists. */
(function(){
"use strict";
const CY=window.CY,{fit}=CY;
/* ---------- TOO SMALL ----------
   Phones and upright tablets get one screen until the mobile version exists. #small shows it on a desktop. */
const sBox=document.getElementById("small"),sCan=document.getElementById("sm-babe"),sView=HoloAd.big(sCan,"vanta",()=>window.SMALL,{zoom:2.6});
function sizeSmall(){window.SMALL=TINY();document.documentElement.classList.toggle("tiny",SMALL);
  if(SMALL){const a=innerWidth/innerHeight;sView.extra={zoom:a<1?Math.min(2.62,5.6*a/1.02):3.0,sy:a<1?.17:.06,sx:a>1.2?.34:0}}else{WAKE();fit()}}
addEventListener("resize",sizeSmall);addEventListener("hashchange",sizeSmall);sizeSmall();
sBox.addEventListener("pointerdown",e=>{const r=sCan.getBoundingClientRect();if(!e.target.closest("button"))HoloAd.poke(sView,(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)});
document.getElementById("sm-go").addEventListener("click",()=>{window.SQUINT=true;if(location.hash==="#small")history.replaceState(null,"",location.pathname+location.search);sizeSmall();CY.boot()});
})();
