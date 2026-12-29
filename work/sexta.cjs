const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const live=process.argv[2]==='publico'
const url=live?'https://mare-alta-6.futevolei-br.workers.dev/':'http://127.0.0.1:'+(process.argv[2]||4191)+'/'
async function test(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 try{
 const issues=[]
 async function open(link){
 const p=await b.newPage({viewport:{width:1136,height:740}})
 p.setDefaultTimeout(24000)
 p.on('pageerror',e=>{console.error(e.message.slice(0,160));issues.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('net-'))console.log(m.text().slice(0,160))})
 await p.addInitScript(()=>{
 const WS=WebSocket
 window.framesSeen=0
 window.WebSocket=class extends WS{
 constructor(...args){super(...args);window.courtSocket=this
 this.addEventListener('close',e=>console.log('net-close '+e.code))
 this.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.type!=='pose'&&m.type!=='pong')console.log('net-'+m.type);if(m.type==='pose')window.framesSeen++})}
 }
 })
 await p.goto(link);return p
 }
 const click=(p,k)=>p.click('[data-do="'+k+'"]')
 const host=await open(url)
 await click(host,'network')
 await host.screenshot({path:__dirname+'/menu6.jpg',quality:88})
 await host.fill('#netNick','Visitante1');await click(host,'createRoom')
 const link=await host.inputValue('#inviteLink')
 assert.match(link,/#sala=[A-F0-9]{8}$/)
 const other=await open(link)
 assert.equal(await other.inputValue('#netCode'),link.slice(-8))
 await other.fill('#netNick','Visitante2');await click(other,'joinRoom')
 await host.waitForSelector('#tip:visible')
 await other.waitForFunction(()=>window.framesSeen>2)
 console.log('invite and frame relay OK')
 await other.evaluate(()=>window.courtSocket.close())
 await host.waitForSelector('#waiting:visible')
 await host.waitForSelector('#waiting',{state:'hidden'})
 const at=await other.evaluate(()=>window.framesSeen)
 await other.waitForFunction(at=>window.framesSeen>at+2,at)
 await host.keyboard.press('Space')
 await other.waitForFunction(()=>/Recepção|Defesa/.test(document.getElementById('tip').textContent))
 console.log('reconnect and serve OK')
 await other.screenshot({path:__dirname+'/duelo6.jpg',quality:87})
 if(live){assert.deepEqual(issues,[]);console.log('Duelo público OK');return}
 await other.close()
 await host.reload();await click(host,'network')
 await host.fill('#netNick','Jogador1');await click(host,'find')
 await host.waitForFunction(()=>document.querySelector('h2')?.textContent.includes('Buscando'))
 const random=await open(url)
 await click(random,'network')
 await random.fill('#netNick','Jogador2');await click(random,'find')
 await host.waitForSelector('#tip:visible')
 await random.waitForFunction(()=>window.framesSeen>2)
 console.log('matchmaking OK')
 assert.deepEqual(issues,[])
 }finally{await b.close()}
}
test().catch(err=>{console.error(String(err).slice(0,300));process.exitCode=1})
