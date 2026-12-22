// Feira em Fuga: todo o desenho (corredores, itens, pistas e fundo).
const FeiraArte=(()=>{
const{CH,T,MH,VW,VH}=FeiraSim,INK='#1d1730',PI=Math.PI;
/* Camisa, short e tênis de cada fruta */
const KIT=[['#ffffff','#22202e','#ffcf33'],['#2457d6','#ffffff','#ff5d5d'],['#b9ef4e','#2b1a4f','#ffffff'],['#e8415f','#ffffff','#19b8a6'],['#ff8a1f','#ffffff','#2b2b38'],['#17a398','#103a41','#ffe14d'],['#ffd028','#1d2f6f','#ff5d5d']];
const DARK=['#c21f31','#e06a0c','#5a2bc0','#d99a12','#2a8a3e','#c92a7c','#1f5fc4'];
/* Cores de cada pista: fundo sempre claro e apagado, pista sempre escura e forte */
const TH=[
 {sky:['#cdeaf3','#f4f1de'],sun:'#fff8df',far:'#bfdcdc',mid:'#afd0d1',cave:'#d3dfe6',cave2:'#c9d7df',top:'#ffb224',box:'#c8553d'},
 {sky:['#ffe1c4','#fff3df'],sun:'#fffaf0',far:'#f9d2b1',mid:'#f2c3a1',cave:'#f0dccd',cave2:'#e9d1c0',top:'#17b3a3',box:'#a8478e'},
 {sky:['#ffc9ad','#ffe6c2'],sun:'#fff4d8',far:'#fbb79d',mid:'#f2a68e',cave:'#efcfc3',cave2:'#e7c1b4',top:'#ffd23d',box:'#3a7d8c'},
 {sky:['#b9c5f0','#ead9ee'],sun:'#fbf6ff',far:'#aab6e6',mid:'#9ca9dd',cave:'#cbcdec',cave2:'#bfc2e5',top:'#ff6b7f',box:'#d9822b'}];
const GND='#2c2342',GND2='#372c52';

/* ---------- peças ---------- */
function hull(q,x0,y0,r0,x1,y1,r1,c){const a=Math.atan2(y1-y0,x1-x0),h=PI/2;q.beginPath();q.arc(x0,y0,r0,a+h,a+3*h);q.arc(x1,y1,r1,a-h,a+h);q.closePath();q.lineWidth=3;q.strokeStyle=INK;q.stroke();q.fillStyle=c;q.fill()}
const go=(x,y,a,l)=>[x+Math.sin(a)*l,y+Math.cos(a)*l]; // ângulo a partir de "para baixo", positivo para a frente
function shoe(q,x,y,a,c,s=1){q.save();q.translate(x,y);q.rotate(-a);q.scale(s,s);q.beginPath();q.moveTo(-4,-4);q.lineTo(3.2,-4);q.quadraticCurveTo(4.5,.2,10,1.2);q.quadraticCurveTo(11.6,3,10.6,5);q.lineTo(-4.6,5);q.quadraticCurveTo(-5.6,0,-4,-4);q.closePath();q.lineWidth=2.6;q.strokeStyle=INK;q.lineJoin='round';q.stroke();q.fillStyle=c;q.fill();q.fillStyle='#fff';q.fillRect(-4.6,3.2,15.2,1.9);q.restore()}
/* Contorno da fruta dentro de uma caixa w x h centrada na origem */
function shape(q,c,w,h){const m=(x,y)=>q.moveTo(x*w,y*h),l=(x,y)=>q.lineTo(x*w,y*h),b=(...p)=>q.bezierCurveTo(...p.map((v,i)=>v*(i%2?h:w))),u=(...p)=>q.quadraticCurveTo(...p.map((v,i)=>v*(i%2?h:w)));q.beginPath();
 if(c===0){m(-.9,-.7);b(-1.12,.2,-.7,.75,.15,1.02);b(.85,.9,1.08,.2,.92,-.7);u(0,-1.2,-.9,-.7)}
 else if(c===1){m(-.62,-.92);b(-1.1,-.3,-1.12,1,0,1);b(1.12,1,1.1,-.3,.62,-.92);u(0,-1.08,-.62,-.92)}
 else if(c===3){m(-.72,-.88);u(-1.16,0,-.72,.88);u(0,1.14,.72,.88);u(1.16,0,.72,-.88);u(0,-1.12,-.72,-.88)}
 else if(c===4){m(-.58,-.86);l(.62,-.86);b(1.2,-.2,1.02,1,0,1);b(-1.02,1,-1.2,-.2,-.58,-.86)}
 else q.ellipse(0,0,w,h,0,0,7);q.closePath()}
/* Fruta com rosto. w,h meia largura e meia altura; mood: go, grit, ouch, wow */
function fruit(q,c,w,h,mood,sway=0){const col=CH[c][1];q.lineJoin=q.lineCap='round';
 const leaf=(x,y,a,lw,ll,f)=>{q.save();q.translate(x,y);q.rotate(a);q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(-lw,-ll*.5,0,-ll);q.quadraticCurveTo(lw,-ll*.5,0,0);q.lineWidth=2.6;q.strokeStyle=INK;q.stroke();q.fillStyle=f;q.fill();q.restore()};
 // atrás da fruta
 if(c===3)for(const[a,l,f]of[[-1,13,'#2f8f45'],[.85,12,'#2f8f45'],[-.55,17,'#3fa653'],[.45,16,'#3fa653'],[-.05,19,'#55bd63']])leaf(a*3,-h+3,a+sway,4.6,l,f);
 if(c===5)for(const[x,y,a]of[[-.85,.45,-2],[-1,-.1,-1.5],[-.75,-.6,-.95],[.7,-.68,.7],[.05,-.92,-.15],[-.4,-.85,-.5]])leaf(x*w,y*h,a+sway*.5,3.6,10,'#7fd24f');
 shape(q,c,w,h);q.lineWidth=3;q.strokeStyle=INK;q.stroke();q.fillStyle=col;q.fill();
 q.save();shape(q,c,w,h);q.clip();q.fillStyle=DARK[c];q.beginPath();q.ellipse(-w*.95,h*.35,w*.75,h*1.25,.25,0,7);q.fill();
 if(c===3){q.strokeStyle='#c98a12';q.lineWidth=1.3;for(let i=-60;i<60;i+=6.5){q.beginPath();q.moveTo(i,-h);q.lineTo(i+h*1.3,h);q.moveTo(i,h);q.lineTo(i+h*1.3,-h);q.stroke()}}
 if(c===4){q.fillStyle='#fff';q.fillRect(-w,-h,w*2,h*.32)}
 if(c===5){q.fillStyle='#7fd24f';for(const[x,y]of[[-.35,.72],[.15,.88],[-.72,.1]]){q.beginPath();q.moveTo(x*w-3,y*h+3);q.lineTo(x*w-1,y*h-4);q.lineTo(x*w+3,y*h+2);q.fill()}}
 q.fillStyle='#ffffff70';q.beginPath();q.ellipse(w*.4,-h*.62,w*.32,h*.12,.35,0,7);q.fill();q.restore();
 // em cima
 if(c===0){q.beginPath();q.ellipse(0,-h*.86,w*.86,h*.2,0,0,7);q.lineWidth=2.6;q.strokeStyle=INK;q.stroke();q.fillStyle='#3c9a43';q.fill();q.lineWidth=6.2;q.beginPath();q.moveTo(0,-h*.95);q.quadraticCurveTo(-1,-h-6,-8,-h-8-sway*6);q.stroke();q.lineWidth=3.4;q.strokeStyle='#3c9a43';q.stroke()}
 if(c===1){q.save();q.translate(-1,-h-2.5);q.rotate(-.3+sway*.3);q.beginPath();q.moveTo(-8.5,1);q.bezierCurveTo(-10,-8,3,-9,8.5,-4);q.bezierCurveTo(12,0,6,4,2,1.8);q.bezierCurveTo(-2,0,-6,6,-8.5,1);q.lineWidth=2.6;q.strokeStyle=INK;q.stroke();q.fillStyle='#8d8078';q.fill();q.restore()}
 if(c===2){leaf(-1,-h+1,-.95+sway,4.4,12,'#4fae4d');leaf(1,-h+1,.6+sway,4,10,'#6cc65b')}
 if(c===4){q.lineWidth=5.6;q.strokeStyle=INK;q.beginPath();q.moveTo(-3,-h*.86);q.lineTo(-6,-h-8);q.lineTo(-12,-h-10);q.stroke();q.lineWidth=2.8;q.strokeStyle='#ff5d5d';q.stroke()}
 if(c===6){q.beginPath();for(let i=0;i<=8;i++){const x=(i/8*2-1)*w*.6,y=-h*(i%2?.82:1.3);i?q.lineTo(x,y):q.moveTo(x,y)}q.closePath();q.lineWidth=2.6;q.strokeStyle=INK;q.stroke();q.fillStyle='#1c4fa8';q.fill()}
 // rosto
 const ey=c===0?-h*.12:-h*.08,x1=w*.12,x2=w*.68;
 if(mood==='ouch'){q.lineWidth=2;q.strokeStyle=INK;for(const x of[x1,x2]){q.beginPath();q.moveTo(x-2.6,ey-2.6);q.lineTo(x+2.6,ey+2.6);q.moveTo(x+2.6,ey-2.6);q.lineTo(x-2.6,ey+2.6);q.stroke()}}
 else{q.fillStyle='#fff';q.beginPath();q.ellipse(x1,ey,3.5,4.5,0,0,7);q.ellipse(x2,ey,3,4.2,0,0,7);q.lineWidth=1.6;q.strokeStyle=INK;q.stroke();q.fill();q.fillStyle=INK;q.beginPath();q.arc(x1+1.3,ey+.5,1.9,0,7);q.arc(x2+1.1,ey+.5,1.8,0,7);q.fill();
  q.lineWidth=2.4;q.beginPath();if(mood==='wow'){q.moveTo(x1-3.5,ey-7);q.lineTo(x1+2.5,ey-7.6);q.moveTo(x2-1.5,ey-7.6);q.lineTo(x2+3,ey-6.8)}else{q.moveTo(x1-4,ey-6.4);q.lineTo(x1+3,ey-4.2);q.moveTo(x2-1.6,ey-4.2);q.lineTo(x2+3.4,ey-6)}q.stroke()}
 const my=ey+Math.min(h*.5,6.5)+1.5,mx=(x1+x2)/2+.5;q.strokeStyle=INK;q.lineWidth=1.8;q.beginPath();
 if(mood==='grit'){q.rect(mx-3.6,my-1.8,7.2,3.8);q.stroke();q.fillStyle='#fff';q.fill()}else if(mood==='wow'||mood==='ouch'){q.ellipse(mx,my,2.4,2.9,0,0,7);q.fillStyle='#7a1734';q.fill();q.stroke()}else{q.moveTo(mx-3.2,my-.4);q.quadraticCurveTo(mx+.6,my+2.6,mx+3.4,my-1);q.stroke()}}

/* ---------- poses: ângulos de coxa, joelho, braço e cotovelo ---------- */
function pose(k,f,v,t){const s=Math.sin(f),c=Math.cos(f),A=Math.min(1,v)*.85+.25;
 switch(k){
 case'run':return{lean:.16+.16*Math.min(1.4,v),bob:Math.abs(c)*2.4,lf:[A*s+.12,.25+1.35*Math.max(0,c)],lb:[-A*s+.12,.25+1.35*Math.max(0,-c)],af:[-A*1.05*s,1.55],ab:[A*1.05*s,1.55]};
 case'up':return{lean:.16,bob:0,lf:[1.2,1.55],lb:[-.4,.45],af:[2.5,.35],ab:[-.75,1.1]};
 case'fall':return{lean:-.04,bob:0,lf:[.75,1.05],lb:[-.3,.75],af:[2,.55],ab:[-1.9,-.6]};
 case'slide':return{lean:-1.12,bob:0,hip:9.5,lf:[1.5,.02],lb:[1.75,1.55],af:[.75,1.2],ab:[-.75,-.35]};
 case'wall':return{lean:-.1,bob:0,lf:[1.3,1.8],lb:[.25,.7],af:[2.1,.35],ab:[1.7,.4]};
 case'hook':return{lean:.3,bob:0,lf:[.05,.65],lb:[-.5,.55],af:[2.36,0],ab:[-.6,.8]};
 case'roll':return{lean:.5,bob:0,lf:[1.5,2],lb:[1.1,1.9],af:[1.1,1.5],ab:[.8,1.4]};
 case'win':return{lean:-.05,bob:Math.abs(Math.sin(t*6))*5,lf:[.3,.25],lb:[-.3,.2],af:[2.75,.25],ab:[-2.75,-.25]};
 default:return{lean:.03,bob:Math.sin(t*3)*.7,lf:[.2,.12],lb:[-.22,.1],af:[.25,.55],ab:[-.3,.5]}}}

/* Corredor com os pés na origem, virado para a direita: corpo de atleta com cabeça de fruta. */
const TH1=17,SH=17,UA=11.5,FA=11;
function runner(q,c,o={}){const k=KIT[c],col=CH[c][1],dk=DARK[c],p=pose(o.pose||'idle',o.run||0,o.v||0,o.t||0),hy=-(p.hip?p.hip+1:TH1+SH+4.5-(o.pose==='run'?1.6:0))-p.bob;
 q.save();q.lineJoin=q.lineCap='round';if(o.scale)q.scale(o.scale,o.scale);
 if(o.hook!=null)p.af=[o.hook,0];
 const leg=(l,x,back)=>{const[kx,ky]=go(x,hy,l[0],TH1),b=l[0]-l[1],[fx,fy]=go(kx,ky,b,SH),sk=back?dk:col,[px,py]=go(kx,ky,b,SH*.36),[sx,sy]=go(kx,ky,b,SH*.8),[mx,my]=go(x,hy,l[0],TH1*.5);
  hull(q,px,py,3.9,fx,fy,2.3,sk);hull(q,kx,ky,3.3,px,py,3.7,sk);hull(q,sx,sy,2.7,fx,fy,2.6,'#fff');hull(q,x,hy,5.4,kx,ky,3.4,sk);hull(q,x,hy,5.8,mx,my,5.2,back?mix(k[1]):k[1]);
  shoe(q,fx,fy,o.pose==='slide'&&!back?b-1.2:o.pose==='run'?b*.75:b*.45,k[2],.95)};
 const arm=(a,x,y,back)=>{const[ex,ey]=go(x,y,a[0],UA),[hx,hh]=go(ex,ey,a[0]+a[1],FA),sk=back?dk:col,[mx,my]=go(x,y,a[0],UA*.22);
  hull(q,ex,ey,3,hx,hh,2,sk);hull(q,x,y,3.9,ex,ey,2.7,sk);hull(q,x,y,4.3,mx,my,4.1,back?mix(k[0]):k[0]);
  q.beginPath();q.arc(hx,hh,3.1,0,7);q.lineWidth=2.4;q.strokeStyle=INK;q.stroke();q.fillStyle=k[2];q.fill()};
 const up=(l,x=0)=>[Math.sin(p.lean)*l+Math.cos(p.lean)*x,hy-Math.cos(p.lean)*l+Math.sin(p.lean)*x],[cx,cy]=up(18,.6),[nx,ny]=up(24),[Hx,Hy]=up(35.5);
 arm(p.ab,...up(19.5,-5),1);leg(p.lb,-1.8,1);hull(q,nx,ny+2,2.5,nx+Math.sin(p.lean)*4,ny-3,2.5,dk);leg(p.lf,1.8,0);
 hull(q,0,hy-1,4.4,cx,cy,8.2,k[0]); // tronco em V: cintura fina, ombro largo
 q.save();q.clip();q.translate(0,hy);q.rotate(p.lean);q.fillStyle=k[1]==='#ffffff'?k[2]:k[1];q.fillRect(-12,-13,24,3.2);q.fillStyle='#00000022';q.fillRect(-12,-30,7.5,40);q.restore();
 q.save();q.translate(Hx,Hy);q.rotate(p.lean*.55);fruit(q,c,c===0?9.8:10.8,c===0?12.6:c===1||c===3?12:10.8,o.mood||'go',o.sway||0);q.restore();
 arm(p.af,...up(19,4.5),0);q.restore()}
const mix=h=>{const n=parseInt(h.slice(1),16);return'#'+[16,8,0].map(s=>Math.round((n>>s&255)*.74).toString(16).padStart(2,'0')).join('')};

/* ---------- itens, 40 x 40, centro na origem ---------- */
function item(q,n){q.save();q.lineJoin=q.lineCap='round';q.lineWidth=2.6;q.strokeStyle=INK;const S=f=>{q.stroke();q.fillStyle=f;q.fill()};
 if(n==='caroco'){q.strokeStyle='#ff6b4a';q.lineWidth=3;q.beginPath();for(const[y,l]of[[-7,9],[0,13],[7,9]]){q.moveTo(-17,y);q.lineTo(-17+l,y)}q.stroke();q.strokeStyle=INK;q.lineWidth=2.6;q.beginPath();q.ellipse(4,0,13,9,0,0,7);S('#b8743a');q.fillStyle='#e6ad74';q.beginPath();q.ellipse(6,-3.4,7,2.4,0,0,7);q.fill()}
 if(n==='barbante'){for(const y of[-13,9]){q.beginPath();q.roundRect(-12,y,24,5,2);S('#c98a4b')}q.beginPath();q.roundRect(-8.5,-8,17,17,3);S('#ff6b7f');q.strokeStyle='#ffd0d6';q.lineWidth=2;q.beginPath();for(const y of[-4,0,4]){q.moveTo(-7,y+1.5);q.lineTo(7,y-1.5)}q.stroke();q.strokeStyle='#ff6b7f';q.lineWidth=3;q.beginPath();q.moveTo(8,4);q.quadraticCurveTo(17,6,16,-6);q.stroke()}
 if(n==='melado'){q.beginPath();q.roundRect(-10.5,-8,21,24,6);S('#8a3d12');q.fillStyle='#c8641e';q.fillRect(-9,2,18,8);q.beginPath();q.roundRect(-8,-15,16,7,2);S('#ffd23d');q.fillStyle='#ffffff66';q.fillRect(-7,-4,3,14)}
 if(n==='rajada'){q.strokeStyle='#22b07d';q.lineWidth=4;for(const[y,l,r]of[[-7,6,5],[1,10,6],[9,3,4]]){q.beginPath();q.moveTo(-16,y);q.lineTo(l,y);q.arc(l,y-r,r,PI/2,-PI*.8,true);q.stroke()}}
 if(n==='cafe'){q.beginPath();q.arc(10,3,6,0,7);q.lineWidth=5;q.stroke();q.lineWidth=2;q.strokeStyle='#fff';q.stroke();q.strokeStyle=INK;q.lineWidth=2.6;q.beginPath();q.moveTo(-13,-5);q.lineTo(10,-5);q.lineTo(8,12);q.quadraticCurveTo(-1,16,-11,12);q.closePath();S('#fff');q.beginPath();q.ellipse(-1.5,-5,11.5,3.2,0,0,7);S('#7a4424');q.strokeStyle='#9a8f86';q.lineWidth=2.4;for(const x of[-6,1]){q.beginPath();q.moveTo(x,-11);q.quadraticCurveTo(x+4,-14,x,-17);q.stroke()}}
 if(n==='gelo'){q.beginPath();q.moveTo(0,-15);q.lineTo(13,-8);q.lineTo(13,7);q.lineTo(0,15);q.lineTo(-13,7);q.lineTo(-13,-8);q.closePath();S('#8fe4fb');q.fillStyle='#c9f5ff';q.beginPath();q.moveTo(0,-13.5);q.lineTo(11.6,-7.4);q.lineTo(0,-1);q.lineTo(-11.6,-7.4);q.fill();q.fillStyle='#5cc6e6';q.beginPath();q.moveTo(0,-1);q.lineTo(11.7,-7);q.lineTo(11.7,6.4);q.lineTo(0,13.4);q.fill()}
 q.restore()}
/* Caixa misteriosa: caixote de feira com interrogação */
function mystery(q,s=1,a=0){q.save();q.rotate(a);q.scale(s,s);q.beginPath();q.roundRect(-21,-21,42,42,8);q.lineWidth=4;q.strokeStyle=INK;q.stroke();q.fillStyle='#0f9d8f';q.fill();q.fillStyle='#19c2b0';q.beginPath();q.roundRect(-21,-21,42,9,[8,8,0,0]);q.fill();q.fillStyle='#0b7d72';q.fillRect(-21,14,42,2.5);q.fillStyle='#fff';q.font='800 30px Outfit,system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('?',0,3);q.textBaseline='alphabetic';q.restore()}

/* ---------- pista: pintada uma vez em faixas ---------- */
function track(G,n){const M=G.M,W=G.W,t=TH[n],at=G.at,out=[],CW=1280;
 for(let x0=0;x0<W*T;x0+=CW){const c=document.createElement('canvas');c.width=CW;c.height=MH*T;const q=c.getContext('2d');q.translate(-x0,0);const a=x0/T|0,b=Math.min(W,a+CW/T+1);
  // depósito de baixo: cor lisa e uns arcos discretos
  q.fillStyle=t.cave;q.fillRect(x0,16*T,CW,21*T);q.fillStyle=t.cave2;for(let x=Math.floor(x0/560)*560-560;x<x0+CW+560;x+=560){q.beginPath();q.moveTo(x+60,32*T);q.lineTo(x+60,26*T);q.arc(x+260,26*T,200,PI,0);q.lineTo(x+460,32*T);q.fill()}
  for(let y=0;y<MH;y++)for(let x=a;x<b;x++){const v=at(x,y),X=x*T,Y=y*T;if(v!==1)continue;q.fillStyle=GND;q.fillRect(X,Y,T+.5,T+.5)}
  // faixa mais clara dentro do piso, só para dar volume
  q.fillStyle=GND2;for(let y=1;y<MH;y++)for(let x=a;x<b;x++)if(at(x,y)===1&&at(x,y-1)!==1)q.fillRect(x*T,y*T+10,T+.5,14);
  // caixotes
  for(const[x,y,X,Y]of M.S){const px=x*T,py=y*T,w=(X-x+1)*T,h=(Y-y+1)*T,hang=!at(x,Y+1);if(px>x0+CW||px+w<x0)continue;q.fillStyle=mix(t.box);q.fillRect(px,py,w,h);q.fillStyle=t.box;for(let j=0;j<h/T;j++)q.fillRect(px+5,py+j*T+4,w-10,T-7);q.fillStyle=mix(mix(t.box));for(let i=0;i<=w;i+=Math.max(80,w/Math.max(1,Math.round(w/120)))){const k=Math.min(w-10,Math.max(0,i-5));q.fillRect(px+k,py,10,h)}
   if(hang){for(let i=0;i<w/20;i++){q.fillStyle=i%2?INK:'#ffe14d';q.fillRect(px+i*20,py+h-10,Math.min(20,w-i*20),10)}}}
  // topo de tudo onde dá para pisar
  for(let y=0;y<MH;y++)for(let x=a;x<b;x++){const v=at(x,y),X=x*T,Y=y*T;if((v===1||v===4)&&x>1&&x<W-2&&y&&!G.sol(x,y-1)){q.fillStyle=t.top;q.fillRect(X,Y,T+.5,9);q.fillStyle='#ffffff88';q.fillRect(X,Y,T+.5,2.5)}
   if(v===2){q.fillStyle='#6b4326';q.fillRect(X,Y,T+.5,T+.5);q.fillStyle='#835633';q.fillRect(X,Y+5,T+.5,12);if(!at(x,y+1)){q.fillStyle=INK;q.fillRect(X,Y+T-8,T+.5,20);q.beginPath();q.moveTo(X,Y+T-4);for(let i=0;i<4;i++){q.lineTo(X+i*10+5,Y+T+10);q.lineTo(X+i*10+10,Y+T-1)}q.lineTo(X+T+.5,Y+T-4);q.closePath();q.fillStyle='#fff';q.fill()}}
   if(v===3){q.fillStyle=x%2?'#ff5d5d':'#ffffff';q.beginPath();q.rect(X,Y,T,13);q.arc(X+20,Y+12,20,0,PI);q.fill();q.fillStyle=INK;q.fillRect(X,Y,T+.5,5)}}
  // esteiras de turbo
  for(const[A,B,y]of M.fan){q.fillStyle=INK;q.fillRect(A*T,y*T,(B-A+1)*T,12);q.fillStyle='#22d3ee';for(let x=A;x<=B;x++){const d=y>19?-1:1,X=x*T+20,Y=y*T;for(const o of[-9,7]){q.beginPath();q.moveTo(X+o*d-5*d,Y+2);q.lineTo(X+o*d+4*d,Y+6);q.lineTo(X+o*d-5*d,Y+10);q.lineTo(X+o*d-2*d,Y+6);q.fill()}}}
  // toldo que joga para cima
  for(let x=2;x<7;x++)if(x>=a-1&&x<b){q.fillStyle=x%2?'#ff5d5d':'#fff';q.fillRect(x*T,32*T-7,T,16)}q.fillStyle=INK;q.fillRect(2*T,32*T+9,5*T,5);
  out.push(c)}
 return out}
/* Fundo: céu, um sol, morro e casario em silhueta, sem janelas nem detalhes */
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};
function back(g,n,cam){const t=TH[n],s=g.createLinearGradient(0,0,0,VH);s.addColorStop(0,t.sky[0]);s.addColorStop(.8,t.sky[1]);g.fillStyle=s;g.fillRect(0,0,VW,VH);
 g.fillStyle=t.sun;g.beginPath();g.arc(1180-cam.x*.02,330-cam.y*.05,120,0,7);g.fill();const oy=(640-cam.y)*.22;
 g.fillStyle=t.far;g.beginPath();g.moveTo(0,VH);for(let x=0;x<=VW;x+=40)g.lineTo(x,560+oy*.6-Math.sin((x+cam.x*.08)*.0032)*80-Math.sin((x+cam.x*.08)*.009)*22);g.lineTo(VW,VH);g.fill();
 g.fillStyle=t.mid;const w=210,o=cam.x*.2,i0=Math.floor(o/w)-1;for(let i=i0;i<i0+VW/w+3;i++){const x=i*w-o,y=690+oy-rnd(i)*150;g.fillRect(x,y,w+1,VH);if(rnd(i*3)>.5){g.beginPath();g.moveTo(x-6,y+1);g.lineTo(x+w/2,y-46);g.lineTo(x+w+6,y+1);g.fill()}}}
return{runner,fruit,item,mystery,track,back,TH,KIT,INK,GND}})();
