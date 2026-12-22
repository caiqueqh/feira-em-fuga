// Servidor do Feira em Fuga: entrega a página e manda nas partidas online (salas de até 4 pessoas).
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws'),Sim=require('./public/sim.js');
const PORT=process.env.PORT||3000,MAX_ROOMS=+process.env.MAX_SALAS||60;
const FILES={'/':['index.html','text/html; charset=utf-8'],'/index.html':['index.html','text/html; charset=utf-8'],'/sim.js':['sim.js','text/javascript; charset=utf-8'],'/arte.js':['arte.js','text/javascript; charset=utf-8'],'/jogo.js':['jogo.js','text/javascript; charset=utf-8'],'/outfit.woff2':['outfit.woff2','font/woff2']};
const server=http.createServer((q,s)=>{const u=q.url.split('?')[0];
 if(u==='/online.json'){s.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});return s.end('{"feira":1}')}
 const f=FILES[u];if(!f){s.writeHead(404);return s.end('Nada por aqui')}
 fs.readFile(path.join(__dirname,'public',f[0]),(e,b)=>{if(e){s.writeHead(500);return s.end()}s.writeHead(200,{'content-type':f[1],'cache-control':'no-cache'});s.end(b)})});
const wss=new WebSocketServer({server,maxPayload:2048}),rooms=new Map();
const int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
const send=(p,o)=>{if(p.ws.readyState===1)p.ws.send(typeof o==='string'?o:JSON.stringify(o))};
const clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,12);
function code(){const A='BCDFGHJKLMNPQRSTVWXZ';let c;do c=Array.from({length:4},()=>A[Math.random()*A.length|0]).join('');while(rooms.has(c));return c}
const freeChar=(rm,want,me)=>{const used=rm.players.filter(p=>p!==me).map(p=>p.c);return used.includes(want)?Sim.CH.findIndex((_,i)=>!used.includes(i)):want};
function lobby(rm){for(const p of rm.players)send(p,{t:'room',code:rm.code,me:p.id,host:rm.players[0].id,playing:!!rm.sim,map:rm.map,dif:rm.dif,bots:rm.bots,players:rm.players.map(q=>({id:q.id,name:q.name,c:q.c}))})}
const startMsg=(rm,p)=>({t:'start',map:rm.map,dif:rm.dif,you:p.slot,slots:rm.slots});
function begin(rm){const used=rm.players.map(p=>p.c);rm.slots=rm.players.map((p,i)=>{p.slot=i;Object.assign(p,Sim.queue());return{c:p.c,name:p.name,h:1}});
 if(rm.bots||rm.players.length<2)for(let c=0;c<Sim.CH.length&&rm.slots.length<4;c++)if(!used.includes(c))rm.slots.push({c,name:Sim.CH[c][0]+' (bot)',h:0});
 rm.sim=Sim.create({map:rm.map,dif:rm.dif,slots:rm.slots});rm.n=0;rm.over=0;lobby(rm);for(const p of rm.players)send(p,startMsg(rm,p))}
function leave(p){const rm=p.room;if(!rm)return;p.room=null;rm.players=rm.players.filter(q=>q!==p);
 if(!rm.players.length)return rooms.delete(rm.code);
 if(rm.sim&&p.slot>=0)rm.sim.R[p.slot].h=false; // quem cai vira bot
 lobby(rm)}
let ids=0;
wss.on('connection',ws=>{const p={ws,id:++ids,room:null,slot:-1,...Sim.queue(),name:'',c:0,msgs:0};ws.live=true;ws.on('pong',()=>ws.live=true);ws.on('error',()=>{});ws.on('close',()=>leave(p));
 ws.on('message',d=>{if(++p.msgs>240)return;let m;try{m=JSON.parse(d)}catch(e){return}if(!m||typeof m!=='object')return;const rm=p.room;
  if(m.t==='in'){if(rm&&rm.sim&&p.slot>=0&&Array.isArray(m.k)&&Number.isInteger(m.s))Sim.feed(p,m.s,m.k.slice(0,8));return}
  if(m.t==='new'||m.t==='join'){if(rm)leave(p);p.slot=-1;p.name=clean(m.name)||'Visitante';let r;
   if(m.t==='new'){if(rooms.size>=MAX_ROOMS)return send(p,{t:'err',m:'O servidor está cheio. Tente daqui a pouco.'});r={code:code(),players:[],map:0,dif:0,bots:true,sim:null};rooms.set(r.code,r)}
   else{r=rooms.get(String(m.code||'').toUpperCase());if(!r)return send(p,{t:'err',m:'Não achei essa sala. Confira o código.'});if(r.players.length>=4)return send(p,{t:'err',m:'Essa sala já tem 4 pessoas.'})}
   p.c=freeChar(r,int(m.c,0,Sim.CH.length-1,0),p);p.room=r;r.players.push(p);lobby(r);if(r.sim)send(p,startMsg(r,p));return}
  if(!rm)return;
  if(m.t==='bye'){leave(p);return}
  if(m.t==='ch'){if(!rm.sim){p.c=freeChar(rm,int(m.c,0,Sim.CH.length-1,p.c),p);p.name=clean(m.name)||p.name}return lobby(rm)}
  if(rm.players[0]!==p)return; // daqui para baixo, só o anfitrião
  if(m.t==='cfg'&&!rm.sim){rm.map=int(m.map,0,Sim.MAPS.length-1,rm.map);rm.dif=int(m.dif,0,2,rm.dif);rm.bots=!!m.bots;lobby(rm)}
  if(m.t==='go'&&!rm.sim)begin(rm)})});
function advance(rm){const s=rm.sim;
 for(const p of rm.players){if(p.slot<0)continue;
  if(s.phase!=='over')Sim.take(p);
  s.R[p.slot].k=Sim.unpack(p.k)}
 s.tick();
 if(++rm.n%2===0){const st=JSON.stringify(s.save()),ev=JSON.stringify(s.ev);s.ev=[];for(const p of rm.players)if(p.ws.bufferedAmount<65536)send(p,`{"t":"s","a":${p.ack},"e":${ev},"s":${st}}`)}
 if(s.phase==='over'&&++rm.over>120){rm.sim=null;for(const p of rm.players)p.slot=-1;lobby(rm)}}
let last=performance.now(),acc=0;
setInterval(()=>{const t=performance.now();acc=Math.min(250,acc+t-last);last=t;while(acc>=1000/60){acc-=1000/60;for(const rm of rooms.values())if(rm.sim)try{advance(rm)}catch(e){console.error(e);rm.sim=null;for(const p of rm.players)p.slot=-1;lobby(rm)}}},8);
setInterval(()=>{for(const ws of wss.clients){if(!ws.live){ws.terminate();continue}ws.live=false;ws.ping()}},15000);
setInterval(()=>{for(const rm of rooms.values())for(const p of rm.players)p.msgs=0},1000);
server.listen(PORT,()=>console.log('Feira em Fuga em http://localhost:'+PORT));
