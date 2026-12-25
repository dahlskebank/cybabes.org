/* The magazine boots into your view: outlines draw themselves, the ads switch on one by one, the status bar finds
   its network, and your eyes open on the city. The holograms need these seconds anyway. It is no loading screen:
   the text is there from the first second, and everything can be clicked. Not with reduced motion. */
(function(){
"use strict";
const CY=window.CY,{stage}=CY,root=document.documentElement,WORDS=DATA.interface.boot;
const later=(f,ms)=>setTimeout(f,ms);
function boot(){
  root.classList.add("boot");
  /* ---------- outlines, drawn over the real boxes ---------- */
  const NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg"),q=stage.getBoundingClientRect(),k=q.width/1280;svg.id="boot";svg.setAttribute("viewBox","0 0 1280 800");svg.setAttribute("aria-hidden","true");
  const box=(el,delay,c)=>{const r=el.getBoundingClientRect(),x=(r.left-q.left)/k+.5,y=(r.top-q.top)/k+.5,w=r.width/k-1,h=r.height/k-1,m=x+w/2;
    /* two lines from the top middle, one each way, that meet at the bottom */
    for(const d of[`M${m} ${y}H${x+w}V${y+h}H${m}`,`M${m} ${y}H${x}V${y+h}H${m}`]){const p=document.createElementNS(NS,"path");p.setAttribute("d",d);p.setAttribute("pathLength",1);p.setAttribute("class",c);p.style.animationDelay=delay+"ms";svg.append(p)}};
  box(document.getElementById("viewport"),60,"big");
  /* ads: from the middle of the top row, down both sides */
  const ads=[...stage.querySelectorAll(".hype")],order=[2,1,3,0,4,5,8,6,9,7,10];order.forEach((n,i)=>{const el=ads[n];if(!el)return;el.style.setProperty("--n",i);box(el,240+i*95,"")});
  stage.append(svg);
  /* ---------- the status bar looks for its network ---------- */
  const hud=document.getElementById("hud"),net=document.getElementById("net"),note=document.getElementById("net-note"),real=[net.textContent,note.textContent],free=()=>!hud.dataset.host;
  WORDS.network.forEach((t,i)=>later(()=>{if(free()){net.textContent=SAY(t,DATA);note.textContent=""}},i*520));
  later(()=>{if(free()){net.textContent=real[0];note.textContent=real[1]}},WORDS.network.length*520);
  /* the battery counts itself */
  const pct=document.getElementById("batt-pct"),full=parseInt(pct.textContent,10)||87,t0=performance.now(),count=()=>{const p=Math.min(1,(performance.now()-t0)/1100);if(p===1||!free()){PCT();return}pct.textContent=Math.round(full*p)+"%";requestAnimationFrame(count)};count();
  /* ---------- your eyes open ---------- */
  if(window.CITY){const open=()=>{const p=Math.min(1,(performance.now()-t0)/1500);CITY.level=p*p*(3-2*p);if(p<1)requestAnimationFrame(open)};open()}
  later(()=>{root.classList.remove("boot");svg.remove();ads.forEach(a=>a.style.removeProperty("--n"))},3200)}
if(root.classList.contains("boot"))boot();
CY.boot=()=>{if(!window.NO_BOOT&&!matchMedia("(prefers-reduced-motion:reduce)").matches)boot()};
})();
