import * as T from 'three'
import {batch,flat,random} from './scenic.js'
const {sin,cos,PI}=Math
const gold=0xffbf67
function skyline(parent){
 const glass=batch(),trim=batch(),rand=random(349)
 for(let row=0;row<3;row++){
  let x=-102+2*rand(),z=-100+row*12
  while(x<102){
   const width=2.21+rand()*4.12
   const height=(1.6+rand()**1.76*9+4.25*sin(x*.142)**2)*[1,.89,.49][row]
   const y=height*.5
   if(Math.abs(x-13)>4.5&&Math.abs(x+20)>5.5){
    const u=z+rand()*4
    const tint=[0x273050,0x233054,0x182441,0x3d3a60,0x394467][Math.floor(rand()*5)]
    const hue=[0x5ea2ff,0xffb054,0xe79790,0xffdf9a][Math.floor(rand()*4)]
    glass.box(tint,x,y,u,width,height,3.5,0,rand()*.48-.24)
    if(rand()>.38){
     glass.box(tint,x,height+.42,u,width*.66,1.1,2.77)
     trim.box(hue,x,height+.97,u,width*.69,.094,2.84)
    }
    if(rand()>.57)trim.box(hue,x-width*.44,y,u+1.92,.108,height,.13)
    if(rand()>.54)for(let j=0;j<4;j++)trim.box(hue,x,height-.45*j,u+1.93,width*.96,.046,.12)
   }
   x+=width+.45+rand()
  }
 }
 // The tower steps back in a spiral around a slim, illuminated central core.
 const X=12.4,Z=-85
 for(let j=0;j<17;j++){
  const a=j*2.399,r=1.6-j*.083,h=5.12+j*1.13
  const x=X+r*1.22*cos(a),z=Z+r*1.22*sin(a)
  glass.cylinder(0x324161,x,h*.5,z,r,h,1,12)
  trim.cylinder(0xffcc83,x,h,z,r*1.017,.104,1,12)
  trim.box(j%2?0xe9d9ba:0xffb769,x,h*.5,z+r,.082,h,.08)
 }
 glass.cylinder(0x475270,X,11.92,Z,.42,23.84,.56)
 trim.cylinder(0xffe1aa,X,24.62,Z,.12,4.9,.22)
 for(let i=0;i<11;i++)trim.cylinder(0xffd18a,X,21.13+i*.24,Z,.56-.023*i,.055)
 // A cantilevered sail hotel on its own breakwater.
 for(let i=0;i<22;i++){
  const u=i/22,w=1.1+(1-u)*2.2+2.38*sin(u*PI)
  const x=-17.75-w*.5,y=i*.69+.42
  glass.box(0x164675,x,y,-78,w,.72,3.3)
  trim.box(0xffd693,x,y+.36,-76.31,w,.06,.093)
  trim.box(0xeee5dc,x-w*.5,y,-76.22,.22,.91,.2,-.29+.39*cos(u*PI))
 }
 trim.box(0xffefc8,-17.54,8.17,-76.15,.24,16.34,.23)
 trim.box(0xf4d6c0,-17.8,12.81,-76.11,4.47,.52,.31)
 trim.cylinder(0x86def2,-16.54,13.66,-76,1.24,.19)
 trim.box(0xffdda1,-20.1,6.93,-76.1,.18,14.76,.19,-.32)
 glass.box(0x1c2540,0,.43,-72,213,.88,3)
 for(let j=-152;j<153;j++){
  trim.box(j%4?gold:0xddfaff,j*.65,.81+rand()*.24,-70.41,.26+rand()*.26,.14+rand()*.14,.18)
 }
 // Mipmaps keep sub-pixel windows from flashing as the camera moves.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#000';ctx.fillRect(0,0,512,512)
 for(let i=0;i<64;i++)for(let j=0;j<64;j++){
  if(rand()<.58)continue
  ctx.fillStyle=rand()<.68?'#ffb451':'#70caff'
  ctx.globalAlpha=.22+rand()*.74
  ctx.fillRect(8*i+1,8*j+1,5,4)
 }
 const windows=new T.CanvasTexture(canvas)
 windows.wrapS=windows.wrapT=T.RepeatWrapping
 const mat=flat.clone()
 mat.onBeforeCompile=s=>{
  s.uniforms.windows={value:windows}
  s.vertexShader='varying vec3 world;varying vec3 face;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworld=position;face=normal;')
  s.fragmentShader='uniform sampler2D windows;varying vec3 world;varying vec3 face;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 cell=vec2(world.x+world.z*.61,world.y)*vec2(2.23,2.81);
   vec3 color=diffuseColor.rgb*(.7+.6*face.x+.19*face.z);
   color+=texture2D(windows,cell/64.).rgb*.8;
   color+=vec3(.079,.029,.065)*smoothstep(74.,104.,-world.z);
   diffuseColor.rgb=color;`)
 }
 glass.finish(parent,mat).name='Dubai · Marina'
 trim.finish(parent,flat)
}
export function dubai(parent,props,lights){
 const city=new T.Group();parent.add(city);skyline(city)
 const lamps=[],trim=batch()
 for(let s of [-1,1]){
  // Illuminated curved ribs and canopies stay on the flanks of the court.
  for(let j=0;j<4;j++){
   const x=s*(10.7+j*4.1),z=-13.35+j*.93,h=4.33-.22*j
   props.cylinder(0x875326,x,h*.5,z,.098,h,1,10)
   const section=(a,v)=>[x+2.39*cos(a)*v,h-1.77*(1-(1-v)**2)+.53*cos(a*2)*v,z+2.05*sin(a)*v]
   for(let i=0;i<24;i++){
    const a=i*PI/12,k=a+PI/12
    for(let j=0;j<4;j++)props.quad(j%2?0x365780:0x466c8e,section(a,j/4),section(k,j/4),section(k,(j+1)/4),section(a,(j+1)/4))
    const u=section(a,1),v=section(k,1)
    trim.quad(gold,u,v,[v[0],v[1]-.058,v[2]],[u[0],u[1]-.058,u[2]])
    if(i%3===0)lamps.push([u[0],u[1]-.091,u[2]])
   }
   props.box(0x151d36,x,.42,z,3.74,.86,1.82)
   trim.box(gold,x,.94,z,3.74,.075,1.87)
  }
  for(let k=0;k<3;k++){
   for(let i=0;i<22;i++){
    const a=(i+.5)*PI/44,x=s*(10+k*.57-3.29*sin(a)),y=6.7*cos(a)
    const h=Math.hypot(6.7*sin(a),3.29*cos(a))*.074
    const tilt=-s*Math.atan2(3.29*cos(a),6.7*sin(a))
    props.box(0x9f693c,x,y,-15.65,.14,h+.03,.23,tilt)
    trim.box(k===1?0xffb061:0xffdf92,x,y,-15.51,.066,h,.057,tilt)
   }
   lamps.push([s*(10+k*.57),6.68,-15.33])
  }
  for(let i=0;i<18;i++){
   props.box(0x20314e,s*(2.5+i*.86),.45,-16.29,.77,.9,.17)
   trim.box(0xffbc63,s*(2.5+i*.86),.96,-16.23,.84,.059,.17)
  }
 }
 trim.finish(parent,flat)
 const glow=lights(parent,lamps,false,true)
 return (t,level,portrait)=>{
  city.scale.set(portrait?.68:1,portrait?.43:1,1)
  city.position.x=portrait?-5.76:0
  glow(t)
 }
}
