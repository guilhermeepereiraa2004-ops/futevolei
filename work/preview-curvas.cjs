const fs=require('fs'),{execFileSync}=require('node:child_process')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','960,height:540')
const dir='work/short-flight'
fs.mkdirSync(dir,{recursive:true})
function capture(n,t,label){
 labMove=n;labTime=1.35+t-1/45
 const center=-1.3-impact[n].z
 showMove(1/45,center,cam=>{
  cam.position.set(-6.7,2.08,-4.65)
  cam.lookAt(n===10?1.1:n===12?.83:0,1.45,n===10?.65:.21)
  cam.fov=n===10?29:28;cam.updateProjectionMatrix()
 })
 const c=movie.getContext('2d')
 c.drawImage(document.getElementById('game'),0,0,960,540)
 c.fillStyle='#092230ed';c.fillRect(23,22,238,62)
 c.fillStyle='#d6ff37';c.fillRect(23,22,4,62)
 c.font='14px t,sans-serif';c.fillText('MARÉ ALTA   /   TREINO   ·   0,67×',39,44)
 c.fillStyle='#fff';c.font='24px t,sans-serif';c.fillText(label,39,71)
 return movie.toDataURL('image/jpeg',.93)
}
async function generate(){
 await ev("options.quality=3;lab();view.gfx.tick(0);window.movie=document.createElement('canvas');movie.width=960;movie.height=540;slow=false")
 let frame=0
 for(const [n,label] of [[8,'PINGO'],[10,'DIAGONAL CURTA'],[12,'PINGO PARA TRÁS'],[15,'SHARK CURTO']]){
 await ev("view.people[0].reset();view.clearDust()")
 for(let i=-32;i<=51;i++){
 const s=await ev('('+capture.toString()+')('+[n,i/45,JSON.stringify(label)].join(',')+')')
 fs.writeFileSync(dir+'/'+String(frame++).padStart(4,'0')+'.jpg',Buffer.from(s.split(',')[1],'base64'))
 }
 console.log(label,frame)
 }
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',dir+'/%04d.jpg','-frames:v',String(frame),'-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','outputs/Trajetorias.mp4'])
}
eval(setup+';await ('+generate.toString()+')()}finally{await b.close()} })()')
