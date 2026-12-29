// One continuous bed under the playing area. Heights are stored in mm,
// positive X to the right and positive Z towards the near baseline.
export const W=704,H=1024,ppm=H/24
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function ease(x){x=clamp(x,0,1);return x*x*(3-2*x)}


export function relief(pre){
 const height=pre?.height??new Float32Array(W*H)
 let seed=pre?.seed??90231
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
 if(pre)return {height,scuff}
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
 return {height,seed,scuff}
}

export function grains(){
 const n=512,mask=n-1,size=n*n,h=new Float32Array(size)
 let seed=0x238519
 function rand(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
 const smooth=x=>x*x*(3-2*x)
 for(const step of [64,32,16,8,4,2]){
  const count=n/step,grid=Float32Array.from({length:count*count},()=>rand()-.5)
  const gain=Math.sqrt(step)*(step>16?.10:.36)
  for(let y=0;y<n;y++){
   const row=Math.floor(y/step),a=row*count,b=(row+1)%count*count
   const v=smooth(y/step-row)
   for(let x=0;x<n;x++){
    const i=Math.floor(x/step),j=(i+1)%count,u=smooth(x/step-i)
    h[y*n+x]+=gain*((1-v)*(grid[a+i]*(1-u)+grid[a+j]*u)+v*(grid[b+i]*(1-u)+grid[b+j]*u))
   }
  }
 }
 const normal=new Uint8ClampedArray(size*4),orm=new Uint8ClampedArray(size*4)
 const image=new Uint8ClampedArray(n*n*16)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,p=i*4
  const l=h[y*n+((x-1)&mask)],r=h[y*n+((x+1)&mask)]
  const t=h[((y-1)&mask)*n+x],b=h[((y+1)&mask)*n+x]
  const dx=(l-r)*.31+(rand()-.5)*.26,dy=(b-t)*.31+(rand()-.5)*.26
  const scale=127/Math.sqrt(1+dx*dx+dy*dy)
  normal[p]=128+dx*scale;normal[p+1]=128+dy*scale;normal[p+2]=128+scale
  const basin=Math.max(0,(l+r+t+b)*.25-h[i])
  orm[p]=254-92*basin-7*Math.max(0,-h[i])
  orm[p+1]=232+6*h[i]+46*(rand()-.5)-40*basin
  normal[p+3]=orm[p+3]=255
  for(let k=0;k<4;k++){
   const grain=rand()
   const a=224+7*h[i]-19*basin+61*(grain-.5)-(grain<.038?61:0)
   const q=4*((2*y+(k>>1))*2*n+2*x+(k&1))
   image[q]=a;image[q+1]=a*.902;image[q+2]=a*(.751+.072*(rand()-.5));image[q+3]=255
  }
 }
 return {normal,orm,image,n}
}
