const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0]
eval(setup+`
await ev('init()')
console.log(await ev(\`(()=>{
 let count=0
 function checkok(cond,msg){if(!cond)throw Error(msg);count++}
 for(let cup of [1,2,3,4]){
 conf.cup=cup;
 for(stage=0;stage<3;stage++){
 start()
 checkok(limit()===(cup===2&&stage===2?21:18),'limit')
 score=[limit()-1,limit()-1];point(0,'');nextPoint()
 checkok(state==='play'&&sets[0]===0,'win by two')
 point(0,'');nextPoint()
 if(cup!==2&&stage===2){
 checkok(sets[0]===1&&state==='play','second set')
 score=[10,17];point(1,'');nextPoint()
 checkok(limit()===15&&sets[1]===1,'tie')
 score=[14,13];point(0,'');nextPoint()
 }
 checkok(state==='result'&&!!document.querySelector(stage===2?'[data-do=retry]':'[data-do=advance]'),'end')
 }
 }
 stage=0;start();keys.Space=true
 for(let i=0;i<80;i++)run(1/90)
 checkok(phase==='flight'&&flight.start.z>8,'serve')
 point(1,'');nextPoint();checkok(active===2,'side out')
 players[active].served=true;point(0,'');nextPoint();checkok(active===1,'rotate')
 score=[3,2];point(0,'');nextPoint();checkok(flip,'change')
 return count
})()\`))
}finally{await b.close()}
})()`)

