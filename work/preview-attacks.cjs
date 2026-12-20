const fs=require('fs'),{execFileSync}=require('node:child_process')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','1280,height:720')
const dir='work/attacks-film',review=!process.argv.includes('--film')
fs.mkdirSync(dir,{recursive:true})
function capture(n,t,az,kind,title){
 labMove=n;labTime=1.35+t
 const kick=n===5
 const dt=window.prevLab!=null&&window.prevLab<labTime?Math.min(.04,labTime-window.prevLab):0
 window.prevLab=labTime
 labTime-=dt
 const center=-1.3-impact[n].z
 showMove(dt,center,cam=>{
 const target=kick?1.47:1.38
 const dist=kick?5.01:4.48
 cam.position.set(dist*Math.sin(az),kick?1.44:1.63,center+dist*Math.cos(az))
 cam.lookAt(n===10?.42:n===12?.24:0,target,center+(kick?.4:.24))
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
 const kickTimes=n=>n===5?[-.51,-.305,-.145,-.065,0,.115,.323,.475]:[-.31,-.18,-.116,-.06,0,.067,.148,.32]
 await ev("options.quality=4;lab();view.gfx.tick(0);window.movie=document.createElement('canvas');movie.width=1280;movie.height=720;slow=false")
 console.log('impact',await ev('[5,10,12].map(n=>[n,...impact[n].toArray().map(v=>v.toFixed(3))])'))
 let frame=0
 for(const [n,kind,title,az] of [[10,'01','DIAGONAL CURTA',-2.95],[12,'02','PINGO PARA TRÁS',2.69],[5,'03','SHARK',-1.465]]){
 if(!review&&n!==5&&process.argv.includes('--shark-only')){frame+=210;continue}
 await ev("view.people[0].reset();window.prevLab=null;view.clearDust()")
 const tests=(kickTimes(n)).map(t=>[t,az])
 const total=review?tests.length:n===5?282:210
 for(let j=0;j<total;j++){
 const u=(j-total/2)/(total/2)
 const [t,angle]=review?tests[j]:[n===5?.51*u+(u>0?.62:.31)*u**3:.392*u+.399*u**3,az+(n===5?-.07:.23)*u]
 const s=await ev('('+capture.toString()+')('+[n,t,angle,JSON.stringify(kind),JSON.stringify(title)].join(',')+')')
 fs.writeFileSync(dir+'/'+(review?'panel':'clip')+String(frame++).padStart(4,'0')+'.jpg',Buffer.from(s.split(',')[1],'base64'))
 }
 console.log(title,frame)
 }
 const args=['-loglevel','error','-y','-framerate','60','-i',dir+'/'+(review?'panel':'clip')+'%04d.jpg']
 execFileSync('ffmpeg',args.concat(review?['-vf','scale=316:-2,tile=4x6','-frames:v','1','work/review-attacks.jpg']:['-frames:v',String(frame),'-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','outputs/Ataques.mp4']))
}
eval(setup+';await ('+generate.toString()+')()}finally{await b.close()} })()')
