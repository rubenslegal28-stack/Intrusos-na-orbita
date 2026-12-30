'use strict';
// Progressão, loja, conquistas e histórico (salvos neste aparelho)
(()=>{
let d={xp:0,moedas:0,itens:[],vit:0,der:0,imp:0,hist:[],conq:[]};
try{Object.assign(d,JSON.parse(localStorage.getItem('intruso_prog'))||{})}catch(e){}
const salva=()=>{try{localStorage.setItem('intruso_prog',JSON.stringify(d))}catch(e){}};
window.temItem=k=>d.itens.includes(k);
const nivel=()=>Math.floor(Math.sqrt(d.xp/100))+1;
const CONQ=[['1ª vitória',()=>d.vit>=1],['Impostor vitorioso',()=>d.imp>=1],['5 partidas',()=>d.vit+d.der>=5],['10 vitórias',()=>d.vit>=10],['Nível 5',()=>nivel()>=5],['Todas as tarefas',p=>p?.todas]];
// [id, nome, preço, campo do visual: deslocamento e máscara, valor]
const LOJA=[['cor10','Robô dourado',200,'cor',10],['cor11','Robô alienígena',200,'cor',11],['cor12','Robô espacial',200,'cor',12],
 ['mochila','Mochila',80,[8,1],1],['r1','Rastro azul',120,[9,3],1],['r2','Rastro rosa',120,[9,3],2],['r3','Rastro dourado',150,[9,3],3],
 ['p1','Mascote menta',150,[11,3],1],['p2','Mascote amarelo',150,[11,3],2],['p3','Mascote rosa',150,[11,3],3]];
const tela=document.createElement('div');tela.className='tela';tela.id='prog';tela.style.zIndex=12;document.body.append(tela);
const el=(tag,txt,pai=tela)=>{const e=document.createElement(tag);e.textContent=txt;pai.append(e);return e};
function usando(i){const {cor,skin}=window.perfilJogo.get();return i[3]==='cor'?cor===i[4]:((skin>>i[3][0])&i[3][1])===i[4]}
function equipa(i){let {cor,skin}=window.perfilJogo.get();const tira=usando(i);
 if(i[3]==='cor')cor=tira?0:i[4];else{const [b,m]=i[3];skin=(skin&~(m<<b))|((tira?0:i[4])<<b)}window.perfilJogo.set(cor,skin)}
function pinta(){
 tela.textContent='';const c=el('div','');c.className='caixa';
 el('button','✕ Fechar',c).onclick=()=>tela.style.display='none';
 el('h3','Nível '+nivel()+' • '+d.xp+' XP • 🪙 '+d.moedas,c);
 el('div',d.vit+' vitórias • '+d.der+' derrotas • '+d.imp+' vitórias como impostor',c);
 el('h3','🛒 Loja',c);
 for(const i of LOJA){const tem=window.temItem(i[0]),b=el('button',i[1]+' — '+(!tem?'🪙 '+i[2]:usando(i)?'✔ em uso':'usar'),c);b.disabled=!tem&&d.moedas<i[2];
  b.onclick=()=>{if(!tem){d.moedas-=i[2];d.itens.push(i[0]);salva()}equipa(i);pinta()}}
 el('h3','🏆 Conquistas',c);for(const [n] of CONQ)el('div',(d.conq.includes(n)?'✅ ':'🔒 ')+n,c);
 el('h3','📜 Últimas partidas',c);if(!d.hist.length)el('div','Nenhuma ainda.',c);for(const t of d.hist)el('div',t,c);
}
window.fimPartida=p=>{
 d.xp+=p.venceu?100:40;d.moedas+=p.venceu?30:10;if(p.venceu){d.vit++;if(p.imp)d.imp++}else d.der++;
 d.hist.unshift((p.venceu?'Vitória':'Derrota')+' • '+(p.imp?'Impostor':'Tripulante')+' • '+p.mapa);d.hist.length=Math.min(d.hist.length,10);
 for(const [n,ok] of CONQ)if(!d.conq.includes(n)&&ok(p))d.conq.push(n);salva();
};
const b=document.createElement('button');b.textContent='🏆 Progresso e loja';b.onclick=()=>{pinta();tela.style.display='block'};
document.querySelector('#menu nav').append(b);
if(window.perfilJogo)window.perfilJogo.set(window.perfilJogo.get().cor,window.perfilJogo.get().skin);
})();
