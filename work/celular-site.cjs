const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
const url='https://mare-alta-6.futevolei-br.workers.dev/'
async function test(){
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:3})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message.slice(0,72)))
 const page=await p.goto(url)
 assert.equal(page.status(),200)
 console.log('HTML publicado igual ao arquivo local:',(await page.body()).equals(fs.readFileSync('work/public6/index.html')))
 const tap=k=>p.tap('[data-do="'+k+'"]')
 await tap('train')
 assert.equal(await p.locator('#lab [data-do^=move]').count(),17)
 await tap('exit');await tap('prefs')
 await p.selectOption('#cfgQuality','1');await p.tap('#prefs button')
 await tap('quick');await tap('start')
 await p.waitForSelector('#touchActions button')
 await p.waitForTimeout(650)
 const size=()=>p.locator('#game').evaluate(c=>[c.width,c.height])
 const low=await size()
 console.log('Econômico',low)
 assert(low[0]>=560)
 await p.screenshot({path:'work/online-phone.jpg',scale:'css',quality:92})
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(450)
 for(const profile of [2,3,4]){
 await tap('prefs');await p.selectOption('#cfgQuality',String(profile));await p.tap('#prefs button')
 await p.waitForTimeout(390)
 console.log(profile,await size())
 if(profile===2)await p.screenshot({path:'work/online-wide.jpg',scale:'css',quality:93})
 }
 await p.tap('#touchActions button')
 await p.waitForFunction(()=>!document.querySelector('[data-key=Space]'))
 assert.equal(await p.evaluate(async()=>Array.isArray((await (await fetch('/api/ranking')).json()).table)),true)
 assert.deepEqual(errors,[])
 console.log('Treino, perfis, rotação, saque e ranking OK')
 }finally{await browser.close()}
}
test().catch(e=>{console.log(e.message.slice(0,230));process.exitCode=1})
