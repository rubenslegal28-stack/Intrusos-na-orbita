'use strict';
const $=id=>document.getElementById(id);
const CORES=['#ff5d8f','#4cc9f0','#80ed99','#ffd166','#b388ff','#ff8c42','#f1f1f1','#8d6e63','#26c6a2','#c3f73a','#ffcf33','#8cff3a','#3b4cca'];
const NCOR=['Rosa','Ciano','Menta','Amarelo','Lilás','Laranja','Branco','Marrom','Jade','Limão','Dourado','Alienígena','Espacial'];
const SKINS=['Nenhum','Antena','Cartola','Coroa','Fones','Broto','Festa','Boné','Chef','Mago','Laço','Chifres','Óculos','Capacete'];
const ROUPAS=['Nenhuma','Gravata','Jaleco','Macacão','Capa','Cachecol','Super-herói','Pirata','Terno','Camiseta listrada'];
const visualAleatorio=()=>(Math.random()*SKINS.length|0)+16*(Math.random()*ROUPAS.length|0);
const BOTS=['Pixel','Faísca','Nimbo','Tuca','Bolha','Zinco','Lume','Quark','Mel','Cacto'];
const TAREFAS=['Religar cabos','Repetir sequência','Enviar dados','Ordenar números','Calibrar antena','Limpar filtro','Achar os pares','Conta rápida'];
const K=2,R=(n,x,y,w,h)=>({n,x:x*K,y:y*K,w:w*K,h:h*K});
// salas [nome,x,y,w,h]; corredores; dutos ligados por grupo; tarefas [x,y,tipo]
const MAPAS=[
{nome:'Estufa Orbital',piso:'#35524a',w:1600,h:1100,
 salas:[R('Praça',600,400,400,300),R('Viveiro',100,100,350,250),R('Laboratório',1150,100,350,250),R('Motores',100,750,350,250),R('Depósito',1150,750,350,250),R('Comando',650,80,300,200),R('Dormitório',650,830,300,200)],
 cor:[R('',450,180,200,90),R('',950,180,200,90),R('',750,280,90,120),R('',750,700,90,130),R('',220,350,90,400),R('',1290,350,90,400),R('',310,500,290,90),R('',1000,500,290,90),R('',450,880,200,90),R('',950,880,200,90)]},
{nome:'Base Abissal',piso:'#2b4466',w:1700,h:1000,
 salas:[R('Ponte',80,380,300,260),R('Aquário',450,80,360,260),R('Cantina',450,650,360,270),R('Reator',900,360,300,300),R('Sonar',1280,80,340,260),R('Carga',1280,660,340,260)],
 cor:[R('',380,460,520,90),R('',580,340,90,310),R('',810,160,470,90),R('',810,750,470,90),R('',1000,250,90,110),R('',1000,660,90,90),R('',1400,340,90,320),R('',200,160,250,90),R('',200,160,90,220),R('',200,760,250,90),R('',200,640,90,210)]},
{nome:'Observatório Gelado',piso:'#56607a',w:1400,h:1400,
 salas:[R('Cúpula',500,500,400,350),R('Telescópio',550,80,300,240),R('Caldeira',80,550,260,300),R('Biblioteca',1060,550,260,300),R('Garagem',180,1060,340,260),R('Enfermaria',880,1060,340,260)],
 cor:[R('',655,320,90,180),R('',340,640,160,90),R('',900,640,160,90),R('',180,180,370,90),R('',180,180,90,370),R('',850,180,370,90),R('',1130,180,90,370),R('',180,850,90,210),R('',1130,850,90,210),R('',520,1150,360,90),R('',655,850,90,300)]},
{nome:'Jardim de Cristal',piso:'#4a3566',w:1500,h:1100,
 salas:[R('Átrio',600,450,300,250),R('Cristais',80,80,300,220),R('Mirante',600,80,300,220),R('Antenas',1120,80,300,220),R('Oficina',80,450,300,220),R('Arquivo',1120,450,300,220),R('Hortas',80,820,300,220),R('Cápsulas',1120,820,300,220)],
 cor:[R('',380,150,220,90),R('',900,150,220,90),R('',180,300,90,150),R('',180,670,90,150),R('',1220,300,90,150),R('',1220,670,90,150),R('',380,520,220,90),R('',900,520,220,90),R('',705,300,90,150),R('',380,890,740,90),R('',705,700,90,190)]}];
MAPAS.forEach(m=>{
 m.w*=K;m.h*=K;
 m.areas=m.salas.concat(m.cor);
 m.centro=m.salas.reduce((a,s)=>Math.hypot(s.x+s.w/2-m.w/2,s.y+s.h/2-m.h/2)<Math.hypot(a.x+a.w/2-m.w/2,a.y+a.h/2-m.h/2)?s:a);
 m.botao=[m.centro.x+m.centro.w/2,m.centro.y+m.centro.h/2];
 const fora=m.salas.filter(s=>s!==m.centro);
 m.tarefas=fora.map((s,i)=>[s.x+50,s.y+45,i%8]).concat(fora.slice(0,3).map((s,i)=>[s.x+s.w-50,s.y+45,(i+5)%8]));
 m.paineis={luz:[fora[1].x+50,fora[1].y+fora[1].h-45],reator:[fora[0].x+50,fora[0].y+fora[0].h-45]};
 m.paineis.o2=[fora[3].x+50,fora[3].y+fora[3].h-45];m.paineis.com=[fora[4].x+50,fora[4].y+fora[4].h-45];
 m.tele=[fora[0],fora[fora.length-1]].map(s=>[s.x+s.w/2,s.y+s.h-40]);m.scan=[m.centro.x+60,m.centro.y+m.centro.h-45];
 m.camera=[fora[2].x+50,fora[2].y+fora[2].h-45];
 m.dutos=fora.map((s,i)=>[s.x+s.w-55,s.y+s.h-50,i%2]);
});
const RAIO=14,CEL=20,VEL=250;
const dentro=(m,x,y)=>m.areas.some(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h);
const livre=(m,x,y)=>dentro(m,x-RAIO,y)&&dentro(m,x+RAIO,y)&&dentro(m,x,y-RAIO)&&dentro(m,x,y+RAIO);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const sorte=a=>a[Math.random()*a.length|0];
const embaralha=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const naSala=(q,o)=>o.x>=q.x&&o.x<=q.x+q.w&&o.y>=q.y&&o.y<=q.y+q.h;
const trancado=(G,a,b)=>Object.keys(G.portas||{}).some(i=>{const q=MAPAS[G.mapa].salas[i];return naSala(q,a)!==naSala(q,b)});
function caminho(m,a,b){ // busca em largura numa grade
 const W=Math.ceil(m.w/CEL),k=(x,y)=>y*W+x,ini=[a.x/CEL|0,a.y/CEL|0],fim=[b.x/CEL|0,b.y/CEL|0];
 const veio=new Map([[k(...ini),null]]),fila=[ini];
 for(let i=0;i<fila.length;i++){
  const [x,y]=fila[i];
  if(x===fim[0]&&y===fim[1]){const p=[];let c=k(x,y);while(c!==null){p.unshift({x:(c%W)*CEL+CEL/2,y:(c/W|0)*CEL+CEL/2});c=veio.get(c)}p.shift();p.push({x:b.x,y:b.y});return p}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,ny=y+dy,c=k(nx,ny);
   if(nx<0||ny<0||nx>=W||veio.has(c)||!livre(m,nx*CEL+CEL/2,ny*CEL+CEL/2))continue;
   veio.set(c,k(x,y));fila.push([nx,ny]);
  }
 }
 return [];
}

/* ===== Simulação (roda no anfitrião) ===== */
const PADRAO={vel:1,vt:1,vi:1,cd:18,dk:80,nt:4,tv:75,bt:1,conf:1};
function novoJogo(humanos,cfg){
 const rg={...PADRAO,...cfg.r};
 const m=MAPAS[cfg.mapa],total=Math.max(cfg.total,humanos.length,4);
 const usadas=new Set(),vistosN=new Set();
 const P=humanos.map((h,i)=>{let c=h.c;if(usadas.has(c))c=CORES.findIndex((_,j)=>!usadas.has(j));usadas.add(c);let nome=h.nome;if(vistosN.has(nome))nome=nome.slice(0,8)+' '+(i+1);vistosN.add(nome);return {...h,c,nome,bot:false}});
 const nomes=embaralha(BOTS.slice());
 for(let i=0;P.length<total;i++){let c=CORES.findIndex((_,j)=>j<10&&!usadas.has(j));if(c<0)c=i%10;usadas.add(c);P.push({id:'b'+i,nome:nomes[i],c,s:visualAleatorio(),bot:true})}
 const nimp=Math.min(cfg.nimp,Math.floor((P.length-1)/3)||1);
 const imps=new Set(embaralha(P.map(p=>p.id)).slice(0,nimp));
 const vez=embaralha(P.filter(p=>!p.bot))[0];
 if(vez&&!P.some(p=>!p.bot&&imps.has(p.id))&&Math.random()<[.35,.6,1][Math.min(cfg.seca||0,2)]){imps.delete([...imps][0]);imps.add(vez.id)}
 P.forEach(p=>{
  p.imp=imps.has(p.id);p.vivo=true;p.vent=-1;p.cd=rg.cd;p.botao=rg.bt;p.susp={};p.cam=[];p.faz=0;p.alvo=null;
  p.viu={};p.tar=embaralha(m.tarefas.map((_,i)=>i)).slice(0,rg.nt);p.feitas=[];
 });
 P.forEach(p=>{p.func=''});
 if(cfg.funcoes){const c=embaralha(P.filter(p=>!p.imp));['medico','detetive','engenheiro'].forEach((f,i)=>{if(c[i])c[i].func=f});const i=embaralha(P.filter(p=>p.imp))[0];if(i)i.func='metamorfo'}
 const G={r:rg,mapa:cfg.mapa,P,corpos:[],fase:'revela',tv:4,t:0,votos:{},chat:[],venc:'',titulo:'',ep:0,fila:[]};
 reposiciona(G);return G;
}
function reposiciona(G){
 const m=MAPAS[G.mapa];G.ep++;
 G.P.forEach((p,i)=>{const a=i/G.P.length*6.283;p.x=m.botao[0]+Math.cos(a)*80;p.y=m.botao[1]+Math.sin(a)*80;p.vent=-1;p.cam=[];p.alvo=null;p.faz=0;p.urg=false});
}
const acha=(G,id)=>G.P.find(p=>p.id===id);
function flagra(G,quem,oque){
 const m=MAPAS[G.mapa],visto=visual(G,quem);
 for(const o of G.P)if(o.bot&&o.vivo&&!o.imp&&o!==quem&&dist(o,quem)<230){if(o===visto)continue;o.susp[visto.id]=10;o.viu=o.viu||{};o.viu[visto.id]=oque;o.urg=true;o.faz=0;o.alvo=null;o.cam=caminho(m,o,{x:m.botao[0],y:m.botao[1]})}
}
const FUNCOES={medico:'Médico',detetive:'Detetive',engenheiro:'Engenheiro',metamorfo:'Metamorfo'};
const visual=(G,p)=>p.disf&&acha(G,p.disf)||p;
const recado=(p,txt)=>{p.rec=[(p.rec?.[0]||0)+1,txt]};
function acao(G,id,tipo,arg){
 const p=acha(G,id);if(!p)return;const m=MAPAS[G.mapa];
 if(G.fase==='reuniao'){
  if(tipo==='voto'&&p.vivo&&!(id in G.votos)&&(arg==='pular'||acha(G,arg)?.vivo))G.votos[id]=arg;
  if(tipo==='fala'&&p.vivo&&typeof arg==='string'){const t=arg.trim().slice(0,80);if(t){fala(G,p,t);reage(G,p,t)}}
  return;
 }
 if(G.fase!=='jogo')return;
 if(tipo==='porta'){if(p.imp&&m.salas[arg]&&m.salas[arg]!==m.centro&&!(G.portacd>0)){G.portas={[arg]:6};G.portacd=20}return}
 if(tipo==='teleporte'){const i=m.tele.findIndex(q=>Math.hypot(p.x-q[0],p.y-q[1])<80);if(p.vivo&&i>=0&&!(p.tp>0)){[p.x,p.y]=m.tele[1-i];p.tp=15;p.cam=[];G.ep++}return}
 if(tipo==='scan'){if(!p.vivo||p.scan||Math.hypot(p.x-m.scan[0],p.y-m.scan[1])>90)return;const o=G.P.filter(q=>q!==p&&q.vivo&&q.vent<0&&dist(q,p)<200).sort((a,b)=>dist(a,p)-dist(b,p))[0];
  if(!o){recado(p,'Scanner: chegue perto de alguém.');return}p.scan=1;recado(p,'Scanner: '+visual(G,o).nome+(G.t-(o.matou??-99)<40?' tem sinais de luta recente!':' não mostra sinais de luta.'));return}
 if(tipo==='proteger'){if(p.vivo&&p.func==='medico'&&!p.usou){const o=G.P.filter(q=>q.vivo&&q!==p&&dist(q,p)<130).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(o){o.esc=20;p.usou=1;recado(p,'Você protegeu '+visual(G,o).nome+' por 20s.')}}return}
 if(tipo==='copiar'){if(p.vivo&&p.func==='metamorfo'&&!(p.mcd>0)){const o=sorte(G.P.filter(q=>q.vivo&&!q.imp));if(o){p.disf=o.id;p.dt=15;p.mcd=40}}return}
 if(tipo==='sabotar'){if(p.imp&&!G.sab&&!(G.sabcd>0)&&m.paineis[arg]){G.sab={tipo:arg,t:arg==='reator'?45:arg==='o2'?50:0};
   for(const o of G.P)if(o.bot&&o.vivo&&!o.imp){o.cam=[];o.alvo=null;o.faz=0}}return}
 if(tipo==='consertar'){const q=G.sab&&m.paineis[G.sab.tipo];if(q&&p.vivo&&!p.imp&&Math.hypot(p.x-q[0],p.y-q[1])<(p.func==='engenheiro'?170:110)){G.sab=null;G.sabcd=30}return}
 if(tipo==='tarefa'){ // fantasmas também terminam tarefas
  const t=m.tarefas[arg];if(!p.imp&&t&&p.tar.includes(arg)&&!p.feitas.includes(arg)&&Math.hypot(p.x-t[0],p.y-t[1])<110)p.feitas.push(arg);
  return;
 }
 if(tipo==='escudo'){const v=acha(G,arg);if(!p.vivo&&!p.imp&&!(p.gcd>0)&&v&&v.vivo){v.esc=8;p.gcd=30}return}
 if(!p.vivo)return;
 if(tipo==='matar'){
  const prot=acha(G,arg);if(p.imp&&p.cd<=0&&prot?.esc>0&&dist(p,prot)<G.r.dk){prot.esc=0;p.cd=10;return}
  const v=acha(G,arg);
  if(p.imp&&p.cd<=0&&p.vent<0&&v&&v.vivo&&!v.imp&&v.vent<0&&dist(p,v)<G.r.dk){
   v.vivo=false;p.matou=G.t;flagra(G,p,'eliminando '+v.nome);G.corpos.push({k:p.id,id:v.id,c:v.c,x:v.x,y:v.y});p.x=v.x;p.y=v.y;p.cd=G.r.cd;p.cam=[];G.ep++;
  }
 }else if(tipo==='reportar'){
  const c=G.corpos.find(c=>dist(p,c)<120);if(c&&p.vent<0)reuniao(G,p.nome+' achou o corpo de '+acha(G,c.id).nome,c);
 }else if(tipo==='botao'){
  if(p.botao>0&&G.t>15&&Math.hypot(p.x-m.botao[0],p.y-m.botao[1])<90){p.botao--;reuniao(G,p.nome+' convocou reunião')}
 }else if(tipo==='duto'&&p.imp){
  if(p.vent<0){const i=m.dutos.findIndex(d=>Math.hypot(p.x-d[0],p.y-d[1])<70);if(i>=0){flagra(G,p,'entrando na tubulação');
    p.vent=i;p.x=m.dutos[i][0];p.y=m.dutos[i][1];p.cam=[];G.ep++}}
  else{p.vent=-1;G.ep++;flagra(G,p,'saindo da tubulação')}
 }else if(tipo==='mover'&&p.imp&&p.vent>=0){
  const g=m.dutos[p.vent][2];let i=p.vent;do{i=(i+1)%m.dutos.length}while(m.dutos[i][2]!==g);
  p.vent=i;p.x=m.dutos[i][0];p.y=m.dutos[i][1];G.ep++;
 }
}
function fala(G,p,txt){G.chat.push([p.id,txt]);while(G.chat.length>14||new TextEncoder().encode(JSON.stringify(G.chat)).length>1800)G.chat.shift()}
const limpo=t=>' '+t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' ';
/* entende a intenção da mensagem e responde com o que cada bot realmente viu */
const APELIDOS={rosa:['vermelho','vermelha','pink'],ciano:['azul'],menta:['verde'],lilas:['roxo','roxa'],amarelo:['amarela'],branco:['branca'],jade:['turquesa'],marrom:['cafe']};
function quaseIgual(a,b){ // tolera um erro de digitação
 if(a===b)return true;if(a.length<4||Math.abs(a.length-b.length)>1)return false;
 let i=0;while(a[i]===b[i])i++;
 return a.slice(i+1)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||a.slice(i)===b.slice(i+1);
}
function citadosEm(G,autor,t){
 const palavras=t.trim().split(' '),achados=[];
 for(const p of G.P){if(p===autor)continue;
  const nome=limpo(p.nome).trim(),cor=limpo(NCOR[p.c]).trim();
  const nomes=[cor,...(APELIDOS[cor]||[])];if(p.nome!=='Você')nomes.push(nome);
  const i=palavras.findIndex(w=>nomes.some(n=>quaseIgual(w,n)));
  if(i>=0||(nome.includes(' ')&&t.includes(' '+nome+' ')))achados.push({p,i:i<0?0:i});
 }
 return achados.sort((a,b)=>a.i-b.i).map(a=>a.p);
}
function reage(G,autor,texto){
 const t=limpo(texto),tem=re=>re.test(t),pergunta=texto.includes('?');
 const bots=embaralha(G.P.filter(b=>b.bot&&b.vivo&&b!==autor));if(!bots.length)return;
 const salas=MAPAS[G.mapa].salas,sala=salas.find(s=>t.includes(limpo(s.n)));
 const citados=citadosEm(G,autor,t),alvo=citados[0],nome=id=>acha(G,id).nome;
 let n=0;const diz=(b,txt)=>G.fila.push({t:1+n++*1.5+Math.random()*.6,id:b.id,txt});
 const flagrou=b=>b.imp?null:Object.keys(b.viu||{}).find(i=>acha(G,i)?.vivo);
 const suspeitoDe=b=>Object.keys(b.susp).filter(i=>b.susp[i]>0&&acha(G,i)?.vivo&&i!==b.id).sort((x,y)=>b.susp[y]-b.susp[x])[0];
 const viuOnde=(b,q)=>b.visto?.[q.id];
 const relato=b=>{const f=flagrou(b);if(f)return 'Eu vi '+nome(f)+' '+b.viu[f]+'!';
  const v=Object.keys(b.visto||{}).filter(i=>acha(G,i)?.vivo&&i!==autor.id).sort((x,y)=>b.visto[y].t-b.visto[x].t)[0];
  return 'Eu estava em '+b.onde+(v?' e vi '+nome(v)+' em '+b.visto[v].sala:' e não vi ninguém')+'.'};
 const opiniao=b=>{const f=flagrou(b)||suspeitoDe(b);if(f&&!b.imp){b.voto=f;return b.susp[f]>=10?'Vou em '+nome(f)+', eu vi!':'Desconfio de '+nome(f)+'.'}
  const v=acha(G,b.voto);return v?.vivo&&v!==b?'Estou pensando em votar em '+v.nome+'.':'Ainda não tenho suspeito. Acho melhor pular.'};
 // o acusado se defende e os outros julgam com o que sabem
 const acusar=(q,viu)=>{
  if(!q.vivo){diz(bots[0],q.nome+' já está fora.');return}
  if(q.bot){diz(q,q.imp&&viu?sorte(['Mentira! Você está inventando!','Eu? Quero provas.']):'Não fui eu! Eu estava em '+q.onde+'.');q.voto=autor.id}
  bots.filter(b=>b!==q).forEach((b,i)=>{
   const f=flagrou(b);let fala;
   if(b.imp&&q.imp){b.voto='pular';fala='Sem prova, melhor pular.'}
   else if(f&&f!==q.id){b.voto=f;fala='Não, eu vi foi '+nome(f)+' '+b.viu[f]+'!'}
   else if(f===q.id){b.voto=q.id;fala='É verdade! Eu também vi '+q.nome+' '+b.viu[f]+'!'}
   else if(sala&&viuOnde(b,q)&&viuOnde(b,q).sala!==sala.n&&!viu){fala='Estranho, eu vi '+q.nome+' em '+viuOnde(b,q).sala+', não em '+sala.n+'.'}
   else if(autor.bot?Math.random()<.5:Math.random()<.85){b.voto=q.id;fala=viuOnde(b,q)?'Vi '+q.nome+' em '+viuOnde(b,q).sala+'. Voto junto com você.':'Acredito em você. Vou de '+q.nome+'.'}
   else fala='Tem certeza, '+autor.nome+'?';
   if(i<2)diz(b,fala);
  });
 };
 const inocentar=q=>{
  for(const b of bots){if(b.susp[q.id]>=10)continue;b.susp[q.id]=0;if(b.voto===q.id)b.voto='pular'}
  if(q.bot&&q.vivo)diz(q,'Obrigado, '+autor.nome+'!');
  const c=bots.find(b=>b!==q&&b.susp[q.id]>=10);const o=c||bots.find(b=>b!==q);
  if(o)diz(o,c?'Inocente nada, eu vi '+q.nome+' '+c.viu[q.id]+'!':'Ok, tiro '+q.nome+' da lista.');
 };
 const inocente=tem(/ (nao (foi|e|eh)|inocente|limpo|limpa|confio|confirmo|(esta|estava|tava|ta) comigo) /);
 const viuAlgo=tem(/ (vi|matou|matando|mata|duto\w*|tubo\w*|tubulacao|vent\w*|ventou) /);
 const acusacao=viuAlgo||tem(/ (foi|e|eh|sus|suspeit\w*|impostor\w*|culpad\w*|vota\w*|vote|expuls\w*|mentindo|mentiu|mente|estranh\w*|tira\w*) /);
 const perguntaOnde=tem(/ (onde|cade|aonde) /);
 const perguntaViu=pergunta&&tem(/ (viu|viram|sabe|sabem) /);
 if(alvo&&inocente)inocentar(alvo);
 else if(alvo&&(perguntaOnde||perguntaViu)){ // pergunta dirigida a alguém
  if(alvo.bot&&alvo.vivo){const sobre=citados[1];
   diz(alvo,sobre?(viuOnde(alvo,sobre)?'Vi '+sobre.nome+' em '+viuOnde(alvo,sobre).sala+'.':'Não vi '+sobre.nome+'.'):relato(alvo))}
  else{const b=bots.find(b=>viuOnde(b,alvo));diz(b||bots[0],b?'A última vez que vi '+alvo.nome+' foi em '+viuOnde(b,alvo).sala+'.':'Não vi '+alvo.nome+'.')}
 }else if(alvo&&pergunta&&!viuAlgo){
  bots.filter(b=>b!==alvo).slice(0,2).forEach(b=>diz(b,b.susp[alvo.id]>=10?'Sim! Eu vi '+alvo.nome+' '+b.viu[alvo.id]+'!':b.susp[alvo.id]>0?'Pode ser, estava perto do corpo.':viuOnde(b,alvo)?'Só vi '+alvo.nome+' em '+viuOnde(b,alvo).sala+', nada demais.':'Não tenho nada contra '+alvo.nome+'.'));
 }else if(alvo&&tem(/ eu (nao )?(estava|tava) /)&&!viuAlgo)diz(bots[0],'Ok, você e '+alvo.nome+'. Alguém confirma?');
 else if(alvo&&acusacao)acusar(alvo,viuAlgo);
 else if(alvo){if(alvo.bot&&alvo.vivo)diz(alvo,'Fala, '+autor.nome+'. '+relato(alvo));else diz(bots[0],'O que tem '+alvo.nome+'?')}
 else if(tem(/ (corpo|morreu|morto|reportou) /)&&(perguntaOnde||pergunta))diz(bots[0],G.local?'O corpo estava em '+G.local+'.':'Ninguém achou corpo, foi reunião de emergência.');
 else if(tem(/ (em quem|quem (voce|vc|voces|vcs) (vai|vao)|vao votar|vai votar) /))bots.slice(0,3).forEach(b=>diz(b,opiniao(b)));
 else if(tem(/ (pula|pular|pulem|skip|ninguem vota) /)){
  bots.forEach((b,i)=>{const viu=flagrou(b);if(!viu)b.voto='pular';if(i<2||viu)diz(b,viu?'Pular nada! Eu vi '+nome(viu)+' '+b.viu[viu]+'!':sorte(['Fechado, vou pular.','Sem prova, eu pulo.']))})}
 else if(perguntaOnde||perguntaViu)bots.slice(0,3).forEach(b=>diz(b,relato(b)));
 else if(tem(/ (quem|suspeit\w*|alguem|o que (acham|aconteceu)) /))bots.slice(0,3).forEach(b=>diz(b,opiniao(b)));
 else if(sala&&tem(/ (estava|tava|fui|fiquei|passei) /)){
  const viu=bots.find(b=>viuOnde(b,autor));
  diz(viu||bots[0],viu?(viuOnde(viu,autor).sala===sala.n?'Confirmo, vi você em '+sala.n+'.':'Ué, eu te vi em '+viuOnde(viu,autor).sala+'...'):'Não te vi lá, mas ok.');
 }else if(tem(/ (eu nao|nao fui|nao sou|sou inocente|juro|acredit\w*|confia\w*) /)){
  const c=bots.find(b=>b.susp[autor.id]>=10);
  bots.forEach(b=>{if(b!==c){b.susp[autor.id]=0;if(b.voto===autor.id)b.voto='pular'}});
  diz(c||bots[0],c?'Não acredito, eu vi você '+c.viu[autor.id]+'!':'Beleza, acredito em você. Então quem foi?');
 }else if(tem(/ (tarefa\w*|task\w*) /))bots.slice(0,2).forEach(b=>diz(b,'Eu estava em '+b.onde+' cuidando das tarefas.'));
 else if(tem(/ (sim|concordo|isso|verdade|tambem acho) /))diz(bots[0],opiniao(bots[0]));
 else if(tem(/ (o+i+|ola+|opa+|eai|eae|salve|fala|bom dia|boa noite) /))bots.slice(0,2).forEach(b=>diz(b,'Oi, '+autor.nome+'! '+relato(b)));
 else if(tem(/ (burro\w*|idiota\w*|lixo|noob) /))diz(bots[0],'Calma, vamos focar no intruso.');
 else diz(bots[0],'Não entendi. Pode perguntar "onde vocês estavam?" ou dizer quem você suspeita.');
}

function reuniao(G,titulo,corpo){
 G.P.forEach(p=>{p.disf=null;p.dt=0});
 const det=G.P.find(p=>p.func==='detetive'&&p.vivo);
 if(det&&corpo?.k){const outro=sorte(G.P.filter(q=>q.vivo&&q!==det&&q.id!==corpo.k));const par=embaralha([acha(G,corpo.k),outro].filter(Boolean)).map(q=>q.nome).join(' ou ');recado(det,'Pista: quem eliminou foi '+par+'.');if(det.bot)det.susp[corpo.k]=(det.susp[corpo.k]||0)+2}
 G.sab=null;G.sabcd=30;G.portas={};G.portacd=15;
 G.fase='reuniao';G.titulo=titulo;G.tv=G.r.tv;G.rodada=0;
 const salaDe=o=>MAPAS[G.mapa].salas.find(s=>o.x>=s.x&&o.x<=s.x+s.w&&o.y>=s.y&&o.y<=s.y+s.h)?.n||'um corredor';
 G.P.forEach(p=>p.onde=salaDe(p));G.local=corpo?salaDe(corpo):'';G.votos={};G.chat=[];G.fila=[];
 if(corpo)for(const o of G.P)if(o.bot&&o.vivo&&!o.imp)for(const q of G.P)if(q!==o&&q.vivo&&dist(q,corpo)<220)o.susp[q.id]=(o.susp[q.id]||0)+1;
 G.pistas={};
 if(corpo)for(const b of G.P)if(b.bot&&b.vivo&&!b.imp){const j=b.junto?.[corpo.id];
  if(j&&G.t-j.t<20&&j.id!==b.id&&acha(G,j.id)?.vivo){b.susp[j.id]=(b.susp[j.id]||0)+3;G.pistas[b.id]={id:j.id,txt:'Vi '+acha(G,j.id).nome+' junto com '+acha(G,corpo.id).nome+' em '+j.sala+'.'}}}
 G.corpos=[];reposiciona(G);conversa(G);G.P.forEach(p=>{p.junto={};p.comp={}});
}
function conversa(G){
 const bots=embaralha(G.P.filter(b=>b.bot&&b.vivo));let t=1.5;
 const diz=(b,txt)=>{G.fila.push({t,id:b.id,txt});t+=1.3+Math.random()};
 const outros=(...x)=>embaralha(bots.filter(b=>!x.includes(b)));
 for(const b of bots){
  const op=G.P.filter(q=>q.vivo&&q!==b&&!(b.imp&&q.imp));
  const top=op.slice().sort((x,y)=>(b.susp[y.id]||0)-(b.susp[x.id]||0))[0];
  if(!b.imp)for(const id in b.comp||{})if(b.comp[id]>=12&&b.susp[id]<10)b.susp[id]=0;
  const top2=op.slice().sort((x,y)=>(b.susp[y.id]||0)-(b.susp[x.id]||0))[0];
  b.voto=!b.imp&&b.susp[top2?.id]>0?top2.id:'pular';
  G.fila.push({t:22+Math.random()*16,id:b.id,vota:1});
 }
 const acusados=new Set();
 function debate(autor,alvo,frase){
  if(acusados.has(alvo.id))return;acusados.add(alvo.id);
  diz(autor,frase);
  if(alvo.bot){diz(alvo,sorte(['Mentira! Eu estava em '+alvo.onde+'.','Não fui eu, '+autor.nome+'!','Você está se confundindo. Eu estava em '+alvo.onde+'.']));if(alvo.imp)alvo.voto=autor.id}
  outros(autor,alvo).slice(0,2).forEach((c,i)=>{
   if(c.imp&&alvo.imp)diz(c,'Sem prova. Eu não voto nisso.');
   else if(c.imp||Math.random()<.75){if(!(c.susp[c.voto]>=10))c.voto=alvo.id;diz(c,i?'Também acho. Voto em '+alvo.nome+'.':'Explica isso, '+alvo.nome+'!')}
   else diz(c,autor.nome+', você tem certeza?');
  });
  if(alvo.bot)diz(autor,'Eu sei o que vi. É '+alvo.nome+'!');
 }
 for(const b of bots){ // quem viu algo acusa primeiro
  const id=Object.keys(b.viu||{}).find(i=>acha(G,i)?.vivo);
  if(!b.imp&&id){const al=acha(G,id);debate(b,al,'Eu vi '+al.nome+' '+b.viu[id]+'!')}
 }
 if(!acusados.size){
  const b=bots.find(b=>!b.imp&&acha(G,b.voto));
  if(b){const al=acha(G,b.voto);debate(b,al,G.pistas[b.id]?.id===al.id?G.pistas[b.id].txt:al.nome+' estava perto do corpo. Suspeito!')}
  const imp=bots.find(b=>b.imp);
  if(imp&&Math.random()<.6){const al=sorte(G.P.filter(q=>q.vivo&&q!==imp&&!q.imp));if(al){imp.voto=al.id;debate(imp,al,'Vi '+al.nome+' agindo estranho.')}}
 }
 // o restante pergunta e responde entre si
 const resto=outros();
 for(let i=0;i+1<resto.length&&i<6;i+=2){const [x,y]=[resto[i],resto[i+1]];
  diz(x,sorte([y.nome+', onde você estava?',y.nome+', viu alguma coisa?']));
  const v=Object.keys(y.visto||{}).find(i=>i!==x.id&&acha(G,i)?.vivo);
  diz(y,sorte([v?'Eu estava em '+y.onde+' e vi '+acha(G,v).nome+' em '+y.visto[v].sala+'.':'Eu estava em '+y.onde+'.','Passei por '+y.onde+', nada estranho.']));
  if(Math.random()<.5)diz(x,sorte(['Ok, acredito.','Hmm, vou ficar de olho.','Certo, eu estava em '+x.onde+'.']));
 }
}
function apura(G){
 const n={};Object.values(G.votos).forEach(v=>n[v]=(n[v]||0)+1);
 const o=Object.entries(n).sort((a,b)=>b[1]-a[1]);
 let txt='Ninguém foi expulso.';G.expulso=null;
 if(o[0]&&o[0][0]!=='pular'&&!(o[1]&&o[1][1]===o[0][1])){const p=acha(G,o[0][0]);p.vivo=false;G.expulso=p.id;txt=p.nome+' foi expulso. '+(G.r.conf?(p.imp?'Era impostor!':'Não era impostor.'):'')}
 const ex=G.expulso&&acha(G,G.expulso);
 if(ex&&G.r.conf)for(const [quem,v] of Object.entries(G.votos))if(v===ex.id)for(const b of G.P)if(b.bot&&!b.imp&&b.id!==quem){if(!ex.imp)b.susp[quem]=(b.susp[quem]||0)+1;else if(b.susp[quem]<10)b.susp[quem]=0}
 G.fase='resultado';G.titulo=txt;G.tv=G.expulso?6:4;
}
function confere(G){
 const vi=G.P.filter(p=>p.vivo&&p.imp).length,vt=G.P.filter(p=>p.vivo&&!p.imp).length;
 const t=G.P.filter(p=>!p.imp),pend=t.some(p=>p.feitas.length<p.tar.length);
 if(!vi)G.venc='Tripulantes';else if(vi>=vt)G.venc='Impostores';else if(t.length&&!pend)G.venc='Tripulantes';
 if(G.venc)G.fase='fim';
}
function passo(G,dt){
 if(G.fase==='revela'){if((G.tv-=dt)<=0)G.fase='jogo';return}
 if(G.fase==='reuniao'){
  G.tv-=dt;
  for(const f of G.fila.slice())if((f.t-=dt)<=0){G.fila.splice(G.fila.indexOf(f),1);const b=acha(G,f.id);if(!b.vivo)continue;if(f.txt)fala(G,b,f.txt);if(f.vota&&!(b.id in G.votos))G.votos[b.id]=acha(G,b.voto)?.vivo?b.voto:'pular'}
  if(G.tv<=0||G.P.every(p=>!p.vivo||p.id in G.votos))apura(G);
  return;
 }
 if(G.fase==='resultado'){if((G.tv-=dt)<=0){G.fase='jogo';G.P.forEach(p=>{p.cd=G.r.cd});confere(G)}return}
 if(G.fase!=='jogo')return;
 G.t+=dt;G.portacd=Math.max(0,(G.portacd??10)-dt);for(const i in G.portas||{})if((G.portas[i]-=dt)<=0)delete G.portas[i];
 G.sabcd=Math.max(0,(G.sabcd??20)-dt);
 if((G.sab?.tipo==='reator'||G.sab?.tipo==='o2')&&(G.sab.t-=dt)<=0){G.venc='Impostores';G.fase='fim';return}
 if((G.obs=(G.obs||0)-dt)<=0){G.obs=.5;observa(G)}
 for(const p of G.P){p.cd=Math.max(0,p.cd-dt);p.tp=Math.max(0,(p.tp||0)-dt);p.mcd=Math.max(0,(p.mcd||0)-dt);if(p.dt>0&&(p.dt-=dt)<=0)p.disf=null;
  if(p.bot&&p.vivo&&p.func==='metamorfo'&&!(p.mcd>0)&&Math.random()<dt/20)acao(G,p.id,'copiar');
  if(p.bot&&p.vivo&&p.func==='medico'&&!p.usou&&Math.random()<dt/30)acao(G,p.id,'proteger');p.esc=Math.max(0,(p.esc||0)-dt);p.gcd=Math.max(0,(p.gcd||0)-dt);
  if(p.bot&&!p.vivo&&!p.imp&&!(p.gcd>0)&&Math.random()<dt/10){const v=sorte(G.P.filter(q=>q.vivo&&!q.imp));if(v)acao(G,p.id,'escudo',v.id)}if(p.bot)bot(G,p,dt);if(G.fase!=='jogo')return}
 separa(G,dt);
 confere(G);
}
function separa(G,dt){
 const m=MAPAS[G.mapa],v=G.P.filter(p=>p.vivo&&p.vent<0);
 for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){const a=v[i],b=v[j];let d=dist(a,b);if(d>=48||(!a.bot&&!b.bot))continue;
  const ang=d>1?Math.atan2(b.y-a.y,b.x-a.x):(i*2.4+j),f=Math.min(48-d,160*dt);
  for(const [p,sinal] of [[a,-1],[b,1]]){if(!p.bot)continue;const n={x:p.x+Math.cos(ang)*f*sinal,y:p.y+Math.sin(ang)*f*sinal};if(livre(m,n.x,n.y)&&!trancado(G,p,n)){p.x=n.x;p.y=n.y}}
 }
}
const nomeSalaDe=(G,o)=>MAPAS[G.mapa].salas.find(s=>o.x>=s.x&&o.x<=s.x+s.w&&o.y>=s.y&&o.y<=s.y+s.h)?.n||'um corredor';
function observa(G){
 for(const b of G.P)if(b.bot&&b.vivo){
  const ve=G.P.filter(q=>q!==b&&q.vivo&&q.vent<0&&dist(b,q)<250);
  for(const q of ve){(b.visto=b.visto||{})[q.id]={t:G.t,sala:nomeSalaDe(G,q)};if(dist(b,q)<130)(b.comp=b.comp||{})[q.id]=(b.comp[q.id]||0)+.5;
   const par=ve.find(o=>o!==q&&dist(o,q)<170);if(par)(b.junto=b.junto||{})[q.id]={id:par.id,t:G.t,sala:nomeSalaDe(G,q)}}
 }
}
function bot(G,b,dt){
 const m=MAPAS[G.mapa];
 if(b.vent>=0){if((b.faz-=dt)<=0){if(Math.random()<.7)acao(G,b.id,'mover');acao(G,b.id,'duto')}return}
 if(b.vivo&&!b.imp){const c=G.corpos.find(c=>dist(b,c)<115);if(c){acao(G,b.id,'reportar');return}}
 if(b.urg&&b.vivo&&G.t>15&&Math.hypot(b.x-m.botao[0],b.y-m.botao[1])<80){b.urg=false;acao(G,b.id,'botao');return}
 if(b.urg&&!b.cam.length)b.cam=caminho(m,b,{x:m.botao[0],y:m.botao[1]});
 if(b.imp&&b.vivo&&b.cd<=0){
  const alvo=G.P.filter(q=>q.vivo&&!q.imp&&q.vent<0&&dist(b,q)<75)[0];
  if(alvo&&G.P.filter(q=>q.vivo&&!q.imp&&q!==alvo&&dist(q,alvo)<(G.sab?.tipo==='luz'?80:130)).length===0){
   acao(G,b.id,'matar',alvo.id);
   if(!alvo.vivo&&G.t>15&&Math.random()<.12){acao(G,b.id,'reportar');return}
   const onde=m.salas.findIndex(q=>naSala(q,b));if(onde>=0&&Math.random()<.5)acao(G,b.id,'porta',onde);
   const d=m.dutos.find(d=>Math.hypot(b.x-d[0],b.y-d[1])<70);if(d&&Math.random()<.7){acao(G,b.id,'duto');b.faz=2}
   else{const longe=m.salas.slice().sort((x,y)=>Math.hypot(y.x-b.x,y.y-b.y)-Math.hypot(x.x-b.x,x.y-b.y))[sorte([0,1])];b.alvo=null;b.faz=0;b.cam=caminho(m,b,{x:longe.x+longe.w/2,y:longe.y+longe.h/2})}
   return;
  }
 }
 if(b.imp&&b.vivo&&!G.sab&&!(G.sabcd>0)&&Math.random()<dt/25)acao(G,b.id,'sabotar',sorte(['luz','reator','o2','com']));
 if(G.sab&&b.vivo&&!b.imp&&!b.urg){const q=m.paineis[G.sab.tipo];
  if(Math.hypot(b.x-q[0],b.y-q[1])<60){acao(G,b.id,'consertar');b.cam=[];return}
  if(!b.socorro||!b.cam.length){b.socorro=1;b.alvo=null;b.faz=0;b.cam=caminho(m,b,{x:q[0],y:q[1]})}
 }else if(b.socorro){b.socorro=0;b.cam=[];b.alvo=null}
 if(!b.imp&&b.vivo&&!b.urg&&!G.sab&&!(b.fugiu>G.t)){
  const medo=G.P.find(q=>q!==b&&q.vivo&&q.vent<0&&dist(q,b)<170&&b.susp[visual(G,q).id]>=10);
  if(medo){b.fugiu=G.t+5;b.alvo=null;b.faz=0;const s=m.salas.slice().sort((x,y)=>Math.hypot(y.x+y.w/2-medo.x,y.y+y.h/2-medo.y)-Math.hypot(x.x+x.w/2-medo.x,x.y+x.h/2-medo.y))[0];b.cam=caminho(m,b,{x:s.x+s.w/2,y:s.y+s.h/2})}
 }
 if(b.faz>0){b.faz-=dt;if(b.faz<=0){if(!b.imp&&b.alvo!=null)acao(G,b.id,'tarefa',b.alvo);b.alvo=null}return}
 if(!b.cam.length){
  if(b.alvo!=null){b.faz=6+Math.random()*5;return}
  let i=null;
  if(!b.imp){const r=b.tar.filter(t=>!b.feitas.includes(t));if(r.length)i=sorte(r)}else if(Math.random()<.18)i=sorte(b.tar);
  let dest;
  if(i!=null){b.alvo=i;dest={x:m.tarefas[i][0]+Math.random()*90-45,y:m.tarefas[i][1]+Math.random()*60-15};if(!livre(m,dest.x,dest.y))dest={x:m.tarefas[i][0],y:m.tarefas[i][1]}}
  else{const presas=G.P.filter(q=>q.vivo&&!q.imp&&q!==b);
   if(b.imp&&presas.length&&Math.random()<.6){const so=q=>presas.filter(o=>o!==q&&dist(o,q)<200).length,q=sorte(presas.slice().sort((x,y)=>so(x)-so(y)).slice(0,2));dest={x:q.x,y:q.y}}
   else{const s=sorte(m.salas);dest={x:s.x+40+Math.random()*(s.w-80),y:s.y+40+Math.random()*(s.h-80)}}}
  b.cam=caminho(m,b,dest);if(!b.cam.length){b.alvo=null;b.faz=.5}
  return;
 }
 let anda=VEL*G.r.vel*.85*dt;
 while(anda>0&&b.cam.length){const n=b.cam[0],d=dist(b,n),f=Math.min(1,anda/(d||1));if(b.vivo&&trancado(G,b,{x:b.x+(n.x-b.x)*f,y:b.y+(n.y-b.y)*f}))break;if(d<=anda){b.x=n.x;b.y=n.y;anda-=d;b.cam.shift()}else{b.x+=(n.x-b.x)/d*anda;b.y+=(n.y-b.y)/d*anda;anda=0}}
}
/* estado compacto para a rede */
const empacota=G=>G&&{m:G.mapa,f:G.fase,e:G.ep,ti:G.titulo,tv:Math.ceil(G.tv||0),v:G.venc,vo:G.votos,ch:G.chat,r:G.r,ex:G.expulso||null,pt:G.portas||{},pc:Math.ceil(G.portacd||0),sb:G.sab&&[G.sab.tipo,Math.ceil(G.sab.t)],sc:Math.ceil(G.sabcd||0),
 b:G.corpos.map(c=>[c.id,c.c,c.x|0,c.y|0]),
 P:G.P.map(p=>[p.id,p.nome,p.c,p.s,p.x|0,p.y|0,(p.vivo?1:0)|(p.imp?2:0),p.vent,Math.ceil(p.cd),p.botao,p.tar,p.feitas,Math.ceil(p.esc||0),Math.ceil(p.gcd||0),p.func,p.disf||null,p.rec||null,Math.ceil(p.tp||0),Math.ceil(p.mcd||0),p.usou||0,p.scan||0])};
const desempacota=s=>({mapa:s.m,fase:s.f,ep:s.e,titulo:s.ti,tv:s.tv,venc:s.v,votos:s.vo,chat:s.ch,r:s.r,expulso:s.ex,portas:s.pt,portacd:s.pc,sab:s.sb?{tipo:s.sb[0],t:s.sb[1]}:null,sabcd:s.sc,
 corpos:s.b.map(c=>({id:c[0],c:c[1],x:c[2],y:c[3]})),
 P:s.P.map(a=>({id:a[0],nome:a[1],c:a[2],s:a[3],x:a[4],y:a[5],vivo:!!(a[6]&1),imp:!!(a[6]&2),vent:a[7],cd:a[8],botao:a[9],tar:a[10],feitas:a[11],esc:a[12],gcd:a[13],func:a[14],disf:a[15],rec:a[16],tp:a[17],mcd:a[18],usou:a[19],scan:a[20]}))});
if(typeof module!=='undefined')module.exports={novoJogo,passo,acao,empacota,MAPAS,caminho,livre};
if(typeof document!=='undefined')cliente();

/* ===== Interface ===== */
function cliente(){
let banidos=[],seca=0,joy={x:0,y:0},cor=0,skin=0,G=null,eu=null,anfitriao=true,sala=null,room=null,meuId='eu',codigo='',seq=0,enviadas=[],vistos={},ultEp=-1,ultEnvio=0,aberta=null;
const pos={x:0,y:0},vis={};
try{const s=JSON.parse(localStorage.getItem('intruso'));if(s){$('nome').value=s.n;cor=s.c;skin=s.s}}catch(e){}
const salva=()=>{try{localStorage.setItem('intruso',JSON.stringify({n:$('nome').value,c:cor,s:skin}))}catch(e){}};
const perfil=()=>({nome:$('nome').value.trim().slice(0,10)||'Você',c:cor,s:skin});
function escolhas(){for(const x of ['','2'])pintaEscolhas(x)}
function pintaEscolhas(x){
 $('cores'+x).textContent='';$('skins'+x).textContent='';
 CORES.forEach((c,i)=>{if(i>=10&&!window.temItem?.('cor'+i))return;const b=document.createElement('button');b.className='cor'+(i===cor?' on':'');b.style.background=c;b.title=NCOR[i];b.onclick=()=>{cor=i;escolhas();salva()};$('cores'+x).append(b)});
 SKINS.forEach((n,i)=>{const b=botao(n,()=>{skin=(skin&~15)+i;escolhas();salva()});if(i===(skin&15))b.className='on';$('skins'+x).append(b)});
 $('roupas'+x).textContent='';ROUPAS.forEach((n,i)=>{const b=botao(n,()=>{skin=(skin&~240)+16*i;escolhas();salva()});if(i===((skin>>4)&15))b.className='on';$('roupas'+x).append(b)});
}
function botao(t,fn){const b=document.createElement('button');b.textContent=t;b.onclick=fn;return b}
MAPAS.forEach((m,i)=>$('mapa').add(new Option(m.nome,i)));
for(let i=4;i<=10;i++)$('total').add(new Option(i,i));$('total').value=8;
escolhas();
window.perfilJogo={get:()=>({cor,skin}),set(c,k){cor=c;skin=k;escolhas();salva()}};
let sairArmado=0;
$('bQuit').onclick=()=>{
 if(Date.now()-sairArmado>3000){sairArmado=Date.now();aviso('Toque de novo para sair da partida',3000);return}
 sairArmado=0;fechaTarefa();if(sala)sala.leave();sala=null;G=null;eu=null;anfitriao=true;vai('menu');$('aviso').textContent='';
};
const cheia=()=>document.fullscreenElement||document.webkitFullscreenElement;
const semTela=()=>aviso('O app ou o aparelho bloqueou a tela cheia. Abra o link no navegador e gire o celular.',4500);
$('bTela').onclick=async()=>{
 const d=document,el=d.documentElement,pede=el.requestFullscreen||el.webkitRequestFullscreen;
 try{if(cheia())await (d.exitFullscreen||d.webkitExitFullscreen).call(d);
  else{if(!pede)return semTela();await pede.call(el,{navigationUI:'hide'});try{await screen.orientation.lock('landscape')}catch(e){}}}
 catch(e){semTela()}
};
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>$('bTela').textContent=cheia()?'✕ Sair da tela cheia':'⛶ Tela cheia');
function tela(id){for(const t of ['camera','minimapa','ejecao','sabota','revela','menu','lobby','reuniao','tarefa','fim']){$(t).style.display=t===id?'block':'none'}const j=!id&&!!G;joy={x:0,y:0};$('joy').firstElementChild.style.transform='';$('joy').style.zIndex=id==='lobby'?6:3;$('hud').style.display=j?'block':'none';$('joy').style.display=j||id==='lobby'?'block':'none';$('botoes').style.display=j?'grid':'none'}
let atual='menu';const vai=id=>{if(atual!==id){atual=id;tela(id)}};tela('menu');

let pronto=false;
(async()=>{try{room=window.claude?await window.claude.use('room'):null}catch(e){room=null}pronto=true;
 $('rede').textContent=room?'Envie o código aos amigos. Eles precisam abrir este mesmo site.':'Multiplayer indisponível nesta visualização. O modo offline funciona normalmente.';
 $('bCriar').disabled=$('bEntrar').disabled=!room})();
$('bCriar').disabled=$('bEntrar').disabled=true;$('rede').textContent='Conectando...';

function abreSala(){
 $('titSala').textContent=sala?'Sala '+codigo:anfitriao?'Modo offline':'';
 $('cfg').style.display='none';eul.x=.5;eul.y=.7;limpaChat();$('bComecar').style.display=anfitriao?'block':'none';G=null;vai('lobby');
}
async function online(criar){
 if(!room)return;
 codigo=criar?Math.random().toString(36).slice(2,6).toUpperCase():$('cod').value.trim().toUpperCase();
 if(!codigo)return;
 try{sala=await room.join('sala-'+codigo.toLowerCase())}catch(e){aviso('Não foi possível entrar na sala');return}
 anfitriao=criar;banidos=[];chaveQ='';seq=0;enviadas=[];vistos={};ultEp=-1;meuId='eu';abreSala();
}
$('bCriar').onclick=()=>online(true);$('bEntrar').onclick=()=>online(false);
$('bOff').onclick=()=>{anfitriao=true;sala=null;meuId='eu';abreSala()};
$('bSair').onclick=()=>{if(sala)sala.leave();sala=null;G=null;vai('menu')};
$('bComecar').onclick=()=>{
 const h=[{id:meuId,...perfil()}];
 if(sala)for(const q of sala.peers()){const d=q.presence;if(!q.sameTab&&d.p&&!banidos.includes(q.peer)&&h.length<10)h.push(limpa(q.peer,d.p))}
 const regras={};for(const k in PADRAO)regras[k]=+$('r_'+k).value;
 G=novoJogo(h,{funcoes:+$('funcoes').value,r:regras,seca,mapa:+$('mapa').value,total:+$('total').value,nimp:+$('nimp').value});seca=G.P.some(p=>!p.bot&&p.imp)?0:seca+1;ultEp=-1;entra();
};
const limpa=(id,p)=>({id,nome:String(p.nome||'?').slice(0,10),c:(p.c|0)%CORES.length,s:(p.s|0)&8191});
function entra(){aberta=null;fimContado=false;ultRec=0;vai('');$('aviso').textContent=''}
$('bDeNovo').onclick=()=>{if(anfitriao){G=null;abreSala()}else aviso('Aguardando o anfitrião')};

let tAv;function aviso(t,ms=2000){$('aviso').textContent=t;clearTimeout(tAv);tAv=setTimeout(()=>$('aviso').textContent='',ms)}
function faz(tipo,arg){
 if(!G)return;
 if(anfitriao)acao(G,meuId,tipo,arg);
 else{enviadas.push([++seq,tipo,arg===undefined?null:arg]);enviadas=enviadas.slice(-5)}
}
let chaveQ='';
function listaExpulsar(peers){
 const outros=peers.filter(q=>!q.sameTab&&!banidos.includes(q.peer)),k=outros.map(q=>q.peer+q.presence.p?.nome).join();
 if(k===chaveQ&&$('quem').childElementCount)return;chaveQ=k;$('quem').textContent='';$('quem').style.pointerEvents='auto';
 const t=document.createElement('div');t.textContent=outros.length?'Toque para expulsar:':'Esperando amigos...';$('quem').append(t);
 for(const q of outros)$('quem').append(botao('✖ '+String(q.presence.p?.nome||'...').slice(0,10),()=>{banidos.push(q.peer);chaveQ=''}));
}
function rede(agora){
 if(!sala)return;
 const peers=sala.peers();
 if(!G)for(const q of peers){const d=q.presence.p||q.presence.eu;if(!q.sameTab&&d&&Array.isArray(d.lc)&&vistoChat[q.peer]!==d.lc[0]){vistoChat[q.peer]=d.lc[0];poeChat(String(d.nome||'?').slice(0,10),(d.c|0)%13,String(d.lc[1]).slice(0,80))}}
 if(anfitriao){
  const eus=peers.find(q=>q.sameTab);
  if(G){for(const q of peers){const d=q.presence,p=acha(G,q.peer);if(!p||!d.a&&d.x===undefined)continue;
    if(d.e===G.ep&&G.fase==='jogo'&&p.vent<0&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&(!p.vivo||livre(MAPAS[G.mapa],d.x,d.y)&&!trancado(G,p,d))){p.x=d.x;p.y=d.y}
    for(const [n,t,a] of (Array.isArray(d.a)?d.a:[]))if(n>(vistos[q.peer]||0)){vistos[q.peer]=n;acao(G,q.peer,t,a===null?undefined:a)}}
   const aqui=new Set(peers.map(q=>q.peer));
   for(const p of G.P)if(!p.bot&&p.id!==meuId&&!aqui.has(p.id)){p.bot=true;p.cam=[];p.faz=0}
  }else listaExpulsar(peers); if(0)$('quem').textContent='Na sala: '+peers.map(q=>q.sameTab?perfil().nome+' (você, anfitrião)':q.presence.p?.nome||'...').join(', ');
  if(agora-ultEnvio>90){ultEnvio=agora;sala.presence({host:1,g:empacota(G),ban:banidos,eu:G?null:{...perfil(),lx:eul.x,ly:eul.y,lc:meuChat}}).catch(()=>aviso('Falha ao enviar dados'))}
 }else{
  const h=peers.find(q=>!q.sameTab&&q.presence.host);
  const me=peers.find(q=>q.sameTab);if(me)meuId=me.peer;
  if(agora-ultEnvio>90){ultEnvio=agora;sala.presence({p:{...perfil(),lx:eul.x,ly:eul.y,lc:meuChat},a:enviadas,e:ultEp,x:pos.x|0,y:pos.y|0})}
  if(!h){$('quem').textContent='Procurando o anfitrião...';if(G){G=null;abreSala()}return}
  if(h.presence.ban?.includes(meuId)){sala.leave();sala=null;G=null;vai('menu');aviso('Você foi removido da sala',3000);return}
  $('quem').textContent='Conectado. Aguardando o anfitrião começar.';
  const s=h.presence.g;
  if(!s){if(G){G=null;abreSala()}return}
  const novo=desempacota(s);if(!acha(novo,meuId)){$('quem').textContent='Partida em andamento. Aguarde.';return}
  const comecou=!G;G=novo;if(comecou){ultEp=-1;entra()}
 }
}
/* controles */
const tec={};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();tec[k]=1;if(atual!=='')return;if(k==='e')usar();if(k==='r')faz('reportar');if(k==='q')matar();if(k==='v')faz('duto')});
addEventListener('keyup',e=>tec[e.key.toLowerCase()]=0);
const J=$('joy'),pino=J.firstElementChild;
function mexe(e){const r=J.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}joy={x,y};pino.style.transform=`translate(${x*35}px,${y*35}px)`}
J.onpointerdown=e=>{J.setPointerCapture(e.pointerId);mexe(e)};J.onpointermove=e=>{if(J.hasPointerCapture(e.pointerId))mexe(e)};
J.onpointerup=J.onpointercancel=()=>{joy={x:0,y:0};pino.style.transform=''};
const tarefaPerto=()=>{const m=MAPAS[G.mapa];return eu.imp?undefined:eu.tar.find(i=>!eu.feitas.includes(i)&&Math.hypot(pos.x-m.tarefas[i][0],pos.y-m.tarefas[i][1])<70)};
const alvo=()=>G.P.filter(q=>q.vivo&&!q.imp&&q.vent<0&&Math.hypot(q.x-pos.x,q.y-pos.y)<G.r.dk-5)[0];
const painelPerto=()=>{if(!G.sab||eu.imp||!eu.vivo)return false;const q=MAPAS[G.mapa].paineis[G.sab.tipo];return Math.hypot(pos.x-q[0],pos.y-q[1])<(eu.func==='engenheiro'?165:80)};
function usar(){if(!G||!eu)return;if(painelPerto()&&eu.func==='engenheiro'){faz('consertar');aviso('🔧 Consertado',1200);return}const ex=extraPerto();if(ex&&!painelPerto()&&tarefaPerto()===undefined){faz(ex);return}if(painelPerto()){abreConserto();return}if(cameraPerto()){joy={x:0,y:0};vai('camera');return}const i=tarefaPerto();if(i!==undefined)abreTarefa(i);else faz('botao')}
function matar(){const a=alvo();if(a)faz('matar',a.id)}
$('bUsar').onclick=usar;$('bKill').onclick=matar;$('bRep').onclick=()=>faz('reportar');$('bVent').onclick=()=>faz('duto');
$('cv').onpointerdown=()=>{if(eu&&eu.vent>=0)faz('mover')};

/* minijogos */
let limpaT=null;
function fechaTarefa(){if(limpaT)limpaT();limpaT=null;aberta=null;if(atual==='tarefa')vai('')}
$('bFechar').onclick=fechaTarefa;
function abreTarefa(i){
 const tipo=MAPAS[G.mapa].tarefas[i][2],box=$('mini');box.textContent='';aberta=i;joy={x:0,y:0};
 $('titT').textContent=TAREFAS[tipo];vai('tarefa');
 const ok=()=>{faz('tarefa',i);fechaTarefa();aviso('✅ Tarefa concluída',1200)};
 const dica=t=>$('dica').textContent=t;
 if(tipo===0){dica('Toque num fio de cima e depois no de mesma cor embaixo.');let sel=null,n=0;
  for(const lado of [0,1]){const l=document.createElement('div');l.className='linha';l.style.width='100%';
   embaralha([0,1,2,3]).forEach(c=>{const b=botao('⚡',()=>{if(!lado){sel=c;[...l.children].forEach(x=>x.classList.remove('on'));b.classList.add('on')}else if(sel===c){b.disabled=true;sel=null;if(++n===4)ok()}});b.style.background=CORES[c];b.style.color='#000';l.append(b)});box.append(l)}}
 else if(tipo===1){dica('Memorize e repita a sequência.');const seqS=[0,1,2,3].map(()=>Math.random()*4|0);let k=0,livreS=false;const ts=[];
  const bs=[0,1,2,3].map(c=>{const b=botao('',()=>{if(!livreS)return;if(c===seqS[k]){if(++k===4)ok()}else{k=0;toca()}});b.style.cssText=`width:40%;height:80px;background:${CORES[c]};opacity:.35`;box.append(b);return b});
  function toca(){livreS=false;seqS.forEach((c,j)=>{ts.push(setTimeout(()=>bs[c].style.opacity=1,500+j*600),setTimeout(()=>bs[c].style.opacity=.35,850+j*600))});ts.push(setTimeout(()=>{livreS=true;bs.forEach(b=>b.style.opacity=.7)},2900))}
  toca();limpaT=()=>ts.forEach(clearTimeout)}
 else if(tipo===2){dica('Toque em Enviar e espere.');const p=document.createElement('progress');p.max=100;p.value=0;p.style.width='100%';let t;
  const b=botao('Enviar',()=>{b.disabled=true;t=setInterval(()=>{p.value+=2;if(p.value>=100)ok()},80)});box.append(p,b);limpaT=()=>clearInterval(t)}
 else if(tipo===3){dica('Toque de 1 a 9 em ordem.');let n=1;
  embaralha([1,2,3,4,5,6,7,8,9]).forEach(v=>{const b=botao(v,()=>{if(v===n){b.disabled=true;if(++n===10)ok()}});b.style.width='28%';box.append(b)})}
 else if(tipo===5){dica('Toque em todas as folhas para limpar o filtro.');let n=8;for(let j=0;j<8;j++){const b=botao('🍃',()=>{b.style.visibility='hidden';if(!--n)ok()});b.style.cssText=`width:22%;font-size:26px;margin-top:${Math.random()*30|0}px`;box.append(b)}}
 else if(tipo===6){dica('Encontre os pares.');let a=null,n=0,espera=false;embaralha(['★','★','●','●','▲','▲','■','■']).forEach(v=>{const b=botao('?',()=>{if(espera||b===a)return;b.textContent=v;if(!a){a=b;return}if(a.textContent===v){a.disabled=b.disabled=true;a=null;if(++n===4)ok()}else{espera=true;const x=a;a=null;setTimeout(()=>{x.textContent=b.textContent='?';espera=false},700)}});b.style.cssText='width:22%;height:56px;font-size:22px';box.append(b)})}
 else if(tipo===7){const x=3+Math.random()*9|0,y=3+Math.random()*9|0;dica('Quanto é '+x+' + '+y+'?');embaralha([x+y,x+y+1,x+y-2,x+y+3]).forEach(v=>{const b=botao(v,()=>{if(v===x+y)ok();else aviso('Tente outra',800)});b.style.width='40%';box.append(b)})}
 else{const meta=10+Math.random()*80|0;dica('Ajuste o controle para '+meta+' e confirme.');const r=document.createElement('input'),v=document.createElement('b');r.type='range';r.style.width='100%';r.value=0;v.textContent='0';r.oninput=()=>v.textContent=r.value;
  box.append(v,r,botao('Confirmar',()=>{if(Math.abs(r.value-meta)<=2)ok();else aviso('Fora da marca',800)}))}
}
function abreConserto(){
 const box=$('mini');box.textContent='';aberta=-1;joy={x:0,y:0};const nomeS={luz:'Religar as luzes',reator:'Estabilizar o reator',o2:'Recuperar o oxigênio',com:'Restaurar as comunicações'}[G.sab.tipo];
 $('titT').textContent=nomeS;$('dica').textContent='Ligue todos os interruptores.';vai('tarefa');
 const est=[0,0,0,0,0].map(()=>Math.random()<.4);if(est.every(Boolean))est[0]=false;
 est.forEach((v,i)=>{const b=botao('',()=>{est[i]=!est[i];pinta();if(est.every(Boolean)){faz('consertar');fechaTarefa();aviso('✅ Consertado',1200)}}),pinta=()=>{b.textContent=est[i]?'LIGADO':'DESLIGADO';b.style.background=est[i]?'#2a9d78':'#7a2733'};pinta();box.append(b)});
}
let botoesSab=[];
$('bSab').onclick=()=>{
 if(!G||!eu?.imp)return;joy={x:0,y:0};const m=MAPAS[G.mapa],caixa=$('mapaS'),c=$('mapaC'),k=c.getContext('2d');
 vai('sabota');caixa.style.width=Math.min(innerWidth-20,(innerHeight-130)*m.w/m.h)+'px';c.width=m.w;c.height=m.h;
 k.fillStyle='#54467f';for(const a of m.areas)k.fillRect(a.x-12,a.y-12,a.w+24,a.h+24);
 k.fillStyle='#2b2455';for(const a of m.areas)k.fillRect(a.x,a.y,a.w,a.h);
 k.fillStyle='#ffd84d';k.beginPath();k.arc(pos.x,pos.y,28,0,7);k.fill();
 caixa.querySelectorAll('button').forEach(b=>b.remove());botoesSab=[];
 const poe=(x,y,rotulo,tipo,arg)=>{const b=botao(rotulo,()=>{faz(tipo,arg);vai('')});b.style.left=x/m.w*100+'%';b.style.top=y/m.h*100+'%';b.dataset.tipo=tipo;caixa.append(b);botoesSab.push(b)};
 m.salas.forEach((q,i)=>{if(q!==m.centro)poe(q.x+q.w/2,q.y+q.h/2,'🚪 '+q.n,'porta',i)});
 poe(...m.paineis.luz,'💡','sabotar','luz');poe(...m.paineis.reator,'☢','sabotar','reator');poe(...m.paineis.o2,'O₂','sabotar','o2');poe(...m.paineis.com,'📡','sabotar','com');
};
$('bFunc').onclick=()=>faz(eu.func==='medico'?'proteger':'copiar');
$('bVoltaS').onclick=()=>vai('');
/* câmeras, minimapa e anjo */
const perto=(q,d=80)=>Math.hypot(pos.x-q[0],pos.y-q[1])<d;
const extraPerto=()=>{const m=MAPAS[G.mapa];if(!eu.vivo)return '';return m.tele.some(q=>perto(q))&&!(eu.tp>0)?'teleporte':perto(m.scan)&&!eu.scan?'scan':''};
let ultRec=0,fimContado=false;
const cameraPerto=()=>{const [x,y]=MAPAS[G.mapa].camera;return eu.vivo&&Math.hypot(pos.x-x,pos.y-y)<80};
function telaCameras(){
 const m=MAPAS[G.mapa],c=$('camC'),k=c.getContext('2d'),W=c.width=640,H=c.height=440;
 const salas=[m.centro,...m.salas.filter(s=>s!==m.centro).slice(0,3)];
 salas.forEach((q,i)=>{const x=(i%2)*320+4,y=(i/2|0)*220+4,z=Math.min(312/q.w,212/q.h);
  k.save();k.beginPath();k.rect(x,y,312,212);k.clip();k.fillStyle='#000';k.fillRect(x,y,312,212);k.translate(x+(312-q.w*z)/2,y+(212-q.h*z)/2);k.scale(z,z);
  k.fillStyle=m.piso;k.fillRect(q.x-q.x,0,q.w,q.h);
  for(const b of G.corpos)if(naSala(q,b)){k.save();k.translate(b.x-q.x,b.y-q.y);k.rotate(1.57);boneco(0,0,b.c,0,0,k);k.restore()}
  for(const p of G.P)if(p.vivo&&p.vent<0&&naSala(q,p)){k.save();k.translate(p.x-q.x,p.y-q.y);k.scale(1.6,1.6);boneco(0,0,visual(G,p).c,visual(G,p).s,0,k);k.restore()}
  k.restore();k.fillStyle='#7ef0c8';k.font='bold 16px system-ui';k.fillText('● '+q.n,x+8,y+20)});
}
$('bVoltaC').onclick=()=>vai('');
$('bMapa').onclick=()=>{
 if(!G)return;joy={x:0,y:0};const m=MAPAS[G.mapa],c=$('minimapaC'),k=c.getContext('2d');vai('minimapa');
 c.style.width=Math.min(innerWidth-20,(innerHeight-110)*m.w/m.h)+'px';c.width=m.w;c.height=m.h;
 k.fillStyle='#54467f';for(const a of m.areas)k.fillRect(a.x-14,a.y-14,a.w+28,a.h+28);
 k.fillStyle='#2b2455';for(const a of m.areas)k.fillRect(a.x,a.y,a.w,a.h);
 k.textAlign='center';k.font='bold 48px system-ui';k.fillStyle='#fff';for(const q of m.salas)k.fillText(q.n,q.x+q.w/2,q.y+q.h/2);
 const ponto=(x,y,cor,t)=>{k.fillStyle=cor;k.beginPath();k.arc(x,y,34,0,7);k.fill();k.fillStyle='#000';k.fillText(t,x,y+16)};
 if(!eu.imp)for(const i of eu.tar)if(!eu.feitas.includes(i))ponto(m.tarefas[i][0],m.tarefas[i][1],'#ffd84d','!');
 ponto(...m.camera,'#7ef0c8','📹');ponto(pos.x,pos.y,'#ff5d8f','•');
};
$('bVoltaM').onclick=()=>vai('');
$('bEsc').onclick=()=>{const v=G.P.filter(q=>q.vivo).sort((a,b)=>Math.hypot(a.x-pos.x,a.y-pos.y)-Math.hypot(b.x-pos.x,b.y-pos.y))[0];if(v){faz('escudo',v.id);aviso('🛡️ Protegendo '+v.nome,1500)}};
/* comporta: som sintetizado e animação */
let audio=null,ejIni=0;
addEventListener('pointerdown',()=>{try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume()}catch(e){}},true);
function somComporta(){
 if(!audio)return;const a=audio,t=a.currentTime;
 const nota=(tipo,f1,f2,ini,dur,vol)=>{const o=a.createOscillator(),g=a.createGain();o.type=tipo;o.frequency.setValueAtTime(f1,t+ini);o.frequency.exponentialRampToValueAtTime(f2,t+ini+dur);g.gain.setValueAtTime(vol,t+ini);g.gain.exponentialRampToValueAtTime(.001,t+ini+dur);o.connect(g).connect(a.destination);o.start(t+ini);o.stop(t+ini+dur)};
 nota('square',660,660,0,.15,.08);nota('square',660,660,.25,.15,.08); // alarme
 nota('sawtooth',60,140,.5,.9,.15);nota('square',90,40,1.35,.25,.25); // motor e trava
 const buf=a.createBuffer(1,a.sampleRate*2.5,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1; // ar escapando
 const n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();n.buffer=buf;f.type='bandpass';f.frequency.setValueAtTime(2500,t+.7);f.frequency.exponentialRampToValueAtTime(200,t+3);
 g.gain.setValueAtTime(.001,t+.5);g.gain.exponentialRampToValueAtTime(.35,t+1.1);g.gain.exponentialRampToValueAtTime(.001,t+3);n.connect(f).connect(g).connect(a.destination);n.start(t+.5);n.stop(t+3);
}
function cenaEjecao(){
 const p=acha(G,G.expulso),c=$('ejecaoC'),k=c.getContext('2d');
 if(atual!=='ejecao'){fechaTarefa();vai('ejecao');ejIni=performance.now();somComporta()}
 const W=c.width=innerWidth,H=c.height=innerHeight,t=(performance.now()-ejIni)/1000;
 k.fillStyle='#07061a';k.fillRect(0,0,W,H);k.fillStyle='#fff';for(let i=0;i<70;i++)k.fillRect(((i*131-t*(10+i%3*14))%W+W)%W,(i*71+i*i*3)%H,1+i%3,1+i%3);
 k.fillStyle='#e8875a';k.beginPath();k.arc(W*.9,H*.95,Math.min(W,H)*.28,0,7);k.fill();
 // casco com a comporta à esquerda
 const cy=H*.45,alt=Math.min(230,H*.55),abre=Math.min(1,Math.max(0,(t-.6)/.8));
 k.fillStyle='#2c2652';k.fillRect(0,0,64,H);k.fillStyle='#000';k.fillRect(8,cy-alt/2,56,alt);
 k.fillStyle='#8a93b8';const meia=alt/2*(1-abre);k.fillRect(8,cy-alt/2,56,meia);k.fillRect(8,cy+alt/2-meia,56,meia);
 k.fillStyle='#ffb454';k.fillRect(8,cy-alt/2+meia-8,56,8);k.fillRect(8,cy+alt/2-meia,56,8);
 const v=Math.max(0,t-1.1);
 if(v>0){k.save();k.translate(40+v*W/4.2,cy+Math.sin(v*2)*30);k.rotate(v*4);const z=Math.max(.6,2.4-v*.35);k.scale(z,z);boneco(0,0,p.c,p.s,0,k);k.restore()}
 else if(abre>0){k.save();k.translate(36,cy);k.scale(1.4,1.4);boneco(Math.sin(t*60)*2,0,p.c,p.s,0,k);k.restore()}
 if(t>2.4){k.fillStyle='#fff';k.textAlign='center';k.font='bold '+Math.min(26,W/18)+'px system-ui';k.fillText(G.titulo.slice(0,Math.floor((t-2.4)*28)),W/2,H*.82)}
}
/* reunião */
let chave='',cartoes={},pulo=null,ultChat='';
const texto=(el,t)=>{if(el.textContent!==t)el.textContent=t};
function telaReuniao(){
 opcoesAcuso();
 texto($('titR'),G.titulo);
 $('falar').style.display=G.fase==='reuniao'&&eu.vivo?'flex':'none';
 $('votos').style.display=G.fase==='reuniao'?'grid':'none';
 texto($('tempo'),G.fase==='resultado'?'':(eu.vivo?'Toque num cartão para votar':'Você é um fantasma')+' • '+Math.ceil(G.tv)+'s');
 const ids=G.P.map(p=>p.id+p.nome).join();
 if(chave!==ids){chave=ids;cartoes={};const v=$('votos');v.textContent='';
  for(const p of G.P){const b=botao('',()=>faz('voto',p.id)),n=document.createElement('span'),e=document.createElement('em');b.style.borderColor=CORES[p.c];n.textContent=p.nome+(p.id===meuId?' (você)':'');b.append(retrato(p,.6),n,e);v.append(b);cartoes[p.id]=b}
  pulo=botao('Skip',()=>faz('voto','pular'));pulo.id='pular';v.append(pulo);
 }
 const pode=eu.vivo&&!(meuId in G.votos);
 for(const p of G.P){const b=cartoes[p.id];b.className='cartao'+(p.vivo?'':' fora');texto(b.lastChild,!p.vivo?'FORA':p.id in G.votos?'VOTOU':'');b.disabled=!pode||!p.vivo}
 pulo.disabled=!pode;
 const k=JSON.stringify(G.chat);
 if(k!==ultChat){ultChat=k;const c=$('chat'),fim=c.scrollHeight-c.scrollTop-c.clientHeight<40,pos0=c.scrollTop;
  c.textContent='';for(const [id,t] of G.chat){const d=document.createElement('div'),p=acha(G,id);d.textContent=p.nome+': '+t;d.style.color=CORES[p.c];c.append(d)}
  c.scrollTop=fim?c.scrollHeight:pos0;
 }
}
$('falar').onsubmit=e=>{e.preventDefault();const t=$('msg').value.trim();if(t){faz('fala',t);$('msg').value=''}};
/* desenho */
const cv=$('cv'),cx=cv.getContext('2d'),ctxJogo=cx;
function retrato(p,esc=1){const c=document.createElement('canvas');c.width=c.height=64*esc;const k=c.getContext('2d');k.scale(esc,esc);boneco(32,42,p.c,p.s,0,k);return c}
function telaRevela(){
 if(atual==='revela')return;vai('revela');
 const t=$('revela1');t.className=eu.imp?'imp':'trip';
 $('papelR').textContent=eu.imp?'IMPOSTOR':'TRIPULANTE';
 const n=G.P.filter(p=>p.imp).length;
 $('subR').textContent=eu.imp?'Sabote a missão sem ser descoberto':(n>1?'Há '+n+' impostores':'Há 1 impostor')+' escondido na tripulação';
 const f=$('fila');f.textContent='';
 const grupo=eu.imp?G.P.filter(p=>p.imp):G.P;
 for(const p of [eu,...grupo.filter(p=>p!==eu)]){const d=document.createElement('figure'),l=document.createElement('figcaption');l.textContent=p.nome;d.append(retrato(p,p===eu?1.6:1.1),l);f.append(d)}
}
/* hangar de espera em tela cheia */
const hg=$('hangar'),kh=hg.getContext('2d'),LW=900,LH=600,NOTE={x:690,y:270},eul={x:.5,y:.7};
let antH=performance.now();
const pertoNote=()=>Math.hypot(eul.x*LW-NOTE.x,eul.y*LH-NOTE.y)<90;
function abreAjustes(){$('soHost').style.display=anfitriao?'contents':'none';joy={x:0,y:0};pino.style.transform='';$('cfg').style.display='flex';$('joy').style.display='none'}
$('bNote').onclick=abreAjustes;$('bPronto').onclick=()=>{$('cfg').style.display='none';$('joy').style.display='block'};
addEventListener('keydown',e=>{if(atual==='lobby'&&e.key.toLowerCase()==='e'&&pertoNote())abreAjustes()});
function hangar(){
 const agora=performance.now(),dt=Math.min(.05,(agora-antH)/1000);antH=agora;
 if(atual!=='lobby')return;
 const W=hg.width=innerWidth,H=hg.height=innerHeight,t=agora/1000;
 let mx=joy.x+(tec.d||tec.arrowright||0)-(tec.a||tec.arrowleft||0),my=joy.y+(tec.s||tec.arrowdown||0)-(tec.w||tec.arrowup||0);
 const gi=window.camGiro||0;[mx,my]=[mx*Math.cos(gi)+my*Math.sin(gi),my*Math.cos(gi)-mx*Math.sin(gi)];
 const d=Math.hypot(mx,my);if(d>1){mx/=d;my/=d}
 if($('cfg').style.display!=='flex'&&d>.1){eul.x=Math.min(.93,Math.max(.07,eul.x+mx*VEL*dt/LW));eul.y=Math.min(.9,Math.max(.4,eul.y+my*VEL*dt/LH))}
 const z=Math.max(.7,Math.min(1.5,Math.max(H/LH,W/LW))),cam=(p,tam,mundo)=>tam>=mundo*z?(tam-mundo*z)/2:Math.min(0,Math.max(tam-mundo*z,tam/2-p*z));
 kh.fillStyle='#0d0b22';kh.fillRect(0,0,W,H);
 kh.translate(cam(eul.x*LW,W,LW),cam(eul.y*LH,H,LH));kh.scale(z,z);
 kh.fillStyle='#211c40';kh.fillRect(0,0,LW,LH);
 kh.save();kh.beginPath();kh.roundRect(140,40,620,150,60);kh.fillStyle='#07061a';kh.fill();kh.clip();
 kh.fillStyle='#fff';for(let i=0;i<60;i++)kh.fillRect((i*83+t*9)%LW,40+(i*37)%150,2,2);
 kh.fillStyle='#e8875a';kh.beginPath();kh.arc(610,220,90,0,7);kh.fill();kh.restore();
 kh.strokeStyle='#ffb454';kh.lineWidth=7;kh.beginPath();kh.roundRect(140,40,620,150,60);kh.stroke();
 kh.fillStyle='#3b4a63';kh.fillRect(0,220,LW,LH-220);
 kh.strokeStyle='#ffffff14';kh.lineWidth=2;for(let x=0;x<LW;x+=60){kh.beginPath();kh.moveTo(x,220);kh.lineTo(x,LH);kh.stroke()}
 for(const x of [45,855]){kh.fillStyle='#4caf50';for(const [a,b,c] of [[-16,205,18],[10,196,21],[0,222,19]]){kh.beginPath();kh.arc(x+a,b,c,0,7);kh.fill()}kh.fillStyle='#c46a45';kh.fillRect(x-20,228,40,32)}
 // mesa com notebook
 kh.fillStyle='#6b4a8c';kh.fillRect(NOTE.x-45,NOTE.y,90,14);kh.fillRect(NOTE.x-38,NOTE.y+14,8,28);kh.fillRect(NOTE.x+30,NOTE.y+14,8,28);
 kh.fillStyle='#cfd6e6';kh.fillRect(NOTE.x-27,NOTE.y-6,54,7);kh.fillStyle='#232a45';kh.fillRect(NOTE.x-23,NOTE.y-40,46,34);
 kh.fillStyle=pertoNote()?'#ffd84d':'#7ef0c8';kh.fillRect(NOTE.x-19,NOTE.y-36,38,26);
 const outros=sala?sala.peers().filter(q=>!q.sameTab).map(q=>q.presence.p||q.presence.eu).filter(Boolean):[];
 const lista=[{...perfil(),x:eul.x,y:eul.y,meu:1},...outros.map((q,i)=>({nome:String(q.nome||'?').slice(0,10),c:(q.c|0)%13,s:(q.s|0)&8191,x:Number.isFinite(q.lx)?q.lx:.2+i*.1,y:Number.isFinite(q.ly)?q.ly:.6}))];
 if(!sala)for(let i=0;i<Math.max(0,+$('total').value-1);i++)lista.push({nome:BOTS[i],c:(cor+i+1)%10,s:(i*3+1)%SKINS.length+16*((i*5+1)%ROUPAS.length),x:.14+(i%5)*.17+Math.sin(t*.5+i*2)*.04,y:.56+(i/5|0)*.22+Math.cos(t*.4+i)*.03});
 lista.sort((a,b)=>a.y-b.y);
 kh.textAlign='center';kh.font='bold 13px system-ui';
 if(window.visao3D){
  kh.setTransform(1,0,0,1,0,0);kh.clearRect(0,0,W,H);
  const proj=window.visao3D.lobby({lista,note:NOTE,perto:pertoNote(),cores:CORES,LW,LH,px:eul.x*LW,py:eul.y*LH,W,H});
  for(const q of lista){const topo=proj(q.x*LW,q.s&15?80:58,q.y*LH);if(!topo)continue;const [x,y]=topo;
   kh.lineWidth=3;kh.strokeStyle='#000a';kh.strokeText(q.nome,x,y);kh.fillStyle=q.meu?'#ffd84d':'#fff';kh.fillText(q.nome,x,y);
   const m=conversaH.filter(c=>c.nome===q.nome&&Date.now()-c.t<4000).pop();
   if(m){const txt=m.txt.length>28?m.txt.slice(0,27)+'…':m.txt,w=kh.measureText(txt).width+16;kh.fillStyle='#fff';kh.beginPath();kh.roundRect(x-w/2,y-40,w,24,8);kh.fill();kh.fillStyle='#14172b';kh.fillText(txt,x,y-23)}}
 }else for(const q of lista){const x=q.x*LW,y=q.y*LH;boneco(x,y,q.c,q.s,q.meu&&d>.1,kh);kh.fillStyle=q.meu?'#ffd84d':'#fff';kh.fillText(q.nome,x,y+38);
  const m=conversaH.filter(c=>c.nome===q.nome&&Date.now()-c.t<4000).pop();
  if(m){const txt=m.txt.length>28?m.txt.slice(0,27)+'…':m.txt,w=kh.measureText(txt).width+16;kh.fillStyle='#fff';kh.beginPath();kh.roundRect(x-w/2,y-68,w,24,8);kh.fill();kh.fillStyle='#14172b';kh.fillText(txt,x,y-51)}}
 $('bNote').style.visibility=pertoNote()?'visible':'hidden';
 $('lotacao').textContent=lista.length+'/10';
 $('regras').textContent=anfitriao?MAPAS[+$('mapa').value].nome+'\n'+$('total').value+' jogadores • '+$('nimp').value+' impostor(es)\nUse o notebook para ajustar':'Aguardando o anfitrião decolar';
}
const OPCOES={vel:['Velocidade',[[.75,'0,75x'],[1,'1x'],[1.25,'1,25x'],[1.5,'1,5x']]],vt:['Visão da tripulação',[[.6,'Curta'],[1,'Normal'],[1.5,'Longa']]],vi:['Visão do impostor',[[.6,'Curta'],[1,'Normal'],[1.5,'Longa']]],
 cd:['Recarga para eliminar',[[10,'10s'],[18,'18s'],[30,'30s'],[45,'45s']]],dk:['Alcance do impostor',[[60,'Curto'],[80,'Normal'],[120,'Longo']]],nt:['Tarefas por jogador',[[2,'2'],[4,'4'],[6,'6'],[8,'8']]],
 tv:['Tempo de votação',[[45,'45s'],[75,'75s'],[120,'120s']]],bt:['Reuniões de emergência',[[0,'0'],[1,'1'],[2,'2'],[3,'3']]],conf:['Revelar se era impostor',[[1,'Sim'],[0,'Não']]]};
for(const [k,[rotulo,ops]] of Object.entries(OPCOES)){const l=document.createElement('label'),sl=document.createElement('select');sl.id='r_'+k;l.textContent=rotulo;for(const [v,t] of ops)sl.add(new Option(t,v));sl.value=PADRAO[k];$('opcoes').append(l,sl)}
$('bPadrao').onclick=()=>{for(const k in PADRAO)$('r_'+k).value=PADRAO[k]};
/* chat do hangar */
let conversaH=[],meuChat=null,vistoChat={},timersChat=[];
function poeChat(nome,c,txt){conversaH.push({nome,c,txt,t:Date.now()});conversaH=conversaH.slice(-30);
 const box=$('chatL'),d=document.createElement('div');d.textContent=nome+': '+txt;d.style.color=CORES[c];box.append(d);while(box.children.length>30)box.firstChild.remove();box.scrollTop=box.scrollHeight;
 if($('painelChat').style.display!=='flex')$('bChat').textContent='💬 •'}
function limpaChat(){conversaH=[];meuChat=null;vistoChat={};timersChat.forEach(clearTimeout);timersChat=[];$('chatL').textContent='';$('painelChat').style.display='none';$('bChat').textContent='💬'}
function respondeBots(texto){
 const t=limpo(texto).replace(/([a-z])\1+/g,'$1'),tem=re=>re.test(limpo(texto))||re.test(t),n=Math.max(0,+$('total').value-1);if(!n)return;
 const bots=Array.from({length:n},(_,i)=>({nome:BOTS[i],c:(cor+i+1)%10}));
 const citado=bots.find(b=>t.includes(limpo(b.nome))||t.includes(limpo(NCOR[b.c])));
 const quem=citado?[citado]:embaralha(bots.slice()).slice(0,tem(/ (todos|galera|pessoal|gente|vcs|voces) /)?3:1+(Math.random()<.4));
 const ult=conversaH.filter(c=>bots.some(b=>b.nome===c.nome)).pop();
 if(tem(/^ (que|oq|o q|o que|como|como assim|hein|hum|ue|an|nao entendi|que isso) $/)){
  const b=ult?bots.find(x=>x.nome===ult.nome):quem[0];
  timersChat.push(setTimeout(()=>poeChat(b.nome,b.c,ult?'Eu quis dizer: "'+ult.txt.replace(/^Eu quis dizer: "|"$/g,'')+'". Quer falar da partida?':'Estou só esperando a partida começar.'),900));return}
 if(!citado)quem.splice(tem(/ (todos|galera|pessoal|gente|vcs|voces) /)?3:1);
 const eu=perfil().nome==='Você'?'tripulante':perfil().nome;
 const falas=tem(/ (tudo bem|tudo bom|como vai|como voce|como vc|como ce|suave|blz|beleza|de boa) /)?['Tudo certo, e você?','Suave! E você?','De boa, só esperando decolar.']:tem(/ (oi|oie|ola|opa|eai|eae|iai|salve|fala|fla|ae|oe|koe|qual e|hey|hi|hello|bom dia|boa noite|boa tarde) /)?['Oi, '+eu+'!','E aí! Bora jogar?','Salve!','Opa, cheguei!']:
  tem(/ (tudo bem|como vai|como voce|como vc|suave|beleza) /)?['Tudo certo, e você?','Suave! Só esperando decolar.','Bateria cheia!']:
  tem(/ (impostor\w*|intruso) /)?['Espero não cair de impostor.','Se eu for impostor, não conto.','Vou ficar de olho em você.']:
  tem(/ (comec\w*|decol\w*|bora|vamos|start|jogar) /)?['Bora!','Pode decolar!','Só mais um segundo... pronto.']:
  tem(/ (mapa) /)?['Curto o '+MAPAS[+$('mapa').value].nome+'.','Troca o mapa no notebook se quiser.']:
  tem(/ (nome|quem e voce|quem e vc) /)?['Sou o bot da nave!','Olha meu nome em cima da cabeça.']:
  tem(/ (obrigad\w*|valeu|vlw) /)?['Tamo junto!','De nada!']:
  tem(/ (lindo|bonito|legal|top|massa|amei) /)?['Também achei!','Caprichado, né?']:
  tem(/ (burro\w*|idiota\w*|lixo|ruim|noob) /)?['Ei, pega leve!','Na partida você vai ver.']:
  tem(/ (tarefa\w*|task\w*) /)?['Prometo fazer todas as minhas.','Cabos são a minha favorita.']:
  ['Hmm, entendi. E aí, bora jogar?','Sei... me conta mais.','Pode crer!','Boa! Tô por aqui.'];
 const usadas=embaralha(falas.slice());
 quem.forEach((b,i)=>timersChat.push(setTimeout(()=>poeChat(citado?b.nome:b.nome,b.c,usadas[i%usadas.length]),900+i*1100+Math.random()*500)));
}
$('bChat').onclick=()=>{const p=$('painelChat'),abre=p.style.display!=='flex';p.style.display=abre?'flex':'none';$('bChat').textContent=abre?'✕':'💬';joy={x:0,y:0}};
$('formL').onsubmit=e=>{e.preventDefault();const t=$('msgL').value.trim().slice(0,80);if(!t)return;$('msgL').value='';poeChat(perfil().nome,cor,t);
 if(sala)meuChat=[Date.now(),t];else respondeBots(t)};
/* cenário animado do menu */
const ceu=$('ceu'),kc=ceu.getContext('2d');
function menuAnimado(){
 if(atual!=='menu')return;
 const W=ceu.width=ceu.clientWidth,H=ceu.height=ceu.clientHeight,t=performance.now()/1000;
 for(let i=0;i<90;i++){const z=1+i%3;kc.fillStyle=['#8b86c9','#ffe9b0','#fff'][z-1];kc.fillRect((i*97+t*z*7)%W,(i*53+i*i)%H,z,z)}
 kc.fillStyle='#e8875a';kc.beginPath();kc.arc(W*.84,H*.3,H*.2,0,7);kc.fill();
 kc.strokeStyle='#ffd08a';kc.lineWidth=4;kc.beginPath();kc.ellipse(W*.84,H*.3,H*.34,H*.07,-.3,0,7);kc.stroke();
 // convés e pedestal
 kc.fillStyle='#2c2652';kc.fillRect(0,H*.8,W,H*.2);kc.fillStyle='#ffb454';kc.fillRect(0,H*.8,W,4);
 kc.fillStyle='#7ef0c833';kc.beginPath();kc.ellipse(W*.5,H*.86,62,13,0,0,7);kc.fill();
 [[.15,.5,(cor+2)%10,1,1],[.73,.62,(cor+5)%10,5,.8]].forEach(([x,y,c,s,z],i)=>{kc.save();kc.translate(W*x,H*y+Math.sin(t*1.3+i*3)*12);kc.rotate(Math.sin(t*.6+i)*.35);kc.scale(z,z);boneco(0,0,c,s,0,kc);kc.restore()});
 kc.save();kc.translate(W*.5,H*.86-20*2.2+Math.sin(t*2)*2);kc.scale(2.2,2.2);boneco(0,0,cor,skin,0,kc);kc.restore();
 kc.fillStyle='#fff';kc.font='bold 13px system-ui';kc.textAlign='center';kc.fillText($('nome').value.trim()||'Você',W*.5,H*.97);
}
function boneco(x,y,c,v,anda,cx=ctxJogo){
 const s=v&15,roupa=(v>>4)&15;
 if(v&256){cx.fillStyle='#59627f';cx.fillRect(x-24,y-12,9,22)}
 if(v>>11&3){cx.fillStyle=['#7ef0c8','#ffd84d','#ff5d8f'][(v>>11&3)-1];cx.beginPath();cx.arc(x+27,y+10+Math.sin(performance.now()/200)*2,7,0,7);cx.fill()}
 cx.save();cx.translate(x,y);const b=anda?Math.sin(performance.now()/90)*3:0;
 const forma=(x,y,w,h,r,cor)=>{cx.beginPath();cx.roundRect(x,y,w,h,r);cx.fillStyle=cor;cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#0b0d17';cx.stroke()};
 cx.fillStyle='#0004';cx.beginPath();cx.ellipse(0,21,17,5,0,0,7);cx.fill();
 forma(-12,11+b,9,10,3,'#3a3f5c');forma(3,11-b,9,10,3,'#3a3f5c');
 forma(-22,-2-b,8,15,4,CORES[c]);forma(14,-2+b,8,15,4,CORES[c]);
 forma(-16,-18,32,32,10,CORES[c]);
 cx.fillStyle='#0003';cx.beginPath();cx.roundRect(-14,5,28,8,[0,0,8,8]);cx.fill();
 cx.fillStyle='#fff6';cx.beginPath();cx.roundRect(-11,-16,13,3,2);cx.fill();
 forma(-12,-12,24,15,6,'#14172b');
 const pisca=(performance.now()+c*437)%3200<130?1:6;cx.fillStyle='#7ef0c8';cx.fillRect(-7,-7.5-pisca/6,4,pisca);cx.fillRect(3,-7.5-pisca/6,4,pisca);
 cx.fillStyle='#fff8';cx.beginPath();cx.arc(0,8,2.5,0,7);cx.fill();
 const ret=(cor,...q)=>{cx.fillStyle=cor;cx.fillRect(...q)},pol=(cor,...p)=>{cx.fillStyle=cor;cx.beginPath();cx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)cx.lineTo(p[i],p[i+1]);cx.closePath();cx.fill()};
 if(roupa===1)pol('#d62839',-3,4,3,4,5,13,0,17,-5,13);
 if(roupa===2){ret('#f4f4f4',-15,3,11,11);ret('#f4f4f4',4,3,11,11);ret('#4cc9f0',7,6,5,3)}
 if(roupa===3){ret('#3a6ea5',-14,6,28,8);ret('#3a6ea5',-11,2,4,5);ret('#3a6ea5',7,2,4,5);ret('#ffd84d',-10,6,3,3);ret('#ffd84d',7,6,3,3)}
 if(roupa===4){pol('#8e24aa',-16,0,-26,20,-14,16);pol('#8e24aa',16,0,26,20,14,16);ret('#ffd84d',-15,3,30,3)}
 if(roupa===5){ret('#ff7043',-16,2,32,6);ret('#ff7043',6,6,7,12)}
 if(roupa===6){pol('#e53935',-16,1,-25,19,-13,15);pol('#ffd84d',0,3,8,8,0,14,-8,8)}
 if(roupa===7){ret('#111',-15,5,30,9);pol('#eee',-4,7,4,7,0,12);ret('#c9a227',-15,4,30,2)}
 if(roupa===8){ret('#1c1f2e',-15,3,30,11);pol('#fff',-6,3,6,3,0,12);ret('#d62839',-1,5,2,7)}
 if(roupa===9){for(let i=0;i<3;i++)ret('#fff',-15,3+i*4,30,2)}
 if(s===7){ret('#2563eb',-12,-25,24,8);ret('#2563eb',6,-19,15,4)}
 if(s===8){ret('#fff',-11,-27,22,10);for(const x of [-8,0,8]){cx.fillStyle='#fff';cx.beginPath();cx.arc(x,-29,7,0,7);cx.fill()}}
 if(s===9){pol('#5e35b1',-17,-17,17,-17,3,-42);ret('#ffd84d',-3,-27,5,5)}
 if(s===10){pol('#ff4fa0',0,-20,-13,-28,-13,-14);pol('#ff4fa0',0,-20,13,-28,13,-14)}
 if(s===11){pol('#e53935',-14,-15,-17,-30,-5,-18);pol('#e53935',14,-15,17,-30,5,-18)}
 if(s===12){cx.strokeStyle='#ffd84d';cx.lineWidth=2;for(const x of [-6,6]){cx.beginPath();cx.arc(x,-5,6,0,7);cx.stroke()}ret('#ffd84d',-1,-6,2,2)}
 if(s===13){cx.fillStyle='#bfe9ff44';cx.strokeStyle='#e8f6ff';cx.lineWidth=2.5;cx.beginPath();cx.arc(0,-7,21,0,7);cx.fill();cx.stroke()}
 cx.fillStyle='#ffd84d';cx.strokeStyle='#ffd84d';cx.lineWidth=3;cx.beginPath();
 if(s===1){cx.moveTo(0,-18);cx.lineTo(0,-28);cx.stroke();cx.beginPath();cx.arc(0,-30,4,0,7);cx.fill()}
 if(s===2){cx.fillStyle='#111';cx.fillRect(-15,-22,30,5);cx.fillRect(-9,-36,18,15)}
 if(s===3){cx.moveTo(-12,-18);cx.lineTo(-12,-31);cx.lineTo(-5,-23);cx.lineTo(0,-33);cx.lineTo(5,-23);cx.lineTo(12,-31);cx.lineTo(12,-18);cx.fill()}
 if(s===4){cx.strokeStyle='#ddd';cx.arc(0,-6,19,Math.PI,0);cx.stroke();cx.fillStyle='#ddd';cx.fillRect(-21,-10,6,12);cx.fillRect(15,-10,6,12)}
 if(s===5){cx.fillStyle='#4caf50';cx.fillRect(-1,-27,3,10);cx.ellipse(6,-28,7,4,-.5,0,7);cx.fill()}
 if(s===6){cx.fillStyle='#ff4fa0';cx.moveTo(-9,-18);cx.lineTo(0,-38);cx.lineTo(9,-18);cx.fill()}
 cx.restore();
}
function estacao(x,y,tipo,minha){
 const q=(cor,a,b,w,h,rr=3)=>{cx.fillStyle=cor;cx.beginPath();cx.roundRect(x+a,y+b,w,h,rr);cx.fill()},bola=(cor,a,b,raio)=>{cx.fillStyle=cor;cx.beginPath();cx.arc(x+a,y+b,raio,0,7);cx.fill()},luz=performance.now()/300|0;
 if(minha){cx.globalAlpha=.25+.15*Math.sin(performance.now()/200);bola('#ffd84d',0,0,40);cx.globalAlpha=1}
 q('#0005',-28,16,56,10,5);q('#59627f',-26,-22,52,40,6);q('#8a93b8',-26,-22,52,7,6);q('#161a2b',-22,-13,44,27);
 for(const a of [-22,20])bola('#cfd6e6',a+1,-18.5,1.8);
 if(tipo===0){['#ff5d8f','#4cc9f0','#ffd166','#80ed99'].forEach((c,i)=>{cx.strokeStyle=c;cx.lineWidth=3;cx.beginPath();cx.moveTo(x-19,y-9+i*6);cx.bezierCurveTo(x-5,y-9+i*6,x+5,y+9-i*6,x+19,y+9-i*6);cx.stroke()})}
 else if(tipo===1){['#ff5d8f','#4cc9f0','#ffd166','#80ed99'].forEach((c,i)=>{cx.globalAlpha=luz%4===i?1:.35;q(c,-18+(i%2)*19,-10+(i/2|0)*12,17,10)});cx.globalAlpha=1}
 else if(tipo===2){q('#0f4c5c',-19,-10,38,21);q('#7ef0c8',-14,3,28,4,2);q('#7ef0c8',-14,3,(luz%8)*4,4,2);q('#fff',-2,-8,4,6,1);cx.fillStyle='#fff';cx.beginPath();cx.moveTo(x-6,y-3);cx.lineTo(x+6,y-3);cx.lineTo(x,y+2);cx.fill()}
 else if(tipo===3){for(let i=0;i<9;i++)q(i===luz%9?'#ffd84d':'#cfd6e6',-13+(i%3)*9,-11+(i/3|0)*8,7,6,1)}
 else{cx.strokeStyle='#cfd6e6';cx.lineWidth=3;cx.beginPath();cx.arc(x-3,y-3,10,.3,3.4);cx.moveTo(x-6,y+6);cx.lineTo(x-6,y+12);cx.stroke();bola('#ff8c42',2,-4,3);cx.lineWidth=1.5;cx.beginPath();cx.arc(x+4,y-4,8+luz%3*4,-.8,.5);cx.stroke()}
 if(minha){q('#ffd84d',-7,-44,14,18,4);q('#161a2b',-2,-41,4,8,1);q('#161a2b',-2,-31,4,3,1)}
}
function desenha(){
 const W=cv.width=innerWidth,H=cv.height=innerHeight;
 if(!G||!eu){if(atual!=='lobby')window.visao3D?.esconde();return}
 if(window.visao3D){const m=MAPAS[G.mapa],visao=eu.imp?330*G.r.vi:(G.sab?.tipo==='luz'?110:250)*G.r.vt;window.visao3D.desenha({G,eu,pos,vis,m,meuId,visao,andando,cores:CORES,cx,W,H});return}
 const m=MAPAS[G.mapa],z=Math.max(.7,Math.min(1.3,Math.min(W,H)/480));
 cx.translate(W/2,H/2);cx.scale(z,z);cx.translate(-pos.x,-pos.y);
 cx.fillStyle='#8a93b8';for(const a of m.areas)cx.fillRect(a.x-6,a.y-6,a.w+12,a.h+12);
 cx.fillStyle=m.piso;for(const a of m.areas)cx.fillRect(a.x,a.y,a.w,a.h);
 cx.textAlign='center';cx.font='bold 20px system-ui';cx.fillStyle='#ffffff55';for(const s of m.salas)cx.fillText(s.n,s.x+s.w/2,s.y+28);
 for(const [x,y,g] of m.dutos){cx.fillStyle='#1b1d2a';cx.beginPath();cx.arc(x,y,24,0,7);cx.fill();cx.strokeStyle=g?'#c77b3c':'#9aa4b5';cx.lineWidth=7;cx.stroke();cx.lineWidth=2;for(let i=-10;i<=10;i+=10){cx.beginPath();cx.moveTo(x-14,y+i);cx.lineTo(x+14,y+i);cx.stroke()}}
 m.tarefas.forEach(([x,y],i)=>{const minha=!eu.imp&&eu.tar.includes(i)&&!eu.feitas.includes(i);estacao(x,y,m.tarefas[i][2],minha)});
 cx.fillStyle='#e5484d';cx.beginPath();cx.arc(...m.botao,18,0,7);cx.fill();
 for(const [k,[x,y]] of Object.entries(m.paineis)){cx.fillStyle=G.sab?.tipo===k&&performance.now()%600<300?'#ff5252':'#2a2f45';cx.fillRect(x-18,y-18,36,36);cx.font='20px system-ui';cx.fillStyle='#fff';cx.fillText(k==='o2'?'O₂':k==='com'?'📡':k==='luz'?'💡':'☢',x,y+7)}
 for(const c of G.corpos){cx.save();cx.translate(c.x,c.y);cx.rotate(1.57);boneco(0,0,c.c,0);cx.restore();cx.fillStyle='#fff';cx.fillText('✖',c.x,c.y+6)}
 const visao0=0;
 for(const i in G.portas||{}){const q=m.salas[i];cx.fillStyle='#ff8c42';
  for(const c of m.cor){const x1=Math.max(q.x,c.x),x2=Math.min(q.x+q.w,c.x+c.w),y1=Math.max(q.y,c.y),y2=Math.min(q.y+q.h,c.y+c.h);if(x2<x1||y2<y1)continue;
   for(const x of [q.x,q.x+q.w])if(c.x<=x&&c.x+c.w>=x&&y2>y1)cx.fillRect(x-6,y1,12,y2-y1);
   for(const y of [q.y,q.y+q.h])if(c.y<=y&&c.y+c.h>=y&&x2>x1)cx.fillRect(x1,y-6,x2-x1,12)}}
 const visao=eu.imp?330*G.r.vi:(G.sab?.tipo==='luz'?110:250)*G.r.vt;
 cx.font='12px system-ui';
 for(const [x,y] of m.tele){cx.strokeStyle='#b388ff';cx.lineWidth=5;cx.beginPath();cx.arc(x,y,24,0,7);cx.stroke()}
 cx.strokeStyle='#7ef0c8';cx.strokeRect(m.scan[0]-22,m.scan[1]-22,44,44);
 {const [x,y]=m.camera;cx.fillStyle='#2a2f45';cx.fillRect(x-18,y-18,36,36);cx.font='20px system-ui';cx.fillStyle='#fff';cx.fillText('📹',x,y+7);cx.font='12px system-ui'}
 for(const p of G.P){
  if(p.vent>=0||(!p.vivo&&(eu.vivo||p.id!==meuId)))continue;
  const meu=p.id===meuId,v=vis[p.id]||(vis[p.id]={x:p.x,y:p.y});
  const tx=meu?pos.x:p.x,ty=meu?pos.y:p.y,anda=Math.hypot(tx-v.x,ty-v.y)>1;
  if(meu||Math.hypot(tx-v.x,ty-v.y)>120){v.x=tx;v.y=ty}else{v.x+=(tx-v.x)*.3;v.y+=(ty-v.y)*.3}
  if(!meu&&eu.vivo&&Math.hypot(v.x-pos.x,v.y-pos.y)>visao)continue;
  cx.globalAlpha=p.vivo?1:.45;if(p.esc>0&&!eu.vivo){cx.strokeStyle='#7ef0c8';cx.lineWidth=3;cx.beginPath();cx.arc(v.x,v.y,28,0,7);cx.stroke()}boneco(v.x,v.y,visual(G,p).c,visual(G,p).s,anda&&!meu||meu&&andando);
  cx.fillStyle=eu.imp&&p.imp?'#ff6b6b':'#fff';cx.fillText(visual(G,p).nome,v.x,v.y+34);cx.globalAlpha=1;
 }
 cx.setTransform(1,0,0,1,0,0);
 if(eu.vivo){const g=cx.createRadialGradient(W/2,H/2,visao*z*.6,W/2,H/2,visao*z);g.addColorStop(0,'#0000');g.addColorStop(1,'#000e');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
}
let ant=performance.now(),andando=false;
function hud(){
 const t=G.P.filter(p=>!p.imp),tot=t.reduce((s,p)=>s+p.tar.length,0),f=t.reduce((s,p)=>s+p.feitas.length,0);
 $('barra').firstChild.style.width=(tot?f/tot*100:0)+'%';
 $('papel').textContent=(eu.imp?'IMPOSTOR':'TRIPULANTE')+(eu.vivo?'':' (fantasma)')+(eu.vent>=0?' • no tubo: toque na tela para trocar':'');
 const m=MAPAS[G.mapa],nomeSala=(x,y)=>m.salas.find(s=>x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h)?.n;
 $('lista').textContent=eu.imp?'Elimine a tripulação sem ser visto.':eu.tar.map(i=>(eu.feitas.includes(i)?'✔ ':'• ')+TAREFAS[m.tarefas[i][2]]+' — '+nomeSala(...m.tarefas[i])).join('\n');
 $('bUsar').disabled=!extraPerto()&&!cameraPerto()&&!painelPerto()&&tarefaPerto()===undefined&&!(eu.vivo&&eu.botao>0&&Math.hypot(pos.x-m.botao[0],pos.y-m.botao[1])<90);
 $('bSab').style.display=eu.imp?'block':'none';
 const anjo=!eu.vivo&&!eu.imp;$('bEsc').style.display=anjo?'block':'none';$('bEsc').disabled=eu.gcd>0;$('bEsc').textContent=eu.gcd>0?'Escudo '+Math.ceil(eu.gcd):'🛡️ Proteger';
 for(const b of botoesSab)b.disabled=b.dataset.tipo==='porta'?G.portacd>0:!!G.sab||G.sabcd>0;
 $('tempoS').textContent='Portas: '+(G.portacd>0?Math.ceil(G.portacd)+'s':'prontas')+' • Luzes e reator: '+(G.sab?'em andamento':G.sabcd>0?Math.ceil(G.sabcd)+'s':'prontos');
 if(eu.func)$('papel').textContent+=' • '+FUNCOES[eu.func];
 if(G.sab){const tp=G.sab.tipo,onde=nomeSala(...m.paineis[tp]);$('papel').textContent+=' • ⚠ '+({luz:'Luzes apagadas',reator:'REATOR '+Math.ceil(G.sab.t)+'s',o2:'OXIGÊNIO '+Math.ceil(G.sab.t)+'s',com:'Sem comunicação'})[tp]+': conserte em '+onde;if(tp==='com'&&!eu.imp){$('lista').textContent='??? tarefas fora do ar';$('barra').firstChild.style.width='0'}}
 const bf=$('bFunc'),temF=eu.vivo&&(eu.func==='medico'||eu.func==='metamorfo');bf.style.display=temF?'block':'none';
 if(temF){const med=eu.func==='medico';bf.disabled=med?!!eu.usou:eu.mcd>0;bf.textContent=med?'💉 Proteger':eu.mcd>0?'Copiar '+Math.ceil(eu.mcd):'🎭 Copiar'}
 if(eu.rec&&eu.rec[0]!==ultRec){ultRec=eu.rec[0];aviso(eu.rec[1],5000)}
 $('bRep').disabled=!eu.vivo||!G.corpos.some(c=>Math.hypot(c.x-pos.x,c.y-pos.y)<120);
 $('bKill').style.visibility=$('bVent').style.visibility=eu.imp&&eu.vivo?'visible':'hidden';
 $('bKill').disabled=eu.cd>0||eu.vent>=0||!alvo();$('bKill').textContent=eu.cd>0?'Espere '+Math.ceil(eu.cd):'Eliminar (Q)';
 $('bVent').disabled=eu.vent<0&&!m.dutos.some(d=>Math.hypot(pos.x-d[0],pos.y-d[1])<70);
 $('bVent').textContent=eu.vent>=0?'Sair':'Tubo (V)';
}
let mudo=false;try{mudo=localStorage.getItem('mudo')==='1'}catch(e){}
let bip=null,antes={},passoT=0,sireneT=0;
addEventListener('pointerdown',()=>{try{bip=bip||new (window.AudioContext||window.webkitAudioContext)();bip.resume()}catch(e){}});
function nota(f,dur,vol=.12,tipo='square',atraso=0,fim=f){
 if(mudo||!bip)return;const t=bip.currentTime+atraso,o=bip.createOscillator(),g=bip.createGain();
 o.type=tipo;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(fim,t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(bip.destination);o.start(t);o.stop(t+dur);
}
const bSom=document.createElement('button');bSom.id='bSom';bSom.textContent=mudo?'🔕':'🎵';
bSom.onclick=()=>{mudo=!mudo;bSom.textContent=mudo?'🔕':'🎵';try{localStorage.setItem('mudo',mudo?'1':'0')}catch(e){}};
document.body.append(bSom);
const setas=document.createElement('div');setas.id='setas';document.body.append(setas);
function efeitos(agora){
 const a={fase:G.fase,vivo:eu.vivo,f:eu.feitas.length,sab:G.sab?.tipo||'',corpos:G.corpos.length};
 if(antes.fase){
  if(a.f>antes.f){nota(660,.12,.12,'sine');nota(990,.2,.12,'sine',.11)}
  if(a.fase==='reuniao'&&antes.fase!=='reuniao'){for(let i=0;i<3;i++)nota(520,.18,.14,'square',i*.24,780);navigator.vibrate?.(200)}
  if(antes.vivo&&!a.vivo&&a.fase==='jogo'){nota(300,.7,.2,'sawtooth',0,50);navigator.vibrate?.([120,60,250])}
  else if(a.corpos>antes.corpos&&G.corpos.some(c=>Math.hypot(c.x-pos.x,c.y-pos.y)<150))nota(220,.3,.18,'sawtooth',0,60);
 }
 antes=a;
 if(a.fase==='jogo'&&(a.sab==='reator'||a.sab==='o2')&&agora>sireneT){sireneT=agora+1400;nota(440,.5,.07,'sawtooth',0,880)}
 if(andando&&eu.vivo&&eu.vent<0&&agora>passoT){passoT=agora+290;nota(110+Math.random()*30,.06,.05,'triangle',0,60)}
 // setas na borda apontando para o que falta fazer
 const m=MAPAS[G.mapa];let alvos=[];
 if(a.fase==='jogo'&&atual===''&&!eu.imp){
  if(a.sab&&eu.vivo)alvos=[[...m.paineis[a.sab],'#ff5252']];
  if(a.sab!=='com')alvos.push(...eu.tar.filter(i=>!eu.feitas.includes(i)).map(i=>[m.tarefas[i][0],m.tarefas[i][1],'#ffd84d']));
 }
 while(setas.children.length<alvos.length){const s=document.createElement('i');s.textContent='➤';setas.append(s)}
 const g=window.camGiro||0,R=Math.min(innerWidth,innerHeight)*.34;
 [...setas.children].forEach((s,i)=>{const t=alvos[i];if(!t||Math.hypot(t[0]-pos.x,t[1]-pos.y)<190){s.style.display='none';return}
  const wx=t[0]-pos.x,wy=t[1]-pos.y,ang=Math.atan2(wx*Math.sin(g)+wy*Math.cos(g),wx*Math.cos(g)-wy*Math.sin(g));
  s.style.display='block';s.style.color=t[2];s.style.transform=`translate(${innerWidth/2+Math.cos(ang)*R}px,${innerHeight/2+Math.sin(ang)*R}px) translate(-50%,-50%) rotate(${ang}rad)`});
}
const acuso=document.createElement('select');acuso.id='frases';acuso.setAttribute('aria-label','Frases rápidas');
acuso.onchange=()=>{if(acuso.value)faz('fala',acuso.value);acuso.value=''};$('falar').prepend(acuso);
function opcoesAcuso(){
 const outros=G.P.filter(p=>p.vivo&&p.id!==meuId),k=outros.map(p=>p.id).join();
 if(acuso.dataset.k===k)return;acuso.dataset.k=k;acuso.textContent='';
 const frases=['Onde vocês estavam?','Quem vocês suspeitam?','Eu estava fazendo tarefas','Vamos pular'];
 for(const [v,t] of [['','💬'],...frases.map(f=>[f,f]),...outros.map(p=>['Foi o '+NCOR[p.c],'Acusar '+p.nome+' ('+NCOR[p.c]+')'])]){const o=document.createElement('option');o.value=v;o.textContent=t;acuso.append(o)}
}
const imp={x:0,y:0};
function anda(dx,dy){
 const m=MAPAS[G.mapa];if(!eu.vivo){pos.x+=dx;pos.y+=dy;return}
 const pode=(x,y)=>livre(m,x,y)&&!trancado(G,pos,{x,y});
 const okx=pode(pos.x+dx,pos.y),oky=pode(pos.x,pos.y+dy);
 if(okx)pos.x+=dx;else imp.x*=.5;
 if(pode(pos.x,pos.y+dy))pos.y+=dy;else imp.y*=.5;
 // bateu numa quina: escorrega para o lado até entrar na porta
 const eixoX=Math.abs(dx)>Math.abs(dy);
 if(eixoX?!okx:!oky)for(let o=4;o<=28;o+=4)for(const s of [-1,1]){
  if(eixoX?pode(pos.x+dx,pos.y+s*o):pode(pos.x+s*o,pos.y+dy)){const p=Math.min(o,Math.abs(eixoX?dx:dy));
   if(eixoX&&pode(pos.x,pos.y+s*p))pos.y+=s*p;else if(!eixoX&&pode(pos.x+s*p,pos.y))pos.x+=s*p;return}}
}
function quadro(){
 $('bQuit').style.display=G?'block':'none';
 const agora=performance.now(),dt=Math.min(.1,(agora-ant)/1000);ant=agora;
 if(G&&anfitriao)passo(G,dt);
 rede(agora);
 if(G){
  eu=acha(G,meuId);window.vivoAgora=eu.vivo;
  if(G.ep!==ultEp||eu.vent>=0){imp.x=imp.y=0;ultEp=G.ep;pos.x=eu.x;pos.y=eu.y}
  andando=false;
  efeitos(agora);
  if(G.fase==='revela'){telaRevela()}else if(G.fase==='jogo'){
   if(['reuniao','fim','revela','ejecao'].includes(atual))vai('');
   if(atual==='camera'){telaCameras();hud()}
   if(atual==='sabota')hud();
   if(atual===''&&eu.vent<0){
    let x=joy.x+(tec.d||tec.arrowright||0)-(tec.a||tec.arrowleft||0),y=joy.y+(tec.s||tec.arrowdown||0)-(tec.w||tec.arrowup||0);
    const g=window.camGiro||0;[x,y]=[x*Math.cos(g)+y*Math.sin(g),y*Math.cos(g)-x*Math.sin(g)];
    const d=Math.hypot(x,y);if(d<=.1)x=y=0;else if(d>1){x/=d;y/=d}
    const a=Math.min(1,dt*14);imp.x+=(x-imp.x)*a;imp.y+=(y-imp.y)*a;andando=d>.1;
    if(Math.hypot(imp.x,imp.y)>.03)anda(imp.x*VEL*G.r.vel*dt,imp.y*VEL*G.r.vel*dt);
   }else imp.x=imp.y=0;
   if(anfitriao){eu.x=pos.x;eu.y=pos.y}
   hud();
  }else if(G.fase==='fim'){
   fechaTarefa();if(!fimContado){fimContado=true;window.fimPartida?.({venceu:(G.venc==='Impostores')===eu.imp,imp:eu.imp,mapa:MAPAS[G.mapa].nome,todas:!eu.imp&&eu.feitas.length===eu.tar.length})}vai('fim');$('titF').textContent='Vitória: '+G.venc+((G.venc==='Impostores')===eu.imp?' 🎉':' 😢');
   $('impostores').textContent='Impostores: '+G.P.filter(p=>p.imp).map(p=>p.nome).join(', ');
  }else if(G.fase==='resultado'&&G.expulso){cenaEjecao()}else{fechaTarefa();if(atual!=='reuniao'){chave='';ultChat=''}vai('reuniao');telaReuniao()}
 }
 menuAnimado();hangar();desenha();requestAnimationFrame(quadro);
}
quadro();
}
