const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0].replace('viewport:{width:1152','hasTouch:true,viewport:{width:1152')
function trials(){
 versus([0,0,1,1],['A','B','C','D'],0,0,true)
 const rows=[]
 for(const side of [0,1])for(const special of [0,3])for(const assist of [0,1])for(const use of ['still','hold','release'])for(const depth of [3.15,4.15,5.65])for(const j of [0,1,2,3]){
 ready();conf.assist=assist;turn=1-side
 const s=side?-1:1,pad=multi.sets[side]={},w=j%2?1:-1
 const p=players[side*2]
 p.pos.set(w*1.6,0,s*depth)
 const from=V(1.3,special?2.67:2.35,-s*1.3),to=V(w*(j<2?2.58:1.07),.112,s*(special?1.06:1.65))
 const {duration,g,brake}=specialFlight(special,from,to)
 launch(from,to,duration,side,0,p.i,8,1,.4,false,special,g,brake)
 const ball=flight
 let at,gap,foot,ok
 for(let i=0;i<100&&phase==='flight'&&flight===ball;i++){
 pad.ArrowUp=use!=='still'&&i>=4&&(use==='hold'||!queued)
 if(!queued&&ball.age>=ball.beat.at){
 input(side,'KeyZ',true)
 at=p.pos.distanceTo(plan(7).pos)
 ok=queued&&Math.abs(ball.beat.delta)<=ball.beat.width
 }
 const eta=plan(7).t-ball.age
 run(1/90)
 if(eta<=1/90&&gap==null&&flight===ball){
 gap=p.pos.distanceTo(plan(7).pos)
 foot=p.contact(7).distanceTo(view.ball.position)
 }
 }
 rows.push({slide:p.act===7,side,special,assist,use,depth,j,at,ok,gap,foot,saved:hits===1,why:pointReason})
 }
 return rows
}
eval(setup+`
const rows=await ev('('+trials.toString()+')()')
assert(rows.every(r=>r.ok))
assert(rows.every(r=>r.slide),'Z must trigger a slide even when out of reach')
assert(rows.filter(r=>r.at<1.5).every(r=>r.saved),'a reachable foot contact was missed')
assert(rows.filter(r=>r.at>3).every(r=>!r.saved),'slide covered too much ground')
assert(rows.every(r=>r.saved||r.why==='No tempo, mas fora de alcance'))
for(const use of ['still','hold','release']){
 const pool=rows.filter(r=>r.use===use&&r.depth<5&&r.ok)
 console.log(use,pool.filter(r=>r.saved).length,'/',pool.length)
}
assert(rows.filter(r=>r.use!=='still'&&r.depth<5).every(r=>r.saved))
const launchBall="multi=null;keys={};conf.assist=0;start();turn=1;players[0].pos.set(-1.6,0,4.15);{const a=V(1.3,2.67,-1.3),b=V(-2.58,.112,1.06),t=specialFlight(3,a,b);launch(a,b,t.duration,0,0,0,8,1,.4,false,3,t.g,t.brake)};render(.016)"
const readyToSlide='while(flight.age<flight.beat.at)run(1/90);render(.016)'
const finish='while(!hits&&phase==="flight")run(1/90);hits===1&&flight.kind===7'
await ev(launchBall)
for(const kind of [8,12,10,15,16]){
 await ev(launchBall.replace('2.67','2.43').replace('1.06','1.55').replace('specialFlight(3,a,b)','specialFlight(0,a,b,'+(kind===12)+')').replace('0,8,1,.4,false,3','0,'+kind+',1,.4,false,0'))
 await ev(readyToSlide)
 assert(await ev("shot===7&&$('tip').textContent.includes('Rasgada')"))
 await p.keyboard.press('z')
 assert(await ev(finish),'no foot defense against '+kind)
}
await ev(launchBall)
await p.keyboard.down('ArrowUp')
await ev(readyToSlide)
await p.keyboard.press('z')
assert(await ev('flight.timedSlide&&keys.ArrowUp'))
assert(await ev(finish))
await p.keyboard.up('ArrowUp')
await p.setViewportSize({width:360,height:640})
await ev('options.mobile=1;'+launchBall+';touch.show("receive");render(.016)')
const stick=await p.locator('#stick').boundingBox()
const btn=await p.locator('[data-key=KeyZ]').boundingBox()
const cdp=await p.context().newCDPSession(p)
const send=touchPoints=>cdp.send('Input.dispatchTouchEvent',{type:touchPoints.length?'touchStart':'touchEnd',touchPoints})
const left={id:1,x:stick.x+stick.width/2,y:stick.y+8}
await send([left])
await ev(readyToSlide)
await send([left,{id:2,x:btn.x+btn.width/2,y:btn.y+btn.height/2}])
assert(await ev('flight.timedSlide&&keys.KeyW'))
assert(await ev(finish))
await send([])
console.log('Held arrow and simultaneous thumbstick + Defesa OK')
}finally{await b.close()} })()`)
