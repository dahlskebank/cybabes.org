/* The news ticker above the status bar. */
(function(){
"use strict";
/* ---------- DATA TICKER FEED ---------- */
const TK=[
  `<span class="tk-tag">NCX</span> <span class="tk-up">22,417.06 ▲0.8%</span>`,
  `<span class="tk-tag">WEYLAND-TYRELL</span> <span class="tk-up">▲2.4%</span>`,
  `<span class="tk-tag">SERIF</span> <span class="tk-dn">▼6.1%</span>`,
  `<span class="tk-news">WEYLAND-TYRELL IN TALKS TO BUY SERIF. SERIF HAS NO COMMENT, OR LEGS</span>`,
  `<span class="tk-tag">UNION-CR</span> <span class="tk-dn">▼0.8%</span>`,
  `<span class="tk-tag">BRAWNOIL</span> <span class="tk-up">▲11.3%</span>`,
  `<span class="tk-alert">⚠ ALERT: SMOG ADVISORY LVL 4 — BREATHE RESPONSIBLY™</span>`,
  `<span class="tk-tag">DERMA</span> <span class="tk-dn">▼0.2%</span>`,
  `<span class="tk-tag">ACS</span> <span class="tk-up">▲0.3% (ACS PROVIDES THIS TICKER)</span>`,
  `<span class="tk-news">RECALL: K-SERIES KNEES, BATCH 77-C. SQUEAK NOT DANGEROUS, JUST SAD</span>`,
  `<span class="tk-tag">GHOST+SHELL</span> <span class="tk-up">▲1.1%</span>`,
  `<span class="tk-news">MOTORBALL: ZALEM 4–2 IRON CITY</span>`,
  `<span class="tk-tag">MNEMONIC</span> <span class="tk-dn">▼80 GB</span>`,
  `<span class="tk-alert">⚠ WANTED: NETRUNNER. ARMED, POLITE.</span>`,
  `<span class="tk-news">WEATHER: RAIN (SPONSORED)</span>`,
  `<span class="tk-news">RESLEEVING CLINIC APOLOGISES: ONE SLEEVE, TWO CUSTOMERS</span>`,
  `<span class="tk-news">SHODAN CALLS FANS “INSECTS”. FANS THRILLED</span>`,
  `<span class="tk-news">YOUR DATA WAS SOLD 14× WHILE READING THIS</span>`,
  `<span class="tk-alert">PRESS 4 TO GET LOST. PRESS 3 TO BE REFUSED</span>`,
];
const TK_SPEED=62;                                   /* pixels per second */
/* the feed is one belt: what leaves on the left goes back to the end. News about you is slipped in
   just outside the right edge and thrown away once it has been read */
(()=>{const track=document.getElementById("tk-track"),box=document.getElementById("ticker"),still=matchMedia("(prefers-reduced-motion:reduce)").matches,news=[],said=new Map();
  const make=(html,once)=>{const s=document.createElement("span");s.className="tk-item";s.innerHTML=html+'<span class="tk-sep">■</span>';s.once=once;return s};
  TK.forEach(h=>track.append(make(h)));
  let x=0,w=0,last=0,wait=0;
  document.fonts.ready.then(()=>{w=0});                /* the first item was measured in the wrong font: again */
  const slip=()=>{if(!news.length||performance.now()<wait)return;const edge=box.clientWidth-x+30;for(const c of track.children)if(c.offsetLeft>edge){track.insertBefore(make(`<span class="tk-you">${news.shift()}</span>`,true),c);wait=performance.now()+9000;return}};
  window.TELL=(t,gap)=>{const k=t.split(" ").slice(0,3).join(" ");if(news.length>2||performance.now()-(said.get(k)??-1e9)<(gap||40000))return;said.set(k,performance.now());news.push(t)};
  if(still)return;
  setInterval(slip,700);
  (function run(t){requestAnimationFrame(run);const d=Math.min(.1,(t-last)/1000||0);last=t;const f=track.firstElementChild;if(!w)w=f.offsetWidth;x-=TK_SPEED*d;if(-x>=w&&w){x+=w;w=0;if(f.once)f.remove();else track.append(f)}track.style.transform=`translate3d(${x.toFixed(2)}px,0,0)`})(0);
})();
})();
