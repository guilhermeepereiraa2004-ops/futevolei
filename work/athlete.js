import {EAGLE,footAttack} from './attacks.js'
import {eagleTurn,sharkLanding,angledHeader,chestPass,insideFoot,softTip} from './gestures.js'
import {airborne} from './aerial.js'
import {footPlant} from './stride.js'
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
 if(face)x*=1.045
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
 let q=smooth((y+7.25)*1.5)*((.22+.04*(id%2))+.064*cos(3.9*(y+5.9))+.08*smooth((y+3.3)*2))
 q=mix(-.115,q,smooth((-y-.92)/1.26));x+=(x-Math.sign(x)*(1.11-(y-1.31)*.108))*q;z+=(z-.17)*q
 }else if(y>1.5&&y<6.7&&a>2.05){
 let q=smooth((a-2.05)*2)*smooth((4.95-a)*1.4)
 z+=(z-.2-Math.max(0,a-3.6)*1.42)*(.19+.073*cos(y*5))*q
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
 g.setIndex([...surface,...jersey]);g.computeVertexNormals()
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
 // Bind-space details follow the deformation of the skin during the kick.
 skin.userData.ink={value:id===0||id===3?1:0}
 skin.onBeforeCompile=shader=>{
 shader.uniforms.ink=skin.userData.ink
 const vary='varying vec3 restPt;\n'
 shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPt=position;')
 shader.fragmentShader='uniform float ink;'+vary+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=restPt;
 vec3 cell=fract(floor(p*520.)*vec3(.1031,.11369,.13787));
 cell+=dot(cell,cell.yzx+19.19);
 float grit=fract((cell.x+cell.y)*cell.z);
 float sand=(1.-smoothstep(-.925,-.705,p.y))+.46*(1.-smoothstep(.0,.095,abs(p.y+.433)));
 diffuseColor.rgb*=.954+.085*grit;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.49,.25),.63*smoothstep(.963,1.,grit+sand*.046)*sand);
 if(p.y>.59&&p.z>.127){
 vec2 f=vec2(abs(p.x),p.y)/.102+vec2(0.,1.312);
 float lip=f.y-7.808-.011*smoothstep(.09,.31,f.x)+.007*exp(-pow(f.x*13.,2.));
 float edge=1.-smoothstep(.225,.305,f.x);
 float line=(1.-smoothstep(.005,.024,abs(lip)))*edge;
 float mouth=(1.-smoothstep(.046,.089,abs(lip)+f.x*f.x*.81))*edge;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.87,.52,.55),mouth);
 diffuseColor.rgb*=1.-.84*line;
 float nostril=length((f-vec2(.104,7.989))*vec2(1.,1.86));
 diffuseColor.rgb*=.38+.62*smoothstep(.016,.061,nostril);
 float arch=f.y-8.632-.044*sin((f.x-.15)*8.4);
 float brow=(1.-smoothstep(.022,.046,abs(arch)+.025*smoothstep(.39,.59,f.x)))*smoothstep(.096,.18,f.x)*(1.-smoothstep(.48,.595,f.x));
 diffuseColor.rgb*=1.-brow*(.77+.15*grit);
 float lid=length((f-vec2(.322,8.492))*vec2(.87,2.55));
 diffuseColor.rgb*=.56+.44*smoothstep(.098,.172,lid);
 }
 float h=dot(p.xy-vec2(.31,.345),vec2(.642,-.767));
 if(ink>.5&&p.x>.239&&h>-.018&&h<.065){
 float wave=.006*sin(p.z*110.)+.003*cos(p.z*220.);
 if(h<-.009||h>.055||abs(h-.022-wave)<.012)diffuseColor.rgb*=vec3(.18,.31,.34);
 }`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(.47+.054*sin(p.x*79.+p.y*23.)-.096*grit-.12*smoothstep(.955,.994,grit)+.4*sand,.24,.87);`)
 }
 skin.customProgramCacheKey=()=>id===0||id===3?'band':'bare'
 skin.vertexColors=true;skin.side=kit.side=T.DoubleSide
 let m=new T.SkinnedMesh(g,[skin,kit]);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false
 root.add(m)
 // Coarse topology for more distant players. Only merge nearby points with
 // the same dominant bone and surface so the shirt never bleeds into the arms.
 let coarse=null
 function lowMesh(){
 const remap=new Map(),groups=[],list=[]
 const cache=new Int32Array(attr.count*2).fill(-1)
 if(!topology)for(let group of g.groups){
 let start=list.length
 function index(i){
 const n=i+group.materialIndex*attr.count
 if(cache[n]>=0)return cache[n]
 const k=(((group.materialIndex*16+g.attributes.skinIndex.getX(i))*128+Math.round(attr.getX(i)*53))*128+Math.round(attr.getY(i)*53))*128+Math.round(attr.getZ(i)*53)
 if(!remap.has(k))remap.set(k,i)
 return cache[n]=remap.get(k)
 }
 for(let t=group.start;t<group.start+group.count;t+=3){
 const a=index(g.index.array[t]),b=index(g.index.array[t+1]),c=index(g.index.array[t+2])
 if(a!==b&&a!==c&&b!==c)list.push(a,b,c)
 }
 groups.push([start,list.length-start,group.materialIndex])
 }
 const h=new T.BufferGeometry()
 for(const k in g.attributes)h.setAttribute(k,g.attributes[k])
 topology??={list,groups};h.setIndex(topology.list);for(const r of topology.groups)h.addGroup(...r)
 return h
 }
 m.userData.detail=low=>{m.geometry=low?(coarse??=lowMesh()):g}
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
 m.bind(new T.Skeleton(bones,inv),new T.Matrix4());m.normalizeSkinWeights();return m
}
export function athlete(scene,id,name){
 let root=joint(scene),hip=joint(root),body=joint(hip),head=joint(body,0,.692,.053),
 skin=mat([0xb66b45,0x84462f,0xd78b5e,0x703821][id],{roughness:.43}),hair=mat([0x251713,0x160f0d,0x352018,0x17100e][id]),kit=uniform(id,name),
 short=mat(id<2?0x0b2033:0x211e35),trim=mat(id<2?0xd3ff28:0xffb636),white=mat(0xfff1d9)
 let bones=[hip,body,head],legs=[],arms=[]
 oval(hip,short,0,-.032,0,.204,.142,.147)
 contour(body,short,[[-.056,.202,.148],[.003,.198,.146],[.048,.172,.137],[.065,.157,.123],[.069,.11,.094]])
 contour(body,trim,[[.032,.185,.143],[.043,.178,.141]])
 const eyes=[],extras=[]
 let iris=mat(0x261711),pupil=mat(0x0f0b09)
 for(let s of [-1,1]){
 let thigh=joint(hip,.108*s,0),knee=joint(thigh,0,-.446),foot=joint(knee,0,-.455)
 legs.push({thigh,knee,foot,s})
 contour(thigh,short,[[-.222,.109,.121],[-.202,.111,.124],[-.173,.114,.133],[-.103,.117,.142],[-.052,.113,.14],[.01,.099,.128],[.041,.081,.096],[.052,.035,.065]],32)
 contour(thigh,trim,[[-.219,.111,.123],[-.209,.112,.126]])
 let upper=joint(body,.208*s,.478,.021),elbow=joint(upper,0,-.275),hand=joint(elbow,0,-.281)
 arms.push({s,upper,elbow,hand});bones.push(thigh,knee,foot,upper,elbow,hand)
 if(s===1)contour(elbow,trim,[[-.264,.038,.039],[-.246,.04,.041]])
 if((id===1||id===2)&&s<0)contour(knee,white,[[-.415,.045,.052],[-.377,.047,.058]])
 const eye=joint(head,s*.031,.04,.093)
 eyes.push(eye);extras.push(eye)
 oval(eye,mat(0xd5c3ae),0,0,0,.014,.0059,.0092)
 oval(eye,iris,0,0,.0074,.0055,.0049,.00195)
 oval(eye,pupil,0,0,.009,.0028,.0029,.0006)
 oval(eye,white,-.0016,.0019,.0098,.00072,.00072,.0005)
 }
 const skinned=anatomicalMesh(root,id,bones,skin,kit)
 // Individual cuts with a tapered hairline and textured curls
 oval(head,hair,0,.052,-.028,.079,.093,.084)
 oval(head,hair,0,.085,-.018,.08,.071,.092)
 let cap=new T.SphereGeometry(1,52,32,0,2*PI,0,PI*.70)
 let verts=cap.attributes.position
 for(let i=0;i<verts.count;i++){
 let a=verts.getX(i),b=verts.getY(i),c=verts.getZ(i),f=.0025*(sin(i*73.51)+sin(i*11.62))
 let h=[.019,.005,.015,.029][id]
 verts.setXYZ(i,a*(.082+f),.067+b*(.079+h)+.05*c+.022*Math.abs(c),.002+c*(.105+f)-.011*b)
 }
 cap.computeVertexNormals();mesh(head,cap,hair)
 let curls
 {
 curls=new T.InstancedMesh(new T.IcosahedronGeometry(.011,1),hair,260)
 for(let i=0;i<260;i++){
 let a=i*2.39996,r=Math.sqrt(i/260),x=.077*r*sin(a),z=.098*r*cos(a)
 curls.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.077+Math.sqrt(1-r*r)*(id===0?.088:.105)+.59*z+.0035*sin(i*38.3),.003+z))
 }
 curls.visible=id===0||id===3;curls.castShadow=true;head.add(curls)
 }

 const beard=oval(head,hair,0,-.02,.059,.06,.032,.048)
 beard.visible=false
 const glasses=new T.Group();head.add(glasses);oval(glasses,short,0,.04,.108,.021,.005,.004)
 for(const s of [-1,1]) oval(glasses,short,.033*s,.04,.101,.037,.019,.012)
 glasses.visible=false
 
 for(let s of [-1,1]){
 let strip=oval(legs[s>0?1:0].thigh,trim,s*.111,-.13,0,.006,.079,.022)
 strip.rotation.x=-.19;strip.userData.stripe=true
 extras.push(strip)
 }
 let salute=0,details=true,hasCurls=id===0||id===3
 function detail(low){
 if(details===!low)return
 details=!low
 for(const m of extras)m.visible=details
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
 short.color.set([0x0b2033,0x19396d,0x43162f,0x311b54,0x12412c,0x3d233c][a.kit])
 legs.forEach(({thigh})=>thigh.children.filter(c=>c.isMesh).forEach(m=>{const ratio=a.suit===1?.64:a.suit===2?.33:1;m.scale.y=ratio*(m.userData.stripe?.079:1);if(m.userData.stripe)m.position.y=-.13*ratio}))
 salute=a.cheer
 }
 const steps=footPlant(hip,root,legs)
 const ramp=(a,b,t)=>smooth((t-a)/(b-a))
 const legsDown=(n)=>footAttack(n)?.42:n===9?.375:n===16?.285:.34
 const oldHip=vec(),old=bones.map(b=>b.quaternion.clone())
 const entryHip=vec(),bankAxis=vec(0,0,1),bank=new T.Quaternion()
 let prevTime=-5,previous=-1,entered=0,span=0
 let supportL=1,supportR=1,fromL=1,fromR=1
 function pose(time,speed,phase,type,t,look=0,side=0,win=0,live=false,travel=1,gaze=0,guard=0,brake=0,decoy=0,gather=0,cut=0,chest=0,special=0,strikePower=0,wing=1,blockDrop=0,blockLean=0){
 // t is relative to ball impact in seconds
 const variant=(id%2?1:-1)
 const yawSide=side*(root.scale.x<0?-1:1)
 side=yawSide
 cut*=root.scale.x<0?-1:1
 for(const eye of eyes){
 eye.rotation.y=.31*gaze;eye.rotation.x=-.22*look
 eye.scale.y=1-.91*Math.exp(-((sin(time*.83+id*.92)*31)**2))
 }
 // Identical wind-up for the driven header and disguised short tip.
 if(special)type=special===4?EAGLE:special===2?5:9
 const style=type,land=legsDown(style),air=type===5||type===6||type>=8
 // Start aerial gestures from the current stride, including lateral cuts.
 if(air)type=-1
 let loss=max(0,-win);win=max(0,win)
 const dive=type===7,serve=type===0
 let w=type<0?0:smooth(1+t/.36)*smooth(1-t/.43),u=sin(phase),v=cos(phase),q,idle=sin(time*3+id*2)
 if(dive)w=ramp(-.44,-.045,t)*(1-ramp(.38,.87,t))
 q=clamp(speed/5)*(1-w)
 let crouch=Math.exp(-(((t+.19)/.112)**2))+.46*Math.exp(-(((t-.25)/.11)**2))
 if(type<0)crouch=0
 const lateral=Math.abs(side),backpedal=clamp(-travel)
 const push=(1-w)*cut
 const turnLoad=push*(1-w)*(.4+.6*q)
 let load=(1-w)*(guard*.44+brake*.46+gather*.59+.32*Math.abs(push)+q*(.24*lateral+.13*backpedal))*(1-win)
 crouch+=load
 let base=.866+.009*idle+q*(.003-.039*cos(phase*2))-.13*crouch+.062*w+.046*win+.067*win*max(0,sin(11*time+id))-.034*loss
 let extend=ramp(-.255,.042,t),plant=ramp(.088,.39,t),rise=ramp(.34,.84,t)
 if(dive)base=mix(base,.505-.012*ramp(-.065,.085,t)+.18*rise,w)
 hip.position.set((.033*u*q-.037*side*q+.022*idle*guard)*(1-w)+.036*push,base,-.055*brake*(1-w))
 let lean=.19+.23*q*travel+.024*idle-.23*win
 lean+=(1-w)*.015*sin(time*1.75+id)
 let angle=[.11,-.48+.36*sin(8*t),-.14+.46*sin(8*t),-.15,-.16][type]||0
 if(dive)angle=.19-.32*extend+.48*plant
 hip.rotation.set(.048*v*q, .15*u*q+(dive?-.11:.14)*w,.059*q*v-.068*push)
 lean+=.075*loss+.08*brake
 body.rotation.set(mix(lean,angle,w)+.34*crouch*(dive?0:1),-.265*sin(phase-.32)*q+.16*gaze*(1-w)+(dive?.44-.22*plant:0)*w,-.135*side*q-.083*push+(dive?.115:(type===3||type===4)?.17:0)*w-.06*win*idle)
 head.rotation.set(-.08-.18*q-.32*look*(1-w)+.4*loss-.19*win+w*(dive?.41-.5*plant:type===1?.19:0),.096*q*u-(dive?.22*w:0)+.71*gaze*(1-w)+.18*loss*idle,-.07*side*q+.093*push)
 // The hips lead a lateral push. The rib cage counters the turn and
 // the trailing arm follows a fraction of a stride later.
 body.rotation.x+=.033*sin(phase*2-.36)*q
 body.rotation.y-=.105*turnLoad
 body.rotation.z+=.073*turnLoad
 head.rotation.z-=.055*turnLoad
 body.rotation.y+=variant*.038*(1-w)*idle+decoy*.41;head.rotation.y+=decoy*.48
 for(let {s,thigh,knee,foot} of legs){
 // Elliptical swing, followed by a stance phase with the foot moving against travel.
 let swing=q*s*u,raised=q*max(0,s*v)**1.32
 const footLead=1-.29*lateral
 const retract=max(0,s*v)*max(0,-s*u)*q
 let spread=s*(.109+.079*load)+.32*swing*side
 let h=min(.894,base-.07-(.113+.102*q)*raised-.156*retract),z=.054*s+.358*swing*travel*footLead-.14*retract*travel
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
 }else if(s<0&&(serve||type===3||type===4)){
 a=mix(a,(serve?-.69:type===3?-1.77:-1.23)-(serve?.95:.37)*sin(8*t),w)
 b=mix(b,(serve?.32:type===3?1.72:.61)+.68*smooth(-t*7),w)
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
 a+=.12*turnLoad*s
 b+=.185*swing
 d+=.24*load+.085*s*q*v-.17*s*push+.087*max(0,-s*turnLoad)
 const cheer=salute===1?s>0:salute===2?false:id%2===0||s>0
 upper.rotation.set(a-.12*win,-.12*q*s,s*mix(d,cheer?2.52+.16*sin(time*11):.61,win),'ZXY')
 elbow.rotation.x=mix(b,cheer?-.42-.23*idle:-1.54,win)*(1-.59*loss)
 hand.rotation.set(.13*v*q+.16*sin(phase-.93)*s*q*travel,.1*q*s,s*(.13+.14*w+.12*sin(time*11+id)*win))
 }

 if(air)w=airborne(style,t,land,hip,body,head,arms,legs,variant,decoy)
 if(hasMotion(style))motionOverlay(style,t,body,head,arms,legs,w)
 else if(style!==EAGLE)capturedPose(style,t,w,body,arms,legs,chest)
 if(style===1)chestPass(t,body,head,arms)
 if(style===4)insideFoot(t,hip,body,head,arms,legs[0])
 if(style===10||style===12)angledHeader(style,t,wing,hip,body,head,arms,legs)
 if(style===8||special===3)softTip(t,hip,body,head,arms,legs)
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
 span=key<0?.10:min(air?.21:dive?.115:.094,max(0,-t-.024))
 entered=prevTime
 if(span){
 entryHip.copy(oldHip)
 fromL=supportL;fromR=supportR
 }
 }
 if(span){
 transition=smooth((time-entered)/span)
 if(transition===1)span=0
 }
 const precision=style<0?0:1-ramp(.015,.145,Math.abs(t))
 // Accelerate into the new pose instead of interpolating from a fixed
 // orientation, which can flip at 180 degrees during an arm swing.
 const rate=span?8+20*smooth((time-entered)/min(.105,span)):28
 const blend=continuous?1-Math.exp(-delta*(rate+(air?172:96)*precision*(span?transition:1))):1
 for(let i=0;i<bones.length;i++){
 const q=bones[i].quaternion
 old[i].slerp(q,blend)
 q.copy(old[i])
 }
 if(span)hip.position.lerp(entryHip,1-transition)
 oldHip.lerp(hip.position,span&&air?1:blend);hip.position.copy(oldHip)
 prevTime=time;previous=key
 }
 // Transfer weight with the pose instead of dropping the foot constraint
 // the instant a late jump or slide is requested.
 if(air||live||style===4){
 const kick=footAttack(style)
 const ground=dive?1-ramp(-.5,-.39,t)+ramp(.78,.92,t):serve||type===3||type===4?1-ramp(-.39,-.27,t)+ramp(.32,.5,t):1
 const left=!air?ground:kick?1-ramp(-.388,-.322,t)+ramp(.59,.71,t):1-ramp(-land+.012,-land+.078,t)+ramp(land-.012,land+.102,t)
 const right=!air?(type===4?1:ground):kick?1-ramp(-.5,-.405,t)+ramp(.53,.65,t):1-ramp(-land+.005,-land+.058,t)+ramp(land+.019,land+.132,t)
 const transfer=air&&t<0?min(1,transition*2.5):transition
 supportL=mix(fromL,left,transfer)
 supportR=mix(fromR,right,transfer)
 steps.plant(time,speed,phase,side,travel,supportL,brake,supportR,t>.5?pivotYaw:0)
 }
 }
 // Preserve the planted feet at impact, including the supporting leg
 // of the inside-foot pass.
 const planted=legs.flatMap(l=>[l.thigh,l.knee,l.foot])
 const plantedQ=planted.map(b=>b.quaternion.clone())
 function impactPose(time,phase,shot,special,drive,wing){
 const first=shot===1||shot===2?0:shot===4?3:planted.length
 for(let i=first;i<planted.length;i++)plantedQ[i].copy(planted[i].quaternion)
 pose(time,0,phase,shot,0,.5,0,0,false,1,0,0,0,0,0,0,0,special,drive,wing)
 for(let i=first;i<planted.length;i++)planted[i].quaternion.copy(plantedQ[i])
 }
 function contact(type){
 if(type===EAGLE)return legs[0].foot.localToWorld(vec(-.162,-.027,.107))
 if(type===12)type=8
 if(type>=13&&type<=15)type=5
 if(type===16)return body.localToWorld(vec(-.188,.594,.121))
 let ref=type===7?legs[1].foot:type===1?body:type===3?legs[0].thigh:type===4||type===5||type===0?legs[0].foot:head
 let pt=[[.055,.019,.199],[0,.42,.25],[0,.184,.116],[.02,-.315,.207],[.155,.036,.104],[0,-.18,.073],[0,.155,.182],[-.014,.097,.145],[0,.164,.175],[0,.156,.183],[0,.156,.183],[0,.156,.183]][type]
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
 function snapshot(){
 const data=new Float32Array(6+joints.length*4)
 root.position.toArray(data);hip.position.toArray(data,3)
 joints.forEach((j,i)=>j.quaternion.toArray(data,6+i*4))
 return data
 }
 const qa=new T.Quaternion()
 function playback(a,b,f){
 root.position.fromArray(a).lerp(vec().fromArray(b),f)
 hip.position.fromArray(a,3).lerp(vec().fromArray(b,3),f)
 joints.forEach((j,i)=>j.quaternion.fromArray(a,6+i*4).slerp(qa.fromArray(b,6+i*4),f))
 }
 return {root,detail,hipAt:()=>hip.getWorldPosition(vec()),reset(){steps.reset();prevTime=-5},customize,pose,impactPose,contact,snapshot,playback,rename,legsDown,armPoints,kneeAt:()=>legs[0].knee.localToWorld(vec(0,0,0)),footAt:i=>legs[i].foot.localToWorld(vec(0,-.068,.076))}
}
