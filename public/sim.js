// Bicho Solto: motor do jogo. O mesmo arquivo roda no navegador e no servidor (Node).
(function(root,make){const m=make();if(typeof module==='object'&&module.exports)module.exports=m;else root.BichoSim=m})(typeof self!=='undefined'?self:this,function(){
const T=40,VW=1680,VH=945,DT=1/60,SHRINK=36,SHIELD=4.5,RUN=575,BOX=.54,WAVE=1.21; // SHRINK: segundos até a tela começar a fechar; BOX: segundos até a caixa voltar
const CH=[['Onça','#f5b51f'],['Lobo-guará','#ef5a2c'],['Capivara','#c99b66'],['Arara','#2f7bf2'],['Jacaré','#3aa94f'],['Boto','#f279b4'],['Morcego','#7d4be0'],['Macaco','#8b4d27'],['Rinoceronte','#949eb0']];
const IT={
 missil:['Míssil','Persegue quem está em primeiro e explode nele.'],
 flecha:['Flecha','Flecha de ferro com corda. Acerta quem está em primeiro: puxa ele para trás e você para a frente.'],
 caixote:['Caixote','Deixa um caixote na pista. O primeiro que tropeçar cai, e o caixote some.'],
 impacto:['Impacto','Uma onda de choque em volta de você que arremessa quem estiver perto.'],
 corrida:['Corrida','Um pique de dois segundos e meio, um pouco acima da velocidade normal.'],
 gelo:['Gelo','Um sopro gelado que sai para a frente e congela quem estiver no caminho.'],
 escudo:['Escudo','Quatro segundos e meio de proteção. Segura um golpe, de qualquer item ou caixote, e quebra.']};
const ITK=Object.keys(IT),KEYS=['l','r','j','d','g','i'];
const pack=k=>KEYS.reduce((m,n,i)=>m|(k[n]?1<<i:0),0),unpack=m=>{const k={};KEYS.forEach((n,i)=>k[n]=!!(m&1<<i));return k};

/* ---------- pistas ----------
   Blocos de 40px. O mundo começa todo sólido e cada pista cava o próprio caminho, como quem anda: corre, sobe, cai, vira, escorrega.
   Trechos de rua: u anda no sentido da corrida, h conta blocos acima do piso.
   S bloco; G viga do gancho; O piso só por cima; E buraco; fan esteira; bags caixas; cans caixotes; lift vento; H terreno; R rampa. */
const m={
 g:(w,...c)=>({w,cans:c}),
 box:(w,h)=>({w,S:[[0,h,w-1,1]]}),
 stairs:()=>({w:13,S:[[0,1,3,1],[4,2,8,1],[9,3,12,1]]}),
 tower:h=>({w:2,S:[[0,h,1,1]]}),
 // Travessia: vão comprido com viga em cima e ilhas no meio para emendar um gancho no outro.
 cross:(w,isl)=>({w:w+6,E:[[3,0,w+2,-2]],G:[[0,'beam',w+5]],S:isl.map(c=>[c+2,0,c+4,-2]),bags:isl.map(c=>[c+3,3])}),
 // Viga sobre a rua: quem se pendura ganha embalo.
 vine:w=>({w,G:[[0,'beam',w-1]]}),
 // Estacas: pular de uma para outra.
 posts:n=>({w:n*6+4,E:[[0,0,n*6+3,-2]],S:Array.from({length:n},(_,i)=>[4+i*6,i%2,5+i*6,-2]),bags:[[4+(n>>1)*6,4]]}),
 // Passarela: em cima esteira livre e caixas; embaixo obstáculos.
 deck:w=>({w,O:[[5,4,w-1]],fan:[[6,w-2,4]],S:[[9,1,11,1],[w-7,1,w-5,1]],bags:[[8,5],[w-5,5]],cans:[(w>>1)+1]}),
 belt:w=>({w,fan:[[0,w-1,0,700]]}), // na rua a esteira é fraca: forte, só aumentava a distância do primeiro
 pit:w=>({w,E:[[0,0,w-1,-2]]}),
 slide:w=>({w,S:[[0,'top',w-1,2]]}),
 hook:w=>({w:w+6,E:[[3,0,w+2,-2]],G:[[0,'beam',w+5]],bags:[[(w>>1)+3,4]]}),
 // Mirante: por baixo passa deslizando; quem escala o bloco acha esteira e caixas em linha lá em cima.
 loft:(w,help)=>({w,S:[...(help?[[0,2,1,1]]:[]),[6,6,9,2]],O:[[10,6,w-1]],fan:[[8,w-2,6]],bags:[[w-9,7],[w-5,7]],cans:[14,w-6]}),
 // Porão: desvio por baixo da rua, com esteira e caixas; sair exige pular do fosso.
 cellar:w=>({w,E:[[0,0,3,-2],[4,-1,w-5,-2],[w-4,0,w-1,-2]],fan:[[(w>>1)-3,(w>>1),-3]],S:[[6,-1,7,-1],[w-8,-1,w-7,-1]],bags:[[9,-2],[(w>>1),-2],[w-10,-2]],cans:[(w>>1)+4]}),
 // Laje: o vento sobe até um piso com caixas; a rua segue reta por baixo.
 gust:w=>({w,lift:[[0,9,2,1]],O:[[3,8,w-1]],fan:[[6,w-3,8]],bags:[[7,9],[w-4,9]],cans:[(w>>1)]}),
 bag:h=>({w:2,bags:[[0,h]]}),
 // Morro: rampa curta para subir e longa para descer escorregando.
 hill:(h,up,top,down)=>({w:up+top+down,H:[[up,h,up+top-1,1]],R:[[0,0,up,h],[up+top,h,up+top+down,0]]})};
const KIND=['S','G','O','E','L','R','C','fan','bags','cans','lift','guns','bg'];
function course(def){const M={name:def.name,tag:def.tag,th:def.th,pv:def.pv,Z:[]};for(const k of KIND)M[k]=[];let x=0,F=0,d=1,n=0,top=0,bot=0;
 const cols=(a,b)=>[Math.min(a,b),Math.max(a,b)],lim=(a,b)=>{top=Math.min(top,a);bot=Math.max(bot,b)},
 carve=(a,y,b,z,open)=>{const[p,q]=cols(a,b);M.C.push([p,y,q,z,n]);if(!open)M.bg.push([p,y,q,z])},
 zone=(o,a,b)=>{const[p,q]=cols(a,b);M.Z.push({d,x0:p,x1:q+1,...o})},
 line=(a,b,c,e)=>{const P=d>0?[x+a,b]:[x+1-a,b],Q=d>0?[x+c,e]:[x+1-c,e];M.R.push(d>0?[...P,...Q]:[...Q,...P])},
 lay=(list,head,open)=>{let p=0;for(const t of list){const X=u=>x+(p+u)*d,rect=(a,b)=>cols(X(a),X(b));
  for(const[a,h,b,l]of t.S||[]){const[i,j]=rect(a,b);M.S.push([i,h==='top'?(open?F-7:F-head):F-h,j,F-l])}
  for(const[a,,b]of t.G||[]){const[i,j]=rect(a,b);M.G.push(open?[i,F-9,j,F-8]:head>=12?[i,F-head,j,F-9]:[i,F-head-1,j,F-head-1])}
  for(const[a,h,b]of t.O||[]){const[i,j]=rect(a,b);M.O.push([i,F-h,j])}
  for(const[a,h,b,l]of t.E||[]){const[i,j]=rect(a,b);M.E.push([i,F-h,j,F-l,n]);lim(F,F-l);if(!open)M.bg.push([i,F-h,j,F-l])}
  for(const[a,b,h,v]of t.fan||[]){const[i,j]=rect(a,b);M.fan.push([i,j,F-h,d,v||860])}
  for(const[a,h,b,l]of t.lift||[]){const[i,j]=rect(a,b);M.lift.push([i,F-h,j,F-l])}
  for(const[a,h]of t.bags||[])M.bags.push([X(a),F-h]);for(const a of t.cans||[])M.cans.push([X(a),F]);
  for(const[a,h,b,l]of t.H||[]){const[i,j]=rect(a,b);M.L.push([i,F-h,j,F-l])}
  for(const[a,h,b,l]of t.R||[])line(p+a,F-h,p+b,F-l);p+=t.w}};
 const b={
  // rua: head é a altura livre; open deixa o céu aberto
  run(list,o={}){const head=o.head||12,L=list.reduce((s,t)=>s+t.w,0);if(!L)return b;n++;lim(F-(o.open?13:head),F);carve(x,o.open?F-60:F-head,x+(L-1)*d,F-1,o.open);lay(list,head,o.open);zone({k:'run',F,y0:o.open?F-60:F-head,y1:F+4},x,x+(L-1)*d);x+=L*d;return b},
  to(X,o){const w=(X-x)*d;if(w<0)throw new Error(def.name+': passou '+(-w)+' blocos do ponto '+X);return w?b.run([m.g(w)],o):b},
  // degraus grandes: up blocos cada um (negativo desce)
  steps(k,up,w,o={}){const f0=F;n++;for(let i=0;i<k;i++){F-=up;lim(F-13,F);carve(x+i*w*d,o.open?F-60:F-(o.head||12),x+(i*w+w-1)*d,F-1,o.open)}const[t,u]=cols(f0,F);zone({k:'run',F:null,y0:o.open?t-60:t-(o.head||12),y1:u+1},x,x+(k*w-1)*d);x+=k*w*d;return b},
  /* subida: 'wall' de parede em parede; 'ledge' de laje em laje, com a primeira fechada até o chão; 'wind' vento; 'fork' paredes logo na entrada ou vento lá no fundo */
  climb(s,rise,turn,o={}){n++;const w={wall:5,wind:5,ledge:10,fork:12}[s],e=x+(w-1)*d,G2=F-rise,P=[];lim(G2-10,F);
   carve(x,G2-(o.open?60:8),e,F-1,o.open);if((s==='wall'||s==='fork')){const l=cols(x-d,x-2*d);M.L.push([l[0],turn?G2:o.open?G2-1:G2-8,l[1],F-5])}
   if(s==='wind')M.lift.push([...cols(x,e),0,0].map((v,i)=>[v,G2,cols(x,e)[1],F-1][i]));
   if(s==='ledge')for(let r=F-3,i=0;r>G2+1;r-=4,i++){const p=i%2?cols(x,x+4*d):cols(e,e-4*d);if(i)M.O.push([p[0],r,p[1]]);else M.L.push([p[0],r,p[1],F-1]);P.push([(p[0]+p[1]+1)/2,r])}
   let mid=null;if(s==='fork'){const a=cols(x+5*d,x+6*d),l=cols(x+7*d,e);M.L.push([a[0],G2,a[1],F-5]);M.lift.push([l[0],G2,l[1],F-1,420]);mid=(a[0]+a[1]+1)/2}
   const out=turn?x-2*d+.5:e+2*d+.5;zone({k:'up',s,F,F2:G2,a:Math.min(x,e),b:Math.max(x,e)+1,far:d,e:turn?-d:d,P,out:[out,G2],mid,y0:G2-(o.open?60:8),y1:F},x,e);
   F=G2;if(turn){x-=d;d=-d}else x+=w*d;return b},
  drop(h,turn,w=7){n++;const e=x+(w-1)*d;lim(F-9,F+h);carve(x,F-9,e,F+h-1,0);zone({k:'down',F:F+h,h,a:Math.min(x,e),b:Math.max(x,e)+1,e:turn?-d:d,y0:F-9,y1:F+h},x,e);F+=h;if(turn){x-=d;d=-d}else x+=w*d;return b},
  // descidão (dy positivo) ou ladeira para cima (dy negativo)
  slope(dy,L,o={}){n++;const head=o.head||9,t=Math.min(F,F+dy),u=Math.max(F,F+dy);lim(t-(o.open?13:head),u);carve(x,o.open?t-60:t-head,x+(L-1)*d,u-1,o.open);line(0,F,L,F+dy);for(const c of o.bags||[])M.bags.push([x+c*d,Math.round(F+dy*c/L)-2]);for(const c of o.cans||[])M.cans.push([x+c*d,F+dy*(c+.5)/L]);zone({k:'run',F:null,y0:o.open?t-60:t-head,y1:u+1},x,x+(L-1)*d);F+=dy;x+=L*d;return b},
  // zigue-zague: ladeira para um lado, cai, ladeira para o outro
  zig(k,dy,L,o={}){for(let i=0;i<k;i++)b.slope(dy,L,{head:7,bags:[L>>1],...(i?{}:o)}).drop(9,1,6);return b},
  // rajada: vento inclinado que joga por cima do vão; quem cair corre pelo fundo e sobe pelas lajes
  gun(gap,rise,o={}){n++;const L=3+gap,h=Math.max(0,rise)*T+300,vy=-Math.sqrt(4400*h),t=(-vy+Math.sqrt(4400*(h-rise*T)))/2200,v=(gap+4.5)*T/t,P=[],hi=Math.min(F,F-rise),gx=x+(d>0?1.5:-.5);
   lim(hi-(o.open?14:12),F+3);carve(x,o.open?F-60:hi-12,x+(L-1)*d,F-1,o.open);const[p,q]=cols(x+3*d,x+(L-1)*d);M.E.push([p,F,q,Math.max(F+2,F-rise-1),n]);if(!o.open)M.bg.push([p,F,q,Math.max(F+2,F-rise-1)]);
   for(let r=F,k=0;r>F-rise+1;r-=4,k++){const c=cols(x+(L-1-(k%2)*6)*d,x+(L-5-(k%2)*6)*d);if(k)M.O.push([c[0],r,c[1]]);else M.L.push([c[0],r,c[1],F+2]);P.push([(c[0]+c[1]+1)/2,r])}
   M.guns.push([gx,F,d,v,vy,t,rise,h]);M.bags.push([x+(4+(gap>>1))*d,F+1]);zone({k:'run',F:null,gun:F,P,out:[x+(L+1)*d+.5,F-rise],y0:o.open?F-60:hi-12,y1:Math.max(F+4,F-rise+1)},x,x+(L-1)*d);x+=L*d;F-=rise;return b}};
 def.go(b);if(F!==0||x!==0||d!==1)throw new Error(def.name+' não fecha a volta: x '+x+' F '+F+' d '+d);
 let a=1e9,c=-1e9;for(const r of M.C){a=Math.min(a,r[0]);c=Math.max(c,r[2])}
 const X=4-a,Y=3-top,R4=([p,q,r,s,...o])=>[p+X,q+Y,r+X,s+Y,...o];for(const k of['S','G','E','L','C','lift','bg'])M[k]=M[k].map(R4);M.R=M.R.map(R4);M.O=M.O.map(([p,q,r])=>[p+X,q+Y,r+X]);M.fan=M.fan.map(([p,q,r,s,v])=>[p+X,q+X,r+Y,s,v]);for(const k of['bags','cans','guns'])M[k]=M[k].map(([p,q,...o])=>[p+X,q+Y,...o]);
 let s0=0;const mv=([p,q])=>[p+X,q+Y];for(const z of M.Z){z.x0+=X;z.x1+=X;z.y0+=Y;z.y1+=Y;for(const k of['F','F2','gun'])if(z[k]!=null)z[k]+=Y;for(const k of['a','b','mid'])if(z[k]!=null)z[k]+=X;if(z.P)z.P=z.P.map(mv);if(z.out)z.out=mv(z.out);z.len=z.k==='run'?z.x1-z.x0:z.k==='up'?z.F-z.F2:z.h;z.s0=s0;s0+=z.len}
 M.LAP=s0;M.W=c+X+5;M.HH=bot+Y+4;M.sx=X;M.sy=Y;return M}

const OP={open:1},H9={head:9};
// Cada pista tem o seu jeito; o que todas têm é viga para se pendurar.
const MAPS=[
// A de aprender: vigas, blocos e um porão; volta pelo elevador de vento.
{name:'Cerrado',tag:'fácil',th:0,pv:[62,-3],go(b){b.run([m.g(26),m.box(3,1),m.g(8),m.box(3,2),m.g(7),m.bag(2),m.g(5),m.hook(14),m.g(8),m.loft(34,1),m.g(7),m.box(4,3),m.g(8),m.cross(26,[12]),m.g(8,4),m.bag(2),m.g(6)],OP)
  .drop(16,1,10).run([m.g(8),m.box(3,2),m.g(8),m.hook(16),m.g(8),m.cellar(26),m.g(8),m.bag(2),m.g(6),m.slide(7),m.g(8),m.posts(3),m.g(8,4),m.stairs(),m.g(7),m.hook(14),m.g(7)]).to(-1).climb('wind',16,1)}},
// Rajadas inclinadas por cima dos vãos, dunas, estacas do píer e uma gruta em degraus.
{name:'Praia',tag:'fácil',th:1,pv:[50,-3],go(b){b.run([m.g(26),m.box(5,1),m.g(6),m.bag(2),m.g(5)],OP).gun(20,0,OP).run([m.g(7),m.hill(3,6,3,10),m.hill(4,6,3,14),m.g(6),m.hook(18),m.g(6)],OP).gun(18,5,OP).run([m.g(8),m.posts(3),m.g(6),m.bag(2),m.g(4),m.cross(24,[10]),m.g(5)],OP).steps(5,-1,4,OP).run([m.g(6)],OP)
  .drop(18,1,9).run([m.g(8),m.pit(5),m.g(7),m.loft(34,1),m.g(7),m.bag(2),m.g(5)]).steps(3,-2,5).run([m.g(6),m.hook(18),m.g(7,3),m.slide(6),m.g(7)]).climb('ledge',6,0).run([m.g(7),m.bag(2),m.g(6),m.hook(14),m.g(7),m.box(4,1),m.g(6)]).to(-1).climb('ledge',18,1)}},
// Cipós: quase tudo é travessia pendurada, entre copas e passarelas.
{name:'Mata',tag:'média',th:2,pv:[80,-9],go(b){b.run([m.g(24),m.box(3,2),m.g(6),m.bag(2),m.g(4),m.hook(16),m.g(6)],OP).climb('ledge',9,0,OP).run([m.g(5),m.cross(30,[13]),m.g(6),m.deck(24),m.g(5),m.hook(18),m.g(6),m.bag(3),m.g(4)],OP).steps(3,-3,6,OP).run([m.g(6),m.slide(8),m.g(6),m.loft(36),m.g(6)],OP)
  .drop(17,1,8).run([m.g(8),m.box(3,3),m.g(7),m.hook(16),m.g(6)]).drop(9,0,7).run([m.g(7),m.bag(2),m.g(5),m.cross(28,[12]),m.g(6),m.slide(7),m.g(6)]).climb('wall',9,0).run([m.g(7),m.deck(22),m.g(6),m.bag(2),m.g(5),m.hook(14),m.g(6)]).to(-1).climb('fork',17,1)}},
// Atravessa o cânion pendurado e desce em zigue-zague, escorregando de um lado para o outro. A volta é toda para cima.
{name:'Cânion',tag:'média',th:3,pv:[124,14],go(b){b.run([m.g(24),m.box(3,2),m.g(6),m.bag(2),m.g(4),m.cross(32,[14]),m.g(6),m.box(4,3),m.g(7),m.hook(16),m.g(6)],OP).zig(2,8,28,OP).slope(8,28,{head:7,bags:[10,20]}).drop(13,1,7)
  .run([m.g(7),m.hook(18),m.g(6),m.box(3,3),m.g(6),m.bag(2),m.g(5)],H9).to(96,H9).climb('fork',17,0).run([m.g(6),m.bag(2),m.g(5),m.hook(16),m.g(6)],H9).climb('wall',14,0).run([m.g(6),m.slide(7),m.g(6),m.box(3,2),m.g(5)],H9).to(-1,H9).climb('ledge',24,1)}},
// Entra pela rua, sobe andar por andar (lajes, paredes, elevador de vento), corre no telhado e desce escorregando por fora.
{name:'Prédio',tag:'média',th:4,pv:[26,-17],go(b){b.run([m.g(24),m.box(3,2),m.g(6),m.slide(6),m.g(6),m.bag(2),m.g(4),m.hook(11),m.g(2)],H9).climb('ledge',14,1).run([m.g(7),m.bag(3),m.g(4),m.hook(16),m.g(6),m.box(4,2),m.g(6,3),m.slide(6)],H9).to(-1,H9).climb('wall',14,1).run([m.g(7),m.box(3,3),m.g(6),m.cross(24,[10]),m.g(6),m.bag(2),m.g(5)],H9).to(70,H9).climb('wind',14,1)
  .run([m.g(7),m.box(4,2),m.g(6),m.hook(16),m.g(6),m.deck(22),m.g(5)],OP).to(-7,OP).slope(15,40,{open:1,bags:[12,28]}).drop(13,1,8).slope(14,38,{bags:[18]}).to(0,H9)}},
// Pista de esqui: descidões, valetas que lançam de volta para cima e uma queda longa.
{name:'Serra',tag:'difícil',th:5,pv:[50,3],go(b){b.run([m.g(24),m.box(3,2),m.g(3)],OP).slope(10,30,{open:1,bags:[15]}).slope(-4,12,OP).run([m.g(5),m.hook(18),m.g(5)],OP).slope(12,34,{open:1,bags:[10,22]}).slope(-5,12,OP).run([m.g(6),m.box(3,3),m.g(5),m.bag(2),m.g(4)],OP).slope(7,20,OP).run([m.g(6)],OP)
  .drop(22,1,8).run([m.g(8),m.slide(8),m.g(6),m.bag(3),m.g(6),m.box(3,3),m.g(6),m.hook(16),m.g(5)],H9).climb('ledge',12,0).run([m.g(7),m.hook(16),m.g(6,3),m.box(3,2),m.g(5)],H9).climb('wall',10,0).run([m.g(7),m.bag(2),m.g(5),m.slide(6),m.g(5),m.hook(14),m.g(5)],H9).to(-1,H9).climb('fork',20,1)}},
// Rajadas, esteiras e zigue-zague de andares até o fundo; depois escala a torre inteira de volta.
{name:'Usina',tag:'difícil',th:6,pv:[40,-3],go(b){b.run([m.g(24),m.tower(3),m.g(7),m.bag(2),m.g(4)],OP).gun(20,0,OP).run([m.g(8),m.belt(8),m.g(7),m.bag(3),m.g(5)],OP).drop(14,1,7).run([m.g(7),m.slide(7),m.g(9),m.belt(8),m.g(2),m.box(3,3),m.g(6),m.hook(14),m.g(6)],H9).to(13,H9).drop(14,1,7).run([m.g(7),m.bag(2),m.g(5),m.hook(16),m.g(8),m.belt(8),m.g(2)],H9).to(76,H9).drop(16,1,7).run([m.g(7),m.box(3,2),m.g(6)]).gun(18,0).run([m.g(7),m.bag(2),m.g(5),m.hook(16),m.g(5)]).to(-12)
  .climb('ledge',16,0).run([m.g(3),m.bag(2),m.g(3)],H9).climb('wall',14,1).to(-12,H9).climb('fork',14,0)}},
// Toda embaixo da terra: paredes, estacas, uma rampa enorme e muito cristal no caminho.
{name:'Gruta',tag:'difícil',th:7,pv:[84,-12],go(b){b.run([m.g(24),m.bag(2),m.g(5),m.hook(16),m.g(6)]).climb('wall',10,0).run([m.g(6),m.cross(30,[13]),m.g(5)]).slope(16,40,{bags:[14,28]}).slope(-4,10).run([m.g(6),m.box(3,2),m.g(6)])
  .drop(20,1,8).run([m.g(7),m.hook(18),m.g(6),m.posts(3),m.g(6),m.bag(2),m.g(4)]).drop(8,0,7).slope(6,18).run([m.g(6),m.bag(2),m.g(5),m.cross(24,[10]),m.g(6)]).to(27).climb('fork',18,0).run([m.g(5)]).to(-1).climb('ledge',18,1)}}].map(course);

// Como joga cada nível de bot. v: velocidade; az: distração; w: a que altura do deslize pula de uma parede para a outra; up: chance de pegar o caminho das paredes;
// sl: deslizes emendados para embalar; pz: pausa entre eles; ut: demora para usar o item; iq: usa cada item na hora certa e pula para pegar caixa alta.
const LV=[
 {v:.88,az:1.6,w:-120,up:.45,sl:0,pz:0,ut:[.6,2.5],iq:0},
 {v:1,az:.7,w:-600,up:.6,sl:1,pz:1.1,ut:[.4,1.6],iq:0},
 {v:1.05,az:.12,w:-600,up:.95,sl:6,pz:.2,ut:[.12,.5],iq:1}];
function create(cfg){ // cfg: {map, dif, demo, train, net, slots:[{c,name,h,dif}]}
const M=MAPS[cfg.map],DIF=cfg.dif|0,demo=!!cfg.demo,train=!!cfg.train,W=M.W,MH=M.HH,LAP=M.LAP,Z=M.Z,grid=new Uint8Array(W*MH);
const S={M,W,MH,LAP,grid,R:[],shots:[],pud:[],waves:[],bags:[],cans:[],cam:{x:900,y:500},frame:1,rt:0,phase:'count',pt:3,win:-1,round:0,ev:[],quiet:false,predict:false,demo,train,lap:0,best:0};
{const f=(a,b,c,d,v)=>{for(let y=Math.max(0,b);y<=Math.min(MH-1,d);y++)for(let x=a;x<=c;x++)grid[y*W+x]=v};grid.fill(1);
 M.C.forEach(r=>f(r[0],r[1],r[2],r[3],0));M.E.forEach(r=>f(r[0],r[1],r[2],r[3],0));M.L.forEach(r=>f(...r,1));
 for(const[a,b,c,d]of M.R)for(let x=a;x<c;x++){const y=Math.floor(Math.min(b+(d-b)*(x-a)/(c-a),b+(d-b)*(x+1-a)/(c-a))+1e-6);f(x,y,x,Math.max(b,d)-1,8)}
 M.S.forEach(r=>f(...r,4));M.G.forEach(r=>f(...r,2));M.O.forEach(([a,y,b])=>f(a,y,b,y,3));
 S.bags=M.bags.map(([x,y])=>({x:x*T+20,y:y*T+16,t:0}));S.cans=M.cans.map(([x,y])=>({x:x*T+20,y:y*T,t:0}))}
// 0 vazio, 1 piso e parede, 2 viga de gancho, 3 piso só por cima, 4 bloco, 8 corpo de rampa (quem segura é a linha da rampa)
const at=(x,y)=>x<2||x>W-3||y<-70||y>=MH?1:y<0?grid[x]===1?1:0:grid[y*W+x];
const sol=(x,y)=>{const t=at(x,y);return t!==0&&t!==3&&t!==8};
const ramp=(x,y0)=>{let o=null;const X=x/T;for(const[a,b,c,d]of M.R)if(X>=a&&X<=c){const y=(b+(d-b)*(X-a)/(c-a))*T;if(!o||Math.abs(y-y0)<Math.abs(o.y-y0))o={y,s:(d-b)/(c-a)}}return o};
const windy=(x,y)=>{const X=Math.floor(x/T),Y=Math.floor(y/T);for(const l of M.lift)if(X>=l[0]&&X<=l[2]&&Y>=l[1]&&Y<=l[3])return l[4]||640;return 0};
S.R=cfg.slots.map((s,i)=>({n:i,c:s.c,name:s.name,h:!!s.h,L:LV[s.dif??DIF]||LV[0],pts:0,gone:false}));
// Efeitos para a tela e o som; l = corredor cujo próprio navegador já prevê o efeito.
const ev=(e,a,l)=>{if(!S.quiet)S.ev.push({e,l,...a})};
const puff=(x,y,c,n=8,v=220,l)=>ev('puff',{x:Math.round(x),y:Math.round(y),c,n,v},l),text=(r,t)=>ev('text',{i:r.n,t}),snd=(s,r,l)=>ev('snd',{s,i:r?r.n:-1},l);

function reset(){S.shots=[];S.pud=[];S.waves=[];S.frame=1;S.hurry=false;S.rt=0;S.phase='count';S.pt=demo?.2:3;S.win=-1;S.bags.forEach(b=>b.t=0);S.cans.forEach(b=>b.t=0);
 const n=S.R.length;
 S.R.forEach((r,i)=>{const pos=(i+S.round)%n,x=(M.sx+14-pos*.8)*T; // a ordem de largada gira a cada rodada
  Object.assign(r,{x,y:M.sy*T,z:0,vx:0,vy:0,f:1,gr:true,wall:0,wd:1,wt:0,ct:0,dj:true,sl:false,sc:0,kv:0,kt:0,lw:0,gl:false,hk:null,ht:0,hx:0,hy:0,it:null,stun:0,slow:0,ice:0,imm:0,cof:0,pull:0,sh:0,sa:0,tr:0,fly:false,alive:!r.gone,out:0,p:x/T-M.sx,ls:x/T-M.sx,run:0,lead:false,draft:1,on:false,k:{},pk:{},ai:{nh:0,ht:0,jt:-1,dir:1,ut:1,st:0,bp:0,lazy:0,z:-1,lane:0,tg:0,ch:0,cw:.8},skill:r.L.v+(demo?0:Math.random()*.03-.015)})});
 S.round++;S.lap=0;S.cam.x=(M.sx+14)*T+150;S.cam.y=M.sy*T-150}
// em que trecho da pista o corredor está, e quanto já andou na volta
const inz=(z,x,y)=>x>=z.x0&&x<z.x1&&y>z.y0&&y<=z.y1+.01;
function where(r){const x=r.x/T,y=r.y/T,n=Z.length;if(!inz(Z[r.z],x,y))for(const o of[1,-1,2,-2,3,-3,4]){const j=(r.z+o+n)%n;if(inz(Z[j],x,y)){r.z=j;break}}
 const z=Z[r.z],s=z.k==='run'?(z.d>0?x-z.x0:z.x1-x):z.k==='up'?z.F-y:y-z.F+z.h;return z.s0+Math.max(0,Math.min(z.len,s))}
function ray(r){const d=r.f,x=r.x,y=r.y-34;for(let l=20;l<560;l+=8){const X=x+d*l*.707,Y=y-l*.707,t=at(Math.floor(X/T),Math.floor(Y/T));if(t===2)return{x:X,y:Y,ok:1};if(t===1||t===4)return{x:X,y:Y,ok:0}}return{x:x+d*396,y:y-396,ok:0}}
const blocked=(x,y,h)=>{for(let ty=Math.floor((y-h+1)/T);ty<=Math.floor((y-1)/T);ty++)for(const e of[-14,14])if(sol(Math.floor((x+e)/T),ty))return true;return false};
const ahead=(r,d,n,h)=>{const ex=Math.floor((r.x+d*n)/T);for(let ty=Math.floor((r.y-h+1)/T);ty<=Math.floor((r.y-1)/T);ty++)if(sol(ex,ty))return true;return false};
const tallWall=r=>{const ex=Math.floor((r.x+r.wd*18)/T),F=Math.floor((r.y-1)/T);let n=0;for(let y=F;y>F-9&&at(ex,y)===1;y--)n++;if(!n)return false;for(let y=F+1;y<F+9&&at(ex,y)===1;y++)n++;return n>=6};
function hurt(r,s,o={}){if(!r.alive)return false;if(r.sh>0){r.sh=0;r.imm=.6;ev('shield',{i:r.n});snd('shield',r);return false}if(r.imm>0)return false;r.stun=s;r.imm=s+1.1;r.hk=null;r.kt=0;Object.assign(r,o);if(blocked(r.x,r.y,54)){r.sl=true;r.vy=0}else r.sl=false; // dentro do túnel continua abaixado
 puff(r.x,r.y-30,CH[r.c][1],10);snd('hurt',r);return true}

function step(r,dt){
 const k=r.k,P=r.pk,me=r.n;for(const t of['stun','slow','ice','imm','cof','pull','sh','wt','ht','sc','kt','tr'])if(r[t]>0)r[t]-=dt;
 const off=r.stun>0||r.ice>0,dir=off?0:(k.r?1:0)-(k.l?1:0),press=n=>k[n]&&!P[n]&&!off;
 if(dir)r.f=dir;
 const boost=!off&&r.cof>0;r.on=boost;
 // Deslize: entra com um empurrão e quase não perde velocidade.
 const want=k.d&&!off;
 if(want&&r.gr&&!r.sl){r.sl=true;const v=Math.abs(r.vx),d=v>40?Math.sign(r.vx):r.f;
  if(v>120&&r.sc<=0){r.vx=d*Math.min(880,Math.max(v+100,650));r.sc=.45;puff(r.x,r.y,'#ffffff',5,150,me);snd('slide',r,me)}else r.vx=d*Math.max(v,480)}
 if(r.sl){if((!want||!r.gr)&&!blocked(r.x,r.y,54))r.sl=false}else if(r.gr&&blocked(r.x,r.y,54))r.sl=true;
 let max=(boost?685:RUN)*(r.gr?1+Math.max(-.16,Math.min(.14,r.sa*Math.sign(r.vx)*.3)):1)*(r.h?1:r.skill)*(r.draft||1);if(r.slow>0)max*=.45;
 if(r.ice>0)r.vx*=1-4*dt;
 else if(r.pull>0){}
 else if(r.sl){const d=Math.sign(r.vx)||r.f,m=(off?140:boost?620:480)*(r.slow>0?.5:1),des=r.sa*d;r.vx=d*(des>.05&&!off?Math.min(930,Math.abs(r.vx)+des*1500*dt):Math.max(m,Math.abs(r.vx)-(off?900:des<-.05?700:130)*dt)); // na descida o deslize acelera
  if(dir&&dir!==d)r.vx=dir*m}
 else if(dir){const a=r.gr?2100:1750;if(r.vx*dir<max)r.vx=Math.min(max,r.vx*dir+(r.vx*dir<0?a*2:a)*dt)*dir;else r.vx-=dir*450*dt}
 else if(!r.hk)r.vx-=Math.sign(r.vx)*Math.min(Math.abs(r.vx),(r.gr?2200:350)*dt);
 // Pulo, pulo na parede, pulo duplo. Dentro do vento só se sobe: parede e pulo no ar voltam a valer fora dele.
 const wind=r.hk?0:windy(r.x,r.y-20);if(wind){r.wt=0;r.gl=false}
 r.ct=r.gr?.1:r.ct-dt;
 if(press('j')){
  if(r.ct>0&&!(r.sl&&blocked(r.x,r.y,54))){r.vy=-840;r.ct=0;r.gr=false;r.dj=true;r.sl=false;puff(r.x,r.y,'#ffffff',4,120,me);snd('jump',r,me)}
  else if(r.wt>0){r.vy=r.gl&&r.vy<-60?-990:-820;r.gl=false;r.vx=-r.wd*470;r.f=-r.wd;r.wt=0;r.kt=0;r.dj=true;puff(r.x+r.wd*14,r.y-20,'#ffffff',5,140,me);snd('wall',r,me)}
  else if(r.dj&&!r.hk&&!wind){r.vy=-740;r.dj=false;puff(r.x,r.y,'#ffffff',5,140,me);snd('dbl',r,me)}}
 if(r.gl&&(r.vy>=0||!(r.wt>0)))r.gl=false;if(r.vy<-320&&!k.j&&!r.fly&&!r.hk&&!r.gl)r.vy+=2600*dt;if(r.vy>=0)r.fly=false;
 // Gancho
 if(press('g')){const q=ray(r);if(q.ok){r.hk={x:q.x,y:q.y,l:Math.hypot(q.x-r.x,q.y-r.y+34),q:0};r.dj=true;snd('hook',r,me);
   // do chão: a corda recolhe depressa e já tira do chão, sem perder a corrida
   if(r.gr&&!blocked(r.x,r.y,54)){r.hk.q=Math.max(130,(r.y-34-q.y)*.7);r.vy=-430;r.vx=r.f*Math.max(r.vx*r.f,500);r.gr=false;r.sl=false;r.ct=0}}else{r.ht=.16;r.hx=q.x;r.hy=q.y;snd('miss',r,me)}}
 if(r.hk&&(!k.g||off)){r.vy-=170;r.vx*=1.06;r.hk=null;r.fly=true}
 if(r.gr||r.hk)r.lw=0;
 r.vy+=(r.gl&&!want?1500:2200+(want&&!r.gr&&!r.hk?1900:0))*dt;if(r.vy>1250)r.vy=1250; // segurar deslizar no ar desce mais rápido
 if(wind&&!r.hk){if(r.vy>-wind)r.vy=Math.max(-wind,r.vy-9000*dt);r.dj=true;r.fly=true;r.lw=0;if(r.gr)r.gr=false} // vento: fácil, mas pular de parede em parede é mais rápido
 else if(r.wt>.1&&dir===r.wd&&!r.gr&&!want&&r.vy>260&&tallWall(r))r.vy=260; // parede alta: gruda e escorrega; caixote baixo não segura ninguém
 if(r.hk){const h=r.hk,hy=h.y+34;h.l=Math.max(130,h.l-(h.q&&h.l>h.q?760:170)*dt);
  if(r.gr)r.gr=false;if(r.vx*r.f<900)r.vx+=r.f*700*dt; // o balanço embala
  let nx=r.x+r.vx*dt,ny=r.y+r.vy*dt,dx=nx-h.x,dy=ny-hy,d=Math.hypot(dx,dy)||1;
  if(d>h.l){const sp=Math.hypot(r.vx,r.vy);nx=h.x+dx/d*h.l;ny=hy+dy/d*h.l;const vx=(nx-r.x)/dt,vy=(ny-r.y)/dt,v=Math.hypot(vx,vy)||1,m=Math.min(980,Math.max(v,Math.min(sp,v+300)));r.vx=vx/v*m;r.vy=vy/v*m}
  if(dx*r.f>0&&dy<h.l*.55){r.hk=null;r.vy-=120;r.fly=true}}
 // Horizontal. Bater não gruda: a queda segue normal, e passando da quina a velocidade volta.
 const hh=r.sl?28:54;
 if(r.kt>0&&dir===r.wd&&!ahead(r,dir,18,hh)){r.vx=dir*Math.max(Math.abs(r.vx),r.kv*.94);r.kt=0}
 const sd=Math.sign(r.vx);let nx=r.x+r.vx*dt;r.wall=0;
 if(sd){const ex=Math.floor((nx+sd*15)/T);let hit=0,top=0;for(let ty=Math.floor((r.y-hh+1)/T);ty<=Math.floor((r.y-1)/T);ty++)if(sol(ex,ty)){if(!hit)top=ty;hit=1}
  if(hit){const up=r.y-top*T;if(up>0&&up<=20&&!blocked(nx,top*T,hh)){r.y=top*T;if(r.vy>0)r.vy=0}
   else{if(Math.abs(r.vx)>150){r.kv=Math.abs(r.vx);r.kt=.3}const vx=Math.abs(r.vx);nx=sd>0?ex*T-15.01:(ex+1)*T+15.01;r.wall=sd;r.wd=sd;r.wt=wind?0:.15;r.vx=0;if(r.hk&&!r.gr)r.hk=null;
    // chegou em uma parede alta nova: o embalo vira uma deslizada para cima. Voltar para a mesma parede não dá de novo.
    const id=sd*(ex+1);if(!wind&&!r.gr&&dir===sd&&!want&&r.lw!==id&&tallWall(r)){r.lw=id;if(r.vy<300){r.vy=Math.min(r.vy,-Math.min(540,230+vx*.55));r.gl=true;puff(r.x+sd*14,r.y-20,'#ffffff',3,90,me)}}}}}
 r.x=nx;
 // Vertical
 const oy=r.y,a=Math.floor((r.x-14)/T),b=Math.floor((r.x+14)/T);let ny=r.y+r.vy*dt;const was=r.gr;r.gr=false;
 if(r.vy>=0){const ty=Math.floor(ny/T);for(let x=a;x<=b;x++){const t=at(x,ty);if(t&&t!==8&&(t!==3||(oy<=ty*T+.5&&!(k.d&&!r.sl&&dir===0)))){if(r.vy>500){puff(r.x,ty*T,'#ffffff',4,110,me);snd('land',r,me)}ny=ty*T;r.vy=0;r.gr=true;break}}}
 else{const ty=Math.floor((ny-hh)/T);for(let x=a;x<=b;x++)if(sol(x,ty)){ny=(ty+1)*T+hh+.01;r.vy=0;break}}
 {const q=ramp(r.x,r.y);r.sa=0;if(q&&r.vy>=0&&ny>=q.y-(was?22:0)&&oy<=q.y+30){if(r.vy>500){puff(r.x,q.y,'#ffffff',4,110,me);snd('land',r,me)}ny=q.y;r.vy=0;r.gr=true;r.sa=q.s}}
 r.y=ny;
 if(r.gr)for(const[A,B,y,d,V]of M.fan)if(r.y===y*T&&r.x>A*T&&r.x<(B+1)*T){if(r.vx*d>200&&r.vx*d<V)r.vx=d*Math.min(V,Math.max(r.vx*d,RUN)+900*dt)}
 if(!off&&!(r.pull>0))M.guns.forEach(([X,Y,d,v,vy,t,up,h],j)=>{const e=Y*T-r.y,fx=X*T+d*Math.max(0,e)*v/-vy; // a rajada é inclinada: pega quem corre e quem pula por cima
  if(e>-3&&e<330&&Math.abs(r.x-fx)<64&&r.vx*d>=0){const H=Math.max(170,h-e),w=-Math.sqrt(4400*H),q=(-w+Math.sqrt(4400*Math.max(20,H-(up*T-e))))/2200;Object.assign(r,{y:r.y-2,vx:(X*T+d*v*t-r.x)/q,vy:w,f:d,pull:q,gr:false,sl:false,hk:null,dj:true,fly:true,wt:0,kt:0,ct:0,lw:0,gl:false});ev('gun',{i:me,j},me);snd('gun',r,me)}});
 for(const c of S.cans)if(c.t<=0&&Math.abs(c.x-r.x)<28&&r.y>c.y-34&&r.y<=c.y+2){c.t=7;if(r.sh>0){if(!S.predict){r.sh=0;ev('shield',{i:r.n});snd('shield',r)}}else{r.vx*=r.sl?.85:.5;r.tr=.35}if(!S.predict){puff(c.x,c.y-16,'#d79a55',12,320);snd('can',r)}}
 if(!S.predict){ // só quem manda na partida decide itens
  for(const c of S.bags)if(c.t<=0&&!r.it&&Math.hypot(c.x-r.x,c.y-r.y+27)<48){c.t=BOX;const o=r.lead&&!train?['caixote','corrida','impacto','escudo']:ITK;r.it=o[Math.random()*o.length|0];r.ai.ut=r.L.ut[0]+Math.random()*r.L.ut[1];puff(c.x,c.y,'#ffd23d',12,280);snd('bag',r)}
  for(const p of S.pud)if(p.t>0&&p.o!==r.n&&Math.abs(p.x-r.x)<30&&r.y>p.y-34&&(p.y<p.b?r.y-54<p.y:r.y<=p.y+2)&&r.imm<=0){p.t=0;puff(p.x,p.y-16,'#d79a55',16,360);if(hurt(r,.35,{vx:r.vx*.5,vy:-200}))text(r,'Tropeçou!');snd('can',r)}
  if(press('i')&&r.it)use(r)}
 r.run+=Math.abs(r.vx)*dt*.033;
 const s=where(r);let ds=s-r.ls;if(ds>LAP/2)ds-=LAP;if(ds<-LAP/2)ds+=LAP;
 if(train&&Math.floor((r.p+ds)/LAP)>Math.floor(r.p/LAP)){if(!S.best||S.lap<S.best)S.best=S.lap;ev('lap',{s:S.lap});S.lap=0}
 r.p+=ds;r.ls=s;r.pk={...k}}
const waveH=w=>43+(WAVE-w.t)*132; // o sopro abre conforme avança
function use(r){const al=S.R.filter(q=>q.alive&&q!==r).sort((a,b)=>b.p-a.p),tg=al[0],n=r.it,first=!tg||r.p>tg.p; // alvo é sempre o primeiro; se o primeiro é você, o segundo
 r.it=null;text(r,IT[n][0]+'!');snd('use',r);
 if(n==='missil'&&tg)S.shots.push({x:r.x,y:r.y-30,g:tg.n,t:2.4,vx:r.f*700,vy:-200});
 if(n==='flecha'&&tg){ev('line',{a:r.n,b:tg.n});if(Math.hypot(tg.x-r.x,tg.y-r.y)<1500){const d=Math.sign(tg.x-r.x)||1;if(hurt(tg,.35,{vx:(first?d:-d)*460,vy:-240,pull:.3})&&!first){r.vx=d*900;r.vy=Math.min(r.vy,-240);r.pull=.3}}}
 if(n==='caixote'){let x=r.x-r.f*34;if(sol(Math.floor(x/T),Math.floor((r.y-6)/T)))x=r.x;let y=Math.floor((r.y+2)/T);while(!at(Math.floor(x/T),y)&&y<MH)y++;let b=y*T;const q=ramp(x,b);if(q&&Math.abs(q.y-b)<=T+4)b=q.y;b=Math.round(b);S.pud.push({x:Math.round(x),y:Math.min(b,Math.round(r.y)),b,v:0,t:16,o:r.n})} // sai de onde você está; no ar, cai até o chão (b)
 if(n==='impacto'){ev('roar',{i:r.n,x:Math.round(r.x),y:Math.round(r.y-30)});ev('shake',{v:7});for(const q of al)if(Math.hypot(q.x-r.x,q.y-r.y)<360)hurt(q,.4,{vx:(Math.sign(q.x-r.x)||-r.f)*580,vy:-380,pull:.25})}
 if(n==='corrida'){r.cof=2.5;r.slow=0}
 if(n==='gelo'){S.waves.push({x:Math.round(r.x+r.f*30),y:Math.round(r.y-32),f:r.f,t:WAVE,o:r.n});snd('ice',r)}
 if(n==='escudo')r.sh=SHIELD}

// Bot difícil: segura o item até valer a pena, mas não para sempre.
function sharp(r,a){const o=S.R.filter(q=>q!==r&&q.alive),dx=q=>(q.x-r.x)*r.f,near=(q,l)=>Math.hypot(q.x-r.x,q.y-r.y)<l,old=a.ut<-7;
 switch(r.it){
 case'impacto':return o.some(q=>near(q,300)&&q.imm<=0&&!(q.sh>0));
 case'caixote':return r.gr&&(old||o.some(q=>dx(q)<-70&&dx(q)>-620&&Math.abs(q.y-r.y)<90));
 case'gelo':return old||o.some(q=>dx(q)>50&&dx(q)<1050&&Math.abs(q.y-r.y)<60+dx(q)*.08&&q.imm<=0&&!(q.sh>0));
 case'escudo':return old||S.shots.some(s=>s.g===r.n&&Math.hypot(s.x-r.x,s.y-r.y)<620)||S.waves.some(w=>w.o!==r.n&&(r.x-w.x)*w.f>0&&(r.x-w.x)*w.f<420&&Math.abs(w.y-r.y)<150);
 case'flecha':{const L=o.sort((p,q)=>q.p-p.p)[0];return!r.lead&&L&&near(L,1450)&&L.imm<=0&&!(L.sh>0)||r.lead&&a.ut<-4}
 case'missil':{const L=o.sort((p,q)=>q.p-p.p)[0];return L&&L.imm<=0&&!(L.sh>0)}
 default:return r.gr||old}}
function think(r,dt){const a=r.ai,V=r.L,k={},X=r.x/T,F=Math.floor((r.y-1)/T),v=Math.abs(r.vx),z=Z[r.z];a.jt-=dt;
 if(a.z!==r.z){a.z=r.z;a.lane=Math.random()<V.up;a.dir=z.far||z.d;a.tg=0}
 const hop=(h=.3)=>{if(a.jt<=-.05)a.jt=h},touch=r.wt>.13;let d=z.d,run=true;
 // de laje em laje: mira a próxima acima
 const clamber=()=>{run=false;const L=[...z.P,z.out];if(r.gr||a.tg>=L.length){const i=L.findIndex(q=>q[1]*T<r.y-6);a.tg=i<0?L.length-1:i}const t=L[a.tg],dx=t[0]*T-r.x;d=Math.abs(dx)<16?0:Math.sign(dx);if(r.gr){if(Math.abs(dx)<330)hop(.32)}else if(r.dj&&r.vy>-90&&r.y>t[1]*T-6)hop(.3);else if(r.vy>0&&t[1]*T-r.y>34&&Math.abs(dx)<84&&d)k.d=1}; // passou da laje: desce rápido nela
 if(z.k==='up'){const low=r.y>z.F2*T+2;
  if(z.s==='ledge')clamber();
  else if(!low){d=z.e;if(!r.gr&&r.dj&&r.vy>-30&&r.wt<=0)hop(.3)}
  else if(z.s==='wind'||(z.mid&&(X-z.mid)*z.far>.6)){run=false;const c=z.mid?(z.far>0?(z.b+z.mid+1)/2:(z.a+z.mid-1)/2):(z.a+z.b)/2;d=r.y<(z.F2+1.2)*T?z.e:Math.abs(c-X)<.5?0:Math.sign(c-X)}
  else if(z.mid&&(cfg.lane??a.lane)&&r.y>(z.F-4)*T){run=false;d=z.far;k.d=0}
  else{run=false;if(r.wt>0&&r.vy>V.w){a.dir=r.y>(z.F-4.4)*T?z.far:-r.wd;hop(.28)}
   else if(r.gr){a.dir=z.far;if(z.mid?(X-(z.far>0?z.a:z.b))*z.far>.8:ahead(r,z.far,60,54))hop(.32)}
   else if(r.dj&&r.vy>-40&&r.wt<=0)hop(.3);d=a.dir}}
 else if(z.k==='down'&&r.y<(z.F-4)*T){run=false;const c=(z.a+z.b)/2;d=Math.abs(c-X)<.6?0:Math.sign(c-X);if(!r.gr&&r.y<(z.F-9)*T&&a.lazy<1)k.d=1;if(r.gr)d=z.d}
 else if(z.k==='down')d=z.e;
 else if(z.P&&r.y>(z.gun+.5)*T&&!(r.pull>0)){if(z.P.length)clamber()}
 if(run){
  const c=n=>Math.floor((r.x+d*(15+n))/T),near=14+v*.13,floor=n=>{for(let y=F+1;y<F+3;y++)if(at(c(n),y))return true;return false};
  let feet=false,head=false;for(let n=6;n<=near+26;n+=20){const x=c(n);if(sol(x,F)&&!(r.sa*d<0&&at(x,F)===1&&at(x-d,F)===8))feet=true;else if(sol(x,F-1)&&!feet)head=true}
  if(r.sl&&blocked(r.x,r.y,54))head=true;
  if(r.gr){if(head&&!feet)k.d=1;else if(feet)hop(.34);else if(!floor(16+v*.03)&&!at(c(16+v*.03),F+1)&&z.gun==null&&!(r.sa*d>0))hop(.36);
   else if(r.sa*d>.12&&a.lazy<1.2)k.d=1; // ladeira abaixo: escorrega
   if(!head)for(const q of S.cans)if(q.t<=0&&(q.x-r.x)*d>0&&(q.x-r.x)*d<95&&Math.abs(q.y-r.y)<5&&a.lazy<.7)hop(.16);
   if(!head)for(const q of S.pud)if(q.o!==r.n&&(q.x-r.x)*d>0&&(q.x-r.x)*d<110&&Math.abs(q.y-r.y)<5&&a.lazy<.6)hop(.2);
   if(V.iq&&!r.it&&!head)for(const q of S.bags){const dx=(q.x-r.x)*d,up=r.y-27-q.y;if(q.t<=0&&up>44&&up<175&&dx>20&&dx<v*Math.sqrt(up/620)+20)hop(.24)}
   // rua livre: emenda deslizes para passar da velocidade de corrida
   if(V.sl&&!feet&&!head&&!k.d&&a.jt<=-.05&&v>430&&r.sa*d>-.05){if(r.sl)k.d=r.sc>0?1:0;else if(a.cw>0)a.cw-=dt;else if(r.sc<=0){k.d=1;if(++a.ch>=V.sl){a.ch=0;a.cw=V.pz*(.7+Math.random()*.6)}}}}
  else if(!(r.pull>0)){let gap=true;for(let n=0;n<5;n++)if(at(c(n*T),F+1)||at(c(n*T),F+2)){gap=false;break}
   let pit=0;const fr=z.F!=null?z.F:F+1;if(z.F!=null)for(let n=0;n<8;n++)if(!at(c(n*T),fr))pit++;
   a.nh-=dt;if(r.hk){k.g=1;a.ht+=dt;const dx=(r.x-r.hk.x)*d,dy=r.y-r.hk.y-34;if((dx>0&&dx>dy*.75)||a.ht>1.3){k.g=0;a.nh=.5}}
   else if((a.ht=0,pit>=5)&&!(a.nh>0)&&r.vy>-420&&ray({x:r.x,y:r.y,f:d}).ok){r.f=d;k.g=!r.pk.g}
   else{let open=!feet&&!head&&!sol(c(6),Math.floor((r.y-54)/T));for(let y=F-1;y>F-6&&!sol(Math.floor(X),y);y--)if(!sol(c(6),y)&&!sol(c(6),y-1)&&!sol(Math.floor(X),y-1))open=true; // parede pendurada até o teto: melhor cair e deslizar
    if(r.vy>60&&r.dj&&((gap&&pit&&F>fr-5&&!sol(c(6),F-1)&&!sol(c(6),F-2))||(feet&&open)))hop(.3);else if(touch&&feet&&r.vy>-60&&open)hop(.3)}}}
 if(a.jt>0)k.j=1;if(d)k[d>0?'r':'l']=1;
 a.st=v<60&&r.stun<=0&&r.ice<=0?a.st+dt:0;if(a.st>.5&&r.gr){a.st=k.d?-.6:.2;if(!k.d)hop(.36)}
 a.bp-=dt;if(a.bp<0){a.bp=.6+Math.random();a.lazy=Math.random()*V.az;}
 if(r.it){a.ut-=dt;if(a.ut<0){const ok=V.iq?sharp(r,a):r.it==='impacto'?S.R.some(q=>q!==r&&q.alive&&Math.hypot(q.x-r.x,q.y-r.y)<260):r.it==='caixote'?r.gr:r.it==='gelo'?a.ut<-7||S.R.some(q=>q!==r&&q.alive&&(q.x-r.x)*r.f>60&&(q.x-r.x)*r.f<900&&Math.abs(q.y-r.y)<130):r.it==='corrida'||r.it==='escudo'||!r.lead||r.it==='missil';if(ok)k.i=1}}
 r.k=k}

function follow(dt){const al=S.R.filter(r=>r.alive).sort((a,b)=>b.p-a.p),L=al[0],cam=S.cam;if(!L)return;const mx=al.reduce((s,r)=>s+r.x,0)/al.length,my=al.reduce((s,r)=>s+r.y,0)/al.length,z=Z[L.z],d=z.k==='run'?z.d:z.e*.4;
 const tx=L.x*.62+mx*.38+d*(al.length>1?12:230),ty=L.y*.6+my*.4-(z.k==='up'?215:z.k==='down'?15:L.sa*z.d>.1?85:158),e=1-Math.exp(-7*dt);cam.x+=(tx-cam.x)*e;cam.y+=(ty-cam.y)*e;
 {const q=VW/2*S.frame-60;cam.x=Math.max(q,Math.min(W*T-q,cam.x))}const hx=VW/2*S.frame-140,hy=VH/2*S.frame-80;cam.x=Math.max(L.x-hx,Math.min(L.x+hx,cam.x));cam.y=Math.max(L.y-30-hy,Math.min(L.y-30+hy,cam.y));cam.y=Math.min(cam.y,MH*T-VH/2*S.frame)}
// Um passo de 1/60 s. Em S.predict (quem joga online na sala de outro) só anda; itens e eliminação quem decide é o anfitrião.
function tick(){const slow=S.phase==='slow',dt=slow?DT*.24:DT,R=S.R,cam=S.cam;
 for(const c of S.bags)c.t-=dt;for(const c of S.cans)c.t-=dt;for(const p of S.pud){p.t-=dt;if(p.y<p.b){p.v=Math.min(1250,p.v+2200*dt);p.y=Math.min(p.b,p.y+p.v*dt);if(p.y>=p.b&&!S.predict)puff(p.x,p.b,'#d79a55',6,160)}}S.pud=S.pud.filter(p=>p.t>0);
 if(S.phase==='count'){const o=Math.ceil(S.pt);S.pt-=dt;if(!demo&&!S.predict&&Math.ceil(S.pt)!==o)snd(S.pt<=0?'go':'count');if(S.pt<=0)S.phase='run';return follow(dt)}
 if(slow){S.pt-=DT;if(S.pt<0&&!S.predict){if(R.some(r=>r.pts>=3)||R.filter(r=>!r.gone).length<2){S.phase='over';S.pt=0}else{S.phase='dance';S.pt=2.6}snd('win',R[S.win]);return}}
 if(S.phase==='dance'){S.pt-=DT;if(S.pt<0&&!S.predict)reset();return}
 if(S.phase==='over')return;
 const al=R.filter(r=>r.alive).sort((a,b)=>b.p-a.p);al.forEach((r,i)=>{r.lead=i===0;r.draft=1+Math.min(.05,(al[0].p-r.p)*.004)});
 S.lap+=dt;
 for(const r of al){if(!r.h&&!S.predict)think(r,dt);step(r,dt)}
 for(const s of S.shots){s.t-=dt;const q=R[s.g];if(!q.alive){s.t=0;continue}const dx=q.x-s.x,dy=q.y-28-s.y,d=Math.hypot(dx,dy)||1;s.vx+=(dx/d*1050-s.vx)*7*dt;s.vy+=(dy/d*1050-s.vy)*7*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(d<34&&!S.predict){hurt(q,.5,{vx:q.vx*.35,vy:-260});s.t=0;ev('boom',{x:Math.round(s.x),y:Math.round(s.y)});ev('shake',{v:8})}}S.shots=S.shots.filter(s=>s.t>0);
 for(const w of S.waves){w.t-=dt;w.x+=w.f*1150*dt;if(!S.predict)for(const q of al)if(q.n!==w.o&&q.alive&&q.imm<=0&&Math.abs(q.x-w.x)<44&&Math.abs(q.y-28-w.y)<waveH(w)+22&&hurt(q,0,{ice:.95,imm:2}))ev('frost',{i:q.n})}S.waves=S.waves.filter(w=>w.t>0);
 if(S.phase==='run'){S.rt+=dt;if((S.rt>SHRINK||S.hurry)&&!train)S.frame=Math.max(S.hurry||S.rt>95?.13:S.rt>70?.21:.29,S.frame-dt*(S.hurry?.06:al.length<3?.026:.016))} // hurry: você já saiu e pediu para acabar logo
 follow(dt);
 if(S.phase!=='run'||S.predict||train)return;
 const w=VW/2*S.frame,h=VH/2*S.frame;
 for(const r of al){if(al[0]===r){r.out=0;continue}
  const dx=Math.abs(r.x-cam.x)-w-16,dy=Math.abs(r.y-28-cam.y)-h-30;r.out=dx>0||dy>0?r.out+dt:Math.max(0,r.out-2*dt);
  if(!(dx>400||(dx>0&&r.out>.3)||(dy>0&&r.out>1.2)))continue;if(R.filter(q=>q.alive).length<2)break; // na vertical há mais tolerância, por causa do poço
  r.alive=false;r.hk=null;puff(Math.max(cam.x-w+20,Math.min(cam.x+w-20,r.x)),Math.max(cam.y-h+20,Math.min(cam.y+h-20,r.y-28)),CH[r.c][1],34,520);ev('shake',{v:12});snd('out',r)}
 const v=R.filter(r=>r.alive);if(cfg.net&&!v.some(r=>r.h))S.hurry=true;if(v.length===1){v[0].pts++;S.win=v[0].n;if(demo)return reset();S.phase='slow';S.pt=1.7;snd('slow',v[0])}}
// Alguém saiu no meio: fica fora das próximas rodadas.
function quit(n){const r=S.R[n];if(!r||r.gone)return;r.gone=true;if(r.alive){r.alive=false;r.hk=null;puff(r.x,r.y-30,CH[r.c][1],24,400)}}

/* ---------- foto compacta do estado, para a rede (menos de 4 KB) ---------- */
const F2=['x','y','vx','vy','hx','hy'],F3=['wt','ct','sc','kv','kt','ht','stun','slow','ice','imm','cof','pull','sh','sa','tr','out','p','ls','run','draft','skill'],FB=['gr','dj','sl','fly','alive','lead','on','h','gone','gl'],FI=['f','wall','wd','pts','z','lw'];
const n2=v=>Math.round(v*100)/100,n3=v=>Math.round(v*1000)/1000;
function save(){return{R:S.R.map(r=>[...F2.map(f=>n2(r[f])),...F3.map(f=>n3(r[f])),...FI.map(f=>r[f]),FB.reduce((m,f,i)=>m|(r[f]?1<<i:0),0),r.it?ITK.indexOf(r.it)+1:0,pack(r.k),pack(r.pk),...(r.hk?[n2(r.hk.x),n2(r.hk.y),n2(r.hk.l),n2(r.hk.q||0)]:[])]),
 h:S.shots.map(s=>[Math.round(s.x),Math.round(s.y),s.g,n2(s.t),Math.round(s.vx),Math.round(s.vy)]),w:S.waves.map(w=>[Math.round(w.x),w.y,w.f,n2(w.t),w.o]),d:S.pud.slice(-8).map(p=>[p.x,Math.round(p.y),n2(p.t),p.o,p.b,Math.round(p.v)]),b:S.bags.map(b=>n2(Math.max(0,b.t))),n:S.cans.map(b=>n2(Math.max(0,b.t))),
 g:[n2(S.cam.x),n2(S.cam.y),n3(S.frame),n3(S.rt),S.phase,n3(S.pt),S.win]}}
function load(o){o.R.forEach((q,i)=>{const r=S.R[i];if(!r)return;let j=0;for(const f of F2)r[f]=q[j++];for(const f of F3)r[f]=q[j++];for(const f of FI)r[f]=q[j++];const m=q[j++];FB.forEach((f,b)=>r[f]=!!(m&1<<b));r.it=ITK[q[j++]-1]||null;r.k=unpack(q[j++]);r.pk=unpack(q[j++]);r.hk=q.length>j?{x:q[j],y:q[j+1],l:q[j+2],q:q[j+3]||0}:null});
 S.shots=o.h.filter(s=>S.R[s[2]]).map(([x,y,g,t,vx,vy])=>({x,y,g,t,vx,vy}));S.waves=(o.w||[]).map(([x,y,f,t,o])=>({x,y,f,t,o}));S.pud=o.d.map(([x,y,t,o,b,v])=>({x,y,t,o,b:b??y,v:v||0}));o.b.forEach((t,i)=>{if(S.bags[i])S.bags[i].t=t});o.n.forEach((t,i)=>{if(S.cans[i])S.cans[i].t=t});
 S.cam={x:o.g[0],y:o.g[1]};[S.frame,S.rt,S.phase,S.pt,S.win]=o.g.slice(2)}
reset();return Object.assign(S,{tick,save,load,at,sol,quit,waveH,windy,pilot:n=>{const r=S.R[n],o=r.k;think(r,DT);const k=r.k;r.k=o;return k}})} // pilot: o que um bot apertaria no lugar de n (usado nos testes)

/* ---------- fila de teclas de quem joga de longe ---------- */
const queue=()=>({q:[],k:0,ack:-1,last:-1,n:0});
function feed(p,first,arr){arr.forEach((k,i)=>{const s=first+i;if(s>p.last&&Number.isInteger(k)&&k>=0&&k<64){p.last=s;p.q.push([s,k])}})}
function take(p){p.n++;if(p.q.length){let[a,k]=p.q.shift();while(p.q.length>6||(p.q.length>2&&p.n%10===0)){const z=p.q.shift();a=z[0];k|=z[1];if(p.q.length<=6)break}p.ack=a;p.k=k}return p.k} // fila curta: menos atraso
return{SHRINK,SHIELD,BOX,WAVE,RUN,LV,create,queue,feed,take,CH,IT,ITK,MAPS,KEYS,pack,unpack,T,VW,VH,DT}});
