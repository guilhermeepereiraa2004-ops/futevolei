const fs=require('fs'),assert=require('node:assert/strict')
const {timingWindow,cuePacket,remoteCue,timingScore}=require('./timing.js')
const sample=(speed,force,distance,dive=false,h=0)=>{
 const f={v:{x:0,z:speed},force,quality:.75,kind:dive?8:9,age:0}
 const beat=timingWindow(f,h,1,distance,dive)
 assert(beat)
 const cue=cuePacket({...f,beat})
 assert.equal(remoteCue(cue,90)[2],Math.round(1000*beat.width))
 assert.equal(timingScore({...beat,delta:0}),1)
 return cue[2]*2
}
const normal=sample(10.5,.45,.8),strong=sample(10.5,1,.8),fast=sample(13,.45,.8)
const far=sample(10.5,.45,5.25),both=sample(13,1,5.65)
assert(strong<normal&&fast<normal&&far<normal)
assert(both<Math.min(strong,fast,far)&&both>=96)
assert(sample(4,.4,5,true)<sample(4,.4,1,true))
assert(sample(4,1,1)<normal&&sample(4,.4,5.5)<normal)
assert.equal(sample(13,1,5.65,false,1),sample(4,.4,1,false,1))
console.log('Defense window in ms',{normal,strong,fast,far,both})
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
const results=await ev(\`(()=>{
 const cases=[]
 const step=(original)=>{for(let j=0;j<320&&phase==='flight'&&flight===original;j++)run(1/90)}
 const advance=(offset)=>{let f=flight;while(f===flight&&phase==='flight'&&f.age<f.beat.at+offset)run(1/90)}
 const fmt=v=>+v.toFixed(3)
 for(const [d,l,n] of [[0,0,1],[-.25,0,1],[-.34,0,1],[-.65,0,1],[null,0,1],[0,-.24,1],[0,-.34,1],[0,-.85,1],[0,0,3],[0,0,4],[0,.26,4],[.19,0,1]]){
 keys={};start();turn=1;conf.assist=0
 players[0].pos.set(-1.9,0,5.6)
 players[1].pos.set(1.65,0,5)
 launch(V(-.5,2.6,-1.4),V(-1.6,.112,6.7),.79,0,0,0,9,1,.94)
 let a=flight
 if(!a.beat)throw Error('no heavy defense')
 if(d!==null){advance(d);playKey('KeyZ');const first=a.beat.delta;playKey('KeyZ');if(a.beat.delta!==first)throw Error('repeat')}
 step(a)
 let row=[d,l,n,hits,fmt(flight.quality),fmt(flight.loc(flight.duration).z),phase]
 cases.push(row)
 if(phase!=='flight'||hits!==1)continue
 let b=flight;advance(l);hitKey(n);step(b)
 row.push(hits,fmt(flight.quality),fmt(flight.loc(flight.duration).z),phase)
 if(phase!=='flight'||hits!==2)continue
 const c=flight;hitKey(9);step(c)
 row.push(phase,turn,flight.free,fmt(flight.duration))
 }
 return cases
})()\`)
console.log(JSON.stringify(results))
const [good,off,bad,,ignored,early,poor,rushed,thigh,instep,late,lateDefense]=results
assert(good[9]<1.5&&thigh[9]<1.5&&instep[9]<1.5)
assert(good[4]>off[4]&&off[4]>bad[4]&&bad[5]>off[5]&&off[5]>good[5])
assert(ignored[4]<.35&&ignored[5]>6)
assert(off[9]>3&&off[13]&&off[14]>1.8)
assert(!good[13]&&good[14]<1)
assert(good[9]<early[9]&&early[9]<poor[9]&&poor[9]<rushed[9]&&rushed[13])
assert(late[9]>instep[9]&&lateDefense[4]<good[4])
assert(await ev('(()=>{const f={v:{x:0,z:4},force:.45,quality:1,kind:6};return !timingWindow(f,0,1.3,.25,false)&&!timingWindow({...f,kind:0},0,1.3,5,false)&&timingWindow(f,1,1,.25,false).width>timingWindow({...f,quality:.2},1,1,3,false).width})()'))
const heavy="keys={};start();turn=1;present=0;players[0].pos.set(-1.9,0,5.6);launch(V(-.5,2.6,-1.4),V(-1.6,.112,6.7),.79,0,0,0,9,1,.94);while(flight.age<flight.beat.at)run(1/90)"
await shot("tempo-desk",heavy+';render(.33)')
await p.setViewportSize({width:360,height:640})
await shot("tempo-phone","options.mobile=1;touch.show('defend');render(.33)")
const defense=p.locator('#touchActions [data-key="KeyZ"]')
const original=await defense.boundingBox()
assert.equal(await defense.textContent(),'Defesa')
await defense.click()
assert(await ev('Math.abs(flight.beat.delta)<.04'))
await ev('while(!hits&&phase==="flight")run(1/90);while(flight.age<flight.beat.at)run(1/90)')
await shot('tempo-set','for(let i=0;i<110&&!hits;i++)run(1/90);touch.show("set");render(.33)')
await p.locator('#touchActions [data-key="KeyC"]').click()
assert(await ev('shot===3&&Math.abs(flight.beat.delta)<.04'))
const pingo="keys={};start();turn=1;players[0].pos.set(-1.95,0,5.15);launch(V(-1.45,2.46,-1.22),V(-.58,.112,1.65),1.14,0,0,0,8);while(flight.age<flight.beat.at)run(1/90)"
await shot('defesa-pingo',pingo+';touch.show("receive");render(.33)')
assert.equal(await p.locator('#touchActions button').count(),1)
const slide=await defense.boundingBox()
assert(Math.abs(original.y-slide.y)<2&&Math.abs(original.x-slide.x)<2)
await defense.click()
assert(await ev('shot===7&&queued&&Math.abs(flight.beat.delta)<.04'))
await ev('for(let i=0;i<100&&!hits&&phase==="flight";i++)run(1/90)')
assert(await ev('hits===1&&!queued&&flight.kind===7'))
await p.setViewportSize({width:640,height:320})
await ev(heavy+';touch.show("defend");render(.33)')
await p.waitForTimeout(260)
await shot('tempo-wide','render(.33)')
assert(await p.locator('.rhythm').isVisible())
// On leaving the attack, reserve the button now, before the opponent's
// first touch. A return can be a regular attack or a tip without a second action.
for(const [width,height] of [[320,568],[390,844],[640,320],[844,390]]){
 await p.setViewportSize({width,height})
 await ev("keys={};start();present=0;turn=0;players[0].pos.set(-1.61,0,2.25);launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);hitKey(5);syncTouch()")
 assert(await p.locator('#touchActions [data-key=KeyB]').isVisible())
 await ev("for(let i=0;i<140&&!turn&&phase==='flight';i++)run(1/90);syncTouch()")
 assert(await ev("turn===1&&phase==='flight'&&hits===0"))
 assert(await defense.isVisible()&&await defense.isDisabled())
 const spot=await defense.boundingBox()
 assert(spot.y>=0&&spot.y+spot.height<=height&&spot.width>60)
 await p.mouse.click(spot.x+15,spot.y+18)
 assert(await ev('!keys.KeyZ&&!flight.defended'))
 await ev("window.pinnedDefense=document.querySelector('#touchActions button')")
 for(const setup of [
  "launch(V(1,1,-6),V(-1,1.55,-3),1.5,1,1,2,1)",
  "launch(V(1,1.5,-3),V(-1,2.5,-1.3),1.31,1,2,3,1)",
  "launch(V(-.5,2.6,-1.4),V(-1.6,.112,6.7),.79,0,0,0,9,1,.94)",
  "launch(V(-1.45,2.46,-1.22),V(-.58,.112,1.65),1.14,0,0,0,8)"
 ]){
  await ev(setup+";syncTouch()")
  assert(await ev("window.pinnedDefense===document.querySelector('#touchActions button')&&window.pinnedDefense.disabled===!!turn"))
  assert.deepEqual(await defense.boundingBox(),spot)
 }
 await defense.click()
 assert(await ev("shot===7&&queued&&flight.beat.delta!=null"))
}
console.log('Fixed mobile defense, return and tip OK')
await ev('options.mobile=2;touch.off();'+heavy)
await p.keyboard.press('z')
assert(await ev('Math.abs(flight.beat.delta)<.04'))
await ev('keys={};start();turn=1;launch(V(.5,.18,-8.3),V(-1.1,.112,6.1),1.78,0,0,0,0);render(.1)')
const planned=await ev('shot')
await p.keyboard.press('z')
assert.equal(await ev('flight.defended&&shot'),planned)
await ev('for(let i=0;i<200&&!hits&&phase==="flight";i++)run(1/90)')
assert(await ev('hits===1&&!queued'))
await p.keyboard.press('z')
assert(await ev('queued&&shot===1'))
await ev('keys={};start();turn=0;launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1)')
await p.keyboard.press('z')
assert(await ev('queued&&shot===6'))
console.log('Timing, movement, high returns and inputs OK')
}finally{await b.close()} })()`)
