const fs=require('fs'),{execFileSync}=require('node:child_process')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','960,height:540')
const dir='work/fluid-film'
fs.mkdirSync(dir,{recursive:true})
function scene(n){
 keys={};conf.mode=0;conf.assist=0;conf.replays=1
 start();present=0;turn=n===7?1:0
 view.aim.visible=view.marker.visible=view.target.visible=view.mound.visible=false
 const p=players[0]
 if(n===7){
 p.pos.set(-1.62,0,3.6)
 const a=V(-1.45,2.46,-1.22),b=V(-.58,.112,1.65),tip=specialFlight(0,a,b)
 launch(a,b,tip.duration,0,0,0,8,1,.4,false,0,tip.g,tip.brake)
 }else{
 p.pos.set(-1.62,0,3.7)
 launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1)
 hitKey(n)
 }
 window.frameIdx=0
 window.advance=()=>{
 if(n===7&&flight.kind===8&&!queued&&flight.age>=flight.beat.at)hitKey(1)
 run(1/90)
 const u=frameIdx++/180
 const a=n===7?1.94+.24*u:1.19+.36*u,d=n===7?3.52:4.6
 const z=n===7?2.32:2.12,x=n===7?-1.18:-1.6
 view.cam.position.set(x-d*Math.sin(a),n===7?.96:1.56,z+d*Math.cos(a))
 view.cam.lookAt(x,n===7?.83:1.45,z)
 view.cam.fov=44;view.cam.updateProjectionMatrix()
 }
}
function capture(title){
 advance();view.draw(1/90)
 const c=movie.getContext("2d")
 c.drawImage(document.getElementById("game"),0,0,960,540)
 c.font="24px t, sans-serif";c.fillStyle="#062333eb";c.fillRect(28,26,c.measureText(title).width+36,46)
 c.fillStyle="#d4ff28";c.fillRect(28,26,5,46);c.fillStyle="white";c.fillText(title,46,57)
 return movie.toDataURL("image/jpeg",.94)
}
eval(setup+`
await ev("options.quality=3;start();view.gfx.tick(0);window.movie=document.createElement('canvas');movie.width=960;movie.height=540")
let frame=0
for(const [n,title,skip,frames] of [[9,'PORRADA DE MEIO',38,151],[7,'RASGADA',0,138],[5,'SHARK',40,171]]){
 await ev('('+scene.toString()+')('+n+');for(let i=0;i<'+skip+';i++)advance()')
 for(let j=0;j<frames;j++){
 const s=await ev('('+capture.toString()+')('+JSON.stringify(title)+')')
 fs.writeFileSync(dir+'/'+String(frame++).padStart(4,'0')+'.jpg',Buffer.from(s.split(',')[1],'base64'))
 }
 console.log(title,frame,await ev('players[0].act'))
}
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','60','-i',dir+'/%04d.jpg','-frames:v',String(frame),'-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','outputs/Movimentos.mp4'])
}finally{await b.close()} })()`)
