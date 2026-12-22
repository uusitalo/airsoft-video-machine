// Ranger-size double cab pickup. Metres. Front = +X, up = +Y, right = +Z. Origin on the ground midway between the axles.
THREE.ColorManagement.legacyMode=false;
const D={L:5.179,W:1.788,H:1.762,WB:3,front:2.388,rear:-2.791,track:1.475,tyre:.42,lift:.085,belt:1.12};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const table=k=>x=>{if(x<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(x<=k[i][0])return lerp(k[i-1][1],k[i][1],(x-k[i-1][0])/(k[i][0]-k[i-1][0]));return k[k.length-1][1]};
const soft=(f,w)=>x=>(f(x-w)+2*f(x-w/2)+2*f(x)+2*f(x+w/2)+f(x+w))/8;

// ---- body surfaces: every outer panel is cut from these, so shut lines always match
const sideY=soft(table([[.28,.80],[.46,.842],[.62,.858],[.80,.868],[.93,.866],[1.06,.848],[1.12,.822],[1.70,.655],[1.80,.62]]),.03);
const noseX=soft(table([[.34,2.30],[.44,2.388],[.68,2.388],[.77,2.345],[.98,2.30],[1.06,2.25]]),.025);
const flare=(x,y)=>{let b=0;for(const c of [1.5,-1.5]){if(c>0?x<.875:x>-1.04)continue;const d=Math.hypot(x-c,y-.40);b=Math.max(b,(.030+.012*smooth(.60,.50,d))*(1-smooth(.568,.615,d)))}return b};
const NN=4;
const half=(x,y)=>{let z=sideY(y)+flare(x,y);if(x>1.9){const k=clamp((x-1.9)/(noseX(y)-1.9),0,1);z*=Math.pow(Math.max(0,1-k**NN),1/NN)}return z};
const nose=(()=>{const a=[[0,1,0]];let l=0,px=.488,pz=0;for(let i=1;i<=3000;i++){const p=i/3000*Math.PI/2,z=Math.sin(p)**(2/NN),x=Math.max(0,Math.cos(p))**(2/NN);l+=Math.hypot(x*.488-px,z*.85-pz);px=x*.488;pz=z*.85;a.push([l,x,z])}
  return u=>{const s=u<0?-1:1;u=Math.abs(u);let i=0,j=a.length-1;if(u>=a[j][0])return[a[j][1],s*a[j][2]];while(j-i>1){const m=(i+j)>>1;a[m][0]<=u?i=m:j=m}const t=(u-a[i][0])/(a[j][0]-a[i][0]);return[lerp(a[i][1],a[j][1],t),s*lerp(a[i][2],a[j][2],t)]}})();
const ribs=(x,z)=>{let r=0;for(const c of[0,.2,.4])r+=Math.exp(-(((Math.abs(z)-c)/.018)**2));return .007*r*smooth(.18,.08,x)*smooth(-.84,-.74,x)};
const S={
  side:sg=>(x,y)=>V(x,y,sg*half(x,y)),
  front:(u,y)=>{const[n,z]=nose(u);return V(1.9+n*(noseX(y)-1.9),y,z*(sideY(y)))},
  hood:(x,z)=>{const e=table([[.8,1.095],[1.4,1.072],[1.95,1.028],[2.15,1.005],[2.32,.975]]);const k=Math.abs(z)/.84;return V(x,soft(e,.05)(x)+(.048+.034*smooth(2.1,1.2,x))*(1-k**2.4)+.014*smooth(.5,.42,Math.abs(z))*smooth(.9,1.2,x)*smooth(2.3,2.0,x),z)},
  roof:(x,z)=>{const k=clamp(Math.abs(z)/.655,0,1);return V(x,1.70+.045*(1-k**3)-(x>.1?.6*(x-.1)**2:0)-(x<-.7?.6*(x+.7)**2:0)-ribs(x,z),z)},
  screen:(a,b)=>{const s=a/.7,t=b/.8,y=lerp(1.10,1.676,t),x0=lerp(.93,.30,t);return V(x0+lerp(.12,.08,t)*(1-s*s),y,s*sideY(y))},
  back:(a,b)=>{const s=a/.7,y=b;const x0=y<1.1?-1.02:lerp(-1.02,-.96,(y-1.1)/.56);return V(x0-.025*(1-s*s)*(y>1.1?1:0),y,s*sideY(y))},
  capRoof:(x,z)=>{const k=clamp(Math.abs(z)/.655,0,1);return V(x,1.70+.045*(1-k**3)-(x<-2.4?1.2*(x+2.4)**2:0),z)},
  capRear:(a,b)=>{const s=a/.7;return V(lerp(-2.68,-2.53,(b-1.1)/.6)-.03*(1-s*s),b,s*sideY(b))}
};

// cut a 2D outline out of a surface, tessellate, give it thickness and smooth normals
function panel(outline,map,{holes=[],t=.018,off=0,dir=[0,0,1],uv='side',max=.075}={}){
  const v2=a=>a.map(p=>new THREE.Vector2(p[0],p[1]));let c=v2(outline);if(THREE.ShapeUtils.isClockWise(c))c.reverse();
  const h=holes.map(o=>{o=v2(o);if(!THREE.ShapeUtils.isClockWise(o))o.reverse();return o});
  const P=[...c,...h.flat()].map(p=>[p.x,p.y]);let T=THREE.ShapeUtils.triangulateShape(c,h).map(f=>{const[a,b,d]=f.map(i=>P[i]);return (b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])<0?[f[0],f[2],f[1]]:[...f]});
  for(let pass=0;pass<7;pass++){const mid=new Map();let n=0;const m=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(mid.has(k))return mid.get(k);const p=P[a],q=P[b];let r=-1;if(Math.hypot(p[0]-q[0],p[1]-q[1])>max){r=P.length;P.push([(p[0]+q[0])/2,(p[1]+q[1])/2]);n++}mid.set(k,r);return r};
    const N=[];for(const[a,b,d]of T){const x=m(a,b),y=m(b,d),z=m(d,a),k=(x>=0)+(y>=0)+(z>=0);
      if(!k)N.push([a,b,d]);else if(k==3)N.push([a,x,z],[x,b,y],[z,y,d],[x,y,z]);
      else{let q=[a,b,d],e=[x,y,z];if(k==1){while(e[0]<0){q=[q[1],q[2],q[0]];e=[e[1],e[2],e[0]]}N.push([q[0],e[0],q[2]],[e[0],q[1],q[2]])}
        else{while(e[2]>=0){q=[q[1],q[2],q[0]];e=[e[1],e[2],e[0]]}N.push([e[0],q[1],e[1]],[q[0],e[0],e[1]],[q[0],e[1],q[2]])}}}
    T=N;if(!n)break}
  const ref=V(...dir),H=.004,base=P.map(p=>map(p[0],p[1])),nor=P.map((p,i)=>{const du=map(p[0]+H,p[1]).sub(map(p[0]-H,p[1])),dv=map(p[0],p[1]+H).sub(map(p[0],p[1]-H));return du.cross(dv).normalize()});
  let sum=V(0,0,0);nor.forEach(n=>sum.add(n));const flip=sum.dot(ref)<0;if(flip)nor.forEach(n=>n.negate());
  const pos=[],nrm=[],uvs=[],UV=p=>uv=='top'?[(p.x+3)/6,(1.7+p.z+.9)/3.6]:uv=='front'?[(p.z*.9+p.x+1.4)/6,p.y/3.6]:[(p.x+3)/6,p.y/3.6];
  const put=(p,n)=>{pos.push(p.x,p.y,p.z);nrm.push(n.x,n.y,n.z);uvs.push(...UV(p))};
  const O=base.map((p,i)=>p.clone().addScaledVector(nor[i],off)),I=base.map((p,i)=>p.clone().addScaledVector(nor[i],off-t)),nn=nor.map(n=>n.clone().negate());
  const E=new Map();for(let[a,b,d]of T){if(flip)[b,d]=[d,b];for(const i of[a,b,d])put(O[i],nor[i]);if(t)for(const i of[a,d,b])put(I[i],nn[i]);
    for(const[p,q]of[[a,b],[b,d],[d,a]]){const r=q+'_'+p;E.has(r)?E.delete(r):E.set(p+'_'+q,[p,q])}}
  if(t)for(const[a,b]of E.values()){const n=I[a].clone().sub(O[a]).cross(O[b].clone().sub(O[a])).normalize();for(const p of[O[a],I[a],I[b],O[a],I[b],O[b]])put(p,n)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));return g}
function merge(list){const o={position:[],normal:[],uv:[]};for(let g of list){if(g.index)g=g.toNonIndexed();for(const k in o){const a=g.attributes[k];if(a)for(let i=0;i<a.array.length;i++)o[k].push(a.array[i]);else for(let i=0;i<g.attributes.position.count;i++)o[k].push(0,0)}}
  const g=new THREE.BufferGeometry();for(const k in o)g.setAttribute(k,new THREE.Float32BufferAttribute(o[k],k=='uv'?2:3));return g}
const at=(g,x,y,z,rx=0,ry=0,rz=0)=>{g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));g.translate(x,y,z);return g};
const box=(w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>at(new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
const rbox=(w,h,d,r,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>at(new THREE.RoundedBoxGeometry(w,h,d,3,r),x,y,z,rx,ry,rz);
const rod=(a,b,r,r2=r,n=12)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new THREE.CylinderGeometry(r2,r,d.length(),n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g};
const tube=(pts,r,n=8)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',.15),pts.length*8,r,n,false);
const ball=(x,y,z,r)=>at(new THREE.SphereGeometry(r,14,10),x,y,z);

function paintUV(g){const p=g.attributes.position,n=g.attributes.normal,u=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(Math.abs(n.getY(i))>.7)u.push((x+3)/6,(2.6+z)/3.6);else if(Math.abs(n.getZ(i))>.7)u.push((x+3)/6,y/3.6);else u.push((z*.9+1.4+Math.abs(x))/6,y/3.6)}g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g}

function buildTruck(){
  const std=(color,roughness,metalness=0,o={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...o});
  const M={paint:new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.35,metalness:.1,clearcoat:1,clearcoatRoughness:.08}),
    jamb:std(0x2a2c2b,.7),black:std(0x17191a,.62),rubber:std(0x141414,.93),under:std(0x1c1c1b,.9,.2),chrome:std(0xd6d9da,.22,.95),alloy:std(0x1a1b1c,.55,.35),
    trim:std(0x3a3b3a,.85),seat:std(0x2b2e31,.95),liner:std(0x202221,.8),glass:new THREE.MeshPhysicalMaterial({color:0x10181a,roughness:.05,metalness:0,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}),
    wind:new THREE.MeshPhysicalMaterial({color:0x8fa3a6,roughness:.03,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}),
    lens:new THREE.MeshPhysicalMaterial({color:0xf2f7f8,roughness:.05,transparent:true,opacity:.28,depthWrite:false}),
    head:std(0xf4f4ee,.2,.3,{emissive:0xfff0cf,emissiveIntensity:0}),bowl:new THREE.MeshStandardMaterial({color:0xe6e9ea,roughness:.12,metalness:1,side:THREE.DoubleSide}),amber:std(0xe07b12,.35,0,{emissive:0xff7a00,emissiveIntensity:0}),red:std(0xa3100f,.3,0,{emissive:0xff1408,emissiveIntensity:0}),
    clear:std(0xe4e6e6,.18,.1),bar:std(0xf4f6f6,.2,.2,{emissive:0xffffff,emissiveIntensity:0}),engine:std(0x6c7072,.6,.6)};
  for(const k in M)M[k].name=k;
  const T=new THREE.Group();T.name='Pickup';const parts={},kit={},windows={};
  const add=(g,m,p=T,name)=>{const o=new THREE.Mesh(g,m);if(name)o.name=name;o.castShadow=m!==M.glass&&m!==M.lens&&m!==M.wind;o.receiveShadow=true;p.add(o);return o};
  const hinge=(key,label,p,axis,max,parent=T)=>{const g=new THREE.Group();g.name=label.replace(/ /g,'_');g.position.set(...p);g.userData.part=key;parent.add(g);parts[key]={key,label,g,axis,max,v:0,to:0};
    return (geo,m,n)=>{geo.translate(-p[0],-p[1],-p[2]);return add(geo,m,g,n)}};
  const arc=(cx,a0,a1,r=.47,n=26)=>Array.from({length:n+1},(_,i)=>{const a=lerp(a0,a1,i/n);return[cx+r*Math.cos(a),.40+r*Math.sin(a)]});

  // ---- nose
  const bump=1.15,mir=a=>a.map(([u,y])=>[-u,y]).reverse();
  const grille=[[-.36,.775],[.36,.775],[.47,.988],[-.47,.988]],lampR=[[.41,.775],[.95,.785],[1.10,.835],[1.168,.90],[1.168,.99],[.525,.988]];
  const intake=[[-.44,.475],[.44,.475],[.50,.615],[-.50,.615]],fog=[[.64,.50],[.86,.50],[.86,.625],[.62,.625]];
  add(panel([[-bump,.385],[bump,.385],[bump,.62],[bump+.02,.752],[-bump-.02,.752],[-bump,.62]],S.front,{dir:[1,0,0],uv:'front',holes:[intake,fog,mir(fog)],t:.03}),M.paint,T,'Front_bumper');
  add(panel([[-1.175,.76],[1.175,.76],[1.175,1.0],[-1.175,1.0]],S.front,{dir:[1,0,0],uv:'front',holes:[grille,lampR,mir(lampR)],t:.03}),M.paint,T,'Front_panel');
  add(panel([[-1.1,.40],[1.1,.40],[1.1,.99],[-1.1,.99]],S.front,{dir:[1,0,0],off:-.075,t:.01}),M.black,T,'Grille_back');
  const bars=[];for(const y of[.80,.825,.915,.935])bars.push(panel([[-.44,y-.004],[.44,y-.004],[.44,y+.004],[-.44,y+.004]],S.front,{dir:[1,0,0],off:-.035,t:.02}));
  for(const y of[.51,.545,.58])bars.push(panel([[-.46,y-.006],[.46,y-.006],[.46,y+.006],[-.46,y+.006]],S.front,{dir:[1,0,0],off:-.02,t:.02}));
  add(merge(bars),M.black,T,'Grille_bars');
  add(merge([[[-.448,.948],[.448,.948],[.474,.992],[-.474,.992]],[[-.395,.848],[.395,.848],[.420,.896],[-.420,.896]],[[-.355,.762],[.355,.762],[.366,.784],[-.366,.784]]].map(o=>panel(o,S.front,{dir:[1,0,0],off:.012,t:.03}))),M.chrome,T,'Grille_chrome');
  add(merge([-1,1].flatMap(s=>[rod([.985,1.165,s*.02+.12],[1.04,1.168,s*.02-.42*s+.1],.006),rod([1.02,1.172,s*.30-.25],[1.03,1.172,s*.30+.16],.008)])),M.black,T,'Wipers');
  for(const sg of[-1,1]){const f=a=>sg<0?mir(a):a,b=(u,y,o)=>{const p=S.front(sg*u,y);return[p.x-o,p.y,p.z]};
    add(panel(f(lampR),S.front,{dir:[1,0,0],off:.004,t:.006}),M.lens,T,'Headlight_glass');
    const h=[];for(const[u,r]of[[.64,.078],[.835,.058]]){const p=b(u,.876,.02);h.push(at(new THREE.CylinderGeometry(r,r*.6,.05,24),...p,0,0,-Math.PI/2))}
    h.length=0;const bowl=[],bulb=[];for(const[u,r]of[[.63,.088],[.83,.062]]){const p=b(u,.875,.012),g=new THREE.LatheGeometry(Array.from({length:12},(_,i)=>{const t=i/11;return new THREE.Vector2(Math.max(.012,r*t),-.075*(1-t*t))}),32);bowl.push(at(g,...p,0,0,-Math.PI/2),at(new THREE.TorusGeometry(r,.006,8,36),...p,0,Math.PI/2));bulb.push(at(new THREE.SphereGeometry(.019,14,10),p[0]-.035,p[1],p[2]),rod([p[0]-.07,p[1],p[2]],[p[0]-.03,p[1],p[2]],.012))}add(merge(bowl),M.bowl,T,'Headlight_reflectors');add(merge(bulb),M.head,T,'Headlight');const q=b(1.045,.915,.035);add(ball(...q,.048),M.amber,T,'Indicator');
    add(panel(f([[.60,.485],[.88,.485],[.90,.64],[.60,.64]]),S.front,{dir:[1,0,0],off:.007,t:.015,holes:[f([[.635,.512],[.79,.512],[.80,.612],[.635,.612]])]}),M.chrome,T,'Fog_surround');const g=b(.715,.562,.02);add(at(new THREE.CylinderGeometry(.045,.04,.03,20),...g,0,0,-Math.PI/2),M.head,T,'Fog_light')}
  // ---- bonnet
  const hx=[];for(let i=-30;i<=30;i++){const u=i/30*1.14,p=S.front(u,.995);hx.push([p.x-.006,p.z*.985])}
  const hood=[...hx];for(const x of[1.9,1.6,1.3,1.0,.94])hood.push([x,half(x,1.07)-.012]);for(let i=1;i<12;i++){const s=1-i/6;hood.push([.94+.075*(1-s*s),s*.83])}for(const x of[.94,1.0,1.3,1.6,1.9])hood.push([x,-half(x,1.07)+.012]);
  const hd=hinge('hood','Bonnet',[.98,1.10,0],'z',52);hd(panel(hood,S.hood,{dir:[0,1,0],uv:'top',t:.022,max:.045}),M.paint,'Bonnet_skin');
  // engine bay
  add(merge([box(.62,.32,.42,1.52,.80,-.05),box(.5,.1,.3,1.52,.99,-.05),rod([1.86,.84,-.1],[1.86,.84,.1],.1),rod([1.3,.93,.33],[1.65,.95,.33],.07)]),M.engine,T,'Engine');
  add(merge([box(.26,.2,.18,1.78,.86,.52),box(.32,.22,.26,1.75,.86,-.52),box(.05,.36,1.2,2.08,.74,0),box(.9,.03,1.4,1.55,.56,0),box(.04,.5,1.55,.92,.8,0)]),M.black,T,'Engine_bay');
  add(panel(Array.from({length:21},(_,i)=>{const s=i/10-1;return[.935+.07*(1-s*s),s*.82]}).concat(Array.from({length:21},(_,i)=>{const s=1-i/10;return[.84+.12*(1-s*s),s*.82]})),(x,z)=>V(x,1.093+.067*(1-(z/.82)**2),z),{dir:[0,1,0],t:.03}),M.black,T,'Cowl');

  // ---- sides
  const fdr=[[.858,.47],[.858,1.085],[.822,1.122],[.54,1.378],[.262,1.632],[.225,1.642],[-.124,1.646],[-.126,1.1],[-.126,.47]];
  const fwin=[[.735,1.145],[.49,1.369],[.245,1.592],[-.045,1.598],[-.045,1.145]];
  const rdr=[[-.134,.47],[-.134,1.1],[-.132,1.646],[-.80,1.643],[-.855,1.625],[-.875,1.57],[-.905,1.12],[-.915,.80],[-.915,.47]];
  const rwin=[[-.222,1.15],[-.21,1.17],[-.21,1.58],[-.222,1.598],[-.755,1.596],[-.795,1.575],[-.812,1.53],[-.835,1.20],[-.825,1.165],[-.79,1.145]];
  const notch=[[.866,.462],[.866,1.09],[.828,1.128],[.268,1.64],[.23,1.65],[-.3,1.654],[-.803,1.651],[-.861,1.632],[-.883,1.573],[-.913,1.12],[-.923,.80],[-.923,.462]];
  const cabOut=[[.93,1.10],[.62,1.383],[.30,1.676],[.2,1.694],[.1,1.70],[-.7,1.70],[-.8,1.694],[-.9,1.676],[-.96,1.659],[-.99,1.38],[-1.02,1.10],[-1.02,.40],[1.02,.40]];
  const inset=[[.80,.50],[.80,1.09],[.775,1.13],[.225,1.612],[.2,1.622],[-.09,1.626],[-.09,.50]],inset2=[[-.17,.50],[-.17,1.626],[-.78,1.622],[-.825,1.60],[-.845,1.55],[-.87,1.12],[-.882,.80],[-.882,.50]];
  for(const sg of[-1,1]){const o={dir:[0,0,sg]},m=S.side(sg),L=sg<0?'left':'right';
    const fa=Math.asin(.22/.47);
    add(panel([[.872,.405],[.872,1.092],[1.4,1.07],[1.75,1.045],[1.99,1.018],[2.0,.80],[1.965,.62],...arc(1.5,fa,Math.PI-.012)],m,{...o,max:.022}),M.paint,T,'Front_wing_'+L);
    add(panel([...cabOut,[1.02,.462],...notch.slice().reverse()],m,{...o,t:.03}),M.paint,T,'Cab_side_'+L);
    add(panel([[.86,.42],[.86,1.09],[.86,1.12],[.62,1.35],[.29,1.66],[.1,1.69],[-.7,1.69],[-.93,1.65],[-.96,1.38],[-.99,1.10],[-.99,.42]],m,{...o,off:-.05,t:.045,holes:[inset,inset2]}),M.jamb,T,'Door_frame_'+L);
    // doors
    for(const[k,lab,hx0,out,win,low]of[[sg<0?'fl':'fr',sg<0?'Driver door':'Front passenger door',.85,fdr,fwin,[[.835,.49],[.835,1.08],[.80,1.112],[-.108,1.112],[-.108,.49]]],[sg<0?'rl':'rr','Rear door '+L,-.142,rdr,rwin,[[-.152,.49],[-.152,1.112],[-.885,1.112],[-.895,.8],[-.895,.49]]]]){
      const d=hinge(k,lab,[hx0,.8,sg*.835],'y',k[0]=='f'?68:66);parts[k].sg=sg;
      d(panel(out,m,{...o,holes:[win],t:.03}),M.paint,lab.replace(/ /g,'_')+'_skin');
      d(panel(k[0]=='f'?[[-.124,1.13],[-.045,1.13],[-.045,1.60],[-.124,1.60]]:[[-.134,1.13],[-.21,1.13],[-.21,1.60],[-.134,1.60]],m,{...o,off:.002,t:.004}),M.black,'Pillar_trim');
      d(panel(low,m,{...o,off:-.031,t:.075}),M.trim,'Door_card');
      const f=k[0]=='f',xh=f?-.03:-.81,xa=f?.34:-.46;
      const z=half(xh,.985)*sg,zi=sg*(half(xa,.95)-.125);
      d(merge([rbox(.17,.032,.03,.012,xh+.02,.985,z+sg*.024),box(.03,.03,.03,xh+.09,.985,z+sg*.01),box(.03,.03,.03,xh-.05,.985,z+sg*.01),rbox(.115,.06,.008,.003,xh-.0,.985,z+sg*.002)]),M.chrome,'Handle');
      d(merge([rbox(.36,.05,.07,.02,xa,.93,zi),rbox(.1,.025,.02,.008,xa+.2,1.04,zi+sg*.015),rbox(.5,.13,.05,.02,xa,.60,zi+sg*.01)]),M.black,'Armrest');
      const w=new THREE.Mesh(new THREE.BufferGeometry(),M.glass);w.name='Window_'+k;w.renderOrder=2;parts[k].g.add(w);
      windows[k]={mesh:w,v:-1,set(v){if(v===this.v)return;this.v=v;w.visible=v<.97;const g=panel(win.map(([x,y])=>[x,1.13+(y+.004-1.13)*(1-v)]),m,{...o,off:-.012,t:.005,max:.16});g.translate(-hx0,-.8,-sg*.835);w.geometry.dispose();w.geometry=g}};
      if(f){d(rbox(.12,.18,.19,.04,.70,1.225,sg*.965),M.chrome,'Mirror');d(merge([rbox(.11,.05,.17,.02,.70,1.13,sg*.93),rod([.72,1.14,sg*.80],[.71,1.14,sg*.90],.025)]),M.black,'Mirror_foot');d(box(.004,.155,.155,.638,1.215,sg*.965),M.chrome,'Mirror_glass');
        const pl=new THREE.Mesh(panel([[.24,.63],[.62,.63],[.62,.93],[.24,.93]],m,{...o,off:.0025,t:0}),null);const p=pl.geometry.attributes.position,uv=[];for(let i=0;i<p.count;i++){const a=(p.getX(i)-.24)/.38;uv.push(sg>0?a:1-a,(p.getY(i)-.63)/.30)}pl.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));pl.geometry.translate(-hx0,-.8,-sg*.835);pl.name='Door_number';pl.visible=false;parts[k].g.add(pl);(T.userData.decals=T.userData.decals||[]).push(pl)}
    }
    // bed side
    add(panel([[-1.05,1.09],[-1.05,.47],...arc(-1.5,.155,Math.PI-.155),[-2.55,.49],[-2.66,.56],[-2.69,1.09]],m,{...o,t:.025,max:.022}),M.paint,T,'Bed_side_'+L);
    add(panel([[-2.57,.735],[-2.693,.735],[-2.698,1.055],[-2.55,1.055]],m,{...o,off:.008,t:.02}),M.clear,T,'Tail_light_'+L);add(panel([[-2.565,.74],[-2.693,.74],[-2.694,.82],[-2.56,.82]],m,{...o,off:.0095,t:.01}),M.red,T,'Tail_reflector_'+L);
    add(rbox(.03,.32,.105,.01,-2.695,.895,sg*.795),M.clear,T,'Tail_light_rear_'+L);add(merge([box(.034,.085,.095,-2.697,.785,sg*.795),box(.034,.075,.095,-2.697,1.0,sg*.795)]),M.red,T,'Brake_light_'+L);add(box(.034,.055,.09,-2.697,.905,sg*.795),M.amber,T,'Rear_indicator_'+L);
    {const e=arc(1.5,2.62,2.95,.62,6);add(panel([[.955,1.03],[1.075,1.035],[1.115,.965],[1.0,.84],[.955,.80]],m,{...o,off:.004,t:.012}),M.black,T,'Side_vent_'+L);add(panel([[.965,.945],[1.085,.945],[1.09,.985],[.965,.985]],m,{...o,off:.009,t:.01}),M.amber,T,'Side_indicator_'+L)}
    add(merge([rbox(.012,.30,.30,.004,.985,.30,sg*.76,0,0,-.12),rbox(.012,.34,.30,.004,-2.03,.30,sg*.76,0,0,-.12)]),M.black,T,'Mud_flaps_'+L);
    add(paintUV(merge([box(.075,.50,.115,-2.652,.84,sg*.788)])),M.paint,T,'Bed_corner_'+L);
    add(merge([rbox(1.62,.02,.135,.008,-1.865,1.097,sg*.79)]),M.black,T,'Bed_rail_'+L);
    add(merge([box(1.56,.46,.02,-1.84,.862,sg*.738),box(.86,.23,.185,-1.5,.745,sg*.636)]),M.liner,T,'Bed_liner_'+L);
    // arch liners, steps
    for(const cx of[1.5,-1.5]){const g=new THREE.CylinderGeometry(.485,.485,.34,28,1,true,0,Math.PI);g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2*0);const a=at(g,0,0,0);const p=a.attributes.position;let my=0;for(let i=0;i<p.count;i++)my+=p.getY(i);if(Math.abs(my)<1)a.rotateZ(Math.PI/2),my=0,(()=>{for(let i=0;i<p.count;i++)my+=p.getY(i)})();if(my<0)a.rotateZ(Math.PI);a.translate(cx,.40,sg*.68);const q=add(a,T.userData.arch||(T.userData.arch=Object.assign(M.under.clone(),{side:THREE.DoubleSide,name:'arch'})),T,'Arch_liner')}
    add(merge([rod([.90,.355,sg*.885],[-.90,.355,sg*.885],.036,.036,20),ball(.90,.355,sg*.885,.036),ball(-.90,.355,sg*.885,.036)]),M.chrome,T,'Side_step_'+L);add(merge([...[.62,0,-.62].map(x=>rbox(.26,.014,.055,.005,x,.389,sg*.885)),...[.7,0,-.7].map(x=>rod([x,.355,sg*.87],[x,.44,sg*.5],.016))]),M.black,T,'Step_pads_'+L);
  }
  // ---- cab skin
  const rf=[];for(let i=-10;i<=10;i++){const s=i/10;rf.push([.30+.085*(1-s*s),s*.655])}for(const x of[.1,-.3,-.7])rf.push([x,.655]);for(let i=10;i>=-10;i--){const s=i/10;rf.push([-.96-.02*(1-s*s),s*(.655)])}for(const x of[-.7,-.3,.1])rf.push([x,-.655]);
  add(panel(rf,S.roof,{dir:[0,1,0],uv:'top',t:.02,max:.03}),M.paint,T,'Roof');add(panel(rf,S.roof,{dir:[0,1,0],off:-.03,t:.01}),M.trim,T,'Headliner');
  const ws=[[-.69,.0],[.69,.0],[.69,.79],[-.69,.79]],wi=[[-.645,.03],[.645,.03],[.645,.755],[-.645,.755]];
  add(panel(ws,S.screen,{dir:[1,1,0],holes:[wi],t:.03}),M.black,T,'Windscreen_frame');const gl=add(panel(wi,S.screen,{dir:[1,1,0],off:-.006,t:0}),M.wind,T,'Windscreen');gl.renderOrder=2;
  const rw=[[-.56,1.16],[.56,1.16],[.56,1.60],[-.56,1.60]];
  add(panel([[-.7,.42],[.7,.42],[.7,1.655],[-.7,1.655]],S.back,{dir:[-1,0,0],uv:'front',holes:[rw],t:.03}),M.paint,T,'Cab_back');const rg=add(panel(rw,S.back,{dir:[-1,0,0],off:-.01,t:0}),M.glass,T,'Rear_window');rg.renderOrder=2;
  add(rbox(.03,.03,.32,.01,-.99,1.635,0),M.red,T,'High_brake_light');
  add(merge([rod([.16,1.70,-.55],[-.16,2.22,-.55],.003,.002),rbox(.05,.02,.03,.006,.16,1.715,-.55)]),M.black,T,'Aerial');
  // ---- bed
  add(merge([box(1.56,.03,1.46,-1.84,.618,0),box(.025,.47,1.46,-1.064,.86,0),...Array.from({length:9},(_,i)=>box(1.5,.012,.05,-1.84,.638,-.44+i*.11))]),M.liner,T,'Bed_floor');
  add(paintUV(box(.02,.66,1.66,-1.05,.76,0)),M.paint,T,'Bed_front');
  const tg=hinge('tail','Tailgate',[-2.655,.60,0],'z',90);tg(paintUV(rbox(.065,.485,1.452,.014,-2.655,.848,0)),M.paint,'Tailgate_skin');
  tg(paintUV(rbox(.012,.26,1.1,.005,-2.69,.80,0)),M.paint,'Tailgate_press');tg(merge([rbox(.02,.075,.24,.008,-2.693,.985,0),box(.01,.40,1.36,-2.619,.845,0),box(.075,.012,1.45,-2.655,1.094,0)]),M.black,'Tailgate_handle');
  add(tube([[-2.12,.43,-.76],[-2.58,.43,-.76],[-2.74,.43,-.69],[-2.755,.43,-.5],[-2.755,.43,.5],[-2.74,.43,.69],[-2.58,.43,.76],[-2.12,.43,.76]],.036,16),M.chrome,T,'Rear_bar');add(merge([rbox(.05,.10,1.0,.01,-2.69,.50,0),rod([-2.6,.40,0],[-2.80,.40,0],.025),ball(-2.80,.43,0,.028)]),M.black,T,'Rear_beam');add(rbox(.012,.11,.52,.004,-2.722,.515,0),M.chrome,T,'Plate_rear');add(at(rbox(.012,.11,.52,.004),2.392,.69,0),M.chrome,T,'Plate_front');
  // ---- chassis
  const ch=[];for(const s of[-1,1]){ch.push(box(4.9,.12,.07,-.15,.47,s*.42));ch.push(tube([[-1.0,.40,s*.5],[-1.5,.33,s*.5],[-2.1,.44,s*.5]],.028,6))}
  ch.push(rod([-1.5,.335,-.66],[-1.5,.335,.66],.045),ball(-1.5,.32,0,.13),rod([1.5,.335,-.62],[1.5,.335,.62],.035),ball(1.5,.32,.14,.1),rod([-1.4,.40,0],[.3,.45,0],.035),box(.75,.2,.4,-.35,.38,-.42+.9),box(.8,.22,.4,.5,.42,0),tube([[.6,.38,-.25],[-.8,.36,-.28],[-1.5,.55,-.3],[-2.7,.38,-.5]],.028,8),box(.55,.02,1.1,1.95,.36,0,0,0,.12),box(1.86,.03,1.5,-.05,.47,0));
  add(merge(ch),M.under,T,'Chassis');
  // ---- interior
  add(merge([box(1.86,.03,1.5,-.05,.50,0),box(.9,.10,.24,.35,.56,0),box(.32,.24,.24,.72,.66,0)]),M.trim,T,'Cabin_floor');
  add(merge([rbox(.34,.30,1.46,.06,.72,.96,0),rbox(.16,.11,.42,.03,.60,1.10,-.37)]),M.black,T,'Dashboard');
  add(merge([rbox(.02,.16,.26,.01,.555,.98,0),rbox(.34,.18,.2,.03,.05,.66,0),rod([.38,.62,.02],[.33,.84,.02],.012),ball(.33,.86,.02,.026),rod([.28,.62,.09],[.24,.76,.09],.01)]),M.trim,T,'Console');
  const st=new THREE.Group();st.name='Steering_wheel';st.position.set(.45,1.03,-.37);st.rotation.z=-.42+Math.PI*0;T.add(st);const wh=new THREE.TorusGeometry(.185,.016,10,36);wh.rotateY(Math.PI/2);add(merge([wh,box(.02,.03,.35),box(.02,.17,.03,0,-.09,0),rbox(.05,.11,.13,.02),rod([.0,0,0],[.22,0,0],.025)]),M.black,st);
  const seat=(x,z,w)=>merge([rbox(.50,.15,w,.05,x,.74,z,0,0,.10),rbox(.14,.62,w-.02,.05,x-.29,1.06,z,0,0,.20),rbox(.09,.17,Math.min(.27,w*.55),.035,x-.385,1.455,z,0,0,.15)]);
  add(merge([seat(.12,-.37,.50),seat(.12,.37,.50)]),M.seat,T,'Front_seats');
  add(merge([rbox(.44,.14,1.28,.05,-.56,.74,0,0,0,.06),rbox(.12,.56,1.28,.05,-.82,1.03,0,0,0,.12),...[-.42,0,.42].map(z=>rbox(.08,.13,.24,.03,-.875,1.37,z,0,0,.1))]),M.seat,T,'Rear_bench');
  // ---- wheels
  const prof=[[.205,-.10],[.225,-.115],[.30,-.122],[.345,-.118],[.366,-.10],[.370,0],[.366,.10],[.345,.118],[.30,.122],[.225,.115],[.205,.10]].map(p=>new THREE.Vector2(...p));
  const tyre=[new THREE.LatheGeometry(prof,48)];for(let i=0;i<40;i++){const a=i/40*2*Math.PI;for(const[z,r]of[[-.082,0],[-.027,.5],[.027,0],[.082,.5]]){const b=box(.036,.012,.045,0,.3695,0);b.rotateZ(a+r*Math.PI/20);b.rotateX(Math.PI/2);const c=b;c.translate(0,z,0);tyre.push(c)}}
  const tyreG=merge(tyre);tyreG.rotateX(Math.PI/2);
  const rim=[at(new THREE.LatheGeometry([[.205,-.10],[.212,-.09],[.196,-.05],[.19,.05],[.212,.095],[.2,.10]].map(p=>new THREE.Vector2(...p)),40),0,0,0,Math.PI/2),at(new THREE.CylinderGeometry(.055,.06,.05,20),0,0,.075,Math.PI/2)];
  for(let i=0;i<6;i++){const a=i/6*2*Math.PI;for(const s of[-1,1]){const b=box(.15,.026,.03,.12,s*.022,.072);b.rotateZ(a);rim.push(b)}}
  const rimG=merge(rim),disc=merge([at(new THREE.CylinderGeometry(.15,.15,.02,28),0,0,.0,Math.PI/2),at(new THREE.CylinderGeometry(.195,.195,.10,32),0,0,-.045,Math.PI/2)]);
  const wheels=[],r0=w=>w.scale.set(1.121,1.121,1.1);for(const x of[1.5,-1.5])for(const sg of[-1,1]){const w=new THREE.Group();w.name='Wheel_'+(x>0?'front_':'rear_')+(sg<0?'left':'right');w.position.set(x,D.tyre-D.lift,sg*.752);r0(w);const r=new THREE.Group();if(sg<0)r.rotation.y=Math.PI;w.add(r);add(tyreG,M.rubber,r);add(rimG,M.alloy,r);add(disc,M.under,r);T.add(w);wheels.push(w)}

  // ---- bolt-on kit
  const K=(k)=>{const g=new THREE.Group();g.name='Kit_'+k;g.visible=false;T.add(g);return kit[k]=g};
  let k=K('rollbar');const HX=-1.12,HY=1.735;
  add(merge([tube([[HX,1.09,-.745],[HX,1.35,-.715],[HX,1.62,-.665],[HX,HY-.045,-.585],[HX,HY,-.44],[HX,HY,0],[HX,HY,.44],[HX,HY-.045,.585],[HX,1.62,.665],[HX,1.35,.715],[HX,1.09,.745]],.038,18),...[-1,1].map(s=>tube([[HX,1.575,s*.675],[-1.36,1.545,s*.69],[-1.66,1.475,s*.715],[-1.84,1.37,s*.735],[-1.925,1.23,s*.75],[-1.935,1.09,s*.755]],.036,16))]),M.chrome,k,'Roll_bar');
  add(merge([-1,1].flatMap(s=>[rbox(.16,.015,.12,.005,HX,1.11,s*.75),rbox(.16,.015,.12,.005,-1.93,1.11,s*.755)])),M.black,k,'Roll_bar_feet');
  k=K('guard');{const gm=document.createElement('canvas');gm.width=gm.height=64;const c=gm.getContext('2d');c.strokeStyle='#fff';c.lineWidth=11;for(const o of[-64,0,64]){c.beginPath();c.moveTo(o,0);c.lineTo(o+64,64);c.moveTo(o+64,0);c.lineTo(o,64);c.stroke()}const tx=new THREE.CanvasTexture(gm);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=8;M.mesh=new THREE.MeshStandardMaterial({color:0x0f55b0,map:tx,alphaTest:.35,transparent:false,side:THREE.DoubleSide,roughness:.6,name:'mesh'});
    const X=y=>-1.055+.105*(y-1.13),o=[[-.62,1.13],[.62,1.13],[.60,1.50],[.53,1.63],[-.53,1.63],[-.60,1.50]],g=panel(o,(z,y)=>V(X(y),y,z),{dir:[-1,0,0],t:0,max:.6}),p=g.attributes.position,u=[];for(let i=0;i<p.count;i++)u.push(p.getZ(i)/.045,p.getY(i)/.026);g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const m=add(g,M.mesh,k,'Window_mesh');m.userData.skip=1;m.castShadow=false;
    add(merge([tube([...o,o[0]].map(([z,y])=>[X(y),y,z]),.011),...[-.36,-.12,.12,.36].map(z=>rbox(.008,.50,.028,.003,X(1.38)-.006,1.38,z,0,0,-.105))]),M.paint,k,'Window_guard')}
  // round driving lights ahead of the grille
  k=K('spots');const dl=[],df=[];for(const z of[-.27,0,.27]){dl.push(at(new THREE.CylinderGeometry(.082,.055,.075,28),2.445,.735,z,0,0,-Math.PI/2),rod([2.43,.60,z],[2.44,.66,z],.012));df.push(at(new THREE.CylinderGeometry(.074,.074,.012,28),2.486,.735,z,0,0,-Math.PI/2))}
  dl.push(rod([2.42,.60,-.42],[2.42,.60,.42],.016));add(merge(dl),M.black,k,'Driving_light_bodies');add(merge(df),M.bar,k,'Driving_lights');
  // small marker lights: yellow to the sides, red to the rear
  k=K('markers');const mk={a:[],r:[]},rb=[],glow=new THREE.Group();glow.name='Glow';const gcv=document.createElement('canvas');gcv.width=gcv.height=64;{const c=gcv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}const gt=new THREE.CanvasTexture(gcv),gl2={a:0xff7a08,r:0xff2a18};
  const gmat={};for(const c in gl2)gmat[c]=new THREE.SpriteMaterial({map:gt,color:gl2[c],blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
  const lamp=(c,x,y,z,dx,dz,on)=>{const r=dz?[Math.sign(dz)*Math.PI/2,0,0]:[0,0,Math.PI/2],b=at(new THREE.CylinderGeometry(.017,.019,.012,16),x,y,z,...r),l=at(new THREE.SphereGeometry(.0125,12,8),x+dx*.007,y,z+dz*.007);on?(on.a.push(b),on.l[c].push(l)):(rb.push(b),mk[c].push(l));const s=new THREE.Sprite(gmat[c]);s.scale.setScalar(.15);s.position.set(x+dx*.03,y,z+dz*.03);s.userData.bar=!!on;glow.add(s)};
  const on={a:[],l:{a:[],r:[]}};for(const g of[-1,1]){for(const z of[.12,.21,.33,.42])lamp('r',HX-.040,HY,g*z,-1,0,on);lamp('a',-1.18,1.572,g*.721,0,g,on);lamp('a',-1.5,1.513,g*.741,0,g,on);lamp('a',-1.934,1.17,g*.794,0,g,on);lamp('r',-1.976,1.20,g*.753,-1,0,on);
    for(const x of[.78,0,-.78])lamp('a',x,.355,g*.923,0,g);lamp('a',-2.36,.43,g*.798,0,g);for(const z of[.62,.40])lamp('r',-2.793,.43,g*z,-1,0)}lamp('r',-2.793,.43,.18,-1,0);lamp('r',-2.793,.43,-.18,-1,0);
  M.markA=std(0xe07a08,.3,0,{emissive:0xff6200,emissiveIntensity:0});M.markR=std(0x9a0f0c,.3,0,{emissive:0xff1a0c,emissiveIntensity:0});M.markA.name='marker_yellow';M.markR.name='marker_red';
  add(merge(rb),M.rubber,k,'Marker_seats');add(merge(mk.a),M.markA,k,'Yellow_markers');add(merge(mk.r),M.markR,k,'Red_markers');const kb=new THREE.Group();k.add(kb);add(merge(on.a),M.rubber,kb,'Bar_marker_seats');add(merge(on.l.a),M.markA,kb,'Bar_yellow_markers');add(merge(on.l.r),M.markR,kb,'Bar_red_markers');T.add(glow);
  const mp=[];for(const[c,x,y,z]of[[0xff8010,0,.10,-1.6],[0xff8010,0,.10,1.6],[0xff2412,-3.1,.5,0]]){const l=new THREE.PointLight(c,0,4.5,1.6);l.position.set(x,y,z);T.add(l);mp.push(l)}
  const markers={glow,bar:kb,lights:mp};
  // ---- mount for the airsoft replica: clamps and plate / swivel and fork / replica
  const mount={},steel=std(0x6f6c68,.42,.85),zinc=std(0xc3c7c8,.3,.9),tan=std(0x9a7d55,.7),box_g=std(0x4b5138,.85);steel.name='steel';zinc.name='zinc';tan.name='tan';box_g.name='ammo_box';
  k=K('mount');mount.base=new THREE.Group();k.add(mount.base);const bolt=(x,y,z,r=.011)=>at(new THREE.CylinderGeometry(r,r,.012,6),x,y,z);
  const cl=[],cb=[];for(const z of[-.27,.27]){cl.push(at(new THREE.CylinderGeometry(.049,.049,.075,24),HX,HY,z,Math.PI/2),rbox(.03,.026,.075,.004,HX-.0,HY+.054,z),rbox(.03,.03,.075,.004,HX,HY-.056,z));for(const a of[-.022,.022])cb.push(bolt(HX,HY+.072,z+a),bolt(HX,HY-.074,z+a))}
  add(merge(cl),M.black,mount.base,'Clamps');const PY=HY+.043;
  add(merge([box(.115,.010,.40,HX,PY,0),at(new THREE.CylinderGeometry(.031,.031,.11,28,1,true),HX,PY+.06,0),at(new THREE.CylinderGeometry(.026,.026,.11,28,1,true),HX,PY+.06,0),at(new THREE.TorusGeometry(.033,.006,8,28),HX,PY+.007,0,Math.PI/2),at(new THREE.RingGeometry(.026,.031,28),HX,PY+.115,0,-Math.PI/2)]),Object.assign(steel,{side:THREE.DoubleSide}),mount.base,'Base_plate_and_pipe');
  for(const x of[-.04,.04])for(const z of[-.17,-.08,.08,.17])cb.push(bolt(HX+x,PY+.011,z,.010));add(merge(cb),zinc,mount.base,'Bolts');
  const PV=[HX,PY+.225,0];mount.yaw=new THREE.Group();mount.yaw.name='Swivel';mount.yaw.position.set(HX,PV[1],0);k.add(mount.yaw);
  const fk=[at(new THREE.CylinderGeometry(.024,.024,.14,24),0,-.125,0),rbox(.05,.012,.10,.004,0,-.058,0)];for(const s of[-1,1])fk.push(rbox(.05,.10,.010,.004,0,-.018,s*.046),at(new THREE.CylinderGeometry(.025,.025,.010,22),0,.012,s*.046,Math.PI/2));add(merge(fk),steel,mount.yaw,'U_fork');
  add(merge([rod([0,.008,-.064],[0,.008,.064],.0085),at(new THREE.CylinderGeometry(.015,.015,.012,6),0,.008,-.058,Math.PI/2),at(new THREE.CylinderGeometry(.015,.015,.012,6),0,.008,.058,Math.PI/2),bolt(0,-.047,0,.012)]),zinc,mount.yaw,'Fork_bolt');
  add(merge([rod([0,-.125,-.05],[0,-.125,.045],.005),at(new THREE.TorusGeometry(.014,.002,6,20),0,-.125,.058,0,Math.PI/2)]),zinc,mount.yaw,'Quick_pin');
  // replica: 0.93 m long, muzzle forward, pivot under the handguard
  const G=mount.gun=new THREE.Group();G.name='M249_replica';G.position.set(0,.008,0);mount.yaw.add(G);const by=.075;
  add(merge([rbox(.31,.075,.062,.008,-.20,by-.012,0),rbox(.21,.07,.066,.012,.055,by-.022,0),rbox(.29,.026,.055,.006,-.20,by+.038,0,0,0,.01),rbox(.055,.04,.05,.006,-.36,by-.012,0),rbox(.036,.11,.03,.010,-.285,by-.095,0,0,0,-.28)]),tan,G,'Receiver');
  const gb=[rod([.15,by,0],[.315,by,0],.0095),rod([.285,by,0],[.33,by,0],.0135),rod([.13,by-.03,0],[.22,by-.03,0],.008),box(.014,.05,.008,.235,by+.028,0),box(.03,.02,.024,.235,by+.003,0),box(.10,.012,.022,-.26,by-.072,0),
    tube([[-.06,by+.045,.028],[-.055,by+.10,.03],[-.02,by+.115,.03],[.05,by+.115,.03]],.007),rod([-.03,by+.115,.03],[.06,by+.115,.03],.012),box(.20,.012,.024,-.20,by+.056,0),...Array.from({length:12},(_,i)=>box(.008,.007,.024,-.29+i*.0165,by+.064,0)),...[-1,1].map(s=>box(.17,.018,.008,.055,by-.02,s*.036)),
    rod([-.38,by+.005,-.016],[-.575,by+.005,-.016],.0065),rod([-.38,by+.005,.016],[-.575,by+.005,.016],.0065),rbox(.022,.13,.036,.006,-.588,by-.03,0),rod([-.575,by-.08,0],[-.40,by-.02,0],.006),box(.05,.03,.02,-.285,by+.075,0)];
  add(merge(gb),M.black,G,'Barrel_and_stock');add(rbox(.12,.135,.085,.010,-.125,by-.125,0),box_g,G,'Box_magazine');
  mount.set=(st,y,p)=>{mount.yaw.visible=st>1;G.visible=st>2;mount.yaw.rotation.y=-y*Math.PI/180;G.rotation.z=p*Math.PI/180};mount.pivot=PV;
  k=K('rack');const rk=[];for(const s of[-1,1]){rk.push(tube([[.12,1.80,s*.56],[-.72,1.80,s*.56]],.017));rk.push(tube([[.14,1.89,s*.56],[-.74,1.89,s*.56]],.015));for(const x of[.1,-.3,-.7]){rk.push(rod([x,1.70,s*.58],[x,1.89,s*.56],.013))}}for(let i=0;i<8;i++)rk.push(rod([.12-i*.12,1.80,-.56],[.12-i*.12,1.80,.56],.011));rk.push(rod([.14,1.89,-.56],[.14,1.89,.56],.015),rod([-.74,1.89,-.56],[-.74,1.89,.56],.015));add(merge(rk),M.black,k);
  k=K('lightbar');add(merge([rbox(.08,.085,1.06,.015,.22,1.83,0),box(.04,.12,.03,.2,1.76,-.45),box(.04,.12,.03,.2,1.76,.45)]),M.black,k);add(merge(Array.from({length:14},(_,i)=>box(.006,.055,.06,.262,1.83,-.468+i*.072))),M.bar,k,'Light_bar_leds');
  k=K('bullbar');add(merge([tube([[2.30,.42,-.52],[2.46,.50,-.52],[2.47,.90,-.46],[2.44,.985,-.36],[2.44,.99,0],[2.44,.985,.36],[2.47,.90,.46],[2.46,.50,.52],[2.30,.42,.52]],.032,10),rod([2.47,.70,-.49],[2.47,.70,.49],.026),rod([2.44,.98,-.18],[2.46,.70,-.18],.018),rod([2.44,.98,.18],[2.46,.70,.18],.018)]),M.black,k);
  k=K('spare');const sp=new THREE.Group();sp.position.set(-1.26,.99,0);sp.rotation.set(0,Math.PI/2,0);add(tyreG,M.rubber,sp);add(rimG,M.alloy,sp);k.add(sp);
  k=K('snorkel');add(merge([tube([[1.18,.98,half(1.18,.98)+.03],[.98,1.10,.87],[.86,1.20,.84],[.33,1.70,.70]],.032,10),rbox(.13,.13,.09,.025,.33,1.755,.69)]),M.black,k);
  k=K('canopy');for(const sg of[-1,1]){const m=S.side(sg),o={dir:[0,0,sg]},w=[[-1.2,1.20],[-1.2,1.58],[-2.36,1.58],[-2.48,1.20]];add(panel([[-1.055,1.105],[-1.055,1.70],[-2.4,1.70],[-2.53,1.682],[-2.68,1.105]],m,{...o,holes:[w],t:.02}),M.paint,k,'Canopy_side');add(panel(w,m,{...o,off:-.006,t:0}),M.glass,k).renderOrder=2}
  add(panel([[-1.055,-.655],[-2.4,-.655],[-2.54,-.655],[-2.56,0],[-2.54,.655],[-1.055,.655]],S.capRoof,{dir:[0,1,0],uv:'top'}),M.paint,k,'Canopy_roof');add(panel([[-.7,1.10],[.7,1.10],[.7,1.70],[-.7,1.70]],(a,y)=>V(-1.06,y,a/.7*sideY(y)),{dir:[1,0,0],holes:[[[-.5,1.18],[.5,1.18],[.5,1.6],[-.5,1.6]]]}),M.paint,k,'Canopy_front');
  const ca=hinge('hatch','Canopy hatch',[-2.54,1.68,0],'z',-78,k),hw=[[-.55,1.2],[.55,1.2],[.55,1.6],[-.55,1.6]];ca(panel([[-.685,1.108],[.685,1.108],[.685,1.678],[-.685,1.678]],S.capRear,{dir:[-1,0,0],uv:'front',holes:[hw]}),M.paint,'Hatch_skin');ca(panel(hw,S.capRear,{dir:[-1,0,0],off:-.006,t:0}),M.glass,'Hatch_glass').renderOrder=2;ca(rbox(.03,.03,.16,.01,-2.71,1.155,0),M.black);
  // roof number
  const rn=new THREE.Mesh(panel([[-.6,-.36],[.02,-.36],[.02,.36],[-.6,.36]],S.roof,{dir:[0,1,0],off:.003,t:0}),null);{const p=rn.geometry.attributes.position,u=[];for(let i=0;i<p.count;i++)u.push((p.getZ(i)+.36)/.72,(p.getX(i)+.6)/.62);rn.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(u,2))}rn.name='Roof_number';rn.visible=false;T.add(rn);T.userData.decals.push(rn);
  // lights
  const spots=[];for(const s of[-1,1]){const l=new THREE.SpotLight(0xffedcc,0,45,.5,.55,1.2);l.position.set(2.42,.88,s*.6);l.target.position.set(14,.0,s*1.1);T.add(l,l.target);spots.push(l)}
  const barL=new THREE.SpotLight(0xf2f6ff,0,60,.75,.6,1.1);barL.position.set(.4,1.86,0);barL.target.position.set(18,0,0);T.add(barL,barL.target);
  const setPart=(k,v)=>{const p=parts[k];p.v=v;const a=v*p.max*Math.PI/180;if(p.axis=='y')p.g.rotation.y=p.sg*a;else p.g.rotation.z=a};
  return{T,M,mount,markers,parts,kit,windows,wheels,spots,barL,setPart,steering:st}}
