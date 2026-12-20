const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
console.log(await ev(\`(()=>{
 let out=[]
 for(let k=0;k<9;k++){
 let z=1.33+k*.09;keys={};start();turn=1;players[0].pos.set(-1.45,0,4.1)
 launch(V(-1.45,2.46,-1.22),V(-.58,.112,z),1.14,0,0,0,8);let p=players[0]
 let rows=[]
 for(let i=0;i<150&&!hits&&phase==='flight';i++){
 if(!queued&&flight.age>=flight.beat.at)hitKey(1)
 let left=plan(shot).t-flight.age
 if(left<.04)rows.push([left,p.pos.distanceTo(plan(shot).pos),p.contact(7).distanceTo(view.ball.position),p.dir,plan(shot).dir].map(v=>v.toFixed(3)))
 const incoming=flight
 run(1/90)
 if(flight===incoming&&phase==='flight'&&incoming.loc(incoming.age).distanceTo(view.ball.position)>1e-5)throw Error('tip pulled off course')
 }
 if(!hits||checks.at(-1)[0]!==7||checks.at(-1)[1]>.055)throw Error('foot alignment '+z)
 out.push([z,checks.at(-1),rows.at(-1)])
 }
 return out
})()\`))
}finally{await b.close()} })()`)
