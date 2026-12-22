// Direct connections between players' browsers. A small free meeting server (PeerJS) only introduces them; game data goes straight between players.
window.P2P=(()=>{
const PRE='ranger-airsoft-v5-',ABC='abcdefghjkmnpqrstuvwxyz23456789',opt=()=>window.PEER_OPT||{};
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>ABC[b%ABC.length]).join('');
const mk=id=>new Promise((ok,no)=>{const p=id?new Peer(id,opt()):new Peer(opt());let done=0;const t=setTimeout(()=>{if(!done){done=1;p.destroy();no(new Error('timeout'))}},12000);p.on('open',()=>{if(!done){done=1;clearTimeout(t);ok(p)}});p.on('error',e=>{if(!done){done=1;clearTimeout(t);p.destroy();no(e)}})});
async function join(code,say){
  say('Contacting the meeting server…');let me;try{me=await mk()}catch{throw new Error('Could not reach the meeting server. Check your connection and try again.')}
  const id=me.id,L=new Map(),H=[],MS=new Map(),MQ=new Map(),MH=[],door={p:null};let mine={},closed=false,snap=null;
  const self=()=>({peer:id,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:mine});
  const fire=()=>{snap=null;for(const h of H)h({peers:room.peers()})};
  const drop=q=>{const c=L.get(q);if(c){L.delete(q);try{c.conn.close()}catch{}try{MS.get(q)?.close()}catch{}MS.delete(q);MQ.delete(q);voice.lose(q);fire()}};
  // a second, reliable line to each player: chat, plans and commands must all arrive, in order
  const line=conn=>{const q=conn.peer;let n=0,at=0;const up=()=>{const old=MS.get(q);MS.set(q,conn);if(old&&old!==conn)try{old.close()}catch{}for(const s of MQ.get(q)||[])try{conn.send(s)}catch{}MQ.delete(q)};if(conn.open)up();else conn.on('open',up);
    conn.on('data',d=>{if(typeof d!='string'||d.length>60000||!L.has(q)&&!conn.open)return;const t=Date.now();if(t-at>1000){at=t;n=0}if(++n>150)return;try{const o=JSON.parse(d);if(o&&typeof o=='object'&&!Array.isArray(o))for(const h of MH)h(q,o)}catch{}});conn.on('close',()=>{if(MS.get(q)===conn)MS.delete(q)});conn.on('error',()=>{})};
  // a player who went quiet may only have a bad moment: keep calling for a while
  const lost=new Map(),dial=q=>{line(me.connect(q,{reliable:true,serialization:'raw',metadata:{g:code,k:'m'}}));return wire(me.connect(q,{reliable:false,serialization:'raw',metadata:{g:code}}))};me.on('error',e=>{if(e?.type=='peer-unavailable')for(const q of lost.keys())if(String(e.message).includes(q))lost.delete(q)});
  const post=(q,s)=>{const c=MS.get(q);if(c?.open)try{c.send(s);return}catch{}const a=MQ.get(q)||MQ.set(q,[]).get(q);if(a.length<300)a.push(s)};
  // voice: each speaker calls everyone, listeners only answer. The microphone opens only when the player asks for it
  const voice=(()=>{let st=null,muted=false,route=()=>true,ctx=null,mic=null,beat=0;const out=new Map(),inn=new Map(),quiet=new Set();const meter=s=>{try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();const a=ctx.createAnalyser();a.fftSize=512;ctx.createMediaStreamSource(s).connect(a);const b=new Uint8Array(512);return()=>{a.getByteTimeDomainData(b);let m=0;for(const v of b)m=Math.max(m,Math.abs(v-128));return m/128}}catch{return()=>0}};
    const set=()=>{for(const[q,o]of out)o.t.enabled=!muted&&!!route(q)},call=q=>{if(!st||out.has(q))return;const t=st.getAudioTracks()[0].clone(),c=me.call(q,new MediaStream([t]),{metadata:{g:code}});if(!c)return;out.set(q,{c,t});c.on('close',()=>{if(out.get(q)?.c===c){t.stop();out.delete(q)}});c.on('error',()=>{});set()};
    const lose=q=>{const o=out.get(q);if(o){out.delete(q);o.t.stop();try{o.c.close()}catch{}}const i=inn.get(q);if(i){inn.delete(q);i.el.srcObject=null;i.el.remove();try{i.c.close()}catch{}}};
    me.on('call',c=>{const q=c.peer;if(c.metadata?.g!==code)return c.close();c.on('stream',s=>{if(closed||!L.has(q))return;const old=inn.get(q);if(old?.c===c)return;if(old){old.el.srcObject=null;old.el.remove()}const el=document.createElement('audio');el.autoplay=true;el.setAttribute('playsinline','');el.srcObject=s;el.muted=quiet.has(q);el.style.display='none';document.body.append(el);el.play?.()?.catch?.(()=>{});inn.set(q,{c,el,lv:meter(s)})});c.on('close',()=>{const i=inn.get(q);if(i?.c===c){inn.delete(q);i.el.srcObject=null;i.el.remove()}});c.on('error',()=>{});c.answer()});
    return{lose,call,get on(){return!!st},get muted(){return muted},start:async()=>{if(st)return;if(!navigator.mediaDevices?.getUserMedia)throw new Error('This browser does not let the page use a microphone.');st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});mic=meter(st);muted=false;for(const q of L.keys())call(q);clearInterval(beat);beat=setInterval(set,300)},
      stop:()=>{clearInterval(beat);for(const[q,o]of out){o.t.stop();try{o.c.close()}catch{}}out.clear();st?.getTracks().forEach(t=>t.stop());st=null;mic=null},mute:v=>{muted=!!v;set()},route:f=>{route=f;set()},hush:(q,v)=>{v?quiet.add(q):quiet.delete(q);const i=inn.get(q);if(i)i.el.muted=!!v},hushed:q=>quiet.has(q),has:q=>inn.has(q),wake:()=>{ctx?.resume?.();for(const i of inn.values())i.el.play?.()?.catch?.(()=>{})},
      talking:()=>{const o=[];if(st&&!muted&&mic()>.045)o.push(id);for(const[q,i]of inn)if(i.lv()>.03)o.push(q);return o}}})();
  // everyone keeps one connection to everyone
  const wire=conn=>new Promise(ok=>{const q=conn.peer;const t=setTimeout(()=>ok(false),14000);conn.on('open',()=>{clearTimeout(t);if(closed||L.size>=15){conn.close();return ok(false)}const old=L.get(q);L.set(q,{conn,presence:{},view:null,at:Date.now()});if(old&&old.conn!==conn)try{old.conn.close()}catch{}voice.call(q);fire();ok(true)});
    conn.on('data',d=>{const e=L.get(q);if(!e||e.conn!==conn||typeof d!='string'||d.length>6000)return;try{const o=JSON.parse(d);if(o&&typeof o=='object'&&!Array.isArray(o)){e.presence=Object.freeze(o);e.view=null;e.at=Date.now();snap=null}}catch{}});
    conn.on('close',()=>{if(L.get(q)?.conn===conn){drop(q);if(!closed)lost.set(q,Date.now()+90000)}});conn.on('error',()=>{clearTimeout(t);ok(false)})});
  me.on('connection',c=>{if(c.metadata?.g!==code)return c.close();c.metadata.k==='m'?line(c):wire(c)});me.on('disconnected',()=>{if(!closed)setTimeout(()=>{if(!closed&&!me.destroyed)try{me.reconnect()}catch{}},1500)});
  // the door: a well-known name per code, held by one player, that tells newcomers who is inside
  const openDoor=async()=>{if(door.p||closed)return!!door.p;try{const p=await mk(PRE+code);if(closed){p.destroy();return false}door.p=p;p.on('connection',c=>c.on('open',()=>{c.send(JSON.stringify([id,...L.keys()]));setTimeout(()=>c.close(),3000)}));p.on('disconnected',()=>{if(!closed)try{p.reconnect()}catch{}});p.on('close',()=>{door.p=null});return true}catch{return false}};
  const ask=()=>new Promise(ok=>{const c=me.connect(PRE+code,{reliable:true,serialization:'raw'}),end=v=>{clearTimeout(t);me.off('error',er);ok(v)},er=()=>end(null),t=setTimeout(()=>end(null),9000);me.on('error',er);c.on('data',d=>{try{const a=JSON.parse(d);end(Array.isArray(a)?a.filter(x=>typeof x=='string'&&x.length<80&&x!==id).slice(0,15):null)}catch{end(null)}c.close()})});
  say('Looking for the game…');let found=null;for(let i=0;i<3&&!found;i++){if(await openDoor())break;found=await ask()}
  if(!door.p&&!found){me.destroy();throw new Error('That game did not answer. Try again in a moment, or use another code.')}
  if(found?.length){say('Joining '+found.length+(found.length==1?' player…':' players…'));const r=await Promise.all(found.map(dial));if(!r.some(Boolean)){me.destroy();throw new Error('Your network blocks direct connections to the other players. Try another network, such as a phone hotspot.')}}
  // wait for the first state from each player, so that teams come out even
  for(let i=0;i<25&&[...L.values()].some(e=>!e.presence.r);i++)await new Promise(r=>setTimeout(r,100));
  const room={id,code,voice,send:(o,to)=>{const s=JSON.stringify(o);for(const q of to??L.keys())if(L.has(q))post(q,s)},onMsg:h=>{MH.push(h)},connected:()=>!closed,onPeers:h=>{H.push(h);setTimeout(()=>h({peers:room.peers()}),0);return()=>{}},
    peers:()=>snap||(snap=[self(),...[...L].map(([q,e])=>e.view||(e.view={peer:q,isMe:false,sameTab:false,kind:'viewer',guest:true,presence:e.presence}))]),
    presence:async patch=>{const o={...mine,...patch};for(const k in o)if(o[k]===null)delete o[k];mine=o;snap=null;const s=JSON.stringify(o);for(const[,e]of L){const c=e.conn;if(c.open&&(c.dataChannel?.bufferedAmount??0)<60000)try{c.send(s)}catch{}}},
    close:()=>{if(closed)return;clearInterval(tick);clearInterval(beat);setTimeout(()=>{closed=true;voice.stop();for(const q of[...L.keys()])drop(q);door.p?.destroy();me.destroy()},250)}};
  // drop silent players, and let someone reopen the door when its holder has left
  const tick=setInterval(()=>{const n=Date.now();for(const[q,e]of L)if(n-e.at>10000){drop(q);lost.set(q,n+90000)}for(const[q,t]of lost){if(L.has(q)||n>t)lost.delete(q);else if(id<q||n%3<1)dial(q)}if(!door.p&&[id,...L.keys()].sort()[0]===id)openDoor()},4000);
  // a tab in the background stops drawing, so keep saying hello
  const beat=setInterval(()=>{if(document.hidden)room.presence({})},1000);
  addEventListener('pagehide',()=>{for(const[,e]of L)try{e.conn.close()}catch{}door.p?.destroy();me.destroy()});
  return room}
return{join,newCode}})();
