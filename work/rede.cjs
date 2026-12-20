const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
console.log(await ev(\`(()=>{
 const rows=[]
 for(let wanted of [2.15,2.27,2.42]){
 keys={};conf.night=1;start();turn=0
 let x=V(-1,2.46,1.4),b=V(-1,.112,-6.1),q=1.4/7.5
 let tm=sqrt((wanted-mix(2.46,.112,q))/(4.905*q*(1-q)))
 launch(x,b,tm,1,0,2,6)
 let f=flight;f.miss=true
 for(let j=0;j<30&&phase==='flight'&&f===flight;j++)run(1/90)
 if(wanted===2.15&&phase!=='point'||wanted===2.27&&f===flight||wanted===2.42&&f!==flight)throw Error('tape')
 rows.push([wanted,f===flight,phase])
 }
 start();turn=0;players[2].pos.set(-1.04,0,-.82)
 flight={blocker:2}
 launch(V(-1,2.49,1.25),V(-1,.112,-6.5),.75,1,0,2,6)
 rows.push([flight.block,shot])
 for(let j=0;j<54&&turn===1;j++)run(1/90)
 rows.push([flash,turn,phase])
 if(turn!==0||phase!=='flight'||flash!=='Bloqueio de cabeça')throw Error('block '+JSON.stringify(rows))
 return rows
})()\`))
await shot('intro3','conf.cup=1;conf.night=0;start();run(.01);render(1)')
}finally{await b.close()} })()`)
