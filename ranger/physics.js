// Truck physics: a body on four springs, wheels that turn on their own, tyres that slip on what they stand on, a turbo diesel
// with a clutch and five gears, a rear axle with a limited slip differential, and rear wheel, four wheel or low range drive.
function makeCar(){
const m=2050,I=[960,3600,3750],COM=V(.10,.66,0),G=9.81,r=.42,h=1/240,Q=THREE.Quaternion,IW=2.4,IE=.28,RPM=9.549;
const W=[[1.5,-.752,1],[1.5,.752,1],[-1.5,-.752,0],[-1.5,.752,0]].map(([x,z,f])=>({x,z,f,len:.35,k:f?56000:50000,L0:0,slip:0,on:0,w:0,dig:0,S:null,sx:1e9,sz:0,dx:0,sk:0}));{const F=m*G*(1.6/3)/2,B=m*G*(1.4/3)/2;for(const w of W)w.L0=.35+(w.f?F:B)/w.k}
const GEAR=[0,3.87,2.25,1.46,1,.79],REV=3.6,FD=3.73,LOW=2.48,/* Osku's Ranger: 340 Nm, 144 hp */torque=table([[600,115],[1000,195],[1400,275],[1800,340],[2700,340],[3000,325],[3500,289],[3800,258],[4200,200],[4600,0]]);
const c={p:V(0,0,0),q:new Q(),v3:V(0,0,0),w:V(0,0,0),x:0,y:0,z:0,yaw:0,v:0,st:0,gear:1,rpm:800,th:0,awd:1,low:0,dist:0,W,air:0,flip:0,hitv:0,tc:0,drag:0,boost:0,br:0,skid:0,pull:0,go:0,surf:'',stuck:0,power:1,toe:0,hitp:null};
let we=800/RPM;
const f=V(0,0,0),t=V(0,0,0),up=V(0,0,0),a=V(0,0,0),b=V(0,0,0),n=V(0,0,0),fw=V(0,0,0),sd=V(0,0,0),vc=V(0,0,0),F=V(0,0,0),rc=V(0,0,0),iq=new Q(),e1=new THREE.Euler();
const FEET=[[2.36,.42,-.7],[2.36,.42,.7],[-2.72,.40,-.7],[-2.72,.40,.7],[0,.36,-.8],[0,.36,.8],[.9,1.05,-.8],[.9,1.05,.8],[.2,1.74,-.6],[.2,1.74,.6],[-1.1,1.76,-.6],[-1.1,1.76,.6],...[-2.1,-.95,-.45,.45,.9,2.05].flatMap(x=>[-.87,.87].map(z=>[x,.52,z])),...[-2.6,-1.5,-.3,.8,1.6,2.3].flatMap(x=>[-.88,.88].map(z=>[x,.95,z])),[-2.7,.8,0],[2.4,.6,0],[1.2,.40,0],[-.8,.42,0],[-2.1,.45,0],[-.45,1.72,-.7],[-.45,1.72,.7]].map(p=>V(...p).sub(COM));
c.pose=(x,z,yaw)=>{const C=Math.cos(yaw),S=Math.sin(yaw),g=(X,Z)=>ter(x+X*C+Z*S,z-X*S+Z*C),A=g(1.5,-.752),B=g(1.5,.752),D0=g(-1.5,-.752),E=g(-1.5,.752),pitch=Math.atan2((A+B-D0-E)/2,3),roll=-Math.atan2((A+D0-B-E)/2,1.504);e1.set(-roll,yaw,pitch,'YZX');return{q:new Q().setFromEuler(e1),y:(A+B+D0+E)/4+D.lift}};
c.place=(x,z,yaw)=>{const s=c.pose(x,z,yaw);c.q.copy(s.q);c.p.copy(COM).applyQuaternion(c.q).add(a.set(x,s.y,z));c.v3.set(0,0,0);c.w.set(0,0,0);c.st=0;c.gear=1;c.rpm=800;we=800/RPM;c.th=c.br=c.boost=c.tc=0;c.flip=0;for(const w of W){w.len=.35;w.w=w.dig=w.slip=0;w.S=null}out()};
const out=()=>{a.copy(COM).applyQuaternion(c.q);c.x=c.p.x-a.x;c.y=c.p.y-a.y;c.z=c.p.z-a.z;a.set(1,0,0).applyQuaternion(c.q);c.yaw=Math.atan2(-a.z,a.x);c.v=c.v3.dot(a)};
const force=(Fv,R)=>{f.add(Fv);t.add(b.copy(R).cross(Fv))};
// ---- what the wheel stands on: grip, rolling resistance, how sharply it lets go, slip at the best grip, softness, bumps
const E6=(WORLD.E||200)+6,GN=Math.ceil(2*E6/6),FG=new Uint8Array(GN*GN);for(const q of WORLD.TREES){const i=Math.floor((q.x+E6)/6),j=Math.floor((q.z+E6)/6);if(i>=0&&j>=0&&i<GN&&j<GN)FG[j*GN+i]++}
const woods=(x,z)=>{const i=Math.floor((x+E6)/6),j=Math.floor((z+E6)/6);let k=0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)k+=FG[(j+v)*GN+i+u]||0;return clamp((k-1)/3,0,1)};
const ASP=(WORLD.ASPH||[]).filter(L=>L.length>1),onA=(x,z)=>{for(const L of ASP)for(let i=0;i<L.length;i++)if(Math.abs(L[i][0]-x)<3.4&&Math.abs(L[i][1]-z)<3.4)return 1;return 0};
const patch=(x,z)=>Math.sin(x*.21+Math.sin(z*.13)*2.1)*Math.sin(z*.19+Math.sin(x*.11)*1.7);
const surface=(x,z,win)=>{if(WORLD.onRoad(x,z)){if(onA(x,z))return win?{mu:.44,rr:.018,C:1.3,kp:.13,soft:0,am:0,n:'ice'}:{mu:1.0,rr:.013,C:1.5,kp:.10,soft:0,am:0,n:'asphalt'};return win?{mu:.52,rr:.025,C:1.28,kp:.14,soft:.1,am:.006,n:'packed snow'}:{mu:.80,rr:.020,C:1.3,kp:.15,soft:.08,am:.010,n:'gravel'}}
 const F=woods(x,z);if(win)return{mu:.52,rr:.045+.015*(1-F),C:1.2,kp:.20,soft:.35,am:.014+.014*F,n:'snow'};
 // water gathers in the hollows
 const y=ter(x,z),hol=(ter(x+7,z)+ter(x-7,z)+ter(x,z+7)+ter(x,z-7))/4-y,tilt=Math.hypot(ter(x+2,z)-ter(x-2,z),ter(x,z+2)-ter(x,z-2))/4,mud=clamp((hol-.16)*3+patch(x,z)*.5-.22,0,1)*clamp(1.6-tilt*10,0,1);
 return{mu:lerp(lerp(.76,.80,F),.52,mud),rr:lerp(lerp(.034,.038,F),.085,mud),C:1.22,kp:.20,soft:lerp(.15,.8,mud),am:lerp(lerp(.022,.034,F),.012,mud),n:mud>.45?'mud':F>.5?'forest floor':'grass'}};
// ---- logs, piles and stones the wheels can climb: height over the ground
const OG=new Map(),ok2=(i,j)=>i*8192+j;c.regrid=L0=>{OG.clear();for(const s of L0)if(s.drv&&s.drv.k<5){const e=[Math.abs(s.c)*s.hx+Math.abs(s.s)*s.hz+.8,Math.abs(s.s)*s.hx+Math.abs(s.c)*s.hz+.8];for(let i=Math.floor((s.x-e[0])/2);i<=Math.floor((s.x+e[0])/2);i++)for(let j=Math.floor((s.z-e[1])/2);j<=Math.floor((s.z+e[1])/2);j++){const k=ok2(i,j);(OG.get(k)||OG.set(k,[]).get(k)).push(s)}}};c.regrid(WORLD.SOLIDS||[]);
const near=(x,z)=>OG.get(ok2(Math.floor(x/2),Math.floor(z/2)));
const over=(L,x,z,hard)=>{let m=0;for(const s of L){const dx=x-s.x,dz=z-s.z,X=Math.abs(dx*s.c-dz*s.s),Z=Math.abs(dx*s.s+dz*s.c),d=s.drv;let y=0;
 if(d.k==1){if(X<s.hx&&Z<d.r)y=d.r*.8+Math.sqrt(d.r*d.r-Z*Z)}
 else if(d.k==2){const u=Z/(s.hz+.28),e=s.hx+.15-X;if(u<1&&e>0)y=d.h*(1-u*u)*Math.min(1,e/.35)}
 else if(d.k==3){if(!hard){const q=(X/s.hx)**2+(Z/s.hz/1.1)**2;if(q<1)y=(s.fl?.15:.32)*(1-q)}}
 else{const q=(X/s.hx)**2+(Z/s.hz)**2;if(q<1)y=d.h*Math.sqrt(1-q)}
 if(y>m)m=y}return m};
c.gnd=(x,z)=>{const L=near(x,z);return ter(x,z)+(L?over(L,x,z):0)};
const KS=[-.36,-.29,-.22,-.15,-.08,0,.08,.15,.22,.29,.36].map(k=>[k,r-Math.sqrt(r*r-k*k)]);
const bumps=(x,z)=>Math.sin(x*2.1+Math.sin(z*.9)*1.6)*Math.sin(z*2.5+Math.sin(x*.8)*1.3)*.65+Math.sin(x*4.3+z*3.1)*Math.sin(z*4.9-x*1.7)*.35;
const curve=(s,C)=>s<1e-6?0:Math.sin(C*Math.atan(Math.tan(Math.PI/2/C)*s));
const angle=w=>{const k=Math.tan((c.st+c.toe)*Math.PI/180);return Math.atan2(3*k,3-w.z*k)};// the inner wheel turns more
const rear=[W[2],W[3]],front=[W[0],W[1]];
function sub(ctl,win){f.set(0,-m*G,0);t.set(0,0,0);up.set(0,1,0).applyQuaternion(c.q);a.set(1,0,0).applyQuaternion(c.q);const spd=c.v3.length(),vx0=c.v3.dot(a);
  // ---- engine, clutch, gearbox
  const back=c.gear<0,g0=back?-REV:GEAR[c.gear],rat=g0*FD*(c.low?LOW:1),A=Math.abs(rat),dw=c.awd?W:rear;let ws=0,sl=0;for(const w of dw){ws+=w.w;sl=Math.max(sl,Math.min(2,Math.abs(w.w*r-w.vx||0)/3))}ws/=dw.length;
  const wg=ws*rat,rv=Math.abs(vx0)/r*A*RPM;c.tc-=h;if(!back&&c.tc<-.35){if(rv>2200+c.th*1450&&c.gear<5){c.gear++;c.tc=.5}else if(rv<1150+c.th*480&&c.gear>1){c.gear--;c.tc=.42}}
  const cut=c.tc>.14;const want=(cut?.08:1)*Math.pow(ctl.gas,.6)*(sl>1?1-.38*(sl-1):1);c.th+=clamp(want-c.th,-6*h,(cut?6:2.8)*h);
  c.rpm=we*RPM;const bt=clamp((c.rpm-950)/750,0,1)*c.th;c.boost+=(bt-c.boost)*h*(bt>c.boost?2.6:5);// the turbo needs a moment
  let Te=c.th*c.power*torque(c.rpm)*(.74+.26*clamp(c.boost/Math.max(c.th,.05),0,1))-(14+c.rpm*.0135)*(1-c.th);if(c.rpm<900)Te+=clamp((840-c.rpm)*.9,0,150);if(c.rpm>4550)Te=Math.min(Te,-60);
  const gs=wg*RPM,cap=cut?0:gs>1000+c.th*560?720:c.th>.03||gs>880?clamp((c.rpm-(c.th>.03?850+c.th*640:700))/620,0,1)*470:0;
  let Tc=(we-wg)/(h*(1/IE+rat*rat/(dw.length*IW)))*.8;Tc=clamp(Tc,-cap,cap);we=clamp(we+(Te-Tc)/IE*h,650/RPM,4900/RPM);
  const Tx=Tc*rat*(Tc*c.th>0?.88:1);c.pull+=(Math.abs(Tx)-c.pull)*h*12;
  // ---- to the axles: the transfer case locks front and rear together, the rear differential slips only so much
  let Tr=c.awd?Tx/2:Tx,Tf=c.awd?Tx/2:0;if(c.awd){const d=clamp(((rear[0].w+rear[1].w-front[0].w-front[1].w)/2)*IW/h*.45,-5200,5200);Tr-=d;Tf+=d}
  const rk=c.low?1:c.awd?.6:.35,ls=clamp((rear[0].w-rear[1].w)*IW/h*.22,-(90+rk*Math.abs(Tr)),90+rk*Math.abs(Tr)),fk=c.awd?(c.low?1:.55)*Math.abs(Tf)+90:25,lf=clamp((front[0].w-front[1].w)*IW/h*.22,-fk,fk);W[0].T=Tf/2-lf;W[1].T=Tf/2+lf;W[2].T=Tr/2-ls;W[3].T=Tr/2+ls;
  c.br+=clamp(ctl.brake-c.br,-9*h,4.5*h);let ground=0,sk=0;
  for(const w of W){rc.set(w.x,.335+.35,w.z).sub(COM).applyQuaternion(c.q);const px=c.p.x+rc.x,py=c.p.y+rc.y,pz=c.p.z+rc.z,An=w.f?angle(w):0;
    // a tyre is round: it touches a step before its middle is there
    let s=w.len+r;const Sf=w.S,am=Sf?Sf.am:0,sink=Sf?Sf.soft*.018+w.dig*.10:0,dx=(a.x*Math.cos(An))*.23,dz=(a.z*Math.cos(An))*.23;for(let i=0;i<2;i++){const X=px-up.x*s,Z=pz-up.z*s;s+=(py-up.y*s-ter(X,Z))/Math.max(.35,up.y)}
    {const X=px-up.x*s,Z=pz-up.z*s,y=ter(X,Z),L=near(X,Z)||near(X+dx*1.6,Z+dz*1.6)||near(X-dx*1.6,Z-dz*1.6);let e=Math.max(0,ter(X+dx,Z+dz)-a.y*.23-y-.068,ter(X-dx,Z-dz)+a.y*.23-y-.068);w.kb=0;w.ob=0;
     // something to climb: find where on its rim the wheel touches it
     if(L){const cx=Math.cos(An),ux=a.x*cx,uz=a.z*cx,up0=a.y*cx;for(const[k,q]of KS){const x1=X+ux*k,z1=Z+uz*k,l=near(x1,z1),o=l?over(l,x1,z1):0;if(o>0){const E=ter(x1,z1)+o-q-y-up0*k;if(E>e){e=E;w.kb=k;w.ob=1}}}}
     s-=(e+am*bumps(X,Z)-sink)/Math.max(.35,up.y);if(!Sf||Math.abs(X-w.sx)+Math.abs(Z-w.sz)>.35||w.win!=win){w.S=surface(X,Z,win);w.sx=X;w.sz=Z;w.win=win}}
    w.on=0;w.slip*=.985;const Tb0=c.br*m*G*.98*r*(w.f?.31:.19)+ctl.hold*2600+(ctl.hand&&!w.f?4200:0);
    if(s-r>.51||up.y<.2){w.len+=(.50-w.len)*h*12;w.w+=w.T*h/IW;const q=(Tb0+6)*h/IW;w.w-=clamp(w.w,-q,q);w.vx=w.w*r;continue}
    const S1=w.S;w.len=clamp(s-r,.17,.51);ground++;w.on=1;rc.addScaledVector(up,-s);const X=c.p.x+rc.x,Z=c.p.z+rc.z;n.copy(WORLD.nrm(X,Z,.3));if(w.kb){/* pushed back by what it climbs */fw.set(Math.cos(An),0,Math.sin(An)).applyQuaternion(c.q);const q=w.kb/r;n.multiplyScalar(Math.sqrt(1-q*q)).addScaledVector(fw,-q).normalize()}vc.copy(c.w).cross(rc).add(c.v3);const vn=vc.dot(n);
    let N0=w.k*(w.L0-w.len)-(vn<0?(w.f?3600:3100):(w.f?6200:5600))*vn;if(w.len<.25)N0+=(.25-w.len)*210000+(vn<0?-vn*4200:0);N0=clamp(N0,0,60000);
    const o=W[W.indexOf(w)^1];N0=Math.max(0,N0+(o.len-w.len)*(w.f?20000:9000));// roll bar, stiff rear axle
    fw.set(Math.cos(An),0,Math.sin(An)).applyQuaternion(c.q);fw.addScaledVector(n,-fw.dot(n)).normalize();sd.copy(fw).cross(n);const vx=vc.dot(fw),vy=vc.dot(sd),me=m/4;w.vx=vx;
    // ---- wheel and tyre
    const mu=(w.ob?Math.min(S1.mu,.55):S1.mu)*clamp(1.04-.045*(N0-5000)/5000,.8,1.08),Fm=mu*N0,ref=Math.abs(vx)+.8,kc=(w.w*r-vx)/ref;
    let Tb=Tb0;if(c.br>.05&&kc<-.16&&vx>2.5&&!(ctl.hand&&!w.f))Tb*=.35;// ABS
    Tb+=S1.rr*N0*r;let w1=w.w+w.T*h/IW,left=Tb*h/IW,u=Math.min(Math.abs(w1),left);w1-=Math.sign(w1)*u;left-=u;
    const held=w1===0&&left>0;if(ctl.hold>.05&&held&&spd<.6){w.sk=clamp(w.sk+vx*h,-.06,.06);w.sy=clamp((w.sy||0)+vy*h,-.06,.06)}else w.sk=w.sy=0;
    let fx=held?clamp(-vx*me/h*.35-w.sk*90000,-left*IW/h/r,left*IW/h/r):(w1*r-vx)/(h*(r*r/IW+1/me)),al=vy/ref/(S1.kp*1.05),pure=Fm*curve(Math.abs(al),S1.C),fy=ctl.hold&&held?clamp(-vy*me/h*.35-w.sy*90000,-Fm,Fm):-Math.sign(vy)*Math.min(pure,Math.abs(vy)*me/h*.4);
    const l=Math.hypot(fx,fy);let rho=Math.abs(al);if(l>Fm&&l>0){const kx=Math.sign(fx)*Math.max(Math.abs(kc)/S1.kp,Math.min(1.05,Math.abs(fx)/Math.max(Fm,1))),R0=Math.hypot(kx,al)||1,P=Fm*curve(Math.max(R0,1),S1.C),y=-P*al/R0;fx=clamp(P*kx/R0,-Math.abs(fx),Math.abs(fx));fy=Math.abs(y)<Math.abs(vy)*me/h*.4?y:-vy*me/h*.4;rho=R0}
    w1-=fx*r*h/IW;u=Math.min(Math.abs(w1),left);if((ctl.hand&&!w.f)||c.br>.05||ctl.hold)w1-=Math.sign(w1)*u;w.w=clamp(w1,-130,130);
    const sv=Math.abs(w.w*r-vx),tot=Math.hypot(sv,vy);w.slip=Math.max(w.slip,clamp((rho-1)*.32,0,1)*clamp(tot/1.5,0,1));sk=Math.max(sk,w.slip*clamp(tot/5,0,1)*(S1.soft<.05?1:.35));
    // a spinning wheel digs itself into soft ground, a rolling one climbs out
    w.dig=clamp(w.dig+(Math.max(0,sv-1.1)*.10*S1.soft*clamp(1.6-Math.abs(vx)*.35,0,1)-w.dig*Math.abs(vx)*.55)*h,0,S1.soft*.9);
    if(w.dig>.01){const q=N0*w.dig*.34;fx-=clamp(vx*me/h*.2,-q,q)}
    F.copy(n).multiplyScalar(N0);force(F,rc);rc.addScaledVector(up,w.f?.10:.24);F.copy(fw).multiplyScalar(fx).addScaledVector(sd,fy);force(F,rc)}
  c.air=ground?0:c.air+h;c.skid=sk;F.copy(c.v3).multiplyScalar(-.85*spd);if(c.drag>0&&spd>.05)F.addScaledVector(c.v3,-Math.min(c.drag/spd,m/h*.2));f.add(F);
  // body touching the ground
  for(const p of FEET){rc.copy(p).applyQuaternion(c.q);const X=c.p.x+rc.x,Z=c.p.z+rc.z,L=near(X,Z),d=ter(X,Z)+(L?over(L,X,Z,1):0)-(c.p.y+rc.y);if(d<=0)continue;vc.copy(c.w).cross(rc).add(c.v3);n.copy(WORLD.nrm(X,Z,.3));const vn=vc.dot(n),N0=clamp(d*Math.max(.25,n.y)*70000-vn*(vn<0?6500:1500),0,42000);F.copy(n).multiplyScalar(N0);vc.addScaledVector(n,-vn);const l=vc.length();if(l>.02)F.addScaledVector(vc,-Math.min(.5*N0/l,m/8/h*.2));force(F,rc);if(vn<-2.5&&-vn>c.hitv){c.hitv=-vn;c.hitp=p}}
  c.v3.addScaledVector(f,h/m);c.p.addScaledVector(c.v3,h);iq.copy(c.q).invert();b.copy(c.w).applyQuaternion(iq);t.applyQuaternion(iq);const wx=b.x,wy=b.y,wz=b.z;b.x+=(t.x-(I[2]-I[1])*wy*wz)/I[0]*h;b.y+=(t.y-(I[0]-I[2])*wx*wz)/I[1]*h;b.z+=(t.z-(I[1]-I[0])*wx*wy)/I[2]*h;b.x*=1-.3*h;b.y*=1-.12*h;b.z*=1-.3*h;c.w.copy(b).applyQuaternion(c.q);const l=c.w.length();if(l>7)c.w.multiplyScalar(7/l);if(l>1e-6){iq.setFromAxisAngle(b.copy(c.w).divideScalar(l),l*h);c.q.premultiply(iq).normalize()}}
let acc=0;
// k: gas -1..1, steer -1..1, hand 0/1
c.step=(dt,k,win)=>{c.go=k.gas?c.go+dt:0;const v=c.v,s=Math.abs(v),mu=W[0].S?W[0].S.mu:.6;
  // nobody turns the wheel to the stop at speed: about what the front tyres can use, and a little more
  const lim=Math.min(34,Math.atan(3*mu*G/Math.max(s*s,.1))*57.3+6.5),want=k.steer*lim,rate=(k.steer?(Math.sign(k.steer)!==Math.sign(c.st)&&c.st?115:62):45+s*7)*dt;c.st+=clamp(want-c.st,-rate,rate);
  const ctl={gas:0,brake:0,hand:k.hand,hold:0};if(k.gas>0){if(c.gear<0&&v<-.6)ctl.brake=k.gas;else{ctl.gas=k.gas;if(c.gear<0)c.gear=1;if(v<.12)ctl.hold=clamp(1.2-c.pull/3000-c.go*1.5,0,1)/* hill start: the brake lets go as the engine takes over */}}else if(k.gas<0){if(v>.6)ctl.brake=-k.gas;else{ctl.gas=-k.gas*.7;c.gear=-1;if(v>-.12)ctl.hold=clamp(1.2-c.pull/3000-c.go*1.5,0,1)}}else if(s<.5)ctl.hold=1;
  acc=Math.min(acc+dt,.13);c.hitv=0;while(acc>=h){sub(ctl,win);acc-=h}out();a.set(0,1,0).applyQuaternion(c.q);c.flip=a.y<.35&&s<1.5?c.flip+dt:0;c.dist+=Math.abs(c.v)*dt;
  c.surf=(W[2].S||W[0].S||{n:''}).n;c.stuck=Math.abs(k.gas)>.5&&Math.abs(c.v)<.7&&!k.hand&&!c.air?c.stuck+dt:Math.max(0,c.stuck-dt*2)};
// bump into something standing: n points away from it, d is how deep, q the point
c.bump=(nx,nz,d,qx,qz,mass=1e9)=>{const rx=qx-c.p.x,rz=qz-c.p.z,vx=c.v3.x+c.w.y*rz,vz=c.v3.z-c.w.y*rx,vn=vx*nx+vz*nz;if(mass>1e8){c.p.x+=nx*d;c.p.z+=nz*d}if(vn>=0)return 0;const rn=rz*nx-rx*nz,j=-1.08*vn/(1/m+1/mass+rn*rn/I[1]),tx=-nz,tz=nx,vt=vx*tx+vz*tz,jt=clamp(-vt*m*.35,-j*.35,j*.35);const jx=nx*j+tx*jt,jz=nz*j+tz*jt;c.v3.x+=jx/m;c.v3.z+=jz/m;c.w.y+=(rz*jx-rx*jz)/I[1]*.8;
  // the nose dips when it hits
  if(mass>1e8&&vn<-1){a.set(0,0,1).applyQuaternion(c.q);c.w.addScaledVector(a,-clamp(-vn*.10,0,.9)*Math.sign(rx*Math.cos(c.yaw)-rz*Math.sin(c.yaw)))}return-vn};
c.upright=()=>c.rescue()||c.place(c.x,c.z,c.yaw);
// pull it out: the nearest even spot with room for the whole truck. free tells whether something stands there
c.rescue=free=>{const X0=c.x,Z0=c.z;let best=null,bs=1e9;for(let d=0;d<26&&!(best&&bs<d);d+=1)for(let i=0;i<(d?16:1);i++){const x=X0+Math.cos(i*.3927)*d,z=Z0+Math.sin(i*.3927)*d;if(WORLD.inside(x,z)[2]>8)continue;for(let k=0;k<4;k++){const yaw=c.yaw+k*.785,C=Math.cos(yaw),S=Math.sin(yaw),g=[];for(const u of[-2.6,-1.5,0,1.5,2.4])for(const v of[-.9,0,.9])g.push(ter(x+u*C+v*S,z-u*S+v*C)-0);
  // even: no point far from the plane through the four corners
  const fx=(g[12]+g[14]-g[0]-g[2])/10,fz=(g[2]+g[14]-g[0]-g[12])/3.6,m0=g.reduce((a,b)=>a+b)/15;let e=0,q=0;for(const u of[-2.6,-1.5,0,1.5,2.4])for(const v of[-.9,0,.9])e=Math.max(e,Math.abs(g[q++]-m0-fx*(u+.04)-fz*v));if(e>.24||Math.hypot(fx,fz)>.34)continue;if(free&&!free(x,z,yaw))continue;const s=d+k*.35+e*4;if(s<bs){bs=s;best=[x,z,yaw]}}}if(!best)return 0;c.place(...best);return 1};
c.show=(T,wheels)=>{T.position.set(c.x,c.y,c.z);T.quaternion.copy(c.q);wheels.forEach((g,i)=>{g.position.y=.335+.35-W[i].len;if(i<2)g.rotation.y=-angle(W[i])})};
c.settle=()=>{};c.surface=surface;c.torque=torque;
return c}
