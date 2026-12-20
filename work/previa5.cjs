const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','1280,height:720')
fs.mkdirSync('work/film5',{recursive:true})
eval(setup+`
let N=0
const take=async s=>{
 await ev(s)
 await p.screenshot({path:'work/film5/'+String(N++).padStart(4,'0')+'.jpg',quality:91})
}
await ev("home();editor(0);spin=-.45;fitting(.01)")
for(let i=0;i<44;i++)await take('spin+=.023;fitting(.033)')
await ev('home();lab();angle=0')
for(let id of [1,7,5]){
 await ev('labMove='+id+';labUI();labTime=.48')
 for(let i=0;i<65;i++)await take('showMove(.031)')
}
await ev('home();setPlace(3);conf.cup=1;start()')
for(let i=0;i<71;i++)await take('for(let j=0;j<3;j++)run(1/90);render(1/30)')
await ev('keys={};conf.cup=3;setPlace(4);start();present=0;turn=0;players[0].pos.set(-1.61,0,2.25);launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);run(.01);hitKey(5);for(let j=0;j<180&&!turn&&phase==="flight";j++)run(1/90);flight.miss=true;for(let j=0;j<400&&phase!=="replay";j++)run(1/90)')
if(await ev('phase')!=='replay')throw Error('no replay')
for(let i=0;i<76;i++)await take('run(1/30);render(1/30)')
console.log(N)
}finally{await b.close()} })()`)
