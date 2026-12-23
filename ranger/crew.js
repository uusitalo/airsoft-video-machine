// The people in the truck are loose: braking, turning and bumps move them, a hard crash throws them about and leaves them limp for a moment.
function makeCrew(truck,car){const T=truck.T,q=new THREE.Quaternion(),v=new THREE.Vector3(),a=new THREE.Vector3(),last=new THREE.Vector3(),lp=new THREE.Vector3(),w=new THREE.Vector3(),ALL=new Set();let first=1,kick=0;
const fresh=stand=>({stand,a:0,b:0,va:0,vb:0,ha:0,hb:0,hva:0,hvb:0,y:0,vy:0,limp:0,down:0,ph:Math.random()*6});
const move=(r,dt,ax,ay,az,hit)=>{// ax, az: change of speed this frame in the truck's space, forward and right
 if(hit>5){r.limp=Math.min(2.6,Math.max(r.limp,.5+(hit-5)*.22));if(r.stand&&hit>8)r.down=2.4}r.limp=Math.max(0,r.limp-dt);r.down=Math.max(0,r.down-dt);const l=Math.min(1,r.limp/.6),n=Math.max(1,Math.ceil(dt*120)),h=dt/n,K=lerp(r.stand?26:32,13,l),C=lerp(5.5,2.6,l),KH=lerp(60,18,l),CH=lerp(6.5,2.4,l),g=lerp(.95,.70,l);
 r.va=clamp(r.va-ax*g,-9,9);r.vb=clamp(r.vb-az*g,-7,7);r.hva=clamp(r.hva-ax*g*.8,-10,10);r.hvb=clamp(r.hvb-az*g*.8,-8,8);r.vy=clamp(r.vy-ay*.25,-1.2,1.2);const s=lerp(.35,.62,l),A=r.stand?.8:.85;/* gravity pulls a limp body to where it leans */
 for(let i=0;i<n;i++){r.va+=(-K*r.a-C*r.va+l*7*Math.sin(r.a))*h;r.vb+=(-K*r.b-C*r.vb+l*7*Math.sin(r.b))*h;r.a+=r.va*h;r.b+=r.vb*h;if(r.a>A||r.a<-.30){r.a=clamp(r.a,-.30,A);r.va*=-.25}if(Math.abs(r.b)>s){r.b=clamp(r.b,-s,s);r.vb*=-.25}
  r.hva+=(-KH*(r.ha-l*.22)-CH*r.hva)*h;r.hvb+=(-KH*r.hb-CH*r.hvb)*h;r.ha=clamp(r.ha+r.hva*h,-.55,.75);r.hb=clamp(r.hb+r.hvb*h,-.55,.55);r.vy+=(-150*r.y-14*r.vy)*h;r.y=clamp(r.y+r.vy*h,-.07,.09)}r.l=l;r.ph+=dt*9*l};
return{hit(v){kick=Math.max(kick,v)},
 step(dt,stills,seated,on){if(!on){for(const f of ALL)this.end(f);first=1;return}if(dt<=0)return;
  // speed of the truck: from the physics here, from the movement for a truck that a friend drives
  v.set(car.x,car.y,car.z);w.copy(v).sub(lp).divideScalar(dt);lp.copy(v);if(car.v3.lengthSq()>.0001||car.local)w.copy(car.v3);if(first||w.length()>45){last.copy(w);first=0}a.copy(w).sub(last);last.copy(w);q.copy(car.q).invert();a.applyQuaternion(q);const hit=kick;kick=0;
  for(const f of[...ALL])if(!stills.includes(f))this.end(f);
  for(const f of stills){const k=f.userData.mk;if(!k)continue;let r=f.userData.rg;if(!r){r=f.userData.rg=fresh(k.pose!='sit');const u=f.userData.u={x:0,z:0,yaw:0,p:k.pose,seat:1,h:[1.7,1.55],gy:0,rag:r};f.userData.was=f.children.map(c=>[c,c.visible]);for(const c of f.children)c.visible=false;const m=f.userData.man=SOLDIER.make({team:k.team,kind:k.kind,gear:k.look?.g||'std',camo:k.look?.c||'green',x:k.look?.x||'',face:k.look?.f||'',opt:k.look?.o||'',owner:u});if(m.w[k.pose]!=null){for(const n in m.w)m.w[n]=n==k.pose?1:0}f.add(m.g);ALL.add(f)}
   move(r,dt,a.x,a.y,a.z,hit);if(k.pose!='sit')f.userData.u.p=r.down>0?'kneel':k.pose}
  for(const u of seated){const r=u.rag||(u.rag=fresh(u.seat==2));move(r,dt,a.x,a.y,a.z,hit)}},
 end(f){ALL.delete(f);const m=f.userData.man;if(m){m.g.parent?.remove(m.g);m.dispose()}for(const[c,z]of f.userData.was||[])c.visible=z;f.userData.man=f.userData.rg=f.userData.was=null}}}
