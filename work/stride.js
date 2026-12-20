import * as T from 'three'
const {min,max,cos,sin,sqrt,hypot,atan2,acos,abs}=Math
const clamp=v=>min(1,max(0,v)), ease=x=>clamp(x)**2*(3-2*clamp(x))
const mix=(a,b,v)=>a+(b-a)*v
// A two-link solver. The ankle target is fixed in world space during
// stance and projected back into the current, possibly mirrored pelvis.
export function footPlant(hip,root,legs){
 const scratch=new T.Vector3(),local=new T.Vector3(),inverse=new T.Matrix4()
 const toeAngle=new T.Euler()
 const rest=new T.Quaternion(),footQ=new T.Quaternion(),invQ=new T.Quaternion()
 let last=-99
 const tracks=legs.map(()=>({hold:false,pt:new T.Vector3(),rest:new T.Vector3()}))
 function reset(){last=-99;for(let s of tracks)s.hold=false}
 function plant(time,speed,phase,side,forward,weight,brake,other=weight){
 if(time-last>.13||time<=last)reset()
 last=time
 if(max(weight,other)<.015){tracks.forEach(l=>l.hold=false);return}
 hip.updateWorldMatrix(true,false)
 inverse.copy(hip.matrixWorld).invert()
 for(let j=0;j<2;j++){
 const {thigh,knee,foot,s}=legs[j],track=tracks[j]
 const cycle=s*cos(phase),swing=s*sin(phase)
 const power=clamp(speed/4.9),stance=1-ease((cycle+.39)/.69)
 const pin=(j?other:weight)*mix(1,stance,ease(speed/.88))
 const pitch=thigh.rotation.x,bend=knee.rotation.x,yaw=thigh.rotation.y
 rest.copy(foot.quaternion)
 local.set(0,-.455,0).applyQuaternion(knee.quaternion).add(knee.position).applyQuaternion(thigh.quaternion).add(thigh.position)
 scratch.copy(local).applyMatrix4(hip.matrixWorld)
 const height=.073*root.scale.y
 const reach=track.pt.distanceToSquared(scratch)
 if(pin<.02){track.hold=false;continue}
 if(!track.hold||reach>.33){
 track.pt.copy(scratch);track.pt.y=height
 track.hold=true
 }
 // Let the hips rotate over a planted foot without hyperextending a knee.
 const release=ease((Math.sqrt(reach)-.16)/.28)
 if(release>0)track.pt.lerp(scratch,.23*release)
 track.pt.y=height
 local.copy(track.pt).applyMatrix4(inverse).sub(thigh.position)
 const x=local.x*cos(yaw)-local.z*sin(yaw),z=local.z*cos(yaw)+local.x*sin(yaw)
 const down=max(.1,-local.y),d=min(.90094,hypot(x,z,down))
 const b=acos(max(-1,min(1,(d*d-.446*.446-.455*.455)/(2*.446*.455))))
 const a=-atan2(z,hypot(down,x))-atan2(.455*sin(b),.446+.455*cos(b))
 const roll=atan2(x,down)
 thigh.rotation.set(mix(pitch,a,pin),yaw,mix(thigh.rotation.z,roll,pin),'YZX')
 knee.rotation.x=mix(bend,b,pin)
 const toeOff=.38*power*ease((-swing-.63)/.37)*(1-brake)
 footQ.setFromEuler(toeAngle.set(toeOff,s*.112+.08*side,.018*s,'YXZ'))
 invQ.copy(hip.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).invert()
 foot.quaternion.copy(rest).slerp(invQ.multiply(footQ),pin)
 }
 }
 return {plant,reset}
}
