// The team's radio: short messages from the computer players, written on the screen, with a click and, if you like, a voice.
// Between friends only the number of the message travels, never the text.
const RADIO=(()=>{const TX=[
 /*0 contact*/['Contact, {p}!','Enemy seen, {p}.','Movement, {p}.'],
 /*1 hit*/['I am hit!','Hit, I am out!'],
 /*2 got one*/['Got one, {p}.','One enemy down, {p}.'],
 /*3 falling back*/['Too many of them, falling back!','We pull back, cover us!'],
 /*4 covering*/['Covering you, go!','We keep their heads down.'],
 /*5 round the left*/['Going round the left.'],
 /*6 round the right*/['Going round the right.'],
 /*7 another way*/['Cannot get through here, taking another way.','They are waiting there, we go round.'],
 /*8 moving*/['Moving, {p}.','On the way, {p}.'],
 /*9 in place*/['In position, {p}.','We are set.'],
 /*10 push*/['Now, move up!','They are weak, push!'],
 /*11 help*/['Need help, {p}!'],
 /*12 coming to help*/['On our way to you.','Copy, coming to help.'],
 /*13 medic*/['Medic! {p}.'],
 /*14 medic comes*/['Medic coming, hold on.'],
 /*15 smoke*/['Smoke out!'],
 /*16 reloading*/['Changing magazine, cover me.'],
 /*17 lost them*/['Lost them, last seen {p}.'],
 /*18 back in*/['Back in the game.'],
 /*19 understood*/['Copy.','Understood, moving.'],
 /*20 regrouped*/['Regrouped, going again.'],
 /*21 plan: left*/['New plan, everyone goes left.','All together, round the left.'],
 /*22 plan: right*/['New plan, everyone goes right.','All together, round the right.'],
 /*23 plan: both sides*/['Split up, both sides.'],
 /*24 plan: wait*/['We stay here and let them come.'],
 /*25 plan: middle*/['Straight through the middle, fast.'],
 /*26 alone*/['I have an idea, going round alone.','I go alone, keep them busy.'],
 /*27 ambush*/['Waiting for them here, {p}.','Let them come closer.'],
 /*28 rush*/['I am going in, cover me!'],
 /*29 with a friend*/['I am with you.'],
 /*30 heard*/['I hear something, {p}.','Footsteps, {p}.']],COOL=[7,3,5,8,9,9,9,12,14,14,12,12,9,8,8,8,16,20,6,2,12,20,20,20,20,20,15,15,12,18,16],PRIO=[2,2,1,3,1,2,2,3,0,0,2,3,3,3,2,1,0,0,1,3,1,3,3,3,3,3,2,1,2,0,0];
// how a man likes to play. Everyone has his own way; the medic stays with the others and the sniper keeps his distance
const STY={rush:'Always wants forward',fox:'Goes round alone',lurk:'Waits in ambush',pal:'Stays with a friend',care:'Careful, uses cover'},PLN={left:21,right:22,both:23,wait:24,mid:25};
const style=(kind,med,gi,r)=>med?'pal':kind==1?r<.6?'lurk':'care':gi==5?r<.5?'care':'pal':r<.24?'rush':r<.46?'fox':r<.64?'lurk':r<.80?'pal':'care';
const KEY='ranger-radio',R={mode:2,send:null,N:TX.length,STY,PLN,style};try{const v=localStorage.getItem(KEY);if(v!=null&&+v>=0&&+v<3)R.mode=+v}catch{}
const last={a:{},b:{}},lt={a:-9,b:-9};let box=null,q=[],busy=0,ac=null,nb=null;const now=()=>performance.now()/1000;
const ctx=()=>{try{ac=ac||R.audio?.();return ac&&ac.state=='running'?ac:null}catch{return null}};
const hiss=(d,v=.05)=>{const a=ctx();if(!a)return;if(!nb){nb=a.createBuffer(1,a.sampleRate,a.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;n.buffer=nb;f.type='bandpass';f.frequency.value=1900;f.Q.value=.9;g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d-.02);g.gain.linearRampToValueAtTime(0,t+d);n.connect(f);f.connect(g);g.connect(a.destination);n.start(t,Math.random()*.4,d+.02)};
const beep=(f,d=.07,v=.035)=>{const a=ctx();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)};
// recorded voices: five people, every sentence and place on its own, put together here and sent through a radio
let CL=null,BF=[],ask=0,wv=null;const load=()=>{const a=ctx();if(ask||!a||R.mode!=2)return;ask=1;fetch('voice/clips.json').then(r=>r.json()).then(async j=>{for(let i=0;i<j.length;i++){const r=await fetch('voice/v'+i+'.mp3');if(!r.ok)throw 0;const d=await r.arrayBuffer();BF[i]=await new Promise((ok,no)=>a.decodeAudioData(d,ok,no))}CL=j}).catch(()=>{ask=0;R.fail=(R.fail||0)+1;if(R.fail>2)ask=1})};
// say the pieces one after another. near: straight to the ear from where he stands, otherwise through the radio
const speak=(i,keys,near)=>{const a=ctx();load();if(!a||!CL)return 0;const n=i%CL.length,M=CL[n],B=BF[n],K=keys.filter(k=>k&&M[k]);if(!B||!K.length)return 0;const rate=1+((i*7%5)-2)*.022,out=a.createGain();let head=out;
 if(near){const p=a.createStereoPanner?a.createStereoPanner():null,f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(1400,7000-near.d*190);out.gain.value=Math.min(.95,2.6/(1.6+near.d*.42));out.connect(f);if(p){p.pan.value=near.pan;f.connect(p);p.connect(a.destination)}else f.connect(a.destination)}
 else{const h=a.createBiquadFilter(),l=a.createBiquadFilter(),m=a.createBiquadFilter(),w=a.createWaveShaper(),g=a.createGain();if(!wv){wv=new Float32Array(512);for(let k=0;k<512;k++){const x=k/256-1;wv[k]=Math.tanh(x*3.2)*.8}}w.curve=wv;h.type='highpass';h.frequency.value=420;l.type='lowpass';l.frequency.value=3100;m.type='peaking';m.frequency.value=1700;m.gain.value=5;m.Q.value=.8;out.gain.value=.9;g.gain.value=.42;out.connect(h);h.connect(m);m.connect(w);w.connect(l);l.connect(g);g.connect(a.destination)}
 let t=a.currentTime+(near?.02:.16);for(const k of K){const[o,d]=M[k],s=a.createBufferSource();s.buffer=B;s.playbackRate.value=rate;s.connect(head);s.start(t,o,d);t+=d/rate+.03}return t-a.currentTime};
const pump=()=>{if(busy||!q.length)return;const[i,K]=q.shift();if(R.mode!=2||!R.sound?.()){q=[];return}const d=speak(i,K);hiss(.12);beep(1250);busy=1;if(!d){setTimeout(()=>{hiss(.10,.04);busy=0;pump()},700);return}hiss(d+.05,.010);setTimeout(()=>{hiss(.14,.045);busy=0;setTimeout(pump,140)},d*1000)};
const pieces=(c,v,p)=>[c+'.'+v%TX[c].length,...(p?p.includes("o'clock")?[p.split(', ')[0],Math.min(130,+p.split(', ')[1].split(' ')[0])+' metres']:p.includes(' from ')?[Math.min(130,+p.split(' ')[0])+' metres','from '+p.split(' from ')[1]]:[p]:[])];
const line=(w,x,c)=>{if(!box){box=document.createElement('div');box.id='radio';box.setAttribute('role','log');box.setAttribute('aria-label','Radio');(document.getElementById('stage')||document.body).append(box)}const p=document.createElement('p'),b=document.createElement('b');b.textContent=w;p.append(b,' '+x);if(PRIO[c]>2)p.className='hi';box.append(p);while(box.children.length>4)box.firstChild.remove();setTimeout(()=>p.classList.add('old'),5200);setTimeout(()=>p.remove(),6200)};
R.show=(w,c,v,p,i)=>{if(!R.mode||!TX[c])return;const x=TX[c][v%TX[c].length].replace('{p}',p||'here').replace('at here','here');line(w,x,c);if(R.mode==2){if(q.length>1)q.splice(0,q.length-1);q.push([i||0,pieces(c,v,TX[c][v%TX[c].length].includes('{p}')?p:'')]);pump()}else if(R.sound?.()){hiss(.09,.035);beep(1250,.05,.025)}};
// t team, s 1 for a squad, i its number, c number of the message, x z the place it is about, o the soldier with the radio in his hand
const who=(s,n)=>(s==1?'Squad ':s==2?'Your squad':'Soldier ')+(s==2?'':n),whoT=(s,n)=>!s&&!n?TRUCK:who(s,n);
R.say=(t,s,i,c,x,z,o)=>{if(R.off)return 0;const n=now(),L=last[t];if(n-(L[c]??-99)<COOL[c]||n-lt[t]<(PRIO[c]>2?.9:PRIO[c]>1?2:3.4))return 0;L[c]=n;lt[t]=n;const v=Math.random()*8|0;if(o)o.radio=n;const p=x==null?'':R.place(x,z);R.send?.({k:'rad',t,s,n:i,c,v,x:x==null?null:Math.round(x),z:z==null?null:Math.round(z)});const h=R.here?.(),d=h&&o&&o.x!=null?Math.hypot(o.x-h.x,o.z-h.z):99;if(t===R.team?.())R.show(whoT(s,i),c,v,p,i);else if(d<26&&R.mode==2&&R.sound?.()){/* an enemy close by: you hear him shout, but it is not on your radio */const g=Math.atan2(o.z-h.z,o.x-h.x)+h.yaw;speak(i+2,pieces(c,v,TX[c][v%TX[c].length].includes('{p}')?p:''),{d,pan:Math.max(-.9,Math.min(.9,Math.sin(g)))})}return 1};
R.online=room=>{R.send=m=>room.send(m);let a=0;room.onMsg((q,m)=>{if(m?.k=='rad'&&now()-a>.6){a=now();R.got(m)}})};
// the nearest place that has a name, or how far it is from you
R.place=(x,z)=>{let b=null,m=42;for(const p of WORLD.PLACES||[]){const d=Math.hypot(p.x-x,p.z-z);if(d<m){m=d;b=p}}if(b)return(m<14?'at ':'near ')+b.n;const h=R.here?.();if(h){const d=Math.hypot(h.x-x,h.z-z);if(d>8&&h.yaw!=null){const a=Math.atan2(z-h.z,x-h.x)+h.yaw,k=((Math.round(a/(Math.PI/6))%12)+12)%12||12;return k+" o'clock, "+Math.round(d/10)*10+' metres'}}for(const p of WORLD.PLACES||[]){const d=Math.hypot(p.x-x,p.z-z);if(d<(b?.d??130))b={d,n:p.n}}return b?Math.round(b.d/10)*10+' metres from '+b.n:'in the woods'};
// from a friend's computer: only whole, small numbers are taken
R.got=m=>{const n=(v,a,b)=>typeof v=='number'&&Number.isFinite(v)&&v>=a&&v<=b;if(!m||(m.t!='a'&&m.t!='b')||m.t!==R.team?.()||!n(m.c,0,TX.length-1)||!n(m.v,0,9)||!R.mode)return;const w=whoT(m.s===1?1:0,n(m.n,0,60)?m.n|0:0);const q=n(m.x,-400,400)&&n(m.z,-400,400);R.show(w,m.c|0,m.v|0,q?R.place(m.x,m.z):'',m.n|0)};
R.clear=()=>{q=[];busy=0;box?.replaceChildren();for(const t of['a','b']){last[t]={};lt[t]=-9}};R.set=v=>{R.mode=v;try{localStorage.setItem(KEY,v)}catch{}if(v<2)q=[];else load()};R.warm=()=>load();R.test=()=>[!!CL,BF.length];R.speak=speak;R.NAMES=['Radio: off','Radio: text','Radio: text and voice'];return R})();
