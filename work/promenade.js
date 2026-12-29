import * as T from 'three'
const {sin,cos,atan2,hypot,PI}=Math
// A small instanced rig per passer-by. Each planted foot travels backwards at
// walking speed in hip space, then swings through with a bent knee.
export function promenade(scene){
 const mesh=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshLambertMaterial(),144)
 mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 const pose=new T.Object3D(),c=new T.Color()
 let n=0,dir,x,z,scale,paint=true,painted=0
 function shape(color,a,b,d,w,h,r,angle=0){
  pose.position.set(x+a*dir*scale,b*scale,z+d)
  pose.rotation.z=dir*angle;pose.scale.set(w*scale,h*scale,r*scale);pose.updateMatrix()
  mesh.setMatrixAt(n,pose.matrix)
  if(paint)mesh.setColorAt(n,c.set(color))
  n++
 }
 function limb(color,a,b,u,v,d,w){
  shape(color,(a+u)/2,(b+v)/2,d,w,hypot(u-a,v-b)*.5+w*.46,w,atan2(u-a,b-v))
 }
 let previous=0
 mesh.update=(t,level)=>{
  if(previous&&t-previous<1/(level===1?18:35))return
  previous=t;n=0;paint=painted<(level===1?3:6)
  for(let i=0;i<(level===1?3:6);i++){
   const jogging=i===2||i===5,speed=jogging?2.54:1.05
   const skin=[0x925232,0xc78352,0x63361f][i%3]
   const shirt=[0x337276,0xffbd53,0xf9efe2,0xbc583d,0xf2dbb8,0x41768b][i]
   dir=i===2||i===3?-1:1
   x=((speed*t+[24,22.9,26,11,8,2][i])%62-31)*dir
   z=-15.26-(i%4)*.24;scale=[1,.94,1.02,.95,.96,1][i]
   const period=jogging?.73:1.19,cycle=(t/period+i*.2)%1
   let hip=.891-.035*cos(cycle*4*PI)+(jogging?.024:0)
   const lean=jogging?.135:.037
   shape(shirt,lean*.55,hip+.29,0,.144,.349,.19,-lean*1.6)
   shape(0x233545,0,hip,0,.152,.153,.187)
   shape(skin,lean+.04,hip+.64,0,.114,.148,.101)
   shape(0x30231e,lean,hip+.72,0,.125,.104,.115)
   for(let s of [-1,1]){
    const f=(cycle+(s>0?.5:0))%1,stance=jogging?.33:.52
    const swing=Math.max(0,(f-stance)/(1-stance)),reach=speed*period*stance/scale
    const foot=reach*(f<stance?.5-f/stance:-.5*cos(swing*PI))
    const ankle=.059+(jogging?.36:.135)*sin(PI*swing)*(1.23-swing)
    const bend=Math.sqrt(Math.max(.005,.451**2-(foot**2+(hip-ankle)**2)*.25))
    const kx=foot*.5+bend,ky=(hip+ankle)/2+bend*foot
    limb(skin,0,hip,kx,ky,s*.088,.081)
    limb(0x233545,0,hip,kx*.61,hip+(ky-hip)*.61,s*.088,.104)
    limb(skin,kx,ky,foot,ankle,s*.088,.059)
    shape(skin,foot+.061,ankle,s*.088,.13,.049,.063,-.55*sin(PI*swing))
    const a=-(jogging?.89:.51)*cos(f*PI*2)-.24
    const ex=lean+.293*sin(a),ey=hip+.45-.293*cos(a),b=a+(jogging?1.41:.48)
    limb(skin,lean,hip+.45,ex,ey,s*.176,.056)
    limb(shirt,lean,hip+.45,(ex+lean)*.5,(ey+hip+.45)*.5,s*.176,.074)
    limb(skin,ex,ey,ex+.318*sin(b),ey-.318*cos(b),s*.176,.045)
   }
   if(i===1||i===4){
    shape(0xfff2cf,.01,hip,.245,1.13,.213,.062,.093)
    shape(0x2a8591,.01,hip,.303,1.04,.027,.014,.093)
   }
  }
  if(paint){mesh.instanceColor.needsUpdate=true;painted=level===1?3:6}
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true
 }
 return mesh
}
