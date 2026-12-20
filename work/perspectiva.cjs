const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
const check='(()=>{const project=p=>p.clone().project(view.cam);return {z:view.cam.position.z,feet:players.map(p=>project(p.pos).y),x:players.map(p=>project(p.pos).x),marker:focusPlayer(),aim:view.aim.visible}})()'
const arrange=(order,id,serve)=>'versus(['+order+'],["Ana","Bia","Caio","Davi"],0,'+id+',true);serve='+serve+';ready();present=0;run(.016);render(.016)'
await ev('options.quality=1')
for(const [width,height] of [[390,844],[844,390],[1280,720]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(150)
 for(const [order,id,side] of [[[0,0,1,1],1,-1],[[1,2,0,3],0,-1],[[1,2,0,3],2,1],[[1,2,0,3],3,-1],[[0,0,1,1],0,1]]){
 for(const serve of [0,1]){
 await ev(arrange(order,id,serve))
 const v=await ev(check)
 assert(v.z*side>10)
 assert(order[v.marker]===id)
 assert.equal(v.aim,order[serve*2]===id)
 assert((v.feet[2]-v.feet[0])*side>0)
 assert((v.x[3]-v.x[2])*side>0)
 if(width===390&&id===1&&serve===0)await shot('view-guest','render(.016)')
 if(width===390&&id===0&&side===1&&serve===0)await shot('view-host','render(.016)')
 if(width===1280&&id===0&&side===-1&&serve===1)await shot('view-desktop','render(.016)')
 }
 }
 console.log(width,'duel, host B, guest A, guest B OK')
}
await ev(arrange([1,1,0,0],0,1))
const pos='view.aim.position.clone().project(view.cam).toArray()'
let zero=await ev(pos)
await p.keyboard.down('ArrowRight');await p.keyboard.down('ArrowUp')
const moved=await ev('for(let i=0;i<20;i++)run(.01);render(.016);'+pos)
assert(moved[0]>zero[0]&&moved[1]>zero[1])
await p.keyboard.up('ArrowRight');await p.keyboard.up('ArrowUp')
for(const [key,expected] of [['ArrowLeft',13],['ArrowRight',14],['ArrowDown',15]]){
 await ev(arrange([1,1,0,0],0,1)+';launch(V(1,1.5,-2.7),V(-1.6,2.5,-1.3),1.31,1,2,2,1);render(.016)')
 await p.keyboard.down('x');await p.keyboard.press(key);await p.keyboard.up('x')
 const [n,x,z]=await ev('render(.016);[shot,aimX,aimZ]')
 assert.equal(n,expected)
 assert(expected===13?x>2:expected===14?x< -2:z> -3)
}
await ev('input(0,"Attack13",true)')
assert(await ev('aimX>3'))
await ev('input(0,"Attack14",true)')
assert(await ev('aimX< -3'))
await ev(arrange([1,1,0,0],0,0))
const a=await ev(check)
await ev('input(0,"KeyD",true);input(0,"KeyW",true);for(let i=0;i<20;i++)run(.01);render(.016)')
const b2=await ev(check)
assert(b2.x[2]>a.x[2]&&b2.feet[2]>a.feet[2])
await ev('multi=null;start();render(.016)')
assert((await ev(check)).z>10)
console.log('Screen-relative keyboard, movement, Shark, selector, offline reset OK')
}finally{await b.close()} })()`)
