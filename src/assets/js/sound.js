/* ============================================================
   SND: every sound is made here, no audio files.
   On by default. Browsers stay silent until the first click or key,
   so that is when it begins. Switch: AUDIO in the status bar: ON, ANC (noise cancelling:
   every sound, but no rain, hum or noise) or OFF.
   ============================================================ */
window.SND=(function(){
"use strict";
const AC=window.AudioContext||window.webkitAudioContext;let ac,out,verb,amb,drone=[],mode="on",on=true,awake=false,last={};
try{const m=ddStore.get("cybabes-audio");if(m==="off"||m==="anc")mode=m;else if(m==="click")mode="anc";on=mode!=="off"}catch(e){}
const btn=document.getElementById("audio"),label=()=>{if(btn){btn.textContent=!AC?"AUDIO: N/A":!on?"AUDIO: OFF":!awake?"AUDIO: STANDBY":mode==="anc"?"AUDIO: ANC":"AUDIO: ON";btn.setAttribute("aria-pressed",mode==="anc"?"mixed":String(on));btn.setAttribute("aria-label",{on:"Audio: on",anc:"Audio: noise cancelling, no rain, hum or noise",off:"Audio: off"}[mode])}};
let nb;const noise=()=>{if(nb)return nb;nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return nb};
function begin(){
  if(!AC||awake)return;ac=ac||new AC();if(ac.state==="suspended")ac.resume();awake=true;
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=8;lim.connect(ac.destination);
  out=ac.createGain();out.gain.value=0;out.connect(lim);
  amb=ac.createGain();amb.gain.value=mode==="on"?1:0;amb.connect(out);                      /* everything in the background goes through here */
  verb=ac.createConvolver();const L=ac.sampleRate*2.4,ir=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}verb.buffer=ir;const vg=ac.createGain();vg.gain.value=.34;verb.connect(vg).connect(out);
  /* a soft hush, well below the rest */
  const hush=ac.createBufferSource();hush.buffer=noise();hush.loop=true;const hp=ac.createBiquadFilter();hp.type="bandpass";hp.frequency.value=1500;hp.Q.value=.4;const rg=ac.createGain();rg.gain.value=.0085;hush.connect(hp).connect(rg).connect(amb);hush.start();
  /* rain heard from indoors: thousands of tiny bursts of noise. No tones at all, tones sound like bubbles */
  const D=11,sr=ac.sampleRate,rb=ac.createBuffer(2,sr*D,sr),L0=rb.getChannelData(0),R0=rb.getChannelData(1);
  for(let i=0;i<D*420;i++){const st=Math.random()*D*sr|0,len=(.0012+.0045*Math.random())*sr,v=(.035+.13*Math.pow(Math.random(),7))*1.7,k=.05+.12*Math.random(),pan=.25+.5*Math.random();let y=0,z=0;
    for(let q=0;q<len*5;q++){y+=k*((Math.random()*2-1)-y);z+=k*(y-z);const x=z*Math.exp(-q/len)*Math.min(1,q/10)*v,n=(st+q)%L0.length;L0[n]+=x*(1-pan);R0[n]+=x*pan}}
  const rain=ac.createBufferSource();rain.buffer=rb;rain.loop=true;const wg=ac.createGain();wg.gain.value=.62;rain.connect(wg).connect(amb);rain.start();
  const low=ac.createBufferSource();low.buffer=noise();low.loop=true;low.playbackRate.value=.4;const lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=170;const lg=ac.createGain();lg.gain.value=.05;low.connect(lp).connect(lg).connect(amb);low.start();
  /* the hum of the city: three slow voices */
  const f=ac.createBiquadFilter();f.type="lowpass";f.frequency.value=260;f.Q.value=3;const dg=ac.createGain();dg.gain.value=.050;f.connect(dg);dg.connect(amb);const dv=ac.createConvolver();dv.buffer=verb.buffer;const dw=ac.createGain();dw.gain.value=.34;dg.connect(dv).connect(dw).connect(amb);
  const lfo=ac.createOscillator(),la=ac.createGain();lfo.frequency.value=.045;la.gain.value=130;lfo.connect(la).connect(f.frequency);lfo.start();
  [55,82.41,110.3].forEach((hz,i)=>{const o=ac.createOscillator();o.type=i<2?"sawtooth":"triangle";o.frequency.value=hz;o.detune.value=i*5-4;const g=ac.createGain();g.gain.value=[.55,.32,.5][i];o.connect(g).connect(f);o.start();drone.push(o)});
  out.gain.setTargetAtTime(on?1.1:0,ac.currentTime,.7);label();if(on)boot()}
const wake=()=>{if(window.SMALL)return;if(!awake)begin();else if(ac&&ac.state==="suspended"&&on&&!document.hidden)ac.resume()};
for(const e of["pointerdown","pointerup","keydown"])addEventListener(e,ev=>{if(ev.target===btn&&!awake){wake();ev.first=true;btn._skip=true;return}wake()},{passive:true,capture:true});
const ready=(k,gap)=>{if(!awake||!on||!ac)return false;const n=ac.currentTime;if(k&&n-(last[k]||-9)<gap)return false;if(k)last[k]=n;return true};
/* sounds that come by themselves */
const alone=ready;
/* one short tone */
function tone(hz,o){o=o||{};const t=ac.currentTime+(o.at||0),d=o.d||.12,s=ac.createOscillator(),g=ac.createGain();s.type=o.type||"sine";s.frequency.setValueAtTime(hz,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.08,t+Math.min(.008,d*.2));g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(g);let e=g;if(o.pan&&ac.createStereoPanner){e=ac.createStereoPanner();e.pan.value=o.pan;g.connect(e)}e.connect(out);if(o.wet)e.connect(verb);s.start(t);s.stop(t+d+.03)}
function hiss(o){const t=ac.currentTime+(o.at||0),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise();f.type="bandpass";f.Q.value=o.q||1.2;f.frequency.setValueAtTime(o.a,t);f.frequency.exponentialRampToValueAtTime(o.b,t+o.d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v,t+o.d*.35);g.gain.exponentialRampToValueAtTime(.0004,t+o.d);s.connect(f).connect(g);g.connect(out);if(o.wet)g.connect(verb);s.start(t,Math.random()*2);s.stop(t+o.d+.03)}
const N=n=>440*Math.pow(2,(n-69)/12);
function boot(){[45,57,64,69,76].forEach((n,i)=>tone(N(n),{at:.05+i*.085,d:.9,v:.05,type:"triangle",wet:1}))}
/* every company has its own little jingle */
const JINGLE={acs:[["square",60,.1],["square",60,.1],["square",67,.22]],wt:[["triangle",57,.2],["triangle",64,.2],["triangle",71,.45]],serif:[["triangle",74,.12],["triangle",69,.12],["triangle",62,.35]],union:"heart",
  derma:[["sine",76,.12],["sine",79,.12],["sine",83,.3]],brawn:[["sawtooth",45,.08],["sawtooth",48,.08],["sawtooth",52,.2]],ghost:[["sine",81,.3],["sine",80,.3],["sine",76,.5]],mnem:[["square",72,.05],["square",84,.05],["square",79,.05],["square",91,.12]]};
const S={
  swipe(axis,dir){if(!ready("sw",.1))return;const up=dir>0;hiss({a:up?500:2400,b:up?2600:480,d:axis==="x"?.38:.26,v:axis==="x"?.085:.055,q:.9,wet:1});tone(axis==="x"?N(45):N(57),{to:axis==="x"?N(40):N(52),d:.18,v:.07})},
  form(){if(!alone("fm",.5))return;const sc=[69,71,72,76,79,81,83,84];for(let i=0;i<13;i++)tone(N(sc[(Math.random()*8|0)]+(Math.random()<.4?12:0)),{at:.15+i*.06+Math.random()*.05,d:.35,v:.010+.004*Math.random(),wet:1})},
  tick(){if(ready("tk",.05))tone(2300,{to:1500,d:.03,v:.016,type:"square"})},
  click(){if(!ready("ck",.05))return;tone(1500,{to:320,d:.06,v:.05,type:"square"});tone(N(81),{d:.5,v:.022,wet:1})},
  jingle(co){if(!ready("jg",.3))return;if(co==="union"){S.heart();return}let at=.03;for(const[ty,n,d]of JINGLE[co]||[]){tone(N(n),{type:ty,at,d:d*1.9,v:ty==="sine"?.11:ty==="triangle"?.085:.032,wet:1});at+=d}},
  /* a new ad lands: the first notes of its jingle, very quiet, from where it is on the screen */
  land(co,pan){if(!alone("ld",3.5))return;tone(190,{to:70,d:.10,v:.030,pan});const j=JINGLE[co]==="heart"?[["sine",45,.12],["sine",45,.2]]:JINGLE[co]||[];let at=.05;for(const[,n,d]of j.slice(0,3)){tone(N(n),{type:"sine",at,d:d*1.6,v:.024,pan,wet:1});at+=d*.8}},
  /* one heartbeat: lub-dub */
  heart(){for(const[at,v]of[[0,1],[.23,.7]]){tone(118,{to:46,at,d:.26,v:.17*v});tone(236,{to:92,at,d:.13,v:.10*v,type:"triangle"});hiss({at,a:700,b:160,d:.07,v:.06*v,q:.8})}},
  no(){if(!ready())return;tone(N(45),{d:1.6,v:.06,type:"triangle",wet:1});tone(N(52),{at:.02,d:1.4,v:.035,wet:1})},
  stutter(){if(alone("st",.05))for(let i=0;i<4;i++)tone(N(62+(i%2)*5),{at:i*.09,d:.05,v:.028,type:"square"})},
  notice(){if(!alone())return;[[76,0],[71,.13],[76,.26]].forEach(([n,at])=>tone(N(n),{at,d:.4,v:.045,type:"triangle",wet:1}))},
  think(){if(!ready())return;for(let i=0;i<16;i++)tone(N(60+[0,3,7,10,12,15][Math.random()*6|0]),{at:i*.065,d:.12,v:.022,type:"square",wet:1})},
  dust(){if(alone("ds",.4))hiss({a:5200,b:1500,d:.45,v:.010,q:.7,wet:1})},
  error(){if(!ready())return;const k=Math.random()*3|0;if(k===0){tone(N(67),{d:.22,v:.05,type:"triangle"});tone(N(63),{at:.09,d:.3,v:.05,type:"triangle"})}else if(k===1){tone(N(55),{d:.16,v:.030,type:"square"})}else{tone(N(76),{d:.35,v:.04});tone(N(83),{d:.35,v:.03})}},
  /* the receipt printer: a head that runs across, a feed, and the total */
  print(last){if(!ready("pr",.03))return;for(let i=0;i<(last?6:4);i++)tone(1750+Math.random()*500,{at:i*.011,d:.012,v:.014,type:"square"});hiss({a:3200,b:1900,d:.045,v:.030,q:1.4})},
  feed(back){if(ready())hiss(back?{a:900,b:3400,d:.20,v:.045,q:1}:{a:420,b:900,d:.14,v:.040,q:1.2})},
  /* D minor, as reviewed */
  squeak(){if(!ready("sq",1.2))return;[86,89,93].forEach((n,i)=>tone(N(n)*.94,{to:N(n),at:.55+i*.17,d:.13,v:.020,type:"triangle"}))},
  total(){if(!ready())return;tone(N(88),{d:.5,v:.030,wet:1});tone(N(93),{at:.07,d:.7,v:.026,wet:1})},
  close(){if(ready())tone(700,{to:180,d:.07,v:.05,type:"square"})},
  open(){if(!ready())return;[57,64,69].forEach((n,i)=>tone(N(n),{at:i*.05,d:.35,v:.045,type:"triangle",wet:1}))},
  deny(){if(!ready())return;tone(150,{d:.14,v:.06,type:"square"});tone(100,{at:.13,d:.24,v:.06,type:"square"})},
  mood(i){if(!awake)return;const r=[[55,82.41,110.3],[43.65,65.41,87.5],[36.71,73.42,110.3]][i%3];drone.forEach((o,k)=>o.frequency.setTargetAtTime(r[k],ac.currentTime,1.1))},
  toggle(){mode={on:"anc",anc:"off",off:"on"}[mode];on=mode!=="off";try{ddStore.set("cybabes-audio",mode)}catch(e){}if(out){out.gain.setTargetAtTime(on?1.1:0,ac.currentTime,.12);amb.gain.setTargetAtTime(mode==="on"?1:0,ac.currentTime,.25)}if(on&&ac&&ac.state==="suspended")ac.resume();label()},
  get state(){return{on,mode,awake,ctx:ac,out}}
};
if(btn)btn.addEventListener("click",()=>{if(btn._skip){btn._skip=false;if(!on)S.toggle();return}S.toggle()});
document.addEventListener("visibilitychange",()=>{if(!ac||!awake)return;if(document.hidden)ac.suspend();else if(on)ac.resume()});
label();return S})();
