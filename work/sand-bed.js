import * as T from 'three'
import {relief,W,H,ppm,ease,clamp} from './sand-data.js'

export function sandBed(pre){
 const {height,scuff}=relief(pre),pixels=new Uint8ClampedArray(W*H*4)
 const rest=height.slice()
 // RG stores the slope for sunlight, B the local occlusion and A the
 // displacement. Clamp near the boundary tape and feather the outer edge.
 const texture=new T.DataTexture(new Uint8Array(pixels.buffer),W,H)
 texture.magFilter=texture.minFilter=T.LinearFilter
 let full=true,dirty=false
 function bake(x0,y0,x1,y1){
  x0=Math.max(0,x0);x1=Math.min(W-1,x1)
  y0=Math.max(0,y0);y1=Math.min(H-1,y1)
  for(let y=y0;y<=y1;y++){
   const z=Math.abs((y+.5-H/2)/ppm)
   for(let x=x0;x<=x1;x++){
    const i=y*W+x,p=i*4,dist=Math.abs((x+.5-W/2)/ppm)
    const tape=Math.abs(Math.max(dist-4,z-8))
    if(!x||!y||x===W-1||y===H-1){
     pixels[p]=pixels[p+1]=pixels[p+3]=128;pixels[p+2]=255;continue
    }
    const fade=ease(Math.min(W*.5/ppm-dist,12-z)*1.5)*(.2+.8*ease(tape*10))
    const l=height[i-1],r=height[i+1],t=height[i-W],b=height[i+W],h=height[i]
    const hollow=Math.max(0,(l+r+t+b)*.25-h)
    pixels[p]=128+(l-r)*2.71*fade
    pixels[p+1]=128+(t-b)*2.71*fade
    pixels[p+2]=255-fade*(Math.max(0,-h)*1.72+5.5*hollow)
    pixels[p+3]=128+clamp(h,-35,12)*3.5*fade
   }
   if(!full)texture.addUpdateRange((y*W+x0)*4,(x1-x0+1)*4)
  }
  texture.needsUpdate=true
 }
 texture.onUpdate=()=>{full=false}
 function reset(){
  if(!dirty)return
  dirty=false
  height.set(rest)
  full=true;texture.clearUpdateRanges()
  bake(0,0,W-1,H-1)
 }
 bake(0,0,W-1,H-1)
 function mark(x,z,dir,length,foot=0){
  const cx=Math.floor(x*ppm+W/2),cy=Math.floor(z*ppm+H/2)
  if(cx<2||cx>=W-2||cy<2||cy>=H-2)return
  dirty=true
  const wide=length>.6,ball=length<.22
  const s=Math.sin(dir),c=Math.cos(dir),radius=length*ppm*.5
  if(wide||ball){
   scuff(cx,cy,dir,radius*(ball?.93:.52),radius,ball?21:34,ball?0:.37)
  }else{
   // The heel lands first. The forefoot pushes sand forward at toe-off.
   const heel=radius*.41,front=radius*.33,shift=foot*.45
   scuff(Math.round(cx-s*heel),Math.round(cy-c*heel),dir,radius*.34,radius*.55,22,.22)
   scuff(Math.round(cx+s*front+c*shift),Math.round(cy+c*front-s*shift),dir,radius*.45,radius*.66,30,.31)
  }
  const reach=Math.ceil(radius*1.5)+2
  bake(cx-reach,cy-reach,cx+reach,cy+reach)
 }
 // Concentrate vertices where the action takes place. UVs remain in
 // metres so the smaller grain texture keeps its scale past the sidelines.
 const grids=[]
 function grid(level){
 const tier=level<=1?1:level===2?2:3
 if(grids[tier])return grids[tier]
 const [w,h]=tier===1?[48,94]:tier===2?[76,148]:[154,298]
 const geometry=new T.PlaneGeometry(60,42,w,h)
 const {position,uv}=geometry.attributes
 function axis(t,span,radius){
  const a=Math.abs(t)
  return Math.sign(t)*(a<=.94?a*radius/.94:radius+(a-.94)*(span-radius)/.06)
 }
 for(let i=0;i<position.count;i++){
  const x=axis(position.getX(i)/30,30,6.1)
  const y=axis(position.getY(i)/21,21,12.2)-1
  position.setXY(i,x,y)
  uv.setXY(i,x/60+.5,y/42+.5)
 }
 return grids[tier]=geometry
 }
 return {grid,texture,mark,reset,extent:new T.Vector2(W/ppm,H/ppm)}
}
