import * as T from 'three'
import {promenade} from './promenade.js'
const {PI,sin,cos}=Math
const white=0xfff5dd,wood=0xa97447,steel=0x1d3343,coral=0xeb5e42,blue=0x118999
import {batch,flat,sky} from './scenic.js'
import {barra,club} from './tropics.js'
import {dubai} from './arenas.js'
const orb=new T.SphereGeometry(1,10,6)
const diffuse=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function sail(parent,tone,motor){
 const {box,tri,finish}=batch()
 box(steel,0,.22,0,4.3,.44,1.3)
 box(white,.05,.39,0,4.57,.22,1.36)
 box(white,2.24,.31,0,.62,.32,1.31,.39)
 if(motor){
  box(steel,-.14,.77,0,2.42,.64,1.1)
  box(0xffd592,-.14,.91,0,2.5,.16,1.14)
  box(white,-.19,1.15,0,2.73,.15,1.29)
  box(white,-.37,1.43,0,.07,.65,.07)
 }else{
  box(steel,.34,3.3,0,.055,5.86,.055)
  tri(white,[.25,6.2,0],[-1.47,2.07,.21],[.25,2.07,0])
  tri(tone,[-1.47,2.07,.21],[-1.71,1.5,.15],[.25,1.5,0])
  tri(tone,[.25,1.5,0],[.25,2.07,0],[-1.47,2.07,.21])
  tri(white,[.25,1.5,0],[-1.71,1.5,.15],[-1.92,.93,0])
  tri(white,[-1.92,.93,0],[.25,.93,0],[.25,1.5,0])
  tri(white,[.52,5.65,0],[.52,1,0],[2.28,.75,0])
 }
 tri(motor?0x8685a3:0xc5e4e0,[-1.7,.105,1],[-1.7,.105,-1],[-6,.105,1.3])
 return finish(parent,flat)
}
function flock(parent){
 const g=new T.BufferGeometry(),count=7
 const points=new T.BufferAttribute(new Float32Array(count*2*3*2*3),3)
 g.setAttribute('position',points)
 const indices=[]
 for(let i=0;i<points.count;i+=6)indices.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4,i+3,i+5,i+4)
 g.setIndex(indices)
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x384554,side:T.DoubleSide}))
 mesh.frustumCulled=false;parent.add(mesh)
 return t=>{
  let j=0
  for(let i=0;i<count;i++){
   const x=i*2.35+sin(i*11+t*.5),y=9.7+1.4*sin(t*.66+i*.78)+i*.4,z=-49+6*cos(i*4)
   const flap=sin(t*6.6+i*10)*(.5+.5*sin(t*1.76+i*5))
   for(let s of [-1,1]){
    const tilt=s*.19*sin(i+t*.94)
    for(let k=0;k<2;k++){
     const a=k*.088
     points.setXYZ(j++,x,y+a,z+k*.24)
     points.setXYZ(j++,x+.35*s,y+.17+a+tilt+flap*.16,z+k*.21)
     points.setXYZ(j++,x+.8*s,y+.046+tilt*2+flap*.52,z+.18)
    }
   }
  }
  points.needsUpdate=true
  mesh.position.x=(t*2.24+69)%186-106
 }
}
// The cloth is fixed to its mast along one edge, responding to the same gusts as the palms.
function bunting(group,poles){
 const geo=new T.BufferGeometry(),xyz=[],colors=[],index=[],extra=[]
 for(const [x,y,z,w,h,col] of poles){
  const i=xyz.length/3
  for(let j=0;j<=10;j++){
   let u=j/10
   for(let k=0;k<2;k++){
    xyz.push(x+w*u,y-k*h,z);extra.push(u,x)
    colors.push(...new T.Color(j>6&&j<9?white:col).toArray())
   }
   let a=i+j*2
   if(j)index.push(a-2,a-1,a,a-1,a+1,a)
  }
 }
 geo.setIndex(index)
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('wind',new T.Float32BufferAttribute(extra,2))
 const clock={value:0}
 const mat=diffuse.clone()
 mat.onBeforeCompile=s=>{
  s.uniforms.clock=clock
  s.vertexShader='uniform float clock;attribute vec2 wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  vec3 transformed=position;
  float a=clock*4.8-wind.x*7.+wind.y;
  transformed.z+=wind.x*(.36*sin(a)+.09*sin(a*1.67));
  transformed.y+=wind.x*(.125*sin(a-.6)-.12);
  transformed.x-=wind.x*.09*cos(a);`)
 }
 geo.computeVertexNormals();group.add(new T.Mesh(geo,mat))
 return t=>clock.value=t
}

function beachfront(b,flags,id){
 const {box,tri}=b
 const accents=[[coral,blue,0xffb138],[],[0x198fcc,0xf6bb39,0x008e83],[0xffa924,coral,0x1279ac],[],[0xfa778b,0x21c4b1,0xff9866]][id]
 for(let s of [-1,1]){
  for(let j=0;j<5;j++){
   if(id===5&&s>0&&j<3)continue
   const x=s*(9.3+j*3.59+.42*cos(j+id)),z=-13.2+1.25*sin(j*4+id),y=2.32+.17*cos(j*17+id)
   const col=accents[(j+1+s)%3]
   box(wood,x,y*.5,z,.052,y,.052)
   const rim=(i,h=0)=>[x+1.51*cos(i*PI/6),y-.54+h-.14*cos(i*PI/6),z+1.51*sin(i*PI/6)]
   for(let i=0;i<12;i++){
    const paint=i%2?col:white
    tri(paint,[x,y,z],rim(i+1),rim(i))
    tri(paint,rim(i),rim(i+1),rim(i+.5,-.17))
   }
   for(let u of [-1,1]){
    const xx=x+u*.54
    box(col,xx,.32,z+.51,.63,.065,1.22)
    box(col,xx,.63,z-.31,.63,.8,.07,0,0,-.62)
    for(let k of [-1,1]){
     box(white,xx+k*.31,.63,z-.31,.04,.9,.08,0,0,-.62)
     for(let v of [-1,1])box(steel,xx+k*.29,.17,z+.47,.038,.62,.04,0,0,v*.98)
    }
   }
   box(0xc54635,x+1.24,.19,z+.6,.59,.38,.39)
   box(white,x+1.24,.39,z+.6,.62,.086,.41)
  }
  const x=7.26*s
  box(wood,x,1.81,-14.67,.046,3.62,.046)
  flags.push([x,3.6,-14.67,1.12,.58,accents[s+1]])
  for(let j=0;j<2;j++){
   const a=-s*(.31-j*.17)
   box(j?white:accents[1],s*(8.13+.52*j),.97,-12.1,.28,1.28,.067,a,0,0,orb)
   box(j?accents[0]:white,s*(8.13+.52*j),.97,-12.03,.028,1.21,.012,a,0,0,orb)
  }
 }
 if(id===5){
  const mint=0x5adac6,pink=0xef6c7e
  for(let s of [-1,1])for(let f of [-1,1]){
   box(white,11+s*1.28,.82,-13+f,.14,1.75,.15,s*.13)
   box(white,11+s*1.28,.82,-13+f,.08,2.86,.11,s*1.07)
  }
  box(pink,11,1.67,-13,4.2,.21,3.46)
  box(mint,11,2.75,-13,2.78,2.08,2.14)
  box(steel,11,3.1,-13,2.84,.69,2.18)
  for(let j=-1;j<=1;j++)box(white,11+1.36*j,3.11,-11.9,.082,.78,.092)
  box(pink,11,3.9,-13,3.69,.21,3.16,.11)
  box(white,11,2.26,-11.34,4.15,.06,.06)
  for(let i=-3;i<4;i++)box(white,11+i*.67,1.99,-11.34,.05,.59,.06)
  for(let j=0;j<9;j++)box(mint,13+j*.24,1.61-j*.19,-12.47,.27,.11,.98)
  box(white,14,1.49,-11.95,2.87,.07,.07,-.67)
  box(steel,12,4.32,-13,.06,2.21,.06)
  flags.push([12,5.42,-13,1.24,.66,pink])
 }
}

function lights(parent,entries,club,dubai){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(entries.flat(),3))
 const clock={value:0}
 const mat=new T.ShaderMaterial({
  uniforms:{clock,tint:{value:new T.Color(club?0xffcc80:dubai?0xffd6ae:0xb0dcff)},size:{value:club?476:dubai?392:1050}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float clock,size;varying float brightness;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   brightness=.88+.12*sin(clock*2.+position.x*3.);
   gl_Position=projectionMatrix*p;
   gl_PointSize=size*projectionMatrix[1][1]/(-p.z);
  }`,
  fragmentShader:`uniform vec3 tint; varying float brightness;
  void main(){
   float d=length(gl_PointCoord-.5)*2.;
   gl_FragColor=vec4(tint,brightness*(.64*pow(max(0.,1.-d),3.)+.9*(1.-smoothstep(.04,.15,d))));
  }`
 })
 parent.add(new T.Points(g,mat))
 const update=t=>clock.value=t
 update.size=mat.uniforms.size
 return update
}
export function surroundings(scene){
 const cache=[],walk=promenade(scene)
 let active
 function create(id){
  const group=new T.Group(),b=batch(),flags=[],boats=[]
  const night=id===4
  scene.add(group)
  let glow
  const clouds=[3,4,6].includes(id)?sky(group,id):null
  if(id===4)glow=dubai(group,b,lights)
  else if(id===3)glow=barra(group,b,flags,lights)
  else if(id===6)glow=club(group,b,flags,lights)
  else beachfront(b,flags,id)
  const props=b.finish(group)
  // Project a single silhouette onto the sand outside the near shadow camera.
  const shade=new T.Mesh(props.geometry,new T.MeshBasicMaterial({
   color:0x332c35,transparent:true,opacity:night?.22:.31,
   side:T.DoubleSide,depthFunc:T.LessDepth
  }))
  shade.material.forceSinglePass=true
  shade.matrixAutoUpdate=false;shade.frustumCulled=false
  group.add(shade)
  const breeze=flags.length?bunting(group,flags):null
  const glide=night||id===6?null:flock(group)
  if(id!==6){
   for(let i=0;i<(night||id===3?2:3);i++){
    const boat=sail(group,[coral,blue,0xffbd51][i],night)
    boat.scale.setScalar((night?1.21:id===3?.54:.78)+.12*sin(id+i))
    boats.push(boat)
   }
  }
  return {group,orient(flip){
   const h=night?16:id===0||id===6?6.3:13
   shade.matrix.set(1,(flip?-10:10)/h,0,0, 0,0,0,.004, 0,7/h,1,0, 0,0,0,1)
   shade.matrixWorldNeedsUpdate=true
  },step(t,level,portrait){
   glow?.(t,level,portrait);clouds?.(t);breeze?.(t);glide?.(t+id*3)
   for(let i=0;i<boats.length;i++){
    const boat=boats[i],dir=i===1?-1:1
    boat.visible=i<2||level>1
    const x=((t*(.93+i*.26)+(id===3?[89,49]:[66,48,30])[i]+sin(id*8)*4)%154-77)*dir
    boat.position.set(x,.028+.072*sin(t*1.54+i),id===3?-35-i*9:[-51,-66,-43][i])
    boat.rotation.set(.051*sin(t+i),i===1?PI-.23:.22,.044*cos(t*1.35+i),'YXZ')
   }
  }}
 }
 return {use(id,flip){
  if(active)active.group.visible=false
  active=cache[id]??=create(id)
  active.group.visible=true;active.orient(flip)
  walk.visible=id!==4
 },step(t,level){
  active?.step(t,level,innerWidth/innerHeight<.85)
  if(walk.visible)walk.update(t,level)
 }}
}
