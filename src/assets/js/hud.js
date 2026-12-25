/* The status bar: clock, battery, visitor counter. */
(function(){
"use strict";
/* ---------- HUD ---------- */
const clock=document.getElementById("clock");
function tick(){if(window.FPS_ON)return;const m=window.METER&&METER();if(m){clock.textContent=m;return}const d=new Date();
  clock.textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,"0")).join(":");}
window.CLOCK=tick;tick();setInterval(tick,1000);

let batt=DATA.interface.statusBar.battery;window.PCT=()=>{pct.textContent=(DATA.babes.find(b=>b.id===window.HOSTED)||{statusBar:{}}).statusBar.battery||batt+"%"};
const fill=document.getElementById("batt-fill"),pct=document.getElementById("batt-pct");
setInterval(()=>{if(batt>4&&Math.random()<.4)batt--;
  PCT();fill.style.width=batt+"%";
  if(batt<20){pct.style.color="var(--union-red)";fill.style.background="var(--union-red)"}},45000);

const vis=document.getElementById("visitors");
let vcount=DATA.visitors;
setInterval(()=>{vcount+=Math.floor(Math.random()*7)+1;
  if(vis)vis.textContent=vcount.toLocaleString("en-US")},4000);
})();
