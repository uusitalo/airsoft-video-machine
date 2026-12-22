// Direct connections between players' browsers. A small free meeting server (PeerJS) only introduces them; game data goes straight between players.
window.P2P=(()=>{
const PRE='ranger-airsoft-v2-',ABC='abcdefghjkmnpqrstuvwxyz23456789',opt=()=>window.PEER_OPT||{};
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>ABC[b%ABC.length]).join('');
const mk=id=>new Promise((ok,no)=>{const p=id?new Peer(id,opt()):new Peer(opt());let done=0;const t=setTimeout(()=>{if(!done){done=1;p.destroy();no(new Error('timeout'))}},12000);p.on('open',()=>{if(!done){done=1;clearTimeout(t);ok(p)}});p.on('error',e=>{if(!done){done=1;clearTimeout(t);p.destroy();no(e)}})});
async function join(code,say){
  say('Contacting the meeting server…');let me;try{me=await mk()}catch{throw new Error('Could not reach the meeting server. Check your connection and try again.')}
  const id=me.id,L=new Map(),H=[],door={p:null};let mine={},closed=false,snap=null;
  const self=()=>({peer:id,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:mine});
  const fire=()=>{snap=null;for(const h of H)h({peers:room.peers()})};
  const drop=q=>{const c=L.get(q);if(c){L.delete(q);try{c.conn.close()}catch{}fire()}};
  // everyone keeps one connection to everyone
  const wire=conn=>new Promise(ok=>{const q=conn.peer;const t=setTimeout(()=>ok(false),14000);conn.on('open',()=>{clearTimeout(t);if(closed||L.size>=15){conn.close();return ok(false)}const old=L.get(q);L.set(q,{conn,presence:{},view:null,at:Date.now()});if(old&&old.conn!==conn)try{old.conn.close()}catch{}fire();ok(true)});
    conn.on('data',d=>{const e=L.get(q);if(!e||e.conn!==conn||typeof d!='string'||d.length>6000)return;try{const o=JSON.parse(d);if(o&&typeof o=='object'&&!Array.isArray(o)){e.presence=Object.freeze(o);e.view=null;e.at=Date.now();snap=null}}catch{}});
    conn.on('close',()=>{if(L.get(q)?.conn===conn)drop(q)});conn.on('error',()=>{clearTimeout(t);ok(false)})});
  me.on('connection',c=>{if(c.metadata?.g!==code)return c.close();wire(c)});me.on('disconnected',()=>{if(!closed)setTimeout(()=>{if(!closed&&!me.destroyed)try{me.reconnect()}catch{}},1500)});
  // the door: a well-known name per code, held by one player, that tells newcomers who is inside
  const openDoor=async()=>{if(door.p||closed)return!!door.p;try{const p=await mk(PRE+code);if(closed){p.destroy();return false}door.p=p;p.on('connection',c=>c.on('open',()=>{c.send(JSON.stringify([id,...L.keys()]));setTimeout(()=>c.close(),3000)}));p.on('disconnected',()=>{if(!closed)try{p.reconnect()}catch{}});p.on('close',()=>{door.p=null});return true}catch{return false}};
  const ask=()=>new Promise(ok=>{const c=me.connect(PRE+code,{reliable:true,serialization:'raw'}),end=v=>{clearTimeout(t);me.off('error',er);ok(v)},er=()=>end(null),t=setTimeout(()=>end(null),9000);me.on('error',er);c.on('data',d=>{try{const a=JSON.parse(d);end(Array.isArray(a)?a.filter(x=>typeof x=='string'&&x.length<80&&x!==id).slice(0,15):null)}catch{end(null)}c.close()})});
  say('Looking for the game…');let found=null;for(let i=0;i<3&&!found;i++){if(await openDoor())break;found=await ask()}
  if(!door.p&&!found){me.destroy();throw new Error('That game did not answer. Try again in a moment, or use another code.')}
  if(found?.length){say('Joining '+found.length+(found.length==1?' player…':' players…'));const r=await Promise.all(found.map(q=>wire(me.connect(q,{reliable:false,serialization:'raw',metadata:{g:code}}))));if(!r.some(Boolean)){me.destroy();throw new Error('Your network blocks direct connections to the other players. Try another network, such as a phone hotspot.')}}
  // wait for the first state from each player, so that teams come out even
  for(let i=0;i<25&&[...L.values()].some(e=>!e.presence.r);i++)await new Promise(r=>setTimeout(r,100));
  const room={id,code,connected:()=>!closed,onPeers:h=>{H.push(h);setTimeout(()=>h({peers:room.peers()}),0);return()=>{}},
    peers:()=>snap||(snap=[self(),...[...L].map(([q,e])=>e.view||(e.view={peer:q,isMe:false,sameTab:false,kind:'viewer',guest:true,presence:e.presence}))]),
    presence:async patch=>{const o={...mine,...patch};for(const k in o)if(o[k]===null)delete o[k];mine=o;snap=null;const s=JSON.stringify(o);for(const[,e]of L){const c=e.conn;if(c.open&&(c.dataChannel?.bufferedAmount??0)<60000)try{c.send(s)}catch{}}},
    close:()=>{if(closed)return;clearInterval(tick);clearInterval(beat);setTimeout(()=>{closed=true;for(const q of[...L.keys()])drop(q);door.p?.destroy();me.destroy()},250)}};
  // drop silent players, and let someone reopen the door when its holder has left
  const tick=setInterval(()=>{const n=Date.now();for(const[q,e]of L)if(n-e.at>7000)drop(q);if(!door.p&&[id,...L.keys()].sort()[0]===id)openDoor()},4000);
  // a tab in the background stops drawing, so keep saying hello
  const beat=setInterval(()=>{if(document.hidden)room.presence({})},1000);
  addEventListener('pagehide',()=>{for(const[,e]of L)try{e.conn.close()}catch{}door.p?.destroy();me.destroy()});
  return room}
return{join,newCode}})();
