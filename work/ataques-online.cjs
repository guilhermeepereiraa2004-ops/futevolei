const fs=require('fs'),{fork}=require('node:child_process')
const server=process.argv[2]==='publico'?null:fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4191',HOST:'127.0.0.1'}})
let setup=fs.readFileSync('work/sexta.cjs','utf8').split(" await other.evaluate(()=>window.courtSocket.close())")[0]
.replace('await p.goto(link);return p', 'await p.addInitScript(()=>localStorage.setItem("ma5.attackmode","1"));await p.goto(link);console.log("selector available",await p.locator("#browseShots").count());return p')
.replace('viewport:{width:1136,height:740}', 'isMobile:true,hasTouch:true,viewport:{width:390,height:844}')
.replace('window.framesSeen++','{window.framesSeen++;if(m.rh?.[0]===1)window.receiveBeat=m.rh;if(m.rh?.[0]===3)window.beat=m.rh;if(m.a[6]===9&&m.a[7]&&m.a[10]<-1.4)window.confirmed=m.a.slice(10,12)}')
eval(setup+`
 const input=await other.context().newCDPSession(other)
 const at=async(selector,id)=>{
 const r=await other.locator(selector).boundingBox()
 return {id,x:r.x+r.width/2,y:r.y+r.height/2}
 }
 const touch=(type,...touchPoints)=>input.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
 console.log('ui',await other.evaluate(()=>[document.getElementById('pad')?.outerHTML.slice(0,250),document.getElementById('tip')?.textContent]))
 await other.tap('#browseShots',{timeout:4000})
 await other.tap('[data-shot=Attack9]')
 await host.tap('[data-key=Space]')
 await other.waitForFunction(()=>Math.abs(window.receiveBeat?.[1])<=window.receiveBeat?.[2],null,{timeout:14000,polling:10})
 await other.tap('[data-key=KeyZ]',{timeout:14000})
 // Z first receives the serve. The second touch now has its own timing window.
 await other.waitForSelector('#touchActions [data-key=KeyC]',{timeout:18000})
 const lift=await at('#touchActions [data-key=KeyZ]',1)
 await other.waitForFunction(()=>window.beat?.[1]<=window.beat?.[2],null,{timeout:22000,polling:10})
 await touch('Start',lift)
 await touch('End')
 await other.waitForSelector('[data-key=Attack9]',{timeout:10000})
 const a=await at('[data-key=Attack9]',1),stick=await at('#stick',2)
 await touch('Start',a)
 await touch('Start',a,stick)
 await touch('Move',a,{...stick,x:stick.x+34,y:stick.y+19})
 await touch('End')
 await other.waitForFunction(()=>window.confirmed,null,{timeout:6000})
 console.log('Porrada de meio confirmed with manual target',await other.evaluate(()=>window.confirmed))
 assert.deepEqual(issues,[])
 }finally{await b.close()}
}
test().catch(e=>{console.error(e.message.slice(0,250));process.exitCode=1}).finally(()=>server?.kill())`)
