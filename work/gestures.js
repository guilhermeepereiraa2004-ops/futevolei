import * as T from 'three'
// Poses are in the athlete's own frame. The mesh and the ball planner use
// the same skeleton, including a mirrored player and the three chest takes.
const ease=(a,b,t)=>{
 const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
const mix=(a,b,f)=>a+(b-a)*f
function spread(arm,w,pitch,twist,lift,flex,wrist){
 const {upper,elbow,hand,s}=arm
 upper.rotation.set(mix(upper.rotation.x,pitch,w),mix(upper.rotation.y,s*twist,w),mix(upper.rotation.z,s*lift,w),'ZXY')
 elbow.rotation.x=mix(elbow.rotation.x,-flex,w)
 hand.rotation.set(mix(hand.rotation.x,wrist,w),mix(hand.rotation.y,s*.25,w),mix(hand.rotation.z,.08*s,w))
}
export function chestPass(t,body,head,arms){
 const open=ease(-.41,-.095,t)*(1-ease(.09,.42,t))
 if(!open)return
 // Load with the elbows behind the ribs. The sternum rises first;
 // the wrists remain outside the line of the incoming ball.
 const push=ease(-.055,.16,t)
 body.rotation.x=mix(body.rotation.x,-.52+.38*push,open)
 head.rotation.x=mix(head.rotation.x,.065-.14*push,open)
 for(const arm of arms){
 const s=arm.s
 spread(arm,open,.5-.22*push,1.31+.15*push,1.4+s*.046-.22*push,1.62-.25*push,-.12)
 }
}
export function insideFoot(t,hip,body,head,arms,leg){
 const reach=ease(-.385,-.088,t)*(1-ease(.11,.46,t))
 if(!reach)return
 // Settle over the support knee before opening the free hip. Extend
 // the lower leg through the pass with the toes up and turned out.
 const lift=ease(-.25,.075,t),sweep=ease(-.12,.135,t)
 const land=ease(.085,.39,t)
 hip.position.y=mix(hip.position.y,.747+.057*lift+.038*land,reach)
 hip.position.x+=.066*reach
 body.rotation.x=mix(body.rotation.x,.31-.18*lift,reach)
 body.rotation.z=mix(body.rotation.z,-.085,reach)
 head.rotation.x=mix(head.rotation.x,.45-.31*sweep,reach)
 for(const arm of arms){
 const high=arm.s<0
 spread(arm,reach,.12+(high?.05:-.1),.52,(high?1.56:1.14)-.11*land,high?.29:.22,.04)
 }
 const {thigh,knee,foot}=leg
 thigh.rotation.set(mix(thigh.rotation.x,-1.36-.32*lift+.41*land,reach),
 mix(thigh.rotation.y,-.45-.09*lift,reach),mix(thigh.rotation.z,-.23,reach),'YZX')
 knee.rotation.x=mix(knee.rotation.x,1.64-.73*sweep+.46*land,reach)
 foot.rotation.set(mix(foot.rotation.x,.18-.21*lift,reach),mix(foot.rotation.y,-.91,reach),.57*reach,'XYZ')
}
// The sign is in the rig's local frame and follows the actual target.
// The ball stays above the base of support while the shoulders sell a fake.
export function angledHeader(n,t,wing,hip,body,head,arms,legs){
 const back=n===12
 const up=ease(-.345,-.154,t)*(1-ease(.12,.32,t))
 if(!up)return
 const load=ease(-.32,-.129,t)*(1-ease(-.124,.014,t))
 const hit=ease(-.117,.046,t)*(1-ease(.077,.284,t))
 const after=ease(-.012,.145,t)*(1-ease(.16,.328,t))
 const apex=ease(-.198,-.064,t)*(1-ease(.061,.217,t))
 // Replace the default turning bias at the apex, including on a left-footed rig.
 hip.rotation.y=mix(hip.rotation.y,wing*(back?-.51:-.17),apex)
 hip.rotation.z=mix(hip.rotation.z,wing*(back?.085:.025),apex)
 hip.position.x=mix(hip.position.x,0,apex)+wing*(back?.106*load-.157*after:.063*load+.093*after)
 if(back){
 // The hips continue past the ball as the forehead glances back across
 // the line of travel. One heel folds in behind the other knee.
 body.rotation.x=mix(body.rotation.x,-.22+.27*after,up)
 body.rotation.y=mix(body.rotation.y,wing*(-.37+.47*hit),up)
 body.rotation.z=mix(body.rotation.z,wing*(-.29*load-.24*hit-.18*after),up)
 head.rotation.x=mix(head.rotation.x,-.26+.185*hit,up)
 head.rotation.y=mix(head.rotation.y,wing*(-.21*load+.61*hit),up)
 head.rotation.z=mix(head.rotation.z,wing*(.09*load-.29*hit),up)
 }else{
 // First lean away from the target. The head crosses last, then the
 // torso follows the shot through the landing.
 body.rotation.y=mix(body.rotation.y,wing*(-.54*load+.57*hit+.19*after),up)
 body.rotation.z=mix(body.rotation.z,wing*(.42*load-.19*hit-.155*after),up)
 body.rotation.x-=.12*load
 head.rotation.y=mix(head.rotation.y,wing*(-.26*load+.36*hit),up)
 head.rotation.z=mix(head.rotation.z,wing*(.13*load-.22*hit),up)
 head.rotation.x+=.108*hit
 }
 for(let i=0;i<2;i++){
 const arm=arms[i],lead=arm.s===wing
 const {thigh,knee,foot}=legs[i]
 if(back){
 const brace=ease(-.245,-.083,t)*(1-ease(.115,.296,t))
 spread(arm,brace,.28-.18*hit,1.31,lead?1.42-.36*hit:1.57-.1*hit,lead?1.3:.95,-.04)
 thigh.rotation.x=mix(thigh.rotation.x,lead?-.17:-.73,brace)
 thigh.rotation.z=mix(thigh.rotation.z,wing*(lead?.12:-.41),brace)
 thigh.rotation.y=mix(thigh.rotation.y,wing*(lead?.12:-.58),brace)
 knee.rotation.x=mix(knee.rotation.x,lead?.54:2.17,brace)
 foot.rotation.x=mix(foot.rotation.x,.48,brace)
 }else{
 const reach=ease(-.302,-.16,t)*(1-ease(.04,.232,t))
 spread(arm,reach,lead?-.16+.23*hit:.16-.36*hit,.68,lead?1.18-.12*hit:1.28+.24*hit,lead?.53:.58,-.09)
 thigh.rotation.x+=lead?.21*load-.29*hit:-.31*load+.33*hit
 knee.rotation.x+=(lead?.24*hit:.21*load)
 }
 }
}
// Pivot about the court vertical, independent of the pelvis tilt. Apply
// after arm bracing so the palms and shoulders turn as a unit.
const vertical=new T.Vector3(0,1,0),pivot=new T.Quaternion()
export function eagleTurn(t,hip,body,head,legs){
 const leg=legs[0]
 if(t<=-.63||t>=1.04)return 0
 const coil=ease(-.58,-.24,t)*(1-ease(-.24,.055,t))
 const open=ease(-.22,-.018,t)*(1-ease(.052,.29,t))
 // Turn more gradually on take-off. Peak just before the kick, then
 // settle sideways and hold that angle until the hip takes the landing.
 const peak=115*Math.PI/180,side=Math.PI/2
 const turn=peak*ease(-.56,-.08,t)
  -(peak-side)*ease(-.08,.36,t)-side*ease(.615,1.04,t)
 pivot.setFromAxisAngle(vertical,turn)
 hip.quaternion.premultiply(pivot)
 hip.position.applyQuaternion(pivot)
 body.rotateY(-.42*coil+.26*open)
 head.rotateY(-.28*coil+.26*open)
 // Roll the outer edge into the strike, sharing rotation up the leg.
 leg.thigh.rotation.y+=.19*open
 leg.foot.rotation.y+=.48*open
 leg.foot.rotation.z-=.26*open
 legs[1].thigh.rotation.y+=.18*open
 return turn
}
// Let the shoulders follow the strike. The hands stay on their own side
// of the torso as the elbows flex outward to share the landing with the hip.
const torso=new T.Quaternion(),invTorso=new T.Quaternion(),bone=new T.Quaternion()
const joint=new T.Vector3(),up=new T.Vector3(),axis=new T.Vector3(),across=new T.Vector3()
const basis=new T.Matrix4(),hinge=new T.Quaternion(),localX=new T.Vector3(1,0,0)
export function sharkLanding(t,hip,body,head,arms){
 if(t<=.115||t>=.78)return
 const turn=ease(.115,.446,t)*(1-ease(.52,.78,t))
 const brace=ease(.115,.32,t)*(1-ease(.542,.73,t))
 body.rotateY(-.54*turn)
 head.rotateY(.19*turn)
 torso.copy(hip.quaternion).multiply(body.quaternion)
 invTorso.copy(torso).invert()
 if(!brace)return
 for(const {upper,elbow,hand,s} of arms){
 joint.copy(upper.position).applyQuaternion(torso).add(hip.position)
 up.set(joint.x+.073-.414*s,joint.y-.067,joint.z+.504+.032*s)
 const length=Math.max(.265,Math.min(.547,up.length()))
 up.normalize()
 // The local +Z axis is the direction of flexion, opposite the elbow.
 across.set(-.77*s,.04,.65)
 axis.crossVectors(up,across).normalize()
 across.crossVectors(axis,up)
 basis.makeBasis(axis,up,across)
 const bend=Math.acos((length*length-.275**2-.281**2)/(2*.275*.281))
 const lift=Math.atan2(.281*Math.sin(bend),.275+.281*Math.cos(bend))
 bone.setFromRotationMatrix(basis).premultiply(invTorso)
 bone.multiply(hinge.setFromAxisAngle(localX,lift))
 upper.quaternion.slerp(bone,brace)
 elbow.rotation.x=mix(elbow.rotation.x,-bend,brace)
 // Extend the palm along the sand instead of driving fingertips into it.
 const plant=ease(.249,.356,t)*(1-ease(.54,.685,t))
 if(plant){
 bone.copy(torso).multiply(upper.quaternion).multiply(elbow.quaternion).invert()
 bone.multiply(hinge.setFromAxisAngle(localX,-1.24))
 hand.quaternion.slerp(bone,plant)
 }
 }
}
export function softTip(t,hip,body,head,arms,legs){
 // Disguise the tip on the way up. Absorb the ball with a small nod
 // at the apex, then tuck the legs as the body drops out of the hit.
 const fold=ease(-.045,.122,t)*(1-ease(.109,.298,t))
 const tuck=ease(-.184,-.012,t)*(1-ease(.089,.283,t))
 if(!tuck&&!fold)return
 hip.position.y-=.075*fold
 body.rotation.x=mix(body.rotation.x,.41,fold)
 head.rotation.x=mix(head.rotation.x,.345,fold)
 for(let i=0;i<2;i++){
 const {thigh,knee,foot}=legs[i],lead=i===1
 spread(arms[i],tuck,.065,1.35,lead?1.91:1.48,lead?1.2:1.53,-.06)
 thigh.rotation.set(mix(thigh.rotation.x,lead?-1.44:-.63,tuck),
 mix(thigh.rotation.y,lead?.54:-.46,tuck),mix(thigh.rotation.z,lead?.45:.04,tuck),'YZX')
 knee.rotation.x=mix(knee.rotation.x,lead?2.26:2.23,tuck)
 foot.rotation.x=mix(foot.rotation.x,.39,tuck)
 }
}
