import * as T from 'three'
import {ballEffects} from './ballfx.js'
import {graphics,phoneView} from './performance.js'
import {outdoors} from './places.js'
import {broadcast,ballSurface} from './stadium.js'
import {athlete} from './athlete.js'
const {sin,cos,PI,random}=Math
export function court(canvas){
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.06,100),r=new T.WebGLRenderer({canvas,antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'default'})
// The audience, signs and scenery face the local camera. Gameplay meshes
// stay in the shared world so contacts and snapshots use the same coordinates.
const scenery=new T.Group()
scene.add(scenery)
let stands=broadcast(scenery),tapeTime=0
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap

const sky=new T.HemisphereLight(0xfff7ec,0xfccfac,1.46),sun=new T.DirectionalLight(0xffe4bc,2.55),fill=new T.DirectionalLight(0xabcfff,.65)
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
let panorama=new T.CylinderGeometry(21,21,22,128,1,true,PI/2)
panorama.scale(-1,1,1)

let bg=mesh(panorama,basic(0xffffff,{map:null,side:T.DoubleSide}),0,7.05,0)
scene.background=new T.Color(0x5387bd)
scenery.add(bg)
const world=outdoors(scenery,bg,sun,pictures)
let sand=paint(1024,1024,(c,w,h)=>{
 let d=c.createImageData(w,h),field=Array.from({length:256*256},()=>random()-.5)
 function noise(x,y,n){let i=Math.floor(x/n),j=Math.floor(y/n),u=x/n-i,v=y/n-j,a=(p,q)=>field[(p%(w/n))+256*(q%(h/n))];return (1-v)*(a(i,j)*(1-u)+a(i+1,j)*u)+v*(a(i,j+1)*(1-u)+a(i+1,j+1)*u)}
 for(let i=0;i<w*h;i++){let x=i%w,y=i>>10,p=4*i,a=211+34*(random()-.5)+23*noise(x,y,4)+22*noise(x,y,16)+18*noise(x,y,64)+11*noise(x,y,128)
 d.data.set([a,a*.875,a*.696,255],p)}
 c.putImageData(d,0,0)
 for(let i=0;i<1350;i++){
 c.save();c.translate(random()*w,random()*h);c.rotate(random()*6.28);c.scale(1,.2+random()*.32)
 let g=c.createRadialGradient(0,0,0,0,0,17);g.addColorStop(0,'#60360e38');g.addColorStop(.68,'#73422018');g.addColorStop(.82,'#fffade27');g.addColorStop(1,'#fff0')
 c.fillStyle=g;c.fillRect(-18,-18,36,36);c.restore()
 }
})
sand.wrapS=sand.wrapT=T.RepeatWrapping;sand.repeat.set(10,7)
let ground=plane(0,-.008,-1,60,42,standard(0xffffff,{map:sand,bumpMap:sand,bumpScale:.024,roughness:1}))
const gfx=graphics(r,cam,{sun,fill},stands,ground)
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
for(let i=-2;i<=2;i++){
 let ad=plane(i*5.48,.33,-13.8,5.43,.66,basic(0xffffff));ads.push(ad)
}
let tape=sign('MARÉ ALTA     /     FUTEVÔLEI','#092531','#dcff4a')
for(let s of [-1,1]){
 for(let o of [box(4*s,.003,0,.061,.012,16,strip),box(0,.003,s*8,8,.012,.061,strip)])o.receiveShadow=true
 let post=mesh(new T.CylinderGeometry(.104,.12,2.55,20),dark,4.5*s,1.265,0);post.castShadow=true
 for(let y of [.14,2.28])mesh(new T.CylinderGeometry(.123,.123,.09),lime,4.5*s,y,0)
 let banner=plane(4.5*s,1.23,.117,1.7,.19,basic(0xffffff,{map:tape}));banner.rotation.z=PI/2;scenery.add(banner)
 for(let i=0;i<18;i++)box(4*s,1.25+i*.1,0,.024,.1,.025,i%2?white:standard(0xff3825))
 box(4*s,1.7,0,.053,1,.022,white)
 for(let i=0;i<9;i++){
 let b=plane(7.9*s,.35,2.8*i-12.4,2.76,.72,basic(0xffffff));b.rotation.y=-PI/2*s;ads.push(b)
 }
}
for(let y of [1.23,2.17]){let b=box(0,y,0,9,.066,.03,white);b.castShadow=true}
scenery.add(...ads)
let art=paint(512,256,ballSurface)
let mound=mesh(new T.SphereGeometry(1,20,10),standard(0xdcb581),0,0,0);mound.scale.set(.224,.1,.224);mound.receiveShadow=true
let ball=mesh(new T.SphereGeometry(.112,32, 20),standard(0xffffff,{map:art}),0,0,0);ball.castShadow=true
let shade=paint(128,128,(c)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#371e0bd9');g.addColorStop(1,'#371e0b00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function shadow(){let a=plane(0,.011,0,1,1,basic(0xffffff,{map:shade,transparent:true,depthWrite:false}));a.rotation.x=-PI/2;return a}
let shadows=Array.from({length:5},shadow)
function ring(rad,color,thickness){let a=mesh(new T.RingGeometry(rad-thickness,rad,64),basic(color,{side:T.DoubleSide}),0,.023,0);a.rotation.x=-PI/2;return a}
let marker=ring(.54,0xd4ff28,.048),target=ring(.4,0xffffff,.047),aim=ring(.58,0xd3ff19,.084)
let arrow=mesh(new T.ConeGeometry(.095,.16,4),basic(0xd3ff19),0,0,0);arrow.rotation.x=PI
let people=['Caio','Davi','Rui','Léo'].map((n,i)=>athlete(scene,i,n))
const grains=new T.BufferGeometry(),xyz=new Float32Array(240*3).fill(-20),vel=new Float32Array(xyz.length)
grains.setAttribute('position',new T.BufferAttribute(xyz,3))
let dust=new T.Points(grains,new T.PointsMaterial({color:0xffe5ad,size:.025,transparent:true,opacity:.67}));dust.frustumCulled=false;scene.add(dust);let ptr=0
const footprint=paint(96,192,c=>{
 function dip(x,y,w,h){
 c.save();c.translate(x,y);c.scale(w,h)
 const grad=c.createRadialGradient(0,0,0,0,0,1)
 grad.addColorStop(0,'#754426d4');grad.addColorStop(.68,'#784f32ae');grad.addColorStop(.81,'#ffedbe88');grad.addColorStop(1,'#ffefca00')
 c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
 }
 dip(41,127,28,50);dip(51,76,37,41)
 for(let j=0;j<5;j++)dip(20+j*14,33+j*j*.98,11-.62*j,14-.86*j)
})
const prints=Array.from({length:40},()=>{let a=shadow();a.visible=false;a.material.map=footprint;a.position.y=.008;return a});let cursor=0
function mark(x,z,dir,length){
 let a=prints[cursor++%prints.length];a.visible=true;a.position.set(x,.009,z)
 a.rotation.set(-PI/2,dir,0,'YXZ');a.scale.set(length*.52,length,1);a.material.map=length>.6?shade:footprint;a.material.opacity=.68
}
function puff(x,z,N=16,dx=0,dz=0){N=Math.round(N*[0,.29,.58,.91,1.44][gfx.level]);for(let j=0;j<N;j++){let i=ptr;xyz.set([x,.03,z],i);vel.set([dx+random()*2-1,random()*(N>20?2.27:1.34),dz+random()*2-1],i);ptr=(ptr+3)%xyz.length}}
function venue(night,title,flip,id=+night,side=1){
 scenery.rotation.y=side<0?PI:0
 stands.venue(night,title!=='Partida rápida'&&title!=='Maré Alta')
 prints.forEach(a=>a.visible=false)
 if(id<2)pano(id);bg.scale.x=flip?-1:1;bg.position.y=night?7.1:7.05;bg.material.side=T.DoubleSide
 sun.position.set(flip?10:-10,night?18:10,-7);sun.intensity=night?2.05:2.45;sun.color.set(night?0xf0f6ff:0xffdfb6)
 sky.color.set(night?0xbcd8ff:0xfff6e9);ground.material.color.set(night?0xe5d7d2:0xfffaf4)
 world.use(id)
 let labels=[sign(title.toUpperCase(),'#061f2c','#e6ffff'),sign('MARÉ ALTA','#d0fa36','#071d26'),tape]
 ads.forEach((a,i)=>{if(a.material.map&&a.material.map!==tape)a.material.map.dispose();a.material.map=labels[i%3];a.material.needsUpdate=true})
}
let squeeze=0
const contacts=Array.from({length:8},()=>shadow())
const footPos=new T.Vector3()
const drawEffect=ballEffects(scene,cam,ball)
function draw(dt,special=0){
 for(let i=0;i<4;i++){
 const p=people[i]
 if(!p.root.visible){contacts[2*i].visible=contacts[2*i+1].visible=false;continue}
 const dist=cam.position.distanceTo(p.root.position)
 // Preserve full geometry for athletes large enough to see, regardless of profile.
 const heightPx=1.8*r.domElement.height/(2*Math.tan(cam.fov*PI/360)*Math.max(dist,.1))
 p.detail(people[2].root.visible&&heightPx<[0,74,60,44,22][gfx.level])
 for(let j=0;j<2;j++){
 let contact=contacts[i*2+j]
 if(gfx.level===1&&heightPx<36){contact.visible=false;continue}
 let pos=p.footAt(j)
 contact.visible=pos.y<.39
 if(contact.visible){contact.position.set(pos.x,.014,pos.z);contact.scale.set(.29,.48,1);contact.rotation.set(-PI/2,p.root.rotation.y,0,'YXZ');contact.material.opacity=.62*Math.max(0,1-Math.max(0,pos.y)*2.6)}
 }
 }
 ball.scale.set(1+.56*squeeze,1-squeeze,1+.56*squeeze)
 if(phoneView()&&people[2].root.visible){
 const diameter=.112*innerHeight/(Math.tan(cam.fov*PI/360)*Math.max(.1,cam.position.distanceTo(ball.position)))
 ball.scale.multiplyScalar(Math.min(1.38,Math.max(1,12/diameter)))
 }
 squeeze*=Math.exp(-dt*29)
 for(let a of prints)if(a.visible){a.material.opacity*=Math.exp(-dt*.32);if(a.material.opacity<.01)a.visible=false}
 for(let i=0;i<xyz.length;i+=3)if(xyz[i+1]>0){vel[i+1]-=dt*7;for(let j=0;j<3;j++)xyz[i+j]+=vel[i+j]*dt}
 grains.attributes.position.needsUpdate=true
 shadows.forEach((s,i)=>{let o=i<4?people[i].root:ball;s.visible=o.visible;s.position.x=o.position.x;s.position.z=o.position.z;s.scale.setScalar(i<4?1.03:.4+.13*o.position.y);s.material.opacity=i<4?.57:.96/(1+.2*o.position.y)})
 arrow.visible=marker.visible&&Math.hypot(ball.position.x-marker.position.x,ball.position.z-marker.position.z)>1.65;arrow.position.copy(marker.position);arrow.position.y=2.13
 world.step(dt);stands.step(dt)
 tapeTime=Math.max(0,tapeTime-dt);if(netZ||tapeTime){
 const pts=screen.geometry.attributes.position
 for(let j=0;j<pts.count;j++){
 let d=Math.hypot(pts.getX(j)-netX,pts.getY(j)-.1)
 pts.setZ(j,netZ*.58*tapeTime*Math.exp(-d*1.4)*sin(39*tapeTime-d*3.1))
 }
 pts.needsUpdate=true;if(!tapeTime)netZ=0
 }
 drawEffect(dt,special)
 r.render(scene,cam)
}
return {gfx,compress(x){squeeze=x},cam,mound,people,ball,marker,target,aim,puff,mark,venue,draw,screen,score:stands.score,cheer:stands.cheer,tapeHit(x=0,z=1){netX=x;netZ=z;tapeTime=.52},clearDust(){xyz.fill(-20)}}
}
