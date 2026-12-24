// Lighter copies of heavy shapes: one for the picture, a very light one for shadows. Only the lists of triangles are stored (ultra/lod.json); points, colours and dents are shared with the full shape.
const LOD=(()=>{const L={n:0,on:0},seen=new WeakMap(),SW=[],TR=[];let D=null,busy=0,X=null;
const key=g=>{const p=g.attributes.position,n=g.index?g.index.count:p.count;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,r=v=>Math.round(v*50);return[p.count,n,r(b.min.x),r(b.min.y),r(b.max.x),r(b.max.y),r(b.max.z)].join()};L.key=key;
// numbers are stored as the difference to the one before, in as few bytes as possible
const list=(o,n,big)=>{const a=big?new Uint32Array(n):new Uint16Array(n);let v=0;for(let i=0;i<n;i++){let x=0,s=0,b;do{b=D.b[o++];x+=(b&127)*2**s;s+=7}while(b&128);v+=x&1?-(x+1)/2:x/2;a[i]=v}return new THREE.BufferAttribute(a,1)};
const lite=(g,o,n)=>{const q=new THREE.BufferGeometry();q.attributes=g.attributes;q.setIndex(list(o,n,g.attributes.position.count>65535));if(!g.boundingSphere)g.computeBoundingSphere();q.boundingSphere=g.boundingSphere;q.boundingBox=g.boundingBox;return q};
const get=g=>{let e=seen.get(g);if(e!==undefined)return e;const p=g.attributes.position;e=null;if(p&&!g.isInstancedBufferGeometry&&(g.index?g.index.count:p.count)>=300){const k=D.k[key(g)];if(k){e=[g,k[1]?lite(g,k[0],k[1]):g];e[2]=k[3]?lite(g,k[2],k[3]):e[1];for(const q of e)seen.set(q,e);L.n++}}seen.set(g,e);return e};
const take=(root,tr)=>root?.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.isSkinnedMesh||o.userData.person)return;const e=get(o.geometry);if(!e||o.userData.lodE===e)return;o.userData.lodE=e;if(tr)TR.push(o);else o.geometry=e[1];SW.push(o)});
L.apply=()=>{if(!D||!X)return;take(X.truck,1);take(REAL.inner);take(ULTRA.grp?.());L.truck(L.lv||0)};
// the truck: the full shape in the garage, and near you when it has dents
L.truck=v=>{L.lv=v;for(const o of TR){const e=o.userData.lodE;if(e.includes(o.geometry))o.geometry=e[v]}};
L.step=(on,dist,hurt)=>{const v=on&&!(hurt&&dist<14)?1:0;if(v!==L.lv)L.truck(v)};
// shadows are drawn from the lightest shapes; soldiers cast the shadow of their simple body
const shadows=R=>{const m=R.shadowMap,f=m.render,S=[];m.render=(a,b,c)=>{if(!m.enabled||!m.autoUpdate&&!m.needsUpdate||!a.length)return f.call(m,a,b,c);S.length=0;const put=(o,g)=>{if(g&&g!==o.geometry){S.push(o,o.geometry);o.geometry=g}};for(const o of SW)put(o,o.userData.lodE.includes(o.geometry)?o.userData.lodE[2]:0);for(const q of SOLDIER.LIVE)if(q.L[0].visible)put(q.L[0],q.L[1].geometry);try{f.call(m,a,b,c)}finally{for(let i=0;i<S.length;i+=2)S[i].geometry=S[i+1]}}};
// the ground in squares: what is behind you is not worked on
const tiles=G=>{const g=G.geometry,p=g.attributes.position.array,I=g.index.array,Z=64,T=new Map();for(let i=0;i<I.length;i+=3){const a=I[i]*3,k=Math.floor(p[a]/Z)*1000+Math.floor(p[a+2]/Z);let t=T.get(k);if(!t)T.set(k,t=[]);t.push(I[i],I[i+1],I[i+2])}
 if(T.size<9)return;for(const t of T.values()){const q=new THREE.BufferGeometry();q.attributes=g.attributes;q.setIndex(new THREE.BufferAttribute(Uint32Array.from(t),1));const b=new THREE.Box3(),v=new THREE.Vector3();for(const i of t)b.expandByPoint(v.fromArray(p,i*3));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new THREE.Sphere());const o=new THREE.Mesh(q,G.material);o.receiveShadow=G.receiveShadow;o.renderOrder=3;o.matrixAutoUpdate=false;G.add(o)}G.layers.set(5)};
L.init=(R,truck)=>{if(window.__own)return;/* the native app has its own */X={truck};shadows(R);tiles(REAL.ground)};
L.load=async()=>{if(D||busy)return;busy=1;try{const j=await(await fetch('ultra/lod.json')).json();D={k:j.k,b:Uint8Array.from(atob(j.b),c=>c.charCodeAt(0))};L.apply();L.on=1}catch(e){console.warn('lod',e)}};
return L})();
