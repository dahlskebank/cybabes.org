/* The legal popup: Joi Yutani explains the terms. Opens from the word "legal" on the editors' card, and at #legal. */
(function(){
"use strict";
const CY=window.CY,{stage}=CY,TEXT=DATA.legal;
const box=document.getElementById("joi"),can=document.getElementById("joi-holo"),svg=document.getElementById("joi-wires"),status=document.getElementById("joi-status"),filed=document.getElementById("joi-filed"),clauses=[...box.querySelectorAll(".clause")];
let view=null,back=null,no=0,held=-1,at=0,since=0;const isOpen=()=>box.classList.contains("open");
/* she takes a few seconds to sculpt, so she is made when the way in comes on screen, not for everybody */
const door=document.querySelector('a[href="#legal"]');
if(door)new MutationObserver((list,me)=>{if(door.closest(".cardf").classList.contains("active")){me.disconnect();HoloAd.need("joi")}}).observe(door.closest(".cardf"),{attributes:true,attributeFilter:["class"]});

/* ---------- a line from every clause to the spot on her that it is about ---------- */
const NS="http://www.w3.org/2000/svg",add=(n,c)=>{const e=document.createElementNS(NS,n);e.setAttribute("class",c);svg.append(e);return e};
const lines=clauses.map(c=>({c,left:c.parentNode.classList.contains("left"),point:c.dataset.point.split(",").map(Number),path:add("path","w"),dot:add("circle","dot")}));
function draw(){if(!isOpen())return;requestAnimationFrame(draw);if(!view.o)return;
  /* left alone, she goes through the clauses one by one */
  const t=performance.now();if(held<0&&t-since>3200){since=t;at=(at+1)%lines.length}const on=held<0?at:held;
  lines.forEach((l,i)=>{const[x,y]=HoloAd.spot(view,l.point),X=can.offsetLeft+x,Y=can.offsetTop+y,x0=l.c.parentNode.offsetLeft+(l.left?l.c.offsetWidth:0),y0=l.c.parentNode.offsetTop+l.c.offsetTop+24,m=(x0+X)/2;
    l.path.setAttribute("d",`M${x0} ${y0}C${m.toFixed(1)} ${y0} ${m.toFixed(1)} ${Y.toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}`);l.dot.setAttribute("cx",X.toFixed(1));l.dot.setAttribute("cy",Y.toFixed(1));l.dot.setAttribute("r",i===on?4.2:2.4);
    l.path.classList.toggle("on",i===on);l.dot.classList.toggle("on",i===on);l.c.classList.toggle("on",i===on)})}
clauses.forEach((c,i)=>{c.addEventListener("pointerenter",()=>{held=i;SND.tick();const l=lines[i],[x,y]=HoloAd.spot(view,l.point);HoloAd.poke(view,x/can.clientWidth*2-1,1-y/can.clientHeight*2)});c.addEventListener("pointerleave",()=>{held=-1;at=i;since=performance.now()})});

function openLegal(){if(isOpen())return;HoloAd.need("joi");if(!view){view=HoloAd.big(can,"joi",isOpen,{px:1.2});view.sings=true}
  back=document.activeElement;status.textContent=TEXT.status;status.classList.remove("bad");box.classList.add("open");stage.classList.add("dial");for(const e of stage.children)if(e!==box)e.inert=true; /* nothing behind her can be reached */
  box.focus({preventScroll:true});SND.open();since=performance.now();requestAnimationFrame(draw)}
function closeLegal(){if(!isOpen())return;box.classList.remove("open");stage.classList.remove("dial");for(const e of stage.children)e.inert=false;SND.close();
  if(location.hash==="#legal")try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
  if(back&&back.isConnected)back.focus({preventScroll:true})}
document.getElementById("joi-yes").addEventListener("click",closeLegal);
document.getElementById("joi-no").addEventListener("click",()=>{SND.deny();status.textContent=TEXT.disagreed[no++%TEXT.disagreed.length];filed.textContent=SAY(TEXT.filed,{count:no});status.classList.add("bad");HoloAd.poke(view)});
Object.assign(CY,{openLegal,closeLegal,legalOpen:isOpen});
})();
