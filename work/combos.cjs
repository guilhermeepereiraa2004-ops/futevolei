const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
let support=await ev('(()=>{lab();labMove=7;labTime=1.35;showMove(0);let a=view.people[0];return [a.kneeAt().y,a.contact(7).y,a.contact(7).distanceTo(a.footAt(1)),a.contact(7).distanceTo(view.ball.position)]})()')
console.log('Knee, ball, foot distance, alignment',support)
if(support[0]>.09||support[1]>.52||support[2]>.23||support[3]>.001)throw Error('F contact')
for(let [key,n] of [['ArrowDown',8],['ArrowUp',9],['ArrowLeft',11],['ArrowRight',6],['x',5],['z',6],['c',16],['v',8],['f',7]]){
 const arrow=key.startsWith('Arrow')
 for(let flip of (arrow?[true,false]:[true])){
 await ev('start();turn=0;launch(V(1,1.5,2.7),V(-1.6,'+(n===7?'1.45,4.25':'2.5,1.3')+'),1.31,0,'+(n===7?0:2)+',0,1)')
 if(arrow)await p.keyboard.down(flip?'z':key)
 await p.keyboard.press(arrow&&!flip?'z':key)
 if(arrow)await p.keyboard.up(flip?'z':key)
 let actual=await ev('[shot,queued]')
 if(actual[0]!==n||!actual[1])throw Error([key,n,actual].join(' '))
 await ev('for(let i=0;i<95;i++)run(1/90);render(.3)')
 if(n===8)await shot('attack','render(.2)')
 let r=await ev('(()=>{let t=0;while(turn===0&&phase==="flight"&&t++<100&&players[0].act!==7)run(1/90);if(players[0].act===7)for(let j=0;j<17;j++)run(1/90);let f=flight,end=f.loc(f.timeTo(.112));return [f.kind,turn,hits,phase,end.x,end.z,f.timeTo(.112),f.loc(-f.start.z/f.v.z).y]})()')
 console.log(key,n,flip,JSON.stringify(r))
 if(r[0]!==n||r[3]!=="flight"||(n!==7&&r[7]<2.31))throw Error("invalid hit")
 }
}
for(let n of [5,9])for(let t of [.4,.54])await shot('fall'+n+'t'+t,'lab();labMove='+n+';labUI();labTime=1.35+'+t+';showMove(0)')
}finally{await b.close()}
})()`)
