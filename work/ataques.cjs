const fs=require('fs'),assert=require('node:assert/strict')
const {attacks}=require('./attacks.js'),{room}=require('./sala.js')
assert.equal(attacks.length,12)
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0].replace("viewport:{width:1152,height:648}","viewport:{width:390,height:844},hasTouch:true,isMobile:true")
eval(setup+`
p.setDefaultTimeout(6000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
const input=await p.context().newCDPSession(p)
const touch=(type,...touchPoints)=>input.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
const at=async(selector,id=1)=>{
 const r=await p.locator(selector).boundingBox()
 return {id,x:r.x+r.width/2,y:r.y+r.height/2}
}
const prep='start();turn=0;launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);present=0;touch.show("attack");run(.01);render(.016)'
await ev('options.mobile=1;options.attackmode=1;options.quality=1;start();touch.show("serve");render(.016)')
await p.tap('#browseShots');await p.tap('[data-shot=Attack12]')
assert(await ev('phase==="ready"&&!queued'))
await ev(prep)
assert.equal(await p.innerText('[data-key=Attack12]'),'Pingo paraguaio')
await p.tap('[data-key=Attack12]')
assert.equal(await ev('shot'),12)
for(const [w,h] of [[390,844],[280,580],[320,480],[568,250],[480,320],[844,390],[360,414]]){
 await p.setViewportSize({width:w,height:h});await p.waitForTimeout(130)
 await ev(prep)
 await p.tap('[data-choose]')
 await p.waitForSelector('#shotMenu:visible')
 assert.deepEqual(await p.locator('[data-shot]').allTextContents(),attacks.map(a=>a.label))
 const bad=await p.evaluate(()=>[...document.querySelectorAll('#shotMenu,#shotMenu button')].filter(b=>{
 const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5||b.scrollWidth>b.clientWidth+1
 }).map(b=>b.id||b.textContent))
 console.log(w,bad)
 await p.screenshot({path:'work/picker'+w+'.jpg',quality:88})
 assert.equal(bad.length,0)
 await p.tap('[data-close]')
 assert(!await ev('queued'))
}
await p.setViewportSize({width:390,height:844})
await p.waitForTimeout(130)
for(const {key,label,id} of attacks){
 await ev(prep)
 await p.tap('[data-choose]')
 await p.tap('[data-shot='+key+']')
 const result=await ev('render(.016);[shot,queued,flight.trick||moves[shot],flight.releasedAt,!!flight.manualAim]')
 console.log(key,result)
 assert.equal(result[2],label)
 if(id)assert.equal(result[0],id)
 assert(result[1]&&result[3]!=null&&!result[4])
}
for(const key of ['Attack9','Attack12','KeyT','KeyY','Attack15','KeyB']){
 await ev(prep)
 await p.tap('[data-choose]')
 const a=await at('[data-shot='+key+']'),stick=await at('#stick',2)
 await touch('Start',a);await touch('Start',a,stick)
 await touch('Move',a,{...stick,x:stick.x+33,y:stick.y-17})
 await p.waitForFunction(()=>window.check('flight.manualAim'))
 await touch('End')
 const [x,z,end]=await ev('(()=>{const x=aimX,z=aimZ;players[active].pos.copy(plan(shot).pos);execute(players[active],shot);return [x,z,flight.loc(flight.timeTo(.112)).toArray()]})()')
 // The backwards tip always drops just behind the net, even with a deep aim.
 const depth=key==='Attack12'?-1.45:z
 assert(x>1&&z<-5.5&&Math.abs(x-end[0])<.65&&Math.abs(depth-end[2])<.65,key+' missed '+[x,z,end])
}
await ev('options.mobile=2;touch.off();'+prep)
for(const {label,shortcut,id} of attacks){
 const item=await p.locator('#bar kbd').evaluateAll((ks,s)=>ks.find(k=>k.textContent===s)?.parentElement.lastChild.textContent,id===10?'Z + ↓ + →':id===11?'Z + ←':shortcut)
 assert.equal(item,label)
}
const online='versus([0,0,1,1],["A","B","C","D"],0,ID,true);turn=1;launch(V(1,1.5,-2.7),V(-1.6,2.5,-1.3),1.31,1,2,2,1);present=0;touch.show("attack")'
await ev('options.mobile=1;'+online.replace('ID','1')+';window.sent=[];socket={send:m=>window.sent.push(m)}')
await p.tap('[data-choose]')
const a=await at('[data-shot=Attack9]'),stick=await at('#stick',2)
await touch('Start',a);await touch('Start',a,stick)
await touch('Move',a,{...stick,x:stick.x+34,y:stick.y+22})
await touch('End')
const sent=await ev('window.sent')
let received=[]
const host={readyState:1,send:s=>received.push(JSON.parse(s))},guest={readyState:1,send(){}}
const r=room('ABCD1234',{load:()=>null,save(){},set:(s,m)=>s.meta=m,get:s=>s.meta,sockets:()=>[guest,host]})
r.message(host,JSON.stringify({type:'create',mode:0,nick:'A'}))
r.message(guest,JSON.stringify({type:'join',nick:'B'}))
received=[]
for(const k of ['KeyH','KeyL']){
 r.message(guest,JSON.stringify({type:'key',k,on:true}))
 r.message(guest,JSON.stringify({type:'aim',k,x:1,z:-4}))
}
assert.deepEqual(received,[])
for(const m of sent)r.message(guest,JSON.stringify(m))
await ev(online.replace('ID','0'))
const result=await ev('('+JSON.stringify(received)+').forEach(onNet);[aimX,aimZ,shot,flight.releasedAt]')
console.log('guest',result)
assert(result[0]<-1&&result[1]>-4.5&&result[2]===9&&result[3]!=null)
// The guest's aim must be preserved in both directions, even after release.
for(const side of [-1,1]){
 received=[]
 for(const m of [{type:'key',k:'KeyY',on:true},{type:'aim',k:'KeyY',x:side*3.2,z:-4.8},{type:'key',k:'KeyY',on:false}]){
  r.message(guest,JSON.stringify(m))
 }
 await ev(online.replace('ID','0'))
 const [kind,decoy,dest,clearance]=await ev('('+JSON.stringify(received)+').forEach(onNet);multiHUD();(()=>{const fake=flight.decoy,actor=players[active],src=flight;actor.pos.set(-1.56,0,-2.15);for(let i=0;i<145&&flight===src;i++)run(1/90);return [flight.kind,fake,flight.loc(flight.duration).x,flight.loc(flight.netTime).y]})()')
 assert.equal(kind,17)
 assert(!decoy)
 assert(dest*side>2.5&&clearance>2.28,[dest,clearance])
}
assert.deepEqual(errors,[])
console.log('Selector, names, analog and guest relay OK')
}finally{await b.close()} })()`)
