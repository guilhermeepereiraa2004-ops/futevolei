import {EAGLE,footAttack} from './attacks.js'
import {eagleTurn,sharkLanding,angledHeader,chestPass,insideFoot,softTip,receiveHeader,drivenServe,serveSupport,serveKick} from './gestures.js'
import {airborne} from './aerial.js'
import {articulate,expressions} from './articulation.js'
import {eyeMaterial,expression} from './expression.js'
import {footPlant} from './stride.js'
import {joinFixed} from './fixed.js'
import {rigidClothing} from './clothing.js'
import {motionOverlay,hasMotion} from './motion.js'
import {capturedPose} from './retarget.js'
import * as T from 'three'
const {sin,cos,PI,max,min,acos}=Math,clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,x)=>a+(b-a)*x
const sphere=new T.SphereGeometry(1,16,12)
function place(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
const joint=(p,x=0,y=0,z=0)=>place(p,new T.Group(),x,y,z)
const mat=(color,extra)=>new T.MeshStandardMaterial({color,roughness:.67,...extra})
function mesh(p,g,m,x=0,y=0,z=0){let o=place(p,new T.Mesh(g,m),x,y,z);o.castShadow=true;return o}
function oval(p,m,x,y,z,w,h,d){let o=mesh(p,sphere,m,x,y,z);o.scale.set(w,h,d);return o}
// Anatomical cross sections along the local vertical axis
function contour(p,m,rows,N=20){
 let pos=[],uv=[],ix=[]
 rows.forEach(([y,w,d,z=0],i)=>{
 for(let j=0;j<=N;j++){
 let a=PI*2*(j/N-.5),k=pos.length/3
 pos.push(w*sin(a),y,z+d*cos(a));uv.push(j/N,(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0]))
 if(i&&j)ix.push(k-N-2,k-N-1,k,k-N-2,k,k-1)
 }})
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m)
}
function uniform(id,name,theme=0,plain=false){
 let c=document.createElement('canvas');c.width=1024;c.height=512;let ctx=c.getContext('2d'),a=id<2
 let grad=ctx.createLinearGradient(0,0,0,512)
 grad.addColorStop(0,a?'#025364':'#8b1731');grad.addColorStop(.57,a?'#009997':'#f93619');grad.addColorStop(1,a?'#053847':'#501b36')
 ctx.fillStyle=plain?'#ffffff':theme?['','#244da3','#941848','#20184d','#17784c','#c98013'][theme]:grad;ctx.fillRect(0,0,1024,512)
 ctx.fillStyle=plain?'#ffffff':'#06182636';for(let i=-10;i<35;i++){ctx.beginPath();ctx.moveTo(i*48,512);ctx.lineTo(i*48+280,175);ctx.lineTo(i*48+28,512);ctx.fill()}
 ctx.fillStyle=plain?'#ffffff':a?'#d5ff37':'#ffcf70';for(let i of [228,744])ctx.fillRect(i,0,52,512)
 // Fine jersey weave, piping and a knitted collar.
 ctx.fillStyle='#071c3144'
 for(let i=0;i<512;i+=4)ctx.fillRect(0,i,1024,1)
 ctx.fillStyle='#ffffff12'
 for(let i=0;i<1024;i+=4)ctx.fillRect(i,0,1,512)
 for(let x of [0,512,1024]){
 ctx.beginPath();ctx.ellipse(x,-5,120,73,0,0,Math.PI)
 ctx.strokeStyle=a?'#bcdf38':'#ffc247';ctx.lineWidth=9;ctx.stroke()
 ctx.fillStyle='#081e3640'
 for(let j=0;j<4;j++)ctx.fillRect(x-132,383+j*12,264,5)
 }
 ctx.textAlign='center';ctx.fillStyle='white'
 for(let i of [0,512,1024]){ctx.font='bold 46px Arial';ctx.fillText(i===512?'MARÉ':name.toUpperCase(),i,139,239);ctx.font='900 200px Arial';ctx.fillText(id%2+1,i,320);ctx.fillRect(i-47,357,94,7)}
 let temp=document.createElement('canvas');temp.width=1024;temp.height=512
 let tc=temp.getContext('2d');tc.drawImage(c,256,0,768,512,0,0,768,512);tc.drawImage(c,0,0,256,512,768,0,256,512)
 if(plain){ctx.fillStyle='white';ctx.fillRect(0,0,1024,512)}else ctx.drawImage(temp,0,0)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return mat(0xffffff,{map})
}
import model from './player.json'
const unpack=(data,Type)=>new Type(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
const pos=unpack(model.v,Int16Array),surface=unpack(model.s,Uint16Array),jersey=unpack(model.j,Uint16Array)
const vec=(...a)=>new T.Vector3(...a)
const fullIndex=new T.BufferAttribute(new Uint16Array(surface.length+jersey.length),1)
fullIndex.array.set(surface)
fullIndex.array.set(jersey,surface.length)
let topology
function anatomicalMesh(root,id,bones,skin,kit){
 const g=new T.BufferGeometry(),p=[],colors=[],uv=[],abs=Math.abs
 for(let i=0;i<pos.length;i+=3){
 let x=pos[i]/3000,y=pos[i+1]/3000,z=pos[i+2]/3000,a=abs(x)
 let u=Math.atan2(x, z-.23)/(PI*2)+.5
 let c=new T.Color(0xffffff)
 let face=id%2===1
 if(y>7.17){
 let jaw=(id===2)&&y<7.58+a*.61&&z>.69&&z>1.21-a*.77&&y>7.1
 if(jaw)c.setRGB(.29,.24,.23)
 if(y>7.48&&y<7.97&&z>1.37&&a<.31)c.multiplyScalar(.934)
 if(y>8.39&&y<8.69&&a<.54&&z>1.24)c.multiplyScalar(.56)
 if(y>8.64&&y<8.74&&a<.51&&a>.12&&z>1.32)c.multiplyScalar(.84)
 if(y>8.85+(z-.9)*.42&&z<1.51)c.multiplyScalar(.59)
 if(face)x*=1.035
 if(y<8.24)x*=1+[-.025,.018,.048,-.034][id]*smooth((8.24-y)*2)
 if(y<8.03&&a>.31&&z>1.03)c.multiplyScalar(.89)
 if(y>7.68&&y<8.3&&z>1.18&&a<.19)c.multiplyScalar(.94)
 if(y>7.12&&y<7.63&&z<.91)c.multiplyScalar(.73)
 if(y>8.1&&y<8.55&&z>1.1&&a>.19&&a<.51)c.multiplyScalar(.92)
 }else if(y>1.22&&y<6.8&&a<1.95){
 let w=(1-smooth((y-3.7)/1.55))*.056
 z+=Math.sign(z-.23)*(.036+w*(1+sin(y*15+x*2)*.69+cos(x*8+y*3)*.44))
 x*=1.042
 if(y>4.1&&a<1.89&&z>.65){
 const pec=Math.exp(-((y-5.29)**2*2.06+(a-.94)**2*.88))
 z+=.14*pec;c.multiplyScalar(.91+.11*pec)
 }
 }else if(y<-6.82)c.multiplyScalar(.89)
 if(y<.85&&y>=-.92){
 let scale=.82+.065*smooth((.48-y)/1.22)
 x=(x-Math.sign(x)*1.21)*scale+Math.sign(x)*1.21;z=(z-.17)*scale+.17
 }else if(y<-.92&&y>-7.25){
 let q=smooth((y+7.25)*1.5)*(([.195,.237,.255,.174][id])+.096*Math.exp(-((y+4.62)**2))+.124*smooth((y+3.25)*1.4))
 q=mix(-.115,q,smooth((-y-.92)/1.26));x+=(x-Math.sign(x)*(1.11-(y-1.31)*.108))*q;z+=(z-.17)*q
 }else if(y>1.5&&y<6.7&&a>2.05){
 let q=smooth((a-2.05)*2)*smooth((4.95-a)*1.4)
 z+=(z-.2-Math.max(0,a-3.6)*1.42)*(.19+.073*cos(y*5))*q
 }
 if(a>1.51&&a<3.55&&y>4.2&&y<6.7){
  const deltoid=Math.exp(-((a-2.22)**2*2.1+(y-5.91)**2*2.25))
  x+=Math.sign(x)*.103*deltoid
  z+=(z-.22)*deltoid*.19
 }
 // Baked ambient shading on the inner thighs, calves, neck and armpits.
 if(y<-.91&&y>-7.25){
 const inner=clamp(1.48-.105*y-a),knee=Math.exp(-((y+3.07)**2)*7)
 c.multiplyScalar(1-.156*inner-.092*knee)
 z+=.048*sin((y+1.15)*2.65)*smooth((y+6.65)/1.1)*smooth((-1.32-y)*1.9)
 }
 if(y>5.6&&y<7.13&&a<1.06)c.multiplyScalar(.8+abs(x)*.15)
 if(y>4.85&&y<6.01&&a>1.51&&a<2.5)c.multiplyScalar(.81)
 let grain=.96+.065*(sin(i*8.45)*.5+.5)
 colors.push(c.r*grain,c.g*grain,c.b*grain)
 p.push(x*.102,(y-1.312)*.102,(z+.039)*.102);uv.push(u,clamp((y-1.32)/5.66))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('skinWeight',new T.Uint8BufferAttribute(unpack(model.w,Uint8Array),4,true))
 g.setAttribute('skinIndex',new T.Uint8BufferAttribute(unpack(model.b,Uint8Array),4))
 g.setIndex(fullIndex)
 g.addGroup(0,surface.length,0);g.addGroup(surface.length,jersey.length,1)
 // Project back numbers without wrapping a seam across the spine
 let border=new Map(), edges=new Set()
 for(let t=0;t<jersey.length;t+=3)for(let k=0;k<3;k++){
 let a=jersey[t+k],b=jersey[t+(k+1)%3]
 if(edges.has(b*65536+a))edges.delete(b*65536+a);else edges.add(a*65536+b)
 }
 for(let e of edges){let a=e>>16,b=e&65535
 if(!border.has(a))border.set(a,[]);if(!border.has(b))border.set(b,[])
 border.get(a).push(b);border.get(b).push(a)
 }
 let attr=g.attributes.position
 for(let j=0;j<4;j++)for(let [i,near] of border){
 if(attr.getY(i)<.29)continue
 let pt=vec();for(let n of near)pt.add(vec().fromBufferAttribute(attr,n))
 pt.multiplyScalar(1/near.length).lerp(vec().fromBufferAttribute(attr,i),.53)
 attr.setXYZ(i,pt.x,pt.y,pt.z)
 }
 g.computeVertexNormals()
 for(let i=0;i<uv.length/2;i++)g.attributes.uv.setX(i,(uv[i*2]+.75)%1)
 expressions(g)
 // Bind-space details follow the deformation of the skin during the kick.
 skin.userData.ink={value:id===0||id===3?1:0}
 skin.onBeforeCompile=shader=>{
 shader.uniforms.ink=skin.userData.ink
 shader.uniforms.expression=skin.userData.expression
 const vary='varying vec3 restPt;\n'
 shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPt=position;')
 shader.fragmentShader='uniform float ink;uniform vec4 expression;'+vary+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=restPt;
 vec3 cell=fract(floor(p*520.)*vec3(.1031,.11369,.13787));
 cell+=dot(cell,cell.yzx+19.19);
 float grit=fract((cell.x+cell.y)*cell.z);
 float sand=(1.-smoothstep(-.925,-.705,p.y))+.46*(1.-smoothstep(.0,.095,abs(p.y+.433)));
 // Average the grain at match distance to avoid bright crawling pixels.
 float detail=1.-smoothstep(.002,.011,length(fwidth(p)));
 diffuseColor.rgb*=.985+.064*(grit-.5)*detail;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.39,.19),(.026+.30*detail*smoothstep(.953,1.,grit+sand*.038))*sand);
 if(p.y>.59&&p.z>.127){
 vec2 f=vec2(abs(p.x),p.y)/.102+vec2(0.,1.312);
 float joy=max(0.,expression.x);
 float lip=f.y-7.808-(.011+.025*expression.x)*smoothstep(.055,.311,f.x)+.007*exp(-pow(f.x*13.,2.));
 float edge=1.-smoothstep(.218,.305+joy*.033,f.x);
 float openLip=.039*expression.y*edge*(1.-smoothstep(.09,.26,f.x));
 float line=(1.-smoothstep(.005+openLip,.024+openLip,abs(lip)))*edge;
 float mouth=(1.-smoothstep(.046,.089,abs(lip)+f.x*f.x*.81))*edge;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.87,.52,.55),mouth);
 diffuseColor.rgb*=1.-.84*line;
 float teeth=joy*line*smoothstep(-.005,.014,lip)*(1.-smoothstep(.115,.23,f.x));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.49,.407,.341),teeth*.79);
 float nostril=length((f-vec2(.104,7.989))*vec2(1.,1.86));
 diffuseColor.rgb*=.38+.62*smoothstep(.016,.061,nostril);
 float arch=f.y-8.632-.044*sin((f.x-.15)*8.4)+expression.z*(.104-.236*f.x)+.034*expression.w;
 float brow=(1.-smoothstep(.022,.046,abs(arch)+.025*smoothstep(.39,.59,f.x)))*smoothstep(.096,.18,f.x)*(1.-smoothstep(.48,.595,f.x));
 diffuseColor.rgb*=1.-brow*(.77+.15*grit);
 float lid=length((f-vec2(.322,8.492))*vec2(.87,2.55));
 diffuseColor.rgb*=.56+.44*smoothstep(.098,.172,lid);
 float crease=abs(f.y-8.476+.02*cos(16.*(f.x-.301)));
 diffuseColor.rgb*=1.-.7*expression.w*(1.-smoothstep(.006,.022,crease))*(1.-smoothstep(.092,.156,abs(f.x-.311)));
 }
 float h=dot(p.xy-vec2(.31,.345),vec2(.642,-.767));
 if(ink>.5&&p.x>.239&&h>-.018&&h<.065){
 float wave=.006*sin(p.z*110.)+.003*cos(p.z*220.);
 if(h<-.009||h>.055||abs(h-.022-wave)<.012)diffuseColor.rgb*=vec3(.18,.31,.34);
 }`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 float sweat=smoothstep(.18,.45,p.y);
 roughnessFactor=clamp(.49+.046*sin(p.x*79.+p.y*23.)-.08*sweat-.084*(grit-.5)*detail+.36*sand,.29,.89);`)
 .replace('#include <opaque_fragment>',`
 // Thin, warm transmission at grazing angles, strongest on the lit edge.
 #if NUM_DIR_LIGHTS > 0
  float edgeLight=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  float wrap=smoothstep(-.43,.27,dot(normal,directionalLights[0].direction));
  outgoingLight+=vec3(.056,.021,.009)*directionalLights[0].color*wrap*edgeLight*edgeLight*(1.-.8*sand);
 #endif
 #include <opaque_fragment>`)
 }
 // Folds are anchored to the bind pose, so they travel with the jersey.
 kit.userData.fabric={value:1}
 kit.roughness=.84
 kit.onBeforeCompile=shader=>{
  shader.uniforms.fabric=kit.userData.fabric
  const vary='varying vec3 clothPt;\n'
  shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclothPt=position;')
  shader.fragmentShader='uniform float fabric;'+vary+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float waist=1.-smoothstep(.08,.37,clothPt.y);
  float fold=clothPt.y*87.+4.8*sin(clothPt.x*13.+clothPt.y*6.)+clothPt.z*19.;
  float ripple=sin(fold)*.62+sin(fold*1.63)*.38;
  float seam=smoothstep(.115,.187,abs(clothPt.x));
  float visibility=1.-smoothstep(1.,3.,fwidth(fold));
  diffuseColor.rgb*=1.-fabric*(.11*seam+.24*waist*(.5-ripple*visibility));
  `)
 }
 skin.customProgramCacheKey=()=>id===0||id===3?'band':'bare'
 skin.vertexColors=true;skin.side=kit.side=T.DoubleSide
 let m=new T.SkinnedMesh(g,[skin,kit]);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false
 // Only the sort center is used. Avoid skinning every vertex on the CPU
 // to find a bounding sphere at the first render of each athlete.
 m.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),3)
 root.add(m)
 // Coarse topology for more distant players. Only merge nearby points with
 // the same dominant bone and surface so the shirt never bleeds into the arms.
 let coarse=null
 function lowMesh(){
 if(!topology){
 const remap=new Map(),groups=[],list=[]
 const cache=new Int32Array(attr.count*2).fill(-1)
 for(let group of g.groups){
 let start=list.length
 function index(i){
 const n=i+group.materialIndex*attr.count
 if(cache[n]>=0)return cache[n]
 const k=(((group.materialIndex*16+g.attributes.skinIndex.getX(i))*128+Math.round(attr.getX(i)*42))*128+Math.round(attr.getY(i)*42))*128+Math.round(attr.getZ(i)*42)
 if(!remap.has(k))remap.set(k,i)
 return cache[n]=remap.get(k)
 }
 for(let t=group.start;t<group.start+group.count;t+=3){
 const a=index(g.index.array[t]),b=index(g.index.array[t+1]),c=index(g.index.array[t+2])
 if(a!==b&&a!==c&&b!==c)list.push(a,b,c)
 }
 groups.push([start,list.length-start,group.materialIndex])
 }
 topology={index:new T.Uint16BufferAttribute(list,1),groups}
 }
 const h=new T.BufferGeometry()
 for(const k in g.attributes)h.setAttribute(k,g.attributes[k])
 h.setIndex(topology.index);for(const r of topology.groups)h.addGroup(...r)
 return h
 }
 m.userData.detail=low=>{m.geometry=low?(coarse??=lowMesh()):g}
 // The shirt and skin have the same solid, double-sided silhouette.
 // A 1024px map covers 28 m (37 samples/m), below the 42 samples/m
 // of the shared distant mesh. Keep the camera's mesh independent.
 const surfaces=m.material
 let visibleGeometry
 m.userData.shadowPass=level=>{
  if(level){
   visibleGeometry=m.geometry
   if(level===2)m.geometry=coarse??=lowMesh()
   m.material=skin
  }else{
   m.geometry=visibleGeometry
   m.material=surfaces
  }
 }
 function inverse(x,y,z,d,forward){
 let mat=new T.Matrix4()
 if(d){
 let Y=vec(...d).normalize().negate(),X=Y.clone().cross(vec(...forward)).normalize(),Z=X.clone().cross(Y)
 mat.makeBasis(X,Y,Z)
 }
 return mat.setPosition(.102*x,(y-1.312)*.102,(z+.039)*.102).invert()
 }
 let inv=[inverse(0,1.312,-.039),inverse(0,1.312,-.039),inverse(0,8.105,.479)]
 for(let s of [-1,1]){
 let b=[1.699*s,-1.948,-.022],e=[1.386*s,-1.331,1.985]
 inv.push(inverse(1.116*s,1.312,-.039,[.432*s,-4.234,.351],[0,0,1]),inverse(1.548*s,-2.922,.312,[.505*s,-4.525,-.126],[0,0,1]),inverse(2.053*s,-7.447,.186),
 inverse(1.913*s,6.048,.217,b,e),inverse(3.612*s,4.1,.195,e,b.map(x=>-x)),inverse(4.998*s,2.769,2.18,[.56*s,-1.05,1.13],[-.1*s,.86,1]))
 }
 const rig=articulate(g,bones,inv,border)
 m.userData.articulate=rig.update
 m.bind(new T.Skeleton(rig.bones,inv),new T.Matrix4());m.normalizeSkinWeights();return m
}
export function athlete(scene,id,name){
 let root=joint(scene),hip=joint(root),body=joint(hip),head=joint(body,0,.692,.053),
 skin=mat([0xb66b45,0x84462f,0xd78b5e,0x703821][id],{roughness:.43}),hair=mat([0x251713,0x160f0d,0x352018,0x17100e][id]),kit=uniform(id,name),
 short=mat(id<2?0x0b2033:0x211e35),trim=mat(id<2?0xd3ff28:0xffb636),white=mat(0xfff1d9)
 let bones=[hip,body,head],legs=[],arms=[]
 oval(hip,short,0,-.032,0,.204,.142,.147)
 contour(body,short,[[-.056,.202,.148],[.003,.198,.146],[.048,.172,.137],[.065,.157,.123],[.069,.11,.094]])
 contour(body,trim,[[.032,.185,.143],[.043,.178,.141]])
 const focus={value:new T.Vector4()},eyeSurface=eyeMaterial(focus,skin)
 for(let s of [-1,1]){
 let thigh=joint(hip,.108*s,0),knee=joint(thigh,0,-.446),foot=joint(knee,0,-.455)
 legs.push({thigh,knee,foot,s})
 contour(thigh,short,[[-.222,.109,.121],[-.202,.111,.124],[-.173,.114,.133],[-.103,.117,.142],[-.052,.113,.14],[.01,.099,.128],[.041,.081,.096],[.052,.035,.065]],32)
 contour(thigh,trim,[[-.219,.111,.123],[-.209,.112,.126]])
 let upper=joint(body,.208*s,.478,.021),elbow=joint(upper,0,-.275),hand=joint(elbow,0,-.281)
 arms.push({s,upper,elbow,hand});bones.push(thigh,knee,foot,upper,elbow,hand)
 if(s===1)contour(elbow,trim,[[-.264,.038,.039],[-.246,.04,.041]])
 if((id===1||id===2)&&s<0)contour(knee,white,[[-.415,.045,.052],[-.377,.047,.058]])
 const stripe=oval(thigh,trim,s*.111,-.13,0,.006,.079,.022)
 stripe.rotation.x=-.19;stripe.userData.stripe=true
 }
 // Keep the original unit sphere coordinates for the blink/iris shader.
 const eyes=new T.InstancedMesh(sphere,eyeSurface,2)
 for(let i=0;i<2;i++)eyes.setMatrixAt(i,new T.Matrix4().makeScale(.014,.0076,.0086).setPosition(i?.031:-.031,.04,.093))
 head.add(eyes)
 const skinned=anatomicalMesh(root,id,bones,skin,kit)
 const shadowPass=skinned.userData.shadowPass
 const face=expression(id,skin,focus,skinned)
 // Individual cuts with a tapered hairline and textured curls
 oval(head,hair,0,.052,-.028,.079,.093,.084)
 oval(head,hair,0,.085,-.018,.08,.071,.092)
 let cap=new T.SphereGeometry(1,30,19,0,2*PI,0,PI*.70)
 let verts=cap.attributes.position
 for(let i=0;i<verts.count;i++){
 let a=verts.getX(i),b=verts.getY(i),c=verts.getZ(i),f=.0025*(sin(i*73.51)+sin(i*11.62))
 let h=[.019,.005,.015,.029][id]
 verts.setXYZ(i,a*(.082+f),.067+b*(.079+h)+.05*c+.022*Math.abs(c),.002+c*(.105+f)-.011*b)
 }
 cap.computeVertexNormals();mesh(head,cap,hair)
 // All of these pieces use the same surface finish. Keep the eyes,
 // optional accessories and curls separate for expression and distance.
 const clothing=rigidClothing(skinned,bones,[short,trim,white,hair],legs)
 let curls
 {
 curls=new T.InstancedMesh(new T.IcosahedronGeometry(.011,1),hair,260)
 for(let i=0;i<260;i++){
 let a=i*2.39996,r=Math.sqrt(i/260),x=.077*r*sin(a),z=.098*r*cos(a)
 curls.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.077+Math.sqrt(1-r*r)*(id===0?.088:.105)+.59*z+.0035*sin(i*38.3),.003+z))
 }
 curls.visible=id===0||id===3;curls.castShadow=false;head.add(curls)
 }

 const beard=oval(head,hair,0,-.02,.059,.06,.032,.048)
 beard.visible=false
 const glasses=new T.Group();head.add(glasses);oval(glasses,short,0,.04,.108,.021,.005,.004)
 for(const s of [-1,1]) oval(glasses,short,.033*s,.04,.101,.037,.019,.012)
 joinFixed(glasses.children.slice())
 glasses.visible=false
 
 let salute=0,details=true,hasCurls=id===0||id===3
 const simpleHair=new T.IcosahedronGeometry(.011,0),fullHair=curls.geometry
 function detail(low,simple=false){
 curls.geometry=simple?simpleHair:fullHair
 if(details===!low)return
 details=!low
 eyes.visible=details
 clothing.detail(details)
 curls.visible=hasCurls&&details
 skinned.userData.detail(low)
 }
 const gear=contour(arms[0].elbow,white,[[-.249,.04,.04],[-.185,.045,.046]])
 gear.visible=false
 function customize(a){
 name=a.alias||a.name
 skin.color.set([0xb66b45,0x84462f,0xd78b5e,0x542b1c,0xe4a879][a.tone])
 hair.color.set([0x211614,0x47251a,0xb4853d,0xd4cbc1][a.color])
 hasCurls=!!a.curls;curls.visible=hasCurls&&details;beard.visible=!!a.beard;glasses.visible=a.gear===1;gear.visible=a.gear===2
 skin.userData.ink.value=+a.ink
 root.scale.set((a.left?-1:1)*[1,.91,1.12][a.build],a.cm/180,1)
 kit.map.dispose();kit.map=uniform(id,name,a.kit,a.suit===2).map
 if(a.left){kit.map.repeat.x=-1;kit.map.offset.x=1}
 kit.needsUpdate=true
 kit.color.copy(a.suit===2?skin.color:new T.Color(0xffffff))
 kit.userData.fabric.value=a.suit===2?0:1
 short.color.set([0x0b2033,0x19396d,0x43162f,0x311b54,0x12412c,0x3d233c][a.kit])
 const ratio=a.suit===1?.64:a.suit===2?.33:1
 clothing.fit(ratio)
 salute=a.cheer
 }
 const steps=footPlant(hip,root,legs)
 const ramp=(a,b,t)=>smooth((t-a)/(b-a))
 const legsDown=(n)=>footAttack(n)?.42:n===9?.375:n===16?.285:.34
 const oldHip=vec(),old=bones.map(b=>b.quaternion.clone())
 const lastHip=vec(),entryVelocity=vec(),held=vec()
 const lastRotation=bones.map(()=>new T.Quaternion())
 const momentum=bones.map(()=>new T.Quaternion()),drift=new T.Quaternion()
 const rhythm=[1.01,.93,1.07,.97][id],stance=[.94,1.08,.99,1.12][id]
 const trailing=bones.map(b=>arms.some(a=>b===a.hand||b===a.elbow))
 const flightLegs=legs.map(()=>new T.Quaternion())
 const invHip=new T.Quaternion(),targetLeg=new T.Quaternion()
 const entryHip=vec(),bankAxis=vec(0,0,1),bank=new T.Quaternion()
 let prevTime=-5,previous=-1,entered=0,span=0
 let supportL=1,supportR=1,fromL=1,fromR=1
 let lateralFlow=0,forwardFlow=0,armLoad=0,settling=0,workload=0,breathClock=0,prevDelta=0
 let recoil=0,lastPace=0,turnCarry=0
 function pose(time,speed,phase,type,t,look=0,side=0,win=0,live=false,travel=1,gaze=0,guard=0,brake=0,decoy=0,gather=0,cut=0,chest=0,special=0,strikePower=0,wing=1,blockDrop=0,blockLean=0,pace=0,contactOnly=false){
 // t is relative to ball impact in seconds
 const variant=(id%2?1:-1)
 const yawSide=side*(root.scale.x<0?-1:1)
 side=yawSide
 cut*=root.scale.x<0?-1:1
 // Smooth the local direction through reversals. At low speed the normalised
 // velocity can reverse in a single step even while the feet are still planted.
 const dt=live&&time>prevTime&&time-prevTime<.12?time-prevTime:0
 const response=dt?1-Math.exp(-dt*16):1
 if(live){
  // Keep a little of the previous stride on braking and reversals.
  // All displacement here is local to the pose, never to the game target.
  const pace=clamp(speed/5.6)
  recoil=dt?clamp(recoil*Math.exp(-dt*8)+Math.max(0,lastPace-pace)*1.45):0
  lastPace=pace
  turnCarry=dt?mix(turnCarry,armLoad,1-Math.exp(-dt*8)):0
  workload=dt?mix(workload,Math.max(pace,guard*.42),1-Math.exp(-dt*(pace>workload?.79:.28))):0
  breathClock=dt?breathClock+dt*rhythm*(2.8+workload*2.55):time*rhythm*2.8+id
  lateralFlow=mix(lateralFlow,side,response)
  forwardFlow=mix(forwardFlow,travel,response)
  side=lateralFlow;travel=forwardFlow
  armLoad=mix(armLoad,cut,dt?1-Math.exp(-dt*11):1)
  settling=mix(settling,brake,dt?1-Math.exp(-dt*14):1)
 }
 gaze*=root.scale.x<0?-1:1
 const effort=type<0?0:ramp(-.34,-.052,t)*(1-ramp(.045,.45,t))
 const breath=sin(live?breathClock:time*rhythm*2.8+id)
 if(!contactOnly)face.act(time,gaze,look,win,effort,guard,live?workload:clamp(speed/5),dt)
 // Identical wind-up for the driven header and disguised short tip.
 if(special)type=special===4?EAGLE:special===2?5:9
 const style=type,land=legsDown(style),air=type===5||type===6||type>=8
 // Start aerial gestures from the current stride, including lateral cuts.
 if(air)type=-1
 let loss=max(0,-win);win=max(0,win)
 const dive=type===7,serve=type===0
 let w=type<0?0:smooth(1+t/.36)*smooth(1-t/.43),u=sin(phase),v=cos(phase),q,idle=sin(time*2.34*rhythm+id*2)
 if(dive)w=ramp(-.44,-.045,t)*(1-ramp(.38,.87,t))
 q=clamp(speed/5)*(1-w)
 let crouch=Math.exp(-(((t+.19)/.112)**2))+.46*Math.exp(-(((t-.25)/.11)**2))
 if(type<0||serve||type===2)crouch=0
 const lateral=Math.abs(side),backpedal=clamp(-travel)
 const push=(1-w)*cut
 const turnLoad=push*(1-w)*(.4+.6*q)
 const counterStep=(live?armLoad:cut)*(1-w)*(1-win)
 const stop=live?(settling-brake)*(1-w):0
 const relaxed=(1-w)*(1-win)*(1-loss)
 const resting=relaxed*(1-q)
 const weight=sin(time*1.84*rhythm+id*2.11)+.23*sin(time*3.14+id)
 const search=sin(time*6.31*rhythm+.7*id)
 const read=resting*guard
 const waiting=resting*(1-guard)*(1-gather)
 // Brief kit adjustment when waiting, with each athlete on a different
 // beat. Fade out as soon as the legs load or a ball comes within reach.
 const pause=(time*rhythm+4.7*id)%13.7
 const adjust=waiting*ramp(8.1,8.47,pause)*(1-ramp(8.72,9.21,pause))
 const decel=live?recoil*relaxed:0
 const change=live?(armLoad-turnCarry)*relaxed:0
 const sway=resting*weight*(.036-.014*guard)+read*.036*search
 let load=(1-w)*(guard*.44+brake*.46+gather*.59+.32*Math.abs(push)+q*(.24*lateral+.13*backpedal))*(1-win)
 crouch+=load
 crouch+=.53*decel+.27*Math.abs(change)+read*(.09+.104*search*search)
 let base=.866+.009*idle+q*(.003-.039*cos(phase*2))-.13*crouch+.062*w+.046*win+.067*win*max(0,sin(11*time+id))-.034*loss
 let extend=ramp(-.255,.042,t),plant=ramp(.088,.39,t),rise=ramp(.34,.84,t)
 if(dive)base=mix(base,.505-.012*ramp(-.065,.085,t)+.18*rise,w)
 hip.position.set((.033*u*q-.037*side*q+.022*idle*guard)*(1-w)+.036*push+.018*counterStep,base-.032*stop,-.055*brake*(1-w))
 hip.position.x+=sway+.033*change+.018*q*v*lateral
 hip.position.y+=resting*(.009*breath-.012*weight*weight)+read*.012*search
 hip.position.z+=.016*resting*idle-.047*decel
 let lean=.19+.23*q*travel+.024*idle-.23*win
 lean+=(1-w)*.015*sin(time*1.75+id)
 let angle=[.11,-.48+.36*sin(8*t),-.14,-.15,-.16][type]||0
 if(dive)angle=.19-.32*extend+.48*plant
 hip.rotation.set(.048*v*q, .15*u*q+(dive?-.11:.14)*w,.059*q*v-.068*push)
 hip.rotation.y+=.12*sway+.066*idle*resting+.09*change
 hip.rotation.z+=.46*sway-.04*change
 lean+=.075*loss+.08*brake
 body.rotation.set(mix(lean,angle,w)+.34*crouch*(dive?0:1),-.265*sin(phase-.32)*q+.16*gaze*(1-w)+(dive?.44-.22*plant:0)*w,-.135*side*q-.083*push+(dive?.115:(type===3||type===4)?.17:0)*w-.06*win*idle)
 head.rotation.set(-.08-.18*q-.32*look*(1-w)+.4*loss-.19*win+w*(dive?.41-.5*plant:type===1?.19:0),.096*q*u-(dive?.22*w:0)+.71*gaze*(1-w)+.18*loss*idle,-.07*side*q+.093*push)
 // The hips lead a lateral push. The rib cage counters the turn and
 // the trailing arm follows a fraction of a stride later.
 body.rotation.x+=.033*sin(phase*2-.36)*q
 body.rotation.y-=.105*turnLoad+.072*counterStep
 body.rotation.z+=.073*turnLoad-.054*counterStep
 body.rotation.x+=.12*stop
 head.rotation.z-=.055*turnLoad-.038*counterStep
 head.rotation.x-=.082*stop
 body.rotation.y+=variant*.038*(1-w)*idle+decoy*.41;head.rotation.y+=decoy*.48
 body.rotation.x+=relaxed*(-.037*breath+.062*guard)+.086*decel-.065*loss
 body.rotation.y-=.114*resting*weight+.124*change
 body.rotation.z+=-.91*sway-.088*change+.068*decel*side
 head.rotation.x+=.034*relaxed*breath-.067*decel-.103*guard*relaxed+.121*win
 head.rotation.y+=.058*weight*resting+.058*change+.108*loss*variant
 head.rotation.z+=.37*sway+.037*read*search+.045*win*variant
 head.rotation.x+=.21*adjust
 for(let {s,thigh,knee,foot} of legs){
 // Elliptical swing, followed by a stance phase with the foot moving against travel.
 let swing=q*s*u,raised=q*max(0,s*v)**1.32
 const footLead=1-.29*lateral
 const retract=max(0,s*v)*max(0,-s*u)*q
 const stride=swing*side
 // Shorten the closing step so the ankles do not cross on a shuffle.
 const closing=stride*s<0
 let spread=s*(.109+.079*load)*mix(1,stance,relaxed)+(closing?.198:.298)*stride
 let h=min(.894,base-.07-(.113+.102*q)*raised-.156*retract),z=.054*s+.358*swing*travel*footLead-.14*retract*travel
 h+=.039*raised*lateral
 z+=.058*s*q*lateral+.046*stride
 let bend=acos(Math.min(.997,Math.hypot(h,z,spread)/.901)),a=-Math.atan2(z,h)-bend,b=bend*2,roll=Math.atan2(spread,h),yaw=.09*s,ankle=-a-b+.56*raised
 if(!air&&!dive){ankle-=.046*q*v}
 if(dive){
 // The trailing knee drops to the sand. The other instep lifts the ball.
 let kick=s>0,load=ramp(-.46,-.04,t),push=ramp(.32,.85,t)
 let forward=kick?.27+.603*extend-.45*plant-.35*push:-.09-.31*load+.33*push
 let tuck=ramp(.26,.54,t),toeOff=ramp(.54,.82,t)
 let high=kick?.077+.236*extend-.235*plant:.08+.032*load-.034*push+.128*tuck*(1-toeOff)
 let out=kick?.125:.085
 let down=(base-high)/cos(out)
 let length=min(.9005,Math.hypot(forward,down))
 let kneeAngle=acos(max(-1,min(1,(length*length-.446**2-.455**2)/(2*.446*.455))))
 let hipAngle=-Math.atan2(forward,down)-Math.atan2(.455*sin(kneeAngle),.446+.455*cos(kneeAngle))
 let pitch=kick?-.18*(extend-plant):2.94*load-1.43*tuck-1.51*toeOff
 a=mix(a,hipAngle,w);b=mix(b,kneeAngle,w)
 roll=mix(roll,s*out,w);yaw=mix(yaw,kick?.13:-.07,w)
 ankle=mix(ankle,pitch-hipAngle-kneeAngle,w)
 }else if(s<0&&(type===3||type===4)){
 a=mix(a,(type===3?-1.77:-1.23)-.37*sin(8*t),w)
 b=mix(b,(type===3?1.72:.61)+.68*smooth(-t*7),w)
 yaw-=w*(type===4?.35:.13);ankle=mix(ankle,type===4?-.16:.34,w);roll-=w*.09
 }else if(type===1)roll*=1-.55*w
 thigh.rotation.set(a,yaw,roll,'YZX');knee.rotation.x=b;foot.rotation.set(ankle,type===4&&s<0?-1.0*w:dive&&s>0?.36*w:0,0)
 }
 for(let {s,upper,elbow,hand} of arms){
 let a=.29+.54*gather+.91*sin(phase-.24)*s*q*travel+.34*crouch+.16*loss,b=-1.01-.47*q-.11*idle,d=.36+.065*idle+.23*Math.abs(side*q)
 a=mix(a,dive?(s<0?-.77+.4*plant:1.1-.59*plant):type===2?.48:type===1?.76:.21+s*.47,w)
 b=mix(b,dive?(s<0?-.5:-2.05):type===1?-1.59:type===2?-.61:-.64,w)
 d=mix(d,dive?(s<0?1.08:.46):type===1?.48:type===2?.75:1.04,w)
 // Clear the incoming ball before opening into the contact pose.
 let clear=type>=1&&type<=4?ramp(-.35,-.115,t)*(1-ramp(.155,.405,t)):0
 if(clear){
 let low=type===3||type===4,open=type===4&&s<0
 a=mix(a,open?.94:low?(s<0?.59:.38):type===1?.92:.48,clear)
 b=mix(b,open?-1.13:low?-.38:type===1?-1.03:-.61,clear)
 d=mix(d,open?.105:low?(s<0?1.15:.8):type===1?.64:.69,clear)
 }
 const swing=s*q*sin(phase-.62)*travel
 const trail=sin(time*2.34*rhythm+id*2-.43*s)
 a+=relaxed*(.138*s*weight+.065*trail-.162*guard+.11*s*side*q)+.2*s*change
 b+=relaxed*(.254-.24*guard-.165*q-.108*s*trail)-.28*decel
 d+=relaxed*(.115*guard+.082*trail-.064*s*weight)+.128*decel
 a+=.12*turnLoad*s+.21*counterStep*s+.14*stop
 b+=.185*swing-.12*Math.abs(counterStep)
 d+=.24*load+.085*s*q*v-.17*s*push+.087*max(0,-s*turnLoad)
 const cheer=salute===1?s>0:salute===2?false:id%2===0||s>0
 upper.rotation.set(a-.12*win+.11*loss,-.12*q*s+.115*s*resting*trail,s*mix(d,cheer?2.46+.19*sin(time*8*rhythm+.6*s):.61,win),'ZXY')
 elbow.rotation.x=mix(b,cheer?-.54-.27*trail:-1.54,win)*(1-.59*loss)
 hand.rotation.set(.13*v*q+.16*sin(phase-.93)*s*q*travel+.095*trail*resting,.1*q*s+.136*resting*idle,s*(.13+.14*w+.12*sin(time*11+id)*win+.113*read*trail))
 if(adjust&&s===variant){
  upper.rotation.set(mix(upper.rotation.x,.23,adjust),mix(upper.rotation.y,-s*.78,adjust),s*mix(s*upper.rotation.z,.09,adjust),'ZXY')
  elbow.rotation.x=mix(elbow.rotation.x,-1.28+.097*sin(pause*18),adjust)
  hand.rotation.y-=s*.46*adjust
 }
 }

 if(air)w=airborne(style,t,land,hip,body,head,arms,legs,variant,decoy)
 if(serve){
  if(!hasMotion(style))capturedPose(style,t,w,body,arms,legs,chest)
  drivenServe(t,hip,body,head,arms,legs,time)
  const approach=1-ramp(-.47,-.095,t)
  body.rotation.y+=variant*.081*approach
  head.rotation.y-=variant*.066*approach
  for(const {upper,s} of arms)upper.rotation.z+=s*approach*(stance-1)*1.03
 }
 if(style===2)receiveHeader(t,hip,body,head,arms,legs,pace)
 if(hasMotion(style))motionOverlay(style,t,body,head,arms,legs,w)
 else if(!serve&&style!==EAGLE)capturedPose(style,t,w,body,arms,legs,chest)
 if(style===1)chestPass(t,body,head,arms)
 if(style===4)insideFoot(t,hip,body,head,arms,legs[0])
 if(style>=1&&style<=4){
  // A receiver plants first, follows the ball through the touch, then
  // lets the arms drop one after the other. Zero at the calibrated contact.
  const load=ramp(-.39,-.181,t)*(1-ramp(-.181,-.018,t))
  const yieldBall=ramp(.015,.115,t)*(1-ramp(.115,.338,t))
  const rise=ramp(.074,.208,t)*(1-ramp(.208,.456,t))
  const direction=style>=3?1:variant
  hip.position.x+=direction*(.033*load-.027*rise)
  hip.position.y-=.039*load+.024*yieldBall
  hip.rotation.y+=direction*(.105*load-.116*rise)
  body.rotation.x+=.089*load-.057*yieldBall+.084*rise
  body.rotation.y+=direction*(-.182*load+.19*rise)
  head.rotation.x-=.078*load+.069*rise
  for(const {upper,elbow,hand,s} of arms){
   const delay=s===direction?.048:0
   const settle=ramp(.044+delay,.211+delay,t)*(1-ramp(.211+delay,.493+delay,t))
   upper.rotation.x+=.2*s*direction*load-.23*settle
   upper.rotation.z-=s*(.16*load+.23*settle)
   elbow.rotation.x-=.26*settle+.147*load
   hand.rotation.x+=.14*settle
  }
 }
 if(air&&!footAttack(style)){
  const absorb=ramp(land-.046,land+.058,t)*(1-ramp(land+.058,land+.257,t))
  hip.position.y-=.036*absorb
  body.rotation.x+=.098*absorb
  head.rotation.x-=.077*absorb
 }
 if(style===10||style===12)angledHeader(style,t,wing,hip,body,head,arms,legs)
 if(style===8||special===3)softTip(t,hip,body,head,arms,legs)
 if(dive){
  // Let the chest and arms travel beyond the planted knee, then push up.
  const slide=ramp(.009,.176,t)*(1-ramp(.176,.517,t))
  body.rotation.x+=.146*slide
  body.rotation.y-=.153*slide
  head.rotation.x-=.246*slide
  for(const {s,upper,elbow} of arms){
   upper.rotation.x+=s*.32*slide
   upper.rotation.z-=s*.195*slide
   elbow.rotation.x-=.204*slide
  }
 }
 if(special){
 const eagle=special===4,kick=special===2||eagle
 const rise=ramp(kick?-.38:-.35,0,t)*(1-ramp(0,kick?.405:.357,t))
 const snap=ramp(-.082,.055,t)*(1-ramp(.075,.29,t))
 hip.position.y+=(eagle?.32:kick?.295:.265)*rise
 if(kick){
 // Load the kicking leg before extending it through the ball.
 const load=ramp(-.29,-.15,t)*(1-ramp(-.15,-.012,t))
 legs[0].knee.rotation.x+=.32*load
 legs[0].thigh.rotation.x+=(eagle?-1:1)*(.08*load+.125*snap)
 legs[0].foot.rotation.x-=.12*snap
 body.rotation.y+=.13*rise-.21*snap
 }else{
 const drive=special===1
 body.rotation.x+=-.145*rise+(drive?.38:.075)*snap
 head.rotation.x+=(drive?.24:-.095)*snap
 for(const {upper} of arms)upper.rotation.x+=.25*snap
 }
 }
 if(strikePower>0&&!special&&air){
 // Extra wind-up and follow-through vanish at contact. Only the vertical
 // boost changes the forehead or foot offset used by the interception plan.
 const rise=ramp(-.31,0,t)*(1-ramp(0,.32,t))
 const snap=strikePower*(t<0?-.16*ramp(-.22,-.09,t)*(1-ramp(-.09,0,t)):.27*ramp(0,.068,t)*(1-ramp(.068,.26,t)))
 hip.position.y+=.118*strikePower*rise
 if(footAttack(style)){
 const leg=legs[0]
 leg.knee.rotation.x+=1.55*Math.max(0,-snap)
 leg.thigh.rotation.x+=snap*(style===EAGLE?-.27:.27)
 leg.foot.rotation.x+=snap*.28
 body.rotation.y-=snap*.64
 }else{
 body.rotation.x+=snap
 head.rotation.x+=snap*.64
 for(const {upper} of arms)upper.rotation.x+=snap*.78
 }
 }
 if(style===5&&(blockDrop||blockLean)){
 const reach=ramp(-.32,-.035,t)*(1-ramp(.025,.34,t))
 const tilt=blockLean*Math.cos(root.rotation.y)*reach/root.scale.x
 hip.position.y-=blockDrop*reach
 hip.position.x+=tilt*.27
 hip.quaternion.premultiply(bank.setFromAxisAngle(bankAxis,-tilt*.65))
 }
 if(footAttack(style))sharkLanding(t,hip,body,head,arms)
 const pivotYaw=style===EAGLE?eagleTurn(t,hip,body,head,legs):0
 // A late command can begin halfway through a jump. Crossfade from the
 // current stride, finishing before contact even on a short approach.
 let transition=1
 if(live){
 const delta=time-prevTime,continuous=delta>0&&delta<.12
 const key=t>1.05?-1:style
 if(!continuous)span=0
 else if(key!==previous){
 span=key<0?.14:min(air?.255:dive?.13:.108,max(0,-t-(air?.008:.024)))
 entered=prevTime
 if(span){
 entryHip.copy(oldHip)
 // Carry the incoming linear and angular velocity across a gesture switch.
 // Cap the prediction on late commands and decay it before contact.
 entryVelocity.copy(oldHip).sub(lastHip).clampLength(0,.034)
 for(let i=0;i<bones.length;i++){
  momentum[i].copy(lastRotation[i]).invert().multiply(old[i])
 }
 fromL=supportL;fromR=supportR
 }
 }
 if(span){
 const progress=clamp((time-entered)/span)
 // With a late take-off use a longer constant-speed middle section.
 // The quadratic ends meet the middle with the same slope.
 transition=air&&key>=0?(progress<.2?3.125*progress**2:progress>.8?1-3.125*(1-progress)**2:(progress-.1)*1.25):smooth(progress)
 if(transition===1)span=0
 }
 const precision=style<0?0:1-ramp(.015,.145,Math.abs(t))
 // Accelerate into the new pose instead of interpolating from a fixed
 // orientation, which can flip at 180 degrees during an arm swing.
 const rate=span?(air?10+15*smooth((time-entered)/.13):8+20*smooth((time-entered)/min(.105,span))):28
 const blend=continuous?1-Math.exp(-delta*(rate+(air?172:96)*precision*(span?transition:1))):1
 const follow=1-Math.pow(1-blend,.74+.26*precision)
 const carry=span&&prevDelta>0?min(1.6,(time-entered)/prevDelta)*Math.exp(-(time-entered)*25)*(1-transition)*(1-precision):0
 for(let i=0;i<bones.length;i++){
 const q=bones[i].quaternion
 lastRotation[i].copy(continuous?old[i]:q)
 if(carry)old[i].multiply(drift.identity().slerp(momentum[i],carry*.45))
 // Allow the hands to follow the shoulders on the way back to defence.
 // Keep the high precision window on both sides of the strike.
 old[i].slerp(q,trailing[i]?follow:blend)
 q.copy(old[i])
 }
 lastHip.copy(continuous?oldHip:hip.position)
 if(span)hip.position.lerp(held.copy(entryHip).addScaledVector(entryVelocity,carry),1-transition)
 oldHip.lerp(hip.position,span&&air?1:blend);hip.position.copy(oldHip)
 prevDelta=continuous?delta:0
 prevTime=time;previous=key
 }
 // Transfer weight with the pose instead of dropping the foot constraint
 // the instant a late jump or slide is requested.
 if(air||live||style===4){
 const kick=footAttack(style)
 const ground=dive?1-ramp(-.5,-.39,t)+ramp(.78,.92,t):serve?1-ramp(-.36,-.245,t)+ramp(.304,.347,t):type===3||type===4?1-ramp(-.39,-.27,t)+ramp(.32,.5,t):1
 const left=!air?ground:kick?1-ramp(-.388,-.322,t)+ramp(.59,.71,t):1-ramp(-land+.012,-land+.078,t)+ramp(land-.012,land+.102,t)
 const right=!air?(serve?1-ramp(-.52,-.39,t)+ramp(.35,.48,t):type===4?1:ground):kick?1-ramp(-.5,-.405,t)+ramp(.53,.65,t):1-ramp(-land+.005,-land+.058,t)+ramp(land+.019,land+.132,t)
 const transfer=air&&t<0?min(1,transition*2.5):transition
 supportL=mix(fromL,left,transfer)
 supportR=mix(fromR,right,transfer)
 const landing=serve?ramp(.29,.31,t)*(1-ramp(.546,.61,t)):0
 steps.plant(time,speed,phase,side,travel,supportL,brake,supportR,t>.5?pivotYaw:0,landing)
 if(serve&&live){
  serveSupport(t,hip,legs[1],transition*(1-ramp(.293,.443,t)))
  serveKick(t,hip,legs[0],transition*(1-ramp(-.128,-.055,t)))
 }
 }
 // A fast pelvic turn and a thigh swing can add up to an implausibly fast
 // kick. Measure both together after foot planting, only during take-off.
 if(live){
  const lifting=dt&&footAttack(style)&&t<-.062&&supportL<.8&&supportR<.8
  if(lifting)invHip.copy(hip.quaternion).invert()
  for(let i=0;i<legs.length;i++){
   const current=legs[i].thigh.quaternion,prior=flightLegs[i]
   targetLeg.multiplyQuaternions(hip.quaternion,current)
   if(lifting){
    const amount=ramp(-.16,-.062,t)
    prior.slerp(targetLeg,1-Math.exp(-dt*(72+140*amount))).slerp(targetLeg,amount)
    current.multiplyQuaternions(invHip,prior)
   }else prior.copy(targetLeg)
  }
 }
 }
 // Preserve the planted feet at impact, including the supporting leg
 // of the inside-foot pass.
 const planted=legs.flatMap(l=>[l.thigh,l.knee,l.foot])
 const plantedQ=planted.map(b=>b.quaternion.clone())
 function impactPose(time,phase,shot,special,drive,wing){
 const first=shot===1||shot===2?0:shot===4?3:planted.length
 for(let i=first;i<planted.length;i++)plantedQ[i].copy(planted[i].quaternion)
 pose(time,0,phase,shot,0,.5,0,0,false,1,0,0,0,0,0,0,0,special,drive,wing,0,0,0,true)
 for(let i=first;i<planted.length;i++)planted[i].quaternion.copy(plantedQ[i])
 }
 function contact(type){
 // Ball centre against the inside of the foot on the skinned model.
 if(type===0)return legs[0].foot.localToWorld(vec(.12,.027,.152))
 if(type===EAGLE)return legs[0].foot.localToWorld(vec(-.162,-.027,.107))
 if(type===12)type=8
 if(type>=13&&type<=15)type=5
 if(type===16)return body.localToWorld(vec(-.188,.594,.121))
 let ref=type===7?legs[1].foot:type===1?body:type===3?legs[0].thigh:type===4||type===5?legs[0].foot:head
 let pt=[null,[0,.42,.25],[0,.145,.166],[.02,-.315,.207],[.155,.036,.104],[0,-.18,.073],[0,.155,.182],[-.014,.097,.145],[0,.164,.175],[0,.156,.183],[0,.156,.183],[0,.156,.183]][type]
 return ref.localToWorld(new T.Vector3(...pt))
 }
 function rename(label){
 if(label===name)return
 name=label;kit.map.dispose();kit.map=uniform(id,name).map;kit.needsUpdate=true
 }
 function armPoints(){
 return arms.map(({upper,elbow,hand})=>[upper.getWorldPosition(vec()),elbow.getWorldPosition(vec()),hand.getWorldPosition(vec()),hand.localToWorld(vec(0,-.165,0))])
 }
 const joints=[root,...bones]
 // The low-power renderer uses these same joints, including replay poses.
 const silhouette=[[hip,head,.34]]
 for(let i=0;i<2;i++){
  const {thigh,knee,foot}=legs[i],{upper,elbow,hand}=arms[i]
  silhouette.push([thigh,knee,.18],[knee,foot,.12],[upper,elbow,.13],[elbow,hand,.105])
 }
 const projected=new T.Vector3()
 function castOnSand(ctx,dx,dz,origin){
  function project(joint){
   joint.getWorldPosition(projected).sub(origin)
   projected.x-=projected.y*dx;projected.z-=projected.y*dz
  }
  ctx.clearRect(-3,-3,6,6)
  ctx.lineCap='round';ctx.strokeStyle='white'
  for(const [a,b,width] of silhouette){
   ctx.beginPath();ctx.lineWidth=width
   project(a);ctx.moveTo(projected.x,projected.z)
   project(b);ctx.lineTo(projected.x,projected.z)
   ctx.stroke()
  }
 }
 function snapshot(data=new Float32Array(6+joints.length*4)){
 root.position.toArray(data);hip.position.toArray(data,3)
 joints.forEach((j,i)=>j.quaternion.toArray(data,6+i*4))
 return data
 }
 const qa=new T.Quaternion(),playTarget=vec()
 function playback(a,b,f){
 root.position.fromArray(a).lerp(playTarget.fromArray(b),f)
 hip.position.fromArray(a,3).lerp(playTarget.fromArray(b,3),f)
 joints.forEach((j,i)=>j.quaternion.fromArray(a,6+i*4).normalize().slerp(qa.fromArray(b,6+i*4).normalize(),f))
 }
 function articulatePose(shadowsDisabled){
  skinned.userData.articulate()
  // A shadow pass can mark the skeleton current for the next render.
  // Refresh it when that pass disappears, keeping hair and skin aligned.
  if(shadowsDisabled){
   root.updateMatrixWorld(true)
   skinned.skeleton.update()
  }
 }
 return {root,detail,shadowPass,face,articulate:articulatePose,castOnSand,hipAt:(out=vec())=>hip.getWorldPosition(out),reset(){steps.reset();prevTime=-5},customize,pose,impactPose,contact,snapshot,playback,rename,legsDown,armPoints,kneeAt:()=>legs[0].knee.localToWorld(vec(0,0,0)),footAt:(i,out=vec())=>legs[i].foot.localToWorld(out.set(0,-.068,.076))}
}
