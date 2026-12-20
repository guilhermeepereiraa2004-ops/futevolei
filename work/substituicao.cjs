const {room,lobbyMs}=require('./sala.js'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core'),{fork}=require('node:child_process')
function protocol(mode){
 let data,history=[],peers=[]
 const make=()=>room('AA221133',{load:()=>data,save:r=>data=r,sockets:()=>peers.filter(p=>p.meta),get:p=>p.meta,set:(p,v)=>p.meta=v,finish:g=>history.push(g)})
 let hub=make()
 const msg=(p,m)=>hub.message(p,JSON.stringify(m))
 const join=(nick,action={type:'join'})=>{
 const p={readyState:1,send:s=>p.last=JSON.parse(s),close:()=>p.readyState=3}
 peers.push(p);msg(p,{...action,nick});return p
 }
 const p0=join('Lia',{type:'create',mode}),p1=join('Beto')
 if(mode){
 join('Joao')
 if(mode===1){
 msg(p0,{type:'pick',side:1})
 msg(p1,{type:'leave'})
 assert.equal(data.teams.length,4)
 join('Beto')
 }
 join('Davi')
 if(mode===1){msg(p0,{type:'partner',id:3});msg(p0,{type:'begin',teams:data.teams})}
 }
 const m=p0.last
 assert.equal(m.type,'start')
 const pose=(p,score)=>msg(p,{type:'pose',b:'0'.repeat(748),a:[0,0,score,0,0,0,0,0,'point',0,0,0,0,0,0,0],checkpoint:{servers:[1,2],served:[true,false,false,true]}})
 pose(p0,[4,2])
 const old=p0.meta.token
 p0.readyState=3;hub.dropped(p0)
 assert.equal(join('Cris').last.type,'fail')
 data.missing[0]=Date.now()-10;hub=make();hub.expire()
 const host=peers.find(p=>p.readyState===1&&p.meta?.id===0&&p!==p0)
 assert.equal(host.last.type,'vacancy')
 assert.equal(join('Cris',{type:'resume',token:old}).last.type,'fail')
 const teammate=peers.find(p=>p.readyState===1&&p.meta?.token&&p.meta.token===data.tokens[p.meta.id]&&p!==host)
 if(teammate){
 const {id,token}=teammate.meta
 teammate.readyState=3;hub.dropped(teammate)
 assert(data.missing[id]>Date.now()+lobbyMs-2000)
 assert.equal(host.last.type,'vacancy')
 assert.deepEqual(host.last.away,[id])
 const restored=join('Retorno',{type:'resume',token,lobby:true})
 assert.equal(restored.last.type,'vacancy')
 }
 const sub=join('Cris')
 assert.deepEqual(sub.last.checkpoint.score,[4,2])
 assert.deepEqual(sub.last.order.map(i=>sub.last.names[i]),m.order.map(i=>m.names[i]==='Lia'?'Cris':m.names[i]))
 assert.equal(join('Extra').last.type,'fail')
 msg(p0,{type:'leave'});assert.equal(data.refilling,false)
 msg(host,{type:'end',match:m.match,score:[7,3]})
 assert.deepEqual(history[0].players.map(p=>p.nick).sort(),data.names.slice().sort())
 if(mode===2){
 for(let k=0;k<2;k++){
 msg(host,{type:'next'})
 assert.equal(host.last.type,'start');msg(host,{type:'end',match:host.last.match,score:[7,2]})
 }
 }
 msg(host,{type:'rematch',rev:data.rev,ready:true})
 msg(sub,{type:'leave'})
 assert.equal(host.last.type,'vacancy')
 const alt=join('Ana')
 assert.equal(alt.last.type,'end')
 assert(alt.last.lineup.includes('Cris')&&!alt.last.lineup.includes('Ana'))
 assert(alt.last.names.includes('Ana')&&alt.last.again.ready.every(v=>!v))
 for(const p of peers.filter(s=>s.readyState===1&&s.meta?.token&&s.meta.token===data.tokens[s.meta.id]))msg(p,{type:'rematch',rev:data.rev,ready:true})
 assert(data.playing);assert.equal(data.checkpoint,null)
 if(mode){
 const leave=peers.filter(s=>s.readyState===1&&s.meta?.token&&s.meta.token===data.tokens[s.meta.id]&&s!==host).slice(0,2)
 leave.forEach(s=>msg(s,{type:'leave'}))
 assert.equal(join('Fabi').last.type,'vacancy')
 assert.equal(join('Andre').last.type,'start')
 }
 console.log('mode',mode,'timeout, host transfer, score, result, replacement and rematch OK')
}
for(let i=0;i<3;i++)protocol(i)
const live=process.argv[2]==='publico'
const server=live?null:fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4193',HOST:'127.0.0.1'}})
async function test(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 try{
 let link=live?'https://mare-alta-6.futevolei-br.workers.dev/':'http://127.0.0.1:4193/'
 const errors=[],click=(p,k)=>p.click('[data-do="'+k+'"]')
 const join=async(nick,host=false)=>{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(28000);p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>d.accept())
 await p.goto(link)
 if(host)await click(p,'network')
 await p.fill('#netNick',nick)
 if(host)await p.selectOption('#netMode','1')
 await click(p,host?'createRoom':'joinRoom')
 return p
 }
 const host=await join('Lia',true)
 link=await host.inputValue('#inviteLink')
 const p1=await join('Beto');await p1.waitForSelector('.pairRoom')
 const p2=await join('Joao');await p2.waitForSelector('.pairRoom')
 const p3=await join('Davi')
 await host.selectOption('#netPartner','3')
 await click(host,'beginPairs')
 await p3.waitForSelector('#tip:visible')
 await host.tap('[data-key=Space]')
 await p1.waitForFunction(()=>document.querySelector('#board b')?.textContent==='1')
 const exit=async p=>{await p.keyboard.press('Escape');await p.waitForSelector('[data-do=network]');await p.close()}
 const check=async(p,teams)=>{
 await p.waitForSelector('#tip:visible')
 assert.deepEqual(await p.locator('#board label').allTextContents(),teams)
 assert.deepEqual(await p.locator('#board b').allTextContents(),['1','0'])
 }
 await exit(p2)
 await host.waitForSelector('#vacancies .openSeat')
 assert.equal(await host.inputValue('#inviteLink'),link)
 await host.screenshot({path:__dirname+'/substituicao.jpg'})
 let replacement
 if(!live){
 const hide=hidden=>host.evaluate(hidden=>{
 Object.defineProperty(document,'hidden',{configurable:true,value:hidden})
 document.dispatchEvent(new Event('visibilitychange'))
 },hidden)
 await hide(true)
 await host.waitForFunction(()=>sessionStorage.getItem('ma6.privateLobby'))
 await p1.waitForSelector('#vacancies .openSeat')
 assert.equal(await p1.inputValue('#inviteLink'),link)
 const p4=await join('Rafa')
 await p4.waitForFunction(()=>document.querySelector('#layer')?.textContent.includes('retorno de Lia'))
 await hide(false)
 await host.waitForSelector('#tip:visible')
 assert(await host.evaluate(()=>!sessionStorage.getItem('ma6.privateLobby')))
 console.log('Replacement joined while host was sharing link OK')
 replacement=p4
 }
 const p4=replacement||await join('Rafa')
 for(const p of [p1,p3,p4,host])await check(p,['Lia / Davi','Beto / Rafa'])
 console.log('Guest replaced with same link and score')
 await exit(host)
 await p1.waitForSelector('#vacancies .openSeat')
 assert.equal(await p1.inputValue('#inviteLink'),link)
 const p5=await join('Gabi')
 for(const p of [p1,p3,p4,p5])await check(p,['Gabi / Davi','Beto / Rafa'])
 await p5.tap('[data-key=Space]')
 await p1.waitForFunction(()=>document.querySelector('#tip').textContent.includes('Defesa'))
 assert.deepEqual(errors,[])
 console.log('Host replaced, same score, original slot and new serve OK')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1}).finally(()=>server?.kill())
