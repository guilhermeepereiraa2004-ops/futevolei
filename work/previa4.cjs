const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','1280,height:720')
fs.mkdirSync('work/film4',{recursive:true})
eval(setup+`
let N=0
const take=async s=>{
 await ev(s)
 await p.screenshot({path:'work/film4/'+String(N++).padStart(4,'0')+'.jpg',quality:90})
}
await ev("home();editor(0);draft.kit=2;draft.gear=1;view.people[0].customize(draft);editorId=0")
await p.selectOption('#edkit','2')
await p.selectOption('#edgear','1')
for(let i=0;i<55;i++)await take('spin+=.051;fitting(.034)')
await ev('home();career.event=4;career.won=4;career.coins=2890;career.points=2040;career.stars=8;season()')
await take('0')
for(let j=0;j<46;j++)fs.copyFileSync('work/film4/0055.jpg','work/film4/'+String(N++).padStart(4,'0')+'.jpg')
await ev('home();setPlace(3);conf.cup=1;start()')
for(let i=0;i<71;i++)await take('for(let j=0;j<3;j++)run(1/90);render(1/30)')
for(let site of [4,5]){
 await ev('keys={};conf.cup=3;setPlace('+site+');start();present=0;turn=0;players[0].pos.set(-1.61,0,2.25);launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);run(.01);if(conf.site===4)hitKey(5);readTrick("KeyY");for(let j=0;j<180&&!turn&&phase==="flight";j++)run(1/90);flight.miss=true;for(let j=0;j<400&&phase!=="replay";j++)run(1/90)')
 if(await ev('phase')!=='replay')throw Error('no replay')
 for(let i=0;i<76;i++)await take('run(1/30);render(1/30)')
}
console.log(N)
}finally{await b.close()} })()`)

