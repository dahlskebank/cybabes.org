/* The magazine notices you: the babes take over the status bar, Stem takes over the review, the time away is billed. */
(function(){
"use strict";
const CY=window.CY,{stage,cardsOf,cardPos,posLabel}=CY;
/* ---------- THE MAGAZINE NOTICES YOU ----------
   Status bar per babe, what the ticker says about you, Stem's takeover, colour as a premium feature. */
const hud=document.getElementById("hud"),hNet=document.getElementById("net"),hNote=document.getElementById("net-note"),hUnit=document.getElementById("batt-unit"),hPct=document.getElementById("batt-pct"),NET=[hNet.textContent,hNote.textContent,hUnit.textContent];
/* what each babe does to the status bar: statusBar in src/_data/cybabes/babes.json. The ticker uses her first name */
const NEWS=DATA.ticker.reader,HOST=Object.fromEntries(DATA.babes.map(b=>[b.id,{name:b.name.split(" ")[0].toUpperCase(),net:b.statusBar.network,...b.statusBar}]));
let host=null,hostAt=0,spent=0;
const onCard=()=>{const c=cardsOf[CY.si][cardPos[CY.si]],v=c.querySelector("canvas[data-holo]");return CY.errNow?"":CY.si===1&&v&&HOST[v.dataset.holo]?v.dataset.holo:""};
function ONCARD(){const k=onCard();if(k!==(host||"")){
    if(host){const s=Math.round((performance.now()-hostAt)/1000);if(s>=12)TELL(SAY(NEWS.stared,{name:HOST[host].name,seconds:s}),25000)}
    const h=HOST[k]||{};host=k||null;hostAt=performance.now();window.HOSTED=k;
    hNet.textContent=h.net??NET[0];hNote.textContent=h.note??NET[1];hUnit.textContent=h.unit??NET[2];window.PCT();window.CLOCK();
    hud.dataset.host=k;hud.classList.remove("swap");void hud.offsetWidth;if(k)hud.classList.add("swap")}
  if(cardsOf[CY.si][cardPos[CY.si]]===stemC&&!CY.errNow)stemStart()}
window.METER=()=>host&&HOST[host].meter?"¤"+spent.toFixed(2):"";
setInterval(()=>{if(document.hidden||stage.classList.contains("dial"))return;const rate=host&&HOST[host].meter;if(rate){spent+=rate;BILL.add("armitage",rate);window.CLOCK()}},1000);

/* Stem stops the reviewer in the middle of a word and writes the rest */
const stemP=document.querySelector(".copy.stem"),stemC=stemP.closest(".cardf"),sFacts=[...stemC.querySelectorAll(".facts>div")];
const REVIEWER=DATA.upgrades.find(u=>u.id==="stem").facts.map(f=>f.before),STEM_SAYS=sFacts.map(d=>d.lastChild.textContent);
let stem=0;const stemLines=[...stemP.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent),stemCaret=stemP.querySelector(".blink");
const calmly=matchMedia("(prefers-reduced-motion:reduce)").matches;
if(!calmly){stemP.setAttribute("aria-label",stemLines.join(" "));stemP.textContent="";stemLines.forEach((l,i)=>{const d=document.createElement("span");d.className="sl";d.innerHTML="<b></b><u></u>";d.lastChild.textContent=l;stemP.append(d)});sFacts.forEach((d,i)=>d.lastChild.textContent=REVIEWER[i]);
  const p=stemP.previousElementSibling;p.append(stemCaret)}else stem=2;
function stemStart(){if(stem===1||stem===2){if(stem===2)stemLabel();return}stem=1;const rows=[...stemP.children],later=(f,ms)=>setTimeout(f,ms);
  const line=i=>{if(i===rows.length){later(()=>{let k=0;const f=()=>{if(k===sFacts.length){stem=2;stemLabel();return}sFacts[k].lastChild.textContent=STEM_SAYS[k];sFacts[k].classList.add("hers");SND.tick();k++;later(f,420)};f()},700);return}
    const[b,u]=rows[i].children,t=stemLines[i];b.after(stemCaret);let n=0;const put=()=>{n++;b.textContent=t.slice(0,n);u.textContent=t.slice(n);if(n%2)SND.tick();if(n<t.length)later(put,38+Math.random()*30);else later(()=>line(i+1),i===0?900:360)};put()};
  later(()=>{stemCaret.classList.add("cy");stemLabel();line(0)},4200)}
function stemLabel(){const BAR=DATA.interface.statusBar;if(cardsOf[CY.si][cardPos[CY.si]]===stemC&&!CY.errNow){const s=posLabel.querySelector("span");if(s)s.textContent=s.textContent.replace(BAR.card,BAR.stem)}}

/* the tab wants you back */
const TITLE=document.title;let gone=0;
document.addEventListener("visibilitychange",()=>{if(document.hidden){gone=performance.now();document.title=DATA.interface.away}else{document.title=TITLE;const s=gone?Math.round((performance.now()-gone)/1000):0;gone=0;if(s>=3){BILL.add("away",s*DATA.bill.prices.away.price,s);TELL(SAY(NEWS.left,{seconds:s.toLocaleString("en-US")}),5000)}}});
/* once you have upgraded, every blink counts */
let blinks=0;window.BLINKS=()=>{if(!blinks)blinks=setInterval(()=>{if(!document.hidden)BILL.add("blink")},4000)};
/* a mouse click should not leave a keyboard outline behind */
addEventListener("click",e=>{if(e.detail>0){const b=e.target.closest&&e.target.closest("button,.sdot,.cdot,.hype");if(b)b.blur()}});
addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches&&e.target.matches(".sdot,.cdot"))e.target.click()});
document.getElementById("audio").addEventListener("click",()=>setTimeout(()=>{if(document.getElementById("audio").textContent===DATA.interface.statusBar.audio.off)TELL(NEWS.soundOff)},50));
ONCARD();
window.CARD=ONCARD;
})();
