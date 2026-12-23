// Bicho Solto: tela, som, teclas, menus e partidas (bots, treino e online).
{
const $=i=>document.getElementById(i),S=BichoSim,A=BichoArte,N=BichoRede,{CH,ITK,MAPS,T,VW,VH,DT,RUN,SHRINK,pack,unpack,queue,feed,take}=S,INK=A.INK;
const SITE='https://feira-em-fuga.onrender.com'; // onde o online funciona quando a página é aberta sem servidor
const cv=$('c'),g=cv.getContext('2d'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),clean=(s,n=12)=>String(s||'').replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,n);
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage[k]||'null');localStorage[k]=JSON.stringify(v)}catch(e){return null}},lerp=(a,b,k)=>a+(b-a)*k;
const P=Object.assign({c:0,map:0,bots:3,dif:0,name:'',vm:55,vs:80,fs:true,shake:true,ping:true,conn:'p2p'},store('bicho')||{});P.c=CH[P.c]?P.c:0;P.map=MAPS[P.map]?P.map:0;const save=()=>store('bicho',P);
let G=null,demo=true,online='',me=-1,chunks=null,painted=-1,mapN=0,fast=false,paused=false,scr='home',stack=[];

/* ---------- som: tudo sintetizado aqui ---------- */
let AC,mt=0,ms=0;
function tone(f,d,ty='triangle',v=.05,to=f,w=0,music){const k=(music?P.vm:P.vs)/60;if(!AC||!k||fast)return;const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime+w;o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);a.gain.setValueAtTime(v*k,t);a.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(a).connect(AC.destination);o.start(t);o.stop(t+d)}
const BASS=[98,0,98,0,0,98,0,117,131,0,131,0,0,131,0,117],LEAD=[392,0,0,466,0,523,0,0,466,0,392,0,349,0,392,0,0,0,523,0,587,0,523,466,0,392,0,466,0,0,349,0];
function music(dt){if(!AC||!P.vm||demo||paused||!G||G.phase==='over')return;mt-=dt*(G.phase==='slow'?.35:1);if(mt<0){mt+=.128;const b=BASS[ms%16],l=LEAD[ms%32];if(b)tone(b,.16,'triangle',.08,b,0,1);if(l)tone(l,.09,'triangle',.02,l,0,1);if(ms%4===2)tone(5200,.03,'square',.004,3000,0,1);if(ms%8===4)tone(190,.08,'triangle',.05,70,0,1);ms++}}
const SND={jump:()=>tone(330,.12,'triangle',.07,600),wall:()=>tone(390,.12,'triangle',.07,700),dbl:()=>tone(440,.12,'triangle',.07,800),hook:()=>tone(700,.08,'triangle',.08,1100),miss:()=>tone(260,.07,'triangle',.04,200),slide:()=>tone(900,.16,'sawtooth',.012,200),land:()=>tone(120,.07,'sine',.1,60),bag:()=>{tone(660,.09,'triangle',.07,990);tone(990,.12,'triangle',.07,1320,.08)},can:()=>{tone(240,.12,'square',.05,70);tone(160,.16,'square',.04,50,.05)},hurt:()=>tone(300,.25,'sawtooth',.05,70),use:()=>tone(520,.16,'sawtooth',.03,240),out:()=>tone(200,.4,'sawtooth',.07,40),count:()=>tone(440,.18,'triangle',.1),go:()=>tone(880,.35,'triangle',.12),slow:()=>{tone(420,1.3,'triangle',.12,60);tone(90,1.3,'sine',.14,40)},win:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.2,'triangle',.08,f,i*.1)),boom:()=>{tone(150,.45,'sawtooth',.1,30);tone(900,.12,'square',.03,90)},roar:()=>{tone(110,.4,'sine',.2,34);tone(420,.18,'square',.04,80)},shield:()=>{tone(1500,.16,'triangle',.08,700);tone(2300,.22,'triangle',.05,500,.03)},gun:()=>{tone(240,.42,'triangle',.09,980);tone(1500,.4,'sawtooth',.012,3200)},ice:()=>{tone(2600,.35,'sawtooth',.02,500);tone(1400,.3,'triangle',.05,2600)},frost:()=>[1900,2500,3100].forEach((f,i)=>tone(f,.14,'triangle',.05,f*1.2,i*.04))};
function sound(){try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume()}catch(x){}}
const goFull=()=>{try{const p=$('stage').requestFullscreen();if(p)p.catch(()=>{})}catch(e){}};

/* ---------- efeitos ---------- */
let fx=[],shake=0,time=0,lapMsg=null;
const spark=(x,y,vx,vy,t,c,r,o)=>{if(fx.length<420)fx.push({x,y,vx,vy,t,c,r,a:Math.random()*7,...o})};
function play(list,skipLocal){for(const v of list){if(!v||(skipLocal&&v.l===me))continue;const r=G.R[v.i];
 if(v.e==='puff')for(let i=0;i<Math.min(40,v.n);i++){const a=Math.random()*7,s=v.v*(.3+Math.random());spark(v.x,v.y,Math.cos(a)*s,Math.sin(a)*s-80,.4+Math.random()*.3,v.c,3+Math.random()*6)}
 if(v.e==='text'&&r)fx.push({x:r.x,y:r.y-112,vx:0,vy:-60,t:.9,txt:v.t});
 if(v.e==='line'&&G.R[v.a]&&G.R[v.b])fx.push({arrow:[G.R[v.a],G.R[v.b]],t:.55,x:0,y:0,vx:0,vy:0});
 if(v.e==='roar'&&r){fx.push({roar:r,x:v.x,y:v.y,vx:0,vy:0,t:.6});SND.roar()}
 if(v.e==='boom'){fx.push({boom:1,x:v.x,y:v.y,vx:0,vy:0,t:.5});for(let i=0;i<16;i++){const a=i*.4,s=200+Math.random()*320;spark(v.x,v.y,Math.cos(a)*s,Math.sin(a)*s,.5+Math.random()*.3,i%3?'#3a3448':'#ff9326',5+Math.random()*8)}if(!demo)SND.boom()}
 if(v.e==='gun'){const q=G.M.guns[v.j];if(q){rec[v.j]=time+.35;for(let i=0;i<12;i++)spark(q[0]*T+q[2]*(20+i*14),q[1]*T-20-i*18,q[3]*q[2]*.7,q[4]*.6,.35,'#ffffff',4+Math.random()*4,{still:1})}}
 if(v.e==='shield'&&r){for(let i=0;i<12;i++){const a=i*PI2/12;spark(r.x+Math.cos(a)*30,r.y-30+Math.sin(a)*34,Math.cos(a)*330,Math.sin(a)*330-60,.4,i%2?'#8fc1ff':'#ffffff',6)}fx.push({x:r.x,y:r.y-112,vx:0,vy:-60,t:.9,txt:'Defendeu!'})}
 if(v.e==='frost'){if(!demo)SND.frost()}
 if(v.e==='lap'){lapMsg=v.s;SND.win()}
 if(v.e==='shake'&&P.shake)shake=Math.max(shake,v.v||12);
 if(v.e==='snd'&&!demo&&SND[v.s]&&(v.l===undefined||v.l===me))SND[v.s]()}}
function effects(dt){if(G.phase==='slow')dt*=.24;time+=dt;shake=Math.max(0,shake-dt*30);
 for(const r of G.R){if(!r.alive)continue;
  if(r.on&&Math.random()<dt*34)spark(r.x-r.f*20,r.y-8-Math.random()*48,-r.f*260,0,.22,'#ffd23d',3,{dash:26+Math.random()*30});
  if(r.sl&&r.gr&&Math.random()<dt*34)spark(r.x-r.f*8,r.y-3,-r.f*(60+Math.random()*80),-50-Math.random()*60,.35,'#ffffff',5);
  if(r.wasIce&&!(r.ice>0))for(let i=0;i<14;i++)spark(r.x+(Math.random()-.5)*50,r.y-Math.random()*80,(Math.random()-.5)*420,-120-Math.random()*260,.55,i%2?'#8fe4fb':'#e6fbff',6+Math.random()*6);r.wasIce=r.ice>0;
  if(r.gr&&r.sa&&Math.sign(r.vx)*r.sa>0&&Math.abs(r.vx)>520&&Math.random()<dt*26)spark(r.x-r.f*10,r.y-3,-r.f*120,-90,.3,'#ffffff',4);
  moves(r,dt)}
 for(const w of G.waves)for(let i=0;i<2;i++)if(Math.random()<dt*60)spark(w.x-w.f*Math.random()*60,w.y+(Math.random()-.5)*G.waveH(w)*1.8,w.f*(200+Math.random()*300),(Math.random()-.5)*160,.35,'#d8f7ff',4,{still:1})
 for(const s of G.shots)if(Math.random()<dt*50)spark(s.x,s.y,(Math.random()-.5)*60,-30,.3,Math.random()<.5?'#ff9326':'#b9bcc6',5,{still:1});
 for(const f of fx){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.r&&!f.dash&&!f.still)f.vy+=620*dt}fx=fx.filter(f=>f.t>0)}

/* ---------- teclas, editáveis ---------- */
const keys={},touch={},ACT={l:'Correr para a esquerda',r:'Correr para a direita',j:'Pular (no ar, pula de novo)',d:'Deslizar (no ar, cai rápido)',g:'Gancho (segure)',i:'Usar o item'},SHORT={lr:'Correr',j:'Pular',d:'Deslizar',g:'Gancho',i:'Item'};
const PRE=[{l:['KeyA','ArrowLeft'],r:['KeyD','ArrowRight'],j:['Space','KeyW','ArrowUp'],d:['KeyS','ArrowDown'],g:['KeyJ','KeyF'],i:['KeyK','KeyL','KeyG']},{l:['KeyA'],r:['KeyD'],j:['KeyW'],d:['KeyS'],g:['Space'],i:['Digit1','Digit3']}],PN=['WASD ou setas + J e K','WASD + Espaço e 1','Personalizado'];
const copy=o=>JSON.parse(JSON.stringify(o)),NAMES={Space:'Espaço',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ShiftLeft:'Shift esq.',ShiftRight:'Shift dir.',CapsLock:'Caps Lock'};
let km=0,custom=copy(PRE[0]),labels={},KEY={},wait=null,eat=null;
const bind=()=>km<2?PRE[km]:custom,label=c=>NAMES[c]||labels[c]||c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Num ');
{const o=store('feiraTeclas');if(o){if([0,1,2].includes(o.mode))km=o.mode;for(const a in ACT)if(Array.isArray(o.custom&&o.custom[a]))custom[a]=o.custom[a].filter(c=>typeof c==='string').slice(0,3);const seen=new Set();for(const a in custom)custom[a]=custom[a].filter(c=>!seen.has(c)&&seen.add(c));if(o.labels)for(const c in o.labels)labels[c]=String(o.labels[c]).slice(0,12)}}
function keyUI(t){KEY={};const B=bind();for(const a in ACT)for(const c of B[a])KEY[c]=a;for(const c in keys)keys[c]=false;
 $('khelp').textContent=t||(wait?'Aperte a tecla nova. Esc cancela, Delete remove.':'Clique em uma tecla para trocar. Se ela já estiver em outra ação, muda de lugar.');
 $('kp').innerHTML=PN.map((n,i)=>`<button class="b" type="button" data-km="${i}" aria-pressed="${i===km}">${n}</button>`).join('');
 $('keys').replaceChildren(...Object.keys(ACT).map(a=>{const d=document.createElement('div'),n=document.createElement('span'),k=document.createElement('span');n.textContent=ACT[a];
  const btn=(i,text,cls,aria)=>{const b=document.createElement('button');b.type='button';b.id='kb-'+a+i;b.textContent=text;b.className=cls;b.setAttribute('aria-label',aria);b.onclick=()=>{wait=[a,i];keyUI();$('kb-'+a+i).focus()};k.append(b)},on=i=>wait&&wait[0]===a&&wait[1]===i;
  B[a].forEach((c,i)=>btn(i,on(i)?'Aperte...':label(c),on(i)?'wait':'',ACT[a]+': '+label(c)+', trocar'));const i=B[a].length;if(i<3)btn(i,on(i)?'Aperte...':i?'+':'Sem tecla',on(i)?'wait':'add',ACT[a]+': adicionar tecla');d.append(n,k);return d}));
 const K=c=>`<kbd>${esc(label(c))}</kbd>`,h=a=>B[a].slice(0,2).map(K).join('')||'<kbd>?</kbd>';
 $('leg').innerHTML=`<span>${B.l.slice(0,1).map(K).join('')}${B.r.slice(0,1).map(K).join('')}${SHORT.lr}</span>`+['j','d','g','i'].map(a=>`<span>${h(a)}${SHORT[a]}</span>`).join('')+'<span><kbd>Esc</kbd>Pausa</span>'}
const saveKeys=()=>store('feiraTeclas',{mode:km,custom,labels});
addEventListener('keydown',e=>{if(!wait)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const[a,i]=wait,c=e.code;eat=c;
 if(c==='Escape'){wait=null;return keyUI()}
 if(!c||/^(Control|Alt|Meta|Tab|F\d|ContextMenu)/.test(c))return keyUI('Essa tecla é usada pelo jogo, pelo navegador ou pelo sistema. Escolha outra.');
 const B=copy(bind());let t='';
 if(c==='Delete')B[a].splice(i,1);
 else{for(const o in B){const n=B[o].indexOf(c);if(n>=0&&!(o===a&&n===i)){B[o][n]=null;if(o!==a)t=label(c)+' saiu de "'+ACT[o]+'".'}}B[a][i]=c;if(e.key.length===1&&e.key!==' ')labels[c]=e.key.toUpperCase();for(const o in B)B[o]=B[o].filter(Boolean)}
 custom=B;km=2;wait=null;const empty=Object.keys(ACT).filter(o=>!B[o].length).map(o=>ACT[o]);if(empty.length)t+=' Falta tecla para: '+empty.join('; ')+'.';saveKeys();keyUI(t.trim()||'Tecla salva.')},true);
addEventListener('keyup',e=>{if(eat===e.code){eat=null;e.preventDefault()}},true);
addEventListener('pointerdown',e=>{if(wait&&!e.target.closest('#keys button')){wait=null;keyUI()}});
function input(){const k={};if(paused||scr)return k;for(const c in keys)if(keys[c]&&KEY[c])k[KEY[c]]=true;for(const c in touch)if(touch[c])k[c]=true;return k}

/* ---------- desenho da corrida ---------- */
function fit(){const w=Math.min(1920,Math.round(cv.clientWidth*(devicePixelRatio||1)))||VW;if(Math.abs(cv.width-w)>1){cv.width=w;cv.height=Math.round(w*VH/VW)}}
const sizer=new ResizeObserver(fit);sizer.observe(cv);
const SC=.72; // tamanho dos bichos na tela
/* Manobras de parkour. r.an é a manobra em curso: k nome, t tempo, d duração, w giro total. */
const FLIPS=[['ball',1,.4],['estrela',1,.46],['ball',-1,.4],['canivete',1,.42]]; // jeitos do segundo pulo
function moves(r,dt){const p=r.was||{gr:1,vy:0,dj:1,sl:0,hk:0,wt:0,kt:0},sp=Math.abs(r.vx),set=(k,d,w=0)=>{r.an={k,t:0,d,w}};
 if(r.an&&(r.an.t+=dt)>=r.an.d)r.an=null;
 if(r.stun>0||r.ice>0)r.an=null;
 else if(!r.gr){
  if(p.dj&&!r.dj&&r.vy<-300){r.nf=((r.nf||r.n)+1+(Math.random()*3|0))%4;const f=FLIPS[r.nf];set('flip',f[2],f[1]);r.an.p=f[0]} // só o segundo pulo vira mortal
  else if(p.wt>0&&r.vy<-600&&p.vy>-600&&!p.gr)set('tic',.24);                                  // salto da parede
  else if(p.gr&&r.vy<-600)set('leap',.16);
  else if(p.hk&&!r.hk&&r.vy<-120)set('cisne',.36);                                             // soltou a corda
  else if(p.kt>0&&!(r.kt>0)&&r.wt>0&&sp>150)set('sobre',.2);                                   // passou da quina: apoia as mãos
  if(r.hk&&!p.hk)r.an=null}
 else{
  if(!p.gr){if(p.vy>640&&sp>240&&!r.sl)set('roll',.36,1);else if(p.vy>760&&!r.sl)set('pousa',.32);else if(p.vy>420&&!r.sl)set('land',.15);else if(p.wt>0&&sp>60&&!r.sl)set('sobre',.18);else if(r.an&&r.an.k==='flip')r.an=null}
  else if(p.sl&&!r.sl&&sp>200)set('roll',.3,1);                                                // sai do deslize rolando
  if(r.sl)r.an=null}
 if(p.y!==undefined&&r.gr&&p.gr&&p.y-r.y>9&&p.y-r.y<24&&!r.sa&&sp>150)set('vault',.22);
 r.was={gr:r.gr,vy:r.vy,dj:r.dj,sl:r.sl,hk:!!r.hk,wt:r.wt,kt:r.kt,y:r.y};
 // corda: sai da mão, prende, e volta quando solta
 if(r.hk){if(!r.rope||r.rope.x!==r.hk.x||r.rope.back)r.rope={x:r.hk.x,y:r.hk.y,t:0};else r.rope.t+=dt}
 else if(r.ht>0){if(!r.rope||!r.rope.miss)r.rope={x:r.hx,y:r.hy,t:0,miss:1};else r.rope.t+=dt}
 else if(r.rope){if(!r.rope.back){r.rope.back=1;r.rope.t=0}r.rope.t+=dt;if(r.rope.t>.14)r.rope=null}
 // pose de destino, com passagem suave de uma para outra
 let k,v=sp/RUN,fast=22,hook=null;const an=r.an;
 if(r.stun>0)k='ball';else if(r.ice>0)k='idle';else if(r.sl)k='slide',fast=30;
 else if(r.hk)k='hook';else if(an&&(an.k==='flip'||an.k==='roll'))k=an.p||'ball',fast=34;else if(an)k=an.k,fast=30;
 else if(r.tr>0&&r.gr)k='trip';
 else if(!r.gr)k=r.wt>.1?(r.gl?'sobe':r.vy<-60?'climb':'wall'):r.pull>0&&r.fly?'voo':G.windy(r.x,r.y-20)?'vento':r.vy>930?'agita':r.dj?(r.vy>520?'drop':'tuck'):'long';
 else if(G.phase==='count')k='largada';else if(sp<40)k='idle';else if(Math.sign(r.vx)!==r.f&&sp>120)k='skid';else k=r.on?'pique':'run',fast=48;
 const tg=A.pose(k,k==='climb'?time*13+r.n:k==='sobe'?time*24+r.n:r.run,v,time+r.n,r.c);
 if(r.hk){const dx=(r.hk.x-r.x)*r.f,dy=r.hk.y-(r.y-46);tg.lean=Math.max(-.7,Math.min(1,Math.atan2(dx,-dy)*.8))}
 r.ps=r.ps&&k!=='ball'||r.ps?A.blend(r.ps,tg,1-Math.exp(-fast*dt)):tg;
 if(r.hk||(r.rope&&!r.rope.back)){const g0=A.grip(r.ps,0,SC),h=r.hk||r.rope,a=Math.atan2((h.x-r.x)*r.f-g0.sx,h.y-r.y-g0.sy);r.ps.af=[a,0];r.hand=A.grip(r.ps,a,SC)}
 r.mood=r.stun>0?'ouch':r.ice>0||r.tr>0||k==='agita'||(k==='drop'&&r.vy>800)?'wow':'go';
 // giro do corpo inteiro
 r.rot=0;if(r.stun>0)r.rot=-time*13;else if(an&&an.w){const q=Math.min(1,an.t/an.d);r.rot=an.w*PI2*(1-Math.pow(1-q,1.6))}
 const inc=r.gr&&r.sa?Math.atan(r.sa)*r.f:0;r.tilt=lerp(r.tilt||0,inc,1-Math.exp(-18*dt))}
const PI2=Math.PI*2,jag=(x,y,r,n,k,ro)=>{g.beginPath();for(let i=0;i<=n*2;i++){const a=i*PI2/(n*2)+ro,R=r+(i%2?-k:k);g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}g.closePath()};
let zoom=0,rec=[];
function draw(){fit();const K=cv.width/VW;g.setTransform(K,0,0,K,0,0);const{phase}=G;if(!demo&&(phase==='dance'||phase==='over')&&G.R[G.win])return scene(G.R[G.win]);
 const{R,frame,cans,bags,pud,shots,W}=G,L=G.R[G.win],slow=phase==='slow'&&L;zoom=slow?lerp(zoom,1,.06):0;
 const z=1+zoom*.55,cx=lerp(G.cam.x,slow?L.x:0,slow?zoom:0),cy=lerp(G.cam.y,slow?L.y-60:0,slow?zoom:0),cam={x:cx,y:cy};
 A.back(g,mapN,{x:cam.x,y:cam.y-G.M.sy*T+640},time);g.save();g.translate(VW/2,VH/2);g.scale(z,z);g.translate(-cam.x+(Math.random()-.5)*shake,-cam.y+(Math.random()-.5)*shake);
 const l=cam.x-VW/2,sk=shake/2+1;chunks.warm();chunks.draw(g,l-sk,cam.y-VH/2-sk,l+VW+sk,cam.y+VH/2+sk);
 for(const w of G.M.lift)if(w[2]*T>l-100&&w[0]*T<l+VW+100)A.wind(g,w,time);
 G.M.guns.forEach(([x,y,d,v,vy],j)=>{if(x*T>l-500&&x*T<l+VW+500)A.gust(g,x*T,y*T,d,v,vy,time,Math.max(0,(rec[j]||0)-time)/.35)});
 for(const c of cans)if(c.t<=0)A.crate(g,c.x,c.y);for(const p of pud){A.crate(g,p.x,p.y);g.strokeStyle='#ff6357';g.lineWidth=3;g.strokeRect(p.x-21,p.y-37,42,38)}
 for(const c of bags){g.save();g.translate(c.x,c.y+(c.t>0?0:Math.sin(time*3.4+c.x)*4));A.mystery(g,time+c.x,c.t,S.BOX);g.restore()}
 const order=me>=0?[...R.filter(r=>r.n!==me),R[me]]:R;
 for(const r of order){if(!r||!r.alive)continue;g.save();if(r.ox)g.translate(r.ox,r.oy);
  if(r.rope&&r.hand){const h=r.rope,ax=r.x+r.hand.x*r.f,ay=r.y+r.hand.y,q=h.back?1-h.t/.14:Math.min(1,h.t/(h.miss?.09:.07)),x=lerp(ax,h.x,q),y=lerp(ay,h.y,q);
   g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.lineTo(x,y);
   g.strokeStyle=INK;g.lineWidth=3.6;g.stroke();g.strokeStyle='#f3ead9';g.lineWidth=1.5;g.stroke();A.claw(g,x,y,Math.atan2(x-ax,-(y-ay)))}
  if(r.on){g.fillStyle='#ffd23d';for(let i=1;i<4;i++){g.globalAlpha=.5-i*.13;const x=r.x-r.f*(18+i*24);g.beginPath();g.moveTo(x,r.y-50);g.lineTo(x+r.f*16,r.y-28);g.lineTo(x,r.y-6);g.lineTo(x-r.f*8,r.y-6);g.lineTo(x+r.f*8,r.y-28);g.lineTo(x-r.f*8,r.y-50);g.fill()}g.globalAlpha=1}
  g.save();g.translate(r.x,r.y);g.scale(r.f,1);if(r.imm>0&&r.stun<=0&&r.ice<=0&&Math.floor(time*14)%2)g.globalAlpha=.6;
  if(r.tilt)g.rotate(r.tilt);if(r.rot){const cy=-26,dy=r.an&&r.an.k==='roll'?5*Math.sin(Math.min(1,r.an.t/r.an.d)*Math.PI):0;g.translate(0,cy+dy);g.rotate(r.rot);g.translate(0,-cy)}
  A.runner(g,r.c,{p:r.ps,t:time+r.n,scale:SC,mood:r.mood,tone:demo?0:r.n===me?1:-1,sway:Math.max(-.4,Math.min(.4,-r.vy/3000))});g.restore();
  if(r.sh>0){r.sq=lerp(r.sq||1,r.sl?.62:1,.25);g.save();g.translate(r.x,r.y+5);g.scale(2-r.sq,r.sq);A.shell(g,0,-34,time,r.sh/S.SHIELD);g.restore()}
  if(r.ice>0){const k=Math.min(1,(.95-r.ice)/.14),h=80*k,x=r.x,y=r.y+2;g.fillStyle='#9fecffbf';g.strokeStyle='#ffffff';g.lineWidth=3;g.lineJoin='round';g.beginPath();for(const[a,b]of[[-29,0],[-34,-.42],[-19,-.95],[-3,-.78],[10,-1.08],[26,-.7],[34,-.36],[29,0]])g.lineTo(x+a,y+b*h);g.closePath();g.fill();g.stroke();g.strokeStyle='#ffffffb0';g.beginPath();g.moveTo(x-22,y-.95*h);g.lineTo(x-12,y-.3*h);g.lineTo(x-34,y);g.moveTo(x+12,y-1.08*h);g.lineTo(x+16,y-.4*h);g.lineTo(x+34,y);g.stroke()}
  if(!demo){const top=r.y-73;if(r.n===me&&!r.it){g.fillStyle='#ffd23d';g.strokeStyle=INK;g.lineWidth=3;g.lineJoin='round';g.beginPath();g.moveTo(r.x-7,top-17);g.lineTo(r.x+7,top-17);g.lineTo(r.x,top-1);g.closePath();g.stroke();g.fill()}
   if(r.n!==me&&r.h){g.font='600 16px Outfit,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle=INK;g.lineJoin='round';g.globalAlpha=.8;g.strokeText(r.name,r.x,top);g.fillStyle='#fff';g.fillText(r.name,r.x,top);g.globalAlpha=1}
   if(r.it&&r.n===me){g.globalAlpha=.9;g.save();g.translate(r.x,top-16);g.fillStyle='#ffffff';g.beginPath();g.roundRect(-14,-14,28,28,6);g.fill();g.scale(.58,.58);A.item(g,r.it);g.restore();g.globalAlpha=1}}
  g.restore()}
 for(const w of G.waves)A.frost(g,w.x,w.y,w.f,G.waveH(w),time);
 for(const s of shots){const q=G.R[s.g];if(q&&q.alive){const Y=q.y-28,a=time*4;g.strokeStyle='#ff5147';g.lineWidth=4;for(let i=0;i<4;i++){const b=a+i*Math.PI/2;g.beginPath();g.moveTo(q.x+Math.cos(b-.35)*44,Y+Math.sin(b-.35)*44);g.lineTo(q.x+Math.cos(b)*50,Y+Math.sin(b)*50);g.lineTo(q.x+Math.cos(b+.35)*44,Y+Math.sin(b+.35)*44);g.stroke()}}g.save();g.translate(s.x,s.y);g.rotate(Math.atan2(s.vy,s.vx)+.6);g.scale(1.25,1.25);A.item(g,'missil');g.restore()}
 for(const f of fx){g.globalAlpha=Math.min(1,f.t*3);
  if(f.txt){g.font='700 24px Outfit,sans-serif';g.textAlign='center';g.lineWidth=6;g.lineJoin='round';g.strokeStyle=INK;g.strokeText(f.txt,f.x,f.y);g.fillStyle='#fff';g.fillText(f.txt,f.x,f.y)}
  else if(f.roar){const p=1-f.t/.6,r=f.roar;for(let i=0;i<3;i++){const k=Math.max(0,p-i*.13)/.74;if(k<=0||k>=1)continue;const R=30+360*(1-Math.pow(1-k,2.2));g.globalAlpha=(1-k);g.lineJoin='miter';g.lineWidth=16*(1-k)+3;g.strokeStyle=['#ffd23d','#ff9326','#ff5147'][i];jag(f.x,f.y,R,18,9+k*10,i*.3+p);g.stroke()}g.globalAlpha=Math.max(0,1-p*1.6);g.strokeStyle='#ffffff';g.lineWidth=4;for(let i=0;i<14;i++){const a=i*PI2/14,R=60+p*300;g.beginPath();g.moveTo(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R);g.lineTo(f.x+Math.cos(a)*(R+46),f.y+Math.sin(a)*(R+46));g.stroke()}}
  else if(f.boom){const p=1-f.t/.5;g.globalAlpha=1-p*p;g.fillStyle='#ff9326';jag(f.x,f.y,30+p*95,9,16,1);g.fill();g.fillStyle='#ffd23d';jag(f.x,f.y,18+p*62,8,12,2);g.fill();g.fillStyle='#ffffff';jag(f.x,f.y,Math.max(1,30-p*40),6,6,0);g.fill()}
  else if(f.arrow){const[a,b]=f.arrow,p=1-f.t/.55,k=Math.min(1,p/.28),x0=a.x,y0=a.y-36,x1=lerp(x0,b.x,k),y1=lerp(y0,b.y-32,k),an=Math.atan2(y1-y0,x1-x0),wv=(1-k)*16;for(const[w,c]of[[3.8,INK],[1.6,'#f3ead9']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+wv*3,x1,y1);g.stroke()}g.save();g.translate(x1,y1);g.rotate(an+.6);g.scale(1.1,1.1);A.item(g,'flecha');g.restore()}
  else if(f.dash){g.fillStyle=f.c;g.fillRect(f.x-f.dash/2,f.y,f.dash,f.r)}
  else{const s=Math.max(1,f.r*Math.min(1,f.t*3))*1.7;g.fillStyle=f.c;g.save();g.translate(f.x,f.y);g.rotate(f.a+f.t*5);g.fillRect(-s/2,-s/2,s,s);g.restore()}}
 g.globalAlpha=1;g.restore();
 const fr=slow?lerp(frame,1,zoom):frame,w=VW*fr,h=VH*fr,x=(VW-w)/2,y=(VH-h)/2;
 if(fr<.999){g.fillStyle=INK;g.fillRect(0,0,VW,y);g.fillRect(0,y+h,VW,y);g.fillRect(0,y,x,h);g.fillRect(x+w,y,x,h);g.lineWidth=8;g.strokeStyle='#ff6357';g.strokeRect(x,y,w,h)}
 if(slow){const b=zoom*92;g.fillStyle=INK;g.fillRect(0,0,VW,b);g.fillRect(0,VH-b,VW,b);return}
 // quem está saindo da tela aparece na borda, para dar tempo de reagir
 if(!demo)for(const r of R){if(!r.alive)continue;const X=r.x-cam.x+VW/2,Y=r.y-28-cam.y+VH/2;if(X>x-10&&X<x+w+10&&Y>y-10&&Y<y+h+10)continue;const px=Math.max(x+44,Math.min(x+w-44,X)),py=Math.max(y+(frame<1?44:130),Math.min(y+h-44,Y));g.save();g.translate(px,py);g.scale(1.04,1.04);const a=Math.atan2(Y-py,X-px);g.fillStyle=CH[r.c][1];g.strokeStyle=Math.floor(time*8)%2?'#ff6357':'#fff';g.lineWidth=5;g.beginPath();g.roundRect(-28,-28,56,56,8);g.fill();g.stroke();g.save();g.rotate(a);g.fillStyle='#fff';g.beginPath();g.moveTo(52,0);g.lineTo(37,-10);g.lineTo(37,10);g.fill();g.restore();g.translate(-3,2);g.scale(1.35,1.35);A.head(g,r.c,'wow');g.restore()}}
/* Dancinha de quem venceu: um palco com a cor do bicho */
function scene(w){g.scale(VW/1600,VH/900);const t=performance.now()/1000,over=G.phase==='over',c=CH[w.c][1];g.fillStyle=A.dark(c,.5);g.fillRect(0,0,1600,900);g.save();g.translate(800,560);g.fillStyle=A.dark(c,.62);for(let i=0;i<14;i++){g.rotate(PI2/14);g.save();g.rotate(t*.12);g.beginPath();g.moveTo(0,0);g.lineTo(-170,-1500);g.lineTo(170,-1500);g.fill();g.restore()}g.restore();
 g.fillStyle=INK;g.fillRect(0,735,1600,165);g.fillStyle='#ffd23d';g.fillRect(0,735,1600,10);g.fillStyle='#ffffff1c';g.beginPath();g.moveTo(800-90,0);g.lineTo(800+90,0);g.lineTo(800+300,735);g.lineTo(800-300,735);g.fill();
 const o=G.R.filter(r=>r!==w&&!r.gone);o.forEach((r,i)=>{const s=i%2?1:-1,x=800+s*(390+(i>>1)*230);g.save();g.translate(x,735);g.scale(-s,1);A.runner(g,r.c,{pose:'idle',t:t+i,scale:2.6,tone:-1});g.restore()});
 g.save();g.translate(800,735);const turn=w.c%7===1||w.c%7===6?Math.sign(Math.sin(t*1.75))||1:1;g.scale(turn,1);A.runner(g,w.c,{pose:'dance',t,scale:5.6,mood:'go'});g.restore();
 for(let i=0;i<46;i++){const x=(i*97+Math.sin(t*1.4+i)*40)%1600,y=(t*(120+i%5*36)+i*61)%820-60;g.save();g.translate(x,y);g.rotate(t*3+i);g.fillStyle=['#ffd23d','#ffffff','#ff6357','#4fd08b'][i%4];g.fillRect(-7,-4,14,8);g.restore()}}

/* ---------- placar, avisos e tabela ---------- */
const TR='<path d="M6 2h12v3h4v3c0 3-2 5-5 5.4A6 6 0 0 1 13 16.9V19h4v3H7v-3h4v-2.1A6 6 0 0 1 7 13.4C4 13 2 11 2 8V5h4zm0 5H4v1c0 1.500.8 2.600 2 3zm12 0v4c1.200-.4 2-1.500 2-3V7z"/>',cup=(n,k)=>[0,1,2].map(i=>`<svg class="t${i<n?' on':''}" viewBox="0 0 24 24">${TR}</svg>`).join('');
let hudKey='',state=[];
function hud(){const R=G.R,key=demo?'':R.map(r=>r.c+r.name).join('|')+me+G.train+online;if(key!==hudKey){hudKey=key;state=[];$('hud').innerHTML=demo?'':R.map(r=>`<div class="pl${r.n===me?' me':''}" style="--c:${CH[r.c][1]}"><canvas class="face" width="88" height="88"></canvas><div><b>${esc(r.name)}</b>${G.train?'':cup(0)}${online?'<span class="ms"></span>':''}</div>${r.n===me?'<canvas class="slot empty" width="80" height="80"></canvas>':''}</div>`).join('');if(!demo)$('hud').querySelectorAll('.face').forEach((c,i)=>{const q=c.getContext('2d');q.translate(38,50);q.scale(2.1,2.1);A.head(q,R[i].c)})}
 if(demo)return;R.forEach((r,i)=>{const s=[r.n===me&&r.it,r.pts,r.alive,r.gone].join();if(state[i]===s)return;state[i]=s;const e=$('hud').children[i];if(!e)return;e.classList.toggle('out',!r.alive);e.hidden=r.gone&&online;e.querySelectorAll('svg').forEach((t,j)=>t.classList.toggle('on',j<r.pts));const c=e.querySelector('.slot');if(!c)return;const q=c.getContext('2d');c.classList.toggle('empty',!r.it);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,80,80);if(r.it){q.translate(40,40);q.scale(1.8,1.8);A.item(q,r.it)}})}
let bigKey='';function big(t='',cls=''){const k=t+'|'+cls;if(k===bigKey)return;bigKey=k;const e=$('big');e.hidden=!t;e.className='';if(!t)return;e.children[0].textContent=t;if(cls){void e.offsetWidth;e.className=cls}}
const tip=t=>{const e=$('tip');if(e.hidden!==!t)e.hidden=!t;if(e.textContent!==t)e.textContent=t};
const VIA={lan:'rede local',direta:'direta',servidor:'servidor',retransmitida:'pelo servidor','anfitrião':'anfitrião'};
function pings(){if(!online||!P.ping||!N.room||demo)return;[...$('hud').children].forEach((e,i)=>{const p=N.room.players.find(q=>q.id===who[i]),s=e.querySelector('.ms');if(!s)return;const t=!who[i]?'bot':!p?'saiu':p.via==='anfitrião'?'anfitrião':p.ms!=null?p.ms+' ms':'...';if(s.textContent!==t)s.textContent=t;const c='ms'+(p&&p.ms!=null&&p.via!=='anfitrião'?p.ms<70?' g':p.ms<140?' y':' b':'');if(s.className!==c)s.className=c})}
let grey=-1,lapT=0;
function overlay(d){const{phase,pt,rt}=G,m=G.R[me];
 const v=!demo&&phase==='count'?Math.round((1-.75*Math.min(1,Math.max(0,1-pt/3)))*50)/50:0;if(v!==grey){grey=v;cv.style.filter=v?`grayscale(${v})`:''} // preto e branco até 75% da cor; 100% na largada
 if((scr&&scr!=='over')||demo){big();return tip('')}
 if(phase==='count')big(String(Math.max(1,Math.ceil(pt))),'n');
 else if(phase==='run'&&rt<.7)big('Já!');
 else if(phase==='dance'&&G.R[G.win])big(G.win===me?'Você venceu a rodada':G.R[G.win].name+' venceu a rodada','win');
 else if(lapMsg){big('Volta em '+lapMsg.toFixed(1)+' s');lapT+=d;if(lapT>1.6){lapMsg=null;lapT=0}}else big();
 if(G.train)tip('Volta '+G.lap.toFixed(1)+' s'+(G.best?'   Melhor '+G.best.toFixed(1)+' s':''));
 else if(m&&!m.alive&&phase==='run')tip(online?'Você saiu. Assistindo ao resto da rodada':fast?'Acelerando...':'Você saiu. Aperte qualquer tecla para acelerar');
 else if(online&&me<0&&phase!=='over')tip('Partida em andamento. Você entra na próxima');else tip('')}

/* ---------- partidas ---------- */
function open(cfg){G=S.create(cfg);mapN=cfg.map;A.setWash(mapN);fx=[];fast=false;lapMsg=null;zoom=0;rec=[];if(painted!==cfg.map){painted=cfg.map;chunks=A.track(G,cfg.map)}hud()}
const cast=n=>[P.c,...CH.map((_,i)=>i).filter(i=>i!==P.c).sort(()=>Math.random()-.5)].slice(0,n);
function attract(){demo=true;online='';me=-1;paused=false;H=null;open({map:P.map,dif:2,demo:true,slots:cast(4).map(c=>({c,name:CH[c][0]}))})}
function start(){demo=false;online='';me=0;paused=false;const n=P.bots;open({map:P.map,dif:P.dif,train:!n,slots:cast(n+1).map((c,i)=>({c,name:i?CH[c][0]:'Você',h:!i}))});show('')}
function advance(){if(paused||!G)return;
 if(G.phase==='over'){if(scr===''&&!demo)over();if(online==='host')hostStep();return}
 if(online==='host')return hostStep();
 if(!online){if(me>=0)G.R[me].k=input();G.tick();play(G.ev);G.ev=[];if(G.phase==='count')fast=false;return}
 // convidado: anda na frente do anfitrião com as próprias teclas; a correção vem em snap()
 if(!G.predict)return;
 if(me>=0){const k=pack(input());pend.push([seq,k]);G.R[me].k=unpack(k);buf.push(k);seq++;if(buf.length>14)buf.shift();const o={g:gid,s:seq-buf.length,k:buf};if(N.room.mode==='srv')N.send({t:'in',...o});else if(N.isOpen(N.room.host)||seq%2===0)N.tx(N.room.host,{k:'in',i:o})}
 G.quiet=false;G.tick();play(G.ev.filter(v=>v.l===me));G.ev=[]}
let pend=[],buf=[],seq=0,gid=0,lastN=-1,evq=0,who=[],H=null;
function snap(m){if(m.g!==gid||m.n<=lastN||!m.s)return;lastN=m.n;const was=G.R.map(r=>[r.x+(r.ox||0),r.y+(r.oy||0)]),cx=G.cam.x,cy=G.cam.y,first=!G.predict;
 G.predict=true;G.load(m.s);pend=pend.filter(p=>p[0]>m.a);if(pend.length>45)pend=pend.slice(-45);G.quiet=true;
 for(const p of pend){if(me>=0)G.R[me].k=unpack(p[1]);G.tick()}G.ev=[];
 if(!first){G.R.forEach((r,i)=>{r.ox=was[i][0]-r.x;r.oy=was[i][1]-r.y;if(Math.hypot(r.ox,r.oy)>260)r.ox=r.oy=0});if(Math.hypot(cx-G.cam.x,cy-G.cam.y)<260){G.cam.x+=(cx-G.cam.x)*.8;G.cam.y+=(cy-G.cam.y)*.8}}
 const e=(m.e||[]).filter(v=>v.q===undefined||v.q>evq);for(const v of e)if(v.q)evq=v.q;play(e,true)}
/* Anfitrião: este navegador manda na partida */
function hostStep(){const s=H.sim;if(s.phase==='over'){if(++H.over%6===0)cast2();if(H.over===70)N.send({t:'done'});return}
 s.R[0].k=input();for(const p of H.g)if(!s.R[p.slot].gone)s.R[p.slot].k=unpack(take(p));s.tick();play(s.ev);for(const v of s.ev)H.ev.push({...v,q:++H.q,at:H.n});s.ev=[];H.n++;cast2()}
function cast2(){H.ev=H.ev.filter(v=>H.n-v.at<20).slice(-12);let st=null;const near=new Set(H.g.map(p=>p.id));H.m++;
 for(const p of N.room.players){if(p.id===N.room.me)continue;const L=N.isOpen(p.id);if(!L&&H.m%3)continue;st=st||H.sim.save();const q=H.g.find(q=>q.id===p.id);N.tx(p.id,{k:'s',g:gid,n:H.m,a:q?q.ack:-1,e:H.ev,s:st})}} // direto: 60 por segundo; pelo servidor: 20
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'],{type:'text/javascript'})));w.onmessage=()=>{if(document.hidden&&online==='host')run()}}catch(e){} // aba escondida não para a partida do anfitrião
let canNet=false,want='';
N.on({
 room(m,was){who=m.playing?who:[];
  if(H&&m.playing)for(const p of H.g)if(!m.players.some(q=>q.id===p.id))H.sim.quit(p.slot);
  if(!m.playing){if(online&&G.phase==='over'){if(scr==='over')over()}else{if(online)attract();if(scr==='config')stack=['lobby'];else show('lobby')}online=G.phase==='over'&&online?online:''}
  try{history.replaceState(null,'','#sala-'+m.code)}catch(e){}if(m.note)lsay(m.note);lobby()},
 start(m){demo=false;gid=m.g;who=m.who;me=m.you;pend=[];buf=[];seq=0;lastN=-1;evq=0;const host=m.mode==='p2p'&&N.isHost;online=host?'host':'guest';open({map:m.map,net:1,slots:m.slots});
  H=host?{sim:G,g:m.who.map((id,slot)=>({id,slot,...queue()})).filter(p=>p.slot&&p.id),ev:[],q:0,n:0,m:0,over:0}:null;sound();show('')},
 s(m){if(online==='guest')try{snap(m)}catch(e){console.error(e)}},
 peer(id,m){if(m.k==='s'&&online==='guest'&&N.room&&id===N.room.host)try{snap(m)}catch(e){console.error(e)}
  if(m.k==='in'&&H&&m.i&&m.i.g===gid&&Array.isArray(m.i.k)&&Number.isInteger(m.i.s)){const p=H.g.find(p=>p.id===id);if(p)feed(p,m.i.s,m.i.k.slice(0,20))}},
 list(m){rooms(m.rooms)},pings(){if(scr==='lobby')lobby()},err(m){if(scr==='lobby')show('multi');say(m.m);if(scr==='convite'&&m.gone)$('cgo').hidden=$('cnl').hidden=$('cpl').hidden=true},
 info(m){if(scr!=='convite')return;$('ctitle').textContent='Convite: '+m.name;$('cinfo').textContent=m.n+' de 4 pessoas na sala'+(m.playing?', com partida em andamento':'')+'.';$('cpl').hidden=!m.lock;say(m.n>=4?'A sala está cheia agora.':'Escreva seu nome e entre.')},
 pass(m){if(scr==='convite'){$('ctitle').textContent='Convite: '+m.name;$('cpl').hidden=false;say(m.bad?'Senha errada. Tente de novo.':'Essa sala tem senha.');return $('cpass').focus()}want=m.code;$('jcode').value=m.code;$('jpass').value='';show('multi');say(m.bad?'Senha errada. Tente de novo.':'A sala "'+m.name+'" tem senha. Digite e aperte Entrar.');$('jpass').focus()},
 close(had){if(had){attract();show('multi')}say(had?'A conexão caiu. Entre de novo na sala.':'')}});

/* ---------- menus ---------- */
const SCR=['home','bots','multi','convite','lobby','config','pause','over'];
function show(n,back){if(wait&&n!=='config'){wait=null;keyUI()}if(back&&scr)stack.push(scr);scr=n;for(const c in keys)keys[c]=false;$('ui').hidden=!n;for(const s of SCR)$('s-'+s).hidden=s!==n;$('ui').className=n==='over'?'clear':['bots','multi','convite','lobby','config'].includes(n)?'solid':'';
 if(n==='bots')bots();if(n==='multi')multi();if(n==='lobby')lobby();if(n==='home')hname();$('ui').scrollTop=0;
 if(n==='pause'){$('ptitle').textContent=online?'Partida online':'Pausado';$('pagain').hidden=!!online}
 if(n){const b=$('s-'+n).querySelector('.go:not(:disabled)');if(b&&n!=='multi')b.focus({preventScroll:true})}else if(document.activeElement)document.activeElement.blur()}
const hname=()=>{$('hname').textContent=CH[P.c][0];whoRow('who0')};
const DADO='<button class="map any" type="button" data-map="r"><b>?</b><span>Sortear</span></button>';
const pv={};function mapCard(i,sel,dis){return`<button class="map" type="button" data-map="${i}" aria-pressed="${i===sel}" ${dis?'disabled':''}><canvas width="400" height="225" data-pv="${i}"></canvas><span>${MAPS[i].name}<small>${MAPS[i].tag}</small></span></button>`}
function paintMaps(el){el.querySelectorAll('canvas[data-pv]').forEach(c=>{const i=+c.dataset.pv;if(!pv[i]){const k=document.createElement('canvas');k.width=400;k.height=225;A.preview(k,i);pv[i]=k}c.getContext('2d').drawImage(pv[i],0,0)})}
const whoRow=(id,taken,sel=P.c)=>{const e=$(id);if(!e.children.length){e.innerHTML=CH.map((c,i)=>`<button type="button" data-c="${i}" aria-label="${c[0]}" title="${c[0]}"><canvas width="120" height="120"></canvas><small></small></button>`).join('');e.querySelectorAll('canvas').forEach((c,i)=>{const q=c.getContext('2d');q.translate(52,68);q.scale(2.7,2.7);A.head(q,i)})}[...e.children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===sel);const o=taken&&taken[i];b.disabled=!!o;const t=o||'';if(b.lastChild.textContent!==t)b.lastChild.textContent=t})};
const seg=(id,a,sel,key)=>{$(id).innerHTML=a.map(([v,t])=>`<button class="b" type="button" data-set="${key}" data-v="${v}" aria-pressed="${v===sel}">${t}</button>`).join('')};
function bots(){if(!$('maps').children.length){$('maps').innerHTML=MAPS.map((_,i)=>mapCard(i,P.map)).join('')+DADO;paintMaps($('maps'))}[...$('maps').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===P.map));whoRow('who1');
 seg('nbots',[[0,'Nenhum, treino livre'],[1,'1'],[2,'2'],[3,'3']],P.bots,'bots');seg('dif',[[0,'Fácil'],[1,'Médio'],[2,'Difícil']],P.dif,'dif');$('difbox').hidden=!P.bots;$('s-bots').querySelector('.start').textContent=P.bots?'Correr':'Treinar'}
const say=t=>{$(scr==='convite'?'csay':'say').textContent=t},lsay=t=>{$('lsay').textContent=t};
function multi(){$('online').hidden=!canNet;$('offline').hidden=canNet;whoRow('who2');$('name').value=P.name;seg('conn',[['p2p','Direta'],['srv','Servidor']],P.conn,'conn');
 $('connt').textContent=P.conn==='p2p'?'Você hospeda e os dados vão direto entre vocês. É a de menor atraso, e na mesma rede fica quase zero. Quem tem a melhor internet deve criar a sala.':'A partida roda no servidor, que fica nos Estados Unidos. Tem mais atraso; use só se a direta falhar.';
 if(canNet)N.open({t:'list'}).catch(()=>say('Não consegui conectar ao servidor.'))}
function rooms(a){$('rooms').innerHTML=a.length?a.map(r=>`<button type="button" data-room="${esc(r.code)}"><b>${esc(r.name)}</b><small>${r.lock?'Com senha, ':''}${MAPS[r.map]?MAPS[r.map].name:''}${r.playing?', em jogo':''}</small><span>${r.n}/4</span></button>`).join(''):'<p class="note">Nenhuma sala aberta agora. Crie a sua e mande o link.</p>'}
const NIV=['Fácil','Médio','Difícil'];
let seatKey='';function lobby(){const r=N.room;if(!r)return;const host=r.host===r.me,np=r.players.length,B=r.bots||[],mine=r.players.find(p=>p.id===r.me)||{},all=np+B.length>1&&r.players.every(p=>p.id===r.host||p.ready);
 $('lname').textContent=r.name+(r.lock?' (com senha)':'');$('lcode').textContent=r.code;
 const bot=(b,j)=>`<div class="ok bot" style="--c:${CH[b.c][1]}"><canvas width="260" height="260"></canvas><b>${CH[b.c][0]}</b><small>Bot</small>${host&&!r.playing?`<span class="niv" role="group" aria-label="Nível do bot">${NIV.map((t,v)=>`<button type="button" data-bot="${j}" data-v="${v}" aria-pressed="${v===b.dif}">${t}</button>`).join('')}</span><button class="tira" type="button" data-bot="${j}" data-v="-1">Tirar</button>`:`<em class="ok">${NIV[b.dif]}</em>`}</div>`;
 const key=r.players.map(p=>p.id+p.c+p.name).join()+r.host+B.map(b=>'|'+b.c+b.dif)+host+r.playing;if(key!==seatKey){seatKey=key;$('seats').innerHTML=[0,1,2,3].map(i=>{const p=r.players[i];return p?`<div style="--c:${CH[p.c][1]}"><canvas width="260" height="260"></canvas><b>${esc(p.name)}</b><small>${CH[p.c][0]}</small><em></em><small></small></div>`:B[i-np]?bot(B[i-np],i-np):`<div class="vaga"><canvas width="260" height="260"></canvas><b>Vaga livre</b><small>Mande o link${host?' ou':''}</small>${host&&!r.playing?`<button class="b" type="button" data-bot="${B.length}" data-v="${P.dif}">Colocar bot</button>`:''}</div>`}).join('')}
 r.players.forEach((p,i)=>{const e=$('seats').children[i];if(!e||!p)return;const h=p.id===r.host,ok=h||p.ready,em=e.querySelector('em'),s=e.querySelectorAll('small')[1],t=ok?'Pronto':'Não pronto';if(em.textContent!==t)em.textContent=t;em.className=e.className=ok?'ok':'no';const x=[h?'Anfitrião':'',p.id===r.me?'você':'',h&&r.mode==='p2p'?'':p.ms!=null?p.ms+' ms, '+(VIA[p.via]||'').toLowerCase():'medindo o ping'].filter(Boolean).join(', ');if(s.textContent!==x)s.textContent=x});
 {const tk={};for(const p of r.players)if(p.id!==r.me)tk[p.c]=p.name;whoRow('who3',tk,mine.c);if(r.playing)for(const b of $('who3').children)b.disabled=true}
 const mk=r.map+'|'+host;if($('lmaps').dataset.k!==mk){$('lmaps').dataset.k=mk;$('lmaps').innerHTML=MAPS.map((_,i)=>mapCard(i,r.map,!host)).join('')+(host?DADO:'');paintMaps($('lmaps'))}
 $('lmapt').textContent=host?'Pista: você escolhe':'Pista: o anfitrião escolhe';const b=$('lgo');
 if(r.playing){b.disabled=true;b.textContent='Em jogo'}else if(host){b.disabled=!all;b.textContent='Começar'}else{b.disabled=false;b.textContent=mine.ready?'Cancelar pronto':'Estou pronto'}
 if(host&&!r.playing)lsay(np+B.length<2?'Mande o link ou coloque bots nas vagas.':all?np<2?'Pode começar, ou espere mais gente.':'Todos prontos.':'Faltam prontos: '+r.players.filter(p=>p.id!==r.host&&!p.ready).map(p=>p.name).join(', ')+'.')}
function over(){const R=G.R.slice().sort((a,b)=>b.pts-a.pts);$('rank').innerHTML=R.map(r=>`<li><i style="--c:${CH[r.c][1]}"></i>${esc(r.name)} ${r.pts}</li>`).join('');const w=!!online;$('oagain').disabled=w&&!!(N.room&&N.room.playing);$('oquit').textContent=w?'Sair da sala':'Menu';if(scr!=='over')show('over')}
const who_=()=>({name:P.name,c:P.c});
const named=()=>{const e=$(scr==='convite'?'cname':'name');P.name=clean(e.value);save();e.classList.toggle('bad',!P.name);if(!P.name){say('Escreva seu nome para entrar.');e.focus()}return!!P.name};
function setC(c){P.c=(c+CH.length)%CH.length;save();hname();for(const i of['who1','who2'])if($(i).children.length)whoRow(i)}
const enter=(code,pass)=>{if(!named())return;sound();say('Conectando...');N.open({t:'join',code,pass,...who_()}).catch(()=>say('Não consegui conectar ao servidor.'))};
/* Convite: quem abre o link da sala vai direto para ela; só falta o nome, se ainda não tiver */
let inv='';
function invite(code){inv=code;stack=[];$('cname').value=P.name;$('ctitle').textContent='Convite para a sala '+code;$('cinfo').textContent='';$('cpl').hidden=true;$('cgo').hidden=$('cnl').hidden=false;show('convite');
 if(P.name)return enter(code,'');say('Procurando a sala...');N.open({t:'info',code}).catch(()=>say('Não consegui conectar ao servidor.'));setTimeout(()=>$('cname').focus(),50)}
const ACTS={accept(){enter(inv,clean($('cpass').value,20))},decline(){inv='';try{history.replaceState(null,'',location.pathname)}catch(e){}stack=[];show('home')},bots:()=>show('bots',1),multi:()=>show('multi',1),config(){const r=N.room,m=scr==='lobby'&&r&&r.host!==r.me&&r.players.find(p=>p.id===r.me);if(m&&m.ready)N.send({t:'ready',v:false});show('config',1)},back:()=>{wait=null;keyUI();show(stack.pop()||'home')},
 run(){sound();stack=[];if(P.fs&&!document.fullscreenElement)goFull();start()},
 create(){if(!named())return;sound();say('Criando a sala...');N.open({t:'new',room:clean($('rname').value,24),pass:clean($('rpass').value,20),mode:P.conn,map:P.map,...who_()}).catch(()=>say('Não consegui conectar ao servidor.'))},
 join(){const c=$('jcode').value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c))return say('O código da sala tem 4 letras.');enter(c,clean($('jpass').value,20))},
 link(){const u=location.href.split('#')[0]+'#sala-'+N.room.code,f=()=>lsay('Copie este link: '+u);try{navigator.clipboard.writeText(u).then(()=>lsay('Link copiado. Mande para os amigos.'),f)}catch(e){f()}},
 leave(){N.leave();inv='';try{history.replaceState(null,'',location.pathname)}catch(e){}stack=[];attract();show('home')},
 ready(){const r=N.room;if(!r)return;sound();if(r.host===r.me){N.send({t:'go'});if(P.fs&&!document.fullscreenElement)goFull()}else{const m=r.players.find(p=>p.id===r.me);N.send({t:'ready',v:!(m&&m.ready)});if(P.fs&&!document.fullscreenElement&&!(m&&m.ready))goFull()}},
 full(){if(document.fullscreenElement)document.exitFullscreen();else goFull()},resume(){paused=false;show('')},
 again(){start()},
 // fim da partida: volta para a escolha, sempre com outra pista já marcada (no online quem troca é o servidor)
 next(){if(online){online='';attract();return show('lobby')}const m=P.map;while(P.map===m)P.map=Math.random()*MAPS.length|0;save();stack=['home'];attract();show('bots')},
 quit(){if(document.fullscreenElement)document.exitFullscreen();if(online)return ACTS.leave();stack=[];attract();show('home')}};
$('ui').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.a)return ACTS[d.a]();if(d.km){km=+d.km;wait=null;saveKeys();return keyUI()}
 if(d.c!==undefined){setC(+d.c);if(scr==='lobby')N.send({t:'ch',c:+d.c});return}
 if(d.bot!==undefined){if(+d.v>=0){P.dif=+d.v;save()}return N.send({t:'bot',i:+d.bot,dif:+d.v})}
 if(d.map!==undefined){const cur=scr==='lobby'?N.room.map:P.map;let i=+d.map;if(d.map==='r')do i=Math.random()*MAPS.length|0;while(i===cur);if(scr==='lobby')return N.send({t:'cfg',map:i});P.map=i;save();attract();return bots()}
 if(d.set){P[d.set]=d.set==='conn'?d.v:+d.v;save();return d.set==='conn'?multi():bots()}
 if(d.room){$('jcode').value=d.room;return enter(d.room,clean($('jpass').value,20))}});
for(const i of['name','cname'])$(i).oninput=()=>{P.name=clean($(i).value);save();$(i).classList.toggle('bad',!P.name)};for(const i of['cname','cpass'])$(i).onkeydown=e=>{if(e.key==='Enter')ACTS.accept()};for(const i of['jcode','jpass'])$(i).onkeydown=e=>{if(e.key==='Enter')ACTS.join()};
for(const[i,k]of[['vm','vm'],['vs','vs']]){$(i).value=P[k];$(i).oninput=()=>{P[k]=+$(i).value;save();sound();if(k==='vs')SND.bag()}}
for(const[i,k]of[['ofs','fs'],['osh','shake'],['opi','ping']]){$(i).checked=P[k];$(i).onchange=()=>{P[k]=$(i).checked;save()}}
setInterval(()=>{if(scr==='multi'&&canNet)N.open({t:'list'}).catch(()=>{})},3000);

/* ---------- entrada ---------- */
const playing=()=>!demo&&!scr,canSkip=()=>playing()&&!online&&me>=0&&G.R[me]&&!G.R[me].alive&&G.phase==='run';
const skip=()=>{fast=true;G.hurry=true}; // acelera e já vai fechando a tela
const pause=()=>{if(playing()&&G.phase!=='over'){if(!online)paused=true;stack=[];show('pause')}};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Escape'&&!demo){if(scr==='pause')ACTS.resume();else if(scr==='config')ACTS.back();else pause();return}
 if(!playing())return;
 if(canSkip()&&!e.repeat){skip();e.preventDefault();return}
 if(KEY[e.code]){e.preventDefault();keys[e.code]=true}});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(!online)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!online)pause()});
let wasFull=false;document.addEventListener('fullscreenchange',()=>{const f=!!document.fullscreenElement;if(wasFull&&!f)pause();wasFull=f});
$('view').addEventListener('pointerdown',()=>{if(canSkip())skip()});
document.querySelectorAll('#touch button').forEach(b=>{const s=v=>e=>{e.preventDefault();if(v&&canSkip()){skip();return}touch[b.dataset.k]=v;b.classList.toggle('on',v)};b.onpointerdown=s(true);b.onpointerup=b.onpointercancel=b.onpointerleave=s(false);b.oncontextmenu=e=>e.preventDefault()});

/* ---------- início ---------- */
keyUI();attract();show('home');
(async()=>{try{const r=await fetch('online.json');const o=r.ok?await r.json():null;canNet=!!(o&&o.bicho)}catch(e){}
 if(!canNet)$('offline').innerHTML=`O multiplayer funciona no site do jogo: <a href="${SITE}">${SITE.replace('https://','')}</a>. Aqui dá para jogar contra bots e treinar.`;
 const m=/^#sala-([A-Za-z]{4})$/.exec(location.hash);if(m){if(canNet)invite(m[1].toUpperCase());else{stack=['home'];show('multi')}}else if(scr==='multi')multi()})();
addEventListener('hashchange',()=>{const m=/^#sala-([A-Za-z]{4})$/.exec(location.hash);if(m&&canNet&&!(N.room&&N.room.code===m[1].toUpperCase())&&demo){if(N.room)N.leave();invite(m[1].toUpperCase())}});
addEventListener('pagehide',()=>{if(N.room)N.leave()}); // fechou a página: sai da sala na hora
let last=performance.now(),acc=0,ht=0;
function run(){const t=performance.now(),d=Math.min(.1,Math.max(0,(t-last)/1000));last=t;acc+=d*(fast?5:1);let n=0;while(acc>=DT&&n++<40){advance();acc-=DT}if(acc>=DT)acc=0;return d}
const stand=(c,i,o,s)=>{const q=c.getContext('2d'),w=c.width;q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,w);q.translate(w*.5,w*.96);A.runner(q,i,{t:performance.now()/1000,scale:w/112*(s||1),...o})};
function loop(){const d=run();if(G){const q=Math.exp(-14*d);for(const r of G.R)if(r.ox||r.oy){r.ox*=q;r.oy*=q}
  if(!paused)effects(d);music(d);overlay(d);ht+=d;if(ht>.08){ht=0;hud();pings()}
  if(!(['bots','multi','convite','lobby','config'].includes(scr)&&innerWidth<=760))draw();
  if(scr==='home')stand($('hero'),P.c,{pose:'dance'});
  if(scr==='lobby'&&N.room)[...N.room.players,...(N.room.bots||[])].forEach((p,i)=>{const e=$('seats').children[i],c=e&&e.querySelector('canvas');if(c&&c.width===260)stand(c,p.c,{pose:!p.id||p.ready||p.id===N.room.host?'ready':'idle'})})}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.bicho={fx:d=>effects(d),draw,play:l=>play(l),get G(){return G},get me(){return me},get online(){return online},get fast(){return fast},get scr(){return scr},get pend(){return pend.length},keys,N};
}
