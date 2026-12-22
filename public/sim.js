// Feira em Fuga: motor do jogo. O mesmo arquivo roda no navegador e no servidor (Node).
(function(root,make){const m=make();if(typeof module==='object'&&module.exports)module.exports=m;else root.FeiraSim=m})(typeof self!=='undefined'?self:this,function(){
const T=40,MH=37,VW=1600,VH=900,DT=1/60,SHRINK=40; // SHRINK: segundos até a tela começar a fechar
const CH=[['Pimenta','#f0353f'],['Caju','#ff8a1f'],['Jabuticaba','#7a45e6'],['Abacaxi','#f2c61d'],['Coco','#3fae52'],['Pitaya','#f0449b'],['Mirtilo','#2f7df0']];
const IT={
 caroco:['Caroço','Voa atrás do rival mais próximo à sua frente e o derruba.'],
 barbante:['Barbante','Laça quem está na frente: puxa o rival para trás e você para a frente.'],
 melado:['Melado','Deixa uma poça grudenta na pista. Quem pisa fica lento.'],
 rajada:['Rajada','Um sopro em volta de você que arremessa quem estiver perto.'],
 cafe:['Café','Três segundos correndo muito mais rápido e imune a sabotagem.'],
 gelo:['Gelo','Congela por um instante todos que estão na sua frente.']};
const ITK=Object.keys(IT),KEYS=['l','r','j','d','g','i'],RUN=575;
const pack=k=>KEYS.reduce((m,n,i)=>m|(k[n]?1<<i:0),0),unpack=m=>{const k={};KEYS.forEach((n,i)=>k[n]=!!(m&1<<i));return k};

/* Pistas, em blocos de 40px. A volta é um anel: rua de cima para a direita, poço, rua de baixo para a esquerda, subida.
   W largura; pad força do toldo que devolve para cima; S bloco [x0,y0,x1,y1]; G viga onde o gancho prende; O toldo que só segura por cima [x0,y,x1];
   pu/pl fossos da rua de cima e de baixo; bags caixas misteriosas; fan esteira que acelera [x0,x1,y]; cans pilha de latas; signs placas [x,y,ação,texto]. */
const MAPS=[
{name:'Quintal',tag:'para aprender',W:210,pad:-1950,
 S:[[38,15,40,15],[52,14,54,15],[78,12,81,15],[98,9,105,14],[176,30,178,31],[128,20,134,30],[116,31,118,31],[72,30,74,31],[28,31,30,31]],
 G:[[118,7,138,8],[84,20,110,23]],O:[[162,12,170],[158,28,168]],pu:[[63,65],[122,134]],pl:[[146,149],[89,105],[44,46]],
 bags:[[59,14],[88,14],[128,12],[154,14],[166,10],[184,30],[163,26],[138,30],[97,28],[62,30],[36,30]],fan:[[142,148,16],[186,191,32],[52,58,32]],cans:[[176,16],[122,32]],
 signs:[[24,12,'r','Corra'],[32,12,'j','Pule'],[46,11,'j','Segure: pula mais'],[72,10,'j','Pule 2 vezes'],[91,11,'d','Deslize'],[114,11,'g','Segure o gancho'],[145,12,'','A esteira acelera'],[152,11,'i','Use o item'],[139,28,'d','Deslize'],[113,28,'g','Gancho'],[14,28,'','O toldo joga você para cima']]},
{name:'Largo do Coreto',tag:'fácil',W:220,pad:-1950,
 S:[[30,14,34,15],[62,15,66,15],[67,14,71,15],[72,13,76,15],[136,14,138,15],[164,9,170,14],[190,30,192,31],[146,30,149,31],[100,20,106,30],[86,30,88,31],[40,30,43,31]],
 G:[[98,7,127,8],[112,20,140,23]],O:[[40,12,48],[146,12,156],[160,28,170],[52,28,62]],pu:[[51,54],[84,88],[102,122],[180,184]],pl:[[177,181],[118,134],[70,74]],
 bags:[[44,10],[74,11],[93,14],[112,12],[151,10],[176,14],[165,26],[142,30],[126,28],[94,30],[57,26],[34,30]],fan:[[40,48,12],[129,133,16],[196,203,16],[194,200,32],[91,96,32],[24,30,32]],cans:[[58,16],[159,16],[186,32],[80,32]],signs:[]},
{name:'Rua do Caju',tag:'média',W:220,pad:-1420,
 S:[[30,14,32,15],[54,9,61,14],[98,14,101,15],[102,12,108,15],[133,14,135,15],[160,14,162,15],[163,12,168,15],[194,29,197,31],[178,20,186,30],[136,30,139,31],[102,29,104,31],[88,20,94,30],[72,30,74,31],[34,30,37,31]],
 G:[[64,7,94,8],[174,7,199,8],[144,20,172,23]],O:[[112,12,119],[126,28,133],[46,28,54]],pu:[[40,46],[68,90],[122,128],[146,151],[178,194]],pl:[[148,168],[110,117],[60,65]],
 bags:[[36,13],[79,12],[106,10],[115,10],[141,14],[165,10],[186,12],[190,30],[158,27],[129,26],[98,29],[80,30],[50,26],[24,30]],fan:[[22,27,16],[112,119,12],[139,144,16],[202,205,16],[201,206,32],[140,143,32],[80,85,32],[20,26,32]],cans:[[51,16],[116,16],[96,16],[156,16],[190,32],[122,32],[57,32]],signs:[]},
{name:'Ladeira do Melado',tag:'difícil',W:220,pad:-1420,
 S:[[39,14,41,15],[42,12,50,15],[58,8,60,14],[122,13,124,15],[130,9,139,14],[160,9,168,14],[175,13,177,15],[172,29,174,31],[160,20,168,30],[140,30,144,31],[136,28,139,31],[96,29,98,31],[80,20,87,30],[56,29,58,31],[17,20,21,30]],
 G:[[76,7,118,8],[182,7,203,8],[104,20,134,23],[28,20,52,23]],O:[[66,12,72],[192,28,200]],pu:[[27,33],[80,94],[100,114],[146,152],[186,200]],pl:[[180,188],[150,156],[108,130],[66,73],[32,48]],
 bags:[[30,13],[47,10],[69,10],[97,14],[127,14],[156,14],[194,12],[196,26],[177,30],[147,29],[119,27],[91,30],[61,30],[40,27]],fan:[[20,24,16],[43,49,12],[96,98,16],[141,144,16],[192,200,28],[100,103,32],[75,78,32],[24,27,32]],cans:[[54,16],[63,16],[119,16],[172,16],[158,32],[92,32],[62,32]],signs:[]}];

function create(cfg){ // cfg: {map, dif, demo, train, slots:[{c,name,h}]}
const M=MAPS[cfg.map],DIF=cfg.dif,demo=!!cfg.demo,train=!!cfg.train,W=M.W,xR=W-14,LAP=2*(xR-7)+32,grid=new Uint8Array(W*MH);
const S={M,W,LAP,grid,R:[],shots:[],pud:[],bags:[],cans:[],cam:{x:900,y:500},frame:1,rt:0,phase:'count',pt:3,win:-1,round:0,ev:[],quiet:false,predict:false,demo,train,lap:0,best:0};
{const f=(a,b,c,d,v)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)grid[y*W+x]=v};
 f(0,0,1,36,1);f(W-2,0,W-1,36,1);f(7,16,xR-1,19,1);f(7,20,9,27,1);f(0,32,W-1,36,1);
 M.pu.forEach(([a,b])=>f(a,16,b,18,0));M.pl.forEach(([a,b])=>f(a,32,b,34,0));
 M.S.forEach(r=>f(...r,4));M.G.forEach(r=>f(...r,2));M.O.forEach(([a,y,b])=>f(a,y,b,y,3));
 S.bags=M.bags.map(([x,y])=>({x:x*T+20,y:y*T+16,t:0}));S.cans=M.cans.map(([x,y])=>({x:x*T+20,y:y*T,t:0}))}
// 0 vazio, 1 piso e parede, 2 viga de gancho, 3 toldo, 4 caixote
const at=(x,y)=>x<2||x>W-3||y<-6?1:y<0?0:y>=MH?1:grid[y*W+x];
const sol=(x,y)=>{const t=at(x,y);return t!==0&&t!==3};
S.R=cfg.slots.map((s,i)=>({n:i,c:s.c,name:s.name,h:!!s.h,pts:0}));
// Efeitos para a tela e o som; l = corredor cujo próprio navegador já prevê o efeito.
const ev=(e,a,l)=>{if(!S.quiet)S.ev.push({e,l,...a})};
const puff=(x,y,c,n=8,v=220,l)=>ev('puff',{x:Math.round(x),y:Math.round(y),c,n,v},l),text=(r,t)=>ev('text',{i:r.n,t}),snd=(s,r,l)=>ev('snd',{s,i:r?r.n:-1},l);

function reset(){S.shots=[];S.pud=[];S.frame=1;S.rt=0;S.phase='count';S.pt=demo?.2:3;S.win=-1;S.bags.forEach(b=>b.t=0);S.cans.forEach(b=>b.t=0);
 const n=S.R.length;
 S.R.forEach((r,i)=>{const pos=(i+S.round)%n,x=(19-pos*.8)*T; // a ordem de largada gira a cada rodada
  Object.assign(r,{x,y:16*T,vx:0,vy:0,f:1,gr:true,wall:0,wd:1,wt:0,ct:0,dj:true,sl:false,sc:0,kv:0,kt:0,hk:null,ht:0,hx:0,hy:0,it:null,stun:0,slow:0,ice:0,imm:0,cof:0,pull:0,fly:false,alive:true,out:0,p:x/T-7,ls:x/T-7,run:0,lead:false,draft:1,on:false,k:{},pk:{},ai:{nh:0,ht:0,jt:-1,dir:1,ut:1,st:0,bp:0,lazy:0},skill:[.88,.955,1][DIF]+(demo?0:Math.random()*.03-.015)})});
 S.round++;S.lap=0;S.cam.x=19*T+150;S.cam.y=16*T-150}
function where(r){const x=r.x/T,y=r.y/T,U=xR-7;if(x>=xR)return U+Math.min(16,Math.max(0,y-16));if(x<7)return y<=16?0:2*U+16+Math.min(16,Math.max(0,32-y));return y<19.9?x-7:U+16+xR-x}
function ray(r){const d=r.f,x=r.x,y=r.y-34;for(let l=20;l<560;l+=8){const X=x+d*l*.707,Y=y-l*.707,t=at(Math.floor(X/T),Math.floor(Y/T));if(t===2)return{x:X,y:Y,ok:1};if(t===1||t===4)return{x:X,y:Y,ok:0}}return{x:x+d*396,y:y-396,ok:0}}
const blocked=(x,y,h)=>{for(let ty=Math.floor((y-h+1)/T);ty<=Math.floor((y-1)/T);ty++)for(const e of[-14,14])if(sol(Math.floor((x+e)/T),ty))return true;return false};
const ahead=(r,d,n,h)=>{const ex=Math.floor((r.x+d*n)/T);for(let ty=Math.floor((r.y-h+1)/T);ty<=Math.floor((r.y-1)/T);ty++)if(sol(ex,ty))return true;return false};
const tallWall=r=>{const ex=Math.floor((r.x+r.wd*18)/T),F=Math.floor((r.y-1)/T);let n=0;for(let y=F;y>F-9&&at(ex,y)===1;y--)n++;if(!n)return false;for(let y=F+1;y<F+9&&at(ex,y)===1;y++)n++;return n>=6};
function hurt(r,s,o={}){if(!r.alive)return false;if(r.imm>0||r.cof>0){text(r,'Imune!');return false}r.stun=s;r.imm=s+1.1;r.hk=null;r.kt=0;Object.assign(r,o);if(blocked(r.x,r.y,54)){r.sl=true;r.vy=0}else r.sl=false; // dentro do túnel continua abaixado
 puff(r.x,r.y-30,CH[r.c][1],10);snd('hurt',r);return true}

function step(r,dt){
 const k=r.k,P=r.pk,me=r.n;for(const t of['stun','slow','ice','imm','cof','pull','wt','ht','sc','kt'])if(r[t]>0)r[t]-=dt;
 const off=r.stun>0||r.ice>0,dir=off?0:(k.r?1:0)-(k.l?1:0),press=n=>k[n]&&!P[n]&&!off;
 if(dir)r.f=dir;
 const boost=!off&&r.cof>0;r.on=boost;
 // Deslize: entra com um empurrão e quase não perde velocidade.
 const want=k.d&&!off;
 if(want&&r.gr&&!r.sl){r.sl=true;const v=Math.abs(r.vx),d=v>40?Math.sign(r.vx):r.f;
  if(v>120&&r.sc<=0){r.vx=d*Math.min(880,Math.max(v+100,650));r.sc=.45;puff(r.x,r.y,'#ffffff',5,150,me);snd('slide',r,me)}else r.vx=d*Math.max(v,480)}
 if(r.sl){if((!want||!r.gr)&&!blocked(r.x,r.y,54))r.sl=false}else if(r.gr&&blocked(r.x,r.y,54))r.sl=true;
 let max=(boost?800:RUN)*(r.h?1:r.skill)*(r.draft||1);if(r.slow>0)max*=.45;
 if(r.ice>0)r.vx*=1-4*dt;
 else if(r.pull>0){}
 else if(r.sl){const d=Math.sign(r.vx)||r.f,m=(off?140:boost?740:480)*(r.slow>0?.5:1);r.vx=d*Math.max(m,Math.abs(r.vx)-(off?900:130)*dt);if(dir&&dir!==d)r.vx=dir*m}
 else if(dir){const a=r.gr?2100:1750;if(r.vx*dir<max)r.vx=Math.min(max,r.vx*dir+(r.vx*dir<0?a*2:a)*dt)*dir;else r.vx-=dir*450*dt}
 else if(!r.hk)r.vx-=Math.sign(r.vx)*Math.min(Math.abs(r.vx),(r.gr?2200:350)*dt);
 // Pulo, pulo na parede, pulo duplo
 r.ct=r.gr?.1:r.ct-dt;
 if(press('j')){
  if(r.ct>0&&!(r.sl&&blocked(r.x,r.y,54))){r.vy=-840;r.ct=0;r.gr=false;r.dj=true;r.sl=false;puff(r.x,r.y,'#ffffff',4,120,me);snd('jump',r,me)}
  else if(r.wt>0){r.vy=-820;r.vx=-r.wd*470;r.f=-r.wd;r.wt=0;r.kt=0;r.dj=true;puff(r.x+r.wd*14,r.y-20,'#ffffff',5,140,me);snd('wall',r,me)}
  else if(r.dj&&!r.hk){r.vy=-740;r.dj=false;puff(r.x,r.y,'#ffffff',5,140,me);snd('dbl',r,me)}}
 if(r.vy<-320&&!k.j&&!r.fly&&!r.hk)r.vy+=2600*dt;if(r.vy>=0)r.fly=false;
 // Gancho
 if(press('g')){const q=ray(r);if(q.ok){r.hk={x:q.x,y:q.y,l:Math.hypot(q.x-r.x,q.y-r.y+34)};r.dj=true;snd('hook',r,me)}else{r.ht=.16;r.hx=q.x;r.hy=q.y;snd('miss',r,me)}}
 if(r.hk&&(!k.g||off)){r.vy-=170;r.vx*=1.06;r.hk=null;r.fly=true}
 r.vy+=(2200+(want&&!r.gr&&!r.hk?1900:0))*dt;if(r.vy>1250)r.vy=1250; // segurar deslizar no ar desce mais rápido
 if(r.wt>.1&&dir===r.wd&&!r.gr&&!want&&r.vy>260&&tallWall(r))r.vy=260; // parede alta: gruda e escorrega; caixote baixo não segura ninguém
 if(r.hk){const h=r.hk,hy=h.y+34;h.l=Math.max(130,h.l-150*dt);
  let nx=r.x+(r.vx+r.f*650*dt)*dt,ny=r.y+r.vy*dt,dx=nx-h.x,dy=ny-hy,d=Math.hypot(dx,dy)||1;
  if(d>h.l){const sp=Math.hypot(r.vx,r.vy);nx=h.x+dx/d*h.l;ny=hy+dy/d*h.l;const vx=(nx-r.x)/dt,vy=(ny-r.y)/dt,v=Math.hypot(vx,vy)||1,m=Math.min(980,Math.max(v,Math.min(sp,v+300)));r.vx=vx/v*m;r.vy=vy/v*m}
  if(dx*r.f>0&&dy<h.l*.38){r.hk=null;r.vy-=120;r.fly=true}}
 // Horizontal. Bater não gruda: a queda segue normal, e passando da quina a velocidade volta.
 const hh=r.sl?28:54;
 if(r.kt>0&&dir===r.wd&&!ahead(r,dir,18,hh)){r.vx=dir*Math.max(Math.abs(r.vx),r.kv*.94);r.kt=0}
 const sd=Math.sign(r.vx);let nx=r.x+r.vx*dt;r.wall=0;
 if(sd){const ex=Math.floor((nx+sd*15)/T);let hit=0,top=0;for(let ty=Math.floor((r.y-hh+1)/T);ty<=Math.floor((r.y-1)/T);ty++)if(sol(ex,ty)){if(!hit)top=ty;hit=1}
  if(hit){const up=r.y-top*T;if(up>0&&up<=20&&!blocked(nx,top*T,hh)){r.y=top*T;if(r.vy>0)r.vy=0}
   else{if(Math.abs(r.vx)>150){r.kv=Math.abs(r.vx);r.kt=.3}nx=sd>0?ex*T-15.01:(ex+1)*T+15.01;r.wall=sd;r.wd=sd;r.wt=.15;r.vx=0;if(r.hk&&!r.gr)r.hk=null}}}
 r.x=nx;
 // Vertical
 const oy=r.y,a=Math.floor((r.x-14)/T),b=Math.floor((r.x+14)/T);let ny=r.y+r.vy*dt;r.gr=false;
 if(r.vy>=0){const ty=Math.floor(ny/T);for(let x=a;x<=b;x++){const t=at(x,ty);if(t&&(t!==3||(oy<=ty*T+.5&&!(k.d&&!r.sl&&dir===0)))){if(r.vy>500){puff(r.x,ty*T,'#ffffff',4,110,me);snd('land',r,me)}ny=ty*T;r.vy=0;r.gr=true;break}}}
 else{const ty=Math.floor((ny-hh)/T);for(let x=a;x<=b;x++)if(sol(x,ty)){ny=(ty+1)*T+hh+.01;r.vy=0;break}}
 r.y=ny;
 if(r.gr&&r.x<7*T&&r.y>=32*T-1){r.vy=M.pad;r.gr=false;r.sl=false;r.fly=true;r.dj=true;puff(r.x,r.y,'#ff5d5d',8,220,me);snd('pad',r,me)}
 if(r.gr)for(const[A,B,y]of M.fan)if(r.y===y*T&&r.x>A*T&&r.x<(B+1)*T){const d=y>19?-1:1;if(r.vx*d>200)r.vx=d*Math.min(860,Math.max(r.vx*d,RUN)+900*dt)}
 for(const c of S.cans)if(c.t<=0&&Math.abs(c.x-r.x)<28&&r.y>c.y-44&&r.y<=c.y+2){c.t=7;if(r.cof<=0)r.vx*=r.sl?.85:.5;if(!S.predict){puff(c.x,c.y-20,'#c9d6dd',12,320);snd('can',r)}}
 if(!S.predict){ // só quem manda na partida decide itens
  for(const c of S.bags)if(c.t<=0&&!r.it&&Math.hypot(c.x-r.x,c.y-r.y+27)<48){c.t=5;const o=r.lead&&!train?['melado','cafe','rajada']:ITK;r.it=o[Math.random()*o.length|0];r.ai.ut=.6+Math.random()*2.5;puff(c.x,c.y,'#19b8a6',12,280);snd('bag',r)}
  for(const p of S.pud)if(p.t>0&&p.o!==r.n&&Math.abs(p.x-r.x)<52&&Math.abs(p.y-r.y)<14&&r.imm<=0&&r.cof<=0){r.slow=1.2;r.imm=2;r.vx*=.45;p.t=0;text(r,'Grudou!');puff(r.x,r.y,'#a34a12',12)}
  if(press('i')&&r.it)use(r)}
 r.run+=Math.abs(r.vx)*dt*.033;
 const s=where(r);let ds=s-r.ls;if(ds>LAP/2)ds-=LAP;if(ds<-LAP/2)ds+=LAP;
 if(train&&Math.floor((r.p+ds)/LAP)>Math.floor(r.p/LAP)){if(!S.best||S.lap<S.best)S.best=S.lap;ev('lap',{s:S.lap});S.lap=0}
 r.p+=ds;r.ls=s;r.pk={...k}}
function use(r){const al=S.R.filter(q=>q.alive&&q!==r),ah=al.filter(q=>q.p>r.p).sort((a,b)=>a.p-b.p),tg=ah[0]||al.slice().sort((a,b)=>b.p-a.p)[0],n=r.it;r.it=null;text(r,IT[n][0]+'!');snd('use',r);
 if(n==='caroco'&&tg)S.shots.push({x:r.x,y:r.y-30,g:tg.n,t:2.4,vx:r.f*700,vy:-200});
 if(n==='barbante'&&tg){ev('line',{a:r.n,b:tg.n});if(Math.hypot(tg.x-r.x,tg.y-r.y)<900){const d=Math.sign(tg.x-r.x)||1;if(hurt(tg,.3,{vx:-d*420,vy:-240,pull:.3})){r.vx=d*900;r.vy=Math.min(r.vy,-240);r.pull=.3}}}
 if(n==='melado'){const x=r.x-r.f*30;let y=Math.floor((r.y+2)/T);while(!at(Math.floor(x/T),y)&&y<MH)y++;S.pud.push({x:Math.round(x),y:y*T,t:14,o:r.n})}
 if(n==='rajada'){ev('ring',{x:Math.round(r.x),y:Math.round(r.y-28)});for(const q of al)if(Math.hypot(q.x-r.x,q.y-r.y)<340)hurt(q,.4,{vx:(Math.sign(q.x-r.x)||-r.f)*560,vy:-380,pull:.25})}
 if(n==='cafe'){r.cof=3;r.slow=0}
 if(n==='gelo')for(const q of ah)if(hurt(q,0,{ice:.9,imm:2}))puff(q.x,q.y-30,'#7fe3ff',14)}

function think(r,dt){const a=r.ai,k={},X=r.x/T,F=Math.floor((r.y-1)/T),v=Math.abs(r.vx);a.jt-=dt;
 const low=r.y>17*T,hop=(h=.3)=>{if(a.jt<=-.05)a.jt=h},touch=r.wt>.13;
 let d=low&&X>=7&&(r.y>19.9*T||X>=xR-.5)?-1:1;
 if(low&&X<7){if(r.wt>0&&r.vy>-260){a.dir=-r.wd;hop(.28)}else if(r.gr)a.dir=1;d=a.dir} // subida da esquerda: de parede em parede
 else if(X>=xR-.3&&r.y<21*T)d=X<xR+4?1:X>xR+6?-1:0; // poço da direita: só cai
 else{a.dir=1;
  const c=n=>Math.floor((r.x+d*(15+n))/T),near=14+v*.13,floor=n=>{for(let y=F+1;y<F+3;y++)if(at(c(n),y))return true;return false};
  let feet=false,head=false;for(let n=6;n<=near+26;n+=20){const x=c(n);if(sol(x,F))feet=true;else if(sol(x,F-1)&&!feet)head=true}
  if(r.sl&&blocked(r.x,r.y,54))head=true;
  if(r.gr){if(head&&!feet)k.d=1;else if(feet)hop(.34);else if(!floor(16+v*.03)&&!at(c(16+v*.03),F+1))hop(.36);
   if(!head)for(const q of S.cans)if(q.t<=0&&(q.x-r.x)*d>0&&(q.x-r.x)*d<95&&Math.abs(q.y-r.y)<5&&a.lazy<.7)hop(.16);
   if(!head)for(const q of S.pud)if(q.o!==r.n&&(q.x-r.x)*d>0&&(q.x-r.x)*d<110&&Math.abs(q.y-r.y)<5&&a.lazy<.6)hop(.2)}
  else{let gap=true;for(let n=0;n<5;n++)if(at(c(n*T),F+1)||at(c(n*T),F+2)){gap=false;break}
   let pit=0;const fr=low?32:16;for(let n=0;n<8;n++)if(!at(c(n*T),fr))pit++;
   a.nh-=dt;if(r.hk){k.g=1;a.ht+=dt;const dx=(r.x-r.hk.x)*d,dy=r.y-r.hk.y-34;if((dx>0&&dx>dy*.75)||a.ht>1.3){k.g=0;a.nh=.5}}
   else if((a.ht=0,pit>=5)&&!(a.nh>0)&&r.vy>-420&&ray({x:r.x,y:r.y,f:d}).ok){r.f=d;k.g=!r.pk.g}
   else{let open=!feet&&!head&&!sol(c(6),Math.floor((r.y-54)/T));for(let y=F-1;y>F-6&&!sol(Math.floor(X),y);y--)if(!sol(c(6),y)&&!sol(c(6),y-1)&&!sol(Math.floor(X),y-1))open=true; // parede pendurada até o teto: melhor cair e deslizar
    if(r.vy>60&&r.dj&&((gap&&pit&&F>fr-5&&!sol(c(6),F-1)&&!sol(c(6),F-2))||(feet&&open)))hop(.3);else if(touch&&feet&&r.vy>-60&&open)hop(.3)}}}
 if(a.jt>0)k.j=1;if(d)k[d>0?'r':'l']=1;
 a.st=v<60&&r.stun<=0&&r.ice<=0?a.st+dt:0;if(a.st>.5&&r.gr){a.st=k.d?-.6:.2;if(!k.d)hop(.36)}
 a.bp-=dt;if(a.bp<0){a.bp=.6+Math.random();a.lazy=Math.random()*[1.6,1.1,.9][DIF];}
 if(r.it){a.ut-=dt;if(a.ut<0){const ok=r.it==='rajada'?S.R.some(q=>q!==r&&q.alive&&Math.hypot(q.x-r.x,q.y-r.y)<260):r.it==='melado'?r.gr:r.it==='cafe'||!r.lead||r.it==='caroco';if(ok)k.i=1}}
 r.k=k}

function follow(dt){const al=S.R.filter(r=>r.alive).sort((a,b)=>b.p-a.p),L=al[0],cam=S.cam;if(!L)return;const mx=al.reduce((s,r)=>s+r.x,0)/al.length,my=al.reduce((s,r)=>s+r.y,0)/al.length,d=L.y>19*T?-1:1;
 const tx=L.x*.62+mx*.38+d*(al.length>1?10:220),ty=L.y*.6+my*.4-(L.y>19*T?150:160),e=1-Math.exp(-7*dt);cam.x+=(tx-cam.x)*e;cam.y+=(ty-cam.y)*e;
 const hx=VW/2*S.frame-140,hy=VH/2*S.frame-80;cam.x=Math.max(L.x-hx,Math.min(L.x+hx,cam.x));cam.y=Math.max(L.y-30-hy,Math.min(L.y-30+hy,cam.y));cam.y=Math.min(cam.y,MH*T-VH/2*S.frame)}
// Um passo de 1/60 s. Em S.predict (quem joga online na sala de outro) só anda; itens e eliminação quem decide é o anfitrião.
function tick(){const dt=DT,R=S.R,cam=S.cam;
 for(const c of S.bags)c.t-=dt;for(const c of S.cans)c.t-=dt;for(const p of S.pud)p.t-=dt;S.pud=S.pud.filter(p=>p.t>0);
 if(S.phase==='count'){const o=Math.ceil(S.pt);S.pt-=dt;if(!demo&&!S.predict&&Math.ceil(S.pt)!==o)snd(S.pt<=0?'go':'count');if(S.pt<=0)S.phase='run';return follow(dt)}
 if(S.phase==='end'){S.pt-=dt;if(S.pt<0&&!S.predict){if(R.some(r=>r.pts>=3)&&!demo){S.phase='over';return}reset();return}}
 if(S.phase==='over')return;
 const al=R.filter(r=>r.alive).sort((a,b)=>b.p-a.p);al.forEach((r,i)=>{r.lead=i===0;r.draft=1+Math.min(.05,(al[0].p-r.p)*.004)});
 S.lap+=dt;
 for(const r of al){if(!r.h&&!S.predict)think(r,dt);step(r,dt)}
 for(const s of S.shots){s.t-=dt;const q=R[s.g];if(!q.alive){s.t=0;continue}const dx=q.x-s.x,dy=q.y-28-s.y,d=Math.hypot(dx,dy)||1;s.vx+=(dx/d*1050-s.vx)*7*dt;s.vy+=(dy/d*1050-s.vy)*7*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(d<34&&!S.predict){hurt(q,.5,{vx:q.vx*.35,vy:-260});s.t=0;puff(s.x,s.y,'#e0a066',14)}}S.shots=S.shots.filter(s=>s.t>0);
 if(S.phase==='run'){S.rt+=dt;if(S.rt>SHRINK&&!train)S.frame=Math.max(.38,S.frame-dt*(al.length<3?.016:.01))}
 follow(dt);
 if(S.phase!=='run'||S.predict||train)return;
 const w=VW/2*S.frame,h=VH/2*S.frame;
 for(const r of al){if(al[0]===r){r.out=0;continue}
  const dx=Math.abs(r.x-cam.x)-w-16,dy=Math.abs(r.y-28-cam.y)-h-30;r.out=dx>0||dy>0?r.out+dt:Math.max(0,r.out-2*dt);
  if(!(dx>400||(dx>0&&r.out>.3)||(dy>0&&r.out>1.2)))continue;if(R.filter(q=>q.alive).length<2)break; // na vertical há mais tolerância, por causa do poço
  r.alive=false;r.hk=null;puff(Math.max(cam.x-w+20,Math.min(cam.x+w-20,r.x)),Math.max(cam.y-h+20,Math.min(cam.y+h-20,r.y-28)),CH[r.c][1],34,520);ev('shake',{});snd('out',r)}
 const v=R.filter(r=>r.alive);if(v.length===1){v[0].pts++;S.phase='end';S.pt=2.6;S.win=v[0].n;snd('win',v[0])}}

/* ---------- foto compacta do estado, para a rede (menos de 4 KB) ---------- */
const F2=['x','y','vx','vy','hx','hy'],F3=['wt','ct','sc','kv','kt','ht','stun','slow','ice','imm','cof','pull','out','p','ls','run','draft','skill'],FB=['gr','dj','sl','fly','alive','lead','on','h'],FI=['f','wall','wd','pts'];
const n2=v=>Math.round(v*100)/100,n3=v=>Math.round(v*1000)/1000;
function save(){return{R:S.R.map(r=>[...F2.map(f=>n2(r[f])),...F3.map(f=>n3(r[f])),...FI.map(f=>r[f]),FB.reduce((m,f,i)=>m|(r[f]?1<<i:0),0),r.it?ITK.indexOf(r.it)+1:0,pack(r.k),pack(r.pk),...(r.hk?[n2(r.hk.x),n2(r.hk.y),n2(r.hk.l)]:[])]),
 h:S.shots.map(s=>[Math.round(s.x),Math.round(s.y),s.g,n2(s.t),Math.round(s.vx),Math.round(s.vy)]),d:S.pud.slice(-8).map(p=>[p.x,p.y,n2(p.t),p.o]),b:S.bags.map(b=>n2(Math.max(0,b.t))),n:S.cans.map(b=>n2(Math.max(0,b.t))),
 g:[n2(S.cam.x),n2(S.cam.y),n3(S.frame),n3(S.rt),S.phase,n3(S.pt),S.win]}}
function load(o){o.R.forEach((q,i)=>{const r=S.R[i];if(!r)return;let j=0;for(const f of F2)r[f]=q[j++];for(const f of F3)r[f]=q[j++];for(const f of FI)r[f]=q[j++];const m=q[j++];FB.forEach((f,b)=>r[f]=!!(m&1<<b));r.it=ITK[q[j++]-1]||null;r.k=unpack(q[j++]);r.pk=unpack(q[j++]);r.hk=q.length>j?{x:q[j],y:q[j+1],l:q[j+2]}:null});
 S.shots=o.h.filter(s=>S.R[s[2]]).map(([x,y,g,t,vx,vy])=>({x,y,g,t,vx,vy}));S.pud=o.d.map(([x,y,t,o])=>({x,y,t,o}));o.b.forEach((t,i)=>{if(S.bags[i])S.bags[i].t=t});o.n.forEach((t,i)=>{if(S.cans[i])S.cans[i].t=t});
 S.cam={x:o.g[0],y:o.g[1]};[S.frame,S.rt,S.phase,S.pt,S.win]=o.g.slice(2)}
reset();return Object.assign(S,{tick,save,load,at,sol})}

/* ---------- fila de teclas de quem joga de longe ---------- */
const queue=()=>({q:[],k:0,ack:-1,last:-1,n:0});
function feed(p,first,arr){arr.forEach((k,i)=>{const s=first+i;if(s>p.last&&Number.isInteger(k)&&k>=0&&k<128){p.last=s;p.q.push([s,k])}})}
function take(p){p.n++;if(p.q.length){let[a,k]=p.q.shift();while(p.q.length>8||(p.q.length>3&&p.n%15===0)){const z=p.q.shift();a=z[0];k|=z[1];if(p.q.length<=8)break}p.ack=a;p.k=k}return p.k}
return{SHRINK,RUN,create,queue,feed,take,CH,IT,ITK,MAPS,KEYS,pack,unpack,T,MH,VW,VH,DT}});
