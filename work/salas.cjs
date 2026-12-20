const {WebSocketServer}=require('ws')
const {room,ticket,code8}=require('./sala.js')
module.exports=function local(server){
 const rooms=new Map(),rank=new Map()
 const hub=new WebSocketServer({noServer:true,maxPayload:10000,perMessageDeflate:false})
 let queue
 function handle(req,res){
 if(!['/api/busca','/api/ranking'].includes(req.url))return false
 const quick=req.url==='/api/busca'
 if(quick&&(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host)){res.writeHead(403);res.end();return true}
 const data=quick?ticket(queue):{table:[...rank].sort((a,b)=>b[1]-a[1]).slice(0,10),local:true}
 if(quick)queue=data.create?data:null
 res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));return true
 }
 server.on('upgrade',(req,socket,head)=>{
 let url
 try{
 url=new URL(req.url,'http://localhost')
 if(url.pathname!=='/quadra'||new URL(req.headers.origin).host!==req.headers.host||hub.clients.size>=128)return socket.destroy()
 }catch{return socket.destroy()}
 hub.handleUpgrade(req,socket,head,s=>{
 s.alive=true;s.on('pong',()=>s.alive=true);s.on('error',()=>s.terminate())
 let entry
 s.on('message',buf=>{
 const raw=buf.toString()
 if(!entry){
 let hi;try{hi=JSON.parse(raw)}catch{return s.close()}
 const code=url.searchParams.get('room')||(hi?.type==='create'?code8():hi?.code)
 if(typeof code!=='string'||!/^[A-F0-9]{8}$/.test(code))return s.close()
 entry=rooms.get(code)
 if(!entry){
 const peers=new Set()
 const logic=room(code,{
 load:()=>null,save:()=>{},sockets:()=>[...peers].filter(p=>p.meta),
 get:p=>p.meta,set:(p,v)=>p.meta=v,
 finish:game=>game.players.forEach(p=>rank.set(p.nick,(rank.get(p.nick)||0)+p.pts))
 })
 entry={peers,logic,code};rooms.set(code,entry)
 }
 entry.peers.add(s)
 }
 entry.logic.message(s,raw)
 })
 s.on('close',()=>{
 if(!entry)return
 entry.peers.delete(s);entry.logic.dropped(s)
 if(!entry.peers.size&&entry.logic.empty&&rooms.get(entry.code)===entry)rooms.delete(entry.code)
 })
 })
 })
 setInterval(()=>{
 for(const e of rooms.values()){
 e.logic.expire()
 if(!e.peers.size&&e.logic.empty)rooms.delete(e.code)
 }
 },1000).unref()
 setInterval(()=>{for(const s of hub.clients){if(!s.alive)s.terminate();else{s.alive=false;s.ping()}}},10000).unref()
 return handle
}
