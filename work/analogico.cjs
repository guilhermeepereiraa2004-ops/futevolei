const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0].replace("viewport:{width:1152,height:648}","viewport:{width:390,height:844},hasTouch:true,isMobile:true")
eval(setup.replace('await p.setContent',`await p.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:'<html></html>'}));await p.goto('http://localhost/');await p.setContent`)+`
const input=await p.context().newCDPSession(p)
const touch=(type,...touchPoints)=>input.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
const at=async(selector,id=1)=>{
 const r=await p.locator(selector).boundingBox()
 return {id,x:r.x+r.width/2,y:r.y+r.height/2}
}
const prep='start();turn=0;launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);present=0;touch.show("attack");run(.01);render(.016)'
await ev("options.mobile=1;options.quality=1")
assert.equal(await ev("options.attackmode"),0)
for(const [width,height] of [[390,844],[568,250],[320,480]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(120)
 await ev(prep)
 assert.deepEqual(await p.locator('#touchActions button').allTextContents(),['Cabeça','Shark','Ombro','Voo da Águia'])
 assert(await p.locator('#browseShots').isHidden())
 assert(await p.locator('#touchActions [data-key=KeyY]').evaluate(b=>{
 const r=b.getBoundingClientRect()
 return b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1&&r.right<=innerWidth&&r.bottom<=innerHeight
 }),'Voo da Águia cortado em '+width+'x'+height)
 const r=await p.locator('#stick').boundingBox(),stick=await at('#stick',2)
 const target=(x,y)=>({...stick,x:stick.x+r.width*x/2,y:stick.y+r.height*y/2})
 for(const [key,steps] of [
 ['KeyX',[[0,0,9],[0,.9,8],[-.81,-.7,11],[.8,-.7,6],[.7,.7,10]]],
 ['KeyB',[[0,0,5],[.7,.75,15],[-.7,0,13],[.8,-.7,14]]],
 ['KeyT',[[.6,-.5,16],[-.65,.54,16]]],
 ['KeyY',[[-.8,-.61,17],[.54,.79,17]]]]){
 await ev(prep)
 const a=await at('[data-key='+key+']')
 assert(a.x>0&&a.x<width&&a.y>0&&a.y<height)
 await touch('Start',a);await touch('Start',a,stick)
 for(const [x,y,n] of steps){
 await touch('Move',a,target(x,y))
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const [s,u,v,trick,move,manual]=await ev('[shot,aimX,aimZ,flight.trick,!!(keys.KeyA||keys.KeyD||keys.KeyW||keys.KeyS),flight.manualAim]')
 assert.equal(s,n,JSON.stringify({width,key,x,y,s,n,u,v}))
 assert(!move&&manual)
 assert(Math.abs(u-Math.min(3.9,Math.max(-3.9,x*1.15*3.9)))<.1)
 assert(Math.abs(v-Math.max(-7.9,Math.min(-1.4,-5.1+y*1.15*(y<0?2.8:3.7))))<.1)
 if(key==='KeyY')assert.equal(trick,null)
 }
 if(key==='KeyX')await shot('analog'+width,'render(.016)')
 await touch('End')
 assert(await ev('flight.releasedAt!=null&&!keys.'+key))
 const [x,z,landing]=await ev('players[active].pos.copy(plan(shot).pos);let tx=aimX,tz=aimZ;execute(players[active],shot);[tx,tz,flight.loc(flight.timeTo(.112)).toArray()]')
 assert(Math.abs(landing[0]-x)<.65&&Math.abs(landing[2]-z)<.65,JSON.stringify({key,x,z,landing}))
 }
 await ev(prep)
 const head=await at('[data-key=KeyX]'),down=target(0,.8)
 await touch('Start',down);await touch('Start',down,head)
 assert(await ev('shot===8&&flight.manualAim&&!keys.KeyS'))
 await touch('End')
 await ev(prep)
 const f=await at('[data-key=KeyY]')
 await touch('Start',f);await touch('Move',{...f,y:f.y+35});await touch('End')
 assert.deepEqual(await ev('[shot,flight.trick,!!keys.KeyY]'),[12,null,false])
 await ev(prep)
 await p.tap('[data-key=KeyX]')
 assert(await ev('shot===6&&queued'))
 console.log(width,'OK')
}
await ev('settings()')
await p.screenshot({path:'work/analogsettings.jpg',quality:90})
await p.selectOption('#cfgAttackMode','1')
await p.tap('#prefs button')
await ev(prep)
assert(await p.isVisible('[data-choose]'))
assert.equal(await ev('loadPref("attackmode")'),'1')
await p.reload()
await p.setContent(html.split('<script>')[0]);await p.addScriptTag({content:code})
assert.equal(await ev("options.attackmode"),1)
}finally{await b.close()} })()`)
