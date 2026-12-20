import * as T from 'three'

// Reuse two meshes and a short history of rendered positions. The same
// trail follows the host simulation, interpolated guest frames and replays.
export function ballEffects(scene,cam,ball){
 const steps=22,history=Array.from({length:48},()=>({p:new T.Vector3(),t:0}))
 const geom=new T.PlaneGeometry(1,1,1,steps)
 const positions=geom.attributes.position.setUsage(T.DynamicDrawUsage)
 const uniforms={mode:{value:0},age:{value:0},size:{value:1}}
 const palette=`
 uniform float mode,age;
 varying vec2 v;
 vec3 hot(){return mode>3.5?vec3(.76,1.,.19):mode<1.5?vec3(1.,.75,.09):mode<2.5?vec3(.08,.96,1.):vec3(1.,.43,.98);}
 vec3 edge(){return mode>3.5?vec3(.015,.89,.51):mode<1.5?vec3(1.,.22,.01):mode<2.5?vec3(.03,.26,.94):vec3(.54,.04,1.);}
 `
 function add(name,geometry,vertexShader,fragmentShader){
 const material=new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 v;\n'+vertexShader,fragmentShader:palette+fragmentShader,
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false})
 material.forceSinglePass=true
 const mesh=new T.Mesh(geometry,material)
 mesh.name=name;mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4
 scene.add(mesh)
 return mesh
 }
 const wake=add('specialWake',geom,`
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,`
 void main(){
 float x=1.-v.y,y=v.x*2.-1.,fade=1.-smoothstep(.12,1.,x);
 float d=abs(y),w=.58-.39*x,accent=0.;
 if(mode<1.5){
 // Gold lance with two flaring streamers.
 accent=1.-smoothstep(.018,.095,abs(d-.32-.44*x-.04*sin(19.*x-age*32.)));
 }else if(mode<2.5){
 // Two blue filaments twist around the path of the kick.
 d=abs(d-.43*abs(sin(9.*x-age*19.))*smoothstep(0.,.17,x));
 w*=.68;
 }else if(mode>3.5){
 // Two light strokes spread out from the ball like swept wings.
 float wing=.76*smoothstep(.02,.75,x);
 accent=1.-smoothstep(.015,.095,abs(d-wing));
 w*=.75;
 }else{
 // Pearls of light along the bending tip.
 float u=fract(x*5.-age*2.)-.5;
 accent=1.-smoothstep(.04,.32,length(vec2(u,abs(y)-.57)));
 w*=.72;
 }
 float outer=1.-smoothstep(.0,w*1.55,d);
 float core=1.-smoothstep(.0,.46*w,d);
 vec3 c=mix(edge(),hot(),outer);
 c=mix(c,vec3(1.),.95*core+.42*accent);
 gl_FragColor=vec4(c,fade*min(1.,outer*1.32+accent*.96));
 }
 `)
 const glow=add('specialGlow',new T.PlaneGeometry(1,1),`
 uniform float size;
 void main(){
 v=uv;
 vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
 p.xy+=position.xy*.92*size;
 gl_Position=projectionMatrix*p;
 }
 `,`
 void main(){
 float r=length(v-.5)*2.;
 bool impact=mode<2.5||mode>3.5;
 float wave=impact?min(age*5.,1.):fract(age*4.);
 float ring=impact?.29+.61*wave:.9-.61*wave;
 float pulse=(1.-smoothstep(.005,.049,abs(r-ring)))*(impact?1.-wave:sin(3.14159*wave));
 float rim=1.-smoothstep(.01,.052,abs(r-.273));
 float halo=1.-smoothstep(.23,.84+.08*sin(28.*age),r);
 vec3 c=mix(edge(),hot(),max(rim,pulse));
 gl_FragColor=vec4(mix(c,vec3(1.),rim*.65),min(1.,.53*halo+.86*rim+.88*pulse));
 }
 `)
 const line=Array.from({length:steps+1},()=>new T.Vector3())
 const side=new T.Vector3(),axis=new T.Vector3(),eye=new T.Vector3()
 let count=0,age=0
 return function update(dt,id){
 if(!id||!ball.visible){
 wake.visible=glow.visible=false;count=0;return
 }
 const p=ball.position
 if(id!==uniforms.mode.value||dt>.24||count&&history[0].p.distanceToSquared(p)>9)count=0
 age=count?age+dt:0
 if(!count||dt>0){
 const next=history.pop()
 next.p.copy(p);next.t=age;history.unshift(next);count=Math.min(count+1,history.length)
 }
 const scale=Math.max(1,ball.scale.x)
 uniforms.age.value=age;uniforms.mode.value=id;uniforms.size.value=scale
 glow.position.copy(p);glow.visible=true
 wake.visible=count>1
 if(!wake.visible)return
 const span=Math.min(age,id===3?.255:.174,age-history[count-1].t)
 let k=1
 for(let i=0;i<=steps;i++){
 const t=age-span*i/steps
 while(k<count-1&&history[k].t>t)k++
 const a=history[k-1],b=history[k]
 line[i].lerpVectors(a.p,b.p,(a.t-t)/Math.max(.00001,a.t-b.t))
 }
 for(let i=0;i<=steps;i++){
 const q=line[i]
 axis.subVectors(line[Math.min(i+1,steps)],line[Math.max(i-1,0)])
 side.crossVectors(axis,eye.subVectors(cam.position,q)).normalize()
 side.multiplyScalar((id===2?.25:.22)*scale*(1-.53*i/steps))
 positions.setXYZ(i*2,q.x-side.x,q.y-side.y,q.z-side.z)
 positions.setXYZ(i*2+1,q.x+side.x,q.y+side.y,q.z+side.z)
 }
 positions.needsUpdate=true
 }
}
