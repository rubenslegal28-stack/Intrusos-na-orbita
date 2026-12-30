'use strict';
// Visão 3D da partida (WebGL puro, sem bibliotecas). Se o aparelho não suportar, o jogo continua em 2D.
(()=>{
const tela=document.createElement('canvas');tela.id='gl';tela.style.cssText='position:fixed;inset:0;width:100%;height:100%';
const gl=tela.getContext('webgl',{antialias:true});if(!gl)return;
document.body.prepend(tela);
const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);return s};
const P=gl.createProgram();
gl.attachShader(P,sh(gl.VERTEX_SHADER,`attribute vec3 p,c,n;uniform mat4 m;varying vec3 vc;varying vec2 vx;
void main(){float l=.55+.45*max(dot(n,normalize(vec3(.35,.85,.5))),0.);vc=c*l;vx=p.xz;gl_Position=m*vec4(p,1.);}`));
gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vc;varying vec2 vx;uniform vec2 eu;uniform float raio,alfa;
void main(){float d=distance(vx,eu);float k=1.-.9*smoothstep(raio*.7,raio*1.05,d);gl_FragColor=vec4(vc*k,alfa);}`));
gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){tela.remove();return}
gl.useProgram(P);
const A=['p','c','n'].map(a=>{const l=gl.getAttribLocation(P,a);gl.enableVertexAttribArray(l);return l}),U={};
for(const u of ['m','eu','raio','alfa'])U[u]=gl.getUniformLocation(P,u);
const rgb=h=>{if(h.length===4)h='#'+[...h.slice(1)].map(x=>x+x).join('');return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)};
// sólidos: cada vértice = posição, cor, normal
function quad(v,a,b,c,d,cor,n){for(const p of [a,b,c,a,c,d])v.push(...p,...cor,...n)}
function caixa(v,x,y,z,w,h,d,hex,giro=0,ox=x,oz=z){
 const cor=rgb(hex),s=Math.sin(giro),co=Math.cos(giro),g=(px,py,pz)=>{const dx=px-ox,dz=pz-oz;return [ox+dx*co+dz*s,py,oz-dx*s+dz*co]},nr=(a,b,c)=>[a*co+c*s,b,-a*s+c*co];
 const x0=x-w/2,x1=x+w/2,y0=y,y1=y+h,z0=z-d/2,z1=z+d/2;
 quad(v,g(x0,y1,z0),g(x0,y1,z1),g(x1,y1,z1),g(x1,y1,z0),cor,nr(0,1,0));
 quad(v,g(x0,y0,z1),g(x1,y0,z1),g(x1,y1,z1),g(x0,y1,z1),cor,nr(0,0,1));
 quad(v,g(x1,y0,z0),g(x0,y0,z0),g(x0,y1,z0),g(x1,y1,z0),cor,nr(0,0,-1));
 quad(v,g(x1,y0,z1),g(x1,y0,z0),g(x1,y1,z0),g(x1,y1,z1),cor,nr(1,0,0));
 quad(v,g(x0,y0,z0),g(x0,y0,z1),g(x0,y1,z1),g(x0,y1,z0),cor,nr(-1,0,0));
}
function cilindro(v,x,y,z,r,h,hex,topo=r,lados=12){
 const cor=rgb(hex);
 for(let i=0;i<lados;i++){const a=i/lados*6.2832,b=(i+1)/lados*6.2832,p=(an,ra,yy)=>[x+Math.cos(an)*ra,yy,z+Math.sin(an)*ra],n=[Math.cos((a+b)/2),.2,Math.sin((a+b)/2)];
  quad(v,p(a,r,y),p(b,r,y),p(b,topo,y+h),p(a,topo,y+h),cor,n);quad(v,[x,y+h,z],p(a,topo,y+h),p(b,topo,y+h),[x,y+h,z],cor,[0,1,0])}
}
// cenário fixo, montado uma vez por mapa
const cenarios=new Map();
function cenario(m){
 if(cenarios.has(m))return cenarios.get(m);
 const v=[],T=10,W=Math.ceil(m.w/T),H=Math.ceil(m.h/T),dentro=(i,j)=>m.areas.some(a=>{const x=i*T+5,y=j*T+5;return x>a.x&&x<a.x+a.w&&y>a.y&&y<a.y+a.h});
 const g=[];for(let j=-1;j<=H;j++){g[j]=[];for(let i=-1;i<=W;i++)g[j][i]=dentro(i,j)}
 const base=rgb(m.piso),tom=f=>base.map(c=>Math.min(1,c*f));
 const chao=(a,y,cor)=>quad(v,[a.x,y,a.y],[a.x,y,a.y+a.h],[a.x+a.w,y,a.y+a.h],[a.x+a.w,y,a.y],cor,[0,1,0]);
 for(const c of m.cor)chao(c,0,tom(.85));
 for(const s of m.salas){chao(s,.5,tom(1));for(let x=0;x<s.w;x+=60)for(let y=0;y<s.h;y+=60)if((x/60+y/60)%2===0)chao({x:s.x+x,y:s.y+y,w:Math.min(60,s.w-x),h:Math.min(60,s.h-y)},1,tom(1.12))}
 // paredes onde o piso acaba
 for(let j=0;j<=H;j++){ // horizontais
  for(const [dj,alt] of [[-1,34],[1,34]]){let ini=-1;for(let i=0;i<=W;i++){const borda=i<W&&g[j]?.[i]&&!g[j+dj]?.[i];if(borda&&ini<0)ini=i;if(!borda&&ini>=0){const z=(dj<0?j:j+1)*T+dj*4,w=(i-ini)*T;caixa(v,ini*T+w/2,0,z,w,alt,8,'#8a93b8');caixa(v,ini*T+w/2,alt,z,w,4,9,'#ffb454');ini=-1}}}}
 for(let i=0;i<=W;i++)for(const di of [-1,1]){let ini=-1;for(let j=0;j<=H;j++){const borda=j<H&&g[j][i]&&!g[j][i+di];if(borda&&ini<0)ini=j;if(!borda&&ini>=0){const h=(j-ini)*T;caixa(v,(di<0?i:i+1)*T+di*4,0,ini*T+h/2,8,34,h,'#6d769c');ini=-1}}}
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 const r={b,n:v.length/9};cenarios.set(m,r);return r;
}
// robô do jogo, agora com volume
function robo(v,x,z,hex,visual,giro,passo,caido){
 const s=visual&15,r=visual>>4&15,q=(dx,y,dz,w,h,d,cor)=>caixa(v,x+dx,y,z+dz,w,h,d,cor,giro,x,z);
 if(caido){q(0,0,0,30,16,36,hex);q(0,16,-6,22,3,12,'#14172b');q(-8,0,24,9,9,10,'#3a3f5c');q(8,0,24,9,9,10,'#3a3f5c');return}
 cilindro(v,x,1.5,z,17,.5,'#10131f');
 q(-7,passo>0?passo:0,0,9,11,11,'#3a3f5c');q(7,passo<0?-passo:0,0,9,11,11,'#3a3f5c');
 q(0,10,0,30,32,24,hex);q(-19,18,0,7,17,9,hex);q(19,18,0,7,17,9,hex);
 q(0,24,12.5,23,14,2,'#14172b');q(-5,28,14,4,7,1,'#7ef0c8');q(5,28,14,4,7,1,'#7ef0c8');q(0,26,-15,18,14,7,'#59627f');
 if(visual&256){q(0,13,-20,22,22,10,'#59627f');q(0,35,-20,6,6,4,'#ffd84d')}
 const rastro=visual>>9&3,pet=visual>>11&3,fx=Math.sin(giro),fz=Math.cos(giro);
 if(rastro&&passo)for(let i=1;i<=5;i++){const t=8-i;caixa(v,x-fx*(14+i*13),6+Math.sin(performance.now()/90+i)*4,z-fz*(14+i*13),t,t,t,['#4cc9f0','#ff5d8f','#ffd84d'][rastro-1])}
 if(pet){const px=x-fx*24+fz*30,pz=z-fz*24-fx*30,y=20+Math.sin(performance.now()/260)*4,c=['#7ef0c8','#ffd84d','#ff5d8f'][pet-1];caixa(v,px,y,pz,13,12,13,c,giro,px,pz);caixa(v,px,y+4,pz+7,9,4,1,'#14172b',giro,px,pz);caixa(v,px,y+12,pz,2,5,2,'#ccd')}
 if(s===1){q(0,42,0,2,10,2,'#ccd');cilindro(v,x,52,z,4,6,'#ffd84d')}
 if(s===2){cilindro(v,x,42,z,15,3,'#15151a');cilindro(v,x,45,z,10,15,'#15151a')}
 if(s===3){cilindro(v,x,42,z,12,7,'#ffd84d');for(const d of [-9,0,9])q(d,49,0,4,7,4,'#ffd84d')}
 if(s===4){q(0,43,0,36,3,5,'#ddd');q(-17,30,0,5,13,12,'#ddd');q(17,30,0,5,13,12,'#ddd')}
 if(s===5){q(0,42,0,3,9,3,'#4caf50');q(6,49,0,11,3,7,'#4caf50')}
 if(s===6)cilindro(v,x,42,z,9,19,'#ff4fa0',.5);
 if(s===7){cilindro(v,x,42,z,13,8,'#2563eb');q(0,42,15,18,3,12,'#2563eb')}
 if(s===8){cilindro(v,x,42,z,10,10,'#f4f4f4');cilindro(v,x,52,z,14,8,'#f4f4f4')}
 if(s===9){cilindro(v,x,42,z,17,3,'#5e35b1');cilindro(v,x,45,z,11,24,'#5e35b1',.5)}
 if(s===10){q(-7,42,0,12,9,5,'#ff4fa0');q(7,42,0,12,9,5,'#ff4fa0')}
 if(s===11){cilindro(v,x-11*Math.cos(giro),41,z+11*Math.sin(giro),5,13,'#e53935',.3);cilindro(v,x+11*Math.cos(giro),41,z-11*Math.sin(giro),5,13,'#e53935',.3)}
 if(s===12){q(-6,28,15,10,2,1,'#ffd84d');q(6,28,15,10,2,1,'#ffd84d');q(0,30,15,4,2,1,'#ffd84d')}
 if(s===13){for(const [dx,dz,w,d] of [[-18,0,2,30],[18,0,2,30],[0,-16,36,2]])q(dx,22,dz,w,26,d,'#bfe9ff');q(0,48,0,38,2,34,'#e8f6ff')}
 if(r===1)q(0,13,13,6,11,1,'#d62839');
 if(r===2){q(-9,11,12.5,11,13,1,'#f4f4f4');q(9,11,12.5,11,13,1,'#f4f4f4')}
 if(r===3){q(0,10,0,31,12,25,'#3a6ea5')}
 if(r===4||r===6){q(0,8,-21,32,34,3,r===4?'#8e24aa':'#e53935')}
 if(r===5){q(0,20,0,32,6,26,'#ff7043');q(8,9,13.5,7,12,2,'#ff7043')}
 if(r===7){q(0,10,0,31,13,25,'#1a1a1a');q(0,21,0,32,2,26,'#c9a227')}
 if(r===8){q(0,10,0,31,13,25,'#1c1f2e');q(0,12,13,8,11,1,'#f4f4f4')}
 if(r===9)for(const y of [12,18])q(0,y,0,31,3,25,'#f4f4f4');
}
// câmera em órbita do jogador: arraste a tela para girar (lados) e inclinar (cima/baixo)
const cam={giro:0,incl:.93};
window.camGiro=0;
for(const id of ['cv','hangar']){const cv=document.getElementById(id);let dedo=null,ux=0,uy=0,toque=0;
 const move=(dx,dy)=>{cam.giro-=dx*.007;cam.incl=Math.min(1.42,Math.max(.42,cam.incl+dy*.005));window.camGiro=cam.giro};
 const volta=()=>{cam.giro=window.camGiro=0;cam.incl=.93};
 cv.addEventListener('pointerdown',e=>{if(dedo!==null)return;dedo=e.pointerId;ux=e.clientX;uy=e.clientY;cv.setPointerCapture(dedo);if(performance.now()-toque<300)volta();toque=performance.now()});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==dedo)return;move(e.clientX-ux,e.clientY-uy);ux=e.clientX;uy=e.clientY});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(ev,e=>{if(e.pointerId===dedo)dedo=null});
}
{const move=(dx,dy)=>{cam.giro-=dx*.007;cam.incl=Math.min(1.42,Math.max(.42,cam.incl+dy*.005));window.camGiro=cam.giro},volta=()=>{cam.giro=window.camGiro=0;cam.incl=.93};
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(k==='j')move(-20,0);if(k==='l')move(20,0);if(k==='i')move(0,20);if(k==='k')move(0,-20);if(k==='c')volta()});
}
function matriz(px,pz,W,H){
 const dist=430,ci=Math.cos(cam.incl),si=Math.sin(cam.incl),sg=Math.sin(cam.giro),cg=Math.cos(cam.giro);
 const alvo=[px,20,pz],olho=[px+dist*ci*sg,20+dist*si,pz+dist*ci*cg],f=[-ci*sg,-si,-ci*cg],r=[cg,0,-sg],u=[-si*sg,ci,-si*cg];
 const pe=v=>v[0]*olho[0]+v[1]*olho[1]+v[2]*olho[2];
 const V=[r[0],u[0],-f[0],0, r[1],u[1],-f[1],0, r[2],u[2],-f[2],0, -pe(r),-pe(u),pe(f),1];
 const k=1/Math.tan(.42),asp=W/H,fx=k/asp*Math.max(1,Math.min(1.7,asp)*.75),fy=fx*asp,n=20,far=3000;
 const Pj=[fx,0,0,0, 0,fy,0,0, 0,0,(far+n)/(n-far),-1, 0,0,2*far*n/(n-far),0],M=new Float32Array(16);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)M[i*4+j]=V[i*4]*Pj[j]+V[i*4+1]*Pj[4+j]+V[i*4+2]*Pj[8+j]+V[i*4+3]*Pj[12+j];
 return M;
}
const dina=gl.createBuffer(),olhar={};
function desenhaBuffer(b,n){gl.bindBuffer(gl.ARRAY_BUFFER,b);A.forEach((l,i)=>gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,i*12));gl.drawArrays(gl.TRIANGLES,0,n)}
function solto(v){if(!v.length)return;gl.bindBuffer(gl.ARRAY_BUFFER,dina);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);desenhaBuffer(dina,v.length/9)}
document.getElementById('lobby').style.background='transparent';
window.visao3D={
 // hangar de espera: devolve a função que projeta um ponto na tela (para nomes e balões)
 lobby({lista,note,perto,cores,LW,LH,px,py,W,H}){
  tela.style.display='block';const dpr=Math.min(2,devicePixelRatio||1),agora=performance.now();
  if(tela.width!==Math.round(W*dpr)||tela.height!==Math.round(H*dpr)){tela.width=W*dpr;tela.height=H*dpr}
  gl.viewport(0,0,tela.width,tela.height);gl.clearColor(.027,.024,.1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  const M=matriz(px,py,W,H);gl.uniformMatrix4fv(U.m,false,M);gl.uniform2f(U.eu,px,py);gl.uniform1f(U.raio,9999);gl.uniform1f(U.alfa,1);
  const v=[],topo=200;
  for(let x=0;x<LW;x+=60)for(let z=topo;z<LH;z+=60)caixa(v,x+30,-4,z+Math.min(60,LH-z)/2,60,4,Math.min(60,LH-z),(x+z-topo)/60%2?'#3b4a63':'#44546f');
  caixa(v,LW/2,0,topo-6,LW,90,12,'#2c2652');caixa(v,LW/2,90,topo-6,LW,6,14,'#ffb454');
  caixa(v,LW/2,24,topo+1,520,52,2,'#07061a');for(let i=0;i<30;i++)caixa(v,200+(i*83+agora/90)%500,28+i*17%44,topo+3,3,3,1,'#ffffff');
  cilindro(v,590,0,topo-40,30,70,'#e8875a',18);
  for(const x of [3,LW-3])caixa(v,x,0,(topo+LH)/2,8,36,LH-topo,'#6d769c');
  for(const x of [45,855]){cilindro(v,x,0,232,16,26,'#c46a45',20);cilindro(v,x,26,232,26,30,'#4caf50',8)}
  caixa(v,note.x,26,note.y+8,90,6,40,'#6b4a8c');for(const d of [-38,38])caixa(v,note.x+d,0,note.y+8,8,26,8,'#6b4a8c');
  caixa(v,note.x,32,note.y+14,46,4,22,'#cfd6e6');caixa(v,note.x,36,note.y+2,46,30,4,'#232a45');caixa(v,note.x,40,note.y+5,38,22,1,perto?'#ffd84d':'#7ef0c8');
  for(const q of lista){const x=q.x*LW,z=q.y*LH,o=olhar['l'+q.nome]||(olhar['l'+q.nome]={g:0,x,z}),d=Math.hypot(x-o.x,z-o.z),anda=d>.15&&d<60;
   if(anda)o.g=Math.atan2(x-o.x,z-o.z);o.x=x;o.z=z;robo(v,x,z,cores[q.c],q.s,o.g,anda?Math.sin(agora/80)*5:0)}
  solto(v);
  return (x,y,z)=>{const w=M[3]*x+M[7]*y+M[11]*z+M[15];return w>0?[(M[0]*x+M[4]*y+M[8]*z+M[12])/w*W/2+W/2,H/2-(M[1]*x+M[5]*y+M[9]*z+M[13])/w*H/2]:null};
 },
 esconde(){tela.style.display='none'},
 desenha({G,eu,pos,vis,m,meuId,visao,andando,cores,cx,W,H}){
  tela.style.display='block';const dpr=Math.min(2,devicePixelRatio||1);
  if(tela.width!==Math.round(W*dpr)||tela.height!==Math.round(H*dpr)){tela.width=W*dpr;tela.height=H*dpr}
  gl.viewport(0,0,tela.width,tela.height);gl.clearColor(.027,.024,.1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  const M=matriz(pos.x,pos.y,W,H);gl.uniformMatrix4fv(U.m,false,M);gl.uniform2f(U.eu,pos.x,pos.y);gl.uniform1f(U.raio,eu.vivo?visao:9999);gl.uniform1f(U.alfa,1);
  const ce=cenario(m);desenhaBuffer(ce.b,ce.n);
  const v=[],fantasmas=[],rotulos=[],agora=performance.now();
  for(const [x,y,g] of m.dutos){cilindro(v,x,1,y,26,3,g?'#c77b3c':'#9aa4b5');cilindro(v,x,2,y,19,3,'#1b1d2a');for(const d of [-10,0,10])caixa(v,x,5,y+d,28,2,3,'#8a93b8')}
  m.tarefas.forEach(([x,y,tipo],i)=>{const minha=!eu.imp&&eu.tar.includes(i)&&!eu.feitas.includes(i),c=['#ff5d8f','#80ed99','#4cc9f0','#cfd6e6','#ff8c42','#4caf50','#b388ff','#ffd84d'][tipo];
   caixa(v,x,0,y,44,24,26,'#59627f');caixa(v,x,24,y-6,38,26,7,'#8a93b8');caixa(v,x,28,y-2,30,18,2,c);
   if(minha){const s=Math.sin(agora/250)*5;caixa(v,x,66+s,y,8,18,8,'#ffd84d');caixa(v,x,56+s,y,8,6,8,'#ffd84d')}});
  cilindro(v,m.botao[0],0,m.botao[1],36,20,'#cfd6e6');cilindro(v,m.botao[0],20,m.botao[1],15,10,'#e5484d');
  for(const [k,[x,y]] of Object.entries(m.paineis)){const alerta=G.sab?.tipo===k&&agora%600<300;caixa(v,x,0,y,36,40,18,alerta?'#ff5252':'#3a4060');caixa(v,x,18,y+10,22,14,2,k==='luz'?'#ffd84d':'#80ed99')}
  for(const [x,y] of m.tele){cilindro(v,x,1,y,30,3,'#b388ff');cilindro(v,x,2,y,20,3,'#2b1d4e');cilindro(v,x,4+(agora/25)%40,y,22,2,'#d9c2ff')}
  {const [x,y]=m.scan;cilindro(v,x,1,y,28,3,'#2a9d78');for(const d of [-24,24])caixa(v,x+d,0,y,6,52,6,'#7ef0c8');caixa(v,x,4+Math.abs(Math.sin(agora/500))*44,y,44,2,4,'#b8ffe6')}
  {const [x,y]=m.camera;caixa(v,x,0,y,8,34,8,'#59627f');caixa(v,x,34,y,28,18,20,'#2a2f45');caixa(v,x,38,y+12,9,9,5,'#7ef0c8')}
  for(const i in G.portas||{}){const q=m.salas[i];for(const c of m.cor){const x1=Math.max(q.x,c.x),x2=Math.min(q.x+q.w,c.x+c.w),y1=Math.max(q.y,c.y),y2=Math.min(q.y+q.h,c.y+c.h);if(x2<x1||y2<y1)continue;
    for(const x of [q.x,q.x+q.w])if(c.x<=x&&c.x+c.w>=x&&y2>y1)caixa(v,x,0,(y1+y2)/2,10,48,y2-y1,'#ff8c42');
    for(const y of [q.y,q.y+q.h])if(c.y<=y&&c.y+c.h>=y&&x2>x1)caixa(v,(x1+x2)/2,0,y,x2-x1,48,10,'#ff8c42')}}
  for(const c of G.corpos){robo(v,c.x,c.y,cores[c.c],0,1.2,0,true);rotulos.push([c.x,30,c.y,'✖ corpo','#ff6b6b'])}
  for(const p of G.P){
   if(p.vent>=0||(!p.vivo&&(eu.vivo||p.id!==meuId)))continue;
   const meu=p.id===meuId,a=vis[p.id]||(vis[p.id]={x:p.x,y:p.y}),tx=meu?pos.x:p.x,ty=meu?pos.y:p.y,dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy),anda=meu?andando:d>1;
   const o=olhar[p.id]||(olhar[p.id]={g:0});if(d>.8&&d<120)o.g=Math.atan2(dx,dy);
   if(meu||d>120){a.x=tx;a.y=ty}else{a.x+=dx*.3;a.y+=dy*.3}
   if(!meu&&eu.vivo&&Math.hypot(a.x-pos.x,a.y-pos.y)>visao)continue;
   // o próprio jogador não tem "destino" para virar: usa o movimento desde o último quadro
   if(meu){if(o.x!==undefined&&Math.hypot(tx-o.x,ty-o.y)>.5&&Math.hypot(tx-o.x,ty-o.y)<60)o.g=Math.atan2(tx-o.x,ty-o.y);o.x=tx;o.y=ty}
   const ap=p.disf&&G.P.find(q=>q.id===p.disf)||p;
   robo(p.vivo?v:fantasmas,a.x,a.y,cores[ap.c],ap.s,o.g,anda?Math.sin(agora/80)*5:0);
   if(p.esc>0&&!eu.vivo)cilindro(fantasmas,a.x,0,a.y,30,52,'#7ef0c8');
   rotulos.push([a.x,ap.s&15?78:56,a.y,ap.nome,eu.imp&&p.imp?'#ff6b6b':'#fff']);
  }
  solto(v);
  if(fantasmas.length){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(U.alfa,.4);solto(fantasmas);gl.disable(gl.BLEND)}
  const proj=(x,y,z)=>{const w=M[3]*x+M[7]*y+M[11]*z+M[15];return w>0?[(M[0]*x+M[4]*y+M[8]*z+M[12])/w*W/2+W/2,H/2-(M[1]*x+M[5]*y+M[9]*z+M[13])/w*H/2]:null};
  cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000a';
  const texto=(x,y,z,t,cor,f)=>{const q=proj(x,y,z);if(!q)return;cx.font=f;cx.strokeText(t,...q);cx.fillStyle=cor;cx.fillText(t,...q)};
  for(const s of m.salas)if(Math.hypot(s.x+s.w/2-pos.x,s.y+40-pos.y)<visao*1.3)texto(s.x+s.w/2,6,s.y+40,s.n,'#ffffffaa','bold 16px system-ui');
  for(const r of rotulos)texto(r[0],r[1],r[2],r[3],r[4],'bold 12px system-ui');
 }
};
})();
