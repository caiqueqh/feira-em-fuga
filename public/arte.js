// Bicho Solto: todo o desenho (animais, itens, pistas e fundos).
const BichoArte=(()=>{
const{CH,T,VW,VH}=BichoSim,INK='#17131f',PI=Math.PI;
/* camisa, short e tênis de cada animal; pele e sombra; canela */
const KIT=[['#ffffff','#22202e','#ff5147'],['#1fb5a5','#ffffff','#ffd23d'],['#ffd23d','#2457d6','#ffffff'],['#ff5147','#ffffff','#ffd23d'],['#ff9326','#22202e','#ffffff'],['#3346c9','#ffffff','#7df0e0'],['#b9ef4e','#22202e','#ff5fa2'],['#25c4ee','#ffffff','#ffd23d'],['#e8335a','#22202e','#ffd23d']];
const SKIN=[['#f5b51f','#c98a10'],['#ef5a2c','#bb3f17'],['#c99b66','#9c733f'],['#2f7bf2','#1d55b8'],['#3aa94f','#277a38'],['#f279b4','#c9528e'],['#7d4be0','#5830ab'],['#8b4d27','#653516'],['#949eb0','#69728a']],SHIN=[null,'#2b1b1f',null,null,null,null,null,null,null];

/* ---------- tom: o meu mais vivo, os outros um pouco apagados ---------- */
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};
let TONE=0,WASH='#cccccc';const memo=new Map();
const rgb=h=>{const n=parseInt(h.slice(1,7),16);return[n>>16&255,n>>8&255,n&255]},hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
function C(h){if(!TONE||h.length!==7)return h;const k=TONE+h+(TONE<0?WASH:'');let v=memo.get(k);if(v)return v;let c=rgb(h);const l=c[0]*.3+c[1]*.59+c[2]*.11;
 if(TONE>0)c=c.map(x=>l+(x-l)*1.34+6);else{const w=rgb(WASH);c=c.map((x,i)=>(l+(x-l)*.52)*.76+w[i]*.24)}v=hex(c);memo.set(k,v);return v}
const dark=(h,k=.74)=>hex(rgb(h).map(v=>v*k));

/* ---------- traço: polígonos retos com um contorno só ---------- */
function P(q,p,f,o=3){q.beginPath();q.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.closePath();if(o){q.lineWidth=o;q.strokeStyle=INK;q.stroke()}q.fillStyle=C(f);q.fill()}
const go=(x,y,a,l)=>[x+Math.sin(a)*l,y+Math.cos(a)*l]; // ângulo a partir de "para baixo", positivo para a frente
// Membro inteiro em uma peça: largura w0 na raiz, w1 na dobra e w2 na ponta.
function limb(q,x,y,a,l1,b,l2,w0,w1,w2,skin,parts){const[kx,ky]=go(x,y,a,l1),[ex,ey]=go(kx,ky,b,l2),n=t=>[Math.cos(t),-Math.sin(t)],na=n(a),nb=n(b),m=(a+b)/2,k=Math.min(1.35,1/Math.max(.55,Math.cos((a-b)/2))),nm=[Math.cos(m)*k,-Math.sin(m)*k];
 P(q,[x+na[0]*w0,y+na[1]*w0,kx+nm[0]*w1,ky+nm[1]*w1,ex+nb[0]*w2,ey+nb[1]*w2,ex-nb[0]*w2,ey-nb[1]*w2,kx-nm[0]*w1,ky-nm[1]*w1,x-na[0]*w0,y-na[1]*w0],skin);
 for(const[s,t0,t1,f,g=0]of parts){const o=s?[kx,ky,b,l2,w1,w2,nb]:[x,y,a,l1,w0,w1,na],p=t=>{const[X,Y]=go(o[0],o[1],o[2],o[3]*t),w=o[4]+(o[5]-o[4])*t+g;return[X,Y,w]},A=p(t0),B=p(t1),N=o[6];P(q,[A[0]+N[0]*A[2],A[1]+N[1]*A[2],B[0]+N[0]*B[2],B[1]+N[1]*B[2],B[0]-N[0]*B[2],B[1]-N[1]*B[2],A[0]-N[0]*A[2],A[1]-N[1]*A[2]],f,0)}
 return[ex,ey,b]}
function local(q,x,y,a,f){q.save();q.translate(x,y);q.rotate(a);f();q.restore()}
const shoe=(q,x,y,a,c)=>local(q,x,y,-a,()=>{q.scale(.9,.9);P(q,[-4,-4,3,-4.5,6,-1,12,1.5,12.5,5,-5,5],c,2.8);P(q,[-5,3.2,12.5,3.2,12.5,5,-5,5],'#ffffff',0)});

/* ---------- cabeças de perfil, centro na origem ---------- */
function eye(q,x,y,m,s=1){if(m==='ouch'){q.lineWidth=2;q.strokeStyle=INK;q.beginPath();q.moveTo(x-3,y-2.5);q.lineTo(x+2,y);q.lineTo(x-3,y+2.5);q.stroke();return}
 const w=m==='wow';P(q,[x-3.6*s,y-(w?3.6:1.6)*s,x+3.4*s,y-(w?3.6:2.8)*s,x+3.8*s,y+1.6*s,x-2.2*s,y+2.2*s],'#ffffff',1.4);q.fillStyle=INK;q.fillRect(x+.2*s,y-1.9*s,2.6*s,3.4*s);if(!w){q.lineWidth=2.2;q.strokeStyle=INK;q.beginPath();q.moveTo(x-4.6*s,y-2.4*s);q.lineTo(x+4.4*s,y-3.8*s);q.stroke()}}
const line=(q,p,w=1.8)=>{q.lineWidth=w;q.strokeStyle=INK;q.beginPath();q.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.stroke()};
const HEAD=[
 (q,s,d,m)=>{P(q,[-9,-6,-8,-15,-1,-10,5,-9,9,-4,15,-1,17,1.5,15,6.5,9,10,-1,10,-9,5],s);P(q,[-6.4,-8,-6.6,-12,-3,-9.6],'#3a2210',0);P(q,[9,.5,15.5,.4,16,2,14.4,5.8,9,9,4.5,6],'#fff6e0',0);P(q,[13.4,-1.6,17.4,.6,15,3],INK,0);for(const[x,y]of[[-5,-3],[-1.4,-6.6],[-6,2],[-2,5]])P(q,[x-1.8,y,x,y-1.6,x+1.8,y,x,y+1.6],'#3a2210',0);eye(q,5.4,-2.4,m);line(q,[9,6,14,5.6])},
 (q,s,d,m)=>{P(q,[1,-9,5,-21,8,-7],d);P(q,[-9,-4,-9,-22,-1,-10,6,-8,12,-3,20,1,20,4,15,7,6,9,-2,10,-9,5],s);P(q,[-7,-9,-7.4,-17.6,-3,-10.4],'#fbe3d3',0);P(q,[14,.4,20,1,20,4,15,7,12.5,6.6],'#2b1b1f',0);P(q,[-9,5,-2,10,6,9,2,5],'#ffffff',0);eye(q,4.8,-2.2,m);line(q,[9,5.6,16,5.4])},
 (q,s,d,m)=>{P(q,[-10,-5,-8,-13,-3,-10,5,-10,13,-8,17,-5,17,5,13,9,-1,10,-10,6],s);P(q,[-7,-7,-6.4,-10.6,-4,-8.4],d,0);P(q,[13,-8,17,-5,17,1,12.6,-1.6],'#4a2a17',0);P(q,[-10,2,-1,5.4,4,10,-1,10,-10,6],d,0);if(m==='go'){P(q,[2,-4.4,8.4,-4.4,8.4,-1.4,3,-1],'#ffffff',1.4);q.fillStyle=INK;q.fillRect(5.4,-4.4,2.6,3.2);line(q,[1,-4.8,9.4,-4.8],2.4)}else eye(q,5,-2.6,m);line(q,[10,4.6,16.4,4])},
 (q,s,d,m)=>{P(q,[-5,-8,-15,-15,-11,-6,-16,-6,-9,0],d);P(q,[7,-7,15,-5,18,1,16,10,12.4,4.4,7,5],'#2b2733');P(q,[-10,3,-10,-6,-5,-12,4,-12,9,-7,9,4,3,10,-6,9],s);P(q,[2,-6.4,9,-6.4,9,4,3.6,5],'#fff2c4',0);line(q,[3.4,1.6,8,1.6],1.1);line(q,[3.6,3.4,8,3.4],1.1);eye(q,5.2,-2.6,m,.95)},
 (q,s,d,m)=>{for(const[x,y]of[[-8,-6],[-10.5,0]])P(q,[x+2,y-3,x-5,y-3,x+1,y+3],d,2.6);P(q,[-9,-5,-5,-9,-1,-9,1,-13.5,6,-12.5,8,-6.5,19,-3.5,23,-1,23,4,9,7,0,10,-8,6],s);P(q,[8,2.6,23,1.6,23,4,9,7,0,10,-5,8,1,5],'#d7f0b0',0);{q.fillStyle='#fff';q.beginPath();for(let x=10;x<22;x+=3.4){q.moveTo(x,2.4);q.lineTo(x+1.6,5.4);q.lineTo(x+3.2,2.1)}q.fill()}line(q,[7,2.8,23,1.6],1.6);P(q,[20,-3,22.4,-1.6,20.4,-.6],INK,0);eye(q,4,-8.6,m,.9)},
 (q,s,d,m)=>{P(q,[-4,-9,-14,-14,-9,-2],d);P(q,[-10,1,-8,-8,-1,-12.5,7,-10,11,-3.4,21,-1.4,22,2,11,5,3,10,-8,7],s);P(q,[11,1.4,22,.8,22,2,11,5,3,10,-6,8.4,2,4.4],'#ffd9ea',0);line(q,[9,1.8,21.6,.8],1.6);eye(q,5,-3.6,m)},
 (q,s,d,m)=>{P(q,[1,-8,6,-21,9,-6],d);P(q,[-9,-3,-12,-22,-2,-10,5,-9,10,-4,14,.6,12,6,5,10,-5,8.6],s);P(q,[-8,-8,-9.6,-17,-4.4,-9.8],'#ff9ccc',0);P(q,[11,-3,14.6,.4,11.6,2],'#2b1a4f',0);{q.fillStyle='#fff';q.beginPath();q.moveTo(8,5);q.lineTo(9.6,8.6);q.lineTo(11,4.8);q.fill()}line(q,[5,5.4,12,4.6]);eye(q,5,-2.4,m)},
 (q,s,d,m)=>{P(q,[-4,-11,-3,-17.5,1,-13.5,4.5,-18,6,-11],d);P(q,[-9.5,3,-9.5,-7,-4.5,-12.5,4,-13,9,-9,11,-3.4,16.4,-.6,17.6,4.6,12.6,9.6,2,10.4,-6,8.4],s);P(q,[2.6,-8.8,8.2,-8,10.6,-3,16.2,-.4,17.2,4.6,12.4,9.2,4.6,8.8,1.8,3,.8,-3.4],'#f4d3a8',0);P(q,[-10.6,-5.6,-4.6,-6.4,-2,-2,-4.4,3.4,-9.4,3.2,-12,-1],s,2.6);P(q,[-9,-3.4,-5.6,-3.8,-4.4,-1.6,-6,1,-8.8,.8],'#f4d3a8',0);P(q,[14,-.8,16.4,.4,14.6,1.8],INK,0);line(q,[8.6,6,17,5]);eye(q,6.2,-3.4,m)},
 (q,s,d,m)=>{P(q,[-4,-8,-3.4,-17,1.4,-15,3,-8.6],d);P(q,[6.6,-6,10.4,-13.6,12.4,-5],'#fff1cf',2.6);P(q,[12.4,-4.4,17,-9,22.6,-20.5,22,-9,19.6,-2.4],'#fff1cf',2.8);
  P(q,[-10.5,5,-10.5,-5,-6,-10.6,1.6,-10.4,7,-6.8,12.4,-5.2,18.6,-4,21,1,20.4,5.6,16,8.8,9,8,2,10.6,-7,9],s);P(q,[-10.5,5,-10.5,0,-3,5.4,8,4.6,20.7,3.2,20.4,5.6,16,8.8,9,8,2,10.6,-7,9],d,0);
  P(q,[-8.6,-8,-11.4,-17.4,-5.4,-15,-2.6,-8.6],s,2.6);P(q,[-7.6,-9.6,-9,-14.6,-6,-13.2,-4.4,-9.2],'#e9a9b4',0);P(q,[16,-.6,18.8,-.2,17.6,1.8],INK,0);line(q,[9.4,4.8,18.6,3.8]);eye(q,5,-2.8,m)}];
/* Rabos e asas, presos no quadril ou nas costas; w balança */
const TAIL=[
 (q,s,d,w)=>{local(q,-3,0,w,()=>{P(q,[0,-2,-10,1,-18,-5,-24,-14,-27,-12.4,-21,-1,-11,6,0,3],s);P(q,[-24,-14,-27,-12.4,-24,-6.8,-20.6,-8.6],'#3a2210',0)})},
 (q,s,d,w)=>{local(q,-3,0,w,()=>{P(q,[0,-2,-11,-3,-22,2,-27,9,-15,9,0,4],s);P(q,[-22,2,-27,9,-18.6,9,-17,-.4],'#ffffff',0)})},
 ()=>{},
 (q,s,d,w)=>{local(q,-3,0,w*.8,()=>{P(q,[0,-2,-26,8,-25,11,0,4],'#ff5147');P(q,[0,-1,-20,13,-17,15,1,5],s)})},
 (q,s,d,w)=>{local(q,-2,0,w*.7,()=>{P(q,[0,-5,-9,-6,-11,-10,-14,-4,-17,-6,-19,-1,-30,6,-12,8,0,5],s);})},
 (q,s,d,w)=>{local(q,-3,0,w,()=>{P(q,[0,-3,-14,0,-24,-8,-21,1,-25,9,-13,5,0,4],s)})},
 (q,s,d,w)=>{local(q,-3,-15,w*1.2,()=>{P(q,[0,-4,-13,-13,-25,-12,-20,-5,-22,1,-15,0,-13,8,-7,3,0,8],d)})},
 (q,s,d,w)=>{local(q,-3,0,w,()=>{P(q,[0,-2.4,-9,-1.4,-17,-3,-21,-8,-20,-12.4,-16.6,-12.4,-15.4,-8.8,-11.6,-10,-13,-16.6,-20.6,-18,-26,-12.6,-26,-4,-20,2.8,-9,4,0,2.8],s)})},
 (q,s,d,w)=>{local(q,-3,0,w,()=>{P(q,[0,-2.4,-10,-1.6,-17,4,-14.4,6.4,-8.6,2.2,0,2.6],s);P(q,[-15.6,3,-21.6,6,-21,11.6,-16.6,10.4,-13,5.6],'#3a3f4d',2.4)})}];

/* ---------- poses ---------- */
function pose(k,f,v,t,c=0){const s=Math.sin(f),co=Math.cos(f),A=Math.min(1,v)*.85+.25;
 switch(k){
 case'run':{const V=Math.min(1.35,v);return{lean:.16+.24*V+s*co*.05,bob:Math.abs(co)*3.4*V-1,lf:[(A+.1)*s+.2,.18+1.62*Math.max(0,co)],lb:[-(A+.1)*s+.2,.18+1.62*Math.max(0,-co)],af:[-A*1.15*s+.1,1.35+.35*s],ab:[A*1.15*s+.1,1.35-.35*s]}}
 case'trip':return{lean:.8,bob:0,lf:[1.1,1.3],lb:[-.7,.5],af:[2.1,.2],ab:[1.6,.3]};
 case'leap':return{lean:.28,bob:0,lf:[1.35,1.15],lb:[-.75,.35],af:[1.9,.5],ab:[-1.1,.7]};       // impulso
 case'tuck':return{lean:.42,bob:0,lf:[1.5,1.75],lb:[1.02,1.6],af:[.95,.95],ab:[.55,1.05]};        // encolhido: ainda tem o segundo pulo
 case'ball':return{lean:.85,bob:0,lf:[2,2.35],lb:[1.75,2.3],af:[1.35,1],ab:[1.15,1.1]};           // cambalhota
 case'long':return{lean:.1,bob:0,lf:[.12,.1],lb:[-.42,.16],af:[2.75,.05],ab:[-2.65,-.1]};         // esticado: acabaram os pulos
 case'drop':return{lean:-.06,bob:0,lf:[.35,.3],lb:[-.3,.4],af:[2.3,.3],ab:[-2.2,-.35]};
 case'land':return{lean:.62,bob:0,hip:24,lf:[1.25,1.85],lb:[.2,1.45],af:[.35,.35],ab:[-1.2,-.2]}; // amortece agachado
 case'vault':return{lean:.95,bob:0,lf:[1.5,.5],lb:[1.15,.9],af:[.35,-.1],ab:[-1.1,.5]};           // mão no caixote, pernas de lado
 case'skid':return{lean:-.42,bob:0,lf:[1,.25],lb:[.35,.9],af:[1.3,.6],ab:[-.9,.4]};
 case'climb':return{lean:.05,bob:0,lf:[1.25+s*.5,1.75],lb:[.65-s*.5,1.35],af:[2.6+s*.3,.3],ab:[2.2-s*.3,.5]};
 case'slide':return{lean:-1.12,bob:0,hip:10,lf:[1.5,.02],lb:[1.75,1.55],af:[.75,1.2],ab:[-.75,-.35]};
 case'wall':return{lean:-.16,bob:0,lf:[1.4,1.7],lb:[.35,.9],af:[2.3,.3],ab:[1.2,.2]};
 case'hook':return{lean:.3,bob:0,lf:[.05-v*.35,.75],lb:[-.4-v*.35,.55],af:[2.36,0],ab:[-.5,.9]};
 case'sobe':return{lean:-.24,bob:0,lf:[1.2+s*.6,.95+.55*co],lb:[1.2-s*.6,.95-.55*co],af:[1.7-s*.9,.9],ab:[1.7+s*.9,.9]};     // corre parede acima
 case'voo':return{lean:1.12,bob:0,lf:[-1,.12],lb:[-1.22,.3],af:[2.05,0],ab:[1.75,.12]};              // lançado: corpo de foguete
 case'cisne':return{lean:.42,bob:0,lf:[-.35,.35],lb:[-.75,.45],af:[2.3,.15],ab:[-1.95,-.15]};        // soltou a corda
 case'agita':{const S=Math.sin(t*17),K=Math.cos(t*17);return{lean:.12*S,bob:0,lf:[.65+S*.5,.9],lb:[-.35-S*.5,.9],af:[2.35+K*.6,.5],ab:[-2.25+K*.6,-.5]}} // queda longa
 case'estrela':return{lean:0,bob:0,lf:[.8,0],lb:[-.8,0],af:[2.3,0],ab:[-2.3,0]};
 case'canivete':return{lean:.95,bob:0,lf:[1.8,0],lb:[1.62,.06],af:[1.5,0],ab:[1.28,.05]};
 case'tic':return{lean:-.12,bob:0,lf:[1.75,.95],lb:[-1.02,.25],af:[2.3,.3],ab:[-1.35,.35]};          // salto da parede
 case'pousa':return{lean:.92,bob:0,hip:19,lf:[1.5,2.15],lb:[-.55,1.35],af:[.3,-.1],ab:[-2.25,-.25]}; // mão no chão
 case'sobre':return{lean:.72,bob:0,lf:[1.65,1.7],lb:[-.35,.7],af:[.2,-.12],ab:[-.2,-.2]};            // apoia as mãos na quina
 case'vento':{const S=Math.sin(t*4);return{lean:-.08+S*.06,bob:0,lf:[.55+S*.12,.95],lb:[-.05-S*.12,1.05],af:[2.15+S*.16,.45],ab:[-2.05+S*.16,-.45]}}
 case'pique':{const V=Math.min(1.35,v);return{lean:.62+s*co*.05,bob:Math.abs(co)*3.2*V-1,lf:[(A+.16)*s+.25,.18+1.7*Math.max(0,co)],lb:[-(A+.16)*s+.25,.18+1.7*Math.max(0,-co)],af:[-1.05+s*.08,-.12],ab:[-1.3-s*.08,-.1]}} // braços para trás
 case'largada':return{lean:.86,bob:Math.sin(t*6)*.5,hip:26,lf:[1.15,1.7],lb:[-.55,.75],af:[.42,-.05],ab:[-1,.2]};
 case'roll':return{lean:.5,bob:0,lf:[1.5,2],lb:[1.1,1.9],af:[1.1,1.5],ab:[.8,1.4]};
 case'dance':{const b=t*7,S=Math.sin(b),K=Math.cos(b),S2=Math.sin(b/2),h=Math.abs(S);switch(c%8){ // uma dancinha para cada animal
  case 0:return{lean:S*.14,bob:h*5,lf:[.35+S*.2,.5+h*.4],lb:[-.35+S*.2,.5+h*.4],af:[2.5+S*.5,.5],ab:[-2.5+S*.5,-.5]};
  case 1:return{lean:-.25+S2*.2,bob:h*3,lf:[S>0?1.5:.1,S>0?1.5:.1],lb:[S>0?-.1:.2,S>0?.1:.6],af:[2.9-h*.5,.2],ab:[-1.2+S*.6,-1.4]};
  case 2:return{lean:K*.1,bob:h*2,lf:[.3,.35+h*.3],lb:[-.3,.35+h*.3],af:[S*1.1,1.6],ab:[-S*1.1,1.6]};
  case 3:return{lean:.05,bob:Math.max(0,S)*9,lf:[.25,.3],lb:[-.25,.3],af:[1.9+S*.8,.2],ab:[-1.9-S*.8,-.2]};
  case 4:return{lean:.3*S,bob:h*2,lf:[.9*Math.max(0,S)+.15,.2],lb:[-.9*Math.max(0,-S)-.15,.2],af:[1.4,1.6+S*.6],ab:[1.1,1.6-S*.6]};
  case 5:return{lean:S*.3,bob:h*4,lf:[.2-S*.3,.4],lb:[-.2-S*.3,.4],af:[2.7+S*.35,.3],ab:[2.3+S*.35,.4]};
  case 7:return{lean:S*.22,bob:h*7,lf:[.55,.8+h*.3],lb:[-.55,.8+h*.3],af:[2.75+S*.3,1.5],ab:[-.75-S*.4,-1.5+S*.3]};
  default:return{lean:-.15,bob:h*3,lf:[.5*S,.2+Math.max(0,K)*.9],lb:[-.5*S,.2+Math.max(0,-K)*.9],af:[2.2,1.2+S*.5],ab:[-.9,1.5]}}}
 case'ready':return{lean:.02,bob:Math.abs(Math.sin(t*5))*3,lf:[.22,.2],lb:[-.24,.16],af:[2.75,.25],ab:[-.3,.5]};
 default:return{lean:.03,bob:Math.sin(t*3)*.7,lf:[.2,.12],lb:[-.22,.1],af:[.25,.55],ab:[-.3,.5]}}}

/* Corredor com os pés na origem, virado para a direita. tone: 1 sou eu, -1 é rival, 0 cor normal. */
const L1=17,L2=17,A1=12,A2=11.5;
function runner(q,c,o={}){TONE=o.tone||0;body(q,c,o);TONE=0}
const NUM=['lean','bob','hip'],PAR=['lf','lb','af','ab'];
const STAND=L1+L2+4.5;function full(p){return{...p,hip:p.hip||STAND}}
function blend(a,b,k){const o={};for(const n of NUM)o[n]=a[n]+(b[n]-a[n])*k;for(const n of PAR)o[n]=[a[n][0]+(b[n][0]-a[n][0])*k,a[n][1]+(b[n][1]-a[n][1])*k];return o}
/* onde ficam ombro e mão de um braço esticado no ângulo a, em relação aos pés */
function grip(p,a,sc){const hy=-p.hip-p.bob,x=Math.sin(p.lean)*18.6+Math.cos(p.lean)*3.8,y=hy-Math.cos(p.lean)*18.6+Math.sin(p.lean)*3.8,l=A1+A2+2;return{sx:x*sc,sy:y*sc,x:(x+Math.sin(a)*l)*sc,y:(y+Math.cos(a)*l)*sc}}
function body(q,c,o){const k=KIT[c],[sk,dk]=SKIN[c],p=o.p||pose(o.pose||'idle',o.run||0,o.v||0,o.t||0,c),hy=-(p.hip||L1+L2+4.5-(o.pose==='run'?1.6:0))-p.bob,sw=(o.sway||0)+Math.sin((o.t||0)*5)*.1;
 q.save();q.lineJoin='miter';q.miterLimit=3;q.lineCap='round';if(o.scale)q.scale(o.scale,o.scale);
 const leg=(l,x,b)=>{const s=b?dk:sk,sh=SHIN[c]||null,ps=[[0,0,.52,b?dark(k[1]):k[1],1.2],[1,.6,1,'#ffffff',.3]];if(sh)ps.unshift([1,.1,1,sh]);const[ex,ey,a]=limb(q,x,hy,l[0],L1,l[0]-l[1],L2,4,2.9,2,s,ps);shoe(q,ex,ey,o.pose==='slide'&&!b?a-1.2:o.pose==='run'?a*.75:a*.45,k[2])};
 const arm=(a,x,y,b)=>{const s=b?dk:sk;limb(q,x,y,a[0],A1,a[0]+a[1],A2+4,3.1,2.3,2,s,[[0,0,.5,b?dark(k[0]):k[0],.7],[1,.7,1,b?dark(k[2]):k[2],.7]])};
 const up=(l,x=0)=>[Math.sin(p.lean)*l+Math.cos(p.lean)*x,hy-Math.cos(p.lean)*l+Math.sin(p.lean)*x];
 q.save();q.translate(0,hy);TAIL[c](q,sk,dk,sw-p.lean*.3);q.restore();
 arm(p.ab,...up(19,-3.7),1);leg(p.lb,-1.5,1);
 local(q,0,hy,p.lean,()=>P(q,[-2,-20,-1.4,-26,3.4,-26,3.6,-20],dk));
 leg(p.lf,1.5,0);
 local(q,0,hy,p.lean,()=>{q.scale(.76,1);P(q,[-8.4,-21,8.8,-21.4,9,-15,5,-4,5.4,1.5,-4.8,1.5,-4.4,-4,-8.6,-14],k[0]);{P(q,[-8.4,-21,-3.4,-21,-1.6,-4,-1.4,1.5,-4.8,1.5,-4.4,-4,-8.6,-14],dark(k[0],.86),0);P(q,[-7.6,-12.4,7.8,-12.4,6.6,-9,-6.4,-9],k[1]==='#ffffff'?k[2]:k[1],0);P(q,[-4.6,-1.4,5.2,-1.4,5.4,1.5,-4.8,1.5],k[1],0)}});
 {const[x,y]=up(33.5,1);local(q,x,y,p.lean*.5,()=>{q.scale(.92,1);HEAD[c](q,sk,dk,o.mood||'go')})}
 arm(p.af,...up(18.6,3.8),0);q.restore()}

/* ---------- itens, 40 x 40, centro na origem ---------- */
function item(q,n){q.save();q.lineJoin='round';q.lineCap='round';const S=(f,w=2.6)=>{q.lineWidth=w;q.strokeStyle=INK;q.stroke();q.fillStyle=f;q.fill()},L=(p,c,w)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.stroke()};
 if(n==='missil'){q.rotate(-.6);q.fillStyle='#ff9326';q.beginPath();q.moveTo(-11,-4.5);q.lineTo(-21,0);q.lineTo(-11,4.5);q.fill();q.fillStyle='#ffe14d';q.beginPath();q.moveTo(-11,-2.4);q.lineTo(-16.5,0);q.lineTo(-11,2.4);q.fill();for(const k of[-1,1]){q.beginPath();q.moveTo(-3,5*k);q.lineTo(-12,12*k);q.lineTo(-12,5*k);q.closePath();S('#ff5147')}q.beginPath();q.moveTo(-12,-6);q.lineTo(7,-6);q.lineTo(18,0);q.lineTo(7,6);q.lineTo(-12,6);q.closePath();S('#e4e8ee');q.fillStyle='#ff5147';q.beginPath();q.moveTo(7,-6);q.lineTo(18,0);q.lineTo(7,6);q.fill();q.fillStyle='#aab2be';q.fillRect(-12,2,19,4);q.fillStyle=INK;q.fillRect(-5,-3.4,6,3.4)}
 if(n==='flecha'){q.rotate(-.6);q.strokeStyle='#d9a15c';q.lineWidth=2.6;q.beginPath();q.moveTo(-8,0);q.bezierCurveTo(-15,-9,-20,3,-13,6);q.bezierCurveTo(-8,8,-14,14,-20,11);q.stroke();L([-9,0,9,0],INK,7);L([-9,0,9,0],'#c3cad4',3.6);q.beginPath();q.moveTo(20,0);q.lineTo(5,-9.5);q.lineTo(8.6,0);q.lineTo(5,9.5);q.closePath();S('#eef2f6');q.fillStyle='#9aa4b2';q.beginPath();q.moveTo(20,0);q.lineTo(5,9.5);q.lineTo(8.6,0);q.fill();q.beginPath();q.arc(-9,0,3.2,0,7);S('#9aa4b2',2)}
 if(n==='caixote')crate(q,0,15,30);
 if(n==='impacto'){for(const k of[-1,1]){q.beginPath();q.moveTo(20*k,0);q.lineTo(12*k,-8);q.lineTo(12*k,-3.2);q.lineTo(5*k,-3.2);q.lineTo(5*k,3.2);q.lineTo(12*k,3.2);q.lineTo(12*k,8);q.closePath();S('#ff5147',2.4)}q.beginPath();for(let i=0;i<16;i++){const a=i*PI/8,r=i%2?5.4:11.5;q.lineTo(Math.cos(a)*r*.86,Math.sin(a)*r*1.25)}q.closePath();S('#ffd23d',2.4)}
 if(n==='corrida'){q.fillStyle='#19b86f';q.beginPath();q.arc(6,-13,4,0,7);q.fill();L([3,-8,-2,2],'#19b86f',5.4);L([2.6,-6.6,9.6,-2.4,14,-6],'#19b86f',3.4);L([2,-7,-6,-7.4,-9,-1],'#19b86f',3.4);L([-2,2,6,6.4,4,15],'#19b86f',4);L([-2,2,-6,9.4,-14,10],'#19b86f',4);L([-17,-9,-11,-9],'#9fe8c6',2.6);L([-18,-3,-13,-3],'#9fe8c6',2.6)}
 if(n==='escudo'){q.beginPath();q.moveTo(0,-16);q.lineTo(13,-11);q.lineTo(12,3);q.lineTo(0,16);q.lineTo(-12,3);q.lineTo(-13,-11);q.closePath();S('#e4e8ee');q.fillStyle='#2f7bf2';q.beginPath();q.moveTo(0,-11);q.lineTo(8.6,-7.6);q.lineTo(8,1.4);q.lineTo(0,10.4);q.fill();q.fillStyle='#7fb0ff';q.beginPath();q.moveTo(0,-11);q.lineTo(-8.6,-7.6);q.lineTo(-8,1.4);q.lineTo(0,10.4);q.fill()}
 if(n==='gelo'){q.beginPath();q.moveTo(0,-15);q.lineTo(13,-8);q.lineTo(13,7);q.lineTo(0,15);q.lineTo(-13,7);q.lineTo(-13,-8);q.closePath();S('#8fe4fb');q.fillStyle='#d3f7ff';q.beginPath();q.moveTo(0,-13.5);q.lineTo(11.6,-7.4);q.lineTo(0,-1);q.lineTo(-11.6,-7.4);q.fill();q.fillStyle='#5cc6e6';q.beginPath();q.moveTo(0,-1);q.lineTo(11.7,-7);q.lineTo(11.7,6.4);q.lineTo(0,13.4);q.fill()}
 q.restore()}
/* Garra do gancho, apontando para cima no ângulo a */
function claw(q,x,y,a){q.save();q.translate(x,y);q.rotate(a);q.lineJoin='miter';q.lineCap='butt';for(const[w,c]of[[5,INK],[2.4,'#dfe5ec']]){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(0,9);q.lineTo(0,1);q.moveTo(-7,3);q.lineTo(-5.4,-4);q.lineTo(0,2);q.lineTo(5.4,-4);q.lineTo(7,3);q.stroke()}q.restore()}
/* Escudo ativo: casca de linhas retas em volta do bicho; k 0..1 é o tempo que resta */
function shell(q,x,y,t,k){q.save();q.translate(x,y);const p=[0,-46,31,-32,36,4,22,34,-22,34,-36,4,-31,-32],L=()=>{q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.closePath()};q.globalAlpha=k<.25&&Math.floor(t*10)%2?.35:1;L();q.fillStyle='#8fc1ff30';q.fill();q.lineJoin='miter';q.lineWidth=3;q.strokeStyle='#ffffff';q.stroke();q.clip();q.fillStyle='#ffffff50';q.rotate(-.5);const s=((t*70)%170)-85;q.fillRect(s,-90,9,180);q.fillRect(s+14,-90,4,180);q.restore()}
/* Sopro de gelo: frente serrilhada com rastro */
function frost(q,x,y,f,h,t){q.save();q.translate(x,y);q.scale(f,1);const n=9;for(let i=0;i<14;i++){const Y=(rnd(i*3)-.5)*h*1.7,L=70+rnd(i)*150;q.globalAlpha=.5;q.fillStyle=i%2?'#ffffff':'#a9ecff';q.fillRect(-L-20-((t*900+i*60)%60),Y,L,3)}q.globalAlpha=.9;for(const[o,c]of[[-26,'#a9ecff'],[-10,'#d8f7ff'],[0,'#ffffff']]){q.fillStyle=c;q.beginPath();q.moveTo(o-34,-h);for(let i=0;i<=n;i++){const Y=-h+i*2*h/n,b=(1-Math.pow(Y/h,2))*26;q.lineTo(o+b-8+(i%2?20:0)+Math.sin(t*30+i)*3,Y)}q.lineTo(o-34,h);q.lineTo(o-14,0);q.closePath();q.fill()}q.restore()}
/* Caixote que derruba: pés em x,y */
function crate(q,x,y,s=32){const h=s/2;q.save();q.translate(x,y-h);q.lineJoin='round';q.fillStyle='#d79a55';q.strokeStyle=INK;q.lineWidth=4;q.beginPath();q.rect(-h,-h,s,s);q.stroke();q.fill();q.strokeStyle='#8a5524';q.lineWidth=s*.13;q.beginPath();q.moveTo(-h*.62,h*.62);q.lineTo(h*.62,-h*.62);q.stroke();q.fillStyle='#b9783f';for(const[a,b,c,d]of[[-h,-h,s,s*.17],[-h,h-s*.17,s,s*.17],[-h,-h,s*.17,s],[h-s*.17,-h,s*.17,s]])q.fillRect(a,b,c,d);q.restore()}
/* Caixa misteriosa: preta, interrogação amarela, luz atrás. back = segundos até voltar */
function mystery(q,t,back,full){q.save();if(back>0){const k=1-back/full;q.globalAlpha=.55;q.strokeStyle='#ffd23d';q.lineWidth=4;q.lineCap='round';q.beginPath();q.arc(0,0,15,-PI/2,-PI/2+PI*2*k);q.stroke();q.restore();return}
 const g=q.createRadialGradient(0,0,8,0,0,50);g.addColorStop(0,'#ffe68180');g.addColorStop(1,'#ffd23d00');q.fillStyle=g;q.beginPath();q.arc(0,0,50,0,7);q.fill();
 q.save();q.rotate(t*.6);q.fillStyle='#fff0a832';for(let i=0;i<8;i++){q.rotate(PI/4);q.beginPath();q.moveTo(-3,0);q.lineTo(-8,-46);q.lineTo(8,-46);q.lineTo(3,0);q.fill()}q.restore();
 q.rotate(Math.sin(t*2.2)*.09);q.beginPath();q.moveTo(-13,-21);q.lineTo(13,-21);q.lineTo(21,-13);q.lineTo(21,13);q.lineTo(13,21);q.lineTo(-13,21);q.lineTo(-21,13);q.lineTo(-21,-13);q.closePath();q.lineJoin='round';q.lineWidth=5;q.strokeStyle='#ffd23d';q.stroke();q.fillStyle='#121016';q.fill();q.fillStyle='#ffd23d';q.font='800 31px Outfit,system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('?',0,2);q.textBaseline='alphabetic';q.restore()}

/* ---------- temas: fundo claro e liso, pista escura com a borda viva ---------- */
const TH=[
 {id:'cerrado',sky:['#cfe9f5','#fbf0d2'],sun:'#fff6d6',far:'#d8dcae',mid:'#c3ce98',cave:'#eadfc6',cave2:'#e1d3b5',gnd:'#3b2a24',gnd2:'#4b372e',top:'#86c232',box:'#c9622f'},
 {id:'praia',sky:['#bdeaf5','#fdf3dc'],sun:'#ffffff',far:'#f4e3b9',mid:'#ecd39c',palm:'#8fcfa4',cave:'#f5e4cd',cave2:'#eed5b8',gnd:'#38384a',gnd2:'#474759',top:'#ffd67a',box:'#ff7f5c'},
 {id:'mata',sky:['#d5efd6','#f1f7dc'],sun:'#fbffe4',far:'#b4dcb4',mid:'#98cd9f',cave:'#d3e6d0',cave2:'#c3dcc2',gnd:'#16332c',gnd2:'#20463b',top:'#ffe14d',box:'#8a5a34'},
 {id:'sertao',sky:['#ffb48f','#ffe2b0'],sun:'#fff0c4',far:'#f9a583',mid:'#ef9276',cave:'#f3cdb4',cave2:'#ebbfa3',gnd:'#4a1f33',gnd2:'#5d2a41',top:'#ffb224',box:'#2f8f8a'},
 {id:'noite',night:1,sky:['#1c2352','#4a4f96'],sun:'#f5f0d0',far:'#363d7e',mid:'#2b3270',cave:'#3a4186',cave2:'#444c95',gnd:'#0b0a18',gnd2:'#17142c',top:'#2ee6f0',box:'#c2408f'},
 {id:'serra',sky:['#c3d6f2','#f2f6fc'],sun:'#ffffff',far:'#cfdcf0',mid:'#b3c6e4',cave:'#dbe5f3',cave2:'#ccd9ec',gnd:'#26305a',gnd2:'#33406f',top:'#ffffff',box:'#4f7fd1'},
 {id:'usina',sky:['#a9d6d3','#eef4da'],sun:'#fffde6',far:'#94c4be',mid:'#78aeab',cave:'#cbddd8',cave2:'#bacfc9',gnd:'#2a2e36',gnd2:'#3b424c',top:'#ff8a2b',box:'#d9a728'},
 {id:'gruta',sky:['#143842','#2a6a6e'],sun:'#9ff5e0',far:'#1d4c55',mid:'#245b61',cave:'#2b6a70',cave2:'#35797c',gnd:'#091a20',gnd2:'#12313a',top:'#6ff2c8',box:'#d9527f'}];

/* pinta um pedaço da pista: x0,y0 em pixels, w por h */
function region(q,G,n,x0,y0,w,h){const M=G.M,t=TH[n],at=G.at,a=Math.floor(x0/T),b=a+Math.ceil(w/T)+1,ya=Math.floor(y0/T),yb=ya+Math.ceil(h/T)+1,off=(x,y,W,H)=>x>x0+w||x+W<x0||y>y0+h||y+H<y0;
 for(const[x,y,X,Y]of M.bg){const px=x*T,py=y*T,W=(X-x+1)*T,H=(Y-y+1)*T;if(off(px,py,W,H))continue;q.fillStyle=t.cave;q.fillRect(px-1,py-1,W+2,H+2);if(H<200)continue;q.fillStyle=t.cave2;
  for(let i=Math.floor(x/8)*8;i<=X;i+=8){const k=rnd(i*3+y);if(i<x||i+4>X)continue;
   if(t.id==='noite'){for(let u=Y-5;u>y;u-=5){q.fillStyle=rnd(i+u*7)>.66?'#ffd98a3a':t.cave2;q.fillRect(i*T+20,u*T,70,96);q.fillRect(i*T+100,u*T,70,96)}}
   else if(t.id==='usina'){q.fillRect(i*T+30,py,16,H);q.fillRect(i*T+10,py+40+k*60,56,18);if(k>.4)q.fillRect(i*T+30,py+H*.4,8*T,12)}
   else if(t.id==='gruta'){q.beginPath();q.moveTo(i*T,py);q.lineTo(i*T+70+k*90,py);q.lineTo(i*T+34+k*50,py+70+k*130);q.fill();const b=(Y+1)*T,X0=i*T+150;for(const[o,l,c]of[[0,80+k*70,'#4fc9b655'],[26,50+k*50,'#8ff5dc4d'],[-24,40+k*40,'#4fc9b640']]){q.fillStyle=c;q.beginPath();q.moveTo(X0+o-14,b);q.lineTo(X0+o-10+k*8,b-l);q.lineTo(X0+o+8+k*8,b-l*.8);q.lineTo(X0+o+16,b);q.fill()}q.fillStyle=t.cave2}
   else if(t.id==='praia'||t.id==='serra'){q.beginPath();q.moveTo(i*T,py);q.lineTo(i*T+60+k*90,py);q.lineTo(i*T+30+k*50,py+60+k*110);q.fill()}
   else if(i%16===0)q.fillRect(i*T+30,py+H*.35,130,H*.65+1)}}
 for(let y=ya;y<yb;y++)for(let x=a;x<b;x++){let e=x;while(e<b&&at(e,y)===1)e++;if(e>x){q.fillStyle=t.gnd;q.fillRect(x*T,y*T,(e-x)*T+.5,T+.5);x=e}}
 q.fillStyle=t.gnd2;for(let y=ya;y<yb;y++)for(let x=a;x<b;x++)if(at(x,y)===1&&at(x,y-1)!==1&&at(x,y-1)!==8)q.fillRect(x*T,y*T+10,T+.5,12);
 for(const[a,b,c,d]of M.R){const f=Math.max(b,d)*T+1,l=(o,h,k)=>{q.fillStyle=k;q.beginPath();q.moveTo(a*T,b*T+o);q.lineTo(c*T,d*T+o);q.lineTo(c*T,h?d*T+o+h:f);q.lineTo(a*T,h?b*T+o+h:f);q.fill()};if(off(a*T,Math.min(b,d)*T,(c-a)*T,Math.abs(d-b)*T+20))continue;l(0,0,t.gnd);l(10,12,t.gnd2);l(0,9,t.top);l(0,2.5,'#ffffff80')}
 for(const[x,y,X,Y]of M.S){const px=x*T,py=y*T,bw=(X-x+1)*T,h=(Y-y+1)*T,hang=!at(x,Y+1);if(off(px,py,bw,h))continue;q.fillStyle=dark(t.box,.62);q.fillRect(px,py,bw,h);q.fillStyle=t.box;q.fillRect(px+5,py+5,bw-10,h-10);q.fillStyle=dark(t.box,.84);if(h>60)for(let j=80;j<h-20;j+=80)q.fillRect(px+5,py+j-3,bw-10,6);if(hang)for(let i=0;i<bw/20;i++){q.fillStyle=i%2?INK:'#ffe14d';q.fillRect(px+i*20,py+h-10,Math.min(20,bw-i*20),10)}}
 for(let y=ya;y<yb;y++)for(let x=a;x<b;x++){const v=at(x,y),X=x*T,Y=y*T;if((v===1||v===4)&&y>-60&&!G.sol(x,y-1)&&at(x,y-1)!==8){q.fillStyle=t.top;q.fillRect(X,Y,T+.5,9);q.fillStyle='#ffffff80';q.fillRect(X,Y,T+.5,2.5)}
  if(v===2){q.fillStyle='#5f3d26';q.fillRect(X,Y,T+.5,T+.5);q.fillStyle='#754c30';q.fillRect(X,Y+5,T+.5,10);if(!at(x,y+1)){q.fillStyle=INK;q.fillRect(X,Y+T-8,T+.5,20);q.beginPath();q.moveTo(X,Y+T-4);for(let i=0;i<4;i++){q.lineTo(X+i*10+5,Y+T+10);q.lineTo(X+i*10+10,Y+T-1)}q.lineTo(X+T+.5,Y+T-4);q.closePath();q.fillStyle='#fff';q.fill()}}
  if(v===3){q.fillStyle=INK;q.fillRect(X,Y,T+.5,16);q.fillStyle=t.top;q.fillRect(X,Y,T+.5,9);q.fillStyle=t.box;q.fillRect(X+14,Y+16,12,7)}}
 for(const[A,B,y,d]of M.fan){if(off(A*T,y*T,(B-A+1)*T,20))continue;q.fillStyle=INK;q.fillRect(A*T,y*T,(B-A+1)*T,13);q.fillStyle='#ffe14d';for(let x=A;x<=B;x++){const X=x*T+20,Y=y*T;for(const o of[-9,7]){q.beginPath();q.moveTo(X+o*d-5*d,Y+2);q.lineTo(X+o*d+4*d,Y+6.5);q.lineTo(X+o*d-5*d,Y+11);q.lineTo(X+o*d-2*d,Y+6.5);q.fill()}}}
 for(const[A,,B,Y]of M.lift){if(off(A*T,Y*T,(B-A+1)*T,80))continue;q.fillStyle=INK;q.fillRect(A*T,(Y+1)*T-4,(B-A+1)*T,16);q.fillStyle='#ffffff';for(let x=A;x<=B;x++)for(const o of[6,18,30])q.fillRect(x*T+o,(Y+1)*T,5,8)}}
/* Pista em azulejos: cada pedaço é pintado uma vez, na hora que aparece ou antes, um por quadro */
function track(G,n){const TW=1280,HT=800,cols=TW/T,rows=HT/T,m=new Map(),todo=[];for(let j=0;j*rows<G.MH;j++)for(let i=0;i*cols<G.W;i++)todo.push([i,j]);
 const get=(i,j)=>{const k=i+','+j;if(m.has(k))return m.get(k);let full=true;for(let y=j*rows-1;full&&y<=(j+1)*rows;y++)for(let x=i*cols-1;x<=(i+1)*cols;x++)if(G.at(x,y)!==1){full=false;break}
  let c=null;if(!full){c=document.createElement('canvas');c.width=TW;c.height=HT;const q=c.getContext('2d');q.translate(-i*TW,-j*HT);region(q,G,n,i*TW,j*HT,TW,HT)}m.set(k,c);return c};
 return{warm(){while(todo.length){const[i,j]=todo.shift();if(!m.has(i+','+j)&&get(i,j))return}},draw(g,x0,y0,x1,y1){for(let j=Math.floor(y0/HT);j*HT<y1;j++)for(let i=Math.floor(x0/TW);i*TW<x1;i++){const c=get(i,j);if(c)g.drawImage(c,i*TW,j*HT,TW+.7,HT+.7);else{g.fillStyle=TH[n].gnd;g.fillRect(i*TW-.5,j*HT-.5,TW+1,HT+1)}}}}}
/* Rajada inclinada: o mesmo vento do elevador, deitado na direção em que ele joga. k 0..1 clareia na hora do lançamento */
function gust(q,x,y,d,v,vy,time,k=0){const tn=v/-vy,H=370,w=62;q.save();q.translate(x,y);q.scale(d,1);q.save();q.transform(1,0,-tn,1,0,0);
 const f=q.createLinearGradient(0,-H,0,0);f.addColorStop(0,'#6cc3f000');f.addColorStop(.35,'#6cc3f04d');f.addColorStop(1,'#6cc3f07a');q.fillStyle=f;q.fillRect(-w,-H,w*2,H);if(k>0){q.globalAlpha=k*.7;q.fillRect(-w,-H,w*2,H);q.globalAlpha=1}
 q.beginPath();q.rect(-w,-H,w*2,H);q.clip();q.fillStyle='#ffffff';for(let i=0;i<8;i++){const L=46+rnd(i)*60,s=760+rnd(i*3)*320,Y=-((time*s+rnd(i*7)*900)%(H+L)),a=Math.max(0,1+(Y-L)/(H+40));q.globalAlpha=.85*a;q.fillRect(-w+7+i*15.4,Y-L,4,L)}
 for(let i=0;i<3;i++){const u=(time*.9+i/3)%1,Y=-20-u*(H-50);q.globalAlpha=Math.sin(u*PI)*.9;q.beginPath();q.moveTo(-26,Y);q.lineTo(0,Y-24);q.lineTo(26,Y);q.lineTo(26,Y+12);q.lineTo(0,Y-12);q.lineTo(-26,Y+12);q.fill()}
 q.restore();q.globalAlpha=1;q.fillStyle=INK;q.fillRect(-w-6,-4,w*2+12,16);q.fillStyle='#ffffff';for(let i=0;i<10;i++)q.fillRect(-w+2+i*12.4,0,5,8);q.restore()}

/* ---------- fundos: poucas formas, em duas camadas apagadas ---------- */
function back(g,n,cam,time=0){const BW=1600,BH=900;g.save();g.scale(VW/BW,VH/BH);const t=TH[n],s=g.createLinearGradient(0,0,0,BH);s.addColorStop(0,t.sky[0]);s.addColorStop(.85,t.sky[1]);g.fillStyle=s;g.fillRect(0,0,BW,BH);
 const oy=(640-cam.y)*.22,sx=1180-cam.x*.02,sy=(t.night?230:330)-cam.y*.05;if(t.night){g.fillStyle='#ffffff';for(let i=0;i<46;i++){const x=(rnd(i)*BW*1.3-cam.x*.015)%BW;g.globalAlpha=.25+rnd(i*7)*.5;g.fillRect(x<0?x+BW:x,rnd(i*3)*430,3,3)}g.globalAlpha=1}
 g.fillStyle=t.sun;g.beginPath();g.arc(sx,sy,t.night?70:120,0,7);g.fill();if(t.night){g.fillStyle=t.sky[0];g.beginPath();g.arc(sx+30,sy-16,60,0,7);g.fill()}
 const lay=(sp,w,f)=>{const o=cam.x*sp,i0=Math.floor(o/w)-2;for(let i=i0;i<i0+BW/w+5;i++)f(i*w-o,i)},hill=(sp,y,a,b)=>{g.beginPath();g.moveTo(0,BH);for(let x=0;x<=BW;x+=40)g.lineTo(x,y+oy*.7-Math.sin((x+cam.x*sp)*a)*b-Math.sin((x+cam.x*sp)*a*2.7)*b*.25);g.lineTo(BW,BH);g.fill()},poly=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()},Y=640+oy;
 g.fillStyle=t.far;
 if(t.id==='serra'){lay(.08,460,(x,i)=>{const h=300+rnd(i)*140;g.fillStyle=t.far;poly(x,Y+60,x+230,Y-h,x+470,Y+60);g.fillStyle='#ffffff';poly(x+230-60,Y-h+(h+60)*.26,x+230,Y-h,x+230+62,Y-h+(h+60)*.26,x+250,Y-h+(h+60)*.2,x+222,Y-h+(h+60)*.3)});g.fillStyle=t.far;g.fillRect(0,Y+58,BW,BH)}
 else if(t.id==='sertao')lay(.08,620,(x,i)=>{const h=170+rnd(i)*120;poly(x,BH,x+40,Y-h,x+360,Y-h,x+410,BH);poly(x+300,BH,x+330,Y-h*.55,x+560,Y-h*.55,x+610,BH)});
 else if(t.id==='praia')hill(.08,600,.0028,54);
 else if(t.id==='noite')lay(.08,130,(x,i)=>{const h=150+rnd(i)*280;g.fillRect(x,Y-h,124,BH)});
 else if(t.id==='usina')lay(.08,300,(x,i)=>{const h=120+rnd(i)*120;g.fillRect(x,Y-h*.6,230,BH);poly(x+40,BH,x+52,Y-h-120,x+84,Y-h-120,x+96,BH);if(i%2)poly(x+150,BH,x+158,Y-h-40,x+182,Y-h-40,x+190,BH)});
 else hill(.08,570,.0032,80);
 g.fillStyle=t.mid;
 if(t.id==='noite')lay(.2,210,(x,i)=>{const h=60+rnd(i+9)*200;g.fillStyle=t.mid;g.fillRect(x,Y-h+40,170,BH);g.fillStyle='#ffd98a55';for(let k=0;k<3;k++)if(rnd(i*5+k)>.45)g.fillRect(x+22+k*46,Y-h+70+Math.floor(rnd(i+k)*3)*34,20,14)});
 else if(t.id==='praia'){hill(.2,690,.0026,26);g.fillStyle=t.palm;lay(.2,520,(x,i)=>{const y=690+oy*.7,h=170+rnd(i)*60;poly(x+100,y+30,x+118,y-h,x+126,y-h,x+118,y+30);for(const a of[-2.7,-2.1,-1.1,-.4,.1])poly(x+122,y-h,x+122+Math.cos(a)*74,y-h+Math.sin(a)*46,x+122+Math.cos(a)*96,y-h+Math.sin(a)*30+26)})}
 else if(t.id==='usina')lay(.2,380,(x,i)=>{const h=90+rnd(i+4)*90;for(let k=0;k<3;k++)poly(x+k*90,Y-h+90,x+k*90,Y-h+14,x+k*90+90,Y-h+60,x+k*90+90,Y-h+90);g.fillRect(x,Y-h+60,271,BH);g.fillRect(x+270,Y+30,112,BH)});
 else if(t.id==='mata')lay(.2,190,(x,i)=>{const h=190+rnd(i)*150;g.fillRect(x+84,Y-h+90,18,BH);poly(x,Y-h+130,x+94,Y-h-40,x+190,Y-h+130);poly(x-16,Y-h+220,x+94,Y-h+50,x+206,Y-h+220);g.fillRect(x-20,Y+20,220,BH)});
 else if(t.id==='sertao')lay(.2,430,(x,i)=>{const y=Y+50,h=110+rnd(i)*70;g.fillRect(x-60,y,500,BH);g.fillRect(x+150,y-h,26,h+4);g.fillRect(x+108,y-h*.62,20,h*.3);g.fillRect(x+108,y-h*.36,44,18);g.fillRect(x+196,y-h*.8,20,h*.32);g.fillRect(x+174,y-h*.52,42,18)});
 else if(t.id==='cerrado'){hill(.2,690,.0025,24);lay(.2,470,(x,i)=>{const y=690+oy*.7,h=120+rnd(i)*50;poly(x+90,y+30,x+106,y-h*.5,x+84,y-h,x+94,y-h,x+118,y-h*.55,x+142,y-h*.9,x+150,y-h*.88,x+122,y-h*.35,x+112,y+30);poly(x+30,y-h+6,x+60,y-h-46,x+140,y-h-52,x+206,y-h-22,x+196,y-h+12)})}
 else lay(.2,320,(x,i)=>{const h=70+rnd(i)*130;poly(x-30,Y+110,x+150,Y-h,x+350,Y+110);g.fillRect(x-30,Y+108,390,BH)});g.restore()}
/* Vento do elevador: riscos subindo */
function wind(g,l,time){const x=l[0]*T,y=l[1]*T,w=(l[2]-l[0]+1)*T,h=(l[3]-l[1]+1)*T;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#6cc3f03d';g.fillRect(x,y,w,h);g.fillStyle='#ffffffd0';for(let i=0;i<w/16;i++){const L=50+rnd(i)*70,s=520+rnd(i*3)*260,Y=y+h-((time*s+rnd(i*7)*900)%(h+L));g.fillRect(x+8+i*16,Y,4,L)}g.restore()}
/* Miniatura da pista para o menu */
function preview(c,n){const G=BichoSim.create({map:n,slots:[{c:0,name:''}]}),M=G.M,q=c.getContext('2d'),k=c.width/VW,cam={x:(M.sx+M.pv[0])*T,y:(M.sy+M.pv[1])*T};q.save();q.scale(k,k);back(q,n,{x:cam.x,y:cam.y-M.sy*T+640});q.translate(VW/2-cam.x,VH*.36-cam.y);region(q,G,n,cam.x-VW/2,cam.y-VH*.36,VW,VH);for(const[x,y,d,v,vy]of M.guns)gust(q,x*T,y*T,d,v,vy,.3);for(const b of G.bags){q.save();q.translate(b.x,b.y);mystery(q,.4,0,1);q.restore()}q.restore();
 // desenho da volta inteira
 const a=8,s=Math.min(c.width*.94/G.W,c.height*.36/(G.MH-a)),x0=(c.width-G.W*s)/2,y0=c.height-(G.MH-a)*s-5;q.fillStyle='#17131fd0';q.fillRect(0,y0-6,c.width,c.height);q.fillStyle='#ffffff';for(let y=a;y<G.MH;y++)for(let x=2;x<G.W-2;x++){const v=G.at(x,y);if(v&&v!==8&&(v!==1||(!G.sol(x,y-1)&&G.at(x,y-1)!==8)))q.fillRect(x0+x*s,y0+(y-a)*s,s+.3,v===1?1.5:s)}
 q.strokeStyle='#ffffff';q.lineWidth=1.6;for(const[a1,b,c1,d]of M.R){q.beginPath();q.moveTo(x0+a1*s,y0+(b-a)*s+.7);q.lineTo(x0+c1*s,y0+(d-a)*s+.7);q.stroke()}q.fillStyle='#ffd23d';for(const[x,y]of M.guns)q.fillRect(x0+x*s-2.5,y0+(y-a)*s-5,5,5)}
const head=(q,c,m)=>{const[s,d]=SKIN[c];q.save();q.lineJoin="miter";q.miterLimit=3;q.lineCap="round";HEAD[c](q,s,d,m||"go");q.restore()};
return{runner,pose:(...a)=>full(pose(...a)),blend,grip,claw,shell,frost,head,item,crate,mystery,gust,track,back,wind,preview,TH,KIT,SKIN,INK,setWash:n=>{WASH=TH[n].cave},dark}})();
