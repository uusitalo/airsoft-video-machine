// Game controllers (Xbox, PlayStation, Switch Pro and others that the browser or the Mac app knows). Menus work like with the arrow keys.
function makePad(X){// X: P, K, me, look(dx,dy), fn{}, tac()
const{P,K}=X,D=document,T={on:0,name:''},was=[],DZ=.14;let last=0,run=0,rep=0,dir='',foc=null,lx0=0,held={};
const ax=(x,y,d=DZ)=>{const l=Math.hypot(x,y);if(l<d)return[0,0];const k=Math.min(1,(l-d)/(1-d))/l;return[x*k,y*k]};
const key=(k,t='keydown')=>(D.activeElement&&D.activeElement!==D.body?D.activeElement:D.body).dispatchEvent(new KeyboardEvent(t,{key:k,bubbles:true,cancelable:true}));
// ---- windows with buttons: move to the nearest button in the pushed direction
const seen=e=>{const r=e.getBoundingClientRect();return r.width>3&&r.height>3&&!e.disabled&&getComputedStyle(e).visibility!='hidden'};
const box=()=>{const l=D.getElementById('lobby');if(l&&!l.hidden)return l;const s=X.shop();if(s)return s;return D.querySelector('#play .pause')||D.querySelector('#play .btns')?.parentNode||null};
const list=b=>[...b.querySelectorAll('button,input,select,a[href]')].filter(seen);
const go=(b,d)=>{const L=list(b);if(!L.length)return;let c=L.includes(D.activeElement)?D.activeElement:null;if(!c){L[0].focus();return}const mid=e=>{const r=e.getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2,r]},[x,y]=mid(c),v={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[d];let best=null,bs=1e9;
 if(c.type=='range'&&v[0]){c.value=+c.value+v[0]*(c.max-c.min)/20;c.dispatchEvent(new Event('input',{bubbles:true}));return}
 for(const e of L){if(e===c)continue;const[a,q]=mid(e),f=(a-x)*v[0]+(q-y)*v[1],s=Math.abs((a-x)*v[1])+Math.abs((q-y)*v[0]);if(f<4)continue;const w=f+s*2.2;if(w<bs){bs=w;best=e}}if(best){best.focus();best.scrollIntoView({block:'nearest'})}};
const press=b=>{const c=D.activeElement;if(!c||!b.contains(c)){const L=list(b);L[0]?.focus();return}if(c.tagName=='SELECT'){c.selectedIndex=(c.selectedIndex+1)%c.options.length;c.dispatchEvent(new Event('change',{bubbles:true}))}else c.click()};
const buzz=(g,a,ms)=>{try{g.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:a,weakMagnitude:a})}catch{}};
const free=()=>{const m=X.me;if(held.any){for(const k in held)if(k!='any')delete K[k];held={}}m.jx=m.jy=0;m.pg=m.psx=0;run=0};
const hold=(k,v)=>{if(v){if(!held[k]){held[k]=held.any=1;if(k=='g'||k=='h')X.me.tq=k}if(k!='fire'||held[k]<2)K[k]=1;held[k]=2}else if(held[k]){delete held[k];delete K[k]}};
T.poll=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;let g=null;try{for(const q of navigator.getGamepads?.()||[])if(q&&q.connected&&q.buttons.length>9&&(!g||q.mapping=='standard'&&g.mapping!='standard'))g=q}catch{}
 if(!g){if(T.on){T.on=0;X.me.pad=0;free()}return}T.on=1;T.name=g.id;const B=i=>{const b=g.buttons[i];return b?b.value||(b.pressed?1:0):0},dn=i=>B(i)>.4,hit=i=>dn(i)&&!was[i],[lx,ly]=ax(g.axes[0]||0,g.axes[1]||0),[rx,ry]=ax(g.axes[2]||0,g.axes[3]||0,.10),m=X.me;
 if(!D.hasFocus()&&!T.test){for(let i=0;i<17;i++)was[i]=dn(i);free();return}
 const used=lx||ly||rx||ry||[...Array(17).keys()].some(dn);if(used&&!m.pad){m.pad=1;D.body.classList.add('padon');if(P.on)X.fn.hud()}
 const w=box(),menu=X.menu()&&!w,tac=X.tac(),plan=tac?.on&&!tac.pup;
 if(w||menu||plan){if(lx0==0)free();lx0=1;/* up, down, left, right with the stick or the cross, repeats when held */
  let d=dn(12)||ly<-.5?'u':dn(13)||ly>.5?'d':dn(14)||lx<-.5?'l':dn(15)||lx>.5?'r':'';if(d!=dir){dir=d;rep=t+380;if(d)step(d)}else if(d&&t>rep){rep=t+110;step(d)}
  function step(d){if(w)go(w,d);else if(menu)key({u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'}[d])}
  if(hit(0)){if(w)press(w);else if(menu)key('Enter')}
  if(hit(1)){if(menu)key('Escape');else if(w){if(w.id=='lobby'){(w.querySelector('.back,.x')||[...list(w)].find(b=>/back|close|cancel|ok/i.test(b.textContent)))?.click()}else if(X.shop())key('Escape');else if(w.classList.contains('pause'))X.fn.menu()}}
  if(hit(9)&&w?.classList.contains('pause'))X.fn.menu();
  if(plan){/* the plan itself is drawn with a mouse or a finger, the camera can be moved */hold('w',ly<-.4);hold('s',ly>.4);hold('a',lx<-.4);hold('d',lx>.4)}}
 else if(P.fol){/* watching: the next or the one before, his eyes or behind him, look round */if(hit(5)||hit(15)||hit(0))P.folNext(1);if(hit(4)||hit(14))P.folNext(-1);if(hit(3))P.folEye();P.fl.off-=rx*2.4*dt;P.fl.pit=Math.max(-1,Math.min(.4,P.fl.pit-ry*1.4*dt))}
 else if(P.on&&(P.fps||P.drive||tac?.pup)){if(lx0){lx0=0;for(let i=0;i<17;i++)if(dn(i))was[i]=1}
  if(hit(9)){free();X.fn.menu()}
  else if(P.drive){m.psx=lx;m.pg=B(7)-B(6);hold(' ',dn(0));hold('fire',dn(5));if(rx||ry)X.look(rx*rx*Math.sign(rx)*900*dt,ry*Math.abs(ry)*600*dt);if(hit(3))X.fn.cam();if(hit(2))X.fn.awd();if(hit(4))X.fn.rescue();if(hit(1))P.fps?X.fn.exit():P.stopDrive()}
  else{if(hit(10))run=1;if(ly>-.4||m.ads)run=0;m.jx=lx;m.jy=run?-1:Math.max(-.94,ly);if(m.ads&&hit(10)||held.shift)hold('shift',dn(10));
   if(rx||ry){const c=v=>Math.sign(v)*(Math.abs(v)*.35+v*v*v*v*.65);X.look(c(rx)*1550*dt,c(ry)*1000*dt)}
   hold('fire',dn(7));const a=dn(6);if(a!=!!T.ads){T.ads=a;m.ads=a?1:0}hold(' ',dn(0));if(hit(1))m.crouch=m.crouch==1?0:1;if(hit(13))m.crouch=m.crouch==2?0:2;
   if(hit(2))m.aidV||m.near?0:X.fn.reload();hold('f',dn(2));if(hit(3))X.fn.swap();hold('g',dn(4));hold('h',dn(5));if(hit(12))X.fn.lamp();if(hit(15))X.fn.use();if(hit(14))X.fn.mode();hold('z',dn(11)&&lx<-.3);hold('x',dn(11)&&lx>.3);if(hit(8)&&tac?.pup)key('t')}
  if(m.out&&!T.out)buzz(g,.8,220);T.out=m.out;if(m.kick>.01&&!(T.k>.01))buzz(g,.18,45);T.k=m.kick}
 else free();
 for(let i=0;i<17;i++)was[i]=dn(i)};
T.keys=d=>d?'Triggers to drive and brake, left stick to steer, A handbrake, Y camera or seat, X for 4WD, LB to be pulled out, B to get out':'Left stick to move, click it to run, right stick to look, RT fire, LT aim, A jump, B crouch, cross down to lie down, X reload (hold it to bandage), Y second gun, LB smoke and RB grenade (hold for a longer throw), cross up flashlight, cross right '+TRUCK+', Menu button to pause';
const loop=t=>{requestAnimationFrame(loop);T.poll(t)};requestAnimationFrame(loop);return T}
