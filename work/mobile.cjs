const fs=require('fs')
let setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0].replace("viewport:{width:1152,height:648}","viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true")
const assert=require('node:assert/strict')
eval(setup+`
await ev("options.mobile=1;conf.replays=1;start();lab();labMove=5;labUI()")
assert.equal(await p.locator('#lab [data-do^="move"]').count(),17)
await p.keyboard.press('g');assert.equal(await ev('labMove'),5)
await ev('start();turn=0;launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);run(.01)')
await p.keyboard.press('g');assert.equal(await ev('!!queued'),false)
const snap=async tag=>{await p.waitForTimeout(170);await p.screenshot({path:'work/'+tag+'.jpg',quality:92,scale:'css'})}
for(const [width,height] of [[390,844],[844,390],[320,568],[667,375],[412,915]]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(180)
 const dims=[]
 for(const level of [1,2,3,4]){
 const info=await ev('(()=>{options.quality='+level+';view.gfx.tick(0);start();run(.01);render(.016);touch.show("serve");const {cam}=view,v=players[0].pos.clone(),h=v.clone();h.y=1.8;return [$("game").width,$("game").height,Math.round((h.project(cam).y-v.project(cam).y)*innerHeight/2)]})()')
 dims.push(info)
 if(level===1||width===390)await snap('mob'+width+'q'+level)
 }
 console.log(width,JSON.stringify(dims))
 for(let i=1;i<4;i++)assert(dims[i][0]>=dims[i-1][0])
 assert(dims[0][0]>width)
 await ev('touch.show("attack");$("tip").innerHTML="Caio &nbsp; Ataque · deslize para combinar"')
 await snap('mob'+width+'shot')
 assert(await p.evaluate(()=>[...document.querySelectorAll('#touchActions button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>0&&r.bottom<=innerHeight})))
 if(width===390||width===844){
 const frames=await ev('(()=>{let total=0,lost=0,bounds=[0,0],sample;for(let c=0;c<3;c++){options.camera=c;conf.points=7;conf.replays=1;start();let clock=0;while(state==="play"&&clock++<5500){keys.Space=phase==="ready";if(phase==="flight"&&!turn&&!queued)hitKey(hits===1?1:hits===0?7:5);for(let i=0;i<4&&state==="play";i++)run(1/90);if(state!=="play"||phase==="point"||phase==="replay")continue;let cam=view.cam,B=view.ball.position;phoneCam.follow(cam,players,players[user()],B,4/90);cam.updateMatrixWorld();const v=B.clone().project(cam);bounds[0]=Math.max(bounds[0],Math.abs(v.x));bounds[1]=Math.max(bounds[1],Math.abs(v.y));total++;if(!Number.isFinite(v.y)||Math.abs(v.x)>.99||Math.abs(v.y)>.99){lost++;sample=[c,phase,B.toArray(),v.toArray()]}}}return {total,lost,bounds,sample}})()')
 console.log(width,frames);assert(frames.total>1000);assert.equal(frames.lost,0)
 }
}
}finally{await b.close()} })()`)
