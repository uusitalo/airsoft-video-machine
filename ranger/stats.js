// On the tactics map the trees open up round soldiers and places: a small picture of where the holes are, laid over the screen
const HOLE=(()=>{const c=document.createElement('canvas');c.width=320;c.height=200;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;const u={uHoT:{value:t},uHoR:{value:new THREE.Vector2(1,1)},uTop:{value:0}};
return{c,x,t,u,on:v=>{u.uTop.value=v?1:0},size:(w,h)=>u.uHoR.value.set(1/w,1/h),decl:'uniform sampler2D uHoT;uniform vec2 uHoR;uniform float uTop;float hole(){return uTop>.5?texture2D(uHoT,gl_FragCoord.xy*uHoR).r:0.;}\n',
 // for ordinary materials with see-through leaves
 cut(m){const pre=m.onBeforeCompile;m.onBeforeCompile=q=>{pre?.call(m,q);Object.assign(q.uniforms,u);q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\n'+HOLE.decl).replace('#include <alphatest_fragment>','{float ho=hole();if(ho>.02&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<ho)discard;}\n#include <alphatest_fragment>')};const k=m.customProgramCacheKey?.bind(m);m.customProgramCacheKey=()=>'hole'+(k?.()??'');m.needsUpdate=true}}})();
// Statistics: what you did in this game and in all games. Kept in this browser only.
const STATS=(()=>{
const K='ranger-stats-v1',N0={games:0,win:0,loss:0,draw:0,shots:0,hits:0,thrown:0,ghits:0,gun:0,outs:0,aid:0,time:0,walk:0,drive:0,top:0,far:0,farG:'',best:0};
let D={v:1,t:{...N0},g:{},L:[]},C=null,last=null,dirty=0,at=0;
const num=(v,m=1e9)=>typeof v=='number'&&v>=0&&v<=m?v:0,str=(v,n)=>typeof v=='string'?v.slice(0,n):'';
try{const q=JSON.parse(localStorage.getItem(K));if(q?.v==1){for(const k in N0)D.t[k]=k=='farG'?str(q.t?.[k],24):num(q.t?.[k]);for(const k in q.g||{})if(+k==99||ARMS.G[+k]&&+k<ARMS.NG){const g=q.g[k];D.g[+k]={s:num(g.s),h:num(g.h),far:num(g.far,400)}}D.L=(Array.isArray(q.L)?q.L:[]).filter(x=>x&&typeof x=='object').slice(0,30).map(x=>({d:num(x.d,1e14),m:str(x.m,16),p:str(x.p,30),r:'wld'.includes(x.r)?x.r:'',s:num(x.s),h:num(x.h),o:num(x.o),far:num(x.far,400),t:num(x.t)}))}}catch{}
const save=()=>{if(!dirty)return;dirty=0;try{localStorage.setItem(K,JSON.stringify(D))}catch{}};
addEventListener('pagehide',()=>{end('');save()});document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const nm=k=>+k==99?'BB grenade':ARMS.G[k].n,add=(k,v)=>{D.t[k]+=v;if(C)C[k]=(C[k]||0)+v;dirty=1},gunOf=(o,k)=>o[k]??={s:0,h:0,far:0};
const begin=(m,p)=>{if(C)end('');C={m,p,g:{},shots:0,hits:0,thrown:0,ghits:0,gun:0,outs:0,aid:0,time:0,walk:0,drive:0,far:0};last=null};
// r: w won, l lost, d a draw, empty when the game was left before the end
const end=r=>{if(!C)return;const c=C;C=null;c.r=r;last=c;if(!r&&!c.shots&&c.time<30)return;const t=D.t;if(r){t.games++;t[{w:'win',l:'loss',d:'draw'}[r]]++}t.best=Math.max(t.best,c.hits);D.L.unshift({d:Date.now(),m:c.m,p:c.p,r,s:c.shots,h:c.hits,o:c.outs,far:c.far,t:Math.round(c.time)});D.L.length=Math.min(30,D.L.length);dirty=1;save()};
const shot=k=>{if(k<99)k%=ARMS.NG;add(k<99?'shots':'thrown',1);gunOf(D.g,k).s++;if(C)gunOf(C.g,k).s++},
hit=(k,d)=>{if(k<99)k%=ARMS.NG;else add('ghits',1);add('hits',1);for(const o of C?[D.g,C.g]:[D.g]){const g=gunOf(o,k);g.h++;g.far=Math.max(g.far,Math.round(d))}if(C&&k<99)C.far=Math.max(C.far,Math.round(d));if(k<99&&d>D.t.far){D.t.far=Math.round(d);D.t.farG=nm(k)}};
const tick=(dt,walk,drive)=>{if(C){add('time',dt)}if(walk)add('walk',walk*dt);if(drive>.3){add('drive',drive*dt);if(drive*3.6>D.t.top)D.t.top=drive*3.6}if(dirty&&(at+=dt)>15){at=0;save()}};
// ---- showing it
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},pc=(h,s)=>s?Math.round(h/s*100)+' %':'–',tm=s=>s<60?Math.round(s)+' s':s<3600?Math.round(s/60)+' min':(s/3600).toFixed(1)+' h',km=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(1)+' km';
const tiles=L=>{const b=el('div','stt');for(const[t,v]of L){const d=el('div');d.append(el('b','',v),el('span','',t));b.append(d)}return b};
const table=(H,R)=>{const t=el('table');const w=t.insertRow();H.forEach(h=>w.append(el('th','',h)));for(const r of R){const w=t.insertRow();r.forEach((c,i)=>{const e=el(i?'td':'th');if(c&&typeof c=='object'){if(c.c){const d=el('i','dot');d.style.background=c.c;e.append(d)}if(c.f){const m=el('img','pf');m.src=c.f;m.alt='';e.append(m)}e.append(c.t);if(c.me)w.className='me'}else e.textContent=c;w.append(e)})}return t};
const guns=g=>Object.entries(g).filter(([,q])=>q.s||q.h).sort((a,b)=>b[1].h-a[1].h||b[1].s-a[1].s).map(([k,q])=>[nm(k),q.s,q.h,pc(q.h,q.s),q.far?q.far+' m':'–']);
const mineT=c=>{const f=document.createDocumentFragment();f.append(tiles([['Hits',c.hits],['Accuracy',pc(c.hits-c.ghits,c.shots)],['Longest hit',c.far?c.far+' m':'–'],['Times out',c.outs],...(c.gun?[['Guns hit',c.gun]]:[]),...(c.aid?[['Bandaged',c.aid]]:[]),['Walked',km(c.walk)]]));const G=guns(c.g);if(G.length>1)f.append(table(['Your guns','Shots','Hits','Accuracy','Longest'],G));return f};
// everybody in the game: rows of {n name, c colour, me, s shots, h hits, o times out}
const board=L=>table(['Player','Hits','Shots','Accuracy','Out'],L.sort((a,b)=>b.h-a.h||a.o-b.o||(a.s||0)-(b.s||0)).map(p=>[{t:p.n,c:p.c,me:p.me,f:p.f},p.h,p.s??'–',p.s==null?'–':pc(p.h,p.s),p.o]));
const RES={w:'Won',l:'Lost',d:'Draw','':'Left'};
const page=()=>{const t=D.t,b=el('div','stp');if(!t.shots&&!D.L.length&&!t.drive){b.append(el('p','','Nothing yet. Play a game and your shots, hits, accuracy and longest hit show up here.'));return b}
 b.append(tiles([['Games',t.games],['Won',t.win+(t.games?', '+pc(t.win,t.games):'')],['Hits',t.hits],['Accuracy',pc(t.hits-t.ghits,t.shots)],['Longest hit',t.far?t.far+' m':'–'],['Most hits in a game',t.best],['Times out',t.outs],['Hits per time out',t.outs?(t.hits/t.outs).toFixed(1):'–'],['Time in games',tm(t.time)],['Walked',km(t.walk)],[TRUCK+' driven',km(t.drive)],['Top speed',Math.round(t.top)+' km/h'],...(t.gun?[['Guns hit',t.gun]]:[]),...(t.aid?[['Bandaged',t.aid]]:[])]));
 const G=guns(D.g);if(G.length)b.append(el('h3','','Guns'),table(['Gun','Shots','Hits','Accuracy','Longest'],G));
 if(D.L.length){b.append(el('h3','','Latest games'),table(['Game','Result','Hits','Accuracy','Out'],D.L.slice(0,12).map(g=>[new Date(g.d).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+', '+[g.p,g.m].filter(Boolean).join(', '),RES[g.r],g.h,pc(g.h,g.s),g.o])))}
 return b};
return{begin,end,shot,hit,tick,out:()=>add('outs',1),gun:()=>add('gun',1),aid:()=>add('aid',1),mineT,board,page,clear(){D={v:1,t:{...N0},g:{},L:[]};dirty=1;save()},get on(){return!!C},get cur(){return C},get last(){return last},get all(){return D}}})();
