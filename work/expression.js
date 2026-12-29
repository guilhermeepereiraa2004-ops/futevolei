import * as T from 'three'
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))

// The iris moves behind the lid. Clip the eye along a curved line rather
// than shrinking the whole eyeball and exposing the white at either end.
export function eyeMaterial(control,skin){
 const mat=new T.MeshStandardMaterial({roughness:.61})
 mat.color=skin.color
 mat.onBeforeCompile=shader=>{
  shader.uniforms.focus=control
  const varying='varying vec2 pupilXY;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\npupilXY=position.xy;')
  shader.fragmentShader='uniform vec4 focus;\n'+varying+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 eye=pupilXY;
   float arch=1.-eye.x*eye.x;
   float top=mix(.74-.30*focus.w,-.64,focus.z)*arch;
   float bottom=-.58*arch*(1.-.26*focus.w);
   float closure=-.18*arch;
   top=mix(top,closure,smoothstep(.34,.93,focus.z));
   bottom=mix(bottom,closure,smoothstep(.34,.93,focus.z));
   float lid=abs(eye.y-top);
   vec3 tone=diffuseColor.rgb*(.32+.47*smoothstep(.035,.18,lid));
   float visibleEye=smoothstep(0.,.06,min(eye.y-bottom,top-eye.y));
   vec2 p=(eye-focus.xy)*vec2(1.77,1.);
   float r=length(p);
   vec3 iris=mix(vec3(.115,.049,.019),vec3(.014,.008,.004),smoothstep(.41,.61,r));
   iris*=.17+.83*smoothstep(.19,.31,r);
   diffuseColor.rgb=mix(iris,vec3(.49,.43,.38),smoothstep(.62,.71,r));
   diffuseColor.rgb*=.58+.42*smoothstep(0.,.35,top-eye.y);
   diffuseColor.rgb+=vec3(.85)*(1.-smoothstep(.035,.108,length(p-vec2(-.115,.21))));
   diffuseColor.rgb=mix(tone,diffuseColor.rgb,visibleEye);
  `)
 }
 return mat
}
export function expression(id,skin,eyes,mesh){
 const face=skin.userData.expression={value:new T.Vector4()}
 const focus=eyes.value
 let last=-1
 function apply(){
  mesh.morphTargetInfluences[0]=face.value.x
  mesh.morphTargetInfluences[1]=face.value.y
  face.value.w=focus.z
 }
 function act(time,gaze,look,reaction,effort,ready,fatigue,dt){
  const gain=dt>0&&dt<.125?1-Math.exp(-dt*13):1
  const joy=Math.max(0,reaction),loss=Math.max(0,-reaction)
  const breath=.5+.5*Math.sin((3.6+id*.17)*time+id*1.8)
  const tension=clamp(.29*ready+.88*effort+.45*loss)
  const period=3.78+id*.294
  const phase=(time+id*1.61+.098)%period
  const blink=smooth(phase/.072)*(1-smooth((phase-.084)/.112))
  const target=face.value
  target.x+=(joy*.98-loss*.52-target.x)*gain
  target.y+=(clamp(.17*effort+.43*effort*breath+.79*joy+.34*fatigue*breath)-target.y)*gain
  target.z+=(tension-.5*joy-target.z)*gain
  focus.x+=(.286*gaze-focus.x)*Math.min(1,gain*2)
  focus.y+=(Math.min(.12,.21*look-.092-.08*loss-.09*joy)-focus.y)*Math.min(1,gain*2)
  focus.z=blink*(1-smooth((effort-.54)*3))
  focus.w+=(clamp(tension*.69+joy*.56)-focus.w)*gain
  apply()
  last=time
 }
 const point=new T.Vector3()
 function remote(time,root,ball,reaction,guard){
  point.copy(ball)
  root.worldToLocal(point)
  const gaze=Math.max(-1,Math.min(1,Math.atan2(point.x,point.z)))
  const effort=clamp(1-Math.hypot(point.x,point.z)/1.35)
  act(time,gaze,clamp((point.y-1.4)*.35),reaction,effort,guard,0,time-last)
 }
 function save(){
  return face.value.toArray(focus.toArray(new Float32Array(8)),4)
 }
 function replay(a,b,f){
  if(!a||!b)return
  for(let i=0;i<8;i++)(i<4?focus:face.value).setComponent(i%4,a[i]+(b[i]-a[i])*f)
  apply()
 }
 return {act,remote,save,replay}
}
