'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
const salas=new Map(); // nome -> Map(id -> {res, estado})
const tipos={'extra.js':'text/javascript; charset=utf-8','vivo.js':'text/javascript; charset=utf-8','voz.js':'text/javascript; charset=utf-8','tres.js':'text/javascript; charset=utf-8','index.html':'text/html; charset=utf-8','jogo.js':'text/javascript; charset=utf-8','rede.js':'text/javascript; charset=utf-8'};
function avisa(s){const dados='data: '+JSON.stringify([...s].map(([k,v])=>[k,v.estado]))+'\n\n';for(const v of s.values())v.res.write(dados);s.mudou=false}
setInterval(()=>{for(const s of salas.values())if(s.mudou)avisa(s)},80);
setInterval(()=>{for(const s of salas.values())for(const v of s.values())v.res.write(': vivo\n\n')},15000);
http.createServer((req,res)=>{
 const u=new URL(req.url,'http://x'),nome=u.searchParams.get('sala')||'',id=u.searchParams.get('id')||'';
 if(u.pathname==='/saude')return res.end('ok');
 if(u.pathname==='/eventos'){
  if(!/^[\w-]{1,48}$/.test(nome)||!/^\w{1,16}$/.test(id)){res.writeHead(400);return res.end()}
  let s=salas.get(nome);if(!s){if(salas.size>=200){res.writeHead(503);return res.end()}salas.set(nome,s=new Map())}
  if(s.size>=10&&!s.has(id)){res.writeHead(403);return res.end()}
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','X-Accel-Buffering':'no'});
  res.write(': ola\n\n');const eu={res,estado:{}};s.set(id,eu);s.mudou=true;
  req.on('close',()=>{if(s.get(id)!==eu)return;s.delete(id);s.mudou=true;if(!s.size)salas.delete(nome)});return;
 }
 if(u.pathname==='/estado'&&req.method==='POST'){
  let corpo='';req.on('data',d=>{corpo+=d;if(corpo.length>16000)req.destroy()});
  req.on('end',()=>{const s=salas.get(nome),p=s&&s.get(id);
   if(p)try{const v=JSON.parse(corpo);if(v&&typeof v==='object'){p.estado=v;s.mudou=true}}catch(e){}
   res.writeHead(204);res.end()});return;
 }
 if(u.pathname==='/sinal'&&req.method==='POST'){
  let corpo='';req.on('data',d=>{corpo+=d;if(corpo.length>16000)req.destroy()});
  req.on('end',()=>{const s=salas.get(nome),alvo=s&&s.get(u.searchParams.get('para'));
   if(alvo&&s.has(id))try{alvo.res.write('event: sinal\ndata: '+JSON.stringify({de:id,m:JSON.parse(corpo)})+'\n\n')}catch(e){}
   res.writeHead(204);res.end()});return;
 }
 const arq=u.pathname==='/'?'index.html':u.pathname.slice(1);
 if(!Object.hasOwn(tipos,arq)){res.writeHead(404);return res.end('Não encontrado')}
 res.writeHead(200,{'Content-Type':tipos[arq]});fs.createReadStream(path.join(__dirname,arq)).pipe(res);
}).listen(process.env.PORT||3000,()=>console.log('Intruso na Órbita no ar'));
