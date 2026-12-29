// Deterministic frame times and ordered WebSocket bursts. Use the real game,
// skipping only the GPU draw so the playback measurements are reproducible.
const fs=require('node:fs'),assert=require('node:assert/strict')
const esbuild=require('esbuild'),{chromium}=require('playwright-core')
function remoteTiming(){
 const {cuePacket,cueAdvance,markTime}=require('./timing.js')
 const beat={at:1,width:.075,mode:1}
 const f={age:.4,beat}
 const local=cuePacket(f)
 assert.equal(cueAdvance(beat,3,6),0)
 assert.equal(cueAdvance({at:.12},190,190),0)
 assert.equal(cueAdvance(beat,500,500),460)
 beat.advance=cueAdvance(beat,190,190)
 assert.deepEqual(cuePacket(f),local)
 const remote=cuePacket(f,true)
 assert.equal(remote[1],local[1]-beat.advance)
 assert.equal(remote[2],local[2])
 markTime(beat,1.13,0)
 assert.deepEqual(cuePacket(f,true),cuePacket(f))
 assert.equal(beat.delta,0)
}
function relayBurst(){
 const {room}=require('./sala.js')
 const peers=[],received=[]
 const hub=room('FFAA2200',{load:()=>null,save:()=>{},sockets:()=>peers,
  get:p=>p.meta,set:(p,v)=>p.meta=v})
 const send=(i,m)=>hub.message(peers[i],JSON.stringify(m))
 for(let i=0;i<2;i++){
  peers.push({readyState:1,send:s=>{
   const m=JSON.parse(s)
   if(i&&m.type==='pose')received.push(m.tick)
  }})
  send(i,{type:i?'join':'create',mode:0,nick:'Teste'+i})
 }
 const original=Date.now
 let at=original()
 try{
  Date.now=()=>at
  const push=(tick,hit=1)=>{
   const a=Array(16).fill(0);a[8]='flight';a[14]=hit
   send(0,{type:'pose',tick,a,b:'0'.repeat(748)})
  }
  for(let t=0;t<200;t+=50)push(t)
  assert.deepEqual(received,[0,50,100])
  push(200,2)
  at+=30;push(250,2)
  assert.deepEqual(received,[0,50,100,200,250])
 }finally{Date.now=original}
}
async function main(){
 remoteTiming()
 relayBurst()
 const html=fs.readFileSync('outputs/Maré Alta.html','utf8')
 const img=html.match(/data:image\/webp;base64,[\w\/=+]+/g)
 const source=fs.readFileSync('work/game.js','utf8')
  .replace('home();requestAnimationFrame(frame)','home();window.check=s=>eval(s);window.effects={prepareSfx,sfx}')
 const code=esbuild.buildSync({stdin:{contents:source,resolveDir:__dirname},bundle:true,write:false,logOverride:{'direct-eval':'silent'}}).outputFiles[0].text
  .replaceAll('@atlas@','data:image/webp;base64,'+fs.readFileSync('work/atlas.webp').toString('base64'))
  .replaceAll('@beach@',img[1]).replaceAll('@arena@',img[2])
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true})
 await p.setContent(html.split('<script>')[0])
 await p.addScriptTag({content:code})
 // Render silently. A prepared contact or a point schedules only one
 // source, and each slice must have audio within its own time range.
 const count=await p.evaluate(async()=>{
  await effects.prepareSfx(new OfflineAudioContext(1,48000,48000))
  let calls=0
  for(const shot of [0,1,6,-1,-2]){
   const ctx=new OfflineAudioContext(1,24000,48000)
   const source=ctx.createBufferSource.bind(ctx)
   ctx.createBufferSource=()=>{calls++;return source()}
   effects.sfx(ctx,shot)
   const sound=await ctx.startRendering()
   if(!sound.getChannelData(0).some(n=>Math.abs(n)>.0001))throw Error('silent contact '+shot)
  }
  return calls
 })
 assert.equal(count,5)
 const result=await p.evaluate(()=>window.check(`(()=>{
 const open=id=>versus([0,0,1,1],['A','B','C','D'],0,id,true)
 open(0)
 view.draw=()=>{}
 let poses=0,sentCount=0
 socket={send:m=>{if(m.type==='pose')sentCount++}}
 for(const p of players){const act=p.pose;p.pose=(...a)=>{poses++;return act(...a)}}
 window.requestAnimationFrame=()=>0
 last=0
 for(let i=1;i<=90;i++)frame(i*1000/30)
 open(1)
 let clock=0,packet=0,prev,stops=0,worst=0,deviation=0,n=0,lag=0
 performance.now=()=>clock
 const posesIn=players.map(p=>Array.from(p.snapshot()))
 const delay=[0,8,48,4,0,30,2,85,35,2,0,6,15,0,54,4]
 const send=(tick,seq=1)=>{
  const x=tick*.002-4
  const a=[posesIn,[x,2,0],[0,0,0,1],[0,0],1,0,2,1,false,'flight',0,0,0,false,null,seq,-1]
  receive(a,null,0,null,[1,500-tick,65,0,0,0],null,null,false,tick)
 }
 for(let i=0;i<240;i++){
  clock=i*1000/60
  while(packet*50+delay[packet%delay.length]<=clock)send(50*packet++)
  guestFrame(clock+8,1/60)
  const x=view.ball.position.x
  if(i>18){
   const pace=(x-prev)*30
   if(pace<.05)stops++
   deviation+=Math.abs(pace-1);worst=Math.max(worst,pace);n++
   lag=Math.max(lag,clock-(x+4)*500)
  }
  prev=x
 }
 clock+=500
 guestFrame(clock,1/60)
 const rest=view.ball.position.x
 guestFrame(clock+500,1/60)
 const stable=rest===view.ball.position.x
 send(4000,2)
 const fresh=stats[2]===2&&beatData()[1]===-3500
 return {poses,sentCount,stops,worst:+worst.toFixed(2),deviation:+(deviation/n).toFixed(3),lag:Math.round(lag),stable,fresh}
 })()`))
 console.log(result)
 assert(result.stable&&result.fresh)
 assert(result.sentCount>=59&&result.sentCount<=61)
 assert(result.poses<=420&&result.stops<=3&&result.worst<1.65&&result.deviation<.17&&result.lag<110)
 }finally{await b.close()}
}
main().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1})
