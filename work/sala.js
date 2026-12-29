// Shared by a Cloudflare Durable Object and the portable Node server.
// A room has one authoritative browser and 1 or 3 guests.
import {siteId} from './sites.js'
import {validCharge} from './specials.js'
import {aimKey,comboShots} from './attacks.js'
// Existing rooms and quick matchmaking keep the seven-point format.
export const roomPoints=n=>n===18?18:7
export const lobbyMs=10*60*1000
const orders=[[0,1,2,3],[0,2,1,3],[0,3,1,2]]
export const code8=()=>crypto.randomUUID().slice(0,8).toUpperCase()
const allowed=/^(Arrow(Left|Right|Up|Down)|Space|Key[WASDZXCVEFBTY])$/
export function ticket(previous){
 const time=Date.now()
 return previous&&previous.until>time?{code:previous.code,create:false}:{code:code8(),create:true,until:time+45000}
}
export function room(code,io){
 const rates=new WeakMap()
 const send=(ws,data)=>{if(ws?.readyState===1)try{ws.send(typeof data==='string'?data:JSON.stringify(data))}catch{}}
 const sockets=()=>io.sockets().filter(s=>{
 const meta=io.get(s)
 return s.readyState===1&&meta?.game===r?.game&&!!meta?.token&&r?.tokens[meta.id]===meta.token
 })
 const all=m=>sockets().forEach(s=>send(s,m))
 const reject=(s,text)=>{send(s,{type:'fail',text});s.close(4001,'indisponivel')}
 let r=io.load()
 if(r)r.site=siteId(r.site)
 if(r?.again&&r.again.points==null)r.again.points=roomPoints(r.points)
 function save(){io.save(r)}
 const limit=()=>roomPoints(r.points)
 function finalScore([a,b]){
 const high=Math.max(a,b),lead=Math.abs(a-b)
 return high===limit()?lead>=2:high>limit()&&lead===2
 }
 function lobby(){
 const away=Object.keys(r.missing).map(Number)
 all({type:'lobby',code,points:limit(),size:r.size,cup:r.cup,names:r.names,teams:r.teams,away})
 }
 function updateLobby(){
 if(!r.teams&&r.names.length===r.size&&!Object.keys(r.missing).length)return start()
 save();lobby()
 }
 // Form the teams without changing the order of the connections.
 function teams(ws,id,m){
 const seats=r.teams
 const warn=text=>send(ws,{type:'teamNotice',text})
 if(m.type==='pick'){
 if(![-1,0,1].includes(m.side)||seats[id]===m.side)return
 if(m.side!==-1&&seats.filter(s=>s===m.side).length>=2)return warn('Essa dupla já está completa.')
 seats[id]=m.side
 }else if(id===0&&m.type==='partner'&&r.names.length===4&&[1,2,3].includes(m.id)){
 const side=seats[0]===1?1:0
 r.teams=seats.map((_,i)=>i===0||i===m.id?side:1-side)
 }else if(id===0&&m.type==='begin'&&r.names.length===4){
 if(Object.keys(r.missing).length)return warn('Aguarde os jogadores voltarem à sala.')
 if(!Array.isArray(m.teams)||m.teams.length!==4||seats.some((s,i)=>s!==m.teams[i]))return warn('As duplas mudaram. Confira antes de iniciar.')
 const side=n=>[0,1,2,3].filter(i=>seats[i]===n)
 const a=side(0),b=side(1)
 if(a.length!==2||b.length!==2)return warn('Forme duas duplas completas antes de iniciar.')
 return start([...a,...b])
 }else return
 save();lobby()
 }
 function matchId(){return r.game+'-'+(r.series||0)+'-'+r.round}
 function start(order){
 r.started=true;r.checkpoint=null
 r.order=order||(r.size===2?[0,0,1,1]:orders[r.round].map(i=>r.seed?.[i]??i))
 r.playing=true;r.more=false;r.done=false;r.last=null;r.again=null
 save()
 all(startMessage())
 }
 function startMessage(){
 return {type:'start',code,points:limit(),cup:r.cup,match:matchId(),order:r.order,round:r.round,names:r.names,site:r.site,totals:r.totals,checkpoint:r.checkpoint}
 }
 function proposal(order,points=r.again?.points??limit()){
 r.rev=(r.rev||0)+1
 r.again={rev:r.rev,order,points,ready:r.names.map(()=>false)}
 }
 function result(){return {...r.last,code,points:limit(),cup:r.cup,order:r.order,again:r.again,names:r.names}}
 function rematch(ws,id,m){
 const next=r.again
 if(!['rematch','partner','points'].includes(m.type))return
 if(m.rev!==next.rev)return send(ws,{type:'rematch',again:next})
 if(m.type==='points'){
 if(id!==0||![7,18].includes(m.points)||m.points===(next.points??limit()))return
 proposal(next.order,m.points)
 }else if(m.type==='partner'){
 if(id!==0||r.size!==4||![1,2,3].includes(m.id))return
 // Keep the host on the same side, swapping the two partners in place.
 const order=next.order.slice(),partner=order.indexOf(0)^1,other=order.indexOf(m.id)
 if(partner===other)return
 ;[order[partner],order[other]]=[order[other],order[partner]]
 proposal(order)
 }else{
 if(typeof m.ready!=='boolean'||next.ready[id]===m.ready)return
 next.ready[id]=m.ready
 if(next.ready.every(Boolean)){
 r.points=roomPoints(next.points??limit())
 r.series=(r.series||0)+1;r.round=0;r.totals.fill(0)
 if(r.cup)r.seed=next.order.slice()
 if(r.teams)r.teams=r.names.map((_,i)=>next.order.indexOf(i)>>1)
 return start(next.order)
 }
 }
 save()
 all({type:'rematch',again:r.again,changed:m.type==='points'?'points':m.type==='partner'})
 }
 // A player's socket token identifies their current seat across reconnects.
 function syncIds(){
 for(const s of io.sockets()){
 const meta=io.get(s)
 if(s.readyState!==1||!meta?.token||meta.game!==r.game)continue
 const id=r.tokens.indexOf(meta.token)
 if(id<0||id===meta.id)continue
 io.set(s,{...meta,id});send(s,{type:'seat',id})
 }
 }
 function vacancy(){
 return {type:'vacancy',code,points:limit(),cup:r.cup,names:r.names,order:r.again?.order||r.order,
 away:Object.keys(r.missing).map(Number),score:r.playing?r.checkpoint?.score||[0,0]:r.last?.score,playing:r.playing,more:r.more}
 }
 function refresh(){
 const waiting=Object.keys(r.missing).length>0
 if(r.names.includes(null)||waiting){
 save();all(vacancy());return
 }
 r.refilling=false
 save();all(r.playing?startMessage():result())
 }
 function vacate(id){
 delete r.missing[id]
 if(!r.tokens[id])return
 if(!r.started){
 // Before kickoff, compact the unfilled lobby and keep the chosen sides.
 r.names.splice(id,1);r.tokens.splice(id,1)
 // Reserved seats move with their tokens when an earlier player leaves.
 const remaining={}
 for(const [seat,until] of Object.entries(r.missing))remaining[seat>id?seat-1:seat]=until
 r.missing=remaining
 if(r.teams){r.teams.splice(id,1);r.teams.push(-1)}
 if(!r.names.length){r=null;save();return}
 syncIds();save();lobby();return
 }
 // Do not award a completed match to someone joining after match point.
 const last=r.checkpoint?.score
 if(r.playing&&last&&finalScore(last))finish(last)
 r.names[id]=r.tokens[id]=null;r.totals[id]=0
 if(!r.tokens.some(Boolean)){r=null;save();return}
 if(id===0){
 // Promote a connected player. Court positions and teams stay unchanged.
 let next=r.tokens.findIndex((v,i)=>v&&!r.missing[i])
 if(next<0)next=r.tokens.findIndex(Boolean)
 for(const a of [r.names,r.tokens,r.totals,r.teams])if(a)[a[0],a[next]]=[a[next],a[0]]
 const swap=i=>i===0?next:i===next?0:i
 r.order=r.order.map(swap)
 if(r.cup)r.seed=(r.seed||[0,1,2,3]).map(swap)
 if(r.again)r.again.order=r.again.order.map(swap)
 if(r.missing[next]){r.missing[0]=r.missing[next];delete r.missing[next]}
 syncIds()
 }
 if(r.again)proposal(r.again.order)
 r.refilling=true
 refresh()
 }
 function dropped(ws,leave=false){
 const meta=io.get(ws)
 if(!r||!meta?.token||meta.game!==r.game||r.tokens[meta.id]!==meta.token||r.missing[meta.id])return
 if(leave||(!r.started&&r.auto))return vacate(meta.id)
 r.missing[meta.id]=Date.now()+(r.started&&!r.refilling?25000:lobbyMs)
 if(r.refilling)return refresh()
 save()
 if(r.started)all({type:'hold'})
 else lobby()
 }
 function hello(ws,m){
 expire()
 if(m.type==='resume'){
 const id=typeof m.token==='string'?r?.tokens.indexOf(m.token)??-1:-1
 if(id<0||!m.token||(!r.missing[id]&&!r.refilling&&(r.started||r.auto)))return reject(ws,'Prazo de reconexão encerrado.')
 // A reload may reach us before the old WebSocket close notification.
 for(const old of io.sockets()){
 if(old===ws||io.get(old)?.token!==m.token)continue
 io.set(old,{retired:true})
 if(old.readyState===1)old.close(4002,'substituido')
 }
 io.set(ws,{game:r.game,id,token:m.token})
 delete r.missing[id]
 send(ws,{type:'resumed',id})
 if(!r.started)return updateLobby()
 if(m.lobby&&r.playing&&!r.refilling)send(ws,startMessage())
 if(r.refilling)return refresh()
 save()
 if(r.last)send(ws,result())
 if(!Object.keys(r.missing).length)all({type:'go'})
 else send(ws,{type:'hold'})
 return
 }
 const nick=String(m.nick||'').replace(/[^\p{L}0-9 ._-]/gu,'').trim().slice(0,14)
 if(!nick)return reject(ws,'Digite um apelido.')
 if(m.type==='create'&&!r){
 r={game:crypto.randomUUID(),site:siteId(m.site),
 points:m.auto===true?7:roomPoints(m.points),auto:m.auto===true,size:m.mode===0?2:4,cup:m.mode===2,round:0,names:[],tokens:[],totals:[0,0,0,0],missing:{},started:false}
 if(r.size===4&&!r.cup)r.teams=[-1,-1,-1,-1]
 }else if(m.type!=='join'||!r)return reject(ws,'Essa sala não está disponível.')
 const id=r.started?r.names.indexOf(null):r.names.length
 if(id<0||id>=r.size)return reject(ws,Object.keys(r.missing).length?(r.started&&!r.refilling?'Vaga reservada por até 25 segundos para reconexão.':'Vaga reservada por até 10 minutos para reconexão.'):'A sala está cheia.')
 if(r.names.some(n=>n?.toLowerCase()===nick.toLowerCase()))return reject(ws,'Escolha outro apelido. Esse já está em uso.')
 const token=crypto.randomUUID()
 r.tokens[id]=token;r.names[id]=nick
 io.set(ws,{game:r.game,id,token})
 send(ws,{type:'id',id,token})
 if(r.refilling)return refresh()
 updateLobby()
 }
 function message(ws,raw){
 if(typeof raw!=='string'||raw.length>8000)return ws.close(4003,'formato')
 let rate=rates.get(ws),now=Date.now()
 if(!rate||now-rate.at>=1000){rate={at:now,n:0};rates.set(ws,rate)}
 if(++rate.n>130)return ws.close(4003,'limite')
 let m;try{m=JSON.parse(raw)}catch{return ws.close(4003,'json')}
 if(!m||typeof m!=='object')return
 const meta=io.get(ws)
 if(!meta)return hello(ws,m)
 if(!r||meta.game!==r.game||!meta.token||meta.token!==r.tokens[meta.id])return
 if(m.type==='leave')return dropped(ws,true)
 if(m.type==='ping')return send(ws,{type:'pong',at:Number(m.at)})
 if(r.refilling||r.started&&Object.keys(r.missing).length)return
 if(!r.playing){
 if(m.type==='points'&&!r.started&&!r.auto&&meta.id===0&&[7,18].includes(m.points)){
 r.points=m.points
 save();lobby();return
 }
 if(r.again)return rematch(ws,meta.id,m)
 if(r.teams&&!r.started)return teams(ws,meta.id,m)
 if(meta.id===0&&m.type==='next'&&r.more)start()
 return
 }
 if(meta.id!==0){
 if(m.type==='rtt'&&Number.isSafeInteger(m.ms)&&m.ms>0&&m.ms<=2000){
  send(sockets().find(s=>io.get(s)?.id===0),{type:'rtt',id:meta.id,ms:Math.min(260,m.ms)})
  return
 }
 // Optional for clients with a cached older build. Only relay bounded
 // numeric identifiers, never the original guest object.
 const seq=Number.isSafeInteger(m.seq)&&m.seq>=0?m.seq:undefined
 const seen=Number.isSafeInteger(m.seen)&&m.seen>=0?m.seen:undefined
 if(m.type==='sharkBlock'&&['prepare','jump','cancel'].includes(m.action)&&Number.isInteger(m.seq)&&Number.isInteger(m.left)&&Math.abs(m.left)<=3000){
 send(sockets().find(s=>io.get(s)?.id===0),{type:'sharkBlock',action:m.action,id:meta.id,seq:m.seq,left:m.left})
 return
 }
 if((m.type==='serve'||m.type==='aim'&&aimKey(m.k))&&Number.isFinite(m.x)&&Math.abs(m.x)<=3.9&&Number.isFinite(m.z)&&m.z>=-7.9&&m.z<=-1.4){
 const target={type:m.type,id:meta.id,x:m.x,z:m.z}
 if(m.type==='aim'){target.k=m.k;target.auto=m.auto===true;target.seq=seq}
 send(sockets().find(s=>io.get(s)?.id===0),target)
 }
 if(m.type==='key'&&typeof m.k==='string'&&(allowed.test(m.k)||comboShots.has(m.k)))send(sockets().find(s=>io.get(s)?.id===0),{
 type:'key',id:meta.id,k:m.k,on:!!m.on,seq,seen,defense:m.defense===true&&m.k==='KeyZ'&&m.on===true||undefined,
 rh:Number.isInteger(m.rh)&&Math.abs(m.rh)<=5000?m.rh:undefined})
 return
 }
 if(m.type==='pose'&&typeof m.b==='string'&&m.b.length===748&&Array.isArray(m.a)&&m.a.length===16&&raw.length<1800){
 // A burst may contain both the end of reception and the start of
 // the set. Never discard the new controls as a duplicate animation.
 // Mobile uplinks often deliver successive 50 ms snapshots together.
 // Allow three in a burst while retaining the sustained 27 ms limit.
 const credit=Math.min(81,(rate.credit??81)+Math.max(0,now-(rate.last??now)))
 if(credit<27&&rate.hit===m.a[14]&&rate.phase===m.a[8])return
 rate.credit=Math.max(0,credit-27)
 rate.last=now;rate.hit=m.a[14];rate.phase=m.a[8]
 // Persist one checkpoint per point, never the stream of animation frames.
 const score=m.a[2],serve=m.a[9],cp=m.checkpoint
 if(m.a[8]==='point'&&cp&&Array.isArray(score)&&score.length===2&&score.every(v=>Number.isInteger(v)&&v>=0&&v<999)&&
 [0,1].includes(serve)&&Array.isArray(cp.servers)&&cp.servers.length===2&&[0,1].includes(cp.servers[0])&&[2,3].includes(cp.servers[1])&&
 Array.isArray(cp.served)&&cp.served.length===4&&score.join()!==r.checkpoint?.score.join()){
 r.checkpoint={score,serve,servers:cp.servers,served:cp.served.map(Boolean)}
 if(validCharge(cp.charge))r.checkpoint.charge=cp.charge.slice()
 save()
 }
 for(const s of sockets())if(s!==ws&&io.get(s))send(s,raw)
 return
 }
 if(m.type!=='end'||!Array.isArray(m.score)||m.score.length!==2||!m.score.every(v=>Number.isInteger(v)&&v>=0&&v<999))return
 if((m.match!=null||r.series)&&m.match!==matchId())return
 finish(m.score)
 }
 function finish(score){
 if(!finalScore(score))return
 const [a,b]=score
 const won=a>b?0:1
 const entries=r.names.map((nick,i)=>{
 const team=r.order.indexOf(i)>>1
 r.totals[i]+=(team===won?100:0)+score[team]-score[1-team]
 return {nick,team,pts:team===won?3:1}
 })
 const game={id:matchId(),site:r.site,score,players:entries}
 r.playing=false;r.more=r.cup&&++r.round<3;r.done=!r.more
 r.last={type:'end',match:game.id,more:r.more,score,lineup:r.order.map(i=>r.names[i]),table:r.names.map((n,i)=>[n,r.totals[i]]).sort((x,y)=>y[1]-x[1])}
 if(r.done)proposal(r.order.slice())
 save();all(result())
 io.finish(game)
 }
 function expire(){
 while(r){
 const id=Object.keys(r.missing).find(i=>r.missing[i]<=Date.now())
 if(id===undefined)return
 vacate(+id)
 }
 }
 return {message,dropped,expire,get empty(){return !r}}
}
