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
 const bodies=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial({roughness:.83}),3100)
 bodies.castShadow=true;bodies.frustumCulled=false;scene.add(bodies)
 let pivot=new T.Object3D(),idx=0,angleY=0,baseX=0,baseZ=0
 function part(x,y,z,a,b,d,color,angle=0){
 pivot.position.set(baseX+(x-baseX)*cos(angleY)+(z-baseZ)*sin(angleY),y,baseZ-(x-baseX)*sin(angleY)+(z-baseZ)*cos(angleY));pivot.rotation.set(0,angleY,angle,'YXZ');pivot.scale.set(a,b,d);pivot.updateMatrix()
 bodies.setMatrixAt(idx,pivot.matrix);bodies.setColorAt(idx++,new T.Color(color))
 }
 let fans=[],t=0,applause=0,night=false
 const palette=[0x2f8291,0xc65a39,0x1c3554,0xf1bb4a,0xeae1cc,0x283843,0x7f3157]
 let level=3
 function crowd(){
 idx=0
 for(const [x,y,z,n,ref] of fans){
 if(!ref&&(level===1?n%3!==0:level===2&&n%2))continue
 angleY=Math.atan2(-x,-z)+.3*sin(n*32);baseX=x;baseZ=z
 const cheer=ref?0:applause*(.77+.23*sin(t*12+n))
 let height=y+1.51+.096*sin(n*41)+cheer*.17
 const face=[0x985936,0x562b1b,0xc48965,0x84482a][n%4]
 part(x,height,z,.094,.131,.103,face)
 part(x,height-.125,z,.077,.109,.077,face)
 part(x,height-.006,z+.096,.02,.031,.025,face)
 if(ref||n%4===1)part(x,height+.083,z+.082,.11,.023,.111,ref?0xd9e5dd:0x244959)
 part(x,height+.093,z,.113,.074,.114,ref?0xf1f6eb:0x241913)
 const shirt=ref?0xacf439:palette[(n*5)%7]
 part(x,height-.366,z,.187,.304,.131,shirt)
 part(x,height-.248,z,.226,.124,.143,shirt)
 part(x,height-.658,z,.19,.173,.144,0x102838)
 for(const s of [-1,1]){
 const a=s*(.17+.16*sin(n*11)+cheer*2.4)
 part(x+.194*s+.185*sin(a),height-.221-.185*cos(a),z,.055,.208,.052,face,a)
 part(x+.194*s+.065*sin(a),height-.221-.065*cos(a),z,.074,.141,.076,shirt,a)
 part(x+.194*s+.448*sin(a),height-.221-.448*cos(a),z+.049,.045,.191,.059,face,a)
 part(x+.101*s,height-.78,z,.092,.18,.098,0x102838)
 part(x+.099*s,(y+height-.71)*.5,z,.083,(height-y-.65)*.53,.101,ref?0x242c39:face)
 part(x+.099*s,y+.048,z+.05,.065,.055,.129,ref?0xfaf7ea:0x23212a)
 }
 }
 bodies.count=idx;bodies.instanceMatrix.needsUpdate=true;bodies.instanceColor.needsUpdate=true
 }
 function venue(arena,competition){
 night=arena;fans=[];screen.visible=!!(competition||night)
 for(let s of [-1,1]){
 for(let j=0;j<(night?40:14);j++){
 let row=j%2,z=Math.floor(j/2)*.85+(night?-12.42:-9.7)+row*.26
 fans.push([s*(9.43+.84*row+.14*sin(j*51)),0,z,j+(s>0?9:1)])
 }
 if(competition||night)for(let j=0;j<16;j++)fans.push([s*(2.65+j*.64),0,-14.56-.36*sin(j*37),j+2])
 if(competition)fans.push([s*5.17,0,-8.99,2,true])
 }
 if(competition)fans.push([-5.43,0,0,1,true])
 applause=0;crowd()
 }
 let timer=0
 return {score,venue,quality(i){level=i;bodies.castShadow=i>2;if(fans.length)crowd()},cheer(){applause=1},step(dt){
 t+=dt;timer+=dt
 if(applause>0&&timer>(level===1?.15:.052)){applause=max(0,applause-timer*.57);timer=0;crowd()}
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
