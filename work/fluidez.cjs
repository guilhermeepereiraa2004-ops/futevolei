const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
function measure(){
 const results=[]
 options.quality=1;conf.mode=0;conf.assist=0;multi=null
 for(const [n,lead] of [[-1,0],[0,0],[1,0],[2,1],[1,.23],[3,.22],[4,.19],[7,.34],[5,.24],[9,.24],[5,.7],[9,.7],[16,.7],[17,.24],[17,.7]]){
 keys={};start();turn=n===7?1:0;conf.replays=1;present=0
 const p=players[0],dt=1/90
 p.pos.set(-1.62,0,n===7?3.6:2.4)
 if(n===0){
 ready();for(let j=0;j<20;j++)run(dt)
 kick()
 }else if(n===2||n===1&&!lead){
 turn=1;p.pos.set(-1.93,0,n===2?3.88:5.48)
 const a=V(-1.9,.2,-8.5),b=V(-1.9,.112,n===2?7.8:5.9),serve=serveFlight(a,b)
 if(lead)launch(V(-2,2.86,-1.25),b,.59,0,0,0,9,1,1,false,0,13,0,1)
 else launch(a,b,serve.duration,0,0,0,0,1,.4,false,0,serve.g)
 if(shot!==n)throw Error('unexpected first touch '+shot+' expected '+n)
 }else if(n===7){
 const a=V(-1.45,2.46,-1.22),b=V(-.58,.112,1.65),tip=specialFlight(0,a,b)
 launch(a,b,tip.duration,0,0,0,8,1,.4,false,0,tip.g,tip.brake)
 }else if(n<0){
 turn=1;launch(V(-1,3,-4),V(2,.112,5),3.5,0,0,0,6)
 }
 else if(n>0&&n<5)launch(V(-1,1.4,5),V(-.93,1.55,2.75),1.52,0,1,0,1)
 else if(n>0)launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1)
 let last,step=0,delta=0,at=0,bone=0,hit=-1,foot=0,hchange=0,shift=0,gap=0
 const source=flight
 const ball=view.ball.position.clone()
 const startHip=p.hipAt()
 let rear,support,landing
 for(let j=0;j<235;j++){
 if(n<0){
 keys.KeyA=(j%60)<30;keys.KeyD=!keys.KeyA
 }else if(n===2||n===1&&!lead){
 if(source===flight&&source.beat&&!source.defended&&source.age>=source.beat.at-.004)hitKey(1)
 }else if(n>0&&source===flight&&!queued&&plan(n).t-source.age<=lead)hitKey(n===7?1:n)
 run(dt)
 if(n===0&&now-p.at<=serveLanding){
 const hip=p.hipAt(),arms=p.armPoints()
 const axis=arms[0][0].lerp(arms[1][0],.5).sub(hip)
 const lean=Math.atan2(Math.hypot(axis.x,axis.z),axis.y)
 if(lean>Math.PI/15)throw Error('serve trunk bent '+lean)
 if(Math.abs(hip.z-startHip.z)>.22)throw Error('serve body slid before landing')
 const t=now-p.at
 if(t<-.23){
 const foot=p.footAt(0)
 rear??=foot
 if(Math.hypot(foot.x-rear.x,foot.z-rear.z)>.012)throw Error('rear foot slid during approach')
 }
 if(t>-.375&&t<-.34&&p.footAt(1).y<.085)throw Error('serve missing support step')
 if(t>-.13&&t<-.11&&p.footAt(0).y<.29)throw Error('serve missing backswing')
 if(t>.115&&t<.145&&(p.kneeAt().y<hip.y-.025||p.footAt(0).y<.39))throw Error('serve missing bent knee follow-through')
 }
 if(n===0&&now-p.at>-.22&&now-p.at<.2){
 const planted=p.footAt(1)
 if(!support)support=planted.clone()
 if(planted.distanceTo(support)>.012)throw Error('serve support slipped')
 }
 if(n===0&&now-p.at>=.35&&now-p.at<=.52){
 const planted=p.footAt(0)
 if(!landing)landing=planted.clone()
 if(planted.distanceTo(landing)>.02||Math.abs(planted.y)>.023)throw Error('serve landing slipped')
 if(p.footAt(1).y<.008)throw Error('trailing foot dragged after serve')
 }
 if(source?.kind===0&&flight===source&&![1,2,4].includes(shot))throw Error('invalid serve replan')
 if((n===2||n===1&&!lead)&&hit>=0&&j-hit<60&&Math.cos(p.dir)>0)throw Error('receiver turned away from net')
 if(!n&&hit<0&&phase==='flight'){
 hit=j;gap=p.contact(0).distanceTo(ball)
 // A correct target on the ankle bone can still leave a visible gap.
 p.root.updateMatrixWorld(true)
 let surface=Infinity
 const vertex=V(0,0,0)
 p.root.traverse(mesh=>{
 if(!mesh.isSkinnedMesh)return
 mesh.skeleton.update()
 for(let i=0;i<mesh.geometry.attributes.position.count;i++){
 mesh.getVertexPosition(i,vertex)
 surface=Math.min(surface,mesh.localToWorld(vertex).distanceTo(ball))
 }
 })
 if(Math.abs(surface-.112)>.016)throw Error('visible serve contact '+surface)
 const y=flight.loc(flight.netTime).y
 if(y<2.31||y>2.7||flight.duration>1.5)throw Error('serve trajectory')
 if(flight.spin.length()*flight.duration>1.6)throw Error('excessive serve spin')
 }
 if(n>0&&hit<0&&p.act===n&&flight!==source){hit=j;gap=p.contact(n).distanceTo(view.ball.position)}
 if(hit>=0&&j-hit>93||phase==='point'&&timer>.5)break
 const pose=p.snapshot(),feet=[p.footAt(0),p.footAt(1)]
 if(last&&j>4){
 let d=Math.abs(pose[4]-last.pose[4])
 if(d>step){step=d;hchange=j}
 for(let i=6;i<pose.length;i+=4){
 let dot=0
 for(let k=0;k<4;k++)dot+=pose[i+k]*last.pose[i+k]
 const angle=2*Math.acos(Math.min(1,Math.abs(dot)))
 if(angle>delta){delta=angle;at=j;bone=(i-6)/4}
 }
 for(let i=0;i<2;i++){
 const dist=feet[i].distanceTo(last.feet[i])
 if(dist>foot){foot=dist;shift=j}
 }
 }
 last={pose,feet}
 }
 results.push({n,lead,hit,gap,dy:+step.toFixed(3),hchange,delta:+delta.toFixed(3),at,bone,foot:+foot.toFixed(3),shift})
 }
 return results
}
function serveReturns(){
 multi=null;keys={};conf.mode=0;conf.assist=0;start()
 const counts={}
 for(const side of [0,1])for(const x of [-3.4,0,3.4])for(const depth of [1.4,4,5.9,7.8]){
  turn=1-side
  const s=side?-1:1
  const a=V(-1.7,.185,-8.48*s),b=V(x,.112,depth*s)
  const path=serveFlight(a,b)
  launch(a,b,path.duration,side,0,-1,0,1,.4,false,0,path.g)
  if(![1,2,4].includes(shot)||flight.beat?.mode!==1)throw Error('invalid serve reception '+shot)
  counts[shot]=(counts[shot]||0)+1
  for(const age of [.1,.44,.78]){
   flight.age=path.duration*age
   if(![1,2,4].includes(reception(players[active])))throw Error('invalid serve recheck')
  }
 }
 if(!counts[1]||!counts[2]||!counts[4])throw Error('missing serve gesture '+JSON.stringify(counts))
 return counts
}
// Verify the three reference gestures on both mirrored versions of the rig.
function references(){
 lab()
 const p=view.people[0],results=[]
 for(const side of [1,-1]){
 p.root.scale.x=side
 const pose=(n,t)=>{
 p.reset()
 p.pose(1,0,0,n,t,.5)
 return p.armPoints()
 }
 const open=pose(1,0)
 const chest=p.contact(1)
 const armsUp=open.every(([shoulder,elbow,wrist])=>wrist.y>elbow.y+.17&&Math.abs(elbow.x-shoulder.x)>.17)
 const clear=open.every(arm=>arm.every(point=>point.distanceTo(chest)>.2))
 pose(6,-.22)
 const header=p.contact(6)
 pose(8,-.22)
 // Use one forehead landmark, since the ball rolls off at a different angle.
 const approach=p.contact(6).distanceTo(header)
 const tuck=pose(8,0)
 const start=p.contact(8)
 const raised=tuck.every(([shoulder,elbow,wrist])=>wrist.y>shoulder.y+.12)
 pose(8,.1)
 const dip=start.y-p.contact(8).y
 const wide=pose(4,0).every(([shoulder,elbow,wrist])=>Math.abs(wrist.x-shoulder.x)>.39)
 results.push({side,armsUp,clear,approach,raised,dip,wide,knee:p.kneeAt().y,support:p.footAt(1).y})
 }
 p.root.scale.x=1
 return results
}
function directions(){
 lab()
 const p=view.people[0],results=[],original=p.root.scale.x
 for(const side of [-1,1]){
 p.root.scale.x=side
 for(const wing of [-1,1])for(const n of [10,12]){
 const key=t=>{
 p.reset()
 p.pose(1,0,0,n,t,.5,0,0,false,1,0,0,0,0,0,0,0,0,0,wing)
 return {head:(p.contact(n).x-p.hipAt().x)*side*wing,hip:p.hipAt().x*side*wing}
 }
 const before=key(-.129),after=key(.064)
 key(0)
 const planned=impact[n].clone().multiply(p.root.scale)
 planned.x*=wing
 results.push({side,wing,n,before,after,gap:planned.add(p.root.position).distanceTo(p.contact(n))})
 }
 }
 p.root.scale.x=original
 return results
}
function replayCadence(){
 multi=null;keys={};start();present=0
 launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1)
 let hit,source=flight
 for(let i=0;i<80&&phase==='flight';i++){
  if(source===flight&&!queued&&plan(5).t-source.age<=.31)hitKey(5)
  const dt=[1/60,1/60,1/30,.065,1/60][i%5]
  for(let rem=dt;rem>1e-9;rem-=1/90){
   run(Math.min(rem,1/90),rem<=1/90+1e-9,Math.max(0,rem-1/90))
   if(!hit&&director.last?.n===5)hit=director.last.t
  }
 }
 const frames=director.frames
 if(!hit||!frames.some(f=>f.t===hit))throw Error('missing exact attack in replay')
 for(let i=1;i<frames.length;i++){
  const gap=frames[i].t-frames[i-1].t
  if(gap<=0||gap>.034)throw Error('replay gap '+gap)
 }
 return frames.length
}
function characterTests(){
 multi=null;conf.mode=0;start();present=0
 const actor=players[0],model=actor.root.children.find(m=>m.isSkinnedMesh)
 const uniform=actor.root.getObjectByName('Uniforme')
 if(!uniform||uniform.skeleton!==model.skeleton)throw Error('separate clothing skeleton')
 if(model.skeleton.bones.length!==26||actor.snapshot().length!==70)throw Error('rig or pose format')
 const faces=[]
 for(const win of [0,1,-1]){
  actor.pose(1,0,0,-1,4,.2,0,win)
  faces.push(director.capture(view,players,win,0))
 }
 if(faces[1].faces[0][4]<.8||faces[2].faces[0][4]>-.4)throw Error('missing reaction')
 director.apply(view,players,faces[0],faces[1],.5)
 if(Math.abs(actor.face.save()[4]-faces[1].faces[0][4]*.5)>.001)throw Error('face replay')
 actor.pose(3.76,0,0,-1,4)
 if(actor.face.save()[2]<.97)throw Error('blink')
 for(const low of [false,true,false]){
  actor.detail(low)
  const g=uniform.geometry
  if(low?g.drawRange.count>=g.index.count:g.drawRange.count!==g.index.count)throw Error('uniform LOD')
  actor.articulate()
  actor.root.updateMatrixWorld(true)
  model.skeleton.update()
  if(!model.skeleton.boneMatrices.every(Number.isFinite))throw Error('invalid skinning')
  // The first vertex is the top pole of the hip oval. Check the world
  // position after both LOD changes, including the parent's transform.
  const pole=uniform.localToWorld(uniform.getVertexPosition(0,V()))
  const expected=model.skeleton.bones[0].localToWorld(V(0,.142-.032,0))
  if(pole.distanceTo(expected)>.00001)throw Error('uniform left the hip')
  const v=V(0,0,0)
  for(let i=0;i<model.geometry.attributes.position.count;i+=31){
   model.getVertexPosition(i,v)
   if(!Number.isFinite(v.length())||v.length()>2.6)throw Error('detached vertex')
  }
 }
 // Drive the guest with two close packets. The second interpolation must
 // begin at the displayed position regardless of packet spacing.
 const room=id=>versus([0,0,1,1],['A','B','C','D'],0,id,true)
 let packet
 socket={send:m=>packet=structuredClone(m)}
 room(0);run(.01);render(.016);sent=0;sendFrame(500)
 const wire=packet.b.length
 let arrival=1000
 performance.now=()=>arrival
 const deliver=()=>onNet(structuredClone(packet))
 room(1);deliver();guestFrame(multi.at+17,.017)
 // Advance host and guest clocks independently, as in a real socket.
 for(const [x,gap] of [[-.6,50],[.45,28]]){
  const bytes=Uint8Array.from(atob(packet.b),c=>c.charCodeAt(0))
  new Int16Array(bytes.buffer)[0]=Math.round(x*1500)
  packet.b=btoa(String.fromCharCode(...bytes))
  arrival+=gap
  guestFrame(arrival,.01)
  const current=players[0].root.position.x
  packet.tick+=50
  deliver()
  guestFrame(multi.at,.016)
  if(Math.abs(current-players[0].root.position.x)>.001)throw Error('guest jumped on arrival')
  guestFrame(multi.at+19,.019)
 }
 guestFrame(multi.at+150,.022)
 if(Math.abs(players[0].root.position.x-.45)>.001||wire!==748)throw Error('guest position or wire size')
 // A packet gap must not freeze immediately or project the ball indefinitely.
 packet.a[8]='flight';packet.a[0]=[0,2,-4];packet.tick=1000
 arrival+=500
 deliver();guestFrame(multi.at+49,.02)
 packet.a[0]=[.4,2,-4];packet.tick+=50
 arrival+=50
 deliver();guestFrame(multi.at+85,.02)
 const x=view.ball.position.x
 if(x<=.4||x>=1)throw Error('lost motion in a brief gap')
 guestFrame(multi.at+500,.02)
 if(view.ball.position.x>.81)throw Error('unbounded extrapolation')
 packet.a[14]++;packet.a[0]=[.5,2,-4];packet.tick+=50
 arrival+=500
 deliver();guestFrame(multi.at+120,.02)
 if(view.ball.position.x!==.5)throw Error('predicted across contact')
 delete performance.now
 room(0);present=0;now=10
 const press=(k,seq=stats[2])=>onNet({type:'key',id:1,k,on:true,seq,seen:9840,rh:0})
 turn=1;launch(V(1,1.5,-2.7),V(-1.6,1.55,-1.3),1.34,1,1,2,1)
 flight.age=flight.timeTo(height(1))-.06
 press('KeyZ')
 if(!queued||shot!==1)throw Error('delayed chest set dropped')
 stats[2]++
 launch(V(1,1.5,-2.7),V(-1.6,2.5,-1.3),1.31,1,2,2,1)
 flight.age=flight.timeTo(height(6))-.14
 press('KeyX',stats[2]-1)
 if(queued)throw Error('stale set became a shot')
 press('KeyX')
 if(!queued||shot!==6)throw Error('delayed header dropped')
 return {bones:model.skeleton.bones.length,wire,gapX:x}
}
eval(setup+`
console.log('Serve returns',await ev('('+serveReturns.toString()+')()'))
for(const r of await ev('('+references.toString()+')()')){
 console.log('Reference',JSON.stringify(r))
 assert(r.armsUp&&r.clear,'chest pass')
 assert(r.approach<.01&&r.raised&&r.dip>.11,'tip')
 assert(r.wide&&r.knee>.73&&Math.abs(r.support)<.05,'inside foot')
}
const directionsTest=await ev('('+directions.toString()+')()')
for(const r of directionsTest){
 console.log('Wing',JSON.stringify(r))
 assert(r.gap<.01,'forehead contact')
 if(r.n===10)assert(r.before.head<-.12&&r.after.head>.12,'diagonal counterlean')
 else assert(r.before.hip-r.after.hip>.09&&r.after.head>.08,'backward tip')
}
const rows=await ev('('+measure.toString()+')()')
for(const row of rows)console.log(JSON.stringify(row))
for(const r of rows){
 const tag='move '+r.n+' lead '+r.lead
 assert(r.n===-1||r.hit>0&&r.gap<.02,'missed contact '+tag)
 assert(r.dy<.09&&r.delta<.4,'pose discontinuity '+tag)
 if(r.n<=4)assert(r.foot<.15,'foot jumped during support '+tag)
}
console.log('Replay samples',await ev('('+replayCadence.toString()+')()'))
console.log('Rig, face, replay and guest OK',await ev('('+characterTests.toString()+')()'))
}finally{await b.close()} })()`)
