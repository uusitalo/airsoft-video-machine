// Phones and tablets: a thumb stick, round buttons, pedals and a wake lock. Only made when the page runs on a touch device.
function makeTouch(X){// X: P, K, me, cv, look(dx,dy,k), cam(), driver(), fn{}
const{P,K,cv}=X,T={sx:0};let base=null,own=null,hint=0;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const b=(t,c,o)=>{const e=el('button','tb '+c,t);e.type='button';e.setAttribute('aria-label',o.l||t);let p=null;const up=()=>{if(!p)return 0;p=null;e.classList.remove('dn');o.up?.();return 1};
 e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();try{e.setPointerCapture(v.pointerId)}catch{}p=[v.clientX,v.clientY];e.classList.add('dn');o.down?.();if(o.buzz)navigator.vibrate?.(8)});
 e.addEventListener('pointermove',v=>{if(!p||!o.look)return;X.look(v.clientX-p[0],v.clientY-p[1],2);p=[v.clientX,v.clientY]});e.addEventListener('pointerup',()=>{if(up())o.tap?.()});e.addEventListener('pointercancel',up);e.oncontextmenu=v=>v.preventDefault();return e};
const hold=(t,c,k,o={})=>b(t,c,{down:()=>K[k]=1,up:()=>delete K[k],...o});
// the stick: rests in the corner, jumps under the thumb
const R=50,put=(x,y,kx=0,ky=0,on=0)=>{if(!base)return;const s=base.style;if(x==null){s.left=s.top=s.bottom='';base.classList.remove('on')}else{const r=base.parentNode.getBoundingClientRect();s.left=x-r.left+'px';s.top=y-r.top+'px';s.bottom='auto';base.classList.add('on')}base.firstChild.style.transform=`translate(${kx*R}px,${ky*R}px)`;base.classList.toggle('run',on&&ky<-.95)};
T.stick=(x0,y0,x,y)=>{let dx=(x-x0)/R,dy=(y-y0)/R;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}put(x0,y0,dx,dy,1);return[dx,dy]};T.rest=()=>put(null);
// steering with the same stick when you drive
T.takes=e=>{if(!P.on||!P.drive||!X.driver()||own||e.pointerType=='mouse')return 0;const r=cv.getBoundingClientRect();if(e.clientX-r.left>r.width*.45)return 0;own={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch{}T.stick(own.x,own.y,own.x,own.y);e.stopImmediatePropagation();e.preventDefault();return 1};
T.moves=e=>{if(own?.id!==e.pointerId)return 0;const q=T.stick(own.x,own.y,e.clientX,own.y)[0];T.sx=Math.sign(q)*Math.max(0,Math.abs(q)-.08)/.92;e.stopImmediatePropagation();return 1};
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(own?.id===e.pointerId){own=null;T.sx=0;T.rest()}},true);
// ---- what is on the screen
const letgo=()=>{for(const k of['fire','gas','rev',' '])delete K[k];T.w?.querySelectorAll('.dn:not(.aim)').forEach(e=>e.classList.remove('dn'))};addEventListener('touchend',e=>{if(!e.touches.length)letgo()});addEventListener('touchcancel',e=>{if(!e.touches.length)letgo()});
let key='';T.hud=h=>{{/* the same buttons stay under the fingers when the screen text changes */const k=[P.drive,P.drive&&X.driver(),P.fps,X.fn.night(),P.drive&&X.fn.modeName(),P.drive&&P.dmg.mode&&P.dmg.HIT.length?1:0].join();if(k===key&&base&&T.w){h.append(base,T.w,T.top);T.sync();return}key=k;letgo()}base=el('div','tstick');base.append(el('i'));const w=el('div','tpad'),F=X.fn,drive=P.drive,dr=drive&&X.driver();h.append(base,w);base.hidden=drive&&!dr;const top=el('div','ttop');top.append(b('☰','sm',{l:'Menu',tap:F.menu}));h.append(top);T.top=top;
 if(drive){if(dr)w.append(hold('Gas','gas','gas'),hold('Brake','brk','rev',{l:'Brake and reverse'}),hold('Hand','s1',' ',{l:'Handbrake'}));else w.append(hold('Fire','fire','fire',{look:1}));w.append(b('Cam','s2',{l:'Change seat or camera',tap:F.cam}),...(dr?[b(F.modeName(),'s3',{l:'Drive mode',tap:F.awd}),b('Pull out','s4',{tap:F.rescue}),...(P.dmg.mode&&P.dmg.HIT.length?[b('Repair','s7',{l:'Repair the truck',tap:P.repair})]:[])]:[]),...(P.fps?[b('Get out','s5',{tap:F.exit})]:[b('Stop','s5',{tap:F.stop})]))}
 else{w.append(hold('Fire','fire','fire',{look:1,buzz:1}),b('Aim','aim',{look:1,tap:()=>{X.me.ads=X.me.ads?0:1;T.sync()}}),b('Reload','s1',{tap:F.reload}),b('Low','s2',{l:'Stand, crouch or lie down',tap:()=>{X.me.crouch=(X.me.crouch+1)%3;T.sync()}}),b('Gun','s3',{l:'Change gun',tap:F.swap}),b('Smoke','s4',{tap:F.smoke}),...(F.night()?[b('Light','s5',{tap:F.lamp})]:[]),hold('Jump','s6',' '))}T.w=w;T.sync()};
T.sync=()=>{const w=T.w;if(!w||P.drive)return;w.querySelector('.aim')?.classList.toggle('dn',!!X.me.ads);const l=w.querySelector('.s2');if(l)l.textContent=['Stand','Crouch','Prone'][X.me.crouch]};
// ---- full screen, sideways, and the screen stays awake
let wake=null;T.go=()=>{const d=document.documentElement;try{const p=document.fullscreenElement?null:d.requestFullscreen?.({navigationUI:'hide'});(p||Promise.resolve()).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch{}try{navigator.wakeLock?.request('screen').then(w=>wake=w,()=>{})}catch{}if(!hint){hint=1;const r=el('div','trot','Turn the phone sideways for a bigger view');document.getElementById('stage').append(r);setTimeout(()=>r.remove(),7000)}};
T.end=()=>{key='';own=null;T.sx=0;try{wake?.release()}catch{}wake=null};
document.addEventListener('gesturestart',e=>e.preventDefault());
return T}
