const fs=require('fs'),{fork}=require('node:child_process')
const server=process.argv[2]==='publico'?null:fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4192',HOST:'127.0.0.1'}})
let setup=fs.readFileSync('work/sexta.cjs','utf8').split(" await other.evaluate(()=>window.courtSocket.close())")[0].replace("process.argv[2]||4191","process.argv[2]||4192")
eval(setup+`
 await other.evaluate(()=>{
 window.courtSocket.addEventListener('message',e=>{
 const m=JSON.parse(e.data)
 if(m.type!=='pose'||m.a[3]!==1||m.a[8]!=='flight')return
 if(m.a[4]===0){
 if(m.rh?.[3])window.defenseConfirmed=true
 if(!window.first&&m.rh?.[0]===1&&Math.abs(m.rh[1])<=m.rh[2]&&document.querySelector('#bar')?.textContent.includes('Defesa')){
 window.first=true
 for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyZ'}))
 }
 }
 if(!m.rh)return
 if(m.rh[0]===3){
 if(m.rh[3])window.confirmed=m.rh
 if(!window.pressed&&Math.abs(m.rh[1])<95){
 window.pressed=m.rh
 window.meter=!!document.querySelector('#tip .rhythm')
 for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyX'}))
 }
 }
 if(m.a[4]===2)window.result=m.rh
 })
 })
 await host.keyboard.press('Space')
 await other.waitForFunction(()=>window.result,null,{timeout:18000})
 const r=await other.evaluate(()=>[window.meter,window.pressed,window.confirmed,window.result])
 console.log('Guest meter, press, host confirmation and quality',r)
 assert(r[0]&&r[2][3]===1&&Math.abs(r[2][1])<=r[2][2]&&r[3][4]<=2)
 assert(await other.evaluate(()=>window.first&&window.defenseConfirmed))
 assert.deepEqual(issues,[])
 }finally{await b.close()}
}
test().catch(e=>{console.error(e.message.slice(0,250));process.exitCode=1}).finally(()=>server?.kill())`)
