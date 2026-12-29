import * as T from 'three'
import {relief,W,H,ppm,ease,clamp} from './sand-data.js'

export function sandBed(pre){
 const {height,scuff}=relief(pre),pixels=new Uint8ClampedArray(W*H*4)
 const rest=height.slice()
 const tile=32,columns=Math.ceil(W/tile)
 const marked=new Uint8Array(columns*Math.ceil(H/tile))
 // RG stores the slope for sunlight, B the local occlusion and A the
 // displacement. Clamp near the boundary tape and feather the outer edge.
 const texture=new T.DataTexture(new Uint8Array(pixels.buffer),W,H)
 texture.magFilter=texture.minFilter=T.LinearFilter
 // Collect dirty rectangles instead of sending a WebGL command per row.
 const patches=[]
 let count=0
 function queue(x0,y0,x1,y1){
  const rect=patches[count]??=new T.Box2()
  rect.min.set(x0,y0);rect.max.set(x1+1,y1+1)
  for(let i=0;i<count;i++){
   if(patches[i].intersectsBox(rect)){
    patches[i].union(rect)
    return
   }
  }
  count++
 }
 function flush(renderer){
  if(!count)return
  // copyTextureToTexture reads UNPACK state synchronously for each mark.
  // The game owns this WebGL2 context. Use Three's binding cache, set the
  // unpack state explicitly and restore the default row stride before draw.
  const gl=renderer.getContext(),state=renderer.state
  const handle=renderer.properties.get(texture).__webglTexture
  if(!handle){
   // New or restored context: the next full upload already has these pixels.
   full=true;count=0;texture.needsUpdate=true
   return
  }
  state.activeTexture(gl.TEXTURE0)
  state.bindTexture(gl.TEXTURE_2D,handle,gl.TEXTURE0)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)
  gl.pixelStorei(gl.UNPACK_ROW_LENGTH,W)
  try{
   for(let i=0;i<count;i++){
    const {min,max}=patches[i]
    gl.texSubImage2D(gl.TEXTURE_2D,0,min.x,min.y,max.x-min.x,max.y-min.y,
     gl.RGBA,gl.UNSIGNED_BYTE,texture.image.data,4*(W*min.y+min.x))
   }
  }finally{
   gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0)
   state.unbindTexture()
  }
  count=0
 }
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
  }
  if(!full)queue(x0,y0,x1,y1)
 }
 texture.onUpdate=()=>{full=false}
 function reset(){
  if(!dirty)return
  dirty=false
  height.set(rest)
  full=true;count=0
  // On a side change only rebuild tiles that actually received marks.
  for(let i=0;i<marked.length;i++)if(marked[i]){
   const x=i%columns*tile,y=Math.floor(i/columns)*tile
   bake(x,y,x+tile-1,y+tile-1)
   marked[i]=0
  }
  texture.needsUpdate=true
 }
 bake(0,0,W-1,H-1)
 texture.needsUpdate=true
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
  const left=Math.floor(Math.max(0,cx-reach)/tile)
  const right=Math.floor(Math.min(W-1,cx+reach)/tile)
  const bottom=Math.floor(Math.min(H-1,cy+reach)/tile)
  for(let y=Math.floor(Math.max(0,cy-reach)/tile);y<=bottom;y++){
   marked.fill(1,y*columns+left,y*columns+right+1)
  }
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
 return {grid,texture,mark,reset,flush,extent:new T.Vector2(W/ppm,H/ppm)}
}
