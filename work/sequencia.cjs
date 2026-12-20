const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("let shot=async")[0].replace('1152,height:648','480,height:420')
eval(setup+`
await ev("options.quality=2;lab();view.gfx.tick(0);window.tile=document.createElement('canvas');tile.width=960;tile.height=840")
console.log(await ev('impact.map(p=>p.toArray().map(x=>+x.toFixed(3)))'))
for(const n of process.argv.slice(2).map(Number)){
 let j=0
 for(const t of [-.60,-.50,-.41,-.32,-.22,-.12,-.055,0,.08,.16,.26,.35,.44,.56,.72,.92]){
 await ev('labMove='+n+';labTime=1.35+('+t+');showMove(0);view.cam.fov=41;view.cam.updateProjectionMatrix();view.cam.position.set(3.9,1.51,5.5);view.cam.lookAt(0,1.35,4);view.draw(0);tile.getContext("2d").drawImage(document.getElementById("game"),'+j%4*240+','+Math.floor(j/4)*210+',240,210)')
 j++
 }
 fs.writeFileSync('work/seq'+n+'.jpg',Buffer.from((await ev("tile.toDataURL('image/jpeg',.91)")).split(',')[1],'base64'))
}
}finally{await b.close()} })()`)
