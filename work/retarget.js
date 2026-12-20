import {captured as c} from './captured.js'
import {isShark} from './attacks.js'
const {min,max,abs,cos,acos}=Math
const capJoint=(v,m)=>max(-m,min(m,v))
function fade(t){
 const u=max(0,min(1,t))
 return u*u*(3-2*u)
}
// The source camera is oblique. Use angle magnitudes, keeping the rig's
// handedness, swing plane, joint limits and planted-foot constraints.
function blend(take,t,weight,mode,body,arms,legs){
 const f=t*30-take.offset,last=take.rows.length-1
 if(f<=0||f>=last)return
 const i=Math.floor(f),a=take.rows[i],b=take.rows[i+1],u=f-i
 const read=j=>.001*(a[j]+(b[j]-a[j])*u)
 const w=weight*fade(min(f,last-f)/3)
 const kick=mode===5,header=mode===6
 if(header)body.rotation.z-=w*capJoint(read(0),.35)*.62
 else if(kick){
  const pitch=take===c.shark?-read(0):read(0)
  body.rotation.x+=w*capJoint(pitch-body.parent.rotation.x-body.rotation.x,.44)*.52
 }else{
  const tilt=take===c.peito||mode===0?read(0):-read(0)
  body.rotation.x+=w*capJoint(tilt-body.rotation.x,.47)*.65
 }
 for(let j=0;j<2;j++){
  const k=1+j*4,{upper,elbow}=arms[j],x=upper.rotation.x
  const elevation=acos(cos(x)*cos(upper.rotation.z))
  const delta=capJoint(read(k)-elevation,.86)*w
  // Raise through the arm's current plane. Avoid changing sign near neutral.
  const share=x/Math.sqrt(.78+x*x)
  upper.rotation.x+=share*delta*.7
  upper.rotation.z+=arms[j].s*(1-abs(share))*delta*.5
  elbow.rotation.x-=w*capJoint(read(k+1)+elbow.rotation.x,.88)*.71
  if(header||kick||mode===0&&j===0){
   const {thigh,knee}=legs[j]
   const free=header||kick?fade((t+.39)/.13)*fade((.27-t)/.14):1
   const factor=free*w*(kick?.42:.62)
   const current=acos(cos(thigh.rotation.x)*cos(thigh.rotation.z))
   thigh.rotation.x+=factor*Math.tanh(thigh.rotation.x)*capJoint(read(k+2)-current,.71)
   knee.rotation.x+=factor*capJoint(read(k+3)-knee.rotation.x,.79)
  }
 }
}
export function capturedPose(n,t,amount,body,arms,legs,chest){
 if(!amount||n<0||abs(t)>.8)return
 // Zero corrections on either side of impact. A user clip takes precedence.
 const w=amount*fade((abs(t)-.044)/.15)
 if(!w)return
 if(n===0)blend(c.saque,t,w,0,body,arms,legs)
 else if(n===1){
  const take=chest===1?c.levantamento:chest===2?c.recepcao:chest===3?c.defesa:c.peito
  blend(take,t,w,1,body,arms,legs)
 }else if(isShark(n)){
  const cross=fade((t+.48)/.18)
  blend(c.shark,t,w*(1-cross)*fade((t+.49)/.13),5,body,arms,legs)
  blend(c.shark2,t,w*cross,5,body,arms,legs)
 }else if(n===6||n>=8&&n<=12){
  // Align the take-off and staggered landing with each header's hang time.
  blend(c.cabeca,t*(n===9?.91:1),w,6,body,arms,legs)
 }
}
