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
 function plant(time,speed,phase,side,forward,weight,brake,other=weight,pivotYaw=0,landing=0){
 const dt=min(.05,max(0,time-last))
 if(time-last>.13||time<=last)reset()
 last=time
 if(max(weight,other)<.015){tracks.forEach(l=>l.hold=false);return}
 hip.updateWorldMatrix(true,false)
 inverse.copy(hip.matrixWorld).invert()
 for(let j=0;j<2;j++){
 const {thigh,knee,foot,s}=legs[j],track=tracks[j]
 const cycle=s*cos(phase),swing=s*sin(phase)
 const power=clamp(speed/4.9),stance=1-ease((cycle+.39)/.69)
 const pin=(j?other:weight)*mix(1,stance,ease(speed/2.2))
 const pitch=thigh.rotation.x,bend=knee.rotation.x,yaw=thigh.rotation.y
 rest.copy(foot.quaternion)
 local.set(0,-.455,0).applyQuaternion(knee.quaternion).add(knee.position).applyQuaternion(thigh.quaternion).add(thigh.position)
 scratch.copy(local).applyMatrix4(hip.matrixWorld)
 // A little compression on the loaded foot, released before toe-off.
 const pressure=pin*clamp(-cycle+.45)*clamp(power+brake)
 const height=(.073-.008*pressure)*root.scale.y
 if(pin<.02){track.hold=false;continue}
 if(!track.hold){
 track.pt.copy(scratch)
 track.hold=true
 }
 // Release progressively under horizontal strain. A raised ankle should
 // never reset the support point halfway through a pivot.
 const reach=hypot(track.pt.x-scratch.x,track.pt.z-scratch.z)
 // Keep the new support in place while the body passes over it after
 // serving. Still release under excessive strain or a change of direction.
 const release=ease((reach-.105-.048*pressure-(j===0?.305*landing:0))/.27)
 if(release>0)track.pt.lerp(scratch,1-Math.exp(-dt*35*release))
 track.pt.y=height
 local.copy(track.pt).applyMatrix4(inverse).sub(thigh.position)
 const x=local.x*cos(yaw)-local.z*sin(yaw),z=local.z*cos(yaw)+local.x*sin(yaw)
 // Ease into the last few centimetres of extension. The knee angle
 // otherwise changes abruptly near full reach when landing or cutting.
 const down=max(.1,-local.y),length=hypot(x,z,down)
 const d=length<=.855?length:.855+.044*(1-Math.exp(-((length-.855)/.044)))
 const b=acos(max(-1,min(1,(d*d-.446*.446-.455*.455)/(2*.446*.455))))
 const a=-atan2(z,hypot(down,x))-atan2(.455*sin(b),.446+.455*cos(b))
 const roll=atan2(x,down)
 thigh.rotation.set(mix(pitch,a,pin),yaw,mix(thigh.rotation.z,roll,pin),'YZX')
 knee.rotation.x=mix(bend,b,pin)
 const toeOff=.38*power*ease((-swing-.63)/.37)*(1-brake)
 // On a turning landing the toes follow the pelvis until the next step.
 footQ.setFromEuler(toeAngle.set(toeOff,pivotYaw+s*.112+.08*side,.018*s,'YXZ'))
 invQ.copy(hip.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).invert()
 foot.quaternion.copy(rest).slerp(invQ.multiply(footQ),pin)
 }
 }
 return {plant,reset}
}
