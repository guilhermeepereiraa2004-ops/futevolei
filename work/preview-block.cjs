const fs=require('fs'),{execFileSync}=require('node:child_process')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0].replace('1152,height:648','1280,height:720')
const dir='work/bloqueio-film'
fs.mkdirSync(dir,{recursive:true})
function demo(){
 options.quality=4;conf.cup=0;conf.mode=0;conf.level=2;conf.assist=0;start()
 window.movie=document.createElement('canvas');movie.width=1280;movie.height=720
 for(let i=0;i<16;i++){
 ready();kick()
 let cue,go,at,prepared
 for(let j=0;j<780;j++){
 run(1/90)
 if(phase==='point')break
 const b=localBlock()
 if(b?.[4]==='prepare'&&hits===1&&flight.age>=.89){prepared=now;input(0,'SharkBlock',true)}
 if(b?.[4]==='jump'&&!b[3]){
 if(cue==null)cue=now
 if(b[1]<=4){go=now;input(0,'SharkBlock',true)}
 }
 if(flight?.sharkReturn){
 at=now
 const x=view.ball.position.x
 for(let k=0;k<72;k++)run(1/90)
 window.clip={at,x,cue,go,prepared,frames:director.frames.slice()}
 view.aim.visible=view.marker.visible=view.target.visible=view.mound.visible=false
 view.clearDust()
 return [i,x,go-at,cue-at,clip.frames.length]
 }
 }
 }
 throw Error('No first-attack block')
}
function capture(t,close){
 const {at,cue,go,prepared,frames,x}=clip,stamp=at+t
 let k=0
 while(k<frames.length-2&&frames[k+1].t<stamp)k++
 const a=frames[k],b=frames[k+1]
 director.apply(view,players,a,b,bound((stamp-a.t)/(b.t-a.t),0,1))
 const cam=view.cam,ball=view.ball.position
 if(close){
 cam.position.set(x+4.65,1.66,2.58)
 cam.lookAt(x,1.72,.13)
 cam.fov=43
 }else{
 cam.position.set(x-3.8,3.05,9.1)
 cam.lookAt(x*.4,1.74,.8)
 cam.fov=38
 }
 cam.updateProjectionMatrix();view.draw(1/30)
 const c=movie.getContext('2d')
 c.drawImage(document.getElementById('game'),0,0,1280,720)
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,10);c.fill()}
 const label=(s,x,y,size,color,align='left')=>{c.font=size+'px t,sans-serif';c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y)}
 const lime='#d7ff38',ink='#092632ee'
 box(32,26,296,81,ink)
 label('MARÉ ALTA    /    '+(close?'CÂMERA LENTA':'TEMPO REAL'),50,54,18,lime)
 label('BLOQUEIO DE SHARK',50,89,31,'#fff')
 if(!close&&stamp<cue){
 box(432,594,416,75,ink)
 label(stamp<prepared?'E   ·   PREPARAR BLOQUEIO':'PREPARANDO   /   Z CANCELA',640,640,25,lime,'center')
 }
 if(!close&&stamp>=cue&&t<.49){
 box(432,594,416,89,ink)
 const left=max(0,go-stamp)
 label(t>=0?'BLOQUEIO SHARK!':(stamp>=go?'E   ·   NO TEMPO':left<=.12?'E   ·   AGORA':'E DE NOVO   ·   NO VERDE'),640,633,25,left<=.12?lime:'#fff','center')
 box(464,650,352,10,'#d58658')
 box(464+352*.58,650,352*.24,10,lime)
 box(460+352*bound(.70-left,0,1),642,8,26,'white')
 }
 return movie.toDataURL('image/jpeg',.94)
}
async function generate(){
 console.log(await ev('('+demo.toString()+')()'))
 let frame=0
 const save=async(t,close,file)=>{
 const s=await ev('('+capture.toString()+')('+t+','+close+')')
 fs.writeFileSync(dir+'/'+file+'.jpg',Buffer.from(s.split(',')[1],'base64'))
 }
 for(const [t,close] of [[-.96,false],[-.32,true],[0,true],[.4,true]])await save(t,close,'probe'+String(t))
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',dir+'/probe-0.96.jpg','-i',dir+'/probe-0.32.jpg','-i',dir+'/probe0.jpg','-i',dir+'/probe0.4.jpg','-filter_complex','[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack,scale=960:-2','-frames:v','1','work/review-block.jpg'])
 console.log('review')
 if(process.argv.includes('--review'))return
 for(const [start,rate,count,close] of [[-2.34,1,91,false],[-.87,.32,147,true]]){
 for(let i=0;i<count;i++)await save(start+rate*i/30,close,'clip'+String(frame++).padStart(4,'0'))
 console.log(frame)
 }
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',dir+'/clip%04d.jpg','-frames:v',String(frame),'-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','outputs/Bloqueio-Shark.mp4'])
}
eval(setup+';await ('+generate.toString()+')()}finally{await b.close()} })()')
