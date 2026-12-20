const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
console.log(await ev(\`(()=>{
 const assert=(ok,n)=>{if(!ok)throw Error(n)}
 let actions=[]
 for(let k of ['KeyY','switch','second']){
 start();turn=0;players[0].pos.set(-1.6,0,2.45)
 launch(V(1,1.55,2.7),V(-1.5,k==='second'?1.55:2.5,1.36),1.47,0,k==='second'?1:2,0,1)
 if(k==='switch')hitKey(5)
 readTrick('KeyY')
 actions.push(flight.trick||moves[shot])
 if(k!=='second')assert(shot===EAGLE&&!flight.decoy,'eagle '+k)
 for(let j=0;j<215&&!turn&&phase==='flight';j++)run(1/90)
 assert(turn===1&&teamStats[0][4]===(k==='second'?1:0),'trick '+k)
 }
 start();turn=0;launch(V(-1.1,1.4,2),V(-.65,.112,-4),.66,1,0,2,6)
 flight.used=2;flight.lastPlayer=0;flight.miss=true
 for(let i=0;i<25&&turn;i++)run(1/90)
 assert(turn===0&&active===1&&hits===2&&flight.crossed,'rebound')
 local(false);input(0,'Space',true);assert(phase==='kick','local server')
 input(0,'Space',false);for(let i=0;i<230&&hits!==1;i++)run(1/90)
 assert(turn===1&&hits===1&&!queued,'local defense')
 localKey('KeyU',true);assert(queued&&shot===1,'p2 set')
 home();start()
 const mock={axes:[0,0],buttons:[{pressed:true}]}
 Object.defineProperty(navigator,'getGamepads',{value:()=>[mock],configurable:true})
 gamepads();assert(phase==='ready','hold to aim');mock.buttons[0].pressed=false;gamepads();assert(phase==='kick','gamepad')
 delete navigator.getGamepads
 home();careerMode=true
 for(let i=0;i<16;i++){campaign();sets=[best()-1,0];score=[limit()-1,0];point(0,'');nextPoint();assert(state==='result','stage')}
 assert(career.season===2&&career.won===8,'season '+career.won)
 let last=career.coins;buy(2);assert(career.coins===last-360&&career.duo[1].name==='Gael','partner')
 buy(0);assert(career.duo[1].name==='Davi','swap')
 return [career.won,career.coins,actions]
})()\`))
for(let i of [2,3,4,5,6])await shot('place'+i,'home();conf.cup=0;setPlace('+i+');start();run(.01);render(1)')
await shot('stat4','statOpen=true;render(.016)')
await shot('intro4','conf.cup=3;setPlace(4);start();for(let i=0;i<66;i++)run(.01);render(.016)')
}finally{await b.close()} })()`)
