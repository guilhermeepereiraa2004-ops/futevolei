const fs=require('fs'),{execFileSync}=require('node:child_process')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','1280,height:720')
const dir='work/gestures-film',review=!process.argv.includes('--film')
fs.mkdirSync(dir,{recursive:true})
function capture(n,t,az,kind,title){
 labMove=n;labTime=1.35+t
 const tip=n===8
 const dt=window.prevLab!=null&&window.prevLab<labTime?Math.min(.04,labTime-window.prevLab):0
 window.prevLab=labTime
 labTime-=dt
 const center=tip?-1.3-impact[8].z:4
 showMove(dt,center,cam=>{
 const target=tip?1.36:n===4?.86:1.08
 const dist=tip?4.65:n===1?3.34:3.26
 cam.position.set(dist*Math.sin(az),tip?1.54:1.08,center+dist*Math.cos(az))
 cam.lookAt(0,target,center+.13)
 cam.fov=39;cam.updateProjectionMatrix()
 })
 const c=movie.getContext('2d')
 c.drawImage(document.getElementById('game'),0,0,1280,720)
 c.fillStyle='#092230ea';c.fillRect(46,42,295,86)
 c.fillStyle='#d6ff37';c.fillRect(46,42,5,86)
 c.font='18px t, sans-serif';c.fillText('MARÉ ALTA   /   '+kind+'   DE   03',70,71)
 c.fillStyle='#fff';c.font='34px t,sans-serif';c.fillText(title,69,110)
 return movie.toDataURL('image/jpeg',.94)
}
async function generate(){
 await ev("options.quality=4;lab();view.gfx.tick(0);window.movie=document.createElement('canvas');movie.width=1280;movie.height=720;slow=false")
 console.log('impact',await ev('[1,4,6,8,12].map(n=>[n,...impact[n].toArray().map(v=>v.toFixed(3))])'))
 let frame=0
 for(const [n,kind,title,az] of [[1,'01','PEITADA',.53],[8,'02','PINGO',2.56],[4,'03','CHAPA',.87]]){
 await ev("view.people[0].reset();window.prevLab=null;view.clearDust()")
 const tests=n===8?[[-.18,az],[0,az],[.085,az],[0,.7]]:[[-.12,az],[0,az],[.105,az],[0,-.75]]
 const total=review?tests.length:210
 for(let j=0;j<total;j++){
 const u=(j-total/2)/(total/2)
 const [t,angle]=review?tests[j]:[.202*u+.61*u**3,az+.30*u]
 const s=await ev('('+capture.toString()+')('+[n,t,angle,JSON.stringify(kind),JSON.stringify(title)].join(',')+')')
 fs.writeFileSync(dir+'/'+(review?'panel':'clip')+String(frame++).padStart(4,'0')+'.jpg',Buffer.from(s.split(',')[1],'base64'))
 }
 console.log(title,frame)
 }
 const args=['-loglevel','error','-y','-framerate','60','-i',dir+'/'+(review?'panel':'clip')+'%04d.jpg']
 execFileSync('ffmpeg',args.concat(review?['-vf','scale=360:-2,tile=4x3','-frames:v','1','work/review-gestures.jpg']:['-frames:v',String(frame),'-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','outputs/Gestos.mp4']))
}
eval(setup+';await ('+generate.toString()+')()}finally{await b.close()} })()')
