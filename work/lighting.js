import * as T from 'three'

// Linear, equirectangular radiance, including the lower hemisphere (bounce
// from the sand). Keep values above 1 for PMREM and the water highlights.
function skyMap(night,sunset){
 const w=256,h=w/2,data=new Uint16Array(w*h*4)
 const zenith=night?[.045,.065,.15]:sunset?[.22,.35,.67]:[.14,.42,1.03]
 const horizon=night?[.49,.34,.36]:sunset?[1.64,1.01,.6]:[1.38,1.21,1.02]
 const bounce=night?[.4,.32,.25]:[.85,.56,.31]
 const light=night?[1,.96,.90]:sunset?[1,.59,.25]:[1,.87,.64]
 const direction=new T.Vector3(-10,sunset?6.3:13,-7).normalize()
 for(let j=0;j<h;j++){
  const phi=((j+.5)/h-.5)*Math.PI,y=Math.sin(phi),r=Math.cos(phi)
  const height=Math.pow(Math.abs(y),.48)
  for(let i=0;i<w;i++){
   const a=((i+.5)/w-.5)*2*Math.PI,x=r*Math.cos(a),z=r*Math.sin(a)
   const dot=night?.64*Math.abs(x)+.6*y+.48*Math.abs(z):direction.x*x+direction.y*y+direction.z*z
   const d=Math.max(0,1-dot)
   const energy=46*Math.exp(-d*1100)+3.4*Math.exp(-d*44)+.45*Math.exp(-d*6)
   const p=4*(j*w+i)
   for(let k=0;k<3;k++){
    const sky=horizon[k]*(1-height)+(y<0?bounce:zenith)[k]*height
    data[p+k]=T.DataUtils.toHalfFloat(sky+energy*light[k])
   }
   data[p+3]=0x3c00
  }
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.LinearSRGBColorSpace
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.wrapS=T.RepeatWrapping
 tex.needsUpdate=true
 return tex
}

// Horizon, near shore and lateral limits in the source photograph.
const coast=[[.389,.257,.053,.86],null,[.307,.135,.39,1],[.269,.098,.69,1],
 [.224,.147,.26,.835],[.344,.232,.035,.705],null]
export function daylight(renderer,scene,bg,sun,sky,fill){
 const skies=[],fallback=scene.background
 const uniforms={
  sea:{value:new T.Vector4()},clock:{value:0},sunDir:{value:new T.Vector3()},
  venueLight:{value:new T.Vector3()},quality:{value:1},hdrSky:{value:null},
  north:{value:1}
 }
 // Preserve shadow detail and the native colour of the kits. A neutral
 // black offset was clipping individual channels in skin and fabric.
 renderer.toneMapping=T.LinearToneMapping
 // Keep the photographed background in its original display range. Grade
 // its linear colour separately from the HDR lighting of the 3D geometry.
 bg.material.toneMapped=false
 bg.material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  const varying='varying vec3 horizonPt; varying vec2 photoUV;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nhorizonPt=(modelMatrix*vec4(position,1.)).xyz;photoUV=uv;')
  shader.fragmentShader=varying+shader.fragmentShader.replace('void main() {',atmosphere+'\nvoid main() {').replace('#include <opaque_fragment>',
   '#ifdef USE_MAP\noutgoingLight=seaside(outgoingLight);\n#endif\n#include <opaque_fragment>')
 }
 let site=0,night=false,sunset=false,side=1,flip=false,last=-1
 function configure(level){
  last=level
  const rich=level>=3&&renderer.extensions.has('EXT_color_buffer_float')
  uniforms.quality.value=rich?level:Math.min(level,2)
  const profile=night?2:sunset?1:0
  const map=rich?(skies[profile]??=skyMap(night,sunset)):null
  uniforms.hdrSky.value=map
  scene.environment=map
  scene.background=map||fallback
  scene.environmentIntensity=night?.39:sunset?.30:.28
  scene.backgroundIntensity=night?.94:.75
  scene.environmentRotation.y=scene.backgroundRotation.y=(side<0?Math.PI:0)+(flip?-2*Math.atan2(10,7):0)
  sky.intensity=(night?1.17:sunset?.96:1.12)-(rich?(night?.32:.56):0)
  renderer.toneMappingExposure=night?1.02:1
 }
 return {
  venue(id,dark,reverse,team,level){
   site=id;night=!!dark;side=team;flip=reverse
   sunset=site===0||site===6
   // The near side can change online. The key, fill and HDR horizon must
   // turn together so the players never face an artificial frontal light.
   const left=side*(flip?1:-1)
   sun.position.set(10*left,night?16:sunset?6.3:13,-7*side)
   sun.intensity=night?2.35:sunset?4.55:3.08
   sun.color.set(night?0xfff1df:sunset?0xffd8a8:0xffedcf)
   sky.color.set(night?0xc8dbf6:sunset?0xd6e4fe:0xe0efff)
   sky.groundColor.set(night?0xffdcb3:0xffc995)
   fill.position.set(-5*left,5,9*side)
   fill.intensity=night?.86:sunset?.68:.65
   fill.color.set(night?0xffeddf:sunset?0xffecd8:0xfff6eb)
   uniforms.north.value=side*(flip?-1:1)
   uniforms.sea.value.fromArray(coast[site]||[0,0,0,0])
   uniforms.venueLight.value.set(+night,+sunset,side)
   configure(level)
  },
  step(dt,level){
   if(level!==last)configure(level)
   uniforms.clock.value+=dt
   uniforms.sunDir.value.copy(sun.position).normalize()
  }
 }
}

const atmosphere=`
uniform vec4 sea;
uniform float clock,quality,north;
uniform vec3 sunDir,venueLight;
uniform sampler2D hdrSky;
#ifdef USE_MAP
// Integrate a thin aerosol layer along the ray behind the court. The
// floodlights have two cones, while the sun has gaps between broad shafts.
float beam(vec3 eye,vec3 ray,float distanceToWall,float night){
 float light=0.;
 float stepSize=min(18.,distanceToWall)*.166667;
 for(int j=0;j<6;j++){
  vec3 p=eye+ray*(distanceToWall-(float(j)+.5)*stepSize);
  float h=max(0.,p.y);
  vec2 line=vec2(p.x,p.z*venueLight.z);
  vec2 lamps=vec2(abs(line.x)-10.,line.y+14.);
  float y=max(0.,10.-h);
  vec2 axis=lamps+vec2(.56,-.57)*y;
  float cone=(1.-smoothstep(.05,1.2+y*.55,length(axis)))*smoothstep(0.,1.,y);
  float slit=dot(p.xy,normalize(vec2(sunDir.y,-sunDir.x)));
  float shafts=pow(.5+.5*sin(slit*1.34+.23*sin(slit*3.3)+clock*.085),3.);
  light+=mix(shafts,cone,night)*exp(-h*.092);
 }
 return light*stepSize;
}
vec3 seaside(vec3 col){
 vec3 offset=horizonPt-cameraPosition;
 float dist=length(offset);
 vec3 ray=offset/max(dist,.001);
 float night=venueLight.x,warm=venueLight.y;
 vec3 key=mix(vec3(1.,.9,.74),vec3(1.,.65,.3),warm);
 key=mix(key,vec3(1.,.87,.72),night);
 float align=max(0.,dot(ray,sunDir));
 float forward=pow(align,6.);
 vec2 uv=vec2(1.-abs(2.*photoUV.x-1.),photoUV.y);
 float water=smoothstep(sea.y,sea.y+.023,uv.y)*(1.-smoothstep(sea.x-.012,sea.x,uv.y));
 water*=smoothstep(sea.z,sea.z+.05,uv.x)*(1.-smoothstep(sea.w-.05,sea.w,uv.x));
 if(quality>2.5&&water>.001){
  // Reflect the view ray on the horizontal water plane. The far skyline
  // and the HDR hemisphere are the only objects beyond the shoreline.
  float wave=sin(uv.y*560.+clock*2.2+sin(uv.x*190.))*.006+sin(uv.y*890.-clock*1.75+uv.x*83.)*.004;
  vec3 reflected=reflect(ray,vec3(0.,1.,0.));
  reflected.y+=wave*3.;
  vec2 sphere=vec2(atan(reflected.z*venueLight.z,reflected.x*north)*.15915494+.5,
                    asin(clamp(reflected.y,-1.,1.))*.31830989+.5);
  vec3 radiance=texture2D(hdrSky,sphere).rgb;
  vec2 mirror=vMapUv+vec2(wave*.11,(2.*(sea.x-uv.y)+wave)*(sea.x>.38?1.:.193));
  vec3 skyline=texture2D(map,mirror).rgb;
  float fresnel=.04+.96*pow(1.-abs(ray.y),5.);
  vec3 reflection=(skyline*.74+min(radiance,vec3(4.))*.26)*mix(vec3(.24,.69,.89),vec3(.82,.9,1.),night);
  col=mix(col,reflection,water*fresnel*.19);
  // Broken light on the wave crests follows the sun, not the camera.
  float glint=pow(max(dot(normalize(reflected),sunDir),0.),18.);
  col+=key*glint*water*(.045+.35*smoothstep(.002,.01,wave));
 }
 if(quality>1.5){
  // Single scattering with a forward lobe. Limit haze to the scenery.
  float haze=1.-exp(-min(dist,46.)*.0016);
  col=mix(col,mix(vec3(.96,.82,.68),vec3(.29,.23,.24),night),haze*(.42-.26*water));
  col+=key*forward*(.075+.11*warm);
  if(quality>2.5){
   float density=beam(cameraPosition,ray,dist,night);
   col+=key*density*mix(.002+.027*forward,.015,night);
  }
 }
 float luma=dot(col,vec3(.2126,.7152,.0722));
 // Let blue sky and deep sea retain their colour. Warm the bright end
 // of the beach and the lamp spill without lifting the black point.
 vec3 grade=mix(vec3(1.035,1.,.965),vec3(1.10,1.015,.91),warm);
 grade=mix(grade,vec3(1.075,1.01,.94),night);
 return mix(vec3(luma),col,mix(.885,.79,night))*mix(vec3(1.),grade,smoothstep(.02,.48,luma));
}
#endif
`
