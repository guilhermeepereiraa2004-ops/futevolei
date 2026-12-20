const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
await ev("options.mobile=1;options.quality=0;start();view.gfx.tick(0);for(let i=0;i<330;i++)view.gfx.tick(.053)")
if(await ev("view.gfx.level")!==1)throw Error('adaptive')
for(const [key,dy,want] of [['KeyX',27,8],['KeyX',-34,9],['KeyB',-29,5],['KeyB',30,15],['KeyZ',0,1],['KeyC',0,3],['KeyV',0,4],['KeyZ',0,7],['KeyT',0,16]]){
 let hits=want===7?0:want<=4?1:2
 if(want===7)await ev("start();turn=1;launch(V(-1.45,2.46,-1.22),V(-.58,.112,1.65),1.14,0,0,0,8);touch.show('receive')")
 else await ev("start();turn=0;launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,"+hits+",0,1);touch.show(['defend','set','attack'][hits])")
 let rect=await p.locator('[data-key="'+key+'"]').boundingBox()
 let x=rect.x+20,y=rect.y+14
 await p.mouse.move(x,y)
 await p.mouse.down()
 if(dy)await p.mouse.move(x,y+dy,{steps:3})
 await p.mouse.up()
 const actual=await ev("[shot,queued,keys.KeyX,keys.KeyB,keys.ArrowDown,keys.ArrowUp]")
 console.log(want,actual)
 if(actual[0]!==want||!actual[1]||actual.slice(2).some(Boolean))throw Error('touch '+want)
}
await ev("touch.off();options.quality=4;view.gfx.tick(0);render(.016)")
console.log(await ev("view.gfx.label"))
}finally{await b.close()} })()`)
