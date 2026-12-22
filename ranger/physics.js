// Truck physics: a body on four springs, tyres that lose grip, a diesel with five gears, and two or four wheel drive.
function makeCar(){
const m=1950,I=[900,3400,3600],COM=V(.10,.56,0),G=9.81,r=.42,h=1/240,Q=THREE.Quaternion;
const W=[[1.5,-.752,1],[1.5,.752,1],[-1.5,-.752,0],[-1.5,.752,0]].map(([x,z,f])=>({x,z,f,len:.35,k:f?52000:48000,L0:0,spin:0,slip:0,on:0,w:0}));{const F=m*G*(1.6/3)/2,B=m*G*(1.4/3)/2;for(const w of W)w.L0=.35+(w.f?F:B)/w.k}
const GEAR=[0,3.87,2.25,1.46,1,.79],FD=3.73,torque=table([[700,150],[1200,255],[1800,330],[2700,330],[3500,285],[4200,190],[4600,0]]);
const c={p:V(0,0,0),q:new Q(),v3:V(0,0,0),w:V(0,0,0),x:0,y:0,z:0,yaw:0,v:0,st:0,gear:1,rpm:800,th:0,awd:1,dist:0,W,air:0,flip:0,hitv:0,tc:0};
const f=V(0,0,0),t=V(0,0,0),up=V(0,0,0),a=V(0,0,0),b=V(0,0,0),n=V(0,0,0),fw=V(0,0,0),sd=V(0,0,0),vc=V(0,0,0),F=V(0,0,0),rc=V(0,0,0),iq=new Q(),e1=new THREE.Euler();
const FEET=[[2.36,.42,-.7],[2.36,.42,.7],[-2.72,.40,-.7],[-2.72,.40,.7],[0,.36,-.8],[0,.36,.8],[.9,1.05,-.8],[.9,1.05,.8],[.2,1.74,-.6],[.2,1.74,.6],[-1.1,1.76,-.6],[-1.1,1.76,.6]].map(p=>V(...p).sub(COM));
c.pose=(x,z,yaw)=>{const C=Math.cos(yaw),S=Math.sin(yaw),g=(X,Z)=>ter(x+X*C+Z*S,z-X*S+Z*C),A=g(1.5,-.752),B=g(1.5,.752),D0=g(-1.5,-.752),E=g(-1.5,.752),pitch=Math.atan2((A+B-D0-E)/2,3),roll=-Math.atan2((A+D0-B-E)/2,1.504);e1.set(-roll,yaw,pitch,'YZX');return{q:new Q().setFromEuler(e1),y:(A+B+D0+E)/4+D.lift}};
c.place=(x,z,yaw)=>{const s=c.pose(x,z,yaw);c.q.copy(s.q);c.p.copy(COM).applyQuaternion(c.q).add(a.set(x,s.y,z));c.v3.set(0,0,0);c.w.set(0,0,0);c.st=0;c.gear=1;c.rpm=800;c.th=0;c.flip=0;for(const w of W){w.len=.35;w.w=0}out()};
const out=()=>{a.copy(COM).applyQuaternion(c.q);c.x=c.p.x-a.x;c.y=c.p.y-a.y;c.z=c.p.z-a.z;a.set(1,0,0).applyQuaternion(c.q);c.yaw=Math.atan2(-a.z,a.x);c.v=c.v3.dot(a)};
const force=(Fv,R)=>{f.add(Fv);t.add(b.copy(R).cross(Fv))};
const grip=(x,z,win)=>WORLD.onRoad(x,z)?(win?.60:.86):(win?.50:.70);
function sub(ctl,win){f.set(0,-m*G,0);t.set(0,0,0);up.set(0,1,0).applyQuaternion(c.q);a.set(1,0,0).applyQuaternion(c.q);const spd=c.v3.length(),vx0=c.v3.dot(a);
  // engine
  const rat=c.gear<0?3.6:GEAR[c.gear],dw=c.awd?W:W.slice(2);let ws=0;for(const w of dw)ws+=w.w;ws/=dw.length;const target=Math.max(800+c.th*900,Math.abs(ws)*rat*FD*9.549);c.rpm+=(Math.min(4700,target)-c.rpm)*h*14;c.tc-=h;if(c.gear>0&&c.tc<0){if(c.rpm>(2300+c.th*1150)&&c.gear<5&&W[2].slip<.5){c.gear++;c.tc=.7}else if(c.rpm<1150+c.th*350&&c.gear>1){c.gear--;c.tc=.5}}
  c.th+=clamp(ctl.gas-c.th,-5*h,3.2*h);let drive=(c.gear<0?-1:1)*c.th*torque(c.rpm)*rat*FD*.86/r*(c.tc>.45?.25:1);if(Math.abs(ws)*rat*FD*9.549>4500)drive=0;const eb=c.th<.05?(38+c.rpm*.016)*rat*FD/r*.55:0,share=1/dw.length;let ground=0;
  for(const w of W){rc.set(w.x,.335+.35,w.z).sub(COM).applyQuaternion(c.q);const px=c.p.x+rc.x,py=c.p.y+rc.y,pz=c.p.z+rc.z;let s=w.len+r;for(let i=0;i<3;i++)s+=(py-up.y*s-ter(px-up.x*s,pz-up.z*s))/Math.max(.35,up.y);w.on=0;w.slip*=.985;if(s-r>.51||up.y<.25){w.len+=(.50-w.len)*h*12;w.w+=((dw.includes(w)?c.th*22*Math.sign(drive||1):0)-w.w)*h*2;if(ctl.hand&&!w.f)w.w=0;continue}
    w.len=clamp(s-r,.19,.51);ground++;w.on=1;rc.addScaledVector(up,-s);const X=c.p.x+rc.x,Z=c.p.z+rc.z;n.copy(WORLD.nrm(X,Z,.3));vc.copy(c.w).cross(rc).add(c.v3);const vn=vc.dot(n);let N0=w.k*(w.L0-w.len)-(vn<0?4300:5200)*vn;if(w.len<.235)N0+=(.235-w.len)*320000;N0=clamp(N0,0,52000);
    // roll bar effect
    const o=W[W.indexOf(w)^1];N0=Math.max(0,N0+(o.len-w.len)*(w.f?16000:7000));
    const A=w.f?c.st*Math.PI/180:0;fw.set(Math.cos(A),0,Math.sin(A)).applyQuaternion(c.q);fw.addScaledVector(n,-fw.dot(n)).normalize();sd.copy(fw).cross(n);const vx=vc.dot(fw),vy=vc.dot(sd),mu=grip(X,Z,win),max=mu*N0,me=m/4;
    let fx=dw.includes(w)?drive*share-Math.sign(vx)*eb*share*Math.min(1,Math.abs(vx)):0;const bk=ctl.brake*m*G*.92*(w.f?.30:.20)+(ctl.hold?6000:0),stop=-vx*me/h*.22;fx+=clamp(stop,-bk,bk);fx-=clamp(vx*20,-1,1)*N0*(WORLD.onRoad(X,Z)?.014:win?.034:.024);
    let fy;const locked=ctl.hand&&!w.f;if(locked){const l=Math.hypot(vx,vy),g=Math.min(max*.86,l*me/h*.22);fx=l>.01?-vx/l*g:0;fy=l>.01?-vy/l*g:0}else{const sa=Math.atan2(vy,Math.abs(vx)+.6),y1=-max*1.04*Math.sin(1.38*Math.atan(8.5*sa)),y2=-vy*me/h*.22;fy=Math.abs(y2)<Math.abs(y1)?y2:y1}
    const l=Math.hypot(fx,fy);if(l>max&&l>0){const over=l/max;w.slip=Math.min(1,Math.max(w.slip,(over-1)*.8+Math.abs(vy)*.08));const k=max/l;fx*=k;fy*=k}if(Math.abs(vy)>1.2)w.slip=Math.min(1,Math.max(w.slip,Math.abs(vy)*.13));
    const spin=dw.includes(w)&&Math.abs(drive*share)>max?Math.sign(drive)*Math.min(16,(Math.abs(drive*share)/Math.max(max,1)-1)*9):0;w.w+=(locked?-w.w:(vx+spin*r)/r-w.w)*Math.min(1,h*(locked?60:26));
    F.copy(n).multiplyScalar(N0);force(F,rc);rc.addScaledVector(up,.20);F.copy(fw).multiplyScalar(fx).addScaledVector(sd,fy);force(F,rc)}
  c.air=ground?0:c.air+h;F.copy(c.v3).multiplyScalar(-.85*spd);f.add(F);
  // body touching the ground
  for(const p of FEET){rc.copy(p).applyQuaternion(c.q);const X=c.p.x+rc.x,Z=c.p.z+rc.z,d=ter(X,Z)-(c.p.y+rc.y);if(d<=0)continue;vc.copy(c.w).cross(rc).add(c.v3);n.copy(WORLD.nrm(X,Z,.3));const vn=vc.dot(n),N0=clamp(d*95000-vn*7000,0,60000);F.copy(n).multiplyScalar(N0);vc.addScaledVector(n,-vn);const l=vc.length();if(l>.02)F.addScaledVector(vc,-Math.min(.45*N0/l,m/8/h*.2));force(F,rc);if(vn<-2.5)c.hitv=Math.max(c.hitv,-vn)}
  c.v3.addScaledVector(f,h/m);c.p.addScaledVector(c.v3,h);iq.copy(c.q).invert();b.copy(c.w).applyQuaternion(iq);t.applyQuaternion(iq);const wx=b.x,wy=b.y,wz=b.z;b.x+=(t.x-(I[2]-I[1])*wy*wz)/I[0]*h;b.y+=(t.y-(I[0]-I[2])*wx*wz)/I[1]*h;b.z+=(t.z-(I[1]-I[0])*wx*wy)/I[2]*h;b.x*=1-.5*h;b.y*=1-.35*h;b.z*=1-.5*h;c.w.copy(b).applyQuaternion(c.q);const l=c.w.length();if(l>7)c.w.multiplyScalar(7/l);if(l>1e-6){iq.setFromAxisAngle(b.copy(c.w).divideScalar(l),l*h);c.q.premultiply(iq).normalize()}}
let acc=0;
// k: gas -1..1, steer -1..1, hand 0/1
c.step=(dt,k,win)=>{const v=c.v,s=Math.abs(v),lim=lerp(35,7.5,smooth(3,27,s)),want=k.steer*lim,rate=(k.steer?(Math.sign(k.steer)!==Math.sign(c.st)&&c.st?170:85):120)*dt;c.st+=clamp(want-c.st,-rate,rate);
  const ctl={gas:0,brake:0,hand:k.hand,hold:0};if(k.gas>0){if(v<-.6)ctl.brake=k.gas;else{ctl.gas=k.gas;if(c.gear<0){c.gear=1}}}else if(k.gas<0){if(v>.6)ctl.brake=-k.gas;else{ctl.gas=-k.gas*.75;c.gear=-1}}else if(s<.5)ctl.hold=1;
  acc=Math.min(acc+dt,.06);c.hitv=0;while(acc>=h){sub(ctl,win);acc-=h}out();a.set(0,1,0).applyQuaternion(c.q);c.flip=a.y<.35&&s<1.5?c.flip+dt:0;c.dist+=Math.abs(c.v)*dt};
// bump into something standing: n points away from it, d is how deep, q the point
c.bump=(nx,nz,d,qx,qz,mass=1e9)=>{const rx=qx-c.p.x,rz=qz-c.p.z,vx=c.v3.x+c.w.y*rz,vz=c.v3.z-c.w.y*rx,vn=vx*nx+vz*nz;if(mass>1e8){c.p.x+=nx*d;c.p.z+=nz*d}if(vn>=0)return 0;const rn=rz*nx-rx*nz,j=-1.18*vn/(1/m+1/mass+rn*rn/I[1]),tx=-nz,tz=nx,vt=vx*tx+vz*tz,jt=clamp(-vt*m*.35,-j*.35,j*.35);const jx=nx*j+tx*jt,jz=nz*j+tz*jt;c.v3.x+=jx/m;c.v3.z+=jz/m;c.w.y+=(rz*jx-rx*jz)/I[1]*.8;return-vn};
c.upright=()=>c.place(c.x,c.z,c.yaw);
c.show=(T,wheels)=>{T.position.set(c.x,c.y,c.z);T.quaternion.copy(c.q);wheels.forEach((g,i)=>{g.position.y=.335+.35-W[i].len;if(i<2)g.rotation.y=-c.st*Math.PI/180})};
c.settle=()=>{};
return c}
