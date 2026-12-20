const fs=require('fs'),{execFileSync}=require('node:child_process')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','960,height:540')
const dir='work/demo-cap'
fs.mkdirSync(dir,{recursive:true})
eval(setup+`
await ev("options.quality=3;lab();view.gfx.tick(0);window.movie=document.createElement('canvas');movie.width=960;movie.height=540")
let frame=0
for(const [id,title,az,frames,rate] of [[0,'SAQUE',1.1,54,.75],[1,'RECEPÇÃO DE PEITO',-1.1,54,.75],[6,'CABEÇADA',.74,74,.65],[5,'SHARK  /  CÂMERA LENTA',1.27,98,.55]]){
 await ev('labMove='+id+';labTime='+(rate===1?.18:.585)+';view.people[0].reset()')
 for(let j=0;j<frames;j++){
 const s=await ev('(()=>{showMove('+rate+'/30);const a='+az+'+'+j/frames+'*.22,d=4.25;view.cam.position.set(d*Math.sin(a),1.47,4+d*Math.cos(a));view.cam.lookAt(0,1.33,4);view.cam.fov=44;view.cam.updateProjectionMatrix();view.draw(0);const c=movie.getContext("2d");c.drawImage(document.getElementById("game"),0,0,960,540);c.font="24px t, sans-serif";const text='+JSON.stringify(title)+';c.fillStyle="#062333eb";c.fillRect(28,26,c.measureText(text).width+36,46);c.fillStyle="#d7ff31";c.fillRect(28,26,5,46);c.fillStyle="white";c.fillText(text,46,57);return movie.toDataURL("image/jpeg",.93)})()')
 fs.writeFileSync(dir+'/'+String(frame++).padStart(4,'0')+'.jpg',Buffer.from(s.split(',')[1],'base64'))
 }
 console.log(title,frame)
}
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',dir+'/%04d.jpg','-frames:v',String(frame),'-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','outputs/Gestos.mp4'])
}finally{await b.close()} })()`)
