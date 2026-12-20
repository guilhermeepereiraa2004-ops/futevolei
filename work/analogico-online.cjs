const fs=require('fs'),{fork}=require('node:child_process')
const server=process.argv[2]==='publico'?null:fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4191',HOST:'127.0.0.1'}})
let setup=fs.readFileSync('work/sexta.cjs','utf8').split(" await other.evaluate(()=>window.courtSocket.close())")[0]
.replace('viewport:{width:1136,height:740}', 'isMobile:true,hasTouch:true,viewport:{width:390,height:844}')
.replace("console.log('net-'+m.type)","console.log('net-'+m.type,...(m.type==='aim'?[m.k,m.auto,m.x,m.z]:[]))")
.replace('window.framesSeen++','{window.framesSeen++;if(m.a[4]===2)window.hitsSeen=[...(window.hitsSeen||[]).slice(-11),[m.a[6],m.a[7],m.a[10],m.a[11]]];if(m.a[6]===8&&m.a[7]&&m.a[11]>-3.5)window.confirmed=m.a.slice(10,12)}')
eval(setup+`
 const input=await other.context().newCDPSession(other)
 const at=async(selector,id)=>{
 const r=await other.locator(selector).boundingBox()
 return {id,x:r.x+r.width/2,y:r.y+r.height/2}
 }
 const touch=(type,...touchPoints)=>input.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
 console.log('ui',await other.evaluate(()=>[document.getElementById('pad')?.outerHTML.slice(0,250),document.getElementById('tip')?.textContent]))
 assert(await other.locator('#browseShots').isHidden())
 const stick=await at('#stick',2)
 await host.tap('[data-key=Space]')
 await other.tap('[data-key=KeyZ]',{timeout:14000})
 await other.waitForSelector('[data-key=KeyX]',{timeout:10000})
 const a=await at('[data-key=KeyX]',1)
 await touch('Start',a)
 await touch('Start',a,stick)
 await touch('Move',a,{...stick,x:stick.x,y:stick.y+42})
 await touch('End')
 await other.waitForFunction(()=>window.confirmed,null,{timeout:6000}).catch(async e=>{console.log('attack frames',await other.evaluate(()=>window.hitsSeen?.slice(-12)));throw e})
 console.log('Pingo confirmed with analog stick',await other.evaluate(()=>window.confirmed))
 assert.deepEqual(issues,[])
 }finally{await b.close()}
}
test().catch(e=>{console.error(e.message.slice(0,250));process.exitCode=1}).finally(()=>server?.kill())`)
