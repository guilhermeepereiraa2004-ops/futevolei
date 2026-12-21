const {room}=require('./sala.js')
const assert=require('node:assert/strict'),{chromium}=require('playwright-core'),{fork}=require('node:child_process')
function protocol(mode){
 const peers=Array.from({length:mode===0?2:4},()=>({readyState:1,send(raw){this.last=JSON.parse(raw)}}))
 let saved,history=[]
 const logic=room('AABBCCDD',{load:()=>null,save:r=>saved=r,sockets:()=>peers.filter(p=>p.meta),get:p=>p.meta,set:(p,v)=>p.meta=v,finish:g=>history.push(g)})
 const send=(i,d)=>logic.message(peers[i],JSON.stringify(d))
 peers.forEach((_,i)=>send(i,{type:i?'join':'create',mode,nick:'P'+i}))
 if(mode===1){send(0,{type:'partner',id:3});send(0,{type:'begin',teams:saved.teams})}
 const done=()=>{
 const rounds=mode===2?3:1,partners=[]
 for(let n=0;n<rounds;n++){
 const {match,order}=peers[0].last
 assert(match)
 partners.push(order[order.indexOf(0)^1])
 send(0,{type:'end',match,score:[7,4]})
 assert.equal(peers[0].last.match,match)
 if(n<rounds-1)send(0,{type:'next'})
 }
 if(mode===2)assert.deepEqual(partners.sort(),[1,2,3])
 }
 for(let j=0;j<3;j++){
 done()
 const prev=saved.order.slice(),old=peers[0].last.match
 const vote=(i,ready=true,rev=saved.rev)=>send(i,{type:'rematch',rev,ready})
 vote(1);vote(1);assert.equal(saved.again.ready.filter(Boolean).length,1)
 vote(1,false)
 if(mode&&j===1){
 const rev=saved.rev,alt=prev[prev.indexOf(0)^2]
 send(2,{type:'partner',rev,id:alt});assert.equal(saved.rev,rev)
 vote(1);send(0,{type:'partner',rev,id:alt});vote(1,true,rev)
 assert(saved.again.ready.every(x=>!x))
 assert.notDeepEqual(prev,saved.again.order)
 }else assert.deepEqual(saved.again.order,prev)
 const expected=saved.again.order.slice()
 for(let i=1;i<peers.length;i++)vote(i)
 assert(!saved.playing);vote(0)
 assert(saved.playing);assert(saved.totals.every(x=>x===0))
 assert.deepEqual(saved.order,expected)
 const count=history.length
 send(0,{type:'end',match:old,score:[7,1]})
 assert.equal(history.length,count)
 }
 assert.equal(history.length,new Set(history.map(g=>g.id)).size)
 console.log('mode',mode,'distinct results',history.length)
}
for(const mode of [0,1,2])protocol(mode)
const server=fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4195',HOST:'127.0.0.1'}})
async function test(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 try{
 const pages=[],errors=[],users=['Lia','Beto','João','Davi']
 const click=(p,k)=>p.click('[data-do="'+k+'"]')
 let link='http://127.0.0.1:4195/'
 for(let i=0;i<4;i++){
 const p=await browser.newPage({viewport:i===3?{width:1100,height:700}:{width:i===1?320:390,height:i===1?568:844},isMobile:i!==3,hasTouch:i!==3})
 pages.push(p);p.setDefaultTimeout(25000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
 if(location.hostname!=='127.0.0.1')return
 const WS=WebSocket
 window.WebSocket=class extends WS{
 constructor(...args){super(...args);window.testRoom=this
 this.addEventListener('message',e=>{const msg=JSON.parse(e.data);if(msg.type==='start')window.testMatch=msg.match})}
 }
 })
 await p.goto(link)
 if(!i)await click(p,'network')
 await p.fill('#netNick',users[i])
 if(!i)await p.selectOption('#netMode','1')
 await click(p,i?'joinRoom':'createRoom')
 await p.waitForSelector('.pairRoom')
 if(!i)link=await p.inputValue('#inviteLink')
 }
 const [host,first,second,last]=pages
 const confirm=async p=>click(p,'voteAgain')
 const all=fn=>Promise.all(pages.map(fn))
 let points=7
 const finish=async()=>{
 await host.evaluate(n=>window.testRoom.send(JSON.stringify({type:'end',match:window.testMatch,score:[n,5]})),points)
 await all(p=>p.waitForSelector('#againGrid'))
 }
 const check=async names=>all(async p=>{
 await p.waitForSelector('#tip:visible')
 assert((await p.textContent('#board header')).includes('Até '+points))
 assert.deepEqual(await p.locator('#board label').allTextContents(),names)
 assert.deepEqual(await p.locator('#board b').allTextContents(),['0','0'])
 })
 const count=(p,n)=>p.waitForFunction(n=>document.querySelector('#againCount')?.textContent.startsWith(n+' de'),n)
 await host.selectOption('#netPartner','3')
 await click(host,'beginPairs')
 const same=['Lia / Davi','Beto / João']
 await check(same)
 await finish()
 await confirm(first);await count(first,1)
 await host.click('.choice:has(#netAgainPoints)')
 await host.getByRole('option',{name:'18 pontos'}).click()
 points=18
 await all(p=>count(p,0))
 await first.waitForFunction(()=>document.querySelector('#againPoints')?.textContent.includes('18 pontos'))
 assert.equal(await first.locator('#netAgainPoints').count(),0)
 await all(confirm)
 await check(same)
 await finish()
 await confirm(first);await confirm(last);await count(host,2)
 await host.screenshot({path:__dirname+'/rematch.jpg',quality:90})
 await first.screenshot({path:__dirname+'/rematch-small.jpg',quality:90})
 await host.selectOption('#netAgainPoints','7')
 points=7
 await all(p=>count(p,0))
 await host.selectOption('#netRematchPartner','1')
 await all(p=>count(p,0))
 await first.waitForFunction(()=>document.querySelector('#againPoints')?.textContent.includes('7 pontos')&&document.querySelector('#againGrid .lime').textContent.includes('Beto'))
 await all(async p=>assert.equal(await p.locator('#againGrid .confirmed').count(),0))
 await second.evaluate(()=>window.testRoom.close())
 await host.waitForSelector('#waiting:visible')
 await host.waitForSelector('#waiting',{state:'hidden'})
 await second.waitForSelector('#againGrid')
 await all(confirm)
 await check(['Lia / Beto','Davi / João'])
 await host.tap('[data-key=Space]')
 await first.waitForFunction(()=>document.querySelector('#tip').textContent.includes('Defesa'))
 await finish()
 assert.deepEqual(Object.fromEntries(await host.evaluate(async()=> (await (await fetch('/api/ranking')).json()).table)),{Lia:9,Davi:7,Beto:5,'João':3})
 await click(last,'home')
 await host.waitForSelector('#vacancies .openSeat')
 assert.equal(await host.locator('[data-do=voteAgain]').count(),0)
 assert.deepEqual(errors,[])
 await last.close()
 assert.equal(await host.inputValue('#inviteLink'),link)
 const sub=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 pages[3]=sub
 sub.on('pageerror',e=>errors.push(e.message))
 await sub.goto(link)
 await sub.fill('#netNick','Cris');await click(sub,'joinRoom')
 await all(p=>count(p,0))
 assert((await sub.textContent('.finalScore')).includes('Davi'))
 assert(!(await sub.textContent('.finalScore')).includes('Cris'))
 assert((await sub.textContent('#againGrid')).includes('Cris'))
 await all(confirm)
 await check(['Lia / Beto','Cris / João'])
 assert.deepEqual(errors,[])
 console.log('Same room, cancel, reset, reconnect, swap, serve, local ranking and substitution before rematch OK')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e.message.slice(0,340));process.exitCode=1}).finally(()=>server.kill())
