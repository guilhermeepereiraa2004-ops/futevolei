const fs=require('fs'),{execFileSync}=require('node:child_process')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','1280,height:720')
const dir='work/eagle-film',review=!process.argv.includes('--film')
fs.mkdirSync(dir,{recursive:true})
function capture(t,az,label,tight){
 labMove=EAGLE;labTime=1.35+t
 const dt=window.prevLab!=null&&window.prevLab<labTime?Math.min(.04,labTime-window.prevLab):0
 window.prevLab=labTime
 labTime-=dt
 const center=-1.3-impact[EAGLE].z
 showMove(dt,center,cam=>{
 const dist=tight?3.21:5.06
 cam.position.set(dist*Math.sin(az),tight?2.07:1.43,center+dist*Math.cos(az))
 cam.lookAt(0,tight?2.32:1.48,center)
 cam.fov=tight?31:39;cam.updateProjectionMatrix()
 })
 const c=movie.getContext('2d')
 c.drawImage(document.getElementById('game'),0,0,1280,720)
 c.fillStyle='#092230ea';c.fillRect(36,33,255,81)
 c.fillStyle='#d6ff37';c.fillRect(36,33,5,81)
 c.font='17px t,sans-serif';c.fillText('MARÉ ALTA   /   VOO DA ÁGUIA',57,60)
 c.fillStyle='#fff';c.font='29px t,sans-serif';c.fillText(label,57,97)
 return movie.toDataURL('image/jpeg',.94)
}
async function generate(){
 await ev("options.quality=4;lab();view.gfx.tick(0);window.movie=document.createElement('canvas');movie.width=1280;movie.height=720;slow=false")
 let frame=0
 for(const [label,az,first,total,rate] of [['TEMPO REAL',-2.69,-66,141,1],['CONTATO',-1.93,-63,126,.16],['CÂMERA LENTA',2.04,-119,292,.34]]){
 await ev("view.people[0].reset();window.prevLab=null;view.clearDust()")
 const times=review?(label==='CONTATO'?[-.105,-.078,-.05,-.025,-.012,0,.016,.045]:[-.32,-.12,0,.125,.32,.46,.535,.61]):Array.from({length:total},(_,i)=>(i+first)*rate/60)
 for(const t of times){
 const s=await ev('('+capture.toString()+')('+[t,az,JSON.stringify(label),label==='CONTATO'].join(',')+')')
 fs.writeFileSync(dir+'/'+(review?'panel':'clip')+String(frame++).padStart(4,'0')+'.jpg',Buffer.from(s.split(',')[1],'base64'))
 }
 console.log(label,frame)
 }
 const args=['-loglevel','error','-y','-framerate','60','-i',dir+'/'+(review?'panel':'clip')+'%04d.jpg']
 execFileSync('ffmpeg',args.concat(review?['-vf','scale=352:-2,tile=4x6','-frames:v','1','work/review-eagle.jpg']:['-frames:v',String(frame),'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','outputs/Voo-da-Aguia-115.mp4']))
}
eval(setup+';await ('+generate.toString()+')()}finally{await b.close()} })()')
