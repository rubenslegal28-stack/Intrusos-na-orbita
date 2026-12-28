'use strict';
// Voz ao vivo entre amigos (WebRTC). Liga só no lobby, na reunião e no fim; eliminado não é ouvido.
(()=>{
let sala=null,mic=null;const pares=new Map();
const b=document.createElement('button');b.style.cssText='position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:11;display:none;white-space:nowrap';document.body.append(b);
const aberto=()=>['lobby','fim'].some(i=>document.getElementById(i).style.display==='block')||document.getElementById('reuniao').style.display==='block'&&window.vivoAgora!==false;
function ajusta(){
 const pode=aberto();if(mic)mic.getAudioTracks()[0].enabled=pode;
 const n=[...pares.values()].filter(p=>p.pc.connectionState==='connected').length;
 b.textContent=!mic?'🎙️ Ligar voz':pode?'🟢 Voz ligada ('+n+') • tocar desliga':'🔇 Mudo agora';
 b.style.background=mic&&pode?'#2a9d78':'';
}
const faixa=()=>mic?mic.getAudioTracks()[0]:null;
function par(id){
 let p=pares.get(id);if(p)return p;
 const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}),audio=new Audio();audio.autoplay=true;audio.setAttribute('playsinline','');
 p={pc,audio,fila:Promise.resolve(),gelo:[]};pares.set(id,p);const s=sala;
 pc.onicecandidate=e=>{if(e.candidate)s.sinal(id,{gelo:e.candidate})};
 pc.ontrack=e=>{audio.srcObject=e.streams[0]||new MediaStream([e.track]);audio.play().catch(()=>{})};
 return p;
}
async function chama(id){
 const p=par(id),t=p.pc.addTransceiver('audio',{direction:'sendrecv'});await t.sender.replaceTrack(faixa());
 await p.pc.setLocalDescription(await p.pc.createOffer());sala.sinal(id,{desc:p.pc.localDescription});
}
function recebe(de,m){
 const p=par(de),s=sala;
 p.fila=p.fila.then(async()=>{const pc=p.pc;
  if(m.desc){await pc.setRemoteDescription(m.desc);
   if(m.desc.type==='offer'){const t=pc.getTransceivers()[0];t.direction='sendrecv';await t.sender.replaceTrack(faixa());await pc.setLocalDescription(await pc.createAnswer());s.sinal(de,{desc:pc.localDescription})}
   for(const c of p.gelo.splice(0))await pc.addIceCandidate(c);
  }else if(m.gelo){if(pc.remoteDescription)await pc.addIceCandidate(m.gelo);else p.gelo.push(m.gelo)}
 }).catch(()=>{});
}
function fecha(id){const p=pares.get(id);if(p){p.pc.close();p.audio.srcObject=null;pares.delete(id)}}
function desliga(){mic?.getTracks().forEach(t=>t.stop());mic=null;for(const p of pares.values())p.pc.getTransceivers()[0]?.sender.replaceTrack(null)}
b.onclick=async()=>{
 for(const p of pares.values())p.audio.play().catch(()=>{});
 if(mic){desliga();return ajusta()}
 try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
 catch(e){b.textContent='Permita o microfone no navegador';return}
 ajusta();for(const p of pares.values())await p.pc.getTransceivers()[0]?.sender.replaceTrack(faixa());
};
addEventListener('pointerdown',()=>{for(const p of pares.values())if(p.audio.paused&&p.audio.srcObject)p.audio.play().catch(()=>{})},true);
setInterval(()=>{
 const atual=window.salaVoz||null;
 if(atual!==sala){desliga();for(const id of [...pares.keys()])fecha(id);sala=atual;if(sala)sala.aoSinal=recebe}
 b.style.display=sala?'block':'none';if(!sala)return;
 const ids=new Set(sala.peers().filter(q=>!q.sameTab).map(q=>q.peer)),eu=sala.id;
 for(const id of ids)if(!pares.has(id)&&eu<id)chama(id).catch(()=>{});
 for(const [id,p] of pares)if(!ids.has(id)||p.pc.connectionState==='failed')fecha(id);
 ajusta();
},400);
})();
