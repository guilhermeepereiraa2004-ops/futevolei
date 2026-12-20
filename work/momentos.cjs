const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
await ev('start();conf.replays=1;score=[6,0];players[0].pos.set(-1.6,0,2.3);launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);hitKey(5);for(let j=0;j<180&&!turn&&phase==="flight";j++)run(1/90);flight.miss=true;for(let i=0;i<400&&state==="play";i++)run(1/90)')
console.log(await ev('[state,score,highlights.length]'))
await p.click('[data-do="clips"]',{timeout:5000})
await shot('moment4','highlights[0].time=highlights[0].last.t;highlights[0].show(view,players,.02)')
await p.keyboard.press('Space')
if(await ev('state')!=='result')throw Error('film')
await shot('result4','0')
}finally{await b.close()} })()`)
