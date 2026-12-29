import {lobbyMs} from './sala.js'
const alphabet=/^[0-9A-F]{8}$/
export const inviteCode=()=>location.hash.match(/^#sala=([A-F0-9]{8})$/i)?.[1].toUpperCase()||''
export const invite=code=>location.origin+'/#sala='+code
// Keep the presentation clock independent of WebSocket delivery bursts.
// Only transforms use this history. Buttons, timing and score use the
// newest authoritative message as soon as it arrives.
export class PoseStream {
 samples=[]
 push(data,tick,arrival,reset){
  const q=this.samples,last=q.at(-1)
  if(!Number.isSafeInteger(tick))tick=last?last.tick+Math.max(1,arrival-last.arrival):0
  const step=tick-last?.tick
  if(reset||!last||arrival-last.arrival>260||step<=0||step>220){
   q.length=0
   this.offset=arrival-tick
   this.at=tick-50
   this.wall=arrival
  }else{
   // Track the least delayed samples. Follow gradual changes of the
   // host's clock, without treating a single late packet as a slowdown.
   this.offset=Math.min(arrival-tick,this.offset+step*.06)
   if(data[9]!==last.data[9]||data[15]!==last.data[15]){
    q.splice(0,q.length-1)
    this.at=Math.max(this.at,last.tick)
   }
  }
  if(q.length===6)q.shift()
  q.push({data,tick,arrival})
 }
 sample(t){
  const q=this.samples,end=q.at(-1)
  const elapsed=Math.max(0,t-this.wall)
  this.wall=t
  const target=t-this.offset-50
  const delta=target-(this.at+elapsed)
  const adjust=Math.min(elapsed*.16,Math.abs(delta)*.18)
  const next=this.at+elapsed+Math.sign(delta)*adjust
  // Brake the clock itself when we run out of samples. After the gap
  // recover at most 16% faster, instead of snapping to the latest pose.
  const room=Math.max(0,end.tick+50-this.at)
  this.at=next<=end.tick+20?next:
   Math.min(end.tick+50,this.at+(next-this.at)*Math.min(1,room/30))
  let i=1
  while(i<q.length-1&&q[i].tick<this.at)i++
  const left=q[i-1],right=q[i]||left,a=left.data,b=right.data
  const step=right.tick-left.tick
  const u=step?Math.max(0,Math.min(1,(this.at-left.tick)/step)):1
  let ahead=0
  if(this.at>right.tick&&step>=20&&step<=130&&a[9]==='flight'&&b[9]==='flight'&&
     a[15]===b[15]&&a[4]===b[4]&&a[5]===b[5]){
   // Coast briefly and brake to a stop. Never project through a hit.
   ahead=(this.at-right.tick)/step
  }
  return {a,b,u,ahead}
 }
}
const values=new Int16Array(280),bytes=new Uint8Array(values.buffer),pose=new Float32Array(70)
export function pack(players){
 for(let i=0;i<4;i++){
 const data=players[i].snapshot(pose)
 for(let j=0;j<70;j++)values[70*i+j]=Math.round(data[j]*(j<6?1500:32000))
 }
 return btoa(String.fromCharCode.apply(null,bytes))
}
export function unpack(m){
 if(typeof m.b!=='string'||m.b.length!==748||!Array.isArray(m.a)||m.a.length!==16)return null
 let raw
 try{raw=atob(m.b)}catch{return null}
 if(raw.length!==560)return null
 for(let i=0;i<560;i++)bytes[i]=raw.charCodeAt(i)
 const poses=[]
 for(let i=0;i<4;i++){
  const data=new Array(70)
  for(let j=0;j<70;j++)data[j]=values[70*i+j]/(j<6?1500:32000)
  poses.push(data)
 }
 return [poses,...m.a]
}
// Only the code is public. Resume automatically in the same tab, and offer
// an explicit return in another tab of the same browser.
const slot='ma6.privateLobby'
export function savedLobby(tab=true){
 try{
 const store=tab?sessionStorage:localStorage
 const data=JSON.parse(store.getItem(slot))
 if(data?.until>Date.now()&&alphabet.test(data.code)&&typeof data.token==='string'&&data.token.length===36)return data
 store.removeItem(slot)
 }catch{}
}
export function session(config,notify){
 let ws,token=config.token,aborted=false,playing=false,until=0,retry,pulse,search,attempt=0,backoff=850
 let auto=config.type==='auto'
 let code=config.code
 const say=m=>{if(!aborted)notify(m)}
 // Skip replaceable animation frames before they queue up behind a slow
 // uplink. A button press, release or final target must still be delivered.
 const send=m=>{
 if(ws?.readyState!==1)return
 if(m.type==='pose'&&ws.bufferedAmount>3200&&m.a[8]!=='point')return
 if(m.type==='pose'&&ws.bufferedAmount>=12000)return
 if(ws.bufferedAmount>64000){ws.close();return}
 ws.send(JSON.stringify(m))
 }
 function detach(quit){
 clearTimeout(retry);clearInterval(pulse);clearTimeout(search)
 if(quit)send({type:'leave'})
 const old=ws;ws=null;old?.close()
 }
 const privateLobby=()=>!aborted&&!playing&&!auto&&!!token
 function remember(clear=false){
 if(auto||!token)return
 for(const name of ['sessionStorage','localStorage'])try{
 const store=window[name]
 if(!clear)store.setItem(slot,JSON.stringify({code,token,until:until||Date.now()+lobbyMs}))
 else if(JSON.parse(store.getItem(slot))?.token===token)store.removeItem(slot)
 }catch{}
 }
 function suspend(){
 if(!privateLobby())return
 if(!until)until=Date.now()+lobbyMs
 remember()
 detach(false)
 }
 function wake(){
 if(document.hidden||!privateLobby()||ws)return
 clearTimeout(retry)
 say({type:'reconnecting'})
 open(true)
 }
 function visibility(){if(document.hidden)suspend();else wake()}
 const events=new AbortController()
 const opts={signal:events.signal}
 document.addEventListener('visibilitychange',visibility,opts)
 addEventListener('pagehide',suspend,opts)
 addEventListener('pageshow',wake,opts)
 addEventListener('online',wake,opts)
 function close(){
 if(aborted)return
 aborted=true;events.abort();remember(true);detach(true)
 }
 function fail(text){
 if(aborted)return
 close();notify({type:'fail',text})
 }
 async function open(resume=false){
 if(aborted||ws)return
 if(resume&&until&&Date.now()>until)return fail('Prazo de reconexão encerrado.')
 let action=config.type
 if(!resume){
 if(auto){
 say({type:'search'})
 try{
 const res=await fetch('/api/busca',{method:'POST',signal:AbortSignal.timeout(8000)})
 if(!res.ok)throw Error()
 const pick=await res.json()
 if(aborted)return
 code=pick.code;action=pick.create?'create':'join'
 }catch{return fail('Busca indisponível. Tente criar uma sala privada.')}
 }else if(action==='create')code=crypto.randomUUID().slice(0,8).toUpperCase()
 }
 if(!alphabet.test(code))return fail('Confira os oito caracteres do código da sala.')
 const sock=ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/quadra?room='+code)
 const deadline=setTimeout(()=>{if(ws===sock&&sock.readyState!==1)sock.close()},8000)
 sock.onopen=()=>{
 clearTimeout(deadline)
 if(ws!==sock)return
 send(resume?{type:'resume',token,lobby:!playing}:{...config,type:action,code,auto})
 pulse=setInterval(()=>send({type:'ping',at:performance.now()}),4000)
 }
 sock.onclose=e=>{
 clearTimeout(deadline)
 if(ws!==sock||aborted)return
 detach(false)
 if(!token||(!playing&&auto)||e.code===4002||e.code===4003)return fail('A sala foi encerrada. Crie uma nova partida.')
 if(!until)until=Date.now()+(playing?24000:lobbyMs)
 if(Date.now()>until)return fail('A conexão não voltou a tempo.')
 if(!playing){
 remember()
 if(document.hidden)return
 say({type:'reconnecting'})
 retry=setTimeout(wake,backoff)
 backoff=Math.min(8000,backoff*2)
 }else{
 say({type:'hold'})
 retry=setTimeout(()=>open(true),850)
 }
 }
 sock.onmessage=e=>{
 if(ws!==sock||aborted)return
 const m=JSON.parse(e.data)
 if(m.type==='fail'){
 if(auto&&!playing&&attempt++<4){
 detach(false);retry=setTimeout(()=>open(),650);return
 }
 return fail(m.text)
 }
 if(m.type==='left')return fail('Um participante saiu da sala.')
 if(m.type==='pong'){say({type:'latency',ms:Math.max(1,Math.round(performance.now()-m.at))});return}
 if(m.type==='id'){token=m.token;remember();send({type:'ping',at:performance.now()})}
 // While looking for a substitute the room is an invitation lobby again.
 if(m.type==='vacancy'){clearTimeout(search);auto=false;playing=false}
 if(m.type==='vacancy'||m.type==='lobby'&&!auto){
 until=0;backoff=850;remember()
 if(document.hidden)suspend()
 }
 if(m.type==='lobby'&&auto){
 if(m.names.length===1)search=setTimeout(()=>{detach(true);open()},45500)
 m.auto=true
 }
 if(['start','end'].includes(m.type)){if(!playing)remember(true);clearTimeout(search);playing=true;until=0}
 if(m.type==='go'||m.type==='resumed')until=0
 say(m)
 }
 }
 queueMicrotask(()=>{if(token){if(!document.hidden)wake()}else open()})
 return {close,send}
}
