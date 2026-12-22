// Feira em Fuga: tela, som, teclas, menu e partidas (contra bots, treino e online).
{
const $=i=>document.getElementById(i),{CH,IT,ITK,MAPS,T,MH,VW,VH,DT,RUN,SHRINK,pack,unpack,queue,feed,take}=FeiraSim,A=FeiraArte,INK=A.INK;
const PAGE='https://claude.ai/artifact/4y1vWvsHaZJJqmgojTgBLX'; // endereço da página no Claude, usado só no "Copiar link" de lá
const cv=$('c'),g=cv.getContext('2d'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,12);
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage[k]||'null');localStorage[k]=JSON.stringify(v)}catch(e){return null}};
let G=null,demo=true,online=false,me=-1,chunks=[],painted=-1,mapN=0,fast=false,paused=false,mode='solo';

/* ---------- som ---------- */
let AC,mute=false,mt=0,ms=0;
function tone(f,d,ty='square',v=.05,to=f,w=0){if(!AC||mute||fast)return;const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime+w;o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(a).connect(AC.destination);o.start(t);o.stop(t+d)}
const BASS=[98,0,0,98,0,0,147,0,131,0,0,131,0,0,110,123],LEAD=[0,392,0,494,440,0,0,392,0,330,0,392,0,0,294,0,0,392,0,494,587,0,0,494,0,440,392,0,330,0,392,0];
function music(dt){if(!AC||mute||demo||paused||!G||G.phase==='over')return;mt-=dt;if(mt<0){mt+=.135;const b=BASS[ms%16],l=LEAD[ms%32];if(b)tone(b,.18,'triangle',.08);if(l)tone(l,.1,'triangle',.022);if(ms%4===2)tone(5200,.03,'square',.005,3000);ms++}}
const SND={jump:()=>tone(330,.12,'triangle',.07,600),wall:()=>tone(390,.12,'triangle',.07,700),dbl:()=>tone(440,.12,'triangle',.07,800),hook:()=>tone(700,.08,'triangle',.08,1100),miss:()=>tone(260,.07,'triangle',.04,200),slide:()=>tone(900,.16,'sawtooth',.012,200),land:()=>tone(120,.07,'sine',.1,60),pad:()=>tone(180,.25,'sine',.12,700),bag:()=>{tone(660,.09,'triangle',.07,990);tone(990,.12,'triangle',.07,1320,.08)},can:()=>tone(900,.2,'square',.03,150),hurt:()=>tone(300,.25,'sawtooth',.05,70),use:()=>tone(520,.16,'sawtooth',.03,240),out:()=>tone(200,.4,'sawtooth',.07,40),count:()=>tone(440,.18,'triangle',.1),go:()=>tone(880,.35,'triangle',.12),win:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.2,'triangle',.08,f,i*.1))};
function sound(){try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume()}catch(x){}}
$('mute').onclick=()=>{mute=!mute;$('mute').textContent=mute?'Som desligado':'Som ligado'};
const goFull=()=>{try{const p=$('stage').requestFullscreen();if(p)p.catch(()=>{})}catch(e){}};
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else goFull()};

/* ---------- efeitos ---------- */
let fx=[],shake=0,time=0,lapMsg=null;
function play(list,skipLocal){for(const v of list){if(!v||(skipLocal&&v.l===me))continue;
 if(v.e==='puff'&&fx.length<400)for(let i=0;i<Math.min(40,v.n);i++){const a=Math.random()*7,s=v.v*(.3+Math.random());fx.push({x:v.x,y:v.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,t:.4+Math.random()*.3,c:v.c,r:3+Math.random()*6})}
 if(v.e==='text'){const r=G.R[v.i];if(r)fx.push({x:r.x,y:r.y-124,vx:0,vy:-60,t:.9,txt:v.t})}
 if(v.e==='line'&&G.R[v.a]&&G.R[v.b])fx.push({line:[G.R[v.a],G.R[v.b]],t:.4,x:0,y:0,vx:0,vy:0});
 if(v.e==='ring')fx.push({ring:1,x:v.x,y:v.y,vx:0,vy:0,t:.4});
 if(v.e==='lap'){lapMsg=v.s;SND.win()}
 if(v.e==='shake')shake=12;
 if(v.e==='snd'&&!demo&&SND[v.s]&&(v.l===undefined||v.l===me))SND[v.s]()}}
function effects(dt){time+=dt;shake=Math.max(0,shake-dt*30);
 for(const r of G.R){if(!r.alive)continue;if(r.on&&Math.random()<dt*30)fx.push({x:r.x-r.f*16,y:r.y-12-Math.random()*40,vx:-r.f*120,vy:-20,t:.3,c:'#ffd23d',r:7});if(r.sl&&r.gr&&Math.random()<dt*34)fx.push({x:r.x-r.f*8,y:r.y-3,vx:-r.f*(60+Math.random()*80),vy:-50-Math.random()*60,t:.35,c:'#ffffff',r:5});
  if(r.gr&&!r.wasGr)r.sq=.12;r.wasGr=r.gr;if(r.sq>0)r.sq-=dt}
 for(const f of fx){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.r)f.vy+=500*dt}fx=fx.filter(f=>f.t>0)}

/* ---------- teclas: uma pessoa por aparelho, editáveis ---------- */
const keys={},touch={},ACT={l:'Correr para a esquerda',r:'Correr para a direita',j:'Pular, pulo duplo, pulo na parede',d:'Deslizar (no ar, cai mais rápido)',g:'Gancho (segure para balançar)',i:'Usar o item da caixa'};
const PRE=[{l:['KeyA','ArrowLeft'],r:['KeyD','ArrowRight'],j:['Space','KeyW','ArrowUp'],d:['KeyS','ArrowDown'],g:['KeyJ','KeyF'],i:['KeyK','KeyL','KeyG']},
 {l:['KeyA'],r:['KeyD'],j:['KeyW'],d:['KeyS'],g:['Space'],i:['Digit1','Digit3']}];
const copy=o=>JSON.parse(JSON.stringify(o)),NAMES={Space:'Espaço',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ShiftLeft:'Shift esq.',ShiftRight:'Shift dir.',CapsLock:'Caps Lock'};
let km=0,custom=copy(PRE[0]),labels={},KEY={},wait=null,eat=null;
const bind=()=>km<2?PRE[km]:custom,label=c=>NAMES[c]||labels[c]||c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Num ');
{const o=store('feiraTeclas');if(o){if([0,1,2].includes(o.mode))km=o.mode;for(const a in ACT)if(Array.isArray(o.custom&&o.custom[a]))custom[a]=o.custom[a].filter(c=>typeof c==='string').slice(0,3);const seen=new Set();for(const a in custom)custom[a]=custom[a].filter(c=>!seen.has(c)&&seen.add(c));if(o.labels)for(const c in o.labels)labels[c]=String(o.labels[c]).slice(0,12)}}
function keyUI(t){KEY={};const B=bind();for(const a in ACT)for(const c of B[a])KEY[c]=a;for(const c in keys)keys[c]=false;$('k'+km).checked=true;
 $('khelp').textContent=t||(wait?'Aperte a tecla nova. Esc cancela, Delete remove.':'Clique em uma tecla para trocar. Se ela já estiver em outra ação, muda de lugar.');
 $('ktab').replaceChildren(...Object.keys(ACT).map(a=>{const tr=document.createElement('tr'),n=document.createElement('td'),k=document.createElement('td');n.textContent=ACT[a];
  const btn=(i,text,cls,aria)=>{const b=document.createElement('button');b.type='button';b.id='kb-'+a+i;b.textContent=text;b.className=cls;b.setAttribute('aria-label',aria);b.onclick=()=>{wait=[a,i];keyUI();$('kb-'+a+i).focus()};k.append(b)};
  const on=i=>wait&&wait[0]===a&&wait[1]===i;B[a].forEach((c,i)=>btn(i,on(i)?'Aperte...':label(c),on(i)?'wait':'',ACT[a]+': '+label(c)+', trocar'));
  const i=B[a].length;if(i<3)btn(i,on(i)?'Aperte...':i?'+':'Sem tecla',on(i)?'wait':'add',ACT[a]+': adicionar tecla');tr.append(n,k);return tr}))}
const saveKeys=()=>store('feiraTeclas',{mode:km,custom,labels});
addEventListener('keydown',e=>{if(!wait)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const[a,i]=wait,c=e.code;eat=c;
 if(c==='Escape'){wait=null;return keyUI()}
 if(!c||/^(Control|Alt|Meta|Tab|F\d|ContextMenu)/.test(c))return keyUI('Essa tecla é usada pelo navegador ou pelo sistema. Escolha outra.');
 const B=copy(bind());let t='';
 if(c==='Delete')B[a].splice(i,1);
 else{for(const o in B){const n=B[o].indexOf(c);if(n>=0&&!(o===a&&n===i)){B[o][n]=null;if(o!==a)t=label(c)+' saiu de "'+ACT[o]+'".'}}B[a][i]=c;if(e.key.length===1&&e.key!==' ')labels[c]=e.key.toUpperCase();for(const o in B)B[o]=B[o].filter(Boolean)}
 custom=B;km=2;wait=null;const empty=Object.keys(ACT).filter(o=>!B[o].length).map(o=>ACT[o]);if(empty.length)t+=' Falta tecla para: '+empty.join('; ')+'.';saveKeys();keyUI(t.trim()||'Tecla salva.')},true);
addEventListener('keyup',e=>{if(eat===e.code){eat=null;e.preventDefault()}},true);
addEventListener('pointerdown',e=>{if(wait&&!e.target.closest('#ktab button')){wait=null;keyUI()}});
$('kreset').onclick=()=>{km=0;custom=copy(PRE[0]);wait=null;saveKeys();keyUI('Teclas de volta ao padrão.')};
$('edit').onclick=()=>$('keyhead').scrollIntoView({block:'start'});
keyUI();
function input(){const k={};if(paused||!$('menu').hidden)return k;for(const c in keys)if(keys[c])k[KEY[c]]=true;for(const c in touch)if(touch[c])k[c]=true;return k}

/* ---------- desenho da corrida ---------- */
function fit(){const w=Math.min(VW,Math.round(cv.clientWidth*(devicePixelRatio||1)))||VW;if(Math.abs(cv.width-w)>1){cv.width=w;cv.height=Math.round(w*VH/VW)}}
const sizer=new ResizeObserver(fit);sizer.observe(cv);
function sign(s){const[x,y,a,t]=s,X=x*T,Y=y*T,k=a&&!matchMedia('(pointer:coarse)').matches?label(bind()[a][0]||'?'):'';g.font='600 21px Outfit,sans-serif';const w=Math.max(g.measureText(t).width,70)+32,h=k?84:44;
 const foot=y>19?32*T:16*T;g.fillStyle='#8c7f9e';g.fillRect(X-4,Y+h/2,8,foot-Y-h/2);g.fillStyle='#ffffff';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.roundRect(X-w/2,Y-h/2,w,h,10);g.fill();g.stroke();
 g.fillStyle=INK;g.textAlign='center';g.fillText(t,X,Y-h/2+29);if(k){g.font='700 21px Outfit,sans-serif';const kw=Math.max(38,g.measureText(k).width+22);g.beginPath();g.roundRect(X-kw/2,Y-h/2+39,kw,34,7);g.fill();g.fillStyle='#fff';g.fillText(k,X,Y-h/2+63)}}
function pose(r){const o={run:r.run,v:Math.abs(r.vx)/RUN,t:time+r.n,scale:.98,sway:Math.max(-.5,Math.min(.5,-Math.abs(r.vx)/1500+Math.sin(time*9+r.n)*.05))};
 if(r.stun>0){o.pose='roll';o.mood='ouch'}else if(r.ice>0){o.pose='idle';o.mood='wow';o.t=0}else if(r.sl)o.pose='slide';
 else if(r.hk){o.pose='hook';o.hook=Math.atan2((r.hk.x-r.x)*r.f,r.hk.y-(r.y-58))}else if(!r.gr&&r.wt>.1&&r.vy>-200)o.pose='wall';
 else if(!r.gr)o.pose=r.vy<-40?'up':'fall';else o.pose=Math.abs(r.vx)<40?'idle':'run';
 if(r.on&&r.stun<=0)o.mood='grit';else if(o.pose==='fall'&&r.vy>800)o.mood='wow';return o}
function draw(){fit();const{cam,R,frame,cans,bags,pud,shots,W}=G,K=cv.width/VW;g.setTransform(K,0,0,K,0,0);A.back(g,mapN,cam);
 g.save();g.translate(VW/2-cam.x+(Math.random()-.5)*shake,VH/2-cam.y+(Math.random()-.5)*shake);
 const l=cam.x-VW/2;for(let i=0;i<chunks.length;i++)if((i+1)*1280>l&&i*1280<l+VW)g.drawImage(chunks[i],i*1280,0);
 g.fillStyle=A.GND;if(l<0)g.fillRect(-1200,-1200,1201,3000);if(l+VW>W*T)g.fillRect(W*T-1,-1200,1200,3000);g.fillRect(0,-1200,80,1201);g.fillRect((W-2)*T,-1200,80,1201);if(cam.y<VH/2)g.fillRect(0,-1200,W*T,960);
 for(const s of G.M.signs)if(Math.abs(s[0]*T-cam.x)<VW/2+200)sign(s);
 for(const c of cans)if(c.t<=0)for(const[x,y]of[[-16,0],[1,0],[-8,-21]]){g.fillStyle=INK;g.fillRect(c.x+x-2,c.y+y-22,19,22);g.fillStyle='#e8eef1';g.fillRect(c.x+x,c.y+y-20,15,18);g.fillStyle='#ff6357';g.fillRect(c.x+x,c.y+y-15,15,8)}
 for(const p of pud){g.fillStyle=INK;g.beginPath();g.ellipse(p.x,p.y+1,54,12,0,0,7);g.fill();g.fillStyle='#a34a12';g.beginPath();g.ellipse(p.x,p.y,50,9,0,0,7);g.fill();g.fillStyle='#e58a3c';g.beginPath();g.ellipse(p.x-12,p.y-2,22,3.4,0,0,7);g.fill()}
 for(const c of bags){if(c.t>.35)continue;g.save();g.translate(c.x,c.y+Math.sin(time*3.4+c.x)*5);A.mystery(g,c.t>0?1-c.t/.35:1,Math.sin(time*2.2+c.x)*.1);g.restore()}
 const order=me>=0?[...R.filter(r=>r.n!==me),R[me]]:R;
 for(const r of order){if(!r||!r.alive)continue;g.save();if(r.ox)g.translate(r.ox,r.oy);
  if(r.hk||r.ht>0){const h=r.hk||{x:r.hx,y:r.hy},ax=r.x+r.f*19,ay=r.y-74;for(const[w,c]of[[7,INK],[3.4,'#ffffff']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.lineTo(h.x,h.y);g.stroke()}g.fillStyle='#ff6357';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(h.x,h.y,7,0,7);g.fill();g.stroke()}
  if(r.cof>0){g.fillStyle='#ffd23d66';g.beginPath();g.arc(r.x,r.y-40,58,0,7);g.fill()}
  g.save();g.translate(r.x,r.y);g.scale(r.f,1);if(r.imm>0&&r.stun<=0&&r.ice<=0&&Math.floor(time*14)%2)g.globalAlpha=.6;if(r.stun>0){g.translate(0,-36);g.rotate(-time*13);g.translate(0,36)}if(r.sq>0)g.scale(1+r.sq*1.3,1-r.sq*1.6);A.runner(g,r.c,pose(r));g.restore();
  if(r.ice>0){g.fillStyle='#9fecffb0';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.roundRect(r.x-31,r.y-92,62,94,8);g.fill();g.stroke()}
  if(!demo&&r.n===me){g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=3;g.lineJoin='round';g.beginPath();g.moveTo(r.x-11,r.y-122);g.lineTo(r.x+11,r.y-122);g.lineTo(r.x,r.y-108);g.closePath();g.stroke();g.fill()}
  else if(!demo&&r.h){g.font='600 18px Outfit,sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle=INK;g.lineJoin='round';g.strokeText(r.name,r.x,r.y-110);g.fillStyle='#fff';g.fillText(r.name,r.x,r.y-110)}
  g.restore()}
 for(const s of shots){g.save();g.translate(s.x,s.y);g.rotate(Math.atan2(s.vy,s.vx));A.item(g,'caroco');g.restore()}
 for(const f of fx){g.globalAlpha=Math.min(1,f.t*3);if(f.txt){g.font='700 24px Outfit,sans-serif';g.textAlign='center';g.lineWidth=6;g.lineJoin='round';g.strokeStyle=INK;g.strokeText(f.txt,f.x,f.y);g.fillStyle='#fff';g.fillText(f.txt,f.x,f.y)}else if(f.ring){g.strokeStyle='#22b07d';g.lineWidth=12;g.beginPath();g.arc(f.x,f.y,340*(1-f.t/.4)+10,0,7);g.stroke()}else if(f.line){for(const[w,c]of[[8,INK],[4,'#ff6b7f']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(f.line[0].x,f.line[0].y-34);g.lineTo(f.line[1].x,f.line[1].y-34);g.stroke()}}else{g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,Math.max(.5,f.r*Math.min(1,f.t*3)),0,7);g.fill()}}
 g.globalAlpha=1;g.restore();
 const w=VW*frame,h=VH*frame,x=(VW-w)/2,y=(VH-h)/2;
 if(frame<1){g.fillStyle=INK;g.fillRect(0,0,VW,y);g.fillRect(0,y+h,VW,y);g.fillRect(0,y,x,h);g.fillRect(x+w,y,x,h);g.lineWidth=8;g.strokeStyle='#ff6357';g.strokeRect(x,y,w,h)}
 // quem está saindo da tela aparece na borda, para dar tempo de reagir
 if(!demo)for(const r of R){if(!r.alive)continue;const X=r.x-cam.x+VW/2,Y=r.y-34-cam.y+VH/2;if(X>x-10&&X<x+w+10&&Y>y-10&&Y<y+h+10)continue;const px=Math.max(x+44,Math.min(x+w-44,X)),py=Math.max(y+(frame<1?44:130),Math.min(y+h-44,Y));g.save();g.translate(px,py);g.fillStyle=CH[r.c][1];g.strokeStyle=Math.floor(time*8)%2?'#ff6357':'#fff';g.lineWidth=6;g.beginPath();g.arc(0,0,30,0,7);g.fill();g.stroke();const a=Math.atan2(Y-py,X-px);g.rotate(a);g.fillStyle='#fff';g.beginPath();g.moveTo(48,0);g.lineTo(35,-10);g.lineTo(35,10);g.fill();g.rotate(-a);A.fruit(g,r.c,12,13,'wow');g.restore()}}

/* ---------- placar, avisos e menus sobre a tela ---------- */
const TROPHY='<path d="M6 2h12v3h4v3c0 3-2 5-5 5.4A6 6 0 0 1 13 16.9V19h4v3H7v-3h4v-2.1A6 6 0 0 1 7 13.4C4 13 2 11 2 8V5h4zm0 5H4v1c0 1.500.8 2.600 2 3zm12 0v4c1.200-.4 2-1.500 2-3V7z"/>';
let hudKey='',state=[];
function face(c,n,s=1){const q=c.getContext('2d');c.width=c.height=88;q.translate(44,50);q.scale(2.2*s,2.2*s);A.fruit(q,n,11,12.5,'go')}
function hud(){const R=G.R,key=R.map(r=>r.c+r.name).join('|')+me+demo;if(key!==hudKey){hudKey=key;state=[];$('hud').innerHTML=demo?'':R.map(r=>`<div class="pl${r.n===me?' me':''}" style="--c:${CH[r.c][1]}"><canvas class="face"></canvas><div><b>${esc(r.name)}</b>${G.train?'':[0,1,2].map(()=>`<svg viewBox="0 0 24 24">${TROPHY}</svg>`).join('')}</div><canvas class="slot empty" width="80" height="80"></canvas></div>`).join('');if(!demo)$('hud').querySelectorAll('.face').forEach((c,i)=>face(c,R[i].c,.8))}
 if(demo)return;R.forEach((r,i)=>{const s=[r.it,r.pts,r.alive].join();if(state[i]===s)return;state[i]=s;const e=$('hud').children[i];if(!e)return;e.classList.toggle('out',!r.alive);e.querySelectorAll('svg').forEach((t,j)=>t.classList.toggle('on',j<r.pts));const c=e.querySelector('.slot'),q=c.getContext('2d');c.classList.toggle('empty',!r.it);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,80,80);if(r.it){q.translate(40,40);q.scale(1.8,1.8);A.item(q,r.it)}})}
let bigKey='';
function big(t='',s='',num=false){const k=t+'|'+s+num;if(k===bigKey)return;bigKey=k;const e=$('big');e.hidden=!t;e.className='';if(!t)return;e.children[0].textContent=t;e.children[1].textContent=s;if(num){void e.offsetWidth;e.className='n'}}
const tip=t=>{const e=$('tip');if(e.hidden!==!t)e.hidden=!t;if(e.textContent!==t)e.textContent=t};
let grey=-1,hintT=0;
function overlay(){const{phase,pt,rt}=G,m=G.R[me];
 // contagem: começa em preto e branco, chega a 75% da cor e fica 100% na largada
 const v=!demo&&phase==='count'?Math.round((1-.75*Math.min(1,Math.max(0,1-pt/3)))*50)/50:0;if(v!==grey){grey=v;cv.style.filter=v?`grayscale(${v})`:''}
 if(!$('menu').hidden||demo){big();return tip('')}
 if(phase==='count')big(String(Math.max(1,Math.ceil(pt))),'',true);
 else if(phase==='run'&&rt<.7)big('Já!');
 else if(phase==='run'&&!G.train&&rt>SHRINK&&rt<SHRINK+2)big('A tela está fechando');
 else if(phase==='end'&&G.R[G.win])big(G.win===me?'Você venceu a rodada':G.R[G.win].name+' venceu a rodada');
 else if(lapMsg){big(lapMsg.toFixed(1)+' s','Volta completa');hintT+=1/60;if(hintT>1.6){lapMsg=null;hintT=0}}
 else big();
 if(G.train)tip('Volta '+G.lap.toFixed(1)+' s'+(G.best?'   Melhor '+G.best.toFixed(1)+' s':''));
 else if(m&&!m.alive&&phase==='run')tip(online?'Você saiu. Assistindo ao resto da rodada':fast?'Acelerando...':'Você saiu. Aperte qualquer tecla para acelerar');
 else if(online&&me<0)tip('Partida em andamento. Você entra na próxima');else tip('')}
let winC=-1;
function showMenu(kind){const e=$('menu');for(const c in keys)keys[c]=false;e.hidden=false;winC=-1;
 if(kind==='pause'){e.innerHTML='<h2>Pausado</h2><div><button type="button" class="go" data-a="resume">Continuar</button><button type="button" data-a="again">Recomeçar</button><button type="button" data-a="menu">Menu</button></div>'}
 else{const R=G.R.slice().sort((a,b)=>b.pts-a.pts);winC=R[0].c;const host=!room||room.host===room.me;
  e.innerHTML=`<canvas width="360" height="360"></canvas><h2>${R[0].n===me?'Você venceu':esc(R[0].name)+' venceu'}</h2><ol>${R.map(r=>`<li><i style="--c:${CH[r.c][1]}"></i>${esc(r.name)} ${r.pts}</li>`).join('')}</ol><div><button type="button" class="go" data-a="again" ${host?'':'disabled'}>${host?'Jogar de novo':'Aguardando o anfitrião'}</button><button type="button" data-a="menu">Menu</button></div>`}
 const b=e.querySelector('button:not(:disabled)');if(b)b.focus({preventScroll:true})}
const hideMenu=()=>{$('menu').hidden=true;paused=false};
$('menu').onclick=e=>{const a=e.target.dataset.a;if(!a)return;
 if(a==='resume')return hideMenu();
 if(a==='again'){if(room){if(room.host===room.me&&!room.playing)net({t:'go'});return}hideMenu();return start()}
 if(a==='menu'){hideMenu();if(document.fullscreenElement)document.exitFullscreen();attract();ui();$('setup').scrollIntoView({block:'start'})}};
const pause=()=>{if(!demo&&!online&&G.phase!=='over'&&$('menu').hidden){paused=true;showMenu('pause')}};

/* ---------- partidas ---------- */
const val=n=>{const e=document.querySelector(`[name=${n}]:checked`);return e?e.value:null},num=n=>+val(n);
function open(cfg){G=FeiraSim.create(cfg);mapN=cfg.map;fx=[];fast=false;lapMsg=null;if(painted!==cfg.map){painted=cfg.map;chunks=A.track(G,cfg.map)}hud()}
const cast=()=>{const c=num('ch');return[c,...CH.map((_,i)=>i).filter(i=>i!==c).sort(()=>Math.random()-.5)].slice(0,4)};
function attract(){demo=true;online=false;me=-1;hideMenu();open({map:num('map'),dif:2,demo:true,slots:cast().map(c=>({c,name:CH[c][0],h:0}))})}
function start(){demo=false;online=false;me=0;hideMenu();const train=val('mode')==='train';open({map:num('map'),dif:num('dif'),train,slots:(train?[num('ch')]:cast()).map((c,i)=>({c,name:i?CH[c][0]:'Você',h:!i}))})}
function advance(){if(paused||!G)return;
 if(G.phase==='over'){if($('menu').hidden&&!demo)showMenu('over');if(H&&H.sim)H.step();return}
 if(online==='host')return H.step();
 if(!online){if(me>=0)G.R[me].k=input();G.tick();play(G.ev);G.ev=[];if(G.phase==='count')fast=false;return}
 // convidado: anda na frente do anfitrião com as próprias teclas; a correção vem em snap()
 if(!G.predict)return;
 if(me>=0){const k=pack(input());pend.push([seq,k]);G.R[me].k=unpack(k);if(++seq-sent>=2){net({t:'in',s:sent,k:pend.slice(sent-seq).map(p=>p[1])});sent=seq}}
 G.quiet=false;G.tick();play(G.ev.filter(v=>v.l===me));G.ev=[]}
let pend=[],seq=0,sent=0;
function snap(m){const was=G.R.map(r=>[r.x+(r.ox||0),r.y+(r.oy||0)]),cx=G.cam.x,cy=G.cam.y,first=!G.predict;
 G.predict=true;G.load(m.s);pend=pend.filter(p=>p[0]>m.a);if(pend.length>45)pend=pend.slice(-45);G.quiet=true;
 for(const p of pend){if(me>=0)G.R[me].k=unpack(p[1]);G.tick()}G.ev=[];
 if(!first){G.R.forEach((r,i)=>{r.ox=was[i][0]-r.x;r.oy=was[i][1]-r.y;if(Math.hypot(r.ox,r.oy)>260)r.ox=r.oy=0});if(Math.hypot(cx-G.cam.x,cy-G.cam.y)<260){G.cam.x+=(cx-G.cam.x)*.8;G.cam.y+=(cy-G.cam.y)*.8}}
 play(m.e||[],true)}

/* ---------- online ----------
   Dois caminhos, as mesmas mensagens: servidor próprio (WebSocket, server.js) ou a sala ao vivo da página no Claude (RM),
   em que o navegador de quem criou a sala é o anfitrião e manda na partida. */
let ws=null,RM=null,canNet='',room=null,H=null,P=null;
const say=t=>{$('say').textContent=t},check=(n,v)=>{const e=document.querySelector(`[name=${n}][value="${v}"]`);if(e)e.checked=true},who=()=>({name:clean($('name').value)||'Visitante',c:num('ch')});
const int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
function got(m){
 if(m.t==='err'){say(m.m);drop();ui()}
 if(m.t==='room'){const was=room;room=m;if(!was)say('');check('map',m.map);check('dif',m.dif);$('fill').checked=m.bots;const mine=m.players.find(p=>p.id===m.me);if(mine)check('ch',mine.c);
  try{history.replaceState(null,'','#sala-'+m.code)}catch(e){location.hash='sala-'+m.code}
  if(!m.playing){online=false;if(!demo&&G.phase==='over')showMenu('over');else if(!demo||!was)attract()}ui()}
 if(m.t==='start'){demo=false;online=H?'host':'guest';me=m.you;pend=[];seq=sent=0;hideMenu();if(!H)open({map:m.map,dif:m.dif,slots:m.slots});ui();$('stage').scrollIntoView({block:'center'})}
 if(m.t==='s'&&online==='guest')try{snap(m)}catch(e){console.error(e)}}
const net=o=>{if(H)return H.on(o);if(P)return P.send(o);if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))};
function drop(){const q=ws;ws=null;if(q)q.close();if(H){H.close();H=null}if(P){P.close();P=null}const had=room;room=null;try{history.replaceState(null,'','#')}catch(e){}if(had||online)attract()}
function wsOpen(first){const s=ws=new WebSocket(location.href.replace(/^http/,'ws').replace(/[#?].*$/,''));let ok=false;
 s.onopen=()=>{ok=true;say('');s.send(JSON.stringify(first))};s.onmessage=e=>{if(ws===s)got(JSON.parse(e.data))};
 s.onclose=()=>{if(ws!==s)return;ws=null;drop();say(ok?'A conexão caiu. Entre de novo na sala.':'Não consegui conectar ao servidor.');ui()}}
const roomName=c=>'feira-'+c.toLowerCase();
async function hostOpen(w){const L='BCDFGHJKLMNPQRSTVWXZ',code=Array.from({length:4},()=>L[Math.random()*L.length|0]).join(''),ch=await RM.join(roomName(code));
 const h={guests:[],map:num('map'),dif:num('dif'),bots:$('fill').checked,id:Date.now()%1e7,sim:null,slots:[],evs:[],evn:0,n:0,over:0,name:w.name,c:w.c};
 const free=(want,not)=>{const used=[h,...h.guests].filter(p=>p!==not).map(p=>p.c);return used.includes(want)?CH.findIndex((_,i)=>!used.includes(i)):want};
 const lobby=()=>{ch.presence({h:{v:2,map:h.map,dif:h.dif,bots:h.bots,id:h.id,on:!!h.sim,pl:[['host',h.name,h.c],...h.guests.map(p=>[p.id,p.name,p.c])],sl:h.sim?h.slots.map(s=>[s.c,s.name,s.h?1:0]):[],who:h.sim?h.seat:[]}}).catch(()=>{});
  got({t:'room',code,me:'host',host:'host',playing:!!h.sim,map:h.map,dif:h.dif,bots:h.bots,players:[{id:'host',name:h.name,c:h.c},...h.guests.map(p=>({id:p.id,name:p.name,c:p.c}))]})};
 const off=ch.onPeers(({peers,left})=>{let change=false;
  for(const p of left){const i=h.guests.findIndex(q=>q.id===p.peer);if(i>=0){const q=h.guests.splice(i,1)[0];if(h.sim&&q.slot>=0)h.sim.R[q.slot].h=false;change=true}} // quem cai vira bot
  for(const p of peers){if(p.sameTab||typeof p.presence.n!=='string')continue;let q=h.guests.find(q=>q.id===p.peer);const c=int(p.presence.c,0,CH.length-1,0),name=clean(p.presence.n)||'Visitante';
   if(!q){if(h.guests.length>=3)continue;q={id:p.peer,name,want:c,c:0,slot:-1,...queue()};q.c=free(c,q);h.guests.push(q);change=true}
   else if(!h.sim&&(q.want!==c||q.name!==name)){q.want=c;q.name=name;q.c=free(c,q);change=true}
   const I=p.presence.in;if(h.sim&&q.slot>=0&&I&&I.g===h.id&&Array.isArray(I.k)&&Number.isInteger(I.s))feed(q,I.s,I.k.slice(0,24))}
  if(change)lobby()},()=>{if(H===h){drop();say('A conexão da sala caiu.');ui()}});
 h.on=o=>{if(o.t==='cfg'&&!h.sim){h.map=o.map;h.dif=o.dif;h.bots=o.bots;lobby()}
  if(o.t==='ch'&&!h.sim){h.name=o.name;h.c=free(o.c,h);lobby()}
  if(o.t==='go'&&!h.sim){h.id++;const ps=[h,...h.guests];h.seat=ps.map(p=>p.id===h.id?'host':p.id);h.slots=ps.map((p,i)=>{p.slot=i;if(p!==h)Object.assign(p,queue());return{c:p.c,name:p.name,h:1}});
   const used=ps.map(p=>p.c);if(h.bots||ps.length<2)for(let c=0;c<CH.length&&h.slots.length<4;c++)if(!used.includes(c))h.slots.push({c,name:CH[c][0]+' (bot)',h:0});
   open({map:h.map,dif:h.dif,slots:h.slots});h.sim=G;h.evs=[];h.over=0;lobby();got({t:'start',you:0})}};
 const post=()=>ch.presence({s:h.sim.save(),n:h.n,a:h.slots.map((_,i)=>{const p=h.guests.find(p=>p.slot===i);return p?p.ack:-1}),e:h.evs}).catch(()=>{});
 h.step=()=>{if(h.sim.phase==='over'){h.n++;if(h.over%10===0)post();if(++h.over>120){h.sim=null;for(const p of h.guests)p.slot=-1;lobby()}return}
  h.sim.R[0].k=input();for(const p of h.guests)if(p.slot>=0)h.sim.R[p.slot].k=unpack(take(p));h.sim.tick();play(h.sim.ev);
  for(const v of h.sim.ev)h.evs.push({...v,q:++h.evn,at:h.n});h.sim.ev=[];if(++h.n%2)return;
  h.evs=h.evs.filter(v=>h.n-v.at<24).slice(-14);while(JSON.stringify(h.evs).length>1500)h.evs.shift();
  post()};
 h.close=()=>{off();ch.leave().catch(()=>{})};H=h;h.lobby=lobby;lobby()}
async function guestOpen(code,w){const ch=await RM.join(roomName(code)),t0=Date.now(),p={g:0,buf:[],from:0};let hostId='',myId='',last=null,hk='',n=-1,evq=0,playing=false,miss=0;
 ch.presence({n:w.name,c:w.c}).catch(()=>{});
 const look=()=>{if(P!==p)return;const peers=ch.peers(),mine=peers.find(q=>q.sameTab);if(mine)myId=mine.peer;const h=hostId?peers.find(q=>q.peer===hostId):peers.find(q=>!q.sameTab&&q.presence.h&&q.presence.h.v===2);
  if(!h||!h.presence.h){if(hostId?++miss>4:Date.now()-t0>7000)got({t:'err',m:hostId?'O anfitrião saiu e a sala fechou.':'Não achei essa sala. Confira o código e se o anfitrião está com o jogo aberto.'});return}
  miss=0;hostId=h.peer;if(h===last||!myId)return;last=h;const d=h.presence,L=d.h,k=JSON.stringify(L);
  if(k!==hk){if(!Array.isArray(L.pl)||!Array.isArray(L.sl)||!Array.isArray(L.who))return;const pl=L.pl.slice(0,4).map(a=>({id:String(a[0]),name:clean(a[1]),c:int(a[2],0,CH.length-1,0)})),map=int(L.map,0,MAPS.length-1,0),dif=int(L.dif,0,2,0);
   if(!pl.some(q=>q.id===myId)){if(pl.length>=4)return got({t:'err',m:'Essa sala já tem 4 pessoas.'});return}hk=k;
   got({t:'room',code,me:myId,host:'host',playing:!!L.on,map,dif,bots:!!L.bots,players:pl});
   if(L.on&&p.g!==L.id){p.g=L.id;n=-1;evq=0;p.buf=[];playing=true;got({t:'start',map,dif,slots:L.sl.slice(0,4).map(s=>({c:int(s[0],0,CH.length-1,0),name:clean(s[1]).slice(0,20)||'Bot',h:s[2]})),you:L.who.indexOf(myId)})}}
  if(playing&&d.s&&d.n!==n&&Array.isArray(d.a)){n=d.n;const e=(Array.isArray(d.e)?d.e:[]).filter(v=>v&&v.q>evq);for(const v of e)evq=Math.max(evq,v.q);got({t:'s',s:d.s,a:int(d.a[me],-1,1e9,-1),e})}};
 const off=ch.onPeers(look,()=>got({t:'err',m:'A conexão da sala caiu.'})),iv=setInterval(look,500);
 p.send=o=>{if(o.t==='in'){p.buf.push(...o.k);p.from=o.s+o.k.length;if(p.buf.length>20)p.buf=p.buf.slice(-20);ch.presence({in:{g:p.g,s:p.from-p.buf.length,k:p.buf}}).catch(()=>{})}if(o.t==='ch')ch.presence({n:o.name,c:o.c}).catch(()=>{})};
 p.close=()=>{off();clearInterval(iv);ch.leave().catch(()=>{})};P=p;look()}
async function connect(o){say('Conectando...');try{if(canNet==='ws')wsOpen(o);else if(o.t==='new')await hostOpen(o);else await guestOpen(o.code,o)}catch(e){say(e&&e.code==='not_permitted'?'Esta conta não pode entrar em salas aqui.':'Não consegui conectar. Tente de novo.')}ui()}
// Com a aba escondida o navegador para de desenhar; este relógio mantém viva a partida de quem é anfitrião.
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'],{type:'text/javascript'})));w.onmessage=()=>{if(document.hidden&&H&&H.sim)run()}}catch(e){}

/* ---------- menu ---------- */
const F=$('setup');
$('chars').innerHTML=CH.map((c,i)=>`<label><input type="radio" name="ch" id="ch${i}" value="${i}" ${i?'':'checked'}><span><canvas width="200" height="200"></canvas>${c[0]}</span></label>`).join('');
$('maps').innerHTML=MAPS.map((m,i)=>`<label><input type="radio" name="map" id="m${i}" value="${i}" ${i?'':'checked'}><span>${m.name} <small>${m.tag}</small></span></label>`).join('');
$('items').innerHTML=ITK.map(k=>`<div><canvas width="120" height="120"></canvas><dt>${IT[k][0]}</dt><dd>${IT[k][1]}</dd></div>`).join('');
document.querySelectorAll('#items canvas').forEach((c,i)=>{const q=c.getContext('2d');q.translate(60,60);q.scale(2.5,2.5);A.item(q,ITK[i])});
const cards=[...document.querySelectorAll('#chars canvas')];
function card(i,run){const q=cards[i].getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,200,200);q.translate(100,190);A.runner(q,i,{pose:run?'run':'idle',run:time*15,v:.9,t:time,scale:1.95,sway:run?-.2:0})}
{const o=store('feira2')||{};for(const n of['ch','map','dif'])if(o[n]!=null)check(n,+o[n]);$('name').value=clean(o.name);if(o.fs===false)$('fs').checked=false}
const save=()=>store('feira2',{ch:num('ch'),map:num('map'),dif:num('dif'),name:$('name').value,fs:$('fs').checked});
function ui(){mode=val('mode');const isNet=mode==='net',host=!room||room.host===room.me;
 $('net').hidden=!isNet;$('nonet').hidden=!!canNet;$('entry').hidden=!canNet||!!room;$('lobby').hidden=!room;$('bots').hidden=!room;$('fbots').hidden=mode==='train';$('invite').hidden=canNet!=='rm'||!host;
 F.querySelectorAll('[name=map],[name=dif],#fill').forEach(e=>e.disabled=isNet&&!!room&&(!host||room.playing));
 const go=$('go');go.disabled=false;
 if(!isNet)go.textContent=mode==='train'?'Treinar':'Correr';else if(!canNet){go.textContent='Criar sala';go.disabled=true}
 else if(!room)go.textContent='Criar sala';else if(room.playing){go.textContent='Em jogo';go.disabled=true}else if(host)go.textContent='Começar';else{go.textContent='Aguarde o anfitrião';go.disabled=true}
 if(room){$('code').textContent=room.code;$('who').innerHTML=[0,1,2,3].map(i=>{const p=room.players[i];return p?`<li style="--c:${CH[p.c][1]}">${esc(p.name)}<small>${CH[p.c][0]}${p.id===room.host?', anfitrião':''}${p.id===room.me?', você':''}</small></li>`:`<li>Vaga livre<small>${room.bots?'entra um bot':'ninguém entra'}</small></li>`}).join('')}
 for(let i=0;i<cards.length;i++)card(i,false)}
F.onchange=e=>{const n=e.target.name,id=e.target.id;
 if(n==='keys'){km=+e.target.value;wait=null;saveKeys();return keyUI()}
 save();if(id==='fs')return ui();
 if(n==='mode'){say('');if(room)drop();if(demo)attract();return ui()}
 if(id==='join')return;
 if(room){if(n==='ch'||id==='name')net({t:'ch',...who()});else net({t:'cfg',map:num('map'),dif:num('dif'),bots:$('fill').checked})}else if(demo&&id!=='name')attract();ui()};
const enter=()=>{const c=$('join').value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c))return say('O código da sala tem 4 letras.');save();sound();connect({t:'join',code:c,...who()})};
$('enter').onclick=enter;for(const i of['join','name'])$(i).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(i==='join')enter()}};
$('leave').onclick=()=>{drop();say('');ui()};
$('copy').onclick=()=>{const u=(canNet==='ws'?location.href.split('#')[0]:PAGE)+'#sala-'+room.code,f=()=>say('Copie este link: '+u);try{navigator.clipboard.writeText(u).then(()=>say('Link copiado. Mande para os amigos.'),f)}catch(e){f()}};
F.onsubmit=e=>{e.preventDefault();save();sound();$('go').blur();if(mode==='net'){if(!canNet)return;if(!room)return connect({t:'new',...who()});if($('fs').checked)goFull();return net({t:'go'})}if($('fs').checked)goFull();start();ui();$('stage').scrollIntoView({block:'center'})};

/* ---------- entrada ---------- */
const canSkip=()=>!demo&&!online&&!paused&&me>=0&&G.R[me]&&!G.R[me].alive&&(G.phase==='run'||G.phase==='end');
addEventListener('keydown',e=>{if(demo||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target.closest?e.target.closest('form,.top,#how button,#menu'):null;
 if(e.code==='Escape'){if(paused)hideMenu();else pause();return}if(t)return;
 if(canSkip()&&!e.repeat){fast=true;e.preventDefault();return}
 if(KEY[e.code]){e.preventDefault();keys[e.code]=true}});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let wasFull=false;document.addEventListener('fullscreenchange',()=>{const f=!!document.fullscreenElement;$('full').textContent=f?'Sair da tela cheia':'Tela cheia';if(wasFull&&!f)pause();wasFull=f});
$('view').addEventListener('pointerdown',()=>{if(canSkip())fast=true});
document.querySelectorAll('#touch button').forEach(b=>{const s=v=>e=>{e.preventDefault();if(v&&canSkip()){fast=true;return}touch[b.dataset.k]=v;b.classList.toggle('on',v)};b.onpointerdown=s(true);b.onpointerup=b.onpointercancel=b.onpointerleave=s(false);b.oncontextmenu=e=>e.preventDefault()});

/* ---------- início ---------- */
attract();ui();
function ready(kind){canNet=kind;const m=/^#sala-([A-Za-z]{4})$/.exec(location.hash);if(m&&!room){check('mode','net');$('join').value=m[1].toUpperCase();say('Escolha seu nome e sua fruta e aperte Entrar.')}ui()}
(async()=>{try{const r=await fetch('online.json');const o=r.ok?await r.json():null;if(o&&o.feira)return ready('ws')}catch(e){}
 try{RM=window.claude&&window.claude.use?await window.claude.use('room'):null}catch(e){}
 if(RM)return ready('rm');
 $('nonet').textContent=window.claude?'O online não conectou. Entre na sua conta Claude e confira se quem criou o jogo convidou você no compartilhar da página. Contra bots e treino funcionam normalmente.':'O online precisa do servidor do jogo, que não está rodando neste endereço. Contra bots e treino funcionam normalmente.'})();
let last=performance.now(),acc=0,ht=0;
function run(){const t=performance.now(),d=Math.min(.1,Math.max(0,(t-last)/1000));last=t;acc+=d*(fast?5:1);let n=0;while(acc>=DT&&n++<40){advance();acc-=DT}if(acc>=DT)acc=0;return d}
function loop(){const d=run();if(G){const q=Math.exp(-14*d);for(const r of G.R)if(r.ox||r.oy){r.ox*=q;r.oy*=q}
  if(!paused)effects(d);music(d);overlay();ht+=d;if(ht>.08){ht=0;hud()}draw();
  if(winC>=0){const c=$('menu').querySelector('canvas');if(c){const q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,360,360);q.translate(180,345);A.runner(q,winC,{pose:'win',t:performance.now()/1000,scale:3.3})}}
  if(demo&&scrollY+innerHeight>$('chars').offsetTop)card(num('ch'),true)}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.feira={get G(){return G},get me(){return me},get online(){return online},get pend(){return pend.length},get fast(){return fast},keys};
}
