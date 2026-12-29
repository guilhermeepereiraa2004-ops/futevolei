import * as T from 'three'
const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,10,6)
const diffuse=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
export const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
// Bake each set of props into one local mesh. No draw per chair, stripe or lamp.
export function batch(){
 const p=[],c=[],indices=[],m=new T.Object3D(),v=new T.Vector3(),color=new T.Color()
 function point(x,y,z){p.push(x,y,z);c.push(color.r,color.g,color.b)}
 function shape(t,x,y,z,w,h,d,rz=0,ry=0,rx=0,g=cube){
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz,'YXZ');m.updateMatrix()
  const start=p.length/3
  color.set(t)
  for(let i=0;i<g.attributes.position.count;i++){
   v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m.matrix);point(v.x,v.y,v.z)
  }
  if(g.index)for(const i of g.index.array)indices.push(i+start)
  else for(let i=0;i<g.attributes.position.count;i++)indices.push(i+start)
 }
 function triangle(t,a,b,d){
  color.set(t)
  let j=p.length/3
  point(...a);point(...b);point(...d);indices.push(j,j+1,j+2)
 }
 function finish(parent,material=diffuse){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setIndex(indices);g.computeVertexNormals()
  const mesh=new T.Mesh(g,material);parent.add(mesh)
  return mesh
 }
 function quad(t,a,b,c,d){triangle(t,a,b,c);triangle(t,c,d,a)}
 function cylinder(t,x,y,z,r,h,ratio=1,sides=18){
  const key=ratio+':'+sides
  if(!columns.has(key))columns.set(key,new T.CylinderGeometry(ratio,1,1,sides))
  shape(t,x,y,z,r,h,r,0,0,0,columns.get(key))
 }
 return {box:shape,tri:triangle,quad,cylinder,finish}
}

const columns=new Map()
export function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
export function stone(){
 const mat=diffuse.clone()
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 stonePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstonePos=position;')
  s.fragmentShader='varying vec3 stonePos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
  vec3 q=floor(stonePos*6.);
  vec3 h=fract(q*.1031);
  h+=dot(h,h.yzx+33.33);
  float n=fract((h.x+h.y)*h.z);
  diffuseColor.rgb*=.84+.22*n+.066*sin(stonePos.y*23.+.5*sin(stonePos.x));`)
 }
 return mat
}
// Shared, tileable value noise for high wisps and clouds, sampled on a sky dome.
let grain
export function sky(parent,id){
 if(!grain){
  const rand=random(127)
  grain=new T.DataTexture(Uint8Array.from({length:65536},()=>rand()*256),256,256,T.RedFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.minFilter=grain.magFilter=T.LinearFilter;grain.needsUpdate=true
 }
 const pal=id===3?[0xfff5da,0x7ed9ed,0x197cc6]:id===4?[0xff9d72,0xa25787,0x191e55]:[0xffad61,0xf6996c,0x6d758f]
 const clock={value:0}
 const material=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{clock,site:{value:id},grain:{value:grain},palette:{value:pal.map(v=>new T.Color(v))}},
  vertexShader:`varying vec3 ray;
   void main(){
    ray=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position.z=gl_Position.w*.999999;
   }`,
  fragmentShader:`varying vec3 ray;
   uniform sampler2D grain;
   uniform vec3 palette[3];
   uniform float clock,site;
   float field(vec2 p){return texture2D(grain,(p+.5)/256.).r;}
   void main(){
    vec3 d=normalize(ray);
    float h=max(d.y,0.);
    vec3 sky=mix(palette[0],palette[1],smoothstep(-.03,.124,h));
    sky=mix(sky,palette[2],smoothstep(.075,.34,h));
    vec2 p=d.xz/(.085+h)*vec2(3.6,6.9)+vec2(clock*.095,0.);
    float n=.53*field(p)+.26*field(p*2.21)+.14*field(p*5.5)+.07*field(p*11.);
    float cloud=smoothstep(.495,.79,n)*smoothstep(.0,.075,h);
    vec3 tint=site==3.?vec3(1.,.982,.91):vec3(1.,.46,.31);
    sky=mix(sky,tint,cloud*(site==3.?.86:.25));
    float r=length(d-normalize(vec3(site==4.?-.34:.32,site==6.?.157:.105,-1.)));
    sky+=tint*(.36*exp(-r*5.7)+.35*exp(-r*22.)+1.2*(1.-smoothstep(.016,.018,r)));
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(new T.SphereGeometry(117,40,20),material)
 mesh.renderOrder=6;mesh.name='Céu';parent.add(mesh)
 return t=>clock.value=t
}
