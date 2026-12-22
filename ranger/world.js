// The big field: hills, roads, woods and buildings. Everything that stands on the ground asks ter(x,z) for its height.
const AREA=150; // radius you can move in, metres
const WORLD=(()=>{
const r0=rng(4711),T=new Float32Array(65536);for(let i=0;i<65536;i++)T[i]=r0();const sm=t=>t*t*(3-2*t),n2=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=sm(x-a),v=sm(y-b),h=(i,j)=>T[((i&255)<<8|(j&255))];return lerp(lerp(h(a,b),h(a+1,b),u),lerp(h(a,b+1),h(a+1,b+1),u),v)};
// roads: a loop round the field and one straight across it
const loopR=a=>98+13*Math.sin(2*a+.6)+7*Math.sin(3*a+1),wave=x=>x>-20&&x<20?0:6*Math.sin((Math.abs(x)-20)/23)*Math.sign(x);
const road=(x,z)=>{const r=Math.hypot(x,z),a=Math.atan2(z,x),R=loopR(a);let d=Math.abs(r-R)*.93;if(r<R)d=Math.min(d,Math.abs(z-wave(x))*.96);return d};
// flat pads for buildings: x, z, turn, size
const HOUSES=[[72,-38,.35,9,6],[86,-24,1.9,7,5],[60,-54,-.5,6,5],[-66,46,.9,8,6],[-78,-52,2.4,10,6],[14,74,.1,7,5]];
const raw=(x,z)=>{const r=Math.hypot(x,z),k=smooth(48,84,r),rd=road(x,z),off=smooth(2.6,9,rd);let h=((n2(x/62+9,z/62+4)-.36)*13+(n2(x/27+40,z/27+7)-.5)*3.2*off+(n2(x/8+80,z/8+60)-.5)*.75*off+(n2(x/3.6+20,z/3.6+90)-.5)*.16)*k;
  const a=Math.atan2(z,x),q=r-loopR(a);for(const[j,ht]of[[.62,.75],[2.65,.6],[-1.72,.85]]){let d=a-j;d=Math.atan2(Math.sin(d),Math.cos(d))*r;h+=ht*Math.exp(-((d/3.6)**2))*smooth(5,2.4,Math.abs(q))}
  h+=smooth(AREA+4,AREA+22,r)*3.2;return h};
const pad=HOUSES.map(([x,z])=>[x,z,raw(x,z)]),hgt=(x,z)=>{let h=raw(x,z);for(const[a,b,c]of pad){const d=Math.hypot(x-a,z-b);if(d<16)h=lerp(c,h,smooth(8,16,d))}return h};
// one height grid shared by the picture and the physics
const C=2,E=184,N=E*2/C+1,H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=hgt(i*C-E,j*C-E);
const ter=(x,z)=>{const u=clamp((x+E)/C,0,N-1.001),v=clamp((z+E)/C,0,N-1.001),i=u|0,j=v|0,f=u-i,g=v-j,o=j*N+i;return f+g<1?H[o]+(H[o+1]-H[o])*f+(H[o+N]-H[o])*g:H[o+N+1]+(H[o+N]-H[o+N+1])*(1-f)+(H[o+1]-H[o+N+1])*(1-g)};
const nrm=(x,z,e=.45)=>V(ter(x-e,z)-ter(x+e,z),2*e,ter(x,z-e)-ter(x,z+e)).normalize();
const mesh=()=>{const g=new THREE.BufferGeometry(),p=[],c=[],u=[],ix=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*C-E,z=j*C-E,n=n2(x/19+3,z/19+50)*.6+n2(x/5,z/5)*.4,s=.86+n*.26;p.push(x,H[j*N+i],z);c.push(s,s,s);u.push(x/9,z/9)}for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i;ix.push(a,a+N,a+1,a+N,a+N+1,a+1)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
// the road sheet sits a hair above the ground, a little more where the ground is uneven
const LIFT=(x,z)=>.008+.045*smooth(46,60,Math.hypot(x,z));
const ribbon=(pts,w)=>{const P=[],U=[],K=[],X=[],NN=[];let l=0;const M=6;pts.forEach(([x,z],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],q=Math.hypot(dx,dz)||1;if(i)l+=Math.hypot(x-pts[i-1][0],z-pts[i-1][1]);for(let k=0;k<=M;k++){const s=(k/M-.5)*w,X0=x-dz/q*s,Z0=z+dx/q*s,n=nrm(X0,Z0);P.push(X0,ter(X0,Z0)+LIFT(X0,Z0),Z0);NN.push(n.x,n.y,n.z);U.push(l/6,k/M);const e=clamp(Math.min(i,pts.length-1-i)/4,0,1);K.push(1,1,1,e)}if(i)for(let k=0;k<M;k++){const o=(i-1)*(M+1)+k;X.push(o,o+1,o+M+1,o+1,o+M+2,o+M+1)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(NN,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,4));g.setIndex(X);return g};
const loop=[];for(let i=0;i<=620;i++){const a=i/620*Math.PI*2,r=loopR(a);loop.push([Math.cos(a)*r,Math.sin(a)*r])}
const across=[];for(let x=-loopR(Math.PI)+1;x<loopR(0)-1;x+=1)across.push([x,wave(x)]);
// trees: thick woods with clearings, clear of roads and houses
const TREES=[];{const q=rng(808);for(let i=0;i<9000&&TREES.length<430;i++){const a=q()*6.2832,r=50+Math.sqrt(q())*(AREA-48),x=Math.cos(a)*r,z=Math.sin(a)*r,w=n2(x/30+60,z/30+22);if(w<.47+q()*.16||road(x,z)<5||HOUSES.some(h=>Math.hypot(h[0]-x,h[1]-z)<10)||TREES.some(t=>Math.hypot(t.x-x,t.z-z)<2.6))continue;TREES.push({x,z,r:q()*360,k:q()<.66?(q()<.55?0:1):(q()<.5?2:3),s:.62+q()*.5})}}
// buildings as wall pieces: [along, across, half length, bottom, top, half thickness, turned]
const WALLS=[],ROOFS=[];for(const[x,z,a,w,d]of HOUSES){const y=ter(x,z),h=2.6,W=[],o=.09,side=(s,len,rot)=>{const L=len/2;const put=(p,hl,b,t)=>W.push(rot?[s,p,o,b,t,hl]:[p,s,hl,b,t,o]);// door in the middle, a window each side
    const D=.62,q=L-D,wn=Math.min(.55,q*.3),c=D+q/2;for(const m of[-1,1]){put(m*(D+(c-wn-D)/2),(c-wn-D)/2,0,h);put(m*(c+wn+(L-c-wn)/2),(L-c-wn)/2,0,h);put(m*c,wn,0,1.0);put(m*c,wn,1.95,h)}put(0,D,2.05,h)};
  side(-d/2,w,0);side(d/2,w,0);side(-w/2,d,1);side(w/2,d,1);const c=Math.cos(a),s=Math.sin(a);for(const[px0,pz0,hx,b,t,hz]of W)WALLS.push({x:x+px0*c+pz0*s,z:z-px0*s+pz0*c,c,s,yaw:a,hx,hz,hy:(t-b)/2,y:y+(b+t)/2,t:'house'});ROOFS.push({x,z,a,w,d,y:y+h})}
return{LIFT,ter,nrm,road,mesh,ribbon,loop,across,TREES,WALLS,ROOFS,HOUSES,E,onRoad:(x,z)=>road(x,z)<2.7}})();
const ter=WORLD.ter;
