const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
const begin=(side=-1,team=0,shared=false)=>ev('keys={};multi=null;options.quality=1;'+(shared?'local(false);':'start();')+'turn='+team+';launch(V(1,1.5,'+(team?-2.7:2.7)+'),V('+side*1.6+',2.5,'+(team?-1.3:1.3)+'),1.31,'+team+',2,'+team*2+',1);present=0;run(.01);render(.016)')
const tick='for(let i=0;i<10;i++)run(.01);render(.016);'
const pos='[shot,aimX,aimZ,flight.trick||moves[shot],strikePower(shot)]'
const down=async(...ks)=>{for(const k of ks)await p.keyboard.down(k)}
const up=async(...ks)=>{for(const k of ks)await p.keyboard.up(k)}
for(const side of [-1,1]){
 const cross=side<0?'ArrowRight':'ArrowLeft',line=side<0?'ArrowLeft':'ArrowRight'
 for(const [key,arrows,n,label] of [['z',['ArrowDown',cross],10,'Diagonal curta'],['z',[line,'ArrowUp'],11,'Paralela'],['x',[cross,'ArrowDown'],15,'Shark curto'],['c',['ArrowUp',cross],16,'Largada de ombro'],['v',[line,'ArrowDown'],17,'Voo da Águia']]){
 await begin(side)
 if(side===1)await down(...arrows,key)
 else await down(key,...arrows)
 if(n===10||n===11){
 const expected=(n===10?'Z + ↓ + ':'Z + ')+(arrows.includes('ArrowRight')?'→':'←')
 assert.equal(await p.innerText('[data-play="'+n+'"] kbd'),expected)
 }
 const first=await ev(pos)
 const held=await ev(tick+pos)
 assert.equal(held[0],n);assert.equal(held[3],label)
 assert(Math.abs(held[1])>Math.abs(first[1])&&(arrows.includes('ArrowLeft')?held[1]<0:held[1]>0))
 assert(arrows.includes('ArrowUp')?held[2]<first[2]:held[2]>first[2])
 assert.equal(held[4],first[4]);assert.equal(first[4],n===16?0:1)
 assert(await p.isVisible('#shotCursor'))
 if(side<0&&n===10)await p.screenshot({path:'work/diagonal-pc.jpg',quality:90})
 await up(arrows[0])
 const last=await ev(tick+pos)
 assert.equal(last[0],n)
 await up(key)
 assert.deepEqual(await ev(tick+pos),last)
 await up(arrows[1])
 const landing=await ev('players[active].pos.copy(plan(shot).pos);execute(players[active],shot);flight.loc(flight.timeTo(.112)).toArray()')
 assert(Math.abs(last[1]-landing[0])<.65&&Math.abs(last[2]-landing[2])<.65)
 console.log(side,label,last,landing)
 }
}
await begin()
await down('z')
for(const [k,n] of [['ArrowLeft',11],['ArrowRight',6],['ArrowUp',9],['ArrowDown',8],['ArrowDown',12]]){
 await p.keyboard.press(k);assert.equal(await ev('shot'),n)
}
await up('z')
await begin(-1,0,true)
await down('z','s','d')
assert.equal(await ev('shot'),10)
await up('z','s','d')
await begin(-1,1,true)
await down('j','ArrowRight','ArrowDown')
assert.equal(await ev('shot'),10)
assert(await ev('aimX>2&&aimZ>-3'))
await up('j','ArrowRight','ArrowDown')
await down('h','ArrowLeft')
assert(await ev('shot===16&&aimX< -2'))
await up('h','ArrowLeft')
console.log('Shared keyboard OK')
for(const [code,n,id] of [['z',6,'KeyX'],['x',5,'KeyB'],['c',16,'KeyT'],['v',17,'KeyY']]){
 await ev('multi=null;keys={};start();turn=0;launch(V(1,1.5,2.7),V(-1.6,1.5,1.3),1.31,0,1,0,1)')
 await down('c')
 assert.equal(await ev('shot'),4)
 await ev('launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1)')
 await up('c')
 assert(await ev('!keys.KeyV&&!queued'))
 await down(code)
 assert.deepEqual(await ev('[shot,flight.heldKey,!!flight.trick]'),[n,id,false])
 await ev('launch(V(-1.6,2.5,1.3),V(1,.112,-6),1.1,1,0,2,6)')
 await up(code)
 assert(await ev('!keys.'+id))
}
console.log('Key releases across touches OK')
}finally{await b.close()} })()`)
