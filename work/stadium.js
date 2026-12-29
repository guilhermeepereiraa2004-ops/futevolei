import * as T from 'three'
const {sin,cos,PI,max,min}=Math
export function broadcast(scene){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=280
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const screen=new T.Mesh(new T.BoxGeometry(4.5,1.23,.08),new T.MeshBasicMaterial({map}))
 scene.add(screen);screen.position.set(0,2.08,-14.37)
 const c=canvas.getContext('2d')
 function score(pts,title,rival,ours='Caio / Davi'){
 c.fillStyle='#061923';c.fillRect(0,0,1024,280)
 c.textAlign='center';c.fillStyle='#ddff3c';c.font='bold 48px Arial';c.fillText(title.toUpperCase(),512,63)
 c.fillStyle='#0c3442';c.fillRect(0,83,1024,197)
 for(let i=0;i<2;i++){
 c.fillStyle=i?'#ff966a':'#dcff37';c.fillRect(i*1004,83,20,197)
 c.font='bold 138px Arial';c.fillText(pts[i],420+i*184,233)
 c.fillStyle='white';c.font='bold 43px Arial';c.fillText((i?rival:ours).toUpperCase(),174+i*676,192,280)
 }
 map.needsUpdate=true
 }
 const bodies=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({roughness:.83}),3400)
 bodies.instanceMatrix.setUsage(T.DynamicDrawUsage)
 bodies.castShadow=true;bodies.receiveShadow=true;bodies.frustumCulled=false;scene.add(bodies)
 // Keep the audience moving without rewriting thousands of transforms per frame.
 const time={value:0},phase=new T.InstancedBufferAttribute(new Float32Array(3400*2),2)
 const full=bodies.geometry,compact=new T.SphereGeometry(1,5,4)
 full.setAttribute('rhythm',phase);compact.setAttribute('rhythm',phase)
 bodies.material.onBeforeCompile=s=>{
  s.uniforms.crowdTime=time
  s.vertexShader='uniform float crowdTime;attribute vec2 rhythm;\n'+s.vertexShader.replace('#include <project_vertex>',
   T.ShaderChunk.project_vertex.replace('mvPosition = instanceMatrix * mvPosition;',`
    mvPosition = instanceMatrix * mvPosition;
    float w=smoothstep(.32,1.67,mvPosition.y);
    float p=rhythm.x;
    float breath=sin(crowdTime*2.8+p);
    mvPosition.x+=w*.067*sin(crowdTime*1.48+p);
    mvPosition.y+=w*.023*breath;
    mvPosition.z+=w*.058*sin(crowdTime*1.72-p);
    mvPosition.yz+=rhythm.y*vec2(.088*breath,.065*sin(crowdTime*3.1-p));`))
 }
 const supports=new T.InstancedMesh(new T.BoxGeometry(.126,1.62,.12),new T.MeshLambertMaterial({color:0x27394b}),2)
 for(let i=0;i<2;i++)supports.setMatrixAt(i,new T.Matrix4().makeTranslation(i?1.7:-1.7,.81,-14.39))
 scene.add(supports)
 let person=0,arm=0,layoutChanged=true
 let pivot=new T.Object3D(),idx=0,angleY=0,baseX=0,baseZ=0
 const paint=new T.Color()
 function part(x,y,z,a,b,d,color,angle=0,pitch=0){
 pivot.position.set(baseX+(x-baseX)*cos(angleY)+(z-baseZ)*sin(angleY),y,baseZ-(x-baseX)*sin(angleY)+(z-baseZ)*cos(angleY));pivot.rotation.set(pitch,angleY,angle,'YXZ');pivot.scale.set(a,b,d);pivot.updateMatrix()
 if(layoutChanged){
  phase.setXY(idx,person,arm)
  bodies.setColorAt(idx,paint.set(color))
 }
 bodies.setMatrixAt(idx++,pivot.matrix)
 }
 let fans=[],t=0,applause=0,night=false
 const palette=[0x327a7e,0xa85034,0x283b54,0xd9a655,0xeae1cc,0x303740,0x87485b,0x6e8065,0xab9279,0xe6e6dc,0x242530]
 let level=3
 function crowd(layout=true){
 layoutChanged=layout
 idx=0
 for(const [x,y,z,n,ref] of fans){
 if(!ref&&(level===1?n%3!==0:level===2&&n%2))continue
 angleY=Math.atan2(-x,-z)+.48*sin(n*32);baseX=x;baseZ=z
 person=n*8.1+x*1.2
 const cheer=ref?0:applause*(.71+.29*sin(t*10+person))*(n%5===1?.29:1)
 let height=y+1.54+.115*sin(n*41)+cheer*.13
 const build=1+.13*cos(n*71)
 const face=[0x985936,0x562b1b,0xc48965,0x84482a][n%4]
 part(x,height,z,.094,.131,.103,face)
 part(x,height-.125,z,.077,.109,.077,face)
 part(x,height-.006,z+.096,.02,.031,.025,face)
 const cap=ref||n%5===1
 const hair=ref?0xf1f6eb:cap?0x244959:[0x41271b,0x1c1513,0x73492f,0x31201b,0x99673f][n%5]
 if(cap)part(x,height+.076,z+.079,.106,.016,.107,hair)
 part(x,height+.066,z-.019,.102,.081+.019*sin(n),.113,hair)
 if(!cap&&n%3===0)part(x,height-.017,z-.081,.103,.157,.055,hair)
 if(level>1){
  for(const s of [-1,1])part(x+.039*s,height+.018,z+.093,.026,.013,.009,0x37221a)
 }
 const shirt=ref?0xacf439:palette[(n*7)%palette.length]
 part(x,height-.369,z,.178*build,.304,.136,shirt)
 part(x,height-.248,z,.221*build,.117,.14,shirt)
 const shorts=ref?0x242c39:[0x203343,0x302f3b,0x52493d,0x223e53,0x594736][n%5]
 const hip=y+.52*(height-y)
 part(x,hip+.035,z,.19*build,.146,.137,shorts)
 for(const s of [-1,1]){
 const a=s*(.18+.1*sin(n*11+s)+cheer*2.4),shoulder=x+.191*build*s
 const bend=(ref?.25:[.23,1.86,.76,.32,1.48,2.13][n%6])*(1.-cheer*.84)
 part(shoulder+.146*sin(a),height-.239-.146*cos(a),z,.054,.177,.055,face,a)
 part(shoulder+.064*sin(a),height-.239-.064*cos(a),z,.071,.119,.077,shirt,a)
 const elbow=shoulder+.292*sin(a),joint=height-.239-.292*cos(a)
 arm=ref?0:.68+.32*sin(n*4+s)
 const across=a-s*bend*.58
 part(elbow+.14*sin(across),joint-.14*cos(across)*cos(bend),z+.14*cos(across)*sin(bend),.046,.163,.048,face,across,-bend)
 part(elbow+.285*sin(across),joint-.285*cos(across)*cos(bend),z+.285*cos(across)*sin(bend),.04,.055,.043,face,across,-bend)
 arm=0
 const spread=.11+.04*Math.sin(n*35+s),stride=.116*s*sin(n*6.5)
 const knee=y+(hip-y)*.51,leg=ref?shorts:face
 part(x+.095*s,hip-.063,z,.105*build,.164,.114,shorts)
 part(x+spread*s,(hip+knee)*.5-.015,z+.038+stride*.24,.068,(hip-knee)*.59,.078,leg,0,-.13-stride)
 part(x+spread*s*.99,(knee+y)*.5+.028,z+.024+stride*.76,.056,(knee-y)*.51,.065,leg,0,.13-stride)
 part(x+spread*s,y+.048,z+.05+stride,.064,.052,.131,ref?0xfaf7ea:0x302c2a)
 }
 }
 if(layout){
  phase.needsUpdate=true
  bodies.instanceColor.needsUpdate=true
 }
 bodies.count=idx
 bodies.instanceMatrix.clearUpdateRanges()
 bodies.instanceMatrix.addUpdateRange(0,idx*16)
 bodies.instanceMatrix.needsUpdate=true
 }
 function venue(arena,competition){
 night=arena;fans=[];supports.visible=screen.visible=!!(competition||night)
 for(let s of [-1,1]){
 for(let j=0;j<(night?40:14);j++){
 let row=j%2,z=Math.floor(j/2)*.85+(night?-12.42:-9.7)+row*.26
 fans.push([s*(9.07+.81*row+.22*sin(j*51)),0,z+.095*sin(j*8),j+(s>0?9:1)])
 }
 if(competition||night)for(let j=0;j<16;j++)fans.push([s*(2.65+j*.64),0,-14.56-.36*sin(j*37),j+2])
 if(competition)fans.push([s*5.17,0,-8.99,2,true])
 }
 if(competition)fans.push([-5.43,0,0,1,true])
 applause=0;crowd()
 }
 let timer=0
 return {score,venue,quality(i){level=i;bodies.geometry=i<=2?compact:full;bodies.castShadow=i>2;if(fans.length)crowd()},cheer(){applause=1},step(dt){
 t+=dt;time.value=t;timer=min(.17,timer+dt)
 if(applause>0&&timer>(level===1?.15:.052)){applause=max(0,applause-timer*.57);timer=0;crowd(false)}
 }}
}
export function ballSurface(c,w,h){
 // Face regions of the truncated icosahedron in spherical coordinates.
 const golden=(1+Math.sqrt(5))*.5,vertices=[]
 for(let s of [-1,1])for(let r of [-1,1])for(let i=0;i<3;i++){
 let a=[0,s,r*golden];vertices.push(new T.Vector3(a[i],a[(i+1)%3],a[(i+2)%3]).normalize())
 }
 const panels=[]
 for(let a of vertices)for(let b of vertices)if(a.dot(b)>.44&&a!==b)panels.push(a.clone().multiplyScalar(2).add(b).normalize())
 const faces=[]
 for(let [i,a] of vertices.entries()){
 faces.push([a,true])
 for(let [j,b] of vertices.entries())if(i<j&&a.dot(b)>.44)
 for(let [k,d] of vertices.entries())if(j<k&&a.dot(d)>.44&&b.dot(d)>.44)faces.push([a.clone().add(b).add(d).normalize(),false])
 }
 for(let f of faces)f[2]=max(...panels.map(p=>f[0].dot(p)))
 let out=c.createImageData(w,h),v=new T.Vector3()
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let a=x*PI*2/w,b=y*PI/h
 v.set(cos(a)*sin(b),cos(b),sin(a)*sin(b))
 let near=-1,next=-1,black
 for(let [center,dark,r] of faces){
 let score=v.dot(center)/r
 if(score>near){next=near;near=score;black=dark}else next=max(score,next)
 }
 const seam=near-next
 let rgb=seam<.003?[65,53,36]:black?(seam<.018?[255,240,177]:[13,29,43]):[255,197+min(24,240*seam),26]
 out.data.set([...rgb,255],(y*w+x)*4)
 }
 c.putImageData(out,0,0)
}
