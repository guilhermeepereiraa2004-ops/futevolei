import * as T from 'three'
export const places=['Copacabana · pôr do sol','São Paulo · arena','Ipanema · manhã','Salvador · Barra','Dubai · arena','Miami Beach','Clube · fim de tarde']
export function outdoors(scene,bg,sun,pictures){
 let atlas
 function loadAtlas(){
 atlas=new T.TextureLoader().load('@atlas@')
 atlas.colorSpace=T.SRGBColorSpace;atlas.wrapS=T.MirroredRepeatWrapping
 atlas.repeat.set(2,.193);atlas.minFilter=T.LinearFilter
 }
 let clock=0,site=0,tide=new T.Group(),walkers=[]
 scene.add(tide)
 // Separate layers of rolling, wind-driven foam at the waterline.
 for(let i=0;i<3;i++){
 const line=new T.Mesh(new T.PlaneGeometry(34,.054+i*.011,100,1),new T.MeshBasicMaterial({color:0xfffdfa,transparent:true,opacity:.56,depthWrite:false}))
 line.position.set(0,1.04,-18+i*.11);tide.add(line)
 }
 const palms=[]
 for(let side of [-1,1]){
 const tree=new T.Group();scene.add(tree);palms.push(tree);tree.position.set(10.9*side,0,-13.2)
 const trunk=new T.Mesh(new T.CylinderGeometry(.071,.18,5.6,10),new T.MeshStandardMaterial({color:0x775132}))
 trunk.rotation.z=side*.175;trunk.position.set(-side*.48,2.71,0);tree.add(trunk)
 for(let i=0;i<13;i++){
 let g=new T.PlaneGeometry(.62,3.8,8,32),a=g.attributes.position
 for(let j=0;j<a.count;j++){
 let u=(a.getY(j)+1.9)/3.8
 a.setXYZ(j,a.getX(j)*Math.sin(Math.PI*u)**.72*(j%3===0?.71:1),Math.sin(u*3)*.81-u*.94-Math.abs(a.getX(j))*.62,3.67*u)
 }
 g.computeVertexNormals()
 const leaf=new T.Mesh(g,new T.MeshStandardMaterial({color:i%2?0x377844:0x79933b,side:T.DoubleSide}))
 leaf.rotation.order='YXZ';leaf.rotation.y=i*2.4;leaf.position.set(-side*.96,5.4,0);tree.add(leaf)
 }
 }
 for(let i=0;i<4;i++){
 const o=new T.Group();scene.add(o);walkers.push(o)
 const part=(y,r,h,color)=>{const m=new T.Mesh(new T.CapsuleGeometry(r,h,3,7),new T.MeshStandardMaterial({color}));o.add(m);m.position.y=y;return m}
 part(1.56,.097,.074,0x834625);part(1.14,.17,.32,[0x008a81,0xd45236,0xffbf55,0x142349][i])
 for(let s of [-1,1]){part(.43,.073,.73,0x754832).position.z=s*.083;part(1.05,.052,.51,0xa06444).position.z=s*.19}
 }
 return {use(id){
 site=id;palms.forEach(o=>o.visible=[2,3,5,6].includes(site));walkers.forEach(o=>o.visible=site!==1&&site!==4)
 tide.visible=[0,2,5].includes(site)
 if(id>=2&&!atlas)loadAtlas()
 bg.material.map=id<2?pictures[id]:atlas
 if(id>=2){
 atlas.offset.set([0,0,-.23,.01,0,.245,.02][id],1-(id-1)*.2+.003)
 bg.position.y=6.34;bg.scale.y=.77
 }else bg.scale.y=1
 bg.material.needsUpdate=true
 },step(dt){
 clock+=dt
 if(tide.visible)tide.children.forEach((line,i)=>{
 const a=line.geometry.attributes.position
 line.position.y=(site===0?1.05:1.26)+i*.13+.042*Math.sin(clock*1.7+i*1.2)
 for(let j=0;j<a.count;j++){let x=a.getX(j);a.setY(j,(j<101?.035:-.023)+.029*Math.sin(x*2.1+clock+i)+.015*Math.sin(x*17-clock*2))}
 a.needsUpdate=true
 })
 for(const tree of palms)if(tree.visible)tree.children.slice(1).forEach((m,i)=>m.rotation.x=.31*Math.sin(i*13)+.045*Math.sin(clock*2+i))
 walkers.forEach((o,i)=>{
 const dir=i%2?1:-1
 o.position.set(dir*((clock*.72+i*6)%19-9.5),.02*Math.sin(clock*8),-15.5-i*.24)
 o.children.slice(2).forEach((m,j)=>{m.rotation.z=(j<2?1:-1)*(j%2?1:-1)*Math.sin(clock*4+i)*.34;m.position.x=Math.sin(m.rotation.z)*.33})
 })
 sun.position.x+=.04*dt*Math.cos(clock*.13)
 }}
}
