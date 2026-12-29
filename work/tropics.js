import * as T from 'three'
import {batch,flat,random,stone} from './scenic.js'
const {sin,cos,PI}=Math
const ebony=0x191d27,cream=0xffefca,wood=0xa26037
const rock=new T.DodecahedronGeometry(1)
function tileRoof(b,x,y,z,w,d,h){
 const a=[x-w,y,z+d],c=[x+w,y,z+d],e=[x+w,y,z-d],f=[x-w,y,z-d]
 const l=[x-w+d*.77,y+h,z],r=[x+w-d*.77,y+h,z]
 b.quad(0xc05937,a,c,r,l);b.quad(0xa94128,e,f,l,r)
 b.tri(0xce7243,a,l,f);b.tri(0xbf5432,c,e,r)
 b.box(0xe39059,x,y+h,z,2*(w-d*.77),.12,.16)
 b.box(wood,x,y-.09,z,w*2,.19,d*2)
 for(let i=0;i<6;i++){
  const u=i/6
  b.box(0x974325,x,y+h*u,z+d*(1-u),2*(w-u*d*.77),.038,.06)
 }
}
export function barra(parent,props,flags,lights){
 const landmark=new T.Group()
 parent.add(landmark)
 const b=batch(),rand=random(88),X=-12,Z=-78
 const {box,cylinder,quad}=b,leaves=foliage(landmark)
 // Weathered sandstone bastion and the grassy spur above the tide line.
 const point=(i,r,y)=>[X+32*r*cos(i),y,Z+16*r*sin(i)]
 for(let i=0;i<74;i++){
  const a=i*2*PI/74,k=(i+1)*2*PI/74
  const slope=0x80994a
  quad(slope,point(k,1,0),point(a,1,0),point(a,.59,4.55),point(k,.59,4.55))
  for(let j=0;j<4;j++){
   const u=a+rand()*.09,r=.87+rand()*.31
   const [x,,z]=point(u,r,0)
   box([0x6e6459,0x665446,0x463e38,0x908377][j],x,.19+(1.14-r)*3,z,1.1+rand()*2,.5+rand()*.88,1.46,rand()*.77,u,rand(),rock)
  }
  const [x,,z]=point(a,.69+rand()*.13,0)
  leaves.spray(x,2.9+sin(a*8)*.24,z,5.23,1.99,0x929e45)
  box(0x758838,x,2.35+rand()*.3,z,2.55,.72,1.69,0,-a,0,rock)
 }
 // The rocks continue into the coast instead of forming a closed island.
 for(let i=0;i<32;i++){
  const x=-37-i*2.8,z=-85+5*sin(i*.39),h=2.61+1.8*sin(i*.31)
  box(0x728049,x,h*.35,z,7.2,h,6.92,0,i*.21,0,rock)
  box(i%2?0x564844:0x77706a,x,0,z+5.49,4.41,1.31+rand(),2.61,rand()*.33,i,0,rock)
  leaves.spray(x,h+.7,z+1,5.6,3.52,0x66783d)
  if(i>3&&i%2){
   const height=3.8+rand()*3.1
   box([0xffecd2,0xebac57,0xe0a789][i%3],x,height*.5,z-5.7,4.9,height,3.66)
   tileRoof(b,x,height,z-5.7,2.77,2.16,.82)
   for(let j=-1;j<=1;j++)box(0x385458,x+j*1.28,height-.97,z-3.79,.57,1.11,.092)
  }
 }
 const perimeter=[[-16,-4],[-15,5],[-10,9],[4,9],[12,7],[16,1],[12,-6],[-9,-7]]
 for(let i=0;i<perimeter.length;i++){
  const [x,z]=perimeter[i],[u,v]=perimeter[(i+1)%perimeter.length]
  const a=[X+x,7.9,Z+z],c=[X+u,7.9,Z+v]
  quad(i%2?0xdabd86:0xefce92,[X+x*1.15,2.6,Z+z*1.15],[X+u*1.15,2.6,Z+v*1.15],c,a)
  const w=Math.hypot(u-x,v-z),rot=-Math.atan2(v-z,u-x)
  for(let j=0;j<2;j++)box(j?cream:0x926039,X+(u+x)*.5,7.71+j*.22,Z+(z+v)*.5,w+.25,.2,.43,0,rot)
  for(let j=1;j<w/2;j++){
   const f=j*2/w
   box(0x524032,X+(x+(u-x)*f)*1.038,6.94,Z+(z+(v-z)*f)*1.038,.41,.48,.4,0,rot)
  }
 }
 box(0xfff5d6,X-1,8.53,Z+1,22,3.19,9)
 tileRoof(b,X-1,10.1,Z+1,11.4,4.77,1.42)
 for(let j=-5;j<=4;j++){
  box(0xd69039,X+2*j,9.03,Z+5.56,1.21,1.91,.15)
  box(0x264053,X+2*j,9.03,Z+5.68,.8,1.51,.08)
 }
 // Tapered alternating masonry bands, service gallery and lantern.
 for(let i=0;i<4;i++){
  const radius=2.04-i*.17
  cylinder(i%2?ebony:0xfffcf4,X,11.64+i*2.25,Z,radius,2.26,1-.17/radius,32)
  box(ebony,X,11.6+i*2.25,Z+radius-.08,.35,.77,.15)
 }
 cylinder(ebony,X,19.72,Z,1.46,.54,1.35)
 cylinder(ebony,X,20.06,Z,2,.22)
 cylinder(ebony,X,21.06,Z,1.12,1.96)
 cylinder(0x8eaeb4,X,21.52,Z,1.16,1.04)
 cylinder(ebony,X,22.39,Z,1.31,.78,.32)
 cylinder(ebony,X,23.19,Z,.064,1.34)
 for(let i=0;i<18;i++){
  const a=i*PI/9
  cylinder(ebony,X+1.91*cos(a),20.53,Z+1.91*sin(a),.044,.92,1,5)
  box(ebony,X+1.91*cos(a),20.99,Z+1.91*sin(a),.074,.07,.69,0,-a)
  if(i%2===0)cylinder(ebony,X+1.16*cos(a),21.57,Z+1.16*sin(a),.055,1.12,1,5)
 }
 const wind=leaves.finish()
 const fort=b.finish(landmark,stone())
 fort.name='Forte de Santo Antônio e Farol da Barra'
 // Jangadas hauled onto the sand, with their distinctive tall, raked masts.
 for(let i=0;i<3;i++){
  const x=10.5+i*4.5,z=-12.76-i%2*.94,paint=[0x1273b6,0xe9af22,0xdb452e][i]
  props.box(paint,x,.33,z,3.85,.45,1.26)
  props.box(cream,x,.61,z,3.91,.14,1.27)
  props.box(wood,x,.72,z,3.56,.09,.83)
  props.box(wood,x+.17,3.12,z,.081,5.2,.09,.13)
  props.tri(cream,[x-.17,5.66,z],[x+.42,1.18,z],[x-2.25,1.54,z+.3])
  props.tri(paint,[x-.17,5.66,z],[x-1.82,1.82,z+.37],[x-2.25,1.54,z+.4])
  flags.push([x-.17,5.68,z,1.05,.41,paint])
 }
 for(let i=0;i<4;i++){
  const x=-10.7-3.7*i
  props.cylinder(wood,x,1.19,-13,.067,2.38)
  props.cylinder(0xbf813e,x,2.3,-13,1.84,1.12,.04,12)
  for(let j=0;j<45;j++)props.box(0xe7ad61,x+1.72*cos(j*2.4),1.77,-13+1.72*sin(j*2.4),.15,.18+rand()*.35,.14,.25)
  props.box(0x0d7f89,x,.34,-13,2.28,.18,.67)
  for(let s of [-1,1])props.box(wood,x+.81*s,.16,-13,.09,.36,.48)
 }
 const beacon=lights(landmark,[[X,21.49,Z+1.2]],false,true)
 const lamp=beacon.size
 return (t,level,portrait)=>{
  // Give the headland more distance on a tall screen, below the scoreboard.
  const scale=portrait?.31:1
  landmark.scale.setScalar(scale)
  landmark.position.set(portrait?5.78:0,0,Z*(1-scale))
  wind(t);beacon(t)
  lamp.value=scale*(400+2550*Math.pow(Math.max(0,cos(t*1.26)),19))
 }
}

// Each cluster has two crossed sprays, with individual leaves in a small
// mipmapped cutout. Wind bends the tips while the stems stay in place.
function foliage(parent){
 const randomLeaf=random(887),canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d')
 for(let j=0;j<38;j++){
  const a=randomLeaf()*PI*2,r=17+randomLeaf()*30
  const x=64+r*cos(a),y=64+r*sin(a)*.85
  ctx.strokeStyle='#806a38';ctx.lineWidth=1.7
  ctx.beginPath();ctx.moveTo(64,78);ctx.lineTo(x,y);ctx.stroke()
  for(let k=0;k<20;k++){
   const b=randomLeaf()*PI*2,d=randomLeaf()*16
   const l=x+d*cos(b),h=y+d*sin(b)
   ctx.fillStyle='hsl(70,23%,'+(48+42*randomLeaf())+'%)'
   ctx.beginPath();ctx.ellipse(l,h,6,2.35,b+.31,0,2*PI);ctx.fill()
  }
 }
 const map=new T.CanvasTexture(canvas)
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.46,side:T.DoubleSide})
 const clock={value:0}
 mat.onBeforeCompile=s=>{
  s.uniforms.clock=clock
  s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   transformed.x+=uv.y*.11*sin(clock*1.76+position.x+position.z*.67);
   transformed.y+=uv.y*.083*sin(clock*2.24+position.z*.76);
  `)
 }
 const vertices=[],colors=[],uv=[],indices=[]
 return {spray(x,y,z,w,h,tint){
  const c=new T.Color(tint)
  for(let j=0;j<2;j++){
   const a=randomLeaf()*.62-.31+j*1.28,first=vertices.length/3
   for(let i=0;i<4;i++){
    const dx=(i%2-.5)*w,v=i>>1
    vertices.push(x+dx*cos(a),y+(v-.5)*h,z+dx*sin(a))
    uv.push(i%2,v)
    const tone=(.44+.9*v)*(.82+.3*randomLeaf())
    colors.push(c.r*tone,c.g*tone,c.b*tone)
   }
   indices.push(first,first+1,first+2,first+1,first+3,first+2)
  }
 },finish(){
  const g=new T.BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  parent.add(new T.Mesh(g,mat))
  return t=>clock.value=t
 }}
}
function grove(b,x,y,z,h,r,rand,leaves){
 const greens=[0x183d31,0x255336,0x3a6037,0x5a763a,0x899141]
 b.cylinder(0x4d3827,x,y+h*.42,z,.038*h,h*.84,.53,7)
 for(let i=0;i<14;i++){
  const a=i*2.4,d=r*(1-i/18),u=x+cos(a)*d,v=z+sin(a)*d
  const top=y+h*(.69+.28*i/13)+rand()*.55
  if(i<4)b.box(0x4f3727,(u+x)*.5,top-h*.16,(v+z)*.5,.15,h*.51,.15,-.75,-a)
  const color=greens[Math.floor(i/3)]
  leaves.spray(u,top,v,r*1.92,r*1.43,color)
  b.box(color,u,top-.22,v,r*(.32+rand()*.24),.18*r+rand()*.31,.41*r,rand()*.41,a,rand()*.38,rock)
 }
}
export function club(parent,props,flags,lights){
 const b=batch(),bulbs=[],rand=random(481),fans=[],glass=batch()
 const {box,cylinder}=b,leaves=foliage(parent)
 // Back ridge, shaded garden, open veranda and the timber deck.
 for(let j=0;j<23;j++){
  const x=-55+j*5
  box(0x4e6261,x,-2,-65,14,11+4*sin(j*.35)+rand()*3,13,0,j,0,rock)
  grove(b,x,0,-39-rand()*5,6+rand()*6,3.55,rand,leaves)
 }
 box(0x55713b,0,-.38,-36,110,.76,38)
 box(0x835331,0,-.095,-21,60,.22,8.3)
 for(let i=0;i<21;i++)box(0x976040,0,.058,-17-i*.39,58,.088,.37)
 for(let i of [-1,1])for(let j=0;j<5;j++)grove(b,i*(13+j*3.14),0,-18-j%2*3,7+4*rand(),2.17,rand,leaves)
 for(const [x,y,z,w,d] of [[-12,6.3,-24.7,8.75,4.6],[11,4.37,-24.2,8.4,4.2],[0,3.21,-28,6.3,3.63]]){
  tileRoof(b,x,y,z,w,d,1.97)
  box(0x432d24,x,y-.28,z,w*2,.42,2*d)
  box(0x283334,x,y*.46,z-1.9,w*1.9,y*.94,1.51)
  const deck=y>6
  for(let j=-3;j<=3;j++){
   const u=x+w*.298*j
   box(0x794529,u,y*.5,z+d-.59,.23,y,.24)
   box(0x7d492c,u,y-.82,z+d-.58,.134,1.68,.22,j%2?.9:-.9)
   for(let k=0;k<(deck?2:1);k++){
    const a=deck?1.54+2.91*k:1.69
    glass.box(j%3===0?0x344043:0x9d5833,u,a,z-1.09,w*.264,2.37,.12)
    for(let l=-1;l<=1;l++)box(0x382320,u+l*.72,a,z-.96,.063,2.48,.091)
    box(0x291914,u,a+.65,z-.97,w*.27,.082,.1)
    if(j%2===0){
     const low=y-.93-k*2.84
     cylinder(0x4c3123,u,low+.21,z+1.7,.019,.71)
     cylinder(0xffad51,u,low-.23,z+1.7,.41,.32,.44)
     bulbs.push([u,low-.43,z+1.74])
    }
   }
   if(j%2){
    box(0xa45d34,u,.43,z+2.06,.092,.83,.091)
    box(cream,u,.88,z+2.06,1.54,.1,.83)
    for(let k of [-1,1]){
     box(wood,u+k*.94,.45,z+2.14,.49,.88,.61)
     box(cream,u+k*.94,.89,z+2.14,.52,.21,.62)
    }
   }
  }
  if(deck){
   box(0xb37946,x,2.97,z,2*w,.33,d*2)
   for(let j=-23;j<=23;j++)box(0x623824,x+j*w/24,3.62,z+d,.062,1.14,.08)
   box(wood,x,4.19,z+d,2*w,.09,.16)
  }
  for(let j of [-1,1]){
   const mid=x+j*w*.46
   cylinder(ebony,mid,y-.55,z+2.5,.04,.93)
   const blades=batch()
   for(let a=0;a<3;a++)blades.box(ebony,.59*cos(a*2*PI/3),0,.59*sin(a*2*PI/3),1.24,.059,.22,0,-a*2*PI/3,.12)
   const fan=blades.finish(parent)
   fan.position.set(mid,y-1.08,z+2.5);fans.push(fan)
  }
 }
 for(let side of [-1,1]){
  for(let j=0;j<5;j++){
   const x=(5.44+j*3.2)*side,z=-14.8
   props.box(0x8a4d32,x,.36,z,3.05,.73,.87)
   for(let n=0;n<4;n++)props.box(0x57321c,x,.16+n*.14,z+.44,3.08,.04,.035)
   for(let k=-2;k<=2;k++){
    leaves.spray(x+.55*k,1.12,z+.31,1.35,1.26,k%3?0x649836:0x96b745)
    for(let i=0;i<3;i++)props.box(i%2?0xffac3b:0xfd5735,x+.55*k+rand()*.25,1.22+rand()*.31,z+.56,.051,.127,.048,rand()-.75,0,0,rock)
   }
   for(let n=0;n<27;n++){
    const u=x+rand()*2.8
    props.box([0x356132,0x709537,0x285c37][n%3],u,.87+rand()*.21,z+rand()*.51,.1,.52+rand()*.44,.08,rand()*2-1,n,rand()*.6,rock)
   }
  }
 }
 for(let j=-2;j<=2;j++){
  props.cylinder(0x513321,9*j,2.76,-16.6,.071,5.52)
  if(j===2)break
  for(let i=0;i<14;i++){
   let u=(i+.5)/14,x=9*j+u*9,y=5.5-1.14*sin(u*PI)
   props.box(ebony,x,y,-16.6,.71,.026,.026,-.38*cos(u*PI))
   props.box(ebony,x,y-.086,-16.6,.05,.17,.05)
   glass.cylinder(0xffdf91,x,y-.216,-16.6,.065,.13,.8,6)
   bulbs.push([x,y-.22,-16.54])
  }
 }
 b.finish(parent,stone()).name='Clube · varanda e jardim'
 glass.finish(parent,flat)
 const glow=lights(parent,bulbs,true),wind=leaves.finish()
 return t=>{wind(t);glow(t);for(const fan of fans)fan.rotation.y=t*3.1}
}
