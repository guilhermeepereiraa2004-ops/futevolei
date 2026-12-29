// Local joint angles (radians), time relative to impact. Smooth, monotone
// tangents keep the kick moving through contact without bending joints past
// the authored extremes. All tracks are built once, outside the frame loop.
import {EAGLE,footAttack} from './attacks.js'
const {min,max,abs}=Math
const mix=(a,b,w)=>a+(b-a)*w
function fade(a,b,t){
 const u=min(1,max(0,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
export function track(rows){
 const tangent=rows.map((r,i)=>r.map((v,j)=>{
  if(!i||i===rows.length-1||!j)return 0
  const l=rows[i-1],h=rows[i+1]
  const a=(v-l[j])/(r[0]-l[0]),b=(h[j]-v)/(h[0]-r[0])
  return a*b>0?2*a*b/(a+b):0
 }))
 const result=new Float64Array(rows[0].length-1)
 return t=>{
  let k=0
  while(k<rows.length-2&&rows[k+1][0]<t)k++
  const a=rows[k],b=rows[k+1],dt=b[0]-a[0]
  const u=min(1,max(0,(t-a[0])/dt)),v=1-u
  for(let j=1;j<a.length;j++)result[j-1]=mix(a[j],b[j],u*u*(3-2*u))+u*v*dt*(v*tangent[k][j]-u*tangent[k+1][j])
  return result
 }
}
// Pelvis height, pitch, yaw, roll, forward travel, then chest pitch, yaw,
// roll and neck pitch. The trailing knee passes the lead knee just before
// extension. The player takes the fall on the side, then gathers the feet.
const overhead=track([
 [-.66,.86,.01,-.08,.02,-.12,.16,.05,.01,-.31],
 [-.55,.757,-.08,-.22,.05,-.155,.02,.075,-.04,-.41],
 [-.485,.684,-.165,-.27,.06,-.115,-.07,.095,-.065,-.45],
 [-.4,.94,-.245,-.24,.082,-.042,-.15,.09,-.07,-.28],
 [-.29,1.328,-.54,-.18,.125,.017,-.17,.06,-.055,.03],
 [-.193,1.51,-.925,.06,.12,.02,-.14,-.13,-.085,.31],
 [-.11,1.655,-1.399,.24,.17,-.041,-.01,-.17,-.08,.49],
 [-.062,1.704,-1.593,.29,.18,-.039,.025,-.19,-.075,.58],
 [0,1.713,-1.49,.26,.16,0,.037,-.18,-.05,.54],
 [.099,1.636,-1.36,.18,.118,.081,.035,-.132,-.015,.44],
 [.214,1.357,-1.42,.13,.064,.093,.124,-.09,.025,.48],
 [.34,.88,-1.54,.09,.026,.023,.158,-.06,.06,.53],
 [.435,.455,-1.65,.16,-.19,-.12,.255,.02,.145,.64],
 [.52,.206,-1.29,.05,-.09,-.12,.322,.22,.10,.58],
 [.59,.19,-1.03,-.06,-.06,-.09,.558,.27,.11,.35],
 [.72,.33,-.47,-.14,-.08,.035,.81,.18,.14,-.21],
 [.85,.58,-.11,-.13,-.06,.084,.70,.02,.14,-.32],
 [1.04,.84,.01,-.02,0,.01,.22,0,0,-.13]
])
// Thigh pitch, knee flexion, spread, ankle for each leg.
const scissor=track([
 [-.65,-.85,1.16,.13,-.51,-.49,1.05,.14,-.44],
 [-.535,-1.15,.68,.125,.27,.55,.39,.12,.37],
 [-.47,-.78,1.26,.12,-.33,-.08,1.69,.145,.26],
 [-.402,-.24,.5,.135,.10,-1.05,1.99,.175,.47],
 [-.301,.35,.465,.135,.28,-1.10,1.55,.24,.185],
 // Wind up above the ball, then drive the sole toward +Z through contact.
 [-.245,.04,.77,.152,.29,-1.08,1.21,.29,.14],
 [-.19,-.618,1.095,.201,.31,-.94,.8,.325,.07],
 [-.125,-1.593,.79,.228,.43,-.42,.52,.314,.16],
 [-.087,-1.946,.414,.219,.54,.11,.55,.266,.35],
 [-.06,-2.018,.185,.207,.64,.33,.59,.227,.42],
 [0,-1.614,.158,.186,.85,.25,.62,.205,.39],
 [.041,-1.482,.23,.184,.86,-.04,.74,.19,.35],
 [.115,-1.244,.51,.201,.65,-.19,.88,.18,.25],
 [.215,-1.124,.77,.223,.37,-.32,.98,.19,.2],
 [.32,-1.102,1.065,.262,.22,-.38,1.18,.215,.17],
 [.435,-1.147,1.252,.29,.21,-.55,1.44,.26,.34],
 [.54,-1.23,1.28,.25,.51,-.81,1.14,.23,.43],
 [.61,-1.08,1.33,.21,.49,-1.01,1.24,.27,.50],
 [.72,-1.21,1.97,.27,.02,-1.19,2.16,.28,.07],
 [.87,-1.08,1.76,.23,-.39,-.74,1.73,.26,-.68],
 [1.02,-.57,1,.15,-.45,-.41,1.04,.16,-.60]
])
// Upper arm swing, abduction, elbow bend per side. Offset the arm beats
// from the leg swing so the arms can open and brace before the hips land.
const brace=track([
 [-.65,.48,.38,-.88,.5,.38,-.85],
 [-.516,1.64,.32,-.19,1.58,.39,-.22],
 [-.45,.61,.36,-.58,.49,.37,-.61],
 [-.36,-1.11,.38,-.825,-1.27,.41,-.72],
 [-.275,-1.94,.47,-.57,-1.8,.56,-.61],
 [-.18,-1.34,.85,-.56,-.54,1.06,-.48],
 [-.104,-.56,1.05,-.55,.52,.99,-.5],
 [0,.29,1.08,-.49,1.15,.81,-.47],
 [.118,1.26,.84,-.47,1.55,.65,-.47],
 [.245,1.67,.65,-.45,1.7,.57,-.52],
 [.35,1.725,.55,-.52,1.67,.54,-.56],
 [.45,1.75,.63,-.92,1.7,.68,-.94],
 [.535,1.52,.69,-1.2,1.47,.72,-1.26],
 [.64,.84,.75,-1.25,.45,.65,-1.23],
 [.78,.16,.76,-1.15,-.87,.42,-.84],
 [1,.42,.50,-1.18,.22,.47,-1.18]
])
// Normalised jump time, with take-off at -1 and first landing at 1.
// Shoulder, soft tip and driven header share the approach, then separate.
const header=track([
 [-1.78,.87,-.06,.13,-.12,-.04,.20,-.15,-.32],
 [-1.36,.685,-.12,.24,-.27,-.08,.46,.25,-.62],
 [-1,.933,-.08,.08,-.33,-.02,.02,.30,-.42],
 [-.65,1.25,-.045,-.08,-.28,.01,-.19,.28,-.27],
 [-.29,1.45,-.021,-.14,-.095,.05,-.26,.19,-.05],
 [0,1.524,0,0,.14,0,.12,0,.16],
 [.34,1.45,.057,.16,.32,-.06,.36,-.21,.25],
 [.75,1.2,.105,.08,.25,-.09,.21,-.22,-.14],
 [1,.902,.122,.045,.14,-.075,.24,-.13,-.22],
 [1.27,.683,.034,.17,.06,-.05,.47,.04,-.38],
 [1.7,.868,-.008,.02,-.045,.014,.22,.08,-.13],
 [1.92,.862,0,0,0,0,.19,0,-.10]
])
const tuck=track([
 [-1.6,-.58,1.02,.17,-.44,-.47,1.09,.18,-.59],
 [-1.32,-1.01,1.58,.19,-.59,-.68,1.56,.19,-.82],
 [-1,-.23,.30,.11,.23,.12,.19,.11,.17],
 [-.64,-.76,1.05,.22,.43,.32,.59,.19,.55],
 [-.21,-1.02,1.14,.24,.50,.20,1.33,.25,.47],
 [.14,-.74,.97,.22,.39,.02,1.18,.21,.53],
 [.60,-.52,.55,.15,.27,-.14,.91,.21,.39],
 [.93,-.27,.29,.15,.04,-.03,.44,.19,.20],
 [1.26,-.98,1.64,.24,-.72,-.61,1.45,.19,-.91],
 [1.85,-.54,.97,.15,-.44,-.41,1.13,.16,-.65]
])
const sweep=track([
 [-1.8,.18,.41,-1.32,.61,.33,-.95],
 [-1.31,1.23,.53,-.47,.88,.39,-.69],
 [-1,-.13,.56,-.95,-.59,.56,-1.13],
 [-.63,-1.72,.72,-.87,-1.98,.58,-.46],
 [-.32,-1.66,1.14,-.65,-1.25,1.03,-.76],
 [0,-.42,1.16,-.76,.21,.98,-.66],
 [.32,.98,.71,-.84,1.24,.62,-.36],
 [.73,.86,.62,-1.03,.63,.84,-.58],
 [1.18,.08,.84,-1.19,-.55,.68,-.81],
 [1.51,-.33,.56,-1.11,.18,.57,-1.04],
 [1.86,.24,.40,-1.02,.34,.43,-1.09]
])
// Reverse scissor. The free leg leads until the striking knee clears
// the hip. Extend through the ball, then fold for the side landing.
const eagle=track([
 [-.32,.31,.46,.14,.27,-1.1,1.56,.24,.18],
 [-.20,.36,.55,.18,.38,-1.12,1.12,.32,.12],
 [-.12,-.18,.98,.22,.34,-1.10,.66,.34,.02],
 [-.07,-.85,.91,.24,.12,-.98,.47,.30,.11],
 [0,-1.70,.135,.255,.45,-.58,.52,.21,.41],
 [.061,-1.98,.106,.206,.36,-.15,.74,.17,.47],
 [.163,-1.88,.36,.195,.28,.12,1.06,.167,.29],
 [.30,-1.52,.95,.24,.018,-.37,1.31,.215,.12],
 [.435,-1.147,1.252,.29,.21,-.55,1.44,.26,.34]
])
export function airborne(n,t,land,hip,body,head,arms,legs,side,feint){
 const overheadKick=footAttack(n),u=t/land
 const w=overheadKick?fade(-.65,-.47,t)*(1-fade(.78,1.04,t)):fade(-1.8,-1.22,u)*(1-fade(1.33,1.91,u))
 if(!w)return 0
 const turn=(bone,x,y,z)=>bone.rotation.set(mix(bone.rotation.x,x,w),mix(bone.rotation.y,y,w),mix(bone.rotation.z,z,w))
 const shift=(x,y,z)=>hip.position.set(mix(hip.position.x,x,w),mix(hip.position.y,y,w),mix(hip.position.z,z,w))
 const shoulder=n===16,drive=n===9,tip=n===8||n===12
 const line=n===11?.49:shoulder?-.68:0
 const hammer=drive?1:shoulder?-.78:0
 const swing=overheadKick?brace(t):sweep(u)
 const kicks=overheadKick?scissor(t):tuck(u)
 if(n===EAGLE&&t>-.32&&t<.435){
  const kick=eagle(t),blend=fade(-.32,-.25,t)*(1-fade(.315,.435,t))
  for(let i=0;i<kick.length;i++)kicks[i]=mix(kicks[i],kick[i],blend)
 }
 const hit=fade(-.85,-.08,u)*(1-fade(.10,.91,u))
 // Weight shifts onto one leg on a header. On a Shark the near arm
 // braces first, then the torso rolls back over the planted legs.
 const settle=overheadKick?fade(.41,.56,t)*(1-fade(.56,.8,t)):fade(.86,1.25,u)*(1-fade(1.25,1.72,u))
 const counter=overheadKick?fade(.56,.7,t)*(1-fade(.7,.98,t)):fade(1.17,1.45,u)*(1-fade(1.45,1.87,u))
 if(overheadKick){
  const [y,tilt,yaw,bank,z,pivot,twist,roll,look]=overhead(t)
  const cut=(n===13?1:n===14?-1:0)*hit
  shift(-.075*fade(.18,.45,t)*(1-fade(.56,.92,t)),y,z)
  turn(hip,tilt,yaw+.32*cut,bank)
  turn(body,pivot+.054*counter,twist-.13*cut+.078*settle,roll-.068*counter)
  turn(head,look-.075*settle,.34*cut-.15*twist,.11*bank+.066*counter)
 }else{
  const [y,z,tilt,yaw,bank,bend,twist,neck]=header(u)
  const peak=drive?.105:shoulder?-.201:0
  const aim=line
  const crack=fade(-.26,.26,u)*2-1
  const release=fade(-.58,-.20,u)*(1-fade(.35,.96,u))
  shift(.065*bank*side-.034*settle+.014*counter,y+peak*max(0,1-u*u),z+.018*counter)
  turn(hip,tilt,yaw,bank)
  turn(body,bend+hit*(shoulder?-.39:drive?.02:n>9&&!tip?-.03:0)+.16*hammer*crack*release,
       twist+aim*release+feint*.41,(shoulder?.31:0)*hit+bank*.45+.08*settle-.06*counter)
  turn(head,neck+(drive?.24:0)*hit-.08*hammer*release*crack,aim*.33*hit+feint*.48-.26*twist,-bank*.61-.075*counter)
 }
 for(let i=0;i<2;i++){
  const {s,upper,elbow,hand}=arms[i],{thigh,knee,foot}=legs[i]
  const a=i*3,k=i*4
  const compact=shoulder?hit:0
  upper.rotation.set(mix(upper.rotation.x,mix(swing[a],.64,compact),w),mix(upper.rotation.y,s*.12*hit,w),mix(upper.rotation.z,s*mix(swing[a+1],.38,compact),w),'ZXY')
  elbow.rotation.x=mix(elbow.rotation.x,swing[a+2],w)
  turn(hand,.16*Math.sin(7*t+s),s*.09,s*(.11+.14*hit))
  if(!overheadKick){
   upper.rotation.z+=s*w*(.18*settle-.09*counter)
   elbow.rotation.x-=.16*w*counter
  }
  const fold=overheadKick?1:1+hammer*.34*hit
  thigh.rotation.set(mix(thigh.rotation.x,kicks[k]*fold,w),mix(thigh.rotation.y,.09*s,w),mix(thigh.rotation.z,kicks[k+2]*s,w),'YZX')
  knee.rotation.x=mix(knee.rotation.x,kicks[k+1]*fold,w)
  turn(foot,kicks[k+3],0,0)
 }
 return w
}
