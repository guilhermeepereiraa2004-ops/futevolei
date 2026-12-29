// Render the optional practice reels from the game rig, without game HUD.
const fs=require('fs'),{execFileSync}=require('node:child_process')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','640,height:360')
const dir='work/bia-frames'
fs.mkdirSync(dir,{recursive:true})
function capture(n,j,az,d,y){
 const clock=k=>{const u=k/28-1;return .29*u+.66*u*u*u}
 const t=clock(j),dt=j?t-clock(j-1):0
 labMove=n;labTime=1.35+t-dt
 const center=n===0?-8.45:n>=5&&n!==7?-1.3-impact[n].z:-4
 showMove(dt,center,cam=>{
  const a=az+.32*(j/56-.5)
  cam.position.set(d*Math.sin(a),1.06+j/116,center+d*Math.cos(a))
  cam.lookAt(0,y,center+.22)
  cam.fov=40;cam.updateProjectionMatrix()
 })
 const c=movie.getContext('2d')
 c.drawImage(document.getElementById('game'),0,0,640,360)
 return movie.toDataURL('image/jpeg',.93)
}
async function generate(){
 await ev("options.quality=3;lab();view.gfx.tick(0);window.movie=document.createElement('canvas');movie.width=640;movie.height=360;slow=false")
 for(const [name,site,shots] of [
  ['inicio',6,[[4,.89,3.45,.94],[1,-.57,3.32,1.1]]],
  ['treino',2,[[0,1.27,4.5,1],[7,-1.9,3.1,.82]]],
  ['curta',0,[[8,2.56,5,1.49],[10,-2.25,5.1,1.52]]],
  ['arena',4,[[9,1.89,5.3,1.46],[5,2.32,5.33,1.56]]]
 ]){
  let frame=0
  await ev('view.venue('+[site===4,JSON.stringify('Maré Alta'),false,site].join(',')+')')
  for(const [n,a,d,y] of shots){
   await ev('view.people[0].reset();view.clearDust()')
   for(let j=0;j<56;j++){
    const img=await ev('('+capture.toString()+')('+[n,j,a,d,y].join(',')+')')
    fs.writeFileSync(dir+'/'+name+String(frame++).padStart(3,'0')+'.jpg',Buffer.from(img.split(',')[1],'base64'))
   }
  }
  execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i',dir+'/'+name+'%03d.jpg','-vf','scale=544:306,fade=in:d=0.14,fade=out:st=4.47:d=0.19','-c:v','libx264','-threads','3','-crf','26','-pix_fmt','yuv420p','-movflags','+faststart','work/bia-'+name+'.mp4'])
  console.log(name,frame)
 }
}
eval(setup+';await ('+generate.toString()+')()}finally{await b.close()} })()')
