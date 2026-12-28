'use strict';
// Sala online para quando o jogo roda no seu próprio servidor
if(!window.claude)window.claude={use:async()=>{
 try{if((await(await fetch('saude')).text())!=='ok')return null}catch(e){return null}
 return {join:(sala)=>new Promise((ok,erro)=>{
  const id=Math.random().toString(36).slice(2,10),q='sala='+encodeURIComponent(sala)+'&id='+id;
  let outros=[],minha={},enviando=false,pendente=false;
  const es=new EventSource('eventos?'+q);
  async function envia(){if(enviando){pendente=true;return}enviando=true;
   try{await fetch('estado?'+q,{method:'POST',body:JSON.stringify(minha)})}finally{enviando=false;if(pendente){pendente=false;envia().catch(()=>{})}}}
  const api={id,aoSinal:null,sinal:(para,m)=>fetch('sinal?'+q+'&para='+para,{method:'POST',body:JSON.stringify(m)}).catch(()=>{}),peers:()=>[{peer:id,sameTab:true,presence:minha},...outros],
   presence:p=>{Object.assign(minha,p);return envia()},
   leave:()=>{es.close();if(window.salaVoz===api)window.salaVoz=null}};
  es.addEventListener('sinal',e=>{const d=JSON.parse(e.data);api.aoSinal?.(d.de,d.m)});
  es.onmessage=e=>{outros=JSON.parse(e.data).filter(([k])=>k!==id).map(([k,v])=>({peer:k,sameTab:false,presence:v}))};
  es.onopen=()=>{window.salaVoz=api;ok(api)};es.onerror=()=>{if(es.readyState===2)erro(new Error('sala cheia ou indisponível'))};
 })};
}};
