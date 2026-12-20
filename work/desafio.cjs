const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
 .replace('await p.addScriptTag','await p.evaluate(()=>{Math.random=()=>((window.seed=(Math.imul(window.seed,1664525)+1013904223)>>>0)/4294967296)});await p.addScriptTag')
function batch(level,count){
 multi=null;conf.level=level;conf.mode=0;conf.assist=0;start()
 const result={}
 const step=(c,manual=false)=>{
 for(let j=0;j<160&&phase==='flight'&&flight===c;j++){
 if(manual&&!turn&&c.beat&&c.beat.delta==null&&c.age>=c.beat.at)playKey('KeyZ')
 run(1/60)
 }
 }
 for(const [n,sp] of [[8,0],[12,0],[9,0],[5,0],[11,0],[10,0],[6,1],[5,2],[8,3]]){
 let time=0,rise=0,saves=0,returns=0,human=0,good=0
 for(let i=0;i<count;i++){
 window.seed=(i+4)*135733+n*107;score=[0,0];keys={};ready();turn=0
 const w=i%2?1:-1
 players[0].pos.set(w*1.61,0,2.25)
 charge=[sp?100:0,i%5?0:100]
 launch(V(-w,1.5,2.7),V(w*1.6,2.5,1.3),1.31,0,2,0,1,.98)
 hitKey(n)
 if(n!==9){aimX=(i%3===0?-w:i%3===1?w:0)*(n===11?3.4:2.94);flight.manualAim=true}
 step(flight)
 if(turn!==1||phase!=='flight')throw Error('attack '+[level,i,n,sp,phase,turn])
 const ball=flight
 time+=ball.duration;rise+=Math.max(0,ball.v.y)**2/(2*ball.g)
 step(ball)
 if(phase==='flight'&&hits===1){
 saves++
 step(flight)
 if(phase==='flight'&&hits===2){
 if(flight.quality>=.84)good++
 step(flight)
 if(phase==='flight'&&!turn&&!hits){
 returns++
 step(flight,true)
 if(phase==='flight'&&hits===1)human++
 }
 }
 }
 }
 result[n+'-'+sp]=[Math.round(time*1000/count),Math.round(rise*100/count),saves,good,returns,human]
 }
 return result
}
// Exercise the same return from either end. All inputs hit the green
// window. Only the last trial runs to the ball ahead of the slide.
function tipReturns(){
 versus([0,0,1,1],['A','B','C','D'],0,0,true)
 const rows=[]
 for(const side of [0,1])for(const special of [0,3]){
 const s=side?-1:1
 const saves=[]
 for(const [depth,move] of [[3.1,false],[4.7,false],[5.6,false],[special?4.7:5.6,true]]){
 let saved=0
 for(let j=0;j<8;j++){
 ready();turn=1-side
 const pad=multi.sets[side]={}
 const w=j%2?1:-1
 players[side*2].pos.set(w*1.75,0,s*depth)
 const from=V(1.3,special?2.67:2.35,-s*1.3),to=V(w*(j%4<2?2.6:1.1),.112,s*(special?1.06:1.65))
 const {duration,g,brake}=specialFlight(special,from,to)
 launch(from,to,duration,side,0,side*2,8,1,.4,false,special,g,brake)
 const ball=flight
 for(let i=0;i<100&&phase==='flight'&&flight===ball;i++){
 const delta=plan(7).pos.clone().sub(players[active].pos).multiplyScalar(s)
 pad.ArrowUp=move&&i>=4&&delta.z<-.89
 pad.ArrowRight=move&&i>=4&&delta.x>.6
 pad.ArrowLeft=move&&i>=4&&delta.x<-.6
 if(!queued&&ball.age>=ball.beat.at)playKey('KeyZ')
 run(1/90)
 }
 if(hits===1)saved++
 }
 saves.push(saved)
 }
 rows.push([side,special,...saves])
 }
 return rows
}
eval(setup+`
const totals=[]
const digs=await ev('('+tipReturns.toString()+')()')
console.log('Tip saves / 8 (side, special, near, medium, deep, early run)',digs)

for(const [side,special,near,mid,deep,run] of digs){
 assert(near>=7&&deep<near&&run>deep)
 if(special)assert(mid<near&&run>mid)
}
for(const level of (process.argv[2]==='tips'?[]:[2,1])){
 const count=+process.argv[2]||12
 const data=await ev('('+batch.toString()+')('+level+','+count+')')
 const total=col=>Object.values(data).reduce((sum,r)=>sum+r[col],0)
 const team={level,saves:total(2),goodSets:total(3),points:total(4)-total(5)}
 totals.push(team)
 console.log(JSON.stringify({level,count,data,team}))
 assert(data['8-0'][0]<900&&data['8-0'][1]<20)
 assert(data['8-3'][0]<700&&data['8-3'][1]<5)
 assert(data['6-1'][0]<550&&data['5-2'][0]<465)
}
if(totals.length&&(!process.argv[2]||+process.argv[2]>=12)){
 const [pro,mid]=totals
 assert(pro.saves>mid.saves&&pro.goodSets>mid.goodSets&&pro.points>mid.points)
}
}finally{await b.close()} })()`)
