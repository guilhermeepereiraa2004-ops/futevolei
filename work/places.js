import * as T from 'three'
import {surroundings} from './venue.js'
import {coast} from './shore.js'
// A curved spine with pairs of tapered leaflets. All leaflets on a frond
// share one mesh, with a darker base and sunlit tips.
function frond(index){
 const geometry=new T.BufferGeometry(),points=[],colors=[],triangles=[]
 const bend=.69+.34*Math.sin(index*17),length=3.44+.58*Math.cos(index*9)
 const arch=1.06+.4*Math.cos(index*11)
 function point(u,x=0,droop=0,brightness=1){
  points.push(x+.23*u*u*Math.sin(index),arch*Math.sin(u*2.84)-bend*u*u-droop,length*u)
  const tone=(.62+.38*u)*brightness
  colors.push(tone,tone,tone*.85)
 }
 for(let j=0;j<=30;j++){
  const u=j/30,i=points.length/3,w=.037*(1-u)+.009
  point(u,-w);point(u,w)
  if(j)triangles.push(i-2,i-1,i,i,i-1,i+1)
 }
 for(let j=1;j<39;j++)for(const s of [-1,1]){
  const u=j/40+.005*s,i=points.length/3
  const width=Math.sin(Math.PI*u)**.59*(.48+.08*Math.sin(j*61+index+s))
  const shade=.92+.18*Math.cos(j*17+index)
  point(u-.016,0,0,shade);point(u+.017,0,0,shade)
  point(u+.032,width*s*.56,.14*width,shade)
  point(u+.062,width*s*.59,.17*width,shade*.86)
  point(u+.144*width,width*s,width*(.69+.17*Math.sin(j)),shade)
  triangles.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(triangles);geometry.computeVertexNormals()
 return geometry
}

export function outdoors(scene,bg,pictures){
 let atlas
 function loadAtlas(){
 atlas=new T.TextureLoader().load('@atlas@')
 atlas.colorSpace=T.SRGBColorSpace;atlas.wrapS=T.MirroredRepeatWrapping
 atlas.repeat.set(2,.193);atlas.minFilter=T.LinearFilter
 }
 let clock=0,panoramic=true
 const sea=coast(scene),local=surroundings(scene)
 const palms=[],leaves=[0x567132,0x7a8c3b,0x465b2e].map(color=>new T.MeshStandardMaterial({color,vertexColors:true,side:T.DoubleSide,roughness:.84}))
 for(let side of [-1,1]){
 const tree=new T.Group();scene.add(tree);palms.push(tree);tree.position.set(11.9*side,0,-13.2)
 tree.scale.y=side>0?.91:1.14
 const trunk=new T.Mesh(new T.CylinderGeometry(.071,.18,5.6,10),new T.MeshStandardMaterial({color:0x775132}))
 trunk.rotation.z=side*.175;trunk.position.set(-side*.48,2.71,0);tree.add(trunk)
 for(let i=0;i<13;i++){
 const leaf=new T.Mesh(frond(i+side*7),leaves[i%3])
 leaf.rotation.order='YXZ';leaf.rotation.y=i*2.4;leaf.position.set(-side*.96,5.4,0);tree.add(leaf)
 }
 }
 return {use(id,flip=false){
 palms.forEach((tree,i)=>{
 tree.visible=id!==4&&(id!==3||i===1)
 const side=i?1:-1
 const x=[13,12,12.6,18.6,12,14.1,9.71][id]
 tree.position.set(side*x,0,i?-11.8:-13.2)
 tree.scale.y=(i?.96:1.09)*(id===5?1.12:1)
 })
 // Only the three original open beaches use a distant photographic horizon.
 panoramic=id===0||id===2||id===5
 if(panoramic){
  if(id>=2&&!atlas)loadAtlas()
  bg.material.map=id===0?pictures[0]:atlas
  if(id>=2)atlas.offset.set(id===2?-.206:-.091,1-(id-1)*.2+.003)
  const height=id===0?65:43
  bg.scale.set((flip?-1:1)*93/21,height/22,93/21)
  bg.position.y=(.5-[.385,0,.28,0,0,.322][id])*height+.15
 }
 sea.use(id,flip)
 local.use(id,flip)
 bg.material.needsUpdate=true
 },step(dt,level){
 bg.visible=panoramic&&!!bg.material.map?.image
 clock+=dt
 sea.step(clock,level)
 local.step(clock,level)
 for(const tree of palms)if(tree.visible)for(let j=1;j<tree.children.length;j++){
 const m=tree.children[j],i=j-1
 const gust=.74+.26*Math.sin(clock*.83+tree.position.x)
 m.rotation.x=.31*Math.sin(i*13)+gust*(.083*Math.sin(clock*2.2+i)+.027*Math.sin(clock*3.7+i*4))
 m.rotation.z=.048*Math.sin(clock*1.7+i)*gust
 }
 }}
}
