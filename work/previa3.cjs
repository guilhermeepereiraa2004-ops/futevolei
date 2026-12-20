const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','1280,height:720')
fs.mkdirSync('work/film3',{recursive:true})
eval(setup+`
let N=0
const take=async s=>{
 await ev(s)
 await p.screenshot({path:'work/film3/'+String(N++).padStart(4,'0')+'.jpg',quality:92})
}
await ev('conf.cup=1;conf.night=0;start()')
await p.waitForTimeout(360)
for(let i=0;i<47;i++)await take('for(let j=0;j<3;j++)run(1/90);render(1/30)')
await ev('keys={};conf.night=0;start();turn=1;players[0].pos.set(-2.75,0,4.5);players[2].pos.set(-1.3,0,-1.35);launch(V(-1.45,2.46,-1.22),V(-.38,.112,1.7),1.14,0,0,0,8);present=0;run(.001);render(1)')
for(let i=0;i<83;i++){
 if(i===8)await p.keyboard.press('f')
 if(i===58)await p.keyboard.press('z')
 await take('for(let j=0;j<3;j++)run(.008);render(.024)')
}
for(let n of [16,14,5]){
 await ev('keys={};conf.cup='+(n===14?1:2)+';conf.night='+(n===14?0:1)+';start();present=0;turn=0;players[0].pos.set(-1.61,0,2.25);launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);run(.01);hitKey('+n+');for(let j=0;j<180&&!turn&&phase==="flight";j++)run(1/90);flight.miss=true;for(let j=0;j<400&&phase!=="replay";j++)run(1/90)')
 if(await ev('phase')!=='replay')throw Error('no replay')
 for(let i=0;i<75;i++)await take('run(1/30);render(1/30)')
 console.log(n,N)
}
}finally{await b.close()} })()`)

