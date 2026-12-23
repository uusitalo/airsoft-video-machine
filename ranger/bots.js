// How the computer players think in the quick games: squads with jobs, moving in turns, and only knowing what somebody has seen or heard.
function makeBots(X){// X: units(), enemies(team), solid(), see.., P, FT(), HM, TAC(), GUN, clock
const B={t:0,sq:{a:[],b:[]},know:{a:new Map(),b:new Map()},on:0},R=Math.random,hy=Math.hypot,V2=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r],op=t=>t=='a'?'b':'a';
const U=()=>X.units(),lvl=()=>X.P.opt.level,nav=()=>X.TAC(),near=(x,z,r=9)=>nav().free(x,z,r)||[x,z];
B.reset=(O,key)=>{B.key=key;B.t=0;B.sq={a:[],b:[]};B.know={a:new Map(),b:new Map()};B.bt=0;B.plan={a:null,b:null};B.tell={a:new Map(),b:new Map()};B.it=0;B.O=O;nav().nav(O);B.on=1;B.n=0;for(const u of U()){u.sq=null;u.own=null;u.idT=0;u.mt=null}LT.length=0};
// ---- what the team knows
const learn=(t,e,x,z,sure)=>{const k=B.know[t].get(e);if(k&&!sure&&B.t-k.t<4)return;if(sure&&(!k||k.h||B.t-k.t>16)){/* seen, but the others know only after he has said it */const p=B.tell[t].get(e);if(!p||B.t-p[1]>2){B.tell[t].set(e,[B.t,B.t]);return}p[1]=B.t;if(B.t-p[0]<SENSE.TELL)return;B.tell[t].delete(e);if(B.t>1.5)B.new=[t,x,z]}B.know[t].set(e,{x,z,t:B.t,sure:sure?1:0,h:sure?0:1})};
// the radio: the men tell each other what they see and do, and act on it
const no=u=>U().filter(q=>q.team==u.team).indexOf(u)+1,radio=(u,c,x,z,sq)=>u&&RADIO.say(u.team,sq&&u.sq?1:0,sq&&u.sq?u.sq.i+1:no(u),c,x,z,u);
B.down=u=>{if(!B.on)return;if(!radio(u,U().some(q=>q!==u&&q.team==u.team&&q.med&&!q.out)&&R()<.5?13:1,u.x,u.z))0;const k=U().find(q=>q.team!=u.team&&!q.out&&q.f===u);if(k)radio(k,2,u.x,u.z);if(u.sq)u.sq.lost=B.t};
const fresh=(t,s=20)=>{const L=[];for(const[e,k]of B.know[t])if(!e.out&&B.t-k.t<s)L.push([e,k]);return L};
// a BB came close: get behind something that stands between, and stay down until it is quiet
B.duck=(u,e)=>{if(!B.on||u.out||(u.dkT||0)>B.t)return 0;u.dkT=B.t+1.5+R()*1.5;const x=e?.x??u.x+Math.cos(-u.yaw)*20,z=e?.z??u.z+Math.sin(-u.yaw)*20,d=Math.atan2(z-u.z,x-u.x),T=U().filter(q=>q!==u&&!q.out&&hy(q.x-u.x,q.z-u.z)<12).map(q=>[q.go?.[0]??q.x,q.go?.[1]??q.z]),c=nav().cover(u.x,u.z,d,hy(x-u.x,z-u.z)<16?6:11,T);u.dkA=d;u.dkH=B.t+(c?3:1.6)+R()*(u.sty=='care'?5:u.sty=='rush'?1.6:3.2);if(c&&hy(c[0]-u.x,c[1]-u.z)>.6){u.go=[c[0],c[1]];u.cov=null;u.st='dive';u.t=3.5;u.path=null}else{u.st='down';u.path=null;u.hm=c?[c[0],c[1]]:null}return 1};
B.heard=(u,e)=>{if(e&&B.on)learn(u.team,e,e.x+(R()-.5)*9,e.z+(R()-.5)*9,0)};
// noticing takes time: distance, posture, movement, shots, and which way you look
const aware=(u,e,dt)=>{const M=u.nb||(u.nb=new Map()),v=M.get(e)||0,L=u.see(e,u.p=='prone'?.45:1.62,1);if(!L){if(v)M.set(e,Math.max(0,v-dt*.35));return 0}const k=[.8,1.15,1.6][lvl()]*SENSE.rate(u,e,L,B.t),q=Math.min(1.7,v+k*dt);M.set(e,q);if(q>=1){learn(u.team,e,e.x,e.z,1);return L}return 0};
const look=(u,dt)=>{const r=SENSE.EYES(u),can=X.GUN[u.gi].ai[1]+4,L=[];for(const e of X.enemies(u.team)){const d=hy(e.x-u.x,e.z-u.z);if(d<r)L.push([d,e]);/* ears */if(d<76&&B.t-((u.he||(u.he=new Map())).get(e)||-9)>1.4){const h=SENSE.hear(u,e,d);if(h){u.he.set(e,B.t);const k=B.know[u.team].get(e);if(!k||B.t-k.t>3){if((!k||B.t-k.t>20)&&d<30)radio(u,30,h[0],h[1]);learn(u.team,e,h[0],h[1],0)}u.hd=[B.t,Math.atan2(h[1]-u.z,h[0]-u.x)]}}}L.sort((a,b)=>a[0]-b[0]);let b=null,m=1e9;for(const[d,e]of L.slice(0,7)){const s=aware(u,e,dt);if(B.new){const n=B.new;B.new=null;radio(u,0,n[1],n[2])}if(s&&s<can&&s*(e===u.f?.7:1)<m){m=s*(e===u.f?.7:1);b=e}}return b};
// ---- squads
const JOBS={base:'covers the others',left:'goes round the left',right:'goes round the right',push:'moves up the middle',guard:'stays behind',back:'pulls back'};B.JOBS=JOBS;
const form=t=>{const L=U().filter(u=>u.team==t),n=L.length,k=n<=5?2:n<=11?3:4,heavy=L.filter(u=>u.gi==5||u.kind==1||u.gi==6),rest=L.filter(u=>!heavy.includes(u)),S=[];if(heavy.length&&n>3)S.push({t,m:heavy.splice(0,Math.max(2,k)),h:1});const all=[...rest,...heavy];while(all.length)S.push({t,m:all.splice(0,all.length<k*1.6?all.length:k),h:0});S.forEach((s,i)=>{s.i=i;s.bold=.25+R()*.6;for(const u of s.m){u.sq=s;sty(u)}});return S};
// ---- the team has a plan of its own, and changes it when it does not work
const PW={left:{left:3.4,right:.25,push:.5},right:{right:3.4,left:.25,push:.5},both:{left:1.9,right:1.9,push:.2},wait:{base:3.2,guard:2.6,push:.12,left:.35,right:.35},mid:{push:4,left:.4,right:.4}};
const plan=t=>{const P=B.plan[t],d=X.score(t)-X.score(op(t));if(P&&B.t-P.t<(d-P.d<-2?18:75))return P;const L=Object.keys(PW).filter(k=>k!=P?.k),w=L.map(k=>k=='wait'?(d>2?1.6:d<-2?.15:.6):k=='mid'?(d<-3?1.5:.7):1);if(P&&d-P.d<-2)P.no=1;let r=R()*w.reduce((a,b)=>a+b,0),k=L[0];for(let i=0;i<L.length;i++)if((r-=w[i])<0){k=L[i];break}B.plan[t]={k,t:B.t,d};const u=U().find(u=>u.team==t&&!u.out);later(P?.2:2.5,()=>radio(u,RADIO.PLN[k],null,null,1));if(P)for(const s of B.sq[t])if(s.job!='back'&&!s.con)s.at=s.at||B.t-99;return B.plan[t]};
// ---- and every man has his own way of playing, and now and then an idea of his own
const sty=u=>u.sty||(u.sty=RADIO.style(u.kind,u.med,u.gi,R()));
const place=(F,f,l)=>{const q=WORLD.inside(F.x+Math.cos(F.d)*f-Math.sin(F.d)*l,F.z+Math.sin(F.d)*f+Math.cos(F.d)*l);return near(q[0],q[1])};
const goOwn=(u,F)=>{const o=u.own,P=o.L[o.i],d=Math.atan2(F.z-P[1],F.x-P[0]),c=nav().cover(P[0],P[1],d,8,U().filter(q=>q!==u&&q.seat).map(q=>q.seat))||P;u.seat=[c[0],c[1]];u.path=null;u.there=0;u.st=u.st=='peek'?u.st:'think';o.at=0;o.late=B.t+40};
const endOwn=u=>{u.own=null;u.idT=B.t+14+R()*22;const p=u.sq?.st?.[u.sq.k]?.p;if(p){const c=near(p[0]+(R()-.5)*6,p[1]+(R()-.5)*6,4);u.seat=[c[0],c[1]];u.path=null;u.there=0}};
const idea=(u,F,force)=>{const s=force||sty(u),sd=R()<.5?-1:1,t=u.team,say=(c,p)=>radio(u,c,p?.[0],p?.[1]);let L,w,k=s;
 if(s=='fox'){const v=sd*(32+R()*16);L=[place(F,-22,v),place(F,6+R()*6,v*.9),place(F,10,sd*9)];w=6;say(26)}
 else if(s=='lurk'){L=[u.kind==1?place(F,-52-R()*10,sd*(8+R()*22)):place(F,-12-R()*12,sd*(8+R()*18))];w=32+R()*22;later(5,()=>{if(u.own)say(27,L[0])})}
 else if(s=='rush'){L=[place(F,-13,(R()-.5)*16),place(F,-2,(R()-.5)*10)];w=4;say(28)}
 else if(s=='pal'){let b=null,m=70;for(const q of U())if(q!==u&&q.team==t&&!q.out){const d=hy(q.x-u.x,q.z-u.z)-(B.t-(q.lf??-99)<6?30:0);if(d<m){m=d;b=q}}if(!b)return;L=[near(b.x+(R()-.5)*6,b.z+(R()-.5)*6,5)];w=14;if(m<0)say(29)}
 else{L=[place(F,-34-R()*8,sd*(6+R()*16))];w=18}
 u.own={k,L,i:0,w,at:0};goOwn(u,F)};
const ideas=t=>{const A=U().filter(u=>u.team==t&&!u.out);let n=A.filter(u=>u.own).length;const F=frame(t);for(const u of A){if(!u.sq||u.sq.job=='back'){if(u.own)u.own=null;continue}/* nobody stands in one place for ever */if(u.mt==null||hy(u.x-u.mx,u.z-u.mz)>3){u.mx=u.x;u.mz=u.z;u.mt=B.t}const slow=B.t-u.mt;if(slow>(u.f?48:u.own?.k=='lurk'?55:30)){u.mt=B.t-8;u.f=null;u.st='think';idea(u,F,R()<.5?'rush':'fox');u.brk=B.t;continue}
  const o=u.own;if(o){if(u.there&&!o.at)o.at=B.t;if(o.at&&B.t-o.at>o.w||B.t>o.late){if(++o.i<o.L.length)goOwn(u,F);else endOwn(u)}continue}
  if(u.idT==null||!u.idT){u.idT=B.t+5+R()*20;continue}if(B.t<u.idT||n>=Math.max(1,A.length*.4)||u.f)continue;if(R()<[.5,.75,.9][lvl()]){idea(u,F);n++}else u.idT=B.t+10+R()*12}};
const alive=s=>s.m.filter(u=>!u.out);
const frame=t=>{const O=B.O,b=X.base(t),e=X.base(op(t)),K=fresh(t,18);let x=O.x,z=O.z,w=.35*U().length/2;x*=w;z*=w;let W=w;for(const[,k]of K){const q=k.sure?1:.5;x+=k.x*q;z+=k.z*q;W+=q}x/=W;z/=W;if(!K.length){const f=.12+Math.min(.5,B.t/160);x=O.x+(e[0]-O.x)*f;z=O.z+(e[1]-O.z)*f}const d=Math.atan2(z-b[1],x-b[0]);return{x,z,d,b,K}};
const job=(s,F,used)=>{const A=alive(s),n=A.length,c=[A.reduce((q,u)=>q+u.x,0)/n,A.reduce((q,u)=>q+u.z,0)/n],mates=U().filter(u=>u.team==s.t&&!u.out&&hy(u.x-c[0],u.z-c[1])<32).length,foes=F.K.filter(([,k])=>hy(k.x-c[0],k.z-c[1])<42).length;
 // outnumbered here, or half the squad is out: get away and start again
 if(s.job!='back'&&(foes>mates*1.4+.5||n<=s.m.length*.5&&foes>0&&R()<.6)&&R()<.35+lvl()*.2){s.bad=s.job||s.bad;s.badT=B.t;return s.job='back'}
 const p=X.P.opt.level,W=s.h?{base:6,guard:1,push:.6,left:.4,right:.4}:{left:1.6+p*.7,right:1.6+p*.7,push:1.3-p*.25,base:.8,guard:.7};{const M=PW[plan(s.t).k];for(const k in W)W[k]*=M[k]??1}const same=['left','right','mid'].includes(B.plan[s.t].k)?.75:.28;for(const k in W)W[k]*=Math.pow(same,used[k]||0);/* it went wrong that way last time: try another */if(s.bad&&B.t-s.badT<70&&W[s.bad]!=null)W[s.bad]*=.08;if(B.t<4&&s.i==0&&!s.h)W.guard*=.2;if(X.score(s.t)<X.score(op(s.t))-4)W.guard*=.2;let r=R()*Object.values(W).reduce((a,b)=>a+b,0);for(const k in W)if((r-=W[k])<0)return s.job=k;return s.job='push'};
// where the job happens, in steps
const steps=(s,F)=>{const at=(f,l)=>{const p=[F.x+Math.cos(F.d)*f-Math.sin(F.d)*l,F.z+Math.sin(F.d)*f+Math.cos(F.d)*l],q=WORLD.inside(p[0],p[1]);return near(q[2]?q[0]+(F.x-q[0])*.05:p[0],q[2]?q[1]+(F.z-q[1])*.05:p[1])},j=()=>(R()-.5)*12,sd=s.job=='left'?-1:1;switch(s.job){case'left':case'right':{const w=30+R()*16;return[{p:at(-34-R()*8,sd*w*.8),wait:7},{p:at(-6+j()*.6,sd*w),wait:6},{p:at(2,sd*(13+R()*7)),wait:9}]}case'base':return[{p:at(-46-R()*10,j()*1.6),wait:24+R()*14},{p:at(-33-R()*7,j()*1.6),wait:18}];case'guard':{const b=F.b,k=.30+R()*.25;return[{p:near(b[0]+(F.x-b[0])*k+j(),b[1]+(F.z-b[1])*k+j()),wait:28+R()*20}]}case'back':{const A=alive(s),u=A[0],a=Math.atan2(F.b[1]-u.z,F.b[0]-u.x)+(R()-.5)*.7,q=V2(a,20+R()*10);return[{p:near(u.x+q[0],u.z+q[1]),wait:9}]}default:return[{p:at(-36-R()*6,j()),wait:7},{p:at(-21-R()*5,j()),wait:9},{p:at(-10,j()),wait:7}]}};
// each man his own place near the squad's: behind something if there is anything
const seats=(s,F)=>{const P=s.st[s.k].p,T=[];s.go=B.t;s.wait=s.st[s.k].wait;s.late=B.t+34;let i=0;for(const u of s.m){if(u.own){i++;continue}const a=i*2.4+s.i,r=i?2.6+i*1.5:0,x=P[0]+Math.cos(a)*r,z=P[1]+Math.sin(a)*r,d=Math.atan2(F.z-z,F.x-x),c=nav().cover(x,z,d,u.kind==1?11:7.5,T)||near(x,z,4);u.seat=[c[0],c[1]];T.push(c);u.path=null;u.there=0;i++}};
// a squad in trouble: the nearest one that is free comes round the side, the others cover
const help=(s,F,t)=>{const c=alive(s)[0];if(!c)return;const K=F.K.filter(([,k])=>hy(k.x-c.x,k.z-c.z)<45);if(!K.length)return;const kx=K.reduce((a,[,k])=>a+k.x,0)/K.length,kz=K.reduce((a,[,k])=>a+k.z,0)/K.length,L=B.sq[t].filter(q=>q!==s&&!q.con&&q.job!='back'&&alive(q).length).map(q=>[hy(alive(q)[0].x-c.x,alive(q)[0].z-c.z),q]).sort((a,b)=>a[0]-b[0]);if(!L.length||L[0][0]>95||lvl()<1&&R()<.6)return;const q=L[0][1],a=alive(q)[0];if(q.h){q.job='base';later(1.8,()=>radio(a,4,a.x,a.z,1))}else{q.job=R()<.5?'left':'right';later(1.8,()=>radio(a,12,c.x,c.z,1))}const F3={...F,x:kx,z:kz,d:Math.atan2(kz-a.z,kx-a.x)};q.st=steps(q,F3);q.k=q.h?0:1;q.at=0;q.st[q.k].wait=12;seats(q,F3)};
const LT=[],later=(d,f)=>LT.push([B.t+d,f]);
function brain(T){let budget=2;for(const t of[T]){const have=U().filter(u=>u.team==t);if(!B.sq[t].length||B.sq[t].reduce((n,s)=>n+s.m.length,0)!=have.length||B.sq[t].some(s=>s.m.some(u=>!have.includes(u))))B.sq[t]=form(t);const F=frame(t),used={};for(const s of B.sq[t])if(s.job&&s.st&&alive(s).length)used[s.job]=(used[s.job]||0)+1;
 for(const s of B.sq[t]){const A=alive(s);if(!A.length){s.st=null;s.job=null;continue}s.con=A.some(u=>B.t-(u.lf??-99)<5)?1:0;if(s.st){const th=A.filter(u=>u.there).length;if(!s.at&&(th>=A.length*.6||B.t>s.late)){s.at=B.t;if(s.job!='back')radio(A[0],s.job=='base'&&s.con?4:9,A[0].x,A[0].z,1)}const c=A[0],F2=F.K.filter(([,k])=>hy(k.x-c.x,k.z-c.z)<38).length,flee=s.job!='back'&&F2>U().filter(u=>u.team==t&&!u.out&&hy(u.x-c.x,u.z-c.z)<30).length*1.6+.5&&R()<.12+lvl()*.08;
   if(flee){s.bad=s.job;s.badT=B.t;s.job='back';radio(c,3,c.x,c.z,1);help(s,F,t);s.st=steps(s,F);s.k=0;s.at=0;seats(s,F);continue}
   // in a fight nobody walks on until it goes well, but it does not last for ever
   const w=s.wait*(s.con?1.7-s.bold:1);if(s.at&&B.t-s.at>w){s.at=0;s.k++;if(s.k<s.st.length){const n=steps(s,F);if(n[s.k])s.st[s.k]=n[s.k];seats(s,F);if(s.job=='push'&&s.k==s.st.length-1)radio(A[0],10,null,null,1);continue}used[s.job]--;if(s.job=='back')s.job=null;s.st=null}else continue}
  if(budget--<=0)break;const was=s.job==null&&s.bad&&B.t-s.badT<30;job(s,F,used);if(was&&s.job!='back')radio(A[0],7,A[0].x,A[0].z,1);else if(s.job=='left')radio(A[0],5,null,null,1);else if(s.job=='right')radio(A[0],6,null,null,1);else if(s.job=='back'){radio(A[0],3,A[0].x,A[0].z,1);help(s,F,t)}used[s.job]=(used[s.job]||0)+1;s.st=steps(s,F);s.k=0;s.at=0;seats(s,F)}}}
B.tick=dt=>{if(!B.on)return;B.t+=dt;B.pf=1;for(let i=LT.length;i--;)if(LT[i][0]<B.t)LT.splice(i,1)[0][1]();if((B.bt-=dt)<0){B.bt=.55;brain(B.side=B.side=='a'?'b':'a');ideas(B.side)}};
// ---- one man
const pace=(u,k)=>{const j=u.own?u.own.k=='fox'?'left':'':u.sq?.job;return (u.sty=='rush'?1.14:u.sty=='care'?.9:1)*(j=='back'?4.1:k<34&&(j=='left'||j=='right')?1.9:k<26?2.5:B.t-(u.lf??-99)<6?3.9:3.2)};
const nearKnown=u=>{let b=null,m=1e9;for(const[,k]of fresh(u.team,26)){const d=hy(k.x-u.x,k.z-u.z);if(d<m){m=d;b=k}}return[b,m]};
const turnTo=(u,a,dt,w=3)=>{let d=-a-u.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));u.yaw+=clamp(d,-w*dt,w*dt)};
// returns 1 when he has done something this step, 0 when he is in a fire fight and the old rules for shooting from cover go on
B.step=(u,dt)=>{const s=u.sq;u.loud=Math.max(0,(u.loud||0)-dt);if((u.eq=(u.eq??R()*.25)-dt)<0){u.eq=.25;const f=look(u,.25);if(f){if(u.f!==f&&B.t-(u.lf??-99)>3)u.cd=Math.max(u.cd,[.55,.35,.2][lvl()]+R()*.4);u.f=f;u.lf=B.t}else if(u.f&&(u.f.out||B.t-(u.lf??-99)>3.2)){u.f=null;if(u.st!='run')u.st='think'}}
 let f=u.f&&!u.f.out?u.f:null;
 if(u.st=='dive'){const d=u.move(dt,4.7);u.sp=4.7;u.put();if(d<.4||(u.t<0)){u.st='down';u.hm=[u.x,u.z];u.sp=0}return 1}
 if(u.st=='down'){/* behind it: low while BBs fly, then up to look and shoot */u.sp=0;if(B.t>u.dkH){u.st='think'}else if(f&&B.t-(u.hot??-99)>.9){u.st='peek';u.t=1.2+R()*1.6;u.side=R()<.5?-1:1;u.stay=1+(R()*3|0);return 0}else{turnTo(u,u.dkA,dt,5);u.pose(!u.hm||B.t-(u.hot??-99)<2.4?'prone':'kneel');u.put();return 1}}
 // in ambush: not a sound before they are close or have found him
 if(f&&u.own?.k=='lurk'&&u.kind!=1&&hy(f.x-u.x,f.z-u.z)>30&&B.t-(u.hot??-99)>3)f=null;
 if(f){const D=hy(f.x-u.x,f.z-u.z);
  // on the way round, not seen yet: keep going quietly
  if(u.st=='think'&&s&&!u.there&&u.seat&&s.job!='base'&&s.job!='guard'&&D>12&&B.t-(u.brk||0)>9&&B.t-(u.hot??-99)>4&&R()<(s.job=='back'?.8:.22+u.bold*.35)){u.brk=B.t;u.path=null;u.st='move'}
  if(u.st=='move'&&B.t-(u.brk??-99)<3.5&&s){}
  else if(u.st=='move'&&s&&(s.job=='left'||s.job=='right')&&D>30&&!(f.f===u)&&u.bold>.35&&B.t-(u.hot??-99)>4){}
  else if(u.st=='move'||u.st=='watch'||u.st=='think'){/* fight from here: something to hide behind within a few steps */const d=Math.atan2(f.z-u.z,f.x-u.x),c=nav().cover(u.x,u.z,d,D<14?5:8.5,U().filter(q=>q!==u&&!q.out&&hy(q.x-u.x,q.z-u.z)<10).map(q=>[q.go?.[0]??q.x,q.go?.[1]??q.z]));if(c&&hy(c[0]-u.x,c[1]-u.z)>.5){u.go=[c[0],c[1]];u.cov=null;u.st='run';u.t=4}else{u.st='peek';u.t=1+R()*1.6;u.side=R()<.5?-1:1}u.stay=1+(R()*3|0);return 0}
  else return 0}
 else if(u.st=='run'&&u.go){const d=u.move(dt,3.7);if(d<.4||u.t<0){u.st='think';u.path=null}u.sp=3.7;u.put();return 1}
 if(!s||!u.seat){u.pose('kneel');u.put();return 1}
 const[K,kd]=nearKnown(u);
 if(u.there||hy(u.seat[0]-u.x,u.seat[1]-u.z)<.75){/* in place: watch, look about, change sides now and then */u.there=1;u.st='watch';u.path=null;const a=K?Math.atan2(K.z-u.z,K.x-u.x):Math.atan2(X.base(op(u.team))[1]-u.z,X.base(op(u.team))[0]-u.x);turnTo(u,u.hd&&B.t-u.hd[0]<3.5?u.hd[1]:a+Math.sin(B.t*.45+u.ph)*(K&&kd<40?.45:1),dt);u.pose(u.kind==1||u.gi==5&&s.job=='base'?'prone':K&&kd<60||u.duck>0?'kneel':(u.ph*7|0)%3?'kneel':'stand');u.sp=0;u.put();return 1}
 // moving in turns: with the enemy close, at least half of the squad stays down and covers
 const A=alive(s),hot=s.con||kd<44;if(hot&&s.job!='back'&&u.st!='move'){const mv=A.filter(q=>q!==u&&q.st=='move').length;if(mv>=Math.max(1,Math.ceil(A.length/2))||u.hold>0){u.hold=(u.hold||0)-dt;u.st='watch';if(K)turnTo(u,Math.atan2(K.z-u.z,K.x-u.x),dt);u.pose('kneel');u.sp=0;u.put();return 1}}
 if(u.st!='move'||!u.path){if(B.pf--<=0){u.pose('kneel');u.sp=0;u.put();return 1}u.st='move';u.path=nav().path([u.x,u.z],u.seat,s.job=='left'||s.job=='right'||s.job=='back'?1:0);u.pi=0;u.pt=B.t;u.pd=1e9;u.leg=hot?5+R()*7:1e9;u.lx=u.x;u.lz=u.z}
 while(u.pi<u.path.length-1&&hy(u.path[u.pi][0]-u.x,u.path[u.pi][1]-u.z)<.9)u.pi++;u.go=u.path[u.pi];u.cov=null;const x=u.x,z=u.z,sp=pace(u,kd)*(.55+.45*X.GUN[u.gi].mv);u.move(dt,sp,null);u.leg-=hy(u.x-x,u.z-z);
 if(u.leg<0){/* a short dash is over: down, let the others go */u.st='watch';u.path=null;u.hold=1.2+R()*2.2}
 if(B.t-u.pt>1.7){if(hy(u.x-u.lx,u.z-u.lz)<.45){u.path=null;u.bad=(u.bad||0)+1;if(u.bad>3){u.bad=0;u.there=1}}else u.bad=0;u.lx=u.x;u.lz=u.z;u.pt=B.t}
 u.sp=sp;u.put();return 1};
return B}
