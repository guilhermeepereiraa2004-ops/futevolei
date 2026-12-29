const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
console.log(await ev(\`(()=>{
 let rows=[]
 for(let z=1;z<8;z+=.25){
 keys={};start();turn=1;players[0].pos.set(-1.65,0,z)
 launch(V(-1.65,2.44,-1.3),V(-1.65,.112,6.4),.96,0,0,0,6)
 let first=shot
 // Just outside the assisted range, start the retreat on the first frame.
 for(let i=0;i<185&&phase==='flight'&&hits!==2;i++){
 keys.ArrowDown=z===1.25&&i<23
 run(1/90)
 }
 rows.push([z,first,players[0].act,hits])
 }
 // Starting a metre from the net leaves too much ground to cover unaided.
 const [late,...inReach]=rows
 if(late[2]!==-1||late[3]!==0)throw Error('automatic recovery from the net')
 if(new Set(inReach.map(r=>r[2])).size!==4||inReach.some(r=>r[2]!==r[1]||!r[3]))throw Error('reception gesture')
 keys={};start();turn=1;players[0].pos.set(-1.65,0,1)
 launch(V(-1.65,2.44,-1.3),V(-1.65,.112,6.4),.96,0,0,0,6)
 for(let i=0;i<100&&!hits&&phase==='flight';i++){keys.ArrowDown=i<23;run(1/90)}
 if(hits!==1)throw Error('early retreat should rescue the same ball')
 for(let mode of [1,2])for(let i of [0,1]){
 conf.mode=mode;start();turn=1;let x=i===0?-1.65:1.65
 players[i].pos.set(x,0,6.42)
 launch(V(x,2.44,-1.3),V(x,.112,6.4),.96,0,0,i,0)
 const received=shot
 if(![1,2,4].includes(received)||flight.beat?.mode!==1)throw Error('single mode reception')
 for(let j=0;j<300&&phase==='flight'&&hits!==2;j++){
 if(controlled(active)&&flight.beat?.delta==null&&flight.age>=flight.beat?.at)hitKey(1)
 run(1/90)
 }
 if(hits!==2||players[i].act!==received)throw Error('single mode')
 }
 conf.mode=0
 return rows
})()\`))
await ev('keys={};start();turn=1;launch(V(.5,.18,-8.3),V(-1.1,.112,6.1),1.78,0,0,-1,0);run(.01);render(.7)')
await shot('receive','render(.1)')
for(let key of ['ArrowUp','ArrowDown','ArrowRight','ArrowLeft']){
 await ev('keys={};start();turn=1;launch(V(.5,.18,-8.3),V(-1.1,.112,6.1),1.78,0,0,0,0)')
 await p.keyboard.down(key)
 let diff=await ev('(()=>{let a=players[0].pos.clone();for(let i=0;i<20;i++)run(1/90);return players[0].pos.clone().sub(a).toArray()})()')
 await p.keyboard.up(key)
 console.log(key,diff)
 if((key==='ArrowUp'?-diff[2]:key==='ArrowDown'?diff[2]:key==='ArrowRight'?diff[0]:-diff[0])<.6)throw Error(key)
 await ev('for(let i=0;i<180&&!hits;i++)run(1/90)')
 if(!await ev('hits===1&&!turn&&!queued'))throw Error('auto receive/set failure')
}
await ev('keys={};start();turn=1;launch(V(.5,.18,-8.3),V(-1.1,.112,6.1),1.78,0,0,0,0);for(let i=0;i<166;i++)run(1/90)')
if(!await ev('hits===1&&!queued'))throw Error('manual set')
console.log('OK')
}finally{await b.close()}
})()`)
