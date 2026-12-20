const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
function measure(){
 const results=[]
 options.quality=1;conf.mode=0;conf.assist=0;multi=null
 for(const [n,lead] of [[-1,0],[1,.23],[3,.22],[4,.19],[7,.34],[5,.24],[9,.24],[5,.7],[9,.7],[16,.7],[17,.24],[17,.7]]){
 keys={};start();turn=n===7?1:0;conf.replays=1;present=0
 const p=players[0],dt=1/90
 p.pos.set(-1.62,0,n===7?3.6:2.4)
 if(n===7){
 const a=V(-1.45,2.46,-1.22),b=V(-.58,.112,1.65),tip=specialFlight(0,a,b)
 launch(a,b,tip.duration,0,0,0,8,1,.4,false,0,tip.g,tip.brake)
 }else if(n<0){
 turn=1;launch(V(-1,3,-4),V(2,.112,5),3.5,0,0,0,6)
 }
 else if(n>0&&n<5)launch(V(-1,1.4,5),V(-.93,1.55,2.75),1.52,0,1,0,1)
 else if(n>0)launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1)
 let last,step=0,delta=0,at=0,bone=0,hit=-1,foot=0,hchange=0,shift=0,gap=0
 const source=flight
 for(let j=0;j<235;j++){
 if(n<0){
 keys.KeyA=(j%60)<30;keys.KeyD=!keys.KeyA
 }else if(source===flight&&!queued&&plan(n).t-source.age<=lead)hitKey(n===7?1:n)
 run(dt)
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
eval(setup+`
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
}finally{await b.close()} })()`)
