const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
.replace('await p.addScriptTag','await p.evaluate(()=>{Math.random=()=>((window.seed=(Math.imul(window.seed,1664525)+1013904223)>>>0)/4294967296)});await p.addScriptTag')
function bench(level,N,shark=false){
 multi=null;conf.level=level;conf.mode=0;conf.assist=0
 const result={},key=shark?'KeyB':'KeyX'
 for(const full of [false,true]){
 now=0;window.seed=53;start()
 for(const [name,x,z] of [['centro',0,5.1],['meio',0,7.6],['paralela',3.62,5.1],['lob',-3.42,7.55],['diagonal',-3.18,2.7]]){
 let saves=0,good=0,flightMs=0,net=0,out=0
 for(let i=0;i<N;i++){
 window.seed=(i+21)*101137;score=[0,0];keys={};ready();turn=0
 const w=i%2?1:-1
 players[0].pos.set(w*1.6,0,2.25)
 charge=[0,0]
 launch(V(-w,1.5,2.7),V(w*1.6,2.5,1.3),1.31,0,2,0,1,.98)
 const lift=flight
 localKey(key,true)
 if(name!=='centro')placeShot(0,key,x*w,-z,true)
 for(let j=0;j<100&&phase==='flight'&&flight===lift;j++){
 if(!full&&j===0)localKey(key,false)
 run(1/60)
 }
 if(phase!=='flight'||turn!==1)throw Error('no contact '+[name,full])
 localKey(key,false)
 const ball=flight
 if(ball.force!==1||ball.drive!==1)throw Error('strike not at full power')
 flightMs+=ball.duration*1000
 if(ball.loc(ball.netTime).y<2.31)net++
 const bounce=ball.loc(ball.duration)
 if(Math.abs(bounce.z)>8||Math.abs(bounce.x)>4)out++
 for(let j=0;j<120&&phase==='flight'&&flight===ball;j++)run(1/60)
 if(phase==='flight'&&hits===1){
 saves++
 if(flight.quality>.84)good++
 }
 }
 result[name+(full?'+':'')]=[Math.round(flightMs/N),saves,good,net,out]
 }
 }
 return result
}
eval(setup+`
for(const shark of [true,false])for(const level of [2,1]){
 const result=await ev('('+bench.toString()+')('+level+',16,'+shark+')')
 console.log(shark?'Shark':'Cabeça',level,JSON.stringify(result))
 for(const name of ['centro','meio','paralela','lob','diagonal']){
 const tap=result[name],full=result[name+'+']
 assert.deepEqual(tap,full,name+' tap and hold should produce identical results')
 assert.equal(full[3],0)
 assert.equal(full[4],0)
 }
 const stops=Object.entries(result).filter(([k])=>k.endsWith('+')).reduce((r,[,v])=>r+v[1],0)
 assert(stops>10&&stops<70)

}
const lift='turn=0;players[0].pos.set(-1.61,0,2.25);launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1,.98);run(.01);render(.016);'
const hold='for(let i=0;i<60;i++)run(1/90);render(.016);'
const finish="while(phase==='flight'&&hits===2)run(1/90);[turn,flight.lob,flight.kind,flight.drive,flight.duration]"
await ev('keys={};options.mobile=2;start();'+lift)
await p.keyboard.press('x')
assert(await ev("render(.016);!$('tip').querySelector('i')&&shot===5&&strikePower(shot)===1"))
assert.deepEqual((await ev(finish)).slice(0,4),[1,false,5,1])
await ev('keys={};options.mobile=2;start();'+lift)
await p.keyboard.down('ArrowUp');await p.keyboard.down('ArrowRight');await p.keyboard.down('z')
await ev(hold)
assert(await ev("!$('tip').querySelector('i')&&shotLabel()==='Lob'"))
await p.keyboard.up('z');await p.keyboard.up('ArrowUp');await p.keyboard.up('ArrowRight')
const ball=await ev(finish)
assert.deepEqual(ball.slice(0,4),[1,true,6,1])
assert(ball[4]<.95)
await p.setViewportSize({width:360,height:640})
await ev("options.mobile=1;start();"+lift+"touch.show('attack')")
const key=await p.locator('#touchActions [data-key=KeyX]').boundingBox()
await p.mouse.move(key.x+key.width/2,key.y+key.height/2);await p.mouse.down()
await p.mouse.up()
assert(await ev("render(.016);!$('tip').querySelector('i')&&strikePower(shot)===1"))
assert.equal((await ev(finish))[3],1)
const room=id=>'options.mobile=2;versus([1,1,0,0],["A1","A2","B1","B2"],0,'+id+',true);'
await ev("touch.off();socket={send:m=>window.frameData=structuredClone(m)};"+room(0)+lift+"input(1,'KeyX',true);input(1,'KeyX',false);"+hold+"sent=0;sendFrame(500)")
assert.equal(await ev("strikePower(shot)===1&&window.frameData.pw===undefined&&JSON.stringify(window.frameData).length<1800"),true)
await ev(room(1)+'onNet(window.frameData);guestFrame(performance.now(),.016)')
assert(await ev("!$('tip').querySelector('i')"))
console.log('Instant keyboard, mobile and online attacks OK')
}finally{await b.close()} })()`)
