const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
const live=process.argv[2]==='publico',url=live?'https://mare-alta-6.futevolei-br.workers.dev/':'http://127.0.0.1:4186/'
async function test(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const res=await p.goto(url)
 if(live)assert((await res.body()).equals(fs.readFileSync('work/public6/index.html')))
 p.setDefaultTimeout(9500)
 const click=k=>p.click('[data-do="'+k+'"]')
 await click('quick');await click('start')
 await p.waitForSelector('#bar kbd')
 assert.equal(await p.isVisible('#pad'),false)
 const hints=await p.locator('#bar').innerText()
 for(let name of ['Sacar','Peito','Chapa','Coxa','Cabeça','Shark'])assert(hints.includes(name),name)
 await p.keyboard.press('Space')
 await p.waitForFunction(()=>!document.querySelector('#tip').innerText.toLowerCase().includes('sacar'))
 console.log('Desktop keyboard and serve OK')
 await p.close()
 const q=await b.newPage({viewport:{width:320,height:480},hasTouch:true,isMobile:true})
 q.on('pageerror',e=>errors.push(e.message))
 const tap=k=>q.tap('[data-do="'+k+'"]')
 await q.goto(url)
 await tap('network')
 for(const [width,height] of [[320,480],[280,580],[568,250],[360,414],[480,320],[375,640]]){
 await q.setViewportSize({width,height});await q.waitForTimeout(120)
 assert(await q.evaluate(()=>{const layer=document.querySelector('#layer');return layer.scrollWidth<=innerWidth&&[...layer.querySelectorAll('input,select,button')].every(el=>el.getBoundingClientRect().right<=innerWidth+1)}),'network overflow '+width)
 }
 await tap('home');await tap('quick');await tap('start')
 await q.waitForSelector('#pad:not([hidden])')
 for(const [width,height] of [[320,480],[568,250],[360,640]]){
 await q.setViewportSize({width,height});await q.waitForTimeout(240)
 assert(await q.evaluate(()=>['#game','#stick','#touchActions button','#tip','#board'].every(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.width&&r.left>=-1&&r.top>=-1&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1})))
 }
 await q.tap('[data-key=Space]')
 await q.waitForSelector('[data-key=Space]',{state:'hidden'})
 const cover=q.locator('#touchActions [data-key=KeyZ]')
 assert(await cover.isVisible()&&await cover.isDisabled())
 assert.equal(await cover.textContent(),'Defesa')
 const spot=await cover.boundingBox()
 await q.waitForTimeout(350)
 assert.deepEqual(await cover.boundingBox(),spot)
 assert.deepEqual(errors,[])
 console.log('Mobile menus, rotation, serve and pinned defense OK')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e.message.slice(0,390));process.exitCode=1})
