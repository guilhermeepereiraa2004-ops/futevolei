// Run after build.cjs. Exercise the public distribution with a local HTTP origin.
const fs=require('node:fs'),http=require('node:http'),z=require('node:zlib')
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
process.chdir(__dirname)
const types={html:'text/html',js:'text/javascript',mp4:'video/mp4',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json'}
const hits=[]
let stall=false,fail=false
const server=http.createServer((req,res)=>{
 const path=req.url==='/'?'/index.html':req.url
 hits.push(path)
 if(stall&&path==='/index.html')return
 if(fail&&path.startsWith('/assets/game-')){res.writeHead(503);res.end();return}
 const type=types[path.split('.').pop()]
 if(!type||!/^\/(assets\/)?[\w.-]+$/.test(path)||!fs.existsSync('public6'+path)){
  res.writeHead(404);res.end();return
 }
 const data=fs.readFileSync('public6'+path)
 res.writeHead(200,{'Content-Type':type,'Content-Encoding':'gzip',
  'Cache-Control':path.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache'})
 res.end(z.gzipSync(data))
})
async function test(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const cdp=await p.context().newCDPSession(p)
  const limit=bytes=>cdp.send('Network.emulateNetworkConditions',{offline:false,downloadThroughput:bytes,uploadThroughput:-1,latency:80})
  await cdp.send('Network.enable')
  await limit(128*1024)
  const start=Date.now()
  const menu=p.locator('[data-do=career]')
  await p.goto(url,{waitUntil:'commit'})
  await p.locator('#boot').waitFor()
  console.log('Loading screen (ms)',Date.now()-start)
  await menu.waitFor()
  console.log('First menu (ms at 128 KiB/s)',Date.now()-start)
  assert.equal(await p.locator('#boot').count(),0)
  await limit(-1)
  await p.waitForFunction(()=>navigator.serviceWorker.controller!=null,null,{timeout:20000})
  await p.evaluate(async()=>{const cache=await caches.open((await caches.keys())[0]);if((await cache.keys()).length<9)throw Error('Missing offline content')})
  const n=hits.length
  stall=true
  const again=Date.now()
  await p.reload({waitUntil:'domcontentloaded',timeout:6000})
  await menu.waitFor()
  console.log('Menu with stalled connection (ms)',Date.now()-again)
  assert(!hits.slice(n).some(path=>path.startsWith('/assets/')))
  stall=false
  assert(!hits.some(p=>p.startsWith('/assets/bia-')))
  await menu.tap()
  await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('bia-origem')))
  assert(!hits.some(p=>p.endsWith('.mp4')))
  await p.tap('[data-do=storyWatch]')
  await p.waitForFunction(()=>document.querySelector('#memories video')?.currentTime>0)
  await p.tap('#memories header button')
  await p.context().setOffline(true)
  await p.reload()
  await menu.tap()
  await p.tap('[data-do=storyWatch]')
  await p.waitForFunction(()=>document.querySelector('#memories video')?.currentTime>0)
  await p.tap('#memories header button')
  console.log('Lazy album and offline video replay OK')
  await p.locator('[data-do=storyPick0]').first().waitFor()
  await p.locator('[data-do=home]').first().tap()
  await p.tap('[data-do=quick]')
  await p.tap('[data-do=start]')
  await p.locator('#board:visible').waitFor()
  assert.deepEqual(errors,[])
  await p.close()
  fail=true
  const q=await b.newPage()
  await q.goto(url)
  await q.locator('#boot button').waitFor({timeout:4000})
  fail=false
  await q.locator('#boot button').click()
  await q.locator('[data-do=career]').waitFor()
  console.log('Offline career, quick match, and retry OK')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();server.closeAllConnections()})
