// People and cover for the field. Facing +X, metres, feet at y=0.
const TEAMS={a:{name:'Team A',c:'#f07c12'},b:{name:'Team B',c:'#2f7de0'},m:{name:'Marshal',c:'#f2d21b'}};
const POSES={stand:'Standing',kneel:'Kneeling',prone:'Lying down',sit:'Sitting'};
const mat=(c,r=.9,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const FM={cloth:mat(0x59604a),vest:mat(0x34382c),skin:mat(0xc99f7f),dark:mat(0x1b1c1c,.6),wood:mat(0x9b7a4d),sand:mat(0xb7a27a),metal:mat(0x56605f,.5,.5),leaf:mat(0x2c4a2f),leaf2:mat(0x3a5b36),bark:mat(0x5a4636),rock:mat(0x7d7f7c),canvas:mat(0x6a6f4e),conc:mat(0xa5a6a1),red:mat(0xb3261c,.6),orange:mat(0xf26a1b,.6),tyre:mat(0x181818)};
FM.canvas.side=FM.leaf.side=THREE.DoubleSide;
const TM={};for(const k in TEAMS)TM[k]=mat(TEAMS[k].c,.7);
const J={stand:{hip:[-.03,.93,0],ch:[.0,1.36,0],hd:[.05,1.62,0],kn:[[.10,.5,-.13],[-.06,.5,.13]],ft:[[.06,.06,-.15],[-.22,.06,.16]],el:[[.22,1.24,-.24],[.10,1.2,.27]],ha:[[.46,1.38,-.05],[.22,1.36,.08]],gun:[.30,1.44,.05,0]},
 kneel:{hip:[-.10,.52,0],ch:[-.0,.94,0],hd:[.07,1.19,0],kn:[[.30,.52,-.14],[-.02,.08,.14]],ft:[[.32,.06,-.15],[-.44,.08,.15]],el:[[.30,.78,-.20],[.10,.76,.26]],ha:[[.48,.96,-.05],[.22,.93,.08]],gun:[.32,1.02,.05,0]},
 prone:{hip:[-.62,.16,0],ch:[-.16,.26,0],hd:[.10,.42,0],kn:[[-1.05,.10,-.17],[-1.04,.10,.18]],ft:[[-1.48,.08,-.24],[-1.46,.08,.27]],el:[[.12,.09,-.22],[.06,.09,.27]],ha:[[.40,.26,-.05],[.20,.25,.08]],gun:[.34,.33,.05,0]},
 sit:{hip:[-.02,.10,0],ch:[-.12,.52,0],hd:[-.10,.79,0],kn:[[.42,.14,-.13],[.42,.14,.13]],ft:[[.50,-.26,-.13],[.50,-.26,.13]],el:[[.06,.34,-.25],[.06,.34,.25]],ha:[[.30,.36,-.10],[.26,.32,.10]],gun:[.20,.33,.0,.9]}};
J.mount={...J.stand,hip:[-.10,.93,0],ch:[-.02,1.36,0],hd:[.06,1.62,0],kn:[[.12,.5,-.14],[-.12,.5,.15]],ft:[[.12,.06,-.17],[-.30,.06,.18]],el:[[.13,1.20,-.27],[.18,1.18,.26]],ha:[[.18,1.42,-.05],[.42,1.335,.03]],gun:null};
const figCache={};let realLook=1;
function figure(pose,team,kind,look){if(realLook)return REAL.figure(pose,team,kind,look);const j=J[pose],G=new THREE.Group();let c=figCache[pose];if(!c){const s=[[j.ch[0],j.ch[1]+.08,-.19],[j.ch[0],j.ch[1]+.08,.19]],h=[[j.hip[0],j.hip[1],-.1],[j.hip[0],j.hip[1],.1]],cl=[],ve=[],sk=[],dk=[],tm=[];
    for(const i of[0,1]){cl.push(rod(h[i],j.kn[i],.085,.062),ball(...j.kn[i],.064),rod(j.kn[i],j.ft[i],.06,.045),rod(s[i],j.el[i],.055,.045),ball(...j.el[i],.047),ball(...s[i],.068),rod(j.el[i],j.ha[i],.043,.034));dk.push(ball(...j.ha[i],.042),rbox(.26,.09,.1,.03,j.ft[i][0]+.05,Math.max(j.ft[i][1]-.01,pose=='sit'?-9:.045),j.ft[i][2]));const a=s[i].map((v,k)=>lerp(v,j.el[i][k],.35)),b=s[i].map((v,k)=>lerp(v,j.el[i][k],.68));tm.push(rod(a,b,.064,.06))}
    cl.push(rod(j.hip,[j.ch[0],j.ch[1]+.1,0],.125,.13),ball(...j.hip,.135),ball(j.ch[0],j.ch[1]+.08,0,.135));const dv=V(...j.ch).sub(V(...j.hip)),an=Math.atan2(dv.y,dv.x)-Math.PI/2;
    ve.push(rbox(.28,.34,.36,.06,j.ch[0]-.01*0,j.ch[1]-.03,0,0,0,an));for(const z of[-.1,0,.1])ve.push(rbox(.06,.14,.085,.015,j.ch[0]+Math.cos(an)*.15,j.ch[1]-.09+Math.sin(an)*.15,z,0,0,an));
    sk.push(ball(j.hd[0],j.hd[1]-.03,0,.095),rod([j.ch[0],j.ch[1]+.12,0],[j.hd[0],j.hd[1]-.05,0],.05));dk.push(rbox(.06,.07,.16,.02,j.hd[0]+.075,j.hd[1]+.0,0),rbox(.07,.07,.12,.02,j.hd[0]+.07,j.hd[1]-.075,0));
    const he=new THREE.SphereGeometry(.127,18,10,0,6.283,0,1.75);he.translate(j.hd[0]-.012,j.hd[1]+.015,0);ve.push(he);const bd=new THREE.CylinderGeometry(.129,.129,.026,20,1,true);bd.translate(j.hd[0]-.012,j.hd[1]+.02,0);tm.push(bd);
    if(j.gun){const g=merge([box(.30,.07,.045,0,0,0),box(.22,.05,.04,-.25,-.015,0),box(.26,.045,.045,.26,.005,0),rod([.36,.005,0],[.50,.005,0],.012),box(.05,.17,.03,.03,-.11,0,0,0,.15),box(.04,.11,.03,-.10,-.08,0,0,0,-.3),box(.09,.045,.035,-.01,.06,0)]);g.rotateZ(-j.gun[3]);g.translate(...j.gun.slice(0,3));dk.push(g)}
    c=figCache[pose]=[[merge(cl),'cloth'],[merge(ve),'vest'],[merge(sk),'skin'],[merge(dk),'dark'],[merge(tm),0]]}
  for(const[g,m]of c){const o=new THREE.Mesh(g,m?FM[m]:TM[team]);o.castShadow=o.receiveShadow=true;G.add(o)}G.userData.eye=[j.hd[0]+.05,j.hd[1],0];G.userData.chest=[j.ch[0],j.ch[1],0];return G}
const bagRow=(n,y,s)=>Array.from({length:n},(_,i)=>rbox(.27,.15,.46,.06,(i%2)*.02,y,(i-(n-1)/2)*.45+s,0,(i%3-1)*.06));
const spruce=(h,r,seed)=>{const q=rng(seed),a=[],n=13;for(let i=0;i<n;i++){const t=i/n,g=new THREE.ConeGeometry(r*(1-t*.9),h*(.2-t*.06),17,1,true);const p=g.attributes.position;for(let k=0;k<p.count;k++)if(p.getY(k)<0){const f=k%2?.72+q()*.2:1+q()*.22;p.setX(k,p.getX(k)*f);p.setZ(k,p.getZ(k)*f);p.setY(k,p.getY(k)-(k%2?-.05:.12)*(1-t))}g.computeVertexNormals();g.rotateY(i);g.translate(0,h*(.18+t*.76),0);a.push(g)}return a};
const PROPS={
  person:{name:'Player'},
  sandbags:{name:'Sandbag wall',make:()=>[[merge([...bagRow(5,.075,0),...bagRow(5,.22,.1),...bagRow(5,.365,0),...bagRow(4,.51,0),...bagRow(4,.655,.06)]),'sand']]},
  pallets:{name:'Pallet barricade',make:()=>{const a=[];for(const s of[-.62,.62]){for(let i=0;i<7;i++)a.push(box(.02,.10,1.2,.06,.10+i*.175,s));for(const z of[-.55,0,.55])a.push(box(.1,1.2,.08,0,.6,s+z));}a.push(rod([-.02,1.0,-.6],[-.6,.03,-.6],.035),rod([-.02,1.0,.6],[-.6,.03,.6],.035));return[[merge(a),'wood']]}},
  crate:{name:'Crate',make:()=>[[merge([box(.94,.94,.94,0,.5,0),...[-1,1].flatMap(s=>[box(1,.1,.1,0,.05,s*.45),box(1,.1,.1,0,.95,s*.45),box(.1,1,.1,s*.45,.5,.45),box(.1,1,.1,s*.45,.5,-.45),box(.1,.1,1,s*.45,.05,0),box(.1,.1,1,s*.45,.95,0)])]),'wood']]},
  barrel:{name:'Barrel',make:()=>[[merge([rod([0,0,0],[0,.88,0],.29,.29,28),...[.02,.3,.58,.87].map(y=>rod([0,y-.012,0],[0,y+.012,0],.303,.303,28))]),'metal']]},
  tyres:{name:'Tyre stack',make:()=>[[merge(Array.from({length:4},(_,i)=>at(new THREE.TorusGeometry(.27,.105,10,26),(i%2)*.03,.11+i*.205,(i%3-1)*.03,Math.PI/2))),'tyre']]},
  wall:{name:'Wall with doorway',make:()=>[[merge([box(.15,2.4,1.5,0,1.2,-1.25),box(.15,2.4,1.5,0,1.2,1.25),box(.15,.35,1,0,2.225,0)]),'conc']]},
  tent:{name:'Tent',make:()=>{const g=new THREE.BufferGeometry(),p=[[-1.5,0,-1.4],[-1.5,2,0],[-1.5,0,1.4],[1.5,0,-1.4],[1.5,2,0],[1.5,0,1.4]],v=[];for(const f of[[0,1,4],[0,4,3],[1,2,5],[1,5,4],[0,2,1]])for(const i of f)v.push(...p[i]);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return[[g,'canvas'],[merge([rod([1.48,0,0],[1.48,2.05,0],.03),rod([-1.48,0,0],[-1.48,2.05,0],.03)]),'metal']]}},
  tree:{name:'Spruce',make:()=>[[merge(spruce(6.5,1.35,3)),'leaf'],[rod([0,0,0],[0,2,0],.13,.1),'bark']]},
  bush:{name:'Bush',make:()=>{const q=rng(4),a=[];for(let i=0;i<9;i++){const g=new THREE.IcosahedronGeometry(.3+q()*.2,1);g.translate((q()-.5)*.8,.3+q()*.45,(q()-.5)*1.1);a.push(g)}return[[merge(a),'leaf2']]}},
  rock:{name:'Boulder',make:()=>{const q=rng(9),g=new THREE.IcosahedronGeometry(.75,2),p=g.attributes.position,m={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join(),f=m[k]||(m[k]=.78+q()*.3);p.setXYZ(i,p.getX(i)*f*1.15,p.getY(i)*f*.85+.4,p.getZ(i)*f)}g.computeVertexNormals();return[[g,'rock']]}},
  flag:{name:'Flag point',team:1,make:()=>[[rod([0,0,0],[0,3,0],.025),'metal'],[(()=>{const g=new THREE.PlaneGeometry(1,.62,12,1);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*7)*.07*(p.getX(i)+.5));g.translate(.52,2.66,0);g.computeVertexNormals();return g})(),'team']]},
  bomb:{name:'Objective box',make:()=>[[rbox(.44,.26,.32,.03,0,.13,0),'dark'],[merge([rbox(.18,.02,.09,.005,.05,.265,-.06),...Array.from({length:12},(_,i)=>box(.025,.02,.025,-.14+(i%3)*.035,.265,-.05+(i/3|0)*.035))]),'red']]},
  cone:{name:'Marker cone',make:()=>[[merge([rod([0,.03,0],[0,.5,0],.13,.025,18),box(.34,.03,.34,0,.015,0)]),'orange']]}
};
const propCache={};
function makeItem(it){let G;if(it.type=='person')G=figure(it.pose||'stand',it.team||'a');else if(realLook&&REAL.near[it.type]){G=new THREE.Group();for(const[g,m]of REAL.near[it.type]){const o=new THREE.Mesh(g,m);if(m.userData.d)o.customDepthMaterial=m.userData.d;o.castShadow=o.receiveShadow=true;G.add(o)}}else{G=new THREE.Group();const c=propCache[it.type]||(propCache[it.type]=PROPS[it.type].make());for(const[g,m]of c){const o=new THREE.Mesh(g,m=='team'?Object.assign(TM[it.team||'a'].clone(),{side:THREE.DoubleSide}):FM[m]);o.castShadow=o.receiveShadow=true;G.add(o)}}return G}
