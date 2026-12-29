// Run node work/build.cjs first, then node work/quadras.cjs.
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0]
 .replace('1152,height:648','800,height:450')
 .replace("src='let checks=[];'+src",`src='let checks=[];'+src.replace("view.draw(dt,phase===","window.frameCamera?.(view.cam);view.draw(dt,phase===")`)
const focused=process.argv.includes('--arenas')
const dir='work/quadra-frames'
fs.mkdirSync(dir,{recursive:true})
function capture(id,j,frames){
 const u=j/frames,s=id%2?1:-1
 window.frameCamera=cam=>{
  const close=id===2||id===5
  const x=close?(id===5?4.5:-4.5)+3.1*(u-.5):s*6*(u-.5)
  cam.position.set(x,close?2.52+u*.76:4.4-1.15*u,close?12.85+u*1.8:17.6-u*1.56)
  cam.lookAt(x*.49,close?2.1:2.23,close?1.5:-.65)
  cam.fov=close?43:46;cam.updateProjectionMatrix()
  view.marker.visible=view.aim.visible=view.target.visible=false
 }
 if(j===15&&id===4)view.cheer()
 if(j===13&&id!==5)kick()
 for(let i=0;i<4;i++)run(1/96)
 render(1/24)
 const c=movie.getContext('2d')
 c.drawImage(document.getElementById('game'),0,0,800,450)
 const label=places[id].toLocaleUpperCase('pt-BR')
 c.font='bold 20px Arial'
 c.fillStyle='rgba(5,22,31,.86)'
 c.fillRect(24,382,Math.ceil(c.measureText(label).width)+32,43)
 c.fillStyle='#d7ff41';c.fillRect(24,382,4,43)
 c.fillStyle='white';c.fillText(label,40,411)
 return movie.toDataURL('image/jpeg',.94)
}
async function generate(){
 const frames=focused?96:72
 await ev("options.quality=3;start();view.gfx.tick(0);window.movie=document.createElement('canvas');movie.width=800;movie.height=450")
 let frame=0
 for(const site of (focused?[3,4,6]:[0,2,3,5,6,4])){
  await ev('window.frameCamera=null;setPlace('+site+');start();run(.01);render(.016)')
  await p.waitForTimeout(260)
  for(let j=0;j<frames;j++){
   const img=await ev('('+capture.toString()+')('+[site,j,frames].join(',')+')')
   fs.writeFileSync(dir+'/f'+String(frame++).padStart(4,'0')+'.jpg',Buffer.from(img.split(',')[1],'base64'))
  }
  console.log(site,frame)
 }
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i',dir+'/f%04d.jpg','-frames:v',String(frame),'-vf','fade=out:st='+(frame/24-.35)+':d=0.35','-c:v','libx264','-threads','4','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',focused?'outputs/Cenarios.mp4':'outputs/Quadras.mp4'])
}
eval(setup+';await ('+generate.toString()+')()}finally{await b.close()} })()')
