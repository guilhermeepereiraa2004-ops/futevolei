import * as T from 'three'
import {track} from './aerial.js'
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
// Solve for the ankle in the athlete's frame, independently of pelvic rotation.
// This also keeps the sole level when the knee flexes on the supporting leg.
const ankleTarget=new T.Vector3(),jointInverse=new T.Quaternion(),sole=new T.Quaternion(),angles=new T.Euler()
function placeLeg(hip,{thigh,knee,foot},w,x,y,z,yaw,toe,pitch){
 jointInverse.copy(hip.quaternion).invert()
 ankleTarget.set(x,y,z).sub(hip.position).applyQuaternion(jointInverse).sub(thigh.position)
 const lateral=ankleTarget.x*Math.cos(yaw)-ankleTarget.z*Math.sin(yaw)
 const forward=ankleTarget.z*Math.cos(yaw)+ankleTarget.x*Math.sin(yaw)
 const down=Math.hypot(ankleTarget.y,lateral)
 const length=Math.min(.898,Math.hypot(down,forward))
 const bend=Math.acos(Math.max(-1,(length*length-.446**2-.455**2)/(2*.446*.455)))
 const flex=-Math.atan2(forward,down)-Math.atan2(.455*Math.sin(bend),.446+.455*Math.cos(bend))
 thigh.rotation.set(mix(thigh.rotation.x,flex,w),mix(thigh.rotation.y,yaw,w),
  mix(thigh.rotation.z,Math.atan2(lateral,-ankleTarget.y),w),'YZX')
 knee.rotation.x=mix(knee.rotation.x,bend,w)
 sole.setFromEuler(angles.set(pitch,toe,0,'YXZ'))
 jointInverse.copy(hip.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).invert()
 foot.quaternion.slerp(jointInverse.multiply(sole),w)
}
export function receiveHeader(t,hip,body,head,arms,legs,pace){
 const w=ease(-.41,-.123,t)*(1-ease(.073,.355,t))
 if(!w)return
 // Settle between staggered feet, rise from the knees, then yield slightly
 // to a hard shot. Every variation shares the same forehead at t = 0.
 const load=ease(-.43,-.205,t),drive=ease(-.21,.062,t)
 const cushion=ease(0,.087,t)*pace,release=ease(.065,.305,t)
 const guide=ease(-.089,.141,t),swing=ease(-.046,.248,t)
 hip.position.x=mix(hip.position.x,-.052*load+.085*drive,w)
 hip.position.y=mix(hip.position.y,.835-.139*load+.232*drive-.052*cushion-(.124-.052*pace)*release,w)
 hip.position.z=mix(hip.position.z,-.073*load+.101*drive-.045*cushion+.04*release,w)
 hip.rotation.set(hip.rotation.x*(1-w),mix(hip.rotation.y,-.19*load+.26*drive,w),mix(hip.rotation.z,.054*load-.084*drive,w))
 body.rotation.set(mix(body.rotation.x,.23-.485*load+.43*guide-.115*cushion,w),
  mix(body.rotation.y,.29*load-.39*guide,w),mix(body.rotation.z,-.08*load+.111*guide,w))
 head.rotation.set(mix(head.rotation.x,-.5+.29*load+.154*guide-.31*release,w),
  mix(head.rotation.y,-.114*load+.19*guide,w),mix(head.rotation.z,.033-.052*guide,w))
 for(const arm of arms){
  const lead=arm.s>0
  const draw=ease(lead?-.32:-.39,lead?-.035:.026,t)
  spread(arm,w,.17+.51*draw-.70*swing+(lead?.21:-.21),.11+.17*draw,
   (lead?.42:.32)+.32*draw-.31*release,1.29-.39*draw+.39*swing,.13-.21*swing)
 }
 for(const leg of legs)placeLeg(hip,leg,w,.265*leg.s,.073,.119*leg.s,.2*leg.s,.21*leg.s,0)
}
export const serveLead=.54
// Short approach, balanced over the support foot through the strike.
// The local displacement is zero at impact, both in training and in play.
export const serveAdvance=t=>-.185*(1-ease(-.485,-.09,t))+.022*ease(.165,.338,t)
export const serveDepth=t=>8.92-serveAdvance(t)
export const serveLanding=.335
// A planted ankle must stay in court space through animation smoothing.
// The heel only starts to lift after the instep has cleared the ball.
export function serveSupport(t,hip,leg,w){
 if(!w)return
 const step=ease(-.493,-.225,t),toe=ease(.254,.384,t)
 const push=ease(.319,.442,t)
 const fixed=.122-.025*toe+.03*push
 const z=mix(serveAdvance(-serveLead)-.094,fixed,step)-serveAdvance(t)
 placeLeg(hip,leg,w,.174,.073+.112*Math.sin(Math.PI*step)+.066*toe+.07*push,z,.115,.11,.43*toe+.12*push)
}
// Ankle x, height, forward reach, knee yaw, foot yaw, pitch. The heel
// leaves first, the knee leads the swing, and the instep sweeps the mound.
const serveLeg=track([
 [-.225,-.205,.122,-.082,-.12,-.15,.32],
 [-.197,-.21,.171,-.171,-.14,-.18,.51],
 [-.154,-.23,.398,-.425,-.195,-.3,.85],
 [-.12,-.244,.497,-.514,-.238,-.41,.83],
 [-.083,-.263,.415,-.394,-.346,-.64,.54],
 [-.044,-.237,.201,-.165,-.43,-.81,.17],
 [-.02,-.198,.116,.047,-.45,-.84,-.015],
 [0,-.15762,.14094,.24671,-.44,-.82,-.082],
 [.039,-.094,.32,.475,-.27,-.76,-.072],
 [.098,-.053,.532,.523,-.155,-.61,.043],
 [.143,-.048,.554,.492,-.102,-.51,.168],
 [.19,-.087,.442,.446,-.079,-.37,.203],
 [.239,-.14,.243,.394,-.08,-.213,.122],
 [.292,-.177,.107,.311,-.077,-.12,-.024],
 [.335,-.19,.073,.248,-.081,-.115,0],
 [.445,-.2,.073,.161,-.112,-.116,0]
])
// Pivot on the rear toes until the support foot takes the weight. In
// particular, don't drag the back ankle along with the advancing pelvis.
export function serveKick(t,hip,leg,w){
 if(!w)return
 const release=ease(-.225,-.205,t)
 const roll=.32*ease(-.354,-.216,t)
 const [x,y,z,yaw,ankle,pitch]=serveLeg(t)
 placeLeg(hip,leg,w,mix(-.205,x,release),mix(.073+.156*Math.sin(roll),y,release),
  mix(.026+serveAdvance(-serveLead)-serveAdvance(t)+.15*(1-Math.cos(roll))+.063*Math.sin(roll),z,release),
  mix(-.12,yaw,release),mix(-.15,ankle,release),mix(roll,pitch,release))
}
// The arm on the striking side leads the step, then swings back as the
// knee comes through. The other arm opens to balance the pelvic turn.
const serveArms=track([
 [-.54,.25,.29,.74,.43,.31,.74],
 [-.31,-.33,.39,1.08,.7,.6,.85],
 [-.168,-.61,.52,.94,.91,.88,.63],
 [-.071,-.16,.51,.81,.48,1.08,.46],
 [0,.39,.41,.69,-.13,1.01,.57],
 [.112,.89,.35,.58,-.55,.73,.87],
 [.224,.68,.31,.91,-.31,.44,1.06],
 [.365,.72,.32,1.28,-.21,.31,1.34],
 [.48,.31,.33,1.15,.17,.35,1.22]
])
export function drivenServe(t,hip,body,head,arms,legs,time){
 // Shift from the rear foot into the approach. Keep the gaze on the ball
 // through the first step, even if the player waits before serving.
 if(t<-.26){
  const ready=1-ease(-serveLead,-.26,t)
  const breath=Math.sin(time*2.53)
  hip.position.x-=ready*(.025+.01*breath)
  hip.position.y+=ready*(.022+.005*breath)
  hip.position.z-=ready*.008
  body.rotation.x=mix(body.rotation.x,.045+.009*breath,ready)
  body.rotation.y-=ready*.108
  head.rotation.x=mix(head.rotation.x,.465-.024*breath,ready)
  head.rotation.y=mix(head.rotation.y,-.12,ready)
  for(const arm of arms){
   spread(arm,ready,.32-.135*arm.s+.029*breath,.09,.265+.033*arm.s,.71+.11*arm.s,.07)
  }
 }
 // Keep the first stride upright while the trailing knee comes forward.
 // Fade only the torso correction into the run so the legs can step freely.
 if(t>.28&&t<.97){
  const carry=ease(.28,.475,t)*(1-ease(.58,.97,t))
  const correction=Math.max(0,body.rotation.x-.155)*.88*carry
  body.rotation.x-=correction
  head.rotation.x+=.58*correction
 }
 // The training view has no live foot solver.
 if(t<=-serveLead){
  serveSupport(t,hip,legs[1],1)
  serveKick(t,hip,legs[0],1)
  return
 }
 const w=ease(-serveLead,-.267,t)*(1-ease(.281,.52,t))
 if(!w)return
 const step=ease(-.43,-.143,t),load=ease(-.41,-.155,t),drive=ease(-.132,.067,t)
 const finish=ease(.091,.346,t),turn=ease(-.157,.12,t)
 hip.position.x=mix(hip.position.x,-.025+.111*step-.123*finish,w)
 const absorb=ease(.235,serveLanding,t)*(1-ease(serveLanding,.476,t))
 hip.position.y=mix(hip.position.y,.891-.062*load+.086*drive-.04*finish,w)-.03*absorb
 hip.position.z=mix(hip.position.z,-.014*load+.019*drive,w)
 hip.rotation.set(hip.rotation.x*(1-w),mix(hip.rotation.y,-.32*load+.712*drive-.373*finish,w),mix(hip.rotation.z,-.036*step+.047*finish,w))
 body.rotation.set(mix(body.rotation.x,.055+.016*load-.138*drive+.152*finish,w),
  mix(body.rotation.y,.49*load-1.027*turn+.525*finish,w),mix(body.rotation.z,-.047*load+.068*turn,w))
 head.rotation.set(mix(head.rotation.x,.47-.665*ease(-.015,.229,t),w),mix(head.rotation.y,-.19*load+.355*turn-.162*finish,w),mix(head.rotation.z,.034-.045*turn,w))
 const curve=serveArms(t)
 for(const arm of arms){
  const j=arm.s>0?3:0
  spread(arm,w,curve[j],arm.s>0?.14:-.18*turn,curve[j+1],curve[j+2],.12-.25*turn)
 }
 // Reach with the support foot first. Keep it beside the mound until the
 // weight has crossed the ball. The striking ankle opens before extension.
 serveSupport(t,hip,legs[1],1-ease(.281,.52,t))
 serveKick(t,hip,legs[0],1-ease(.277,.43,t))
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
 // Keep the chest behind the outside edge of the striking foot without
 // changing the 115 degree turn or displacing the ankle.
 body.rotateX(-.052*open)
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
