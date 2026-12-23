// A driver for the truck: finds a way that is wide enough, then steers, brakes and gets itself out of trouble.
function makeDriver(car,X){// X: solid(): boxes that stand around, trees(): trunks, win(): snow?
const S=1,E=(WORLD.real?Math.min(WORLD.E-4,262):AREA+6),N=Math.floor(2*E/S)+1,ix=x=>clamp(Math.round((x+E)/S),0,N-1),cx=i=>i*S-E,D={path:null,i:0};
let G=null,stamp=null;const cost=new Float32Array(N*N);let base=null;
const ground0=()=>{base=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=cx(i),z=cx(j);if(WORLD.inside(x,z)[2]>3){base[j*N+i]=-1;continue}const g=Math.max(Math.hypot(ter(x+1.2,z)-ter(x-1.2,z),ter(x,z+1.2)-ter(x,z-1.2))/2.4,Math.abs(ter(x+1.2,z)+ter(x-1.2,z)-2*ter(x,z))*.9,Math.abs(ter(x,z+1.2)+ter(x,z-1.2)-2*ter(x,z))*.9);base[j*N+i]=g>.62?-1:(WORLD.onRoad(x,z)?.7:1)+g*g*9}};
D.dirty=all=>{stamp=null;if(all)base=null};
const grid=()=>{if(stamp)return;stamp=1;if(!base)ground0();cost.set(base);const put=(b,g,v)=>{const r=Math.hypot(b.hx,b.hz)+g+1,i0=ix(b.x-r),i1=ix(b.x+r),j0=ix(b.z-r),j1=ix(b.z+r);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=cx(i)-b.x,dz=cx(j)-b.z,X1=Math.max(0,Math.abs(dx*b.c-dz*b.s)-b.hx),Z1=Math.max(0,Math.abs(dx*b.s+dz*b.c)-b.hz),d=Math.hypot(X1,Z1),k=j*N+i;if(d<g)v<0?cost[k]=-1:cost[k]>0&&(cost[k]+=v);else if(v<0&&d<g+.9&&cost[k]>0)cost[k]+=1.6}};
 for(const b of X.solid()){if(b.t=='truck')continue;if(b.drv)put(b,.5,b.drv.k==5?3:b.drv.k==3?4:6);else if(!b.over)put(b,1.3,-1)}for(const b of X.trees())b.T?put(b,.6,3):put(b,1.25,-1)};
const near=(x,z,rm=16)=>{grid();const a=ix(x),b=ix(z);for(let r=0;r<=rm;r++){let m=null,d=1e9;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!=r)continue;const u=a+i,v=b+j;if(u<0||v<0||u>=N||v>=N||!(cost[v*N+u]>0))continue;const l=i*i+j*j;if(l<d){d=l;m=[u,v]}}if(m)return m}return null};
D.near=(x,z,r)=>{const q=near(x,z,r);return q&&[cx(q[0]),cx(q[1])]};
const gs=new Float32Array(N*N),par=new Int32Array(N*N),seen=new Int32Array(N*N);let tk=0;
const find=function*(from,to){const s=near(...from),e=near(...to);if(!s||!e)return null;tk++;const H=[],push=(k,f)=>{let i=H.length;H.push([f,k]);while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return t},h=(i,j)=>Math.hypot(i-e[0],j-e[1])*.7,k0=s[1]*N+s[0],k1=e[1]*N+e[0];gs[k0]=0;par[k0]=-1;seen[k0]=tk;push(k0,h(...s));let n=0,best=k0,bd=1e9;
 while(H.length&&n++<90000){if(!(n%1400))yield;const[f,k]=pop(),i=k%N,j=(k-i)/N;if(k===k1){best=k;break}if(f>gs[k]+h(i,j)+1e-3)continue;const hd=h(i,j);if(hd<bd){bd=hd;best=k}for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const a=i+u,b=j+v;if(a<0||b<0||a>=N||b>=N)continue;const q=b*N+a,c=cost[q];if(!(c>0)||u&&v&&(!(cost[j*N+a]>0)||!(cost[b*N+i]>0)))continue;const g=gs[k]+c*(u&&v?1.414:1);if(seen[q]!==tk||g<gs[q]){seen[q]=tk;gs[q]=g;par[q]=k;push(q,g+h(a,b))}}}
 const L=[];for(let k=best;k>=0;k=par[k])L.push([cx(k%N),cx((k-k%N)/N)]);L.reverse();return L.length>1?L:null};
const search=(a,b)=>{const g=find(a,b);let r;while(!(r=g.next()).done);return r.value};
let job=null;
// the same in small pieces, so that the picture does not stop
D.ask=p=>{job=find([car.x,car.z],p)};D.busy=()=>!!job;D.think=()=>{if(!job)return;const r=job.next();if(!r.done)return;job=null;if(r.value)set(r.value)};
// round the corners, but never through something
const smoothP=L=>{const o=L.map(p=>[...p]);for(let r=0;r<4;r++)for(let i=1;i<o.length-1;i++){const x=(o[i-1][0]+o[i][0]*2+o[i+1][0])/4,z=(o[i-1][1]+o[i][1]*2+o[i+1][1])/4;if(cost[ix(z)*N+ix(x)]>0)o[i]=[x,z]}return o};
const set=L=>{D.path=smoothP(L);D.i=0;D.t=0;D.bad=0;D.back=0};
D.go=pts=>{job=null;grid();let at=[car.x,car.z],L=[];for(const p of pts){const q=search(at,p);if(!q)continue;L.push(...(L.length?q.slice(1):q));at=q[q.length-1]}D.path=L.length>1?smoothP(L):null;D.i=0;D.t=0;D.bad=0;D.back=0;return!!D.path};
// a drawn route: a way through these points that the truck can take, and driving along one
D.route=(from,pts)=>{grid();let at=from,L=[];for(const p of pts){const q=search(at,p);if(!q)continue;L.push(...(L.length?q.slice(1):q));at=q[q.length-1]}if(L.length<2)return null;L=smoothP(L);return L.filter((p,i)=>!(i%3)||i==L.length-1).map(p=>[+p[0].toFixed(2),+p[1].toFixed(2)])};
D.follow=pts=>{job=null;grid();const L=[[car.x,car.z]];for(const p of pts){const a=L[L.length-1],d=Math.hypot(p[0]-a[0],p[1]-a[1]),n=Math.max(1,Math.round(d));for(let i=1;i<=n;i++)L.push([a[0]+(p[0]-a[0])*i/n,a[1]+(p[1]-a[1])*i/n])}D.path=L.length>1?L:null;D.i=0;D.t=0;D.bad=0;D.back=0};
D.stop=()=>{D.path=null;job=null};
D.left=()=>D.path?Math.hypot(D.path[D.path.length-1][0]-car.x,D.path[D.path.length-1][1]-car.z):0;
// what the driver does with the pedals and the wheel now
D.keys=(dt,vmax=7.5)=>{const P=D.path,o={gas:0,steer:0,hand:0};if(!P){if(Math.abs(car.v)>.5)o.gas=-Math.sign(car.v)*.8;else o.hand=1;return o}const v=car.v;
 let m=1e9,mi=D.i;for(let k=D.i;k<Math.min(P.length,D.i+14);k++){const d=Math.hypot(P[k][0]-car.x,P[k][1]-car.z);if(d<m){m=d;mi=k}}D.i=mi;const end=P[P.length-1],de=Math.hypot(end[0]-car.x,end[1]-car.z);if(de<3.2||D.i>=P.length-2&&de<5){D.path=null;return o}
 if(m>9){D.go([end]);return o}
 let k=D.i,l=0;const Ld=4+Math.abs(v)*.55;while(k<P.length-1&&l<Ld){l+=Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1]);k++}const g=P[k];let e=Math.atan2(-(g[1]-car.z),g[0]-car.x)-car.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));
 // how sharp is it a bit further on
 let k2=k,l2=0;while(k2<P.length-1&&l2<7){l2+=Math.hypot(P[k2+1][0]-P[k2][0],P[k2+1][1]-P[k2][1]);k2++}let b=Math.atan2(-(P[k2][1]-g[1]),P[k2][0]-g[0])-car.yaw;b=k2>k?Math.abs(Math.atan2(Math.sin(b),Math.cos(b))):0;
 if(D.back>0){D.back-=dt;o.gas=-.8;o.steer=clamp(e*2.4,-1,1);if(Math.abs(e)<.35&&D.back<1.2&&!D.hard)D.back=0;return o}
 if(Math.abs(e)>1.75&&Math.abs(v)<2.5){D.back=2.4;D.hard=0;return o}
 const vt=clamp(Math.min(vmax,vmax*1.15-Math.abs(e)*6-b*3.2,1.6+de*.45),1.9,vmax);o.steer=clamp(-e*2.7,-1,1);o.gas=v<vt?clamp(.45+(vt-v)*.35,.45,1):v>vt+1.2?-.6:.12;
 // no progress: back off, then low range, then a rope
 D.t=v<.6&&o.gas>.3?D.t+dt:Math.max(0,D.t-dt*.6);if(D.t>1.5){D.t=0;D.bad++;if(D.bad>1)car.low=1;if(D.bad>4){D.bad=0;X.rescue();D.go([end])}else{D.back=1.5+D.bad*.35;D.hard=1}}else if(v>3&&D.bad){D.calm=(D.calm||0)+dt;if(D.calm>3){D.calm=0;D.bad=0;car.low=0}}
 return o};
D.debug={cost,N,ix,cx,grid,search};
return D}
