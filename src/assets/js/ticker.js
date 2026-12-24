/* The news ticker above the status bar. */
(function(){
"use strict";
/* ---------- DATA TICKER FEED ---------- */
/* src/_data/cybabes/ticker.json: a share (tag + up or down), news, or an alert */
const span=(c,t)=>`<span class="tk-${c}">${t}</span>`;
const TK=DATA.ticker.feed.map(l=>l.tag?span("tag",l.tag)+" "+(l.up?span("up",l.up):span("dn",l.down)):l.news?span("news",l.news):span("alert",l.alert));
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
