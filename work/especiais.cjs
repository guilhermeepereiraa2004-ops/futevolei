const fs=require('fs'),assert=require('node:assert/strict')
const {defenseReward,canBoost,specialFlight,specialTarget,crossingFraction}=require('./specials.js')
const f={kind:9,defended:true,beat:{mode:1,width:.061,delta:.01,pressure:.54}}
assert.deepEqual([.42,.8,.97].map(q=>defenseReward(f,q,false)),[0,10,35])
for(const change of [{beat:null},{free:true},{kind:0},{defended:false},{block:true},{miss:true}])assert.equal(defenseReward({...f,...change},1,false),0)
assert.equal(defenseReward({...f,beat:{...f.beat,mode:2}},.96,false),60)
assert.equal(defenseReward({...f,beat:{...f.beat,pressure:.9}},.96,false),60)
assert.equal(canBoost(100,2,4,.84,-1.9),true)
for(const args of [[95,2,1,1,1.2],[100,1,1,1,1.2],[100,2,4,.81,1.4],[100,2,3,.92,3.1]])assert.equal(canBoost(...args),false)
for(const id of [1,2,3,4])for(const side of [-1,1])for(const depth of [1.1,1.8,2.3]){
 const {x,z}=specialTarget(id,4,1.4,depth),y=id===2||id===4?2.91:2.5
 const {duration,g,brake}=specialFlight(id,{x:-1,y,z:side*depth},{x,y:.112,z:-side*z})
 const u=crossingFraction(depth/(depth+z),brake)
 assert(y*(1-u)+u*.112+g*.5*duration**2*u*(1-u)>2.36)
}
// The net test uses the same horizontal deceleration on both halves.
const {arc,headerFlight,sharkFlight}=require('./rally.js'),{Vector3}=require('three')
for(const id of [0,1,2,3,4])for(const sign of [-1,1])for(const depth of [.7,1.35,2.1,3.15]){
 const from=new Vector3(1.7,[2.35,2.53,2.93,2.67,2.94][id],sign*depth)
 const end=new Vector3(-3.5,.112,-sign*[1.45,5.1,5.1,1.06,5.1][id])
 const {duration,g,brake}=specialFlight(id,from,end)
 const path=arc(from,end,duration,sign>0?0:1,[8,9,5,8,17][id],0,1,.8,g,brake)
 const crossing=path.loc(path.netTime)
 assert(Math.abs(crossing.z)<1e-5&&crossing.y>=2.36)
 assert(path.loc(duration).distanceTo(end)<1e-5)
 assert(Math.abs(path.loc(path.timeTo(.43)).y-.43)<1e-5)
}
// Compare identical ranges without noise from shot placement.
for(const side of [-1,1])for(const z of [5.1,7.4]){
 const from=new Vector3(0,2.72,side*1.1),end=new Vector3(2,.112,-side*z)
 const normal=sharkFlight(17,1,from,end,.73,11)
 const shark=sharkFlight(5,1,from,end,.73,11)
 const special=specialFlight(4,from.clone().setY(3.04),end)
 assert(special.duration<normal.duration&&normal.duration<shark.duration)
}
// A short attack must keep moving along the chosen line all the way to
// the sand, even on a cross-court shot or with a mirrored player.
for(const side of [-1,1])for(const x of [-3.1,1.65,3.1])for(const [kind,id,y,z] of [
 [8,0,2.35,1.72],[12,0,2.38,1.45],[8,3,2.65,1.3],[10,0,2.42,2.57],[15,0,2.66,2.21]
]){
 const a=new Vector3(1.65,y,side*1.3),b=new Vector3(x,.112,-side*z)
 const path=kind===10?headerFlight(kind,1,false,a,b,.85,11)
 :kind===15?sharkFlight(kind,1,a,b,.73,11):specialFlight(id,a,b,kind===12)
 for(const wind of [0,.18,-.18]){
 const ball=arc(a,b,path.duration,side>0?0:1,kind,wind,1,.8,path.g,path.brake)
 const crossing=ball.loc(ball.netTime)
 assert(Math.abs(crossing.z)<1e-6&&crossing.y>2.31)
 let prev=a,first
 for(let i=1;i<=60;i++){
 const p=ball.loc(i*path.duration/60),step=(prev.z-p.z)*side
 first??=step
 assert(step>.48*first,'short shot stalled '+kind)
 const lateral=p.x-a.x-(b.x-a.x)*(p.z-a.z)/(b.z-a.z)
 assert(Math.abs(lateral)<(wind?.025:1e-6),'sideways hook '+kind)
 prev=p
 }
 assert(prev.distanceTo(b)<1e-6)
 }
}
// A checkpoint, including both meters, must survive room recovery.
{
 const {room}=require('./sala.js')
 const peers=Array.from({length:4},()=>({readyState:1,send(raw){this.last=JSON.parse(raw)}}))
 let saved
 const r=room('AABBCCDD',{load:()=>null,save:v=>saved=v,sockets:()=>peers.filter(p=>p.meta),get:p=>p.meta,set:(p,v)=>p.meta=v})
 const put=(i,m)=>r.message(peers[i],JSON.stringify(m))
 peers.forEach((_,i)=>put(i,{type:i?'join':'create',mode:1,nick:'P'+i}))
 put(0,{type:'partner',id:3})
 put(0,{type:'begin',teams:saved.teams})
 const a=Array(16).fill(0)
 a[2]=[1,1];a[8]='point'
 put(0,{type:'pose',a,b:'0'.repeat(748),sp:[100,45,0,0,0],checkpoint:{servers:[0,2],served:[true,false,true,false],charge:[100,45]}})
 assert.deepEqual(saved.checkpoint.charge,[100,45])
 assert.deepEqual(peers[3].last.sp,[100,45,0,0,0])
}
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
async function exercise(){
 await ev('window.requestAnimationFrame=()=>0;options.mobile=2;options.quality=1;socket={send:m=>window.frameData=structuredClone(m)}')
 const loadSet="keys={};turn=0;players[0].pos.set(-1.61,0,2.25);charge=[100,35];updateMeters();launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1,.98);run(.01);render(.016);"
 const normal='start();'+loadSet
 const finish="(()=>{let c=flight;for(let j=0;j<190&&flight===c&&phase==='flight';j++)run(1/90);return [charge,phase,turn,flight.special,flight.duration,flight.start.y,flight.loc(flight.netTime).y,Math.abs(flight.loc(flight.duration).z),flight.beat?.width]})()"
 const setOnly=loadSet.replace('charge=[100,35];','')
 await ev("point(0,'Bola fora');point(0,'Bola fora')")
 assert.deepEqual(await ev('[score,charge]'),[[1,0],[5,0]])
 assert.equal(await ev("$('point').textContent.includes('+5%')"),true)
 await ev("phase='replay';point(0,'Replay');nextPoint();point(1,'Rede');nextPoint()")
 assert.deepEqual(await ev('[score,charge]'),[[1,1],[5,5]])
 await ev("charge=[95,70];point(0,'Bola fora');nextPoint()")
 assert.deepEqual(await ev('charge'),[100,70])
 await ev("point(0,'Bola fora');nextPoint()")
 assert.deepEqual(await ev('charge'),[100,70])
 await ev(setOnly)
 assert.equal(await ev('flight.armed'),true)
 await p.keyboard.press('Space')
 assert.equal((await ev(finish))[3],1)
 await ev("point(0,'Cravada');nextPoint()")
 assert.deepEqual(await ev('charge'),[5,70])
 await ev(loadSet.replace('[100,35]','[95,35]'))
 assert.equal(await ev('flight.armed'),false)
 await ev('start()')
 const bars=await ev(`(()=>{
 const values=[]
 for(let i=0;i<3;i++){
 ready();turn=1
 players[0].pos.set(-1.9,0,5.6)
 players[1].pos.set(1.65,0,5)
 launch(V(-.5,2.6,-1.4),V(-1.6,.112,6.7),.79,0,0,0,9,1,.94)
 let c=flight
 while(c===flight&&phase==='flight'&&c.age<c.beat.at)run(1/90)
 playKey('KeyZ')
 for(let j=0;j<190&&flight===c&&phase==='flight';j++)run(1/90)
 values.push(charge[0])
 }
 return values
 })()`)
 console.log('Three defensive contacts',bars)
 assert.equal(bars[2],100)
 await ev("point(1,'Bola fora');nextPoint()")
 assert.deepEqual(await ev('charge'),[100,5])
 await ev(setOnly.replace('1,.98','1,.51'))
 assert.deepEqual(await ev('[flight.armed,charge[0]]'),[false,100])
 await ev(setOnly)
 assert.equal(await ev('flight.armed'),true)
 await p.keyboard.press('z')
 assert.equal((await ev(finish))[3],1)
 await ev("start();launch(V(1,1.55,4),V(-1.5,1.5,2.6),1.35,0,1,0,1)")
 await p.keyboard.press('e')
 assert.deepEqual(await ev('[queued,shot]'),[false,1])
 await p.keyboard.press('v')
 assert.equal(await ev('queued&&jump(shot)'),true)
 const fx="(()=>{const w=view.ball.parent.getObjectByName('specialWake'),g=view.ball.parent.getObjectByName('specialGlow');return [w.visible,g.visible,g.material.uniforms.mode.value,g.position.distanceTo(view.ball.position)<.001]})()"
 for(const [k,id] of [['z',1],['x',2],['ArrowDown+z',3],['v',4]]){
 await ev(normal)
 assert.equal(await ev("render(.016);flight.armed&&$('bar').innerText.toLowerCase().includes('cravada')"),true)
 await p.keyboard.press(k)
 assert.equal(await ev('charge[0]'),100)
 const res=await ev(finish)
 console.log(k,res)
 assert.deepEqual(res.slice(0,4),[[0,35],'flight',1,id])
 await ev("render(.016);for(let i=0;i<6;i++)run(1/90);render(.066)")
 assert.deepEqual(await ev(fx),[true,true,id,true])
 assert(await ev('director.frames.at(-1).special===flight.special'))
 assert(await ev('director.begin(view,players,now)'))
 await ev('director.show(view,players,.016)')
 assert.deepEqual((await ev(fx)).slice(0,2),[false,false])
 await ev('director.time=director.last.t+.012;director.show(view,players,.016);director.time+=.023;director.show(view,players,.04)')
 assert.deepEqual(await ev(fx),[true,true,id,true])
 await ev('director.restore(view,players)')
 assert(res[6]>2.31&&res[5]>(id===2?2.8:2.47))
 assert(id===3?res[7]<1.42&&res[4]<1:res[4]<.72)
 }
 for(const move of ['6','EAGLE']){
 await ev(normal+"hitKey("+move+");players[0].pos.set(5,0,10);conf.assist=1")
 assert.equal((await ev(finish))[0][0],100)
 }
 await ev('conf.assist=0;start();'+setOnly+'input(0,"KeyY",true);input(0,"KeyY",false)')
 assert(await ev('shot===EAGLE&&strikePower(shot)>0&&!flight.armed'))
 const full=await ev(finish)
 assert.deepEqual(full.slice(0,4),[[0,0],'flight',1,0])
 assert(await ev('flight.kind===EAGLE&&flight.drive===1&&!flight.free'))
 console.log('Normal eagle, quick tap',full)
 await ev('start();'+setOnly.replace('1,.98','1,.51')+'playKey("KeyY")')
 assert.equal(await ev('strikePower(shot)'),0)
 await ev(finish)
 assert(await ev('flight.free&&flight.drive===0'))
 await ev('conf.assist=0;start();turn=1;players[2].pos.set(-1.61,0,-2.25);charge=[35,100];launch(V(1,1.5,-2.7),V(-1.6,2.5,-1.3),1.31,1,2,2,1,.98)')
 const cpu=await ev(finish)
 console.log('CPU',cpu)
 assert.deepEqual(cpu[0],[35,0]);assert(cpu[3]&&cpu[8]<=.04)
 const digs=await ev(`[1,2,3,4].map(id=>{
 start();turn=1
 const s=V(0,id===2||id===4?2.93:id===3?2.67:2.53,-1.3),e=V(0,.112,id===3?1.24:5.1),{duration,g,brake}=specialFlight(id,s,e)
 players[0].pos.set(0,0,id===3?2.7:3.5)
 launch(s,e,duration,0,0,0,specialMoves[id],1,id===3?.23:1,false,id,g,brake)
 const c=flight
 while(c.age<c.beat.at)run(1/90)
 playKey('KeyZ')
 for(let j=0;j<110&&flight===c&&phase==='flight';j++)run(1/90)
 return [id,hits,charge[0],c.beat.width,flight.quality]
 })`)
 console.log('Well-positioned receiver',digs)
 assert(digs.every(d=>d[1]===1&&d[3]<=.04))
 await p.setViewportSize({width:360,height:640})
 for(const mode of [0,1]){
 await ev('options.mobile=1;options.attackmode='+mode+';start();charge=[100,35];updateMeters();frame(last+15)')
 assert.equal(await p.locator('[data-special]').count(),0)
 await ev(loadSet.replace('1,.98','1,.51')+'frame(last+15)')
 assert.equal(await ev('charge[0]===100&&!flight.armed'),true)
 await ev(loadSet+'frame(last+15)')
 assert.equal(await ev('flight.armed'),true)
 for(const selector of ['[data-key=KeyB]','[data-key=KeyX]','[data-key=Attack8]','[data-key=KeyY]']){
 const rect=await p.locator('#touchActions '+selector).boundingBox({timeout:1500})
 assert(rect&&rect.y>=0&&rect.y+rect.height<=640&&rect.x+rect.width<=360)
 }
 await p.locator('[data-key=Attack8]').click({timeout:2000})
 assert.equal((await ev(finish))[3],3)
 await ev(loadSet+'frame(last+15)')
 await p.locator('#touchActions [data-key=KeyY]').click({timeout:2000})
 assert.equal((await ev(finish))[3],4)
 await ev("touch.off()")
 }
 for(const [width,height] of [[320,568],[390,844],[568,320],[740,360]]){
 await p.setViewportSize({width,height})
 await ev("start();frame(last+16)")
 const rect=await p.locator('#board').boundingBox()
 const stick=await p.locator('#stick').boundingBox()
 assert(rect&&rect.y+rect.height<stick.y&&rect.x+rect.width<=width)
 }
 await p.setViewportSize({width:1152,height:648})
 await ev('options.mobile=2;local(false);render(.016);charge=[15,95];point(1,"Rede");nextPoint()')
 assert.deepEqual(await ev('charge'),[15,100])
 const room=id=>'options.mobile=2;versus([1,2,0,3],["A1","A2","B1","B2"],0,'+id+',true);'
 const send='sent=0;sendFrame(500);'
 await ev(room(0)+"charge=[95,35];point(0,'Rede');"+send)
 assert.deepEqual(await ev('window.frameData.checkpoint.charge'),[100,35])
 await ev(room(2)+'onNet(window.frameData);onNet(window.frameData);guestFrame(performance.now(),.016);')
 assert.deepEqual(await ev('charge'),[100,35])
 await ev(room(0)+loadSet+send)
 assert.equal(await ev("JSON.stringify(window.frameData).length<1800"),true)
 for(const id of [1,2,3]){
 await ev(room(id)+'onNet(window.frameData);guestFrame(performance.now(),.016);')
 assert.deepEqual(await ev("[charge,flight.armed,$('power0').getAttribute('aria-valuenow')]"),[[100,35],true,'100'])
 }
 await ev(room(0)+loadSet+"onNet({type:'key',id:1,k:'KeyB',on:true})")
 const online=await ev(finish)
 assert.equal(online[3],2)
 assert(online[8]<=.04)
 await ev(send)
 await ev(room(2)+'onNet(window.frameData);guestFrame(performance.now(),.016);')
 assert.deepEqual(await ev("[charge,flight.special]"),[[0,35],2])
 assert.deepEqual((await ev(fx)).slice(1),[true,2,true])
 await ev(room(0)+loadSet+"onNet({type:'key',id:1,k:'KeyY',on:true})")
 assert.equal((await ev(finish))[3],4)
 await ev(send)
 await ev(room(2)+'onNet(window.frameData);guestFrame(performance.now(),.016);')
 assert.deepEqual(await ev("[charge,flight.special,flight.kind]"),[[0,35],4,17])
 assert.deepEqual((await ev(fx)).slice(1),[true,4,true])
 await ev('multi=null;lab()')
 for(let i=1;i<=4;i++){
 await p.locator('[data-do=special'+i+']').click({timeout:2000})
 assert.equal(await ev('labTime=1.35;showMove(0);labSpecial'),i)
 await ev('showMove(.03)')
 assert.deepEqual(await ev(fx),[true,true,i,true])
 await ev('labTime=2.25;showMove(.03)')
 assert.deepEqual((await ev(fx)).slice(0,2),[false,false])
 }
 console.log('Specials, energy, guest sync, training and touch OK')
}
eval(setup+';await ('+exercise.toString()+')()}finally{await b.close()} })()')
