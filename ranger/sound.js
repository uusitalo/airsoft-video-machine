// Sounds with a place: every one comes from where it happens, so that steps, shots and BBs hitting things can be found by ear.
// All of them are made here from noise and a few tones, there are no recordings.
function makeSound(X){// X: ac(), cam, on(), nature(), winter(), night(), wind()
const S={},R=Math.random,V=(x,y,z)=>new THREE.Vector3(x,y,z),B={};let out=null,live=0,A=null,amb=null,fw=V(0,0,0),up=V(0,0,0);
const buf=(k,sec,f)=>B[k]||(B[k]=[0,1,2].map(v=>{const n=A.sampleRate*sec|0,b=A.createBuffer(1,n,A.sampleRate),a=b.getChannelData(0);f(a,n,A.sampleRate,v);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(a[i]));if(m)for(let i=0;i<n;i++)a[i]*=.9/m;return b}));
// low-passed noise, c 0..1: the smaller the duller
const dull=(a,n,c,env)=>{let y=0;for(let i=0;i<n;i++){y+=(R()*2-1-y)*c;a[i]+=y*env(i/n)}},tone=(a,n,sr,f,d,g,ph=0)=>{for(let i=0;i<n;i++)a[i]+=Math.sin(i/sr*6.2832*f+ph)*Math.exp(-i/sr/d)*g};
const MK={
 wood:()=>buf('wood',.09,(a,n,s,v)=>{tone(a,n,s,820+v*160,.014,1);tone(a,n,s,1710+v*210,.007,.6);dull(a,n,.5,t=>.8*Math.exp(-t*38))}),
 board:()=>buf('board',.14,(a,n,s,v)=>{tone(a,n,s,240+v*40,.030,1);tone(a,n,s,560+v*70,.018,.7);dull(a,n,.45,t=>.7*Math.exp(-t*34))}),
 metal:()=>buf('metal',.42,(a,n,s,v)=>{for(const[f,d,g]of[[1860,.11,.6],[2790,.08,.8],[4310,.05,.7],[6120,.03,.5]])tone(a,n,s,f*(1+v*.06),d,g,v);dull(a,n,.8,t=>.5*Math.exp(-t*160))}),
 sheet:()=>buf('sheet',.34,(a,n,s,v)=>{for(const[f,d,g]of[[410,.09,.8],[690,.07,.7],[1240,.05,.6],[2150,.03,.5]])tone(a,n,s,f*(1+v*.08),d,g,v);dull(a,n,.7,t=>.7*Math.exp(-t*70))}),
 rock:()=>buf('rock',.06,(a,n,s,v)=>{tone(a,n,s,2900+v*300,.004,.8);dull(a,n,.75,t=>Math.exp(-t*34))}),
 leaf:()=>buf('leaf',.20,(a,n,s)=>{let y=0;for(let i=0;i<n;i++){const t=i/n,w=R()*2-1;y+=(w-y)*.35;a[i]=(w-y)*(R()<.06+.30*Math.exp(-t*7)?1:.10)*Math.exp(-t*7)}}),
 soil:()=>buf('soil',.08,(a,n)=>dull(a,n,.16,t=>Math.exp(-t*22))),
 snow:()=>buf('snow',.09,(a,n)=>dull(a,n,.28,t=>Math.exp(-t*16))),
 body:()=>buf('body',.10,(a,n,s)=>{tone(a,n,s,150,.022,.9);dull(a,n,.30,t=>Math.exp(-t*20))}),
 rubber:()=>buf('rubber',.10,(a,n,s)=>{tone(a,n,s,190,.026,1);dull(a,n,.12,t=>.6*Math.exp(-t*20))}),
 sand:()=>buf('sand',.09,(a,n)=>dull(a,n,.22,t=>Math.exp(-t*20))),
 // steps: a heel and a sole on dry ground, snow, gravel, a hard road and through bushes
 stepSoil:()=>buf('stepSoil',.24,(a,n,s)=>{for(let i=0;i<n;i++){const t=i/n,e=Math.exp(-((t-.12)**2)/.004)+.7*Math.exp(-((t-.48)**2)/.012);a[i]=(R()*2-1)*e*(R()<.16?1:.16)}let y=0;for(let i=0;i<n;i++){y+=(a[i]-y)*.42;a[i]=y}tone(a,n,s,74,.035,.35)}),
 stepSnow:()=>buf('stepSnow',.30,(a,n)=>{let y=0;for(let i=0;i<n;i++){const t=i/n,e=Math.sin(Math.min(1,t*1.25)*Math.PI)**1.4,g=.35+.65*Math.abs(Math.sin(t*88+Math.sin(t*31)*2));y+=((R()*2-1)-y)*.55;a[i]=y*e*g}}),
 stepGravel:()=>buf('stepGravel',.24,(a,n)=>{for(let i=0;i<n;i++){const t=i/n,e=Math.exp(-((t-.15)**2)/.006)+.8*Math.exp(-((t-.5)**2)/.02);a[i]=(R()*2-1)*e*(R()<.07?1:.12)}}),
 stepRoad:()=>buf('stepRoad',.16,(a,n,s)=>{tone(a,n,s,118,.018,.8);dull(a,n,.5,t=>.8*Math.exp(-t*26)+.35*Math.exp(-((t-.5)**2)/.006))}),
 stepBush:()=>buf('stepBush',.38,(a,n)=>{let y=0;for(let i=0;i<n;i++){const t=i/n,w=R()*2-1;y+=(w-y)*.3;a[i]=(w-y)*Math.sin(Math.min(1,t*1.1)*Math.PI)*(R()<.22?1:.12)}}),
 // guns: electric gear box, gas gun with its bolt, spring sniper, pump
 aeg:()=>buf('aeg',.085,(a,n,s,v)=>{dull(a,n,.55,t=>Math.exp(-t*22));tone(a,n,s,430+v*25,.010,.6);for(let i=0;i<n;i++){const t=i/s;a[i]+=((t*(820+v*30)%1)*2-1)*.20*Math.exp(-i/n*7);a[i]+=(i>n*.45&&i<n*.52?(R()*2-1)*.35:0)}}),
 gas:()=>buf('gas',.16,(a,n,s)=>{dull(a,n,.75,t=>Math.exp(-t*24));tone(a,n,s,180,.018,.9);for(let i=n*.32|0;i<n*.40;i++)a[i]+=(R()*2-1)*.45}),
 bolt:()=>buf('bolt',.14,(a,n,s)=>{dull(a,n,.38,t=>Math.exp(-t*26));tone(a,n,s,240,.020,.8)}),
 magOut:()=>buf('magOut',.10,(a,n,s)=>{tone(a,n,s,1500,.006,.7);dull(a,n,.6,t=>Math.exp(-t*30)+.5*Math.exp(-((t-.5)**2)/.004))}),
 magIn:()=>buf('magIn',.13,(a,n,s)=>{dull(a,n,.45,t=>.6*Math.exp(-((t-.25)**2)/.004)+Math.exp(-((t-.6)**2)/.002));tone(a,n,s,330,.02,.3)}),
 cloth:()=>buf('cloth',.34,(a,n)=>{let y=0;for(let i=0;i<n;i++){const t=i/n;y+=((R()*2-1)-y)*.22;a[i]=y*Math.sin(t*Math.PI)*(.5+.5*Math.sin(t*23))}}),
 pin:()=>buf('pin',.22,(a,n,s)=>{tone(a,n,s,3350,.05,.8);tone(a,n,s,5020,.03,.6);dull(a,n,.8,t=>.5*Math.exp(-t*90))}),
 bird:()=>buf('bird',.55,(a,n,s,v)=>{const N=3+v*2;for(let k=0;k<N;k++){const o=n*(.02+k*.9/N)|0,L=s*(.05+.03*v)|0,f=3100+v*650+(k%2)*420;let ph=0;for(let i=0;i<L&&o+i<n;i++){const t=i/L;ph+=6.2832*(f+(v==1?900*Math.sin(t*9):-1300*t*t+500*t))/s;a[o+i]+=Math.sin(ph)*Math.sin(t*Math.PI)**2}}}),
 owl:()=>buf('owl',1.9,(a,n,s)=>{for(const[t0,d]of[[.05,.38],[.95,.16],[1.2,.55]]){const o=t0*s|0,L=d*s|0;let ph=0;for(let i=0;i<L&&o+i<n;i++){const t=i/L;ph+=6.2832*(372+14*Math.sin(t*3))/s;a[o+i]+=(Math.sin(ph)+.18*Math.sin(ph*2))*Math.sin(t*Math.PI)**.8}}})};
const ready=()=>{const a=X.ac();if(!a||!X.on())return 0;if(A!==a){A=a;for(const k in B)delete B[k];out=A.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=5;out.connect(A.destination);amb=null}return A.state=='running'};
// where the ears are
S.ears=()=>{if(!ready())return;const c=X.cam,l=A.listener,p=c.position,t=A.currentTime;fw.set(0,0,-1).applyQuaternion(c.quaternion);up.set(0,1,0).applyQuaternion(c.quaternion);if(l.positionX){l.positionX.setValueAtTime(p.x,t);l.positionY.setValueAtTime(p.y,t);l.positionZ.setValueAtTime(p.z,t);l.forwardX.setValueAtTime(fw.x,t);l.forwardY.setValueAtTime(fw.y,t);l.forwardZ.setValueAtTime(fw.z,t);l.upX.setValueAtTime(up.x,t);l.upY.setValueAtTime(up.y,t);l.upZ.setValueAtTime(up.z,t)}else{l.setPosition(p.x,p.y,p.z);l.setOrientation(fw.x,fw.y,fw.z,up.x,up.y,up.z)}};
// play k at p. g loudness, ref the distance where it starts to fade, max not heard further than this, ear 1 when the direction matters most
S.at=(k,p,g=.3,o={})=>{if(!ready()||!MK[k])return 0;const c=X.cam.position,dx=p?p.x-c.x:0,dy=p?p.y-c.y:0,dz=p?p.z-c.z:0,D=Math.hypot(dx,dy,dz),max=o.max||60;if(D>max)return 0;const ref=o.ref||3,v=g*ref/(ref+Math.max(0,D-ref));if(v<.004||live>=34&&v<.05||live>=54)return 0;const L=MK[k](),n=A.createBufferSource(),q=A.createGain();n.buffer=L[R()*L.length|0];n.playbackRate.value=(o.rate||1)*(.93+R()*.14);q.gain.value=v;let e=n;/* far away the high part is lost in the woods */if(D>9){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(650,15000*Math.exp(-D/26));e.connect(f);e=f}e.connect(q);if(p&&D>.4){const a=A.createPanner();a.panningModel=o.ear&&D<45?'HRTF':'equalpower';a.distanceModel='linear';a.rolloffFactor=0;const x=c.x+dx,y=c.y+dy,z=c.z+dz;if(a.positionX){a.positionX.value=x;a.positionY.value=y;a.positionZ.value=z}else a.setPosition(x,y,z);q.connect(a);a.connect(out)}else q.connect(out);live++;n.onended=()=>{live--;try{q.disconnect()}catch{}};n.start(A.currentTime+(o.wait||0));return 1};
// a BB or a grenade meets something. m: the kind of thing
const HITS={tree:['wood',.34],log:['wood',.32],logs:['wood',.32],brush:['leaf',.22],juniper:['leaf',.24],bush:['leaf',.24],pole:['wood',.30],board:['board',.34],crate:['board',.34],pallets:['board',.34],wall:['board',.34],house:['board',.32],sheet:['sheet',.34],rock:['rock',.30],car:['metal',.36],barrel:['metal',.36],tyres:['rubber',.30],sandbags:['sand',.24],body:['body',.40],soil:['soil',.16],snow:['snow',.13]};
S.hit=(m,p,near)=>{const h=HITS[m]||HITS.board;return S.at(h[0],p,h[1],{ref:2.6,max:h[1]>.3?55:34,ear:near})};
S.shot=(gun,p,me)=>S.at(gun=='bolt'?'bolt':gun=='gas'?'gas':'aeg',me?null:p,me?.26:gun=='bolt'?.42:gun=='gas'?.60:.50,{ref:5,max:150,ear:1,rate:gun=='mg'?.86:gun=='smg'?1.1:1});
S.step=(sf,p,g,me)=>S.at({snow:'stepSnow',gravel:'stepGravel',road:'stepRoad',bush:'stepBush'}[sf]||'stepSoil',me?null:p,g,{ref:2.2,max:32,ear:1});
// wind in the trees, louder in a gust; now and then a bird, at night an owl far away
S.air=dt=>{if(!ready()){return}const on=X.nature();if(!amb){if(!on)return;const n=A.createBufferSource(),b=A.createBuffer(1,A.sampleRate*6,A.sampleRate),a=b.getChannelData(0);let y=0,z=0;for(let i=0;i<a.length;i++){y+=((R()*2-1)-y)*.06;z+=(y-z)*.5;a[i]=z*5}for(let i=0,N=A.sampleRate>>1;i<N;i++){const k=i/N;a[i]=a[i]*k+a[a.length-N+i]*(1-k)}n.buffer=b;n.loop=true;n.loopEnd=5.5;const f=A.createBiquadFilter(),g=A.createGain();f.type='bandpass';f.frequency.value=420;f.Q.value=.35;g.gain.value=0;n.connect(f);f.connect(g);g.connect(out);n.start();amb={g,f,b:4,t:0}}
 amb.t+=dt;const w=X.wind(),k=on?.012+.020*w*(.75+.25*Math.sin(amb.t*.31)+.2*Math.sin(amb.t*.83)):0,t=A.currentTime;amb.g.gain.setTargetAtTime(k,t,.5);amb.f.frequency.setTargetAtTime(330+150*w,t,.8);if(!on)return;if((amb.b-=dt)<0){const nt=X.night(),c=X.cam.position,a=R()*6.28,d=22+R()*30;if(nt==1){amb.b=35+R()*60;S.at('owl',V(c.x+Math.cos(a)*48,c.y+12,c.z+Math.sin(a)*48),.10,{ref:20,max:90,ear:1,rate:.9})}else{amb.b=(X.winter()?14:nt==2?7:4)+R()*14;S.at('bird',V(c.x+Math.cos(a)*d,c.y+9,c.z+Math.sin(a)*d),X.winter()?.05:.10,{ref:14,max:80,ear:1,rate:.85+R()*.35})}}};
S.quiet=()=>{if(amb&&A)amb.g.gain.setTargetAtTime(0,A.currentTime,.2)};
S.kinds=Object.keys(MK);S.make=(k,a)=>{A=a;delete B[k];return MK[k]()};Object.defineProperty(S,'live',{get:()=>live});
return S}
