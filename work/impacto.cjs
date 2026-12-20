const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("let shot=async")[0]
eval(setup+`
await ev("options.quality=1;lab()")
const metrics=await ev(\`(()=>{
const results=[]
for(const n of [5,6,8,9,10,11,12,13,14,15,16,17]){
 let p=view.people[0],last,dy=0,minFoot=1,minHand=1,maxAngle=0,bone=0,peak=0,low=0,samples=[],gap=0,reach=0
 p.reset()
 for(let i=-70;i<=110;i++){
 const t=i/100
 p.pose(1+t,0,.1,n,t,.5,0,0,true)
 let snap=p.snapshot()
 if(last){
 dy=Math.max(dy,Math.abs(snap[4]-last[4]))
 for(let k=6;k<snap.length;k+=4){
 const a=p.root.quaternion.clone().fromArray(last,k),b=p.root.quaternion.clone().fromArray(snap,k)
 if(a.angleTo(b)>maxAngle){bone=(k-6)/4;peak=i;maxAngle=a.angleTo(b)}
 }
 }
 last=snap
 let feet=[0,1].map(j=>p.footAt(j).y)
 const hands=p.armPoints().map(a=>a[3].y)
 if(Math.min(...feet)<minFoot)low=i;minFoot=Math.min(minFoot,...feet)
 minHand=Math.min(minHand,...hands)
 if(!i){
 const center=impact[n].clone().add(p.root.position)
 gap=p.contact(n).distanceTo(center)
 reach=Math.min(...p.armPoints().flat().map(v=>v.distanceTo(center)))
 }
 if(n===5&&i>=30&&i<=90&&i%4===0)samples.push([i,...[snap[4],...feet,...hands].map(x=>+x.toFixed(3))])
 }
 results.push([n,...[dy,minFoot,minHand,maxAngle,gap,reach].map(x=>+x.toFixed(3)),bone,peak,low,samples])
}
return results
})()\`)
console.log('move, vertical delta, foot min, hand min, radians/frame, gap, hand clearance')
for(let [n,dy,foot,hand,angle,gap,clearance] of metrics){
 console.log(n,dy,foot,hand,angle,gap,clearance)
 assert(dy<.065&&angle<.32,'discontinuous pose '+n)
 assert(foot>-.055&&hand>-.045,'limb below sand '+n)
 assert(gap<.045&&clearance>.15,'contact '+n)
}
// The contact point alone cannot distinguish a strike from a foot moving
// away from the net. Check both sides of the impact and the loaded palms.
const sharks=await ev(\`(()=>{
 const p=view.people[0],out=[],initial=p.root.scale.x
 for(const side of [-1,1])for(const [n,boost,drive] of [[5,0,0],[5,0,1],[13,0,1],[14,0,1],[15,0,0],[5,2,0]]){
 p.root.scale.x=side
 const at=t=>{
 p.reset()
 p.pose(1+t,0,0,n,t,.5,0,0,false,1,0,0,0,0,0,0,0,boost,drive)
 return p.contact(n)
 }
 const before=at(-.036),hit=at(0),after=at(.046)
 const planned=(boost?boostImpact:impact)[n].clone()
 planned.y+=.118*drive
 planned.multiply(p.root.scale).add(p.root.position)
 at(.494)
 const arms=p.armPoints().map(([shoulder,elbow,wrist,tip],i)=>{
 const bend=elbow.clone().sub(shoulder).angleTo(wrist.clone().sub(elbow))
 const outward=(i?1:-1)*side
 return [bend,(elbow.x-shoulder.x)*outward,wrist.x*outward,tip.y]
 })
 out.push({n,forward:hit.z-before.z,through:after.z-hit.z,fall:hit.y-after.y,gap:planned.distanceTo(hit),arms})
 }
 p.root.scale.x=initial
 return out
})()\`)
for(const r of sharks){
 assert(r.forward>.2&&r.through>.17&&r.fall>.05&&r.gap<.01,JSON.stringify(r))
 for(const [bend,out,reach,y] of r.arms){
 assert(bend>.38&&bend<1.92&&out>.055&&reach>.23&&Math.abs(y)<.045,JSON.stringify(r))
 }
}
console.log('Shark strike and landing OK',sharks.length)
// Measure the extra turn around the court vertical relative to the
// shared overhead jump. Accumulate signed angles to catch a full spin
// even when the last frame faces in the starting direction.
const turn=await ev(\`(()=>{
 const p=view.people[0]
 function pelvis(n,t){
  p.reset()
  p.pose(1+t,0,0,n,t,.5)
  return p.root.quaternion.clone().fromArray(p.snapshot(),10)
 }
 const angles=[]
 let yaw=0
 for(let i=-63;i<=104;i++){
  const t=i/100,q=pelvis(EAGLE,t).multiply(pelvis(5,t).invert())
  const delta=2*Math.atan2(q.y,q.w)-yaw
  yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))
  angles.push(yaw)
 }
 return {peak:Math.max(...angles.map(Math.abs)),rise:angles[43],strike:angles[63],landing:angles[108],end:yaw}
})()\`)
console.log('Eagle turn',turn)
assert(Math.abs(turn.peak*180/Math.PI-115)<.5,'expected a 115 degree turn')
assert(Math.abs(turn.rise*180/Math.PI-97)<1,'too much rotation early in the jump')
assert(Math.abs(turn.strike*180/Math.PI-112.8)<.5,'expected a side-on strike')
assert(Math.abs(Math.abs(turn.landing)-Math.PI/2)<.03,'expected a side landing')
assert(Math.abs(turn.end)<.01,'continued spinning after landing')
// Both mirrored skeletons must send the ball off the outer edge, with
// the head nearer the net than the hips, even on a fully charged strike.
const eagles=await ev(\`(()=>{
 const p=view.people[0],out=[],initial=p.root.scale.x
 for(const side of [-1,1])for(const drive of [0,1]){
 p.root.scale.x=side
 const at=t=>{
 p.reset()
 p.pose(1+t,0,0,EAGLE,t,.5,0,0,false,1,0,0,0,0,0,0,0,0,drive)
 return p.contact(EAGLE)
 }
 const before=at(-.04),hit=at(0),edge=hit.clone().sub(p.footAt(0))
 // The more side-on strike travels across the body as well as toward
 // the net. Check both components on each mirrored rig.
 const head=p.contact(2).sub(p.hipAt())
 const after=at(.045)
 out.push({side,drive,height:hit.y,edge:edge.z,reverse:head.z,lean:-side*head.x,across:side*(before.x-hit.x),forward:hit.z-before.z,through:after.z-hit.z,fall:hit.y-after.y})
 }
 p.root.scale.x=initial
 return out
})()\`)
for(const r of eagles){
 // Project the back-lean and foot sweep onto the strike axis. Their world
 // Z components shrink as the athlete turns more side-on to the net.
 const along=(lateral,forward)=>lateral*Math.sin(turn.strike)-forward*Math.cos(turn.strike)
 assert(r.height>2.55&&r.edge>.14&&r.reverse>0&&along(r.lean,r.reverse)>.7,JSON.stringify(r))
 assert(r.forward>.1&&along(r.across,r.forward)>.49&&r.through>.075&&r.fall>.05,JSON.stringify(r))
}
console.log('Eagle strike OK',eagles.length)
const match=await ev(\`(()=>{
 const results=[]
 for(const fail of [false,true]){
 for(const n of [5,9,10,16,17]){
 keys={};start();turn=0;conf.replays=1
 players[0].pos.set(-1.61,0,2.25)
 launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1)
 if(n===EAGLE)playKey('KeyY');else hitKey(n)
 const source=flight,actor=players[0]
 // A random block can start the next reception before the landing is over.
 // This case measures the uninterrupted attack. rede.cjs covers blocks.
 source.blocker=-1
 let high=0,low=10,step=0,gap=0,started=false,when=0
 for(let j=0;j<234;j++){
 const prev=actor.snapshot()[4]
 if(fail&&actor.airMove&&now>actor.airMove.at-.06)source.miss=true
 run(1/90)
 const y=actor.snapshot()[4];high=Math.max(high,y)
 if(actor.airMove||actor.act===n)started=true
 if(started&&high>1.2)low=Math.min(low,y)
 // ready() places the next athlete before the first simulation tick.
 if(j>0&&Math.abs(y-prev)>step){step=Math.abs(y-prev);when=j}
 if(!fail&&flight!==source&&flight?.kind===n&&flight.age===0)gap=actor.contact(n).distanceTo(view.ball.position)
 }
 results.push([fail,n,started,actor.act,high,low,step,gap,when])
 }
 }
 return results
})()\`)
for(const row of match){
 const [fail,n,started,act,high,low,step,gap]=row
 console.log('rally',JSON.stringify(row))
 assert(started&&high>1.2&&low<(n===5||n===17?.32:.80))
 assert.equal(act,fail?-1:n)
 assert(step<.07&&gap<.02)
}
}finally{await b.close()} })()`)
