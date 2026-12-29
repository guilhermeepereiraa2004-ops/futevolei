// Two real browser clients, a local relay and delayed mobile inputs.
const fs=require('fs'),{fork}=require('node:child_process')
const stress=process.argv.includes('--cpu')
const latency=process.argv.includes('--latencia')&&process.argv[2]!=='publico'
const server=process.argv[2]==='publico'?null:fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4216',HOST:'127.0.0.1'}})
const setup=fs.readFileSync('work/sexta.cjs','utf8').split(' await other.evaluate(()=>window.courtSocket.close())')[0]
 .replace('process.argv[2]||4191','4216')
 .replace('viewport:{width:1136,height:740}',(stress?'deviceScaleFactor:2,':'')+'isMobile:true,hasTouch:true,viewport:{width:375,height:667}')
 .replace('const WS=WebSocket',stress?"localStorage.setItem('ma5.quality','2');const WS=WebSocket":"const WS=WebSocket")
 .replace('class extends WS{','class extends WS{'+(latency?`
 send(data){setTimeout(()=>{if(this.readyState===1)super.send(data)},185)}
 `:''))
async function exercise(host,other,assert,issues){
 if(stress)for(const page of [host,other]){
  const c=await page.context().newCDPSession(page)
  await c.send('Emulation.setCPUThrottlingRate',{rate:2})
  await page.evaluate(()=>{
   window.sampleTimes=[]
   function frame(t){sampleTimes.push(t);requestAnimationFrame(frame)}
   requestAnimationFrame(frame)
  })
 }
 await other.evaluate(()=>{
  const ws=window.courtSocket,send=ws.send.bind(ws)
  // Reproduce a backlogged socket and a tap released before capture.
  Object.defineProperty(ws,'bufferedAmount',{get:()=>25200})
  document.getElementById('touchActions').setPointerCapture=()=>{throw new DOMException('ended','NotFoundError')}
  window.keysSent=[]
  ws.send=data=>{
   const m=JSON.parse(data)
   if(m.type!=='key')return send(data)
   if(m.on)keysSent.push([m.k,m.seq,m.seen])
   setTimeout(()=>send(data),125)
  }
  ws.addEventListener('message',e=>{
   const m=JSON.parse(e.data)
   if(m.type!=='pose'||m.a[8]!=='flight')return
   if(m.a[3]===0&&m.kind===6)window.returned=true
   if(m.a[3]!==1)return
   if(m.a[4]===2){window.attacking=true;return}
   if(m.rh?.[3]&&m.a[4]===1)window.setConfirmed=m.rh
   if(!m.rh||m.rh[3]||m.rh[1]>m.rh[2])return
   const stage=m.a[4]
   if(window.lastTouch===stage)return
   window.lastTouch=stage
   const btn=document.querySelector('#touchActions [data-key=KeyZ]')
   for(const type of ['pointerdown','pointerup'])btn.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:'touch',pointerId:13}))
  })
 })
 await host.tap('[data-key=Space]')
 await other.waitForFunction(()=>window.attacking,null,{timeout:22000})
 await other.tap('#touchActions [data-key=KeyX]')
 await other.waitForFunction(()=>window.returned,null,{timeout:12000})
 const result=await other.evaluate(()=>({keys:keysSent,set:window.setConfirmed}))
 console.log('125 ms added input delay, capture failure, 25200 byte queue',JSON.stringify(result))
 assert.deepEqual(result.keys.map(k=>k[0]),['KeyZ','KeyZ','KeyX'])
 assert(result.keys.every((k,i)=>k[1]===i+1&&Number.isFinite(k[2])))
 assert.equal(result.set[3],1)
 assert.deepEqual(issues,[])
 if(stress)for(const page of [host,other]){
  const metrics=await page.evaluate(()=>{
   const a=sampleTimes.slice(6).map((v,i)=>v-sampleTimes[i+5]).sort((a,b)=>a-b)
   const el=document.querySelector('#game')
   return {size:[el.width,el.height],frames:a.length,median:a[Math.floor(a.length/2)],p95:a[Math.floor(a.length*.95)],over100:a.filter(d=>d>100).length}
  })
  console.log(metrics)
  assert.deepEqual(metrics.size,[656,1167])
 }
}
eval(setup+`
 await exercise(host,other,assert,issues)
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server?.kill())`)
