import {grains} from './sand-data.js'
import * as T from 'three'
import {sandBed} from './sand-bed.js'

// Tileable height field in sand coordinates. Keep the photographic colour
// variation independent of the derivatives driving the specular highlight.
export function sandSurface(pre){
 const bed=sandBed(pre)
 const {normal,orm,image,n}=pre??grains()
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=n*2
 const ctx=canvas.getContext('2d')
 ctx.putImageData(new ImageData(image,n*2,n*2),0,0)
 function tiled(tex){
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.repeat.set(18,12.6);tex.anisotropy=4;tex.needsUpdate=true
  return tex
 }
 function linear(bytes){
  const tex=new T.DataTexture(new Uint8Array(bytes.buffer),n,n)
  tex.flipY=true;tex.generateMipmaps=true
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  return tiled(tex)
 }
 const map=tiled(new T.CanvasTexture(canvas))
 map.colorSpace=T.SRGBColorSpace
 const normalMap=linear(normal),packed=linear(orm)
 const material=new T.MeshStandardMaterial({map,roughness:1,normalScale:new T.Vector2(.81,.81)})
 const court={value:new T.Vector3()},lightSlope={value:new T.Vector2()}
 const mound=new T.Object3D(),serveHeap={value:new T.Vector3()}
 material.onBeforeCompile=shader=>{
  shader.uniforms.court=court
  shader.uniforms.lightSlope=lightSlope
  shader.uniforms.sandBed={value:bed.texture}
  shader.uniforms.bedExtent={value:bed.extent}
  shader.uniforms.serveHeap=serveHeap
  const varying=`varying vec2 sandXZ;
   uniform sampler2D sandBed;
   uniform vec2 bedExtent;
   uniform vec3 serveHeap;
   // A bevelled heap scooped from the same grains as the court.
   float heap(vec2 delta){
    return max(0.,1.-dot(delta,delta)*10.5);
   }
  `
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
   `#include <begin_vertex>
   sandXZ=(modelMatrix*vec4(position,1.)).xz;
   float raised=texture2D(sandBed,sandXZ/bedExtent+.5).a;
   float hill=heap(sandXZ-serveHeap.xy);
   transformed.z+=(raised*255.-128.)/3500.+serveHeap.z*hill*hill;`)
  shader.fragmentShader=varying+'uniform vec3 court;uniform vec2 lightSlope;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec4 relief=texture2D(sandBed,sandXZ/bedExtent+.5);
    float coverage=1.-smoothstep(.046,.215,max(fwidth(sandXZ.x),fwidth(sandXZ.y)));
    vec2 fromBall=sandXZ-serveHeap.xy;
    float crest=heap(fromBall)*serveHeap.z;
    diffuseColor.rgb*=mix(1.,relief.b,.85*coverage);
    diffuseColor.rgb*=1.+(relief.a-.502)*.28*coverage;
    diffuseColor.rgb*=1.-crest*4.*(1.-smoothstep(.03,.14,length(fromBall)));`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 slope=(relief.rg*255.-128.)/127.;
    slope=slope*coverage+42.*fromBall*crest;
    normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));`)
   .replace('#include <opaque_fragment>',sandLight+'\n#include <opaque_fragment>')
 }
 return {material,get geometry(){return bed.grid(court.value.z)},mark:bed.mark,mound,
  update(ballY,renderer){
   bed.flush(renderer)
   serveHeap.value.set(mound.position.x,mound.position.z,mound.visible?Math.max(.01,Math.min(.14,ballY-.10)):0)
  },venue(night,side,sun){
  bed.reset()
  court.value.set(+night,side,court.value.z)
  lightSlope.value.set(sun.position.x/sun.position.z,-sun.position.y/sun.position.z)
 },quality(level){
  court.value.z=level
  material.normalMap=level>=2?normalMap:null
  material.roughnessMap=level>=2?packed:null
  material.aoMap=level>=2?packed:null
  material.aoMapIntensity=1
  material.needsUpdate=true
 }}
}

const sandLight=`
 vec2 az=vec2(abs(sandXZ.x),sandXZ.y*court.y);
 // Contact occlusion at the hoardings, posts and fabric boundary tape.
 float rail=min(abs(az.x-7.9)+max(0.,abs(az.y+1.2)-12.6),abs(az.y+13.8));
 float post=length(az-vec2(4.5,0.));
 vec2 edge=vec2(az.x,abs(az.y))-vec2(4.,8.);
 float lines=abs(max(edge.x,edge.y));
 float occ=.39*(1.-smoothstep(.0,.46,rail))+.29*(1.-smoothstep(.08,.52,post));
 occ+=.16*(1.-smoothstep(.025,.095,lines));
 // The net is translucent. Project its threads onto the sand and fade
 // into their average coverage in the distance to avoid aliasing.
 vec2 netPt=vec2(sandXZ.x-sandXZ.y*lightSlope.x,sandXZ.y*lightSlope.y);
 vec2 cell=(netPt-vec2(-4.25,1.20))*vec2(80./8.5,10.);
 vec2 width=fwidth(cell);
 if(court.z>=2. && abs(netPt.x)<4.25 && netPt.y>1.2 && netPt.y<2.2){
  vec2 gap=abs(fract(cell+.5)-.5);
  vec2 thread=1.-smoothstep(vec2(.02),vec2(.12)+width*.46,gap);
  float penumbra=1.-smoothstep(.2,1.,max(width.x,width.y));
  occ+=mix(.049,.16*max(thread.x,thread.y),penumbra);
 }
 // Arena floodlights fall off beyond the sidelines. Outdoors the long
 // shadows are complemented by a softer pool of reflected light.
 float outside=smoothstep(4.,10.7,az.x)+smoothstep(8.,15.,abs(az.y));
 float lightPool=1.-min(.93,outside)*mix(.085,.38,court.x);
 outgoingLight*=lightPool*(1.-occ);
 `
