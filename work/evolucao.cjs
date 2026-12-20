const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
for(let [letter,key,n] of [['z','ArrowDown',12],['x','ArrowLeft',13],['x','ArrowRight',14],['x','ArrowDown',15],['x','ArrowUp',5],['c','',16]]){
 await ev('keys={};conf.night=1;conf.cup=2;start();turn=0;players[0].pos.set(-1.61,0,2.25);launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);run(.01)')
 await p.keyboard.down(letter)
 if(key)await p.keyboard.press(key)
 if(n===12)await p.keyboard.press(key)
 const result=await ev('(()=>{let start=shot;for(let j=0;j<180&&!turn&&phase==="flight";j++)run(1/90);return [start,flight.kind,flight.force,phase,turn]})()')
 await p.keyboard.up(letter)
 console.log(n,result)
 if(result[0]!==n||result[1]!==n||result[4]!==1||result[2]<.97)throw Error(n)
 await ev('flight.miss=true;for(let j=0;j<400&&phase!=="replay";j++)run(1/90)')
 if(await ev('phase')!=='replay')throw Error('No replay')
 if([12,16].includes(n))await shot('replay'+n,'director.time=director.last.t;render(.016)')
 if(n===16)await shot('follow16','director.time=director.last.t+.64;render(.016)')
 let before=await ev('score.join()')
 if(n%2)await p.keyboard.press('Space')
 else await ev('for(let j=0;j<720&&phase==="replay";j++)run(1/90)')
 if(await ev('phase')!=='ready'||await ev('score.join()')!==before)throw Error('replay score')
}
await shot('arena3','run(.01);render(1)')
await shot('beach3','conf.night=0;conf.cup=0;start();run(.01);render(1)')
console.log(await ev(\`(()=>{
 conf.night=1;start();turn=0
 let x=V(-1.6,2.5,1.3),b=V(-1.6,.112,-6)
 launch(x,b,.70,1,0,2,6)
 const z=flight.loc(.33).z
 let base=flight.loc(.33).x,g=flight.g
 if(Math.abs(base+1.6)>.00001||flight.wind!==0)throw Error("wind")
 for(let j=0;j<6;j++)tactics.learn(0,-3.2,1.33,8)
 if(tactics.read(1).short!==1||tactics.read(1).wing>-.75)throw Error('learning')
 let pts=[]
 for(let j=0;j<3;j++){
 let d=V();tactics.cover(2,-1,1,1,1,-1,d);pts.push(d.toArray())
 }
 return pts
})()\`))
}finally{await b.close()} })()`)
