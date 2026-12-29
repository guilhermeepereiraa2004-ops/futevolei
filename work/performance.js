export const presets=['Automático','Econômico','Médio','Alto','Ultra']
export const loadPref=(key,fallback)=>{try{return localStorage.getItem('ma5.'+key)??fallback}catch{return fallback}}
export function pref(key,v){try{localStorage.setItem('ma5.'+key,String(v))}catch{}}
const choice=(key,limit)=>{const value=Number(loadPref(key,0));return Number.isInteger(value)&&value>0&&value<=limit?value:0}
export const options={quality:choice('quality',4),mobile:choice('mobile',2),camera:choice('camera',2),attackmode:choice('attackmode',1)}
const coarseScreen=matchMedia('(pointer:coarse)')
export function phoneView(){
 return Math.min(innerWidth,innerHeight)<=550 || innerWidth<innerHeight&&innerWidth<=820 || coarseScreen.matches&&Math.min(innerWidth,innerHeight)<940
}
export function graphics(r,cam,lights,stands,sand){
 const {sun}=lights
 let current=0,selected=-1,age=0,count=0,slow=0,fast=0,fps=0,since=0,ratio=1
 const base=()=>navigator.hardwareConcurrency<=4||navigator.deviceMemory<=3?1:coarseScreen.matches?2:3
 let width=0,height=0,dpr=0,mobile=false
 function resize(){
 const w=innerWidth,h=innerHeight
 if(!w||!h)return
 mobile=phoneView()
 const maxDpr=mobile?[1,1.45,1.75,2.03,2.4]:[1,.89,1,1.27,1.75]
 const pixels=mobile?[0,810000,1160000,1660000,2650000]:[0,640000,1060000,1850000,3350000]
 let pixel=Math.min(mobile?Math.max(1.28,devicePixelRatio):devicePixelRatio,maxDpr[current],Math.sqrt(pixels[current]/(w*h)))
 pixel=Math.max(.38,pixel*ratio)
 // Assigning even the same size clears the WebGL drawing buffer.
 if(width===w&&height===h&&dpr===pixel)return
 width=w;height=h;dpr=pixel
 cam.aspect=w/h;cam.updateProjectionMatrix()
 r.setDrawingBufferSize(w,h,pixel)
 }
 function set(i){
 current=i;ratio=1;age=count=fast=slow=0
 const size=[0,512,1024,1536,2048][i]
 const shadow=sun.shadow
 if(shadow.mapSize.width!==size){
 shadow.map?.dispose();shadow.map=null;shadow.mapSize.set(size,size)
 }
 r.shadowMap.enabled=i>1
 sun.castShadow=i>1;sun.shadow.normalBias=i===2?.022:.012
 shadow.radius=[0,1,1.18,1.86,2.42][i]
 shadow.intensity=.91
 sand.quality(i)
 stands.quality(i)
 resize()
 }
 function tick(dt,online=false,betweenPoints=true){
 if(options.quality!==selected){selected=options.quality;set(selected||base())}
 if(dt<.001||dt>1||document.hidden)return
 dt=Math.min(dt,.2)
 age+=dt;count++;since+=dt
 if(age<((online||mobile)?.8:1.15))return
 fps=Math.round(count/age);count=age=0
 if(selected)return
 slow=fps<(current>2?47:(online||mobile)?37:34)?slow+1:0
 fast=fps>=57?fast+1:0
 // Prefer a cheaper drawing buffer during rallies. Switching shadow and
 // material variants can trigger a shader compile, so defer it until a break.
 const floor=mobile&&current===1?.89:.84
 if(slow>=2||fps<26){
  if(ratio>floor){
   ratio=fps<26?floor:Math.max(floor,ratio-.09)
   resize()
  }else if(current>1&&(betweenPoints||fps<19)){
   set(current-1)
  }
  slow=0;since=0
 }else if(betweenPoints&&fast>=6&&since>15){
  if(ratio<1){ratio=Math.min(1,ratio+.08);resize()}
  else if(current<base())set(current+1)
 fast=0;since=0
 }
 }
 tick(0)
 addEventListener('resize',resize)
 coarseScreen.addEventListener?.('change',resize)
 return {tick,get mobile(){return mobile},get height(){return height},get level(){return current},get fps(){return fps},get label(){return presets[current]+' · '+r.domElement.width+' × '+r.domElement.height+(fps?' · '+fps+' fps':'')}}
}
