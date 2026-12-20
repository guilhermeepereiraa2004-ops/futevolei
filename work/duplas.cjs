const {chromium}=require('playwright-core'),{fork}=require('node:child_process'),assert=require('node:assert/strict')
const {room}=require('./sala.js')
function checkTeams(){
 let saved,game
 const players=Array.from({length:4},()=>({readyState:1,send(msg){this.last=JSON.parse(msg)}}))
 const logic=room('8899AABB',{load:()=>null,save:r=>saved=r,get:p=>p.meta,set:(p,m)=>p.meta=m,sockets:()=>players.filter(p=>p.meta),finish:g=>game=g})
 const post=(id,m)=>logic.message(players[id],JSON.stringify(m))
 const begin=(id,teams=saved.teams)=>post(id,{type:'begin',teams})
 for(let i=0;i<4;i++)post(i,{type:i?'join':'create',mode:1,nick:'P'+i})
 begin(0)
 assert(!saved.started)
 post(1,{type:'partner',id:2})
 assert.deepEqual(saved.teams,[-1,-1,-1,-1])
 for(let i=0;i<3;i++)post(i,{type:'pick',id:3,side:0})
 assert.deepEqual(saved.teams,[0,0,-1,-1])
 post(0,{type:'partner',id:3})
 begin(3)
 begin(0,[0,0,1,1])
 assert(!saved.started)
 begin(0)
 assert.deepEqual(saved.order,[0,3,1,2])
 post(0,{type:'partner',id:2})
 post(0,{type:'end',score:[7,4]})
 assert.deepEqual(game.players.map(p=>p.pts),[3,1,1,3])
 console.log('Capacity, start permissions, stale lineup, scoring OK')
}
checkTeams()
const live=process.argv[2]==='publico',base=live?'https://mare-alta-6.futevolei-br.workers.dev/':'http://127.0.0.1:4196/'
const server=live?null:fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4196',HOST:'127.0.0.1'}})
async function test(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 try{
 const users=['Guilherme','Beto','Lia','Davi'],pages=[],errors=[]
 const click=(p,k)=>p.click('[data-do="'+k+'"]')
 const pick=(p,n)=>p.click('[data-side="'+n+'"]')
 let link=base
 for(let i=0;i<4;i++){
 const p=await b.newPage({viewport:i===2?{width:1100,height:700}:{width:i===1?320:390,height:i===1?568:844},isMobile:i!==2,hasTouch:i!==2})
 pages.push(p)
 p.setDefaultTimeout(24000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(link)
 if(!i)await click(p,'network')
 await p.fill('#netNick',users[i])
 if(!i){
 await p.selectOption('#netMode','1')
 assert.equal(await p.inputValue('#netPoints'),'7')
 await p.click('.choice:has(#netPoints)')
 await p.getByRole('option',{name:'18 pontos'}).click()
 }
 await click(p,i?'joinRoom':'createRoom')
 await p.waitForSelector('.pairRoom')
 if(!i){
 link=await p.inputValue('#inviteLink')
 assert.match(link,/#sala=[A-F0-9]{8}$/)
 await p.screenshot({path:__dirname+'/pairs-invite.jpg'})
 await pick(p,1)
 }else if(i===1)await pick(p,0)
 }
 const [host,first,second,last]=pages
 await host.waitForSelector('#netPartner')
 await host.waitForSelector('.blue.chosen')
 assert.equal(await host.inputValue('#netRoomPoints'),'18')
 for(const n of [18,7,18]){
 if(String(n)!==await host.inputValue('#netRoomPoints')){
 await host.click('.choice:has(#netRoomPoints)')
 await host.getByRole('option',{name:n+' pontos'}).click()
 }
 await Promise.all(pages.slice(1).map(p=>p.waitForFunction(n=>document.querySelector('#roomPoints')?.textContent.includes(n+' pontos'),n)))
 }
 assert.equal(await first.locator('#netRoomPoints').count(),0)
 assert(await host.isDisabled('[data-do=beginPairs]'))
 assert.equal(await first.locator('[data-do=beginPairs]').count(),0)
 await pick(second,1)
 await last.waitForSelector('.blue button:disabled')
 await pick(last,0)
 await host.waitForSelector('[data-do=beginPairs]:enabled')
 await pick(second,-1)
 await host.waitForSelector('[data-do=beginPairs]:disabled')
 await host.selectOption('#netPartner','3')
 await Promise.all(pages.map(p=>p.waitForFunction(()=>document.querySelector('.blue')?.textContent.includes('Davi')&&document.querySelector('.lime')?.textContent.includes('Lia'))))
 await host.screenshot({path:__dirname+'/pairs-ready.jpg'})
 await first.screenshot({path:__dirname+'/pairs-guest.jpg'})
 await second.screenshot({path:__dirname+'/pairs-desktop.jpg'})
 for(const p of pages)assert(await p.evaluate(()=>document.querySelector('#layer').scrollWidth<=innerWidth+1))
 await click(host,'beginPairs')
 for(const [i,p] of pages.entries()){
 await p.waitForSelector('#tip:visible')
 await p.waitForFunction(()=>document.querySelector('#bar').textContent.includes('Você controla'))
 assert.match(await p.textContent('#board header'),/Até 18/i)
 const labels=await p.locator('#board label').allTextContents()
 assert.deepEqual(labels,['Beto / Lia','Guilherme / Davi'])
 assert((await p.textContent('#bar')).includes('Você controla '+users[i]+' '))
 }
 await first.waitForSelector('[data-key=Space]')
 for(const [i,p] of pages.entries())await p.screenshot({path:__dirname+'/side-2v2-'+i+'.jpg',quality:88})
 for(const p of [host,last]){
 const defense=p.locator('#touchActions [data-key=KeyZ]')
 assert.equal(await defense.textContent(),'Defesa')
 assert(await defense.isVisible()&&await defense.isDisabled())
 }
 await first.tap('[data-key=Space]')
 await host.waitForFunction(()=>document.querySelector('#tip').textContent.includes('Defesa'))
 assert.deepEqual(errors,[])
 console.log('4 players, side change, last guest partnered with host on B, independent controls and guest serve OK')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e.message.slice(0,460));process.exitCode=1}).finally(()=>server?.kill())
