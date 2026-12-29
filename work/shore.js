import * as T from 'three'

// Tileable noise shared by the surface ripples, the foam and the wet edge.
function ripples(){
 const data=new Uint8Array(256*256)
 let seed=73
 for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  data[i]=seed>>>24
 }
 const map=new T.DataTexture(data,256,256,T.RedFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export function coast(scene){
 function grid(w,h){
  const geo=new T.PlaneGeometry(2,1,w,h)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++){
   // Spend most vertices on the swells in front of the broadcast camera.
   const s=p.getY(i)+.5,u=p.getX(i)
   p.setXYZ(i,66*u+40*u**7,0,-15.45-88*s**1.75)
  }
  return geo
 }
 const fine=grid(146,82),coarse=grid(84,48)
 const uniforms={
  time:{value:0},grain:{value:ripples()},warm:{value:0},night:{value:0},
  bearing:{value:1},detail:{value:1},deep:{value:new T.Color()},shallows:{value:new T.Color()}
 }
 const mat=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:true,side:T.FrontSide,
  vertexShader:`
  uniform float time,night;
  varying vec3 pos;
  varying float crest;
  void main(){
   vec3 p=position;
   float d=-p.z-17.,t=time;
   float a=sin(d*1.38+t*1.63+p.x*.17+sin(p.x*.51+t*.43)*.42);
   float b=cos(d*1.05+t*1.38-p.x*.29);
   crest=a*.72+b*.28;
   float amp=smoothstep(0.,5.,d)*(1.-smoothstep(12.,48.,d));
   p.y=.032+amp*(.16+.145*crest+.093*crest*crest)*(1.-night*.8)
        +.026*sin(d*.62+t+p.x*.18)*smoothstep(1.,6.,d);
   pos=p;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`
  uniform sampler2D grain;
  uniform vec3 deep,shallows;
  uniform float time,warm,night,bearing,detail;
  varying vec3 pos;
  varying float crest;
  float noise(vec2 p){return texture2D(grain,p/256.,-1.55).r;}
  void main(){
   float x=pos.x,d=-pos.z-17.,t=time;
   float swell=sin(t*1.24+x*.21+.55*sin(x*.37));
   float n=noise(vec2(x*.97,d*1.3+t*1.05));
   float grainy=noise(vec2(x*5.,d*7.+t*7.));
   float edge=d+.52*swell+.27*sin(x*.8+t)+.32*n+.11*grainy;
   float alpha=smoothstep(-.74,-.18,edge);
   if(alpha<.005)discard;
   float chop=noise(vec2(x*1.74+t*.48,d*10.+t*2.5));
   float lines=sin(d*13.+x*.81+t*2.6+n*7.);
   float sat=smoothstep(.2,18.,d+crest*1.22+2.8*n);
   vec3 water=mix(shallows,deep,sat);
   water*=.89+.27*chop+.088*lines+.081*crest;
   water+=vec3(.075,.131,.155)*smoothstep(9.,85.,d);
   float wind=noise(vec2(x*.39+t*.09,d*2.8+t*.75));
   float spark=smoothstep(.71,.99,chop+.11*lines+.18*(wind-.5));
   water*=.79+.4*wind;
   water+=vec3(.19,.24,.23)*smoothstep(.71,.95,wind+.09*lines)*(1.-night);
   if(detail>.5)spark+=.49*smoothstep(.82,.98,noise(vec2(x*8.+t,d*29.-t*4.))+.1*lines);
   float sun=exp(-abs(x*bearing+(.22+.018*swell)*(-pos.z+17.))*.19);
   if(night>.5){
    float q=x/(-pos.z+17.)+.022*(chop-.5)+.006*lines;
    float beam=pow(.5+.5*cos(132.*q),7.)+.3*pow(.5+.5*sin(312.*q),4.);
    vec3 city=mix(vec3(1.,.41,.12),vec3(.19,.67,1.),smoothstep(.23,.76,sin(35.*q)));
    water=vec3(.016,.031,.082)+(.32+.4*wind)*vec3(.08,.026,.085);
    water+=city*(.13+beam)*(.24+.36*chop+.33*lines)*smoothstep(-1.,22.,d);
    water+=vec3(1.,.62,.25)*spark*.31;
   }else{
    water+=mix(vec3(.83,.94,.98),vec3(1.,.65,.33),warm)*spark*(.22+sun*(.4+1.3*warm));
    float breakLine=smoothstep(.29,.87,crest+.63*(n-.43)+.34*(grainy-.5)+.37*(wind-.5));
    float froth=breakLine*(1.-smoothstep(10.,23.,d))*smoothstep(.7,2.,d);
    float wash=1.-smoothstep(.06,.8+1.3*n,abs(edge-.16));
    float foam=max(froth,wash)*(.44+.41*grainy+.15*wind);
    water=mix(mix(vec3(.22,.17,.105),vec3(.39,.22,.107),warm),water,smoothstep(-.23,1.75,edge));
    water=mix(water,mix(vec3(.93,.98,1.),vec3(1.,.84,.68),warm),foam);
   }
   gl_FragColor=vec4(water,alpha);
   #include <colorspace_fragment>
  }`
 })
 const sea=new T.Mesh(fine,mat)
 sea.name='Ondas';sea.renderOrder=-4;scene.add(sea)
 return {
  use(id,flip){
   sea.visible=id!==6
   if(!sea.visible)return
   uniforms.warm.value=+(id===0)
   uniforms.night.value=+(id===4)
   uniforms.bearing.value=flip?-1:1
   uniforms.deep.value.setHex([0x305d77,0,0x216c90,0x086581,0x18365b,0x037b9d][id])
   uniforms.shallows.value.setHex([0x52968d,0,0x3a9caa,0x12b69d,0x23405b,0x28cdb9][id])
  },
  step(t,level){
   sea.geometry=level===1?coarse:fine
   uniforms.time.value=t;uniforms.detail.value=+(level>1)
  }
 }
}
