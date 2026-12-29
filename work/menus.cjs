// Run from the repository root after node work/build.cjs.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 const errors=[]
 try{
  for(const mobile of [false,true]){
   const p=await b.newPage({hasTouch:mobile,isMobile:mobile,viewport:mobile?{width:390,height:844}:{width:1280,height:720}})
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(9000)
   await p.route('http://localhost:4204/',r=>r.fulfill({path:'work/public6/index.html',contentType:'text/html'}))
   await p.route('http://localhost:4204/assets/*',r=>r.fulfill({path:'work/public6'+new URL(r.request().url()).pathname}))
   await p.goto('http://localhost:4204/')
   await p.evaluate(()=>document.fonts.ready)
   const press=s=>mobile?p.tap(s):p.click(s)
   const click=k=>press('[data-do="'+k+'"]')
   const open=id=>press('.choice:has(#'+id+')')
   const choose=async(id,i)=>{
    await open(id)
    await press('#choices [role=option]:nth-child('+(i+1)+')')
    await p.waitForSelector('#choices',{state:'detached'})
    assert.equal(await p.inputValue('#'+id),String(i))
   }
   const sizes=mobile?[[280,580],[320,480],[360,740],[390,844],[568,250],[667,320],[844,390],[430,932]]:[[1024,600],[1366,768],[1440,900],[1280,720]]
   async function layout(section){
    for(const [width,height] of sizes){
     await p.setViewportSize({width,height})
     await p.waitForTimeout(50)
     const problem=await p.evaluate(()=>{
      const layer=document.querySelector('#layer')
      if(layer.scrollWidth>innerWidth+1)return 'overflow '+layer.scrollWidth
      const checks=layer.querySelectorAll('input,button,.choice')
      for(const el of checks){
       const r=el.getBoundingClientRect()
       if(r.width&& (r.left<-1||r.right>innerWidth+1))return el.outerHTML.slice(0,120)
      }
     })
     assert(!problem,section+' '+width+'x'+height+' '+problem)
    }
   }
   await layout('menu')
   await click('quick');await layout('quick')
   const venues=async id=>assert.deepEqual(await p.locator('#'+id+' option').evaluateAll(all=>all.map(o=>o.value)),['0','2','3','4','5','6'])
   await venues('site')
   await open('site');await press('#choices [role=option]:nth-child(2)')
   assert.equal(await p.inputValue('#site'),'2')
   await choose('level',2)
   await open('opponent')
   if(!mobile){
    await p.keyboard.press('End');await p.keyboard.press('Enter')
    assert(await p.evaluate(()=>document.querySelector('#opponent').selectedIndex>0))
   }else await press('#choices header button')
   await open('level')
   await p.keyboard.press('Escape')
   await p.waitForSelector('#choices',{state:'detached'})
   assert.equal(await p.inputValue('#level'),'2')
   await click('home');await click('network');await layout('network')
   await venues('netSite')
   assert.equal(await p.inputValue('#netSite'),'2')
   await choose('netMode',1)
   await click('home');await click('prefs')
   await choose('cfgQuality',2)
   await press('#prefs .primary')
   await click('prefs');assert.equal(await p.inputValue('#cfgQuality'),'2')
   await press('#prefs .primary')
   await click('help');await press('.chapter:nth-of-type(2) summary')
   await click('home');await click('cups');await layout('cups')
   await click('cup2');await venues('site')
   assert.equal(await p.inputValue('#site'),'6')
   await click('cups');await click('cup1');await choose('level',0)
   await p.close()
   console.log((mobile?'Touch':'Desktop')+' menu, lists, preferences, tournaments OK')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
