import * as T from 'three'
import {ballEffects} from './ballfx.js'
import {graphics} from './performance.js'
import {outdoors} from './places.js'
import {siteId} from './sites.js'
import {broadcast,ballSurface} from './stadium.js'
import {athlete} from './athlete.js'
import {sandSurface} from './surface.js'
import {daylight} from './lighting.js'
import {joinFixed} from './fixed.js'
const {sin,cos,PI,random}=Math
let worker,prepared
export function prepareMaps(){
 if(typeof PREPARE_MAPS==='undefined'||typeof Worker==='undefined')return
 let url
 try{
  url=URL.createObjectURL(new Blob([PREPARE_MAPS],{type:'text/javascript'}))
  const job=worker=new Worker(url)
  job.onmessage=e=>{if(worker===job){prepared=e.data;worker=null}job.terminate()}
  job.onerror=()=>{if(worker===job)worker=null;job.terminate()}
 }catch{worker=null}finally{if(url)URL.revokeObjectURL(url)}
}
// Idle frames build one piece at a time. Starting a match consumes the
// remaining steps synchronously, including the no-worker fallback.
export function* court(canvas){
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.06,160),r=new T.WebGLRenderer({canvas,antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'default'})
// Keep shader diagnostics in development and visual tests. Reading GL
// logs on the first draw forces a synchronous GPU round-trip per program.
if(typeof PREPARE_MAPS!=='undefined')r.debug.checkShaderErrors=false
yield
// The audience, signs and scenery face the local camera. Gameplay meshes
// stay in the shared world so contacts and snapshots use the same coordinates.
const scenery=new T.Group()
scene.add(scenery)
let stands=broadcast(scenery),tapeTime=0
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap

const sky=new T.HemisphereLight(0xfff7ec,0xf4dbc6,1.46),sun=new T.DirectionalLight(0xffe4bc,2.55),fill=new T.DirectionalLight(0xc2d8f2,.65)
scene.add(sky,sun,fill);fill.position.set(5,6,9)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.3,far:58});sun.shadow.normalBias=.013;sun.shadow.bias=-.00015
function mesh(g,m,x,y,z){let a=new T.Mesh(g,m);a.position.set(x,y,z);scene.add(a);return a}
function paint(w,h,f){
 let c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d');f(ctx,w,h);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
}
const basic=(color,opts)=>new T.MeshBasicMaterial({color,...opts}),standard=(color,opts)=>new T.MeshStandardMaterial({color,...opts})
const box=(x,y,z,w,h,d,m)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z)
const plane=(x,y,z,w,h,m)=>mesh(new T.PlaneGeometry(w,h),m,x,y,z)
const sources=['@beach@','@arena@'],pictures=[]
function pano(i){
 if(!pictures[i]){
 const t=pictures[i]=new T.TextureLoader().load(sources[i])
 t.colorSpace=T.SRGBColorSpace;t.wrapS=T.MirroredRepeatWrapping;t.repeat.x=2
 }
 return pictures[i]
}
let panorama=new T.CylinderGeometry(21,21,22,128,5,true,PI/2)
panorama.scale(-1,1,1)
// Keep the photographic centre at the same scale. Move both mirror seams
// behind the sidelines so a replay does not split a palm down the middle.
// Low cameras and replays see above the original cylinder. Extend just
// the high sky, keeping buildings, coast and horizon at their original scale.
const panoUV=panorama.attributes.uv
const rows=[1.96,1.35,1.12,.978,.87,0],skyRows=[.998,.99,.968,.935,.87,0]
for(let i=0;i<panoUV.count;i++){
 const u=panoUV.getX(i),row=Math.round((1-panoUV.getY(i))*5)
 panorama.attributes.position.setY(i,22*(rows[row]-.5))
 panoUV.setY(i,skyRows[row])
 panoUV.setX(i,u+.068*cos(2*PI*u)**3)
}

let bg=mesh(panorama,basic(0xffffff,{map:null,side:T.DoubleSide}),0,7.05,0)
// Shade the moving sea only where it is visible behind the opaque court.
bg.renderOrder=5
scene.background=new T.Color(0x5387bd)
scenery.add(bg)
const world=outdoors(scenery,bg,pictures)
const light=daylight(r,scene,bg,sun,sky,fill)
const deadline=performance.now()+3000
while(worker&&performance.now()<deadline){if(!(yield true))break}
worker?.terminate();worker=null
const sand=sandSurface(prepared)
prepared=null
let ground=mesh(sand.geometry,sand.material,0,-.008,-1)
const gfx=graphics(r,cam,{sun},stands,sand)
let shadowAge=1
ground.rotation.x=-PI/2;ground.receiveShadow=true
let strip=standard(0x087897),white=standard(0xfffbef),dark=standard(0x09222d),lime=standard(0xcaff29)
let net=paint(1024,128,(c,w,h)=>{c.fillStyle='#081922db';for(let i=0;i<80;i++)c.fillRect(i*12.8,0,1.45,128);for(let i=0;i<=10;i++)c.fillRect(0,i*12.8,1024,1.45)})
let screen=plane(0,1.7,0,8.5,1,basic(0xffffff,{map:net,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.74}))
screen.geometry.dispose();screen.geometry=new T.PlaneGeometry(8.5,1,48,10)
let netX=0,netZ=0
function sign(title,base,ink){
 return paint(1024,128,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle=ink;c.font='ital'+'ic 900 90px Arial';c.fillText(title,512,95,900);for(let i of [8,40,968,1000])c.fillRect(i,0,16,h)})
}
let ads=[]
const panels=[basic(0xffffff),basic(0xffffff),basic(0xffffff)]
const red=standard(0xff3825)
for(let i=-2;i<=2;i++){
 let ad=plane(i*5.48,.33,-13.8,5.43,.66,panels[ads.length%3]);ads.push(ad)
}
let tape=sign('MARÉ ALTA     /     FUTEVÔLEI','#092531','#d4e787')
for(let s of [-1,1]){
 for(let o of [box(4*s,.003,0,.061,.012,16,strip),box(0,.003,s*8,8,.012,.061,strip)])o.receiveShadow=true
 let post=mesh(new T.CylinderGeometry(.104,.12,2.55,20),dark,4.5*s,1.265,0);post.castShadow=true
 for(let y of [.14,2.28])mesh(new T.CylinderGeometry(.123,.123,.09),lime,4.5*s,y,0)
 let banner=plane(4.5*s,1.23,.117,1.7,.19,basic(0xffffff,{map:tape}));banner.rotation.z=PI/2;scenery.add(banner)
 for(let i=0;i<18;i++)box(4*s,1.25+i*.1,0,.024,.1,.025,i%2?white:red)
 box(4*s,1.7,0,.053,1,.022,white)
 for(let i=0;i<9;i++){
 let b=plane(7.9*s,.35,2.8*i-12.4,2.76,.72,panels[ads.length%3]);b.rotation.y=-PI/2*s;ads.push(b)
 }
}
for(let y of [1.23,2.17]){let b=box(0,y,0,9,.066,.03,white);b.castShadow=true}
scenery.add(...ads)
for(const ad of ads){ad.castShadow=true;ad.material.shadowSide=T.DoubleSide}
for(const material of panels)joinFixed(ads.filter(a=>a.material===material))
ads.length=0
for(const material of [strip,red,white,lime,dark]){
 for(const cast of [true,false]){
  const parts=scene.children.filter(m=>m.material===material&&m.castShadow===cast)
  if(parts.length>1)joinFixed(parts)
 }
}
screen.material.forceSinglePass=true
yield
let art=paint(512,256,ballSurface)
const mound=sand.mound
let ball=mesh(new T.SphereGeometry(.112,32, 20),standard(0xffffff,{map:art}),0,0,0);ball.castShadow=true
let shade=paint(128,128,(c)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#371e0bd9');g.addColorStop(1,'#371e0b00');c.fillStyle=g;c.fillRect(0,0,128,128)})
// The eight feet, four players and ball share a radial texture. Emit
// visible quads into one buffer, with independent size, yaw and alpha.
const contactGeometry=new T.BufferGeometry()
const corners=new T.BufferAttribute(new Float32Array(13*4*3),3).setUsage(T.DynamicDrawUsage)
const colors=new T.BufferAttribute(new Float32Array(13*4*4).fill(1),4).setUsage(T.DynamicDrawUsage)
const uv=[],indices=[]
for(let i=0;i<52;i+=4){
 uv.push(0,1,1,1,0,0,1,0)
 indices.push(i,i+2,i+1,i+2,i+3,i+1)
}
contactGeometry.setAttribute('position',corners)
contactGeometry.setAttribute('color',colors)
contactGeometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
contactGeometry.setIndex(indices)
const softShadows=mesh(contactGeometry,basic(0xffffff,{map:shade,transparent:true,depthWrite:false,vertexColors:true}),0,0,0)
softShadows.frustumCulled=false
let quad=0
function contact(x,y,z,w,h,angle,opacity){
 const c=cos(angle)*.5,s=sin(angle)*.5,i=quad*4
 corners.setXYZ(i,x-w*c-h*s,y,z+w*s-h*c)
 corners.setXYZ(i+1,x+w*c-h*s,y,z-w*s-h*c)
 corners.setXYZ(i+2,x-w*c+h*s,y,z+w*s+h*c)
 corners.setXYZ(i+3,x+w*c+h*s,y,z-w*s+h*c)
 for(let k=i;k<i+4;k++)colors.setW(k,opacity)
 quad++
}
// At the lowest quality a tiny projected silhouette replaces a second
// render of all shadow casters. Only allocate these textures when needed.
const lowShadows=[]
let silhouettes,ink
function castLow(i,pt){
 // Pack the four original 96px silhouettes into a single canvas upload.
 if(!silhouettes){
  const map=paint(192,192,c=>{ink=c})
  map.anisotropy=1
  silhouettes=basic(0x392819,{map,transparent:true,depthWrite:false,opacity:.28})
 }
 const x=(i%2)*96,y=(i>>1)*96
 let s=lowShadows[i]
 if(!s){
  s=lowShadows[i]=plane(0,.005,0,6,6,silhouettes)
  s.rotation.x=-PI/2
  const uv=s.geometry.attributes.uv
  for(let k=0;k<4;k++)uv.setXY(k,uv.getX(k)*.5+x/192,uv.getY(k)*.5+.5-y/192)
 }
 const dx=sun.position.x/sun.position.y,dz=sun.position.z/sun.position.y
 s.position.set(pt.x-pt.y*dx,.005,pt.z-pt.y*dz)
 ink.save()
 ink.setTransform(16,0,0,16,x+48,y+48)
 ink.beginPath();ink.rect(-3,-3,6,6);ink.clip()
 people[i].castOnSand(ink,dx,dz,pt)
 ink.restore()
 silhouettes.map.needsUpdate=true;s.visible=true
}
function ring(rad,color,thickness){let a=mesh(new T.RingGeometry(rad-thickness,rad,64),basic(color,{side:T.DoubleSide,toneMapped:false}),0,.023,0);a.rotation.x=-PI/2;return a}
let marker=ring(.54,0xd4ff28,.048),target=ring(.4,0xffffff,.047),aim=ring(.58,0xd3ff19,.084)
let arrow=mesh(new T.ConeGeometry(.095,.16,4),basic(0xd3ff19),0,0,0);arrow.rotation.x=PI
const people=[]
for(const name of ['Caio','Davi','Rui','Léo']){
 yield
 people.push(athlete(scene,people.length,name))
}
// Three builds the camera list first and then visits shadow casters.
// Limit the silhouette substitution strictly to that second traversal.
const shadowMap=r.shadowMap,renderShadows=shadowMap.render.bind(shadowMap)
shadowMap.render=(lights,scene,camera)=>{
 if(!shadowMap.enabled||!shadowMap.autoUpdate&&!shadowMap.needsUpdate||!lights.length)
  return renderShadows(lights,scene,camera)
 try{
  for(const p of people)p.shadowPass(gfx.level)
  return renderShadows(lights,scene,camera)
 }finally{
  for(const p of people)p.shadowPass(0)
 }
}
const grains=new T.BufferGeometry(),xyz=new Float32Array(240*3).fill(-20),vel=new Float32Array(xyz.length)
grains.setAttribute('position',new T.BufferAttribute(xyz,3))
let dust=new T.Points(grains,new T.PointsMaterial({color:0xffe5ad,size:.025,transparent:true,opacity:.67}));dust.frustumCulled=false;scene.add(dust);let ptr=0
const mark=sand.mark
// Guests already receive joint poses. Reconstruct contacts from those
// poses locally without adding terrain data to multiplayer packets.
const tracks=Array.from({length:13},()=>({ready:false,high:false,x:0,z:0}))
function track(index,pos,angle,len,foot=0){
 const last=tracks[index],ground=len>.6?.31:len<.22?.15:.065
 if(pos.y>ground+.052){last.high=true;return}
 if(pos.y>ground)return
 const moved=(pos.x-last.x)**2+(pos.z-last.z)**2
 if(!last.ready||last.high||moved>.32){
  if(last.high||last.ready&&len===.28)mark(pos.x,pos.z,angle,len,foot)
  last.x=pos.x;last.z=pos.z;last.high=false;last.ready=true
 }
}
function puff(x,z,N=16,dx=0,dz=0){N=Math.round(N*[0,.29,.58,.91,1.44][gfx.level]);for(let j=0;j<N;j++){let i=ptr;xyz.set([x,.03,z],i);vel.set([dx+random()*2-1,random()*(N>20?2.27:1.34),dz+random()*2-1],i);ptr=(ptr+3)%xyz.length}}
function venue(night,title,flip,id=night?4:0,side=1){
 id=siteId(id);night=id===4
 shadowAge=1
 for(const point of tracks)point.ready=point.high=false
 scenery.rotation.y=side<0?PI:0
 stands.venue(night,title!=='Partida rápida'&&title!=='Maré Alta')
 if(id===0)pano(0)
 ground.material.color.set(night?0xede4df:0xfffbf6)
 world.use(id,flip)
 light.venue(id,night,flip,side,gfx.level)
 sand.venue(night,side,sun)
 const label=title.toUpperCase()
 if(panels[0].name!==label||!panels[0].map){
  panels[0].map?.dispose()
  panels[0].map=sign(label,'#061f2c','#e6ffff')
  panels[0].name=label
  panels[0].needsUpdate=true
 }
 if(!panels[1].map){
  panels[1].map=sign('MARÉ ALTA','#c6df72','#071d26')
  panels[2].map=tape
  panels[1].needsUpdate=panels[2].needsUpdate=true
 }
}
let squeeze=0
const hipPos=new T.Vector3(),footPos=new T.Vector3()
const drawEffect=ballEffects(scene,cam,ball)
let previousShadow=false
function draw(dt,special=0,guest=false){
 shadowAge+=dt
 const refresh=gfx.level>=3||shadowAge>=1/30-.001||dt===0||gfx.level>1&&!sun.shadow.map
 if(ground.geometry!==sand.geometry)ground.geometry=sand.geometry
 if(guest&&!mound.visible)track(12,ball.position,0,.19)
 quad=0
 for(let i=0;i<4;i++){
 const p=people[i]
 if(!p.root.visible)continue
 const dist=cam.position.distanceTo(p.root.position)
 // Preserve full geometry for athletes large enough to see, regardless of profile.
 const heightPx=1.8*r.domElement.height/(2*Math.tan(cam.fov*PI/360)*Math.max(dist,.1))
 p.detail(people[2].root.visible&&heightPx<[0,142,108,63,27][gfx.level],heightPx<216&&gfx.level<=2)
 p.articulate(previousShadow&&(!refresh||gfx.level===1))
 for(let j=0;j<2;j++){
 const distant=gfx.level===1&&heightPx<36
 if(distant&&!guest)continue
 let pos=p.footAt(j,footPos)
 if(guest)track(i*2+j,pos,p.root.rotation.y,.28,j?1:-1)
 if(!distant&&pos.y<.39)contact(pos.x,.014,pos.z,.29,.48,p.root.rotation.y,.62*Math.max(0,1-Math.max(0,pos.y)*2.6))
 }
 }
 previousShadow=refresh&&gfx.level>1
 ball.scale.set(1+.56*squeeze,1-squeeze,1+.56*squeeze)
 if(gfx.mobile&&people[2].root.visible){
 const diameter=.112*gfx.height/(Math.tan(cam.fov*PI/360)*Math.max(.1,cam.position.distanceTo(ball.position)))
 ball.scale.multiplyScalar(Math.min(1.38,Math.max(1,12/diameter)))
 }
 squeeze*=Math.exp(-dt*29)
 let airborne=false
 for(let i=0;i<xyz.length;i+=3)if(xyz[i+1]>0){
  vel[i+1]-=dt*7
  for(let j=0;j<3;j++)xyz[i+j]+=vel[i+j]*dt
  if(xyz[i+1]>0)airborne=true
 }
 dust.visible=airborne
 if(airborne)grains.attributes.position.needsUpdate=true
 for(let i=0;i<5;i++){
  const o=i<4?people[i].root:ball
  if(lowShadows[i])lowShadows[i].visible=false
  if(!o.visible)continue
  const pt=i<4?people[i].hipAt(hipPos):o.position
  if(guest&&i<4)track(8+i,pt,o.rotation.y,.78)
  if(i<4&&gfx.level===1){
   if(!lowShadows[i]||refresh)castLow(i,pt)
   else lowShadows[i].visible=true
  }
  const height=Math.max(0,pt.y-(i<4?.72:.11))
  const size=i<4?1.07+.51*height:.38+.13*height
  contact(pt.x,.011,pt.z,size,size,0,i<4?(gfx.level===1?.48:.31)/(1+height*3.8):.92/(1+.4*height))
 }
 softShadows.visible=quad>0
 contactGeometry.setDrawRange(0,quad*6)
 corners.needsUpdate=colors.needsUpdate=true
 arrow.visible=marker.visible&&Math.hypot(ball.position.x-marker.position.x,ball.position.z-marker.position.z)>1.65;arrow.position.copy(marker.position);arrow.position.y=2.13
 world.step(dt,gfx.level);stands.step(dt);light.step(dt,gfx.level)
 tapeTime=Math.max(0,tapeTime-dt);if(netZ||tapeTime){
 const pts=screen.geometry.attributes.position
 for(let j=0;j<pts.count;j++){
 let d=Math.hypot(pts.getX(j)-netX,pts.getY(j)-.1)
 pts.setZ(j,netZ*.58*tapeTime*Math.exp(-d*1.4)*sin(39*tapeTime-d*3.1))
 }
 pts.needsUpdate=true;if(!tapeTime)netZ=0
 }
 drawEffect(dt,special)
 sand.update(ball.position.y,r)
 // Limit the second rendering pass on modest devices, not the ball,
 // player movement or input polling on the main frame.
 r.shadowMap.autoUpdate=refresh
 if(refresh)shadowAge=0
 r.render(scene,cam)
}
function warm(){
 if(!r.extensions.has('KHR_parallel_shader_compile'))return
 venue(false,'Maré Alta',false,0)
 // Queue both near and far player shaders. Otherwise the first step
 // away from the net compiles a new skinned mesh during a live rally.
 people[2].detail(true)
 people[3].detail(true)
 return r.compileAsync(scene,cam)
}
return {gfx,warm,compress(x){squeeze=x},cam,mound,people,ball,marker,target,aim,puff,mark,venue,draw,screen,score:stands.score,cheer:stands.cheer,tapeHit(x=0,z=1){netX=x;netZ=z;tapeTime=.52},clearDust(){xyz.fill(-20)}}
}
