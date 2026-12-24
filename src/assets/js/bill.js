/* The tab: one running bill, and the receipt printer. */
(function(){
"use strict";
/* ---------- THE TAB ----------
   One running bill for everything you do here. Other parts call BILL.add(id, amount, times).
   The words and the prices: src/_data/cybabes/bill.json. */
const TEXT=DATA.bill,PRICES=TEXT.prices,NEWS=DATA.ticker.reader,TAB=DATA.interface.statusBar.tab+" ";
const BILL=window.BILL=(()=>{
  const TIP=TEXT.tip,MAX=999999.99,ROWS=8,lines=new Map(),btn=document.getElementById("tab"),slot=document.getElementById("bill-slot"),box=document.getElementById("bill"),list=box.querySelector("ol"),sum=box.querySelector(".b-sum"),tip=box.querySelector(".b-tip"),said=box.querySelector(".b-said");
  const money=v=>"¤"+Math.min(v,MAX).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  let due=0,open=false,run=0,counting=false,told=0,shown="",full=false,taken=0;
  const total=()=>due*(1+TIP);
  function draw(){const t=money(total());if(t!==shown){shown=t;btn.textContent=TAB+t}
    if(!open)return;
    /* the paper has a fixed number of rows: the newest stay, the rest become a lump */
    const all=[...lines.values()],rows=all.length>ROWS?[{n:TEXT.receipt.lump,q:0,v:all.slice(0,all.length-ROWS+1).reduce((a,l)=>a+l.v,0)},...all.slice(all.length-ROWS+1)]:all;
    for(let i=0;i<ROWS;i++){const li=list.children[i]||list.appendChild(document.createElement("li")),l=rows[i];if(!li.firstChild)li.innerHTML="<span></span><i></i><b></b>";li.className=l?"":"none";const a=l?l.n+(l.q>1?" × "+Math.floor(l.q).toLocaleString("en-US"):""):"",b=l?money(l.v):"";if(li.children[0].textContent!==a)li.children[0].textContent=a;if(li.children[2].textContent!==b)li.children[2].textContent=b}
    tip.textContent=money(due*TIP);if(!counting)sum.textContent=full?TEXT.limit.owe:money(total())}
  /* words fills in the {braces} in the name of the line */
  function add(id,v,q,words){const p=PRICES[id];if(!p||full)return;const l=lines.get(id)||{n:SAY(p.text,words||{}),q:0,v:0};l.q+=q||1;l.v+=v??p.price*(q||1);due+=v??p.price*(q||1);lines.set(id,l);if(total()>=MAX)limit();draw();
    const m=[5000,1000,100].find(m=>total()>=m)||0;if(m>told){told=m;if(window.TELL)TELL(SAY(NEWS.owes,{amount:money(total())}))}}
  /* nobody can owe more than this. The Union hears about it, and collects before the next visit */
  function limit(){full=true;due=MAX/(1+TIP);told=MAX;setTimeout(()=>{TELL(NEWS.limit);SND.jingle("union")},300)}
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
    if(on){document.getElementById("toast").classList.remove("show");said.textContent=full?TEXT.limit.said:TEXT.receipt.thanks;draw();const fresh=!slot.classList.contains("on");slot.classList.add("on");
      if(calm){at(0,0);return}if(fresh)at(box.offsetHeight+14,0);void box.offsetWidth;SND.feed();print()}
    else{const me=++run;counting=false;SND.feed(true);if(calm){slot.classList.remove("on");return}at(box.offsetHeight+14,210,"cubic-bezier(.6,0,.9,.5)");setTimeout(()=>{if(me===run)slot.classList.remove("on")},230)}}
  btn.addEventListener("click",()=>show(!open));box.querySelector(".b-x").addEventListener("click",()=>show(false));
  const PAY=TEXT.declined,NO=TEXT.disputed;let i=0,j=0;
  box.querySelector(".b-pay").addEventListener("click",()=>{SND.deny();add("card");said.textContent=PAY[i++%PAY.length]});
  box.querySelector(".b-no").addEventListener("click",()=>{SND.deny();add("dispute");said.textContent=NO[j++%NO.length];if(window.TELL)TELL(NEWS.dispute)});
  add("cover");
  /* saved as "13.44 2": what is owed, and how many times The Union has been here */
  const[owed,times]=(ddStore.get("cybabes-tab")||"").split(" ").map(Number);taken=times||0;
  if(owed>=MAX){const thing=TEXT.collected[taken++%TEXT.collected.length];add("settled",0,1,{thing});setTimeout(()=>TELL(SAY(NEWS.collected,{thing:thing.toUpperCase()})),4000)}
  else if(owed>0)add("old",Math.round(owed*(100+TEXT.interest))/100/(1+TIP));
  addEventListener("pagehide",()=>ddStore.set("cybabes-tab",Math.min(MAX,total()).toFixed(2)+(taken?" "+taken:"")));
  return{add,show,total,money,get open(){return open}}
})();
})();
