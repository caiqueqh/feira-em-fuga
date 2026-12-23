// Bicho Solto: conexão. Fala com o servidor (salas) e liga os jogadores direto uns aos outros (WebRTC).
const BichoRede=(()=>{
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
let ws=null,room=null,on={},links=new Map(),meHost=false,timer=null,rtt=null,via='';
const raw=o=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))};
function unlink(id){const L=links.get(id);if(!L)return;links.delete(id);if(L.pc)try{L.pc.onconnectionstatechange=null;L.pc.close()}catch(e){}}
function link(id,caller){const L={id,pc:null,ch:null,open:false,ms:null,lan:false,wait:[],tries:0,t0:performance.now()};links.set(id,L);if(typeof RTCPeerConnection==='undefined')return L;
 const pc=L.pc=new RTCPeerConnection({iceServers:ICE}),sig=d=>raw({t:'sig',to:id,d});
 pc.onicecandidate=e=>{if(e.candidate)sig({c:e.candidate})};
 const wire=ch=>{L.ch=ch;ch.onopen=()=>{L.open=true;kind(L)};ch.onclose=()=>{L.open=false};ch.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}rx(id,m)}};
 const offer=r=>pc.createOffer(r?{iceRestart:true}:undefined).then(o=>pc.setLocalDescription(o)).then(()=>sig({s:pc.localDescription,n:!r})).catch(()=>{}); // n: ligação nova, não um reparo
 if(caller){wire(pc.createDataChannel('jogo',{ordered:false,maxRetransmits:0}));offer()}else pc.ondatachannel=e=>wire(e.channel); // sem reenvio: dado velho não atrasa o novo
 pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'){L.open=false;if(caller&&L.tries++<2)offer(true)}};
 return L}
async function signal(from,d){if(!room||!d)return;let L=links.get(from);if(!meHost&&from===room.host&&typeof RTCPeerConnection!=='undefined'&&(!L||!L.pc||d.n)){const ms=L?L.ms:null;unlink(from);L=link(from,false);L.ms=ms}if(!L)return;const pc=L.pc;if(!pc)return;
 try{if(d.s){await pc.setRemoteDescription(d.s);for(const c of L.wait.splice(0))await pc.addIceCandidate(c).catch(()=>{});if(d.s.type==='offer'){await pc.setLocalDescription(await pc.createAnswer());raw({t:'sig',to:from,d:{s:pc.localDescription}})}}
  if(d.c){if(pc.remoteDescription)await pc.addIceCandidate(d.c).catch(()=>{});else L.wait.push(d.c)}}catch(e){console.warn('ligação direta:',e.message)}}
async function kind(L){try{const st=await L.pc.getStats();let pair=null;const by={};st.forEach(s=>{by[s.id]=s;if(s.type==='candidate-pair'&&s.state==='succeeded'&&(s.nominated||s.selected))pair=s});if(pair){const a=by[pair.localCandidateId],b=by[pair.remoteCandidateId];L.lan=!!(a&&b&&a.candidateType==='host'&&b.candidateType==='host')}}catch(e){}}
/* tx: direto se der; se não, pelo servidor */
function tx(id,o){const L=links.get(id);if(L&&L.open&&L.ch.bufferedAmount<65536){try{L.ch.send(JSON.stringify(o));return true}catch(e){}}raw({t:'rel',to:id,d:o});return false}
function rx(from,m){if(!m||typeof m!=='object')return;
 if(m.k==='pg')return void tx(from,{k:'po',v:m.v});
 if(m.k==='po'){const L=links.get(from);if(L&&typeof m.v==='number'){const v=performance.now()-m.v;L.ms=L.ms==null?v:L.ms*.6+v*.4;if(!meHost){rtt=L.ms;via=L.open?(L.lan?'lan':'direta'):'retransmitida'}}return}
 if(on.peer)on.peer(from,m)}
function beat(){if(!room)return;const t=performance.now();
 if(meHost&&room.mode==='p2p')for(const L of[...links.values()])if(L.pc&&!L.open&&t-L.t0>7000&&(L.again|0)<3){const n=(L.again|0)+1;unlink(L.id);link(L.id,true).again=n} // não abriu: tenta de novo
 if(room.mode==='srv')raw({t:'pg',v:t});else if(!meHost){if(!links.has(room.host))links.set(room.host,{id:room.host,pc:null,open:false,ms:null,wait:[],t0:t});tx(room.host,{k:'pg',v:t});const L=links.get(room.host);if(L&&L.open)kind(L)}
 raw({t:'st',ms:meHost&&room.mode==='p2p'?0:rtt==null?null:Math.round(rtt),via:meHost&&room.mode==='p2p'?'anfitrião':via})}
function onRoom(m){const was=room,wasHost=was&&was.host;room=m;meHost=m.host===m.me;
 if(m.mode==='p2p'){if(was&&wasHost!==m.host)for(const id of[...links.keys()])unlink(id);
  for(const id of[...links.keys()])if(!m.players.some(p=>p.id===id))unlink(id);
  if(meHost)for(const p of m.players)if(p.id!==m.me&&!links.has(p.id))link(p.id,true)}
 if(on.room)on.room(m,was)}
function reset(){for(const id of[...links.keys()])unlink(id);room=null;meHost=false;rtt=null;via=''}
function open(first){return new Promise((ok,no)=>{if(ws&&ws.readyState===1){if(first)raw(first);return ok()}
 const s=ws=new WebSocket(location.href.replace(/^http/,'ws').replace(/[#?].*$/,''));let up=false;
 s.onopen=()=>{up=true;if(first)raw(first);clearInterval(timer);timer=setInterval(beat,700);ok()};
 s.onmessage=e=>{if(ws!==s)return;let m;try{m=JSON.parse(e.data)}catch(x){return}
  if(m.t==='sig')return void signal(m.from,m.d);if(m.t==='rel')return rx(m.from,m.d);if(m.t==='room')return onRoom(m);
  if(m.t==='po'){const v=performance.now()-m.v;rtt=rtt==null?v:rtt*.6+v*.4;via='servidor';return}
  if(m.t==='pings'){if(room)for(const p of room.players)if(m.p[p.id]){p.ms=m.p[p.id][0];p.via=m.p[p.id][1]}if(on.pings)on.pings();return}
  if(on[m.t])on[m.t](m)};
 s.onclose=()=>{if(ws!==s)return;ws=null;clearInterval(timer);const had=!!room;reset();if(!up)no(new Error('fechou'));else if(on.close)on.close(had)}})}
return{on:o=>{on=o},open,send:raw,tx,leave(){raw({t:'bye'});reset()},get room(){return room},get isHost(){return meHost},get rtt(){return rtt},links,isOpen:id=>{const L=links.get(id);return!!(L&&L.open)}}})();
