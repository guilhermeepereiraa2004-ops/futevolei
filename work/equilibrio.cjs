const fs=require('node:fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
 .replace("await p.addScriptTag", "await p.evaluate(()=>{Math.random=()=>((window.seed=(Math.imul(window.seed,1664525)+1013904223)>>>0)/4294967296)});await p.addScriptTag")
eval(setup+`
const batch=(side,level,count)=>{
 const online=level<0
 multi=null;conf.level=online?1:level;conf.mode=0;conf.assist=0
 if(online)versus([0,0,1,1],['A','B','C','D'],0,0,true)
 else start()
 const s=side?-1:1
 const sets=[
 ['serve',0,0,6,1.81],['easy',6,1.7,6.4,1.05],['middle',9,0,6.35,.715],
 ['line',11,-3.4,7.2,1.04],['diagonal',10,3.25,2.23,.91],['shark',5,3.3,5.8,.78],
 ['sharkLine',5,-3.4,7.2,.855],['sharkMiddle',5,0,5.5,.78],['short',15,2.9,2.3,.71],['shoulder',16,2.7,1.9,1.24],['drop',8,2.6,1.65,1.15]
 ]
 if(online)sets.push(['guided',10,3.25,2.23,.91])
 let result={}
 for(const [name,n,x,z,t] of sets){
 let defended=0
 for(let j=0;j<count;j++){
 score=[0,0];ready();now=0;turn=1-side;stats[2]=0
 const wing=j%2?1:-1
 const noise=(k,scale)=>Math.sin((j+2)*k)*scale
 for(let i=0;i<2;i++){
 const front=wing===1?i===0:i===1
 players[side*2+i].pos.set((i?1:-1)*1.96+noise(i+4,.43)-wing*.24,0,s*((front?3.85:5.8)+noise(2+i,.64)))
 }
 window.seed=(Math.imul(j+8,1937749)+n*781)>>>0
 launch(V(-wing*1.45,n?2.53:.14,-s*(n?1.39:8.68)),V(wing*(x+noise(7,.35)),.112,s*(z+noise(5,.39))),t+noise(8,.061),side,0,-1,n,.96,.62)
 const incoming=flight
 for(let i=0;i<200&&phase==='flight'&&flight===incoming;i++){
 if(online&&shot===7&&!queued&&incoming.age>=incoming.beat.at)playKey('KeyZ')
 if(name==='guided'){
 const step=plan(shot).pos.clone().sub(players[active].pos).multiplyScalar(s)
 const pad=multi.sets[side]
 pad.ArrowUp=i>=12&&step.z<-.55
 pad.ArrowLeft=i>=12&&step.x<-.55
 pad.ArrowRight=i>=12&&step.x>.55
 }
 run(1/90)
 }
 if(hits===1)defended++
 }
 result[name]=defended
 }
 return result
}
const count=24
for(const [side,level] of [[0,-1],[1,-1],[1,1]]){
 const result=await ev('('+batch.toString()+')('+side+','+level+','+count+')')
 console.log('defended / '+count,side,level,JSON.stringify(result))
 assert.equal(result.serve,count)
 assert(result.easy>=count*(level<0?.9:.5))
 if(level<0){
 assert(result.middle>=count/2&&result.middle<count,'a fast middle shot must be contestable')
 assert(result.diagonal>=count/3&&result.diagonal<result.guided,'early movement should rescue diagonals')
 assert(result.sharkMiddle>=count/2&&result.sharkMiddle<count,'a hard Shark can beat the automatic chase')
 assert(result.drop>=count*.9,'timely slides still work')
 }
}
}finally{await b.close()} })()`)
