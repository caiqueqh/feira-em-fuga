// Bicho Solto: entrega a página, cuida das salas e apresenta os jogadores uns aos outros.
// Sala "direta": a partida roda no navegador do anfitrião e os dados vão direto entre os jogadores (WebRTC);
// este servidor só faz a apresentação e, se a ligação direta não abrir, repassa os dados.
// Sala "servidor": a partida roda aqui.
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{WebSocketServer}=require('ws'),Sim=require('./public/sim.js');
const PORT=process.env.PORT||3000,MAX_ROOMS=+process.env.MAX_SALAS||80,JS='text/javascript; charset=utf-8',HTML='text/html; charset=utf-8';
const FILES={'/':['index.html',HTML],'/index.html':['index.html',HTML],'/sim.js':['sim.js',JS],'/arte.js':['arte.js',JS],'/rede.js':['rede.js',JS],'/jogo.js':['jogo.js',JS],'/outfit.woff2':['outfit.woff2','font/woff2']};
const server=http.createServer((q,s)=>{const u=q.url.split('?')[0];
 if(u==='/online.json'){s.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});return s.end('{"bicho":1}')}
 const f=FILES[u];if(!f){s.writeHead(404);return s.end('Nada por aqui')}
 fs.readFile(path.join(__dirname,'public',f[0]),(e,b)=>{if(e){s.writeHead(500);return s.end()}s.writeHead(200,{'content-type':f[1],'cache-control':'no-cache'});s.end(b)})});
const wss=new WebSocketServer({server,maxPayload:32768}),rooms=new Map();
const int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,clean=(s,n=12)=>String(s||'').replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,n);
const send=(p,o)=>{if(p.ws.readyState===1)p.ws.send(typeof o==='string'?o:JSON.stringify(o))};
function code(){const A='BCDFGHJKLMNPQRSTVWXZ';let c;do c=Array.from({length:4},()=>A[Math.random()*A.length|0]).join('');while(rooms.has(c));return c}
// Bots ocupam as vagas; cedem o lugar e o bicho para quem chega.
function fitBots(rm){rm.bots.splice(Math.max(0,4-rm.players.length));for(const b of rm.bots)if(rm.players.some(p=>p.c===b.c)||rm.bots.some(o=>o!==b&&o.c===b.c)){const f=Sim.CH.map((_,i)=>i).filter(i=>!rm.players.some(p=>p.c===i)&&!rm.bots.some(o=>o!==b&&o.c===i));b.c=f[Math.random()*f.length|0]}}
const freeChar=(rm,want,me)=>{const used=rm.players.filter(p=>p!==me).map(p=>p.c);return used.includes(want)?Sim.CH.findIndex((_,i)=>!used.includes(i)):want};
const list=()=>({t:'list',rooms:[...rooms.values()].slice(0,40).map(r=>({code:r.code,name:r.name,n:r.players.length,lock:!!r.pass,map:r.map,mode:r.mode,playing:r.playing}))});
function lobby(rm,note){fitBots(rm);for(const p of rm.players)send(p,{t:'room',code:rm.code,name:rm.name,lock:!!rm.pass,mode:rm.mode,map:rm.map,playing:rm.playing,me:p.id,host:rm.players[0].id,note,bots:rm.bots,players:rm.players.map(q=>({id:q.id,name:q.name,c:q.c,ready:q.ready,ms:q.ms,via:q.via}))})}
const startMsg=(rm,p)=>({t:'start',g:rm.g,mode:rm.mode,map:rm.map,slots:rm.slots,who:rm.who,you:rm.who.indexOf(p.id)});
function begin(rm){rm.g=(rm.g||0)+1;fitBots(rm);rm.who=[...rm.players.map(p=>p.id),...rm.bots.map(()=>'')];rm.slots=[...rm.players.map((p,i)=>{p.slot=i;p.ready=false;Object.assign(p,Sim.queue());return{c:p.c,name:p.name,h:1}}),...rm.bots.map(b=>({c:b.c,name:Sim.CH[b.c][0],h:0,dif:b.dif}))];rm.playing=true;
 if(rm.mode==='srv'){rm.sim=Sim.create({map:rm.map,net:1,slots:rm.slots});rm.n=0;rm.over=0}lobby(rm);for(const p of rm.players)send(p,startMsg(rm,p))}
function finish(rm,note){rm.sim=null;rm.playing=false;if(!note){const m=rm.map;while(rm.map===m)rm.map=Math.random()*Sim.MAPS.length|0} // partida completa: a próxima já vem em outra pista
 for(const p of rm.players){p.slot=-1;p.ready=false}lobby(rm,note)}
function leave(p){const rm=p.room;if(!rm)return;const host=rm.players[0]===p;p.room=null;rm.players=rm.players.filter(q=>q!==p);if(!rm.players.length)return rooms.delete(rm.code);
 if(rm.sim&&p.slot>=0)rm.sim.quit(p.slot);
 if(host&&rm.playing&&rm.mode==='p2p')return finish(rm,p.name+' era o anfitrião e saiu. Agora é '+rm.players[0].name+'.');
 lobby(rm,p.name+' saiu.')}
let ids=0;
wss.on('connection',ws=>{const p={ws,id:'j'+(++ids),room:null,slot:-1,...Sim.queue(),name:'',c:0,ready:false,ms:null,via:'',msgs:0};ws.live=true;ws._socket&&ws._socket.setNoDelay(true);
 ws.on('pong',()=>ws.live=true);ws.on('error',()=>{});ws.on('close',()=>leave(p));
 ws.on('message',d=>{if(++p.msgs>420)return;let m;try{m=JSON.parse(d)}catch(e){return}if(!m||typeof m!=='object')return;const rm=p.room;
  if(m.t==='in'){if(rm&&rm.sim&&p.slot>=0&&Array.isArray(m.k)&&Number.isInteger(m.s))Sim.feed(p,m.s,m.k.slice(0,24));return}
  if(m.t==='pg')return send(p,{t:'po',v:m.v});
  if(m.t==='rel'||m.t==='sig'){if(!rm)return;const q=rm.players.find(q=>q.id===m.to);if(q&&q!==p&&q.ws.bufferedAmount<65536)send(q,{t:m.t,from:p.id,d:m.d});return}
  if(m.t==='st'){p.ms=int(m.ms,0,9999,null);p.via=['lan','direta','servidor','retransmitida','anfitrião'].includes(m.via)?m.via:'';return}
  if(m.t==='list')return send(p,list());
  if(m.t==='info'){const r=rooms.get(String(m.code||'').toUpperCase());return send(p,r?{t:'info',code:r.code,name:r.name,n:r.players.length,lock:!!r.pass,playing:r.playing}:{t:'err',gone:1,m:'Essa sala não existe mais. Peça um link novo ou crie a sua.'})}
  if(m.t==='new'||m.t==='join'){if(!clean(m.name))return send(p,{t:'err',m:'Escreva seu nome para entrar.'});if(rm)leave(p);p.slot=-1;p.ready=false;p.ms=null;p.via='';p.name=clean(m.name);let r;
   if(m.t==='new'){if(rooms.size>=MAX_ROOMS)return send(p,{t:'err',m:'O servidor está cheio. Tente daqui a pouco.'});r={code:code(),name:clean(m.room,24)||'Sala de '+p.name,pass:clean(m.pass,20),mode:m.mode==='srv'?'srv':'p2p',players:[],bots:[],map:int(m.map,0,Sim.MAPS.length-1,0),playing:false,sim:null,slots:[],who:[]};rooms.set(r.code,r)}
   else{r=rooms.get(String(m.code||'').toUpperCase());if(!r)return send(p,{t:'err',gone:1,m:'Essa sala não existe mais. Peça um link novo ou crie a sua.'});if(r.players.length>=4)return send(p,{t:'err',m:'Essa sala já tem 4 pessoas.'});
    if(r.pass&&clean(m.pass,20)!==r.pass)return send(p,{t:'pass',code:r.code,name:r.name,bad:!!m.pass})}
   p.c=freeChar(r,int(m.c,0,Sim.CH.length-1,0),p);p.room=r;r.players.push(p);lobby(r);if(r.playing)send(p,startMsg(r,p));return}
  if(!rm)return;const host=rm.players[0]===p;
  if(m.t==='bye')return leave(p);
  if(m.t==='ch'&&!rm.playing){const c=int(m.c,0,Sim.CH.length-1,p.c);if(!rm.players.some(q=>q!==p&&q.c===c))p.c=c;return lobby(rm)} // bicho já escolhido por outro não muda nada
  if(m.t==='ready'&&!rm.playing){p.ready=!!m.v;return lobby(rm)}
  if(!host)return;
  if(m.t==='cfg'&&!rm.playing){rm.map=int(m.map,0,Sim.MAPS.length-1,rm.map);return lobby(rm)}
  if(m.t==='bot'&&!rm.playing){const i=int(m.i,0,2,-1);if(m.dif===-1)rm.bots.splice(i,i<0?0:1);else if(rm.bots[i])rm.bots[i].dif=int(m.dif,0,2,0);else if(rm.players.length+rm.bots.length<4)rm.bots.push({c:0,dif:int(m.dif,0,2,1)});return lobby(rm)}
  if(m.t==='go'&&!rm.playing&&rm.players.length+rm.bots.length>1&&rm.players.every(q=>q===p||q.ready))return begin(rm);
  if(m.t==='done'&&rm.playing&&rm.mode==='p2p')finish(rm)})});
function advance(rm){const s=rm.sim;if(s.phase!=='over')for(const p of rm.players)if(p.slot>=0){Sim.take(p);s.R[p.slot].k=Sim.unpack(p.k)}
 s.tick();if(++rm.n%2===0){const st=JSON.stringify(s.save()),ev=JSON.stringify(s.ev);s.ev=[];for(const p of rm.players)if(p.ws.bufferedAmount<65536)send(p,`{"t":"s","g":${rm.g},"n":${rm.n},"a":${p.ack},"e":${ev},"s":${st}}`)}
 if(s.phase==='over'&&++rm.over>90)finish(rm)}
let last=performance.now(),acc=0;
setInterval(()=>{const t=performance.now();acc=Math.min(250,acc+t-last);last=t;while(acc>=1000/60){acc-=1000/60;for(const rm of rooms.values())if(rm.sim)try{advance(rm)}catch(e){console.error(e);finish(rm,'A partida parou por um erro.')}}},8);
setInterval(()=>{for(const ws of wss.clients){if(!ws.live){ws.terminate();continue}ws.live=false;ws.ping()}},4000); // conexão que caiu sem avisar sai da sala em até 8 segundos
setInterval(()=>{for(const ws of rooms.values()){const o=JSON.stringify({t:'pings',p:Object.fromEntries(ws.players.map(p=>[p.id,[p.ms,p.via]]))});for(const p of ws.players){p.msgs=0;send(p,o)}}},1000);
server.listen(PORT,()=>{console.log('Bicho Solto em http://localhost:'+PORT);for(const l of Object.values(os.networkInterfaces()).flat())if(l.family==='IPv4'&&!l.internal)console.log('Na mesma rede: http://'+l.address+':'+PORT)});
