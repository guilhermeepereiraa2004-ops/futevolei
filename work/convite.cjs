const {room,lobbyMs}=require('./sala.js'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core'),{fork}=require('node:child_process')
function protocol(mode){
 let persisted,peers=[]
 const make=()=>room('FFAA2200',{load:()=>structuredClone(persisted),save:r=>persisted=structuredClone(r),
  sockets:()=>peers.filter(p=>p.meta),get:p=>p.meta,set:(p,v)=>p.meta=v})
 let hub=make()
 const send=(p,m)=>hub.message(p,JSON.stringify(m))
 const connect=m=>{
 const ws={readyState:1,send:t=>ws.last=JSON.parse(t),close:()=>ws.readyState=3}
 peers.push(ws);send(ws,m);return ws
 }
 const drop=p=>{p.readyState=3;hub.dropped(p)}
 const resume=token=>connect({type:'resume',token,lobby:true})
 const host=connect({type:'create',mode,nick:'Ana'}),token=host.meta.token
 if(mode===1)send(host,{type:'pick',side:1})
 drop(host)
 assert(persisted.missing[0]>Date.now()+lobbyMs-2000)
 hub=make()
 const guest=connect({type:'join',nick:'Bia'})
 assert.equal(guest.last.type,'lobby')
 assert.deepEqual(guest.last.away,[0])
 assert(!persisted.started)
 assert.equal(resume('invalid').last.type,'fail')
 if(mode){
  connect({type:'join',nick:'Leo'});connect({type:'join',nick:'Gabi'})
  assert(!persisted.started)
 }
 const back=resume(token)
 assert.equal(back.meta.id,0)
 if(mode===1){
  assert.equal(back.last.teams[0],1)
  const token2=guest.meta.token
  drop(guest);send(back,{type:'leave'})
  assert.equal(persisted.missing[1],undefined)
  assert(persisted.missing[0])
  const replacement=resume(token2)
  assert.equal(replacement.meta.id,0)
  const newer=resume(token2)
  hub.dropped(replacement)
  assert.deepEqual(persisted.missing,{})
  drop(newer)
  persisted.missing[0]=Date.now()-100
  hub=make();hub.expire()
  assert.equal(resume(token2).last.type,'fail')
  assert.deepEqual(persisted.names,['Leo','Gabi'])
 }else{
  assert.equal(back.last.type,'start');assert.equal(guest.last.type,'start')
  assert.equal(back.last.names[0],'Ana')
 }
 console.log('Lobby protocol OK',mode)
}
for(let mode=0;mode<=2;mode++)protocol(mode)
const live=process.argv[2]==='publico'
const url=live?'https://mare-alta-6.futevolei-br.workers.dev/':'http://127.0.0.1:4209/'
const server=live?null:fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4209',HOST:'127.0.0.1'}})
async function test(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 try{
 const errors=[]
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const open=async(c,link)=>{
 const p=await c.newPage()
 p.setDefaultTimeout(17000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
 const WS=window.WebSocket
 window.WebSocket=class extends WS{
 constructor(...a){super(...a);window.roomSocket=this;this.addEventListener('message',e=>{
 const m=JSON.parse(e.data)
 if(m.type==='resumed')window.resumed=(window.resumed||0)+1
 })}
 }
 })
 await p.goto(link);return p
 }
 const hit=(p,k)=>p.click('[data-do="'+k+'"]')
 const create=async(p,mode)=>{
 await hit(p,'network');await p.fill('#netNick','TesteAna')
 await p.selectOption('#netMode',mode)
 await hit(p,'createRoom')
 const link=await p.inputValue('#inviteLink')
 assert.match(link,/#sala=[A-F0-9]{8}$/)
 await hit(p,'copyRoom')
 return link
 }
 const hide=(p,hidden)=>p.evaluate(hidden=>{
 Object.defineProperty(document,'hidden',{configurable:true,value:hidden})
 document.dispatchEvent(new Event('visibilitychange'))
 },hidden)
 let host=await open(ctx,url)
 if(!live){
 const first=await create(host,'1')
 await host.click('[data-side="1"]');await host.waitForSelector('.blue.chosen')
 await host.reload()
 await host.waitForSelector('.blue.chosen')
 assert.equal(await host.inputValue('#inviteLink'),first)
 await host.evaluate(()=>window.roomSocket.close())
 await host.waitForFunction(()=>window.resumed>=2)
 await host.close()
 host=await open(ctx,url)
 await hit(host,'network');await hit(host,'returnRoom')
 await host.waitForSelector('.blue.chosen')
 assert.equal(await host.inputValue('#inviteLink'),first)
 await hit(host,'home')
 assert(await host.evaluate(()=>!localStorage.getItem('ma6.privateLobby')&&!sessionStorage.getItem('ma6.privateLobby')))
 console.log('Reload, reconnect, new tab, same side, explicit exit OK')
 }
 const link=await create(host,'0')
 const before=await host.evaluate(()=>window.resumed||0)
 await hide(host,true)
 console.log('Visibility hidden',await host.evaluate(()=>[document.hidden,window.roomSocket.readyState]))
 await host.waitForFunction(()=>window.roomSocket.readyState>=2)
 const guest=await open(await b.newContext({viewport:{width:360,height:640},isMobile:true,hasTouch:true}),link)
 const join=guest.locator('[data-do=joinRoom]')
 assert(await join.isDisabled())
 assert.equal(await guest.locator('#layer input:visible').count(),1)
 assert.equal(await guest.locator('#netMode,[data-do=find],[data-do=createRoom]').count(),0)
 assert.equal(await guest.inputValue('#netCode'),link.slice(-8))
 await guest.fill('#netNick','TesteAna');await hit(guest,'joinRoom')
 await guest.waitForFunction(()=>document.querySelector('#netMsg')?.textContent.includes('em uso'))
 assert.equal(await guest.inputValue('#netNick'),'TesteAna')
 await guest.fill('#netNick','TesteBia')
 await guest.waitForTimeout(350)
 await guest.screenshot({path:__dirname+'/convite-mobile.jpg',quality:90})
 await guest.press('#netNick','Enter')
 await guest.waitForSelector('#lobbyAway').catch(async e=>{console.log('guest',await guest.locator('h2,#tip').allTextContents());throw e})
 assert((await guest.innerText('#lobbyAway')).includes('TesteAna'))
 assert.equal(await guest.inputValue('#inviteLink'),link)
 assert(await guest.isHidden('#tip'))
 console.log('Guest can use the same invitation while host is away')
 await hide(host,false)
 await Promise.all([host,guest].map(p=>p.waitForSelector('#tip:visible')))
 assert.equal(await host.evaluate(()=>window.resumed),before+1)
 await host.waitForSelector('[data-key=Space]')
 assert(await host.evaluate(()=>!localStorage.getItem('ma6.privateLobby')&&!sessionStorage.getItem('ma6.privateLobby')))
 assert.deepEqual(errors,[])
 console.log('Host returned and match started OK')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e.message.slice(0,330));process.exitCode=1}).finally(()=>server?.kill())
