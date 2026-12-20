const fs=require('fs'),{fork}=require('node:child_process')
const server=process.argv[2]==='publico'?null:fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4191',HOST:'127.0.0.1'}})
let setup=fs.readFileSync('work/sexta.cjs','utf8').split(" await other.evaluate(()=>window.courtSocket.close())")[0]
.replace('window.framesSeen++','{window.framesSeen++;window.last=m.a;if(m.a[4]===1&&m.a[7]&&m.a[6]===3)window.thigh=true;if(m.a[4]===2&&m.a[6]===15&&m.a[7]&&m.a[10]>2&&m.a[11]>-3)window.confirmed=m.a.slice(10,12)}')
eval(setup+`
 await host.keyboard.press('Space')
 await other.waitForFunction(()=>window.last[3]===1&&window.last[4]===1,null,{timeout:12000})
 console.log('second touch',await other.evaluate(()=>[document.querySelector('#tip')?.textContent,window.last.slice(3,9)]))
 await other.keyboard.press('x')
 await other.waitForFunction(()=>window.last[3]===1&&window.last[4]===2,null,{timeout:12000}).catch(async e=>{console.log('after X',await other.evaluate(()=>[window.thigh,window.last.slice(3,9),window.framesSeen,document.querySelector('h2')?.textContent,document.querySelector('#waiting').hidden]));throw e})
 await other.keyboard.down('x')
 await other.keyboard.down('ArrowLeft')
 await other.keyboard.down('ArrowDown')
 await other.keyboard.up('x')
 await other.keyboard.up('ArrowDown')
 await other.keyboard.up('ArrowLeft')
 await other.waitForFunction(()=>window.confirmed,null,{timeout:6000})
 assert(await other.evaluate(()=>window.thigh))
 console.log('Guest X set and X + left + down',await other.evaluate(()=>window.confirmed))
 await other.waitForTimeout(350)
 assert.deepEqual(issues,[])
 }finally{await b.close()}
}
test().catch(e=>{console.error(e.message.slice(0,250));process.exitCode=1}).finally(()=>server?.kill())`)
