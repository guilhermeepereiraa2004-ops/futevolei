import * as T from 'three'

const clamp=x=>Math.min(1,Math.max(0,x))
const ramp=x=>clamp(x)**2*(3-2*clamp(x))
const band=(x,center,radius)=>ramp(1-Math.abs(x-center)/radius)

// Keep the 15 gameplay joints as targets. The intermediate joints deform the
// skin only, so the collision landmarks and the 70-value wire pose stay intact.
export function articulate(g,controls,bind,border){
 const bones=controls.slice(),[hip,chest,head]=controls
 function add(parent,name,source,offset=0){
  const bone=new T.Bone()
  bone.name=name
  parent.add(bone)
  bone.position.z=offset
  bones.push(bone)
  const inverse=bind[source].clone()
  if(offset)inverse.premultiply(new T.Matrix4().makeTranslation(0,0,-offset))
  bind.push(inverse)
  return bone
 }
 const lumbar=add(hip,'lumbar',1),ribs=add(hip,'ribs',1)
 const neck=add(chest,'neck',2)
 neck.position.copy(head.position)
 const sides=[0,6].map((j,i)=>{
  const arm=controls[j+6],wrist=controls[j+8],ankle=controls[j+5]
  const collar=add(chest,'clavicle'+i,1)
  const forearm=add(controls[j+7],'radius'+i,j+7)
  const toes=add(ankle,'toes'+i,j+5,.132)
  const fingers=add(wrist,'fingers'+i,j+8)
  fingers.position.y=-.087
  bind.at(-1).premultiply(new T.Matrix4().makeTranslation(0,.087,0))
  return {arm,wrist,ankle,collar,forearm,toes,fingers,s:i?1:-1}
 })
 const {position:p,skinIndex:index,skinWeight:weight}=g.attributes
 // Split original weights in bind space, retaining at most four influences.
 // Work in byte units to keep the same vertex format on mobile.
 const weights=new Float32Array(bones.length)
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
  const side=p.getX(i)>0?1:0,first=18+4*side
  weights.fill(0)
  let changed=false
  for(let j=4*i;j<4*i+4;j++){
   const src=index.array[j],amount=weight.array[j]
   if(!amount)continue
   let left=amount
   function split(to,f){
    const portion=left*f
    weights[to]+=portion
    left-=portion
    changed||=portion>0
   }
   if(src===1){
    split(17,ramp((y-.51)/.138)*ramp((.149-x)/.084))
    split(first,ramp((x-.063)/.143)*band(y,.49,.147))
    split(15,1-ramp((y-.057)/.21))
    split(16,1-ramp((y-.235)/.21))
   }else if(src===2)split(17,.69*ramp((.658-y)/.094)*ramp((.125-z)/.078))
   else if(src===5||src===11)split(first+2,ramp((z-.126)/.052))
   else if(src===7||src===13)split(first+1,.92*ramp((z-.038)/.173))
   else if(src===8||src===14)split(first+3,ramp((z-.264)/.094))
   weights[src]+=left
  }
  if(!changed)continue
  for(let j=i*4;j<i*4+4;j++){
   let k=0
   for(let b=1;b<weights.length;b++)if(weights[b]>weights[k])k=b
   index.array[j]=k
   weight.array[j]=Math.round(weights[k])
   weights[k]=0
  }
 }
 // Neighbouring vertices on the armholes must follow the same shoulder.
 // Otherwise a smooth edge in bind pose becomes a sawtooth with arms up.
 for(let pass=0;pass<3;pass++){
  const saved=weight.array.slice(),keys=index.array.slice()
  for(const [i,near] of border){
   if(p.getY(i)<.305)continue
   weights.fill(0)
   for(const n of [i,...near]){
    for(let j=n*4;j<n*4+4;j++)weights[keys[j]]+=saved[j]*(n===i?.36:.64/near.length)
   }
   for(let j=i*4;j<i*4+4;j++){
    let k=0
    for(let b=1;b<weights.length;b++)if(weights[b]>weights[k])k=b
    index.array[j]=k
    weight.array[j]=Math.round(weights[k])
    weights[k]=0
   }
  }
 }
 const axis=new T.Vector3(),foot=new T.Quaternion()
 function update(){
  // The waist resists chest rotation, with a gradual curve to the sternum.
  lumbar.quaternion.identity().slerp(chest.quaternion,.59)
  ribs.quaternion.identity().slerp(chest.quaternion,.86)
  neck.quaternion.identity().slerp(head.quaternion,.43)
  for(const {arm,wrist,ankle,collar,forearm,toes,fingers,s} of sides){
   axis.set(0,-1,0).applyQuaternion(arm.quaternion)
   const lift=clamp((axis.y+.95)*.58),forward=axis.z
   collar.rotation.set(0,-s*.139*forward,s*.184*lift)
   collar.position.set(-s*.014*lift,.008*lift,.003*forward)
   forearm.rotation.y=wrist.rotation.y*.57-.085*forward*s
   fingers.rotation.set(-.105-.15*clamp(-wrist.parent.rotation.x),0,-s*.025)
   const shin=ankle.parent,thigh=shin.parent
   foot.copy(hip.quaternion).multiply(thigh.quaternion).multiply(shin.quaternion).multiply(ankle.quaternion)
   axis.set(0,0,1).applyQuaternion(foot)
   toes.rotation.x=-.31*ramp((-axis.y-.052)/.44)*ramp((.98-hip.position.y)/.16)
  }
 }
 return {bones,update}
}

// Local offsets in metres. No per-frame buffer uploads or facial skeleton.
export function expressions(g){
 const p=g.attributes.position
 const smile=new Float32Array(p.count*3),jaw=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),a=Math.abs(x),y=p.getY(i),z=p.getZ(i)
  if(y<.57||z<.077||a>.079)continue
  const front=ramp((z-.077)/.048)
  const cheek=front*band(a,.032,.043)*band(y,.668,.05)
  smile[i*3]=Math.sign(x)*cheek*.005
  smile[i*3+1]=.004*cheek
  smile[i*3+2]=.003*cheek
  const chin=front*band(y,.633,.051)*ramp((.068-a)/.042)
  jaw[i*3+1]=-.006*chin
  jaw[i*3+2]=-.002*chin
 }
 g.morphTargetsRelative=true
 g.morphAttributes.position=[smile,jaw].map(a=>new T.BufferAttribute(a,3))
}
