/* The stage: 1280x800, scaled as one piece to fit the window. Runs first.
   CY holds what the files below share. Everything else stays private in its own file. */
(function(){
"use strict";
const CY=window.CY={};
const stage=document.getElementById("stage");
const STAGE_W=1280,STAGE_H=800;

/* ---------- STAGE SCALING (uncapped — 48" TVs welcome) ---------- */
let scale=1;
function fit(){
  scale=Math.min(window.innerWidth/STAGE_W,window.innerHeight/STAGE_H);
  stage.style.transform=`translate(-50%,-50%) scale(${scale})`;
  stage.style.setProperty("--s",scale);
}
fit();window.addEventListener("resize",fit);
/* client → stage coordinates (popups etc.) */
function toStage(cx,cy){
  const r=stage.getBoundingClientRect();
  return[(cx-r.left)/scale,(cy-r.top)/scale];
}


/* text that always fits its box: shrink it, never move the rest. Measured too early, before the web fonts were here? Then again when they are */
const early=new Map();document.fonts.addEventListener("loadingdone",()=>{const all=[...early];early.clear();for(const[el,a]of all)FIT(el,...a)});
const FIT=(el,max,min)=>{if(document.fonts.status==="loading")early.set(el,[max,min]);const q=document.createRange();q.selectNodeContents(el);const big=()=>{const a=q.getBoundingClientRect(),b=el.getBoundingClientRect();return a.height>b.height+1.5||a.width>b.width+1.5};let f=max;el.style.fontSize=f+"px";while(f>min&&big()){f-=.5;el.style.fontSize=f+"px"}};
Object.assign(CY,{stage,FIT,STAGE_W,STAGE_H,toStage,fit});
})();
