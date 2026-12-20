const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
console.log(await ev(\`(()=>{
 let nearest={},records=[]
 for(let z of [5.1,5.97,6.42,7.1]){
 for(let x of [-2,0,2]){
 keys={};start();turn=1;players[0].pos.set(-1.65,0,z)
 launch(V(-1.65+x,2.44,-1.3),V(-1.65,.112,6.4),.96,0,0,0,6)
 let s=shot,dist=9
 for(let i=0;i<115;i++){
 run(1/90)
 let ball=view.ball.position
 for(let limb of players[0].armPoints()){
 for(let j=0;j<3;j++){
 let v=limb[j+1].clone().sub(limb[j]),u=ball.clone().sub(limb[j])
 let d=u.addScaledVector(v,-bound(u.dot(v)/v.lengthSq(),0,1)).length()
 dist=Math.min(dist,d)
 }
 }
 }
 if(dist<.18)throw Error('Arm too close to ball')
 records.push([z,x,s,dist.toFixed(3)])
 if(hits!==1||queued)throw Error('set should wait')
 nearest[s]=Math.min(nearest[s]||9,dist)
 }
 }
 return {nearest,records}
})()\`))
for(let [code,kind] of [['z',1],['x',3],['c',4],['v',6],['Space',0],['f',0],['',0]]){
 await ev('keys={Space:true};start();turn=0;players[1].pos.set(1.25,0,3.1);launch(V(-1.65,1.4,5),V(1.1,1.55,2.75),1.52,0,1,1,1);render(.2)')
 if(!kind)await shot('setManual','render(.25)')
 if(code)await p.keyboard.press(code)
 let r=await ev('(()=>{for(let i=0;i<190&&phase==="flight"&&hits===1;i++)run(1/90);return [hits,phase,flight.kind]})()')
 console.log('Set',code,r)
 if(kind?(r[0]!==(kind===6?0:2)||r[2]!==kind):r[1]!=='point')throw Error('invalid set')
}
for(let code of ['','Space','f','early','z']){
 await ev('keys={};start();turn=1;players[0].pos.set(-1.25,0,3.45);{const from=V(-1.45,2.46,-1.22),to=V(-.58,.112,1.65),t=specialFlight(0,from,to);launch(from,to,t.duration,0,0,0,8,.95,.4,false,0,t.g,t.brake)};render(1)')
 if(code==='z')await ev('while(flight.age<flight.beat.at)run(1/90)')
 if(!code)await shot('pingoZ','render(.2)')
 if(code)await p.keyboard.press(code==='early'?'z':code)
 let r=await ev('(()=>{const c=flight;for(let i=0;i<111&&phase==="flight"&&flight===c;i++)run(1/90);return [hits,phase,flight.kind]})()')
 console.log('Rasgada',code,r)
 if(code==='z'?(r[0]!==1||r[2]!==7):r[1]!=='point')throw Error('invalid rasgada')
}
}finally{await b.close()}
})()`)
