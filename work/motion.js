import * as T from 'three'
const {min,max,abs,acos,atan2,hypot,round}=Math
const clipRange=(v,a,b)=>min(b,max(a,v)),bias=(value,target,amount)=>value+clipRange(target-value,-.82,.82)*amount
const clips=new Map()
// Slot 18 keeps previous shoulder captures compatible with the compact move list.
const key=id=>'ma.motion.v1.'+(id===16?18:id)
for(let i=0;i<17;i++)try{
 const data=JSON.parse(localStorage.getItem(key(i)))
 if(data?.length===33&&data.every(f=>f.length===12&&f.every(Number.isFinite)))clips.set(i,data)
}catch{}
export const hasMotion=id=>clips.has(id)
export function forgetMotion(id){clips.delete(id);try{localStorage.removeItem(key(id))}catch{}}
// The animated endpoints remain constrained near the touch and while landing.
// World landmark axes are expressed in a basis relative to the two hips.
function joints(points){
 const pt=points.map(p=>new T.Vector3(p.x,-p.y,-p.z))
 if([11,12,23,24].some(i=>points[i].visibility<.46))return null
 const mid=(i,j)=>pt[i].clone().lerp(pt[j],.5)
 const delta=(end,start)=>pt[end].clone().sub(pt[start]).normalize()
 const up=new T.Vector3(0,1,0),side=delta(23,24);side.y=0;side.normalize()
 const front=side.clone().cross(up)
 const chest=mid(11,12).sub(mid(23,24)).normalize(),shoulder=delta(11,12)
 const angles=[atan2(chest.dot(front),chest.y),-atan2(shoulder.dot(front),shoulder.dot(side)),-Math.asin(clipRange(chest.dot(side),-1,1)),atan2(delta(0,12).dot(front),.93)]
 for(let i of [1,0]){
 const arm=delta(13+i,11+i),femur=delta(25+i,23+i)
 angles.push(-atan2(arm.dot(front),-arm.y),-acos(clipRange(arm.dot(delta(15+i,13+i)),-1,1)),
 -atan2(femur.dot(front),-femur.y),acos(clipRange(femur.dot(delta(27+i,25+i)),-1,1)))
 }
 return angles
}
export function motionOverlay(n,t,body,head,arms,legs,amount){
 const track=clips.get(n)
 if(!track||abs(t)>.79)return
 const x=16+20*t,i=Math.floor(x),f=x-i
 const read=k=>track[i][k]*(1-f)+track[i+1][k]*f
 const w=amount*min(1,max(0,(abs(t)-.075)/.16))*min(1,(.8-abs(t))*6)
 if(w<.001)return
 body.rotation.x=bias(body.rotation.x,read(0),w*.54)
 body.rotation.y=bias(body.rotation.y,read(1),w*.52)
 body.rotation.z=bias(body.rotation.z,read(2),w*.5)
 head.rotation.x=bias(head.rotation.x,read(3),w*.31)
 for(let j=0;j<2;j++){
 const k=4+j*4,a=arms[j],l=legs[j],move=w*(n>=1&&n<=4?.19:.59)
 a.upper.rotation.x=bias(a.upper.rotation.x,read(k),move)
 a.elbow.rotation.x=bias(a.elbow.rotation.x,read(k+1),move)
 if(n!==7&&(n===5||n===6||n>=8||!j&&(n===0||n===3||n===4))){
 l.thigh.rotation.x=bias(l.thigh.rotation.x,read(k+2),w*.4)
 l.knee.rotation.x=bias(l.knee.rotation.x,read(k+3),w*.41)
 }
 }
}
function once(obj,name){
 return new Promise((resolve,reject)=>{
 const done=evt=>{clearTimeout(timer);obj.removeEventListener(name,done);obj.removeEventListener('error',done);if(evt?.type===name)resolve();else reject(Error('O navegador não conseguiu ler o vídeo. Tente MP4 ou WebM.'))}
 let timer=setTimeout(done,6000);obj.addEventListener(name,done);obj.addEventListener('error',done)
 })
}
export function studio(id,name,finish){
 const modal=document.createElement('dialog')
 modal.id='studio'
 modal.innerHTML='<div class="meta">Movimento por vídeo • '+name+'</div><h2>Seu gesto na quadra</h2><p>Escolha um vídeo seu ou autorizado, com uma pessoa de corpo inteiro. Pause no toque da bola. O jogo usa 0,8 s de cada lado para ajustar o movimento.</p><input type="file" accept="video/*" id="sourceFilm"><video playsinline muted controls></video><p id="tracking">Processamento local. Só os ângulos das articulações ficam no navegador.</p><div class="row"><button id="leave">Voltar</button><button id="restore">Restaurar gesto</button><button class="primary" disabled id="analyze">Aplicar movimento</button></div>'
 document.body.appendChild(modal)
 const $=s=>modal.querySelector(s),v=$('video'),go=$('#analyze'),info=$('#tracking')
 let url='',detector,busy=false
 const supported=location.protocol.startsWith('http')
 if(!supported)info.textContent='Para analisar vídeos, abra o jogo com o servidor local em 127.0.0.1:4186.'
 v.onloadeddata=()=>{go.disabled=!supported||busy||!Number.isFinite(v.duration);v.currentTime=v.duration*.5}
 v.onerror=()=>{info.textContent='Vídeo incompatível. Use MP4 ou WebM.'}
 $('#sourceFilm').onchange=e=>{
 const file=e.target.files[0];if(!file)return
 go.disabled=true;URL.revokeObjectURL(url);url=URL.createObjectURL(file);v.src=url
 }
 $('#leave').onclick=()=>modal.close()
 $('#restore').onclick=()=>{forgetMotion(id);modal.close()}
 modal.onclose=()=>{URL.revokeObjectURL(url);v.pause();modal.remove();finish()}
 go.onclick=async()=>{
 busy=true;go.disabled=true;$('#sourceFilm').disabled=true;v.pause()
 const middle=v.currentTime
 try{
 info.textContent='Preparando a análise local…'
 const path='/motion/vision.mjs'
 const {PoseLandmarker,FilesetResolver}=await import(path)
 detector=await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('/motion'),{baseOptions:{modelAssetPath:'/motion/pose.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.38,minTrackingConfidence:.42})
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const scale=min(1,640/max(v.videoWidth,v.videoHeight))
 canvas.width=round(v.videoWidth*scale);canvas.height=round(v.videoHeight*scale)
 const samples=[]
 for(let i=0;i<33;i++){
 if(!modal.open)return
 info.textContent='Lendo postura • '+(i+1)+' de 33'
 const pos=middle+(i-16)/20
 if(pos<0||pos>v.duration-.002){samples.push(null);continue}
 if(abs(v.currentTime-pos)>.001){const wait=once(v,'seeked');v.currentTime=pos;await wait}
 ctx.drawImage(v,0,0,canvas.width,canvas.height)
 const body=detector.detectForVideo(canvas,100+i*50).worldLandmarks[0]
 samples.push(body?joints(body):null)
 }
 if(!modal.open)return
 const found=samples.filter(Boolean)
 if(found.length<13||!samples.slice(12,21).some(Boolean))throw Error('Poucos quadros legíveis. Mostre o corpo inteiro, com luz e câmera estável.')
 const smooth=samples.map((row,i)=>{
 let local=samples.slice(max(0,i-2),i+3).filter(Boolean)
 if(!local.length)local=[samples.slice(0,i).filter(Boolean).at(-1)||found[0]]
 return local[0].map((_,k)=>round(1000*local.reduce((sum,p)=>sum+p[k],0)/local.length)/1000)
 })
 clips.set(id,smooth)
 try{localStorage.setItem(key(id),JSON.stringify(smooth))}catch{}
 modal.close()
 }catch(e){console.warn(e);info.textContent=/Poucos|navegador/.test(e.message)?e.message:'Não foi possível abrir o módulo local de movimento. Confira a conexão com o servidor.'}
 finally{detector?.close();busy=false;go.disabled=false;$('#sourceFilm').disabled=false}
 }
 modal.showModal()
}
