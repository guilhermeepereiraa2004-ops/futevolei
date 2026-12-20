import {DurableObject} from 'cloudflare:workers'
import {neon} from '@neondatabase/serverless'
import {room,ticket} from './sala.js'
import {insert,args,ranking,neonURL} from './resultados.mjs'
const response=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const db=env=>neon(neonURL(env.DATABASE_URL),{fetchOptions:{signal:AbortSignal.timeout(6000)}})
export default {
 async fetch(req,env){
 const url=new URL(req.url),path=url.pathname
 const stub=name=>env.QUADRAS.get(env.QUADRAS.idFromName(name))
 if(path==='/api/ranking'&&req.method==='GET')return stub('ranking').fetch(req)
 if(req.headers.get('Origin')!==url.origin)return response({error:'Origem inválida'},403)
 if(path==='/api/busca'&&req.method==='POST')return stub('duelos').fetch(req)
 const code=url.searchParams.get('room')
 if(path!=='/quadra'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket'||!/^[0-9A-F]{8}$/.test(code||''))return response({error:'Confira a sala'},400)
 return stub('quadra-'+code).fetch(req)
 }
}
export class Quadra extends DurableObject{
 constructor(ctx,env){
 super(ctx,env)
 this.store=ctx.storage
 ctx.blockConcurrencyWhile(async()=>{
 const saved=await this.store.get('room')
 this.logic=room(ctx.id.name?.slice(-8),{
 load:()=>saved,save:r=>{
 if(!r){this.store.delete('room');this.store.deleteAlarm();return}
 this.store.put('room',r)
 const times=Object.values(r.missing)
 if(times.length)this.store.setAlarm(Math.min(...times))
 else this.store.deleteAlarm()
 },
 sockets:()=>ctx.getWebSockets().filter(p=>p.deserializeAttachment()?.id!=null),
 get:p=>p.deserializeAttachment(),set:(p,v)=>p.serializeAttachment(v),
 finish:g=>ctx.waitUntil(this.finish(g))
 })
 })
 }
 async finish(game){
 let saved=false
 try{if(this.env.DATABASE_URL){await db(this.env).query(insert,args(game));saved=true}}catch{}
 for(const s of this.ctx.getWebSockets())if(s.readyState===1&&s.deserializeAttachment())s.send(JSON.stringify({type:'saved',match:game.id,saved}))
 }
 async fetch(req){
 const url=new URL(req.url)
 if(url.pathname==='/api/busca'){
 return this.ctx.blockConcurrencyWhile(async()=>{
 const next=ticket(await this.store.get('fila'))
 if(next.create)await this.store.put('fila',next)
 else await this.store.delete('fila')
 return response(next)
 })
 }
 if(url.pathname==='/api/ranking'){
 if(!this.env.DATABASE_URL)return response({unavailable:true})
 if(!this.top||Date.now()>this.refresh){
 this.refresh=Date.now()+60000
 this.top=Promise.resolve().then(()=>db(this.env).query(ranking)).then(rows=>({table:rows.map(r=>[r.nick,r.pontos])})).catch(()=>({unavailable:true}))
 }
 return response(await this.top)
 }
 if(this.ctx.getWebSockets().length>=8)return response({error:'Sala cheia'},429)
 const [client,server]=Object.values(new WebSocketPair())
 this.ctx.acceptWebSocket(server)
 return new Response(null,{status:101,webSocket:client})
 }
 webSocketMessage(ws,msg){this.logic.message(ws,msg)}
 webSocketClose(ws,code,reason,clean){this.logic.dropped(ws);if(ws.readyState!==3)ws.close(1000,'fim')}
 webSocketError(ws){this.logic.dropped(ws)}
 alarm(){this.logic.expire()}
}
