'use strict';
// Chat de voz: o que você fala vira mensagem; os personagens respondem em voz alta
(()=>{
const el=id=>document.getElementById(id);
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition,fala=window.speechSynthesis;
const barra=document.createElement('div');
barra.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:10;display:none;flex-direction:column;align-items:center;gap:4px;pointer-events:none';
barra.innerHTML='<div style="display:flex;gap:6px;pointer-events:auto"><button id="bMic" aria-label="Falar">🎤 Falar</button><button id="bSom" aria-label="Voz dos personagens">🔊</button></div><small id="vozStatus" style="background:#000c;border-radius:8px;padding:2px 8px;max-width:80vw;text-align:center"></small>';
document.body.append(barra);
let tStatus;const status=t=>{const s=el('vozStatus');s.textContent=t;s.style.display=t?'block':'none';clearTimeout(tStatus);if(t)tStatus=setTimeout(()=>status(''),6000)};status('');
const visivel=id=>el(id).style.display==='block';
const onde=()=>visivel('lobby')?['msgL','formL']:visivel('reuniao')&&el('falar').style.display!=='none'?['msg','falar']:null;
/* ouvir */
let rec=null;
el('bMic').onclick=()=>{
 if(rec){rec.stop();return}
 if(!Rec){status('Este navegador não reconhece voz. Tente o Chrome ou digite a mensagem.');return}
 fala?.cancel();
 const destino=onde();if(!destino)return;
 rec=new Rec();rec.lang='pt-BR';rec.interimResults=true;rec.maxAlternatives=1;
 el('bMic').textContent='⏹ Ouvindo...';
 let final='';
 rec.onresult=e=>{let parcial='';final='';for(const r of e.results){if(r.isFinal)final+=r[0].transcript;else parcial+=r[0].transcript}status(final||parcial)};
 rec.onerror=e=>status({'not-allowed':'Microfone bloqueado ou indisponível aqui. Libere a permissão ou digite.','service-not-allowed':'Reconhecimento de voz indisponível aqui. Digite a mensagem.','audio-capture':'Nenhum microfone encontrado.',network:'O navegador não conseguiu usar o reconhecimento de voz. Tente o Chrome.','no-speech':'Não ouvi nada. Toque e fale de novo.'}[e.error]||'Não consegui ouvir. Tente de novo.');
 rec.onend=()=>{rec=null;el('bMic').textContent='🎤 Falar';const d=onde();if(final.trim()&&d&&d[1]===destino[1]){el(d[0]).value=final.trim().slice(0,80);el(d[1]).requestSubmit()}};
 try{rec.start()}catch(e){rec=null;el('bMic').textContent='🎤 Falar';status('Não foi possível ligar o microfone.')}
};
/* responder em voz alta: cada personagem tem tom e velocidade próprios */
const VOZES={Pixel:[1.7,1.1],'Faísca':[1.4,1.25],Nimbo:[.6,.9],Tuca:[1.15,1],Bolha:[1.9,.95],Zinco:[.35,1],Lume:[1.3,.85],Quark:[.8,1.2],Mel:[1.55,1],Cacto:[.5,1.1]};
let som=!!fala,ditas=new Set(),lista=[];
const carrega=()=>{const v=fala?.getVoices()||[];lista=v.filter(x=>x.lang.toLowerCase().startsWith('pt'))};
carrega();fala?.addEventListener?.('voiceschanged',carrega);
el('bSom').onclick=()=>{if(!fala){status('Este aparelho não tem leitura em voz alta.');return}som=!som;el('bSom').textContent=som?'🔊':'🔇';if(!som)fala.cancel()};
if(!fala)el('bSom').textContent='🔇';
addEventListener('pointerdown',()=>{if(fala){const u=new SpeechSynthesisUtterance(' ');u.volume=0;fala.speak(u)}},{once:true,capture:true}); // libera o áudio no celular
function diz(nome,texto){
 if(!som||rec)return;
 const nomes=Object.keys(VOZES);let i=nomes.indexOf(nome);if(i<0)i=[...nome].reduce((a,c)=>a+c.charCodeAt(0),0)%nomes.length;
 const [tom,ritmo]=VOZES[nomes[i]],u=new SpeechSynthesisUtterance(texto);
 u.lang='pt-BR';u.pitch=tom;u.rate=ritmo;if(lista.length)u.voice=lista[i%lista.length];fala.speak(u);
}
for(const id of ['chat','chatL'])new MutationObserver(()=>{
 const eu=el('nome').value.trim().slice(0,10)||'Você';
 for(const d of el(id).children){const t=d.textContent,i=t.indexOf(': ');if(i<0||ditas.has(id+t))continue;ditas.add(id+t);const nome=t.slice(0,i);if(nome!==eu)diz(nome,t.slice(i+2))}
}).observe(el(id),{childList:true});
let antes=null;
setInterval(()=>{const d=onde()?.[1]||null;barra.style.display=d&&!window.salaVoz?'flex':'none';
 if(d!==antes){if(antes){fala?.cancel();rec?.abort();if(antes==='falar')for(const k of [...ditas])if(k.startsWith('chat')&&!k.startsWith('chatL'))ditas.delete(k)}antes=d}},300);
})();
