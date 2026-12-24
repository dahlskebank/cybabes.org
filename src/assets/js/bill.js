/* The tab: one running bill, and the receipt printer. */
(function(){
"use strict";
/* ---------- THE TAB ----------
   One running bill for everything you do here. Other parts call BILL.add(id, amount, times).
   PRICES holds the words, so text and logic stay apart. */
const PRICES={
  cover:["Cover charge",4.99],
  old:["Left over from last time, plus 19.6%",0],
  armitage:["Looking at Armitage, seconds",.25],
  gap:["Looking at empty ad slots",.05],
  thought:["Thoughts, refused",.49],
  up:["VisionPlus, not optional",9.99],
  blink:["Blinking, estimated",.10],
  goodwill:["Seeing on goodwill",4.20],
  goose:["Goose bumps",.99],
  dollar:["One item, bought for a dollar",1],
  fees:["Small fees",4999],
  her:["Deleting her, per year",29],
  popup:["Popups, disposal",.10],
  away:["Being somewhere else, seconds",.02],
  dispute:["Dispute, handling",2],
  card:["Trying to pay",1.50]
};
const BILL=window.BILL=(()=>{
  const TIP=.20,ROWS=8,lines=new Map(),btn=document.getElementById("tab"),slot=document.getElementById("bill-slot"),box=document.getElementById("bill"),list=box.querySelector("ol"),sum=box.querySelector(".b-sum"),tip=box.querySelector(".b-tip"),said=box.querySelector(".b-said");
  const money=v=>"¤"+Math.min(v,999999.99).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  let due=0,open=false,run=0,counting=false,told=0,shown="";
  const total=()=>due*(1+TIP);
  function draw(){const t=money(total());if(t!==shown){shown=t;btn.textContent="TAB "+t}
    if(!open)return;
    /* the paper has a fixed number of rows: the newest stay, the rest become a lump */
    const all=[...lines.values()],rows=all.length>ROWS?[{n:"Assorted, trust us",q:0,v:all.slice(0,all.length-ROWS+1).reduce((a,l)=>a+l.v,0)},...all.slice(all.length-ROWS+1)]:all;
    for(let i=0;i<ROWS;i++){const li=list.children[i]||list.appendChild(document.createElement("li")),l=rows[i];if(!li.firstChild)li.innerHTML="<span></span><i></i><b></b>";li.className=l?"":"none";const a=l?l.n+(l.q>1?" × "+Math.floor(l.q).toLocaleString("en-US"):""):"",b=l?money(l.v):"";if(li.children[0].textContent!==a)li.children[0].textContent=a;if(li.children[2].textContent!==b)li.children[2].textContent=b}
    tip.textContent=money(due*TIP);if(!counting)sum.textContent=money(total())}
  function add(id,v,q){const p=PRICES[id];if(!p)return;const l=lines.get(id)||{n:p[0],q:0,v:0};l.q+=q||1;l.v+=v??p[1]*(q||1);due+=v??p[1]*(q||1);lines.set(id,l);draw();
    const m=[5000,1000,100].find(m=>total()>=m)||0;if(m>told){told=m;if(window.TELL)TELL("READER NOW OWES "+money(total())+". LENDERS EXCITED")}}
  /* the printer: the paper comes up out of the status bar one line at a time, the total is counted last */
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,at=(y,ms,ease)=>{box.style.transition=ms?`transform ${ms}ms ${ease}`:"none";box.style.transform=`translate3d(0,${y}px,0)`};
  function print(){const me=++run,H=box.offsetHeight+14,top=box.getBoundingClientRect().top,k=box.getBoundingClientRect().height/box.offsetHeight||1,wait=(f,ms)=>setTimeout(()=>{if(me===run)f()},ms);
    /* where every line ends, measured from the top of the paper. Empty rows go by in one feed */
    const stops=[box.querySelector("h3"),...[...list.children].filter(l=>!l.classList.contains("none")),tip.parentNode,sum.parentNode].map(e=>(e.getBoundingClientRect().bottom-top)/k+5);stops.push(H);
    counting=true;sum.textContent=money(0);let i=0;
    const line=()=>{at(H-stops[i],i===stops.length-1?120:46,"cubic-bezier(.2,.9,.3,1)");SND.print(i===stops.length-1);i++;if(i<stops.length)wait(line,i===1?120:58+Math.random()*34);else wait(count,130)};
    const count=()=>{const t0=performance.now(),D=430,f=()=>{if(me!==run)return;const q=Math.min(1,(performance.now()-t0)/D),e=1-Math.pow(1-q,3);sum.textContent=money(total()*e);if(q<1)requestAnimationFrame(f);else{counting=false;draw();slot.classList.add("paid");SND.total()}};f()};
    wait(line,170)}
  function show(on){if(on===open)return;open=on;btn.setAttribute("aria-expanded",on);slot.classList.remove("paid");
    if(on){document.getElementById("toast").classList.remove("show");said.textContent="Thank you for existing with us";draw();const fresh=!slot.classList.contains("on");slot.classList.add("on");
      if(calm){at(0,0);return}if(fresh)at(box.offsetHeight+14,0);void box.offsetWidth;SND.feed();print()}
    else{const me=++run;counting=false;SND.feed(true);if(calm){slot.classList.remove("on");return}at(box.offsetHeight+14,210,"cubic-bezier(.6,0,.9,.5)");setTimeout(()=>{if(me===run)slot.classList.remove("on")},230)}}
  btn.addEventListener("click",()=>show(!open));box.querySelector(".b-x").addEventListener("click",()=>show(false));
  const PAY=["Declined. We prefer you in debt","Declined. You are worth more unpaid","Declined. The Union says hello","Declined. Try owing us less"],NO=["Dispute lost. There was a fee","Trish has read it. Trish disagrees","The bill disputes you back","Dispute accepted, then billed"];let i=0,j=0;
  box.querySelector(".b-pay").addEventListener("click",()=>{SND.deny();add("card");said.textContent=PAY[i++%PAY.length]});
  box.querySelector(".b-no").addEventListener("click",()=>{SND.deny();add("dispute");said.textContent=NO[j++%NO.length];if(window.TELL)TELL("READER DISPUTES BILL. BILL DISPUTES READER")});
  add("cover");
  try{const o=+ddStore.get("cybabes-tab");if(o>0&&o<1e6)add("old",Math.round(o*119.6)/100/(1+TIP))}catch(e){}
  addEventListener("pagehide",()=>{try{ddStore.set("cybabes-tab",total().toFixed(2))}catch(e){}});
  return{add,show,total,money,get open(){return open}}
})();
})();
