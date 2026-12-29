import * as T from 'three'

// One continuous bed under the playing area. Heights are stored in mm,
// positive X to the right and positive Z towards the near baseline.
const W=704,H=1024,ppm=H/24
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function ease(x){x=clamp(x,0,1);return x*x*(3-2*x)}

export function sandBed(){
 const height=new Float32Array(W*H),pixels=new Uint8ClampedArray(W*H*4)
 let seed=90231
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // Loose sand forms broad, broken ridges rather than isolated pits. Accumulate
 // short arcs of displaced material on the outward side of each scuff.
 function scuff(cx,cy,angle,width,length,depth,drag){
  const a=Math.cos(angle),b=Math.sin(angle),radius=Math.ceil(1.5*Math.max(width,length))
  const curve=rand()-.5,skew=.33*(rand()-.5)
  for(let y=Math.max(1,cy-radius);y<=Math.min(H-2,cy+radius);y++){
   for(let x=Math.max(1,cx-radius);x<=Math.min(W-2,cx+radius);x++){
    const dx=x-cx,dy=y-cy,i=y*W+x
    const v=(dx*b+dy*a)/length
    const u=(dx*a-dy*b)/width+curve*v*v
    const d=u*u+v*v+skew*v*u+.12*(rand()-.5)+.012*height[i]
    if(d>=1.6)continue
    const hollow=-ease((.76-d)*1.45)
    const lip=ease(1-Math.abs(d-.84)*1.55)*(.29+drag*u+skew*v)
    height[i]=clamp(height[i]*(.58+.42*ease(d))+depth*(hollow+lip)*(.85+rand()*.3),-37,19)
   }
  }
 }
 // Break up level areas with drift and wind-blown crests. The ripples
 // change direction gradually and are worn down by the players.
 for(let y=0;y<H;y++){
  const drift=Math.sin(y*.048)*2.4
  for(let x=0;x<W;x++){
   const bend=Math.sin(x*.085+y*.034)+.56*Math.sin(x*.157-y*.013)
   const phase=y*.46+x*.16+drift+bend
   const crest=Math.sin(phase)+.34*Math.sin(2*phase-.9)
   height[y*W+x]=3.8*Math.sin(x*.072+y*.059+bend)+
    (3.9+2.7*Math.cos(.042*x-y*.028))*crest+1.8*(rand()-.5)
  }
 }
 for(let i=0;i<4110;i++){
  const x=rand()*W|0,y=rand()*H|0
  const traffic=Math.abs(x-W/2)<4.5*ppm&&Math.abs(y-H/2)<9*ppm
  scuff(x,y,rand()*Math.PI*2,2.5+rand()*5,6+rand()*10,(traffic?1:.7)*(5+rand()*14),.11+rand()*.48)
 }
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
 const geometry=new T.PlaneGeometry(60,42,154,298)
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
 return {geometry,texture,mark,reset,extent:new T.Vector2(W/ppm,H/ppm)}
}
