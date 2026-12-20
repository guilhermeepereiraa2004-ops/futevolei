// Local joint angles (radians), time relative to impact. Smooth, monotone
// tangents keep the kick moving through contact without bending joints past
// the authored extremes. All tracks are built once, outside the frame loop.
const {min,max,abs}=Math
const mix=(a,b,w)=>a+(b-a)*w
function fade(a,b,t){
 const u=min(1,max(0,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
function track(rows){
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
 [-.66,.86, .01,-.10, .02,-.07, .21, .06, .01,-.30],
 [-.53,.69, .08,-.28, .06,-.13, .38, .16,-.09,-.54],
 [-.40,.92,-.08,-.25, .09,-.04,-.12, .05,-.12,-.30],
 [-.29,1.31,-.45,-.12,.13,.025,-.21,-.08,-.12,.09],
 [-.16,1.60,-1.03,.14,.21,.045,-.15,-.23,-.06,.39],
 [-.06,1.699,-1.41,.34,.24,.023,-.05,-.30,-.02,.52],
 [0,1.714,-1.59,.44,.22,0,0,-.32,0,.53],
 [.11,1.587,-1.88,.56,.09,-.048,.13,-.32,.09,.51],
 [.23,1.29,-2.02,.48,-.07,-.096,.29,-.25,.18,.55],
 [.35,.83,-1.92,.30,-.18,-.12,.37,-.11,.23,.63],
 [.435,.455,-1.65,.16,-.19,-.12,.49,.02,.17,.58],
 [.52,.206,-1.29,.05,-.09,-.12,.57,.22,.10,.45],
 [.59,.19,-1.03,-.06,-.06,-.09,.64,.27,.11,.28],
 [.72,.33,-.47,-.14,-.08,.035,.81,.18,.14,-.21],
 [.85,.58,-.11,-.13,-.06,.084,.70,.02,.14,-.32],
 [1.04,.84,.01,-.02,0,.01,.22,0,0,-.13]
])
// Thigh pitch, knee flexion, spread, ankle for each leg.
const scissor=track([
 [-.62,-.53, .94,.14,-.34,-.55,1.03,.16,-.49],
 [-.51,-.71,1.54,.19,-.78,-1.02,1.42,.16,-.38],
 [-.40,-.11, .45,.14, .11,-1.21,1.63,.19, .16],
 [-.29, .28, .95,.16, .40,-1.39,1.36,.24, .07],
 [-.19,-.23,1.61,.24, .49,-1.27, .67,.34, .27],
 [-.105,-1.08,1.46,.31,.22,-.84,.38,.36,.47],
 [-.045,-1.65,.79,.30,-.06,-.46,.49,.29,.45],
 [0,-1.86,.16,.2614,-.23,-.20,.74,.20,.44],
 [.055,-2.035,.13,.22,-.34,-.08,.99,.18,.43],
 [.163,-2.03,.51,.22,-.23,-.16,1.22,.17,.29],
 [.30,-1.84,1.04,.26,.06,-.40,1.40,.21,.12],
 [.435,-1.62,1.11,.29,.21,-.55,1.44,.26,.34],
 [.54,-1.23,1.28,.25,.51,-.81,1.14,.23,.43],
 [.61,-1.08,1.33,.21,.49,-1.01,1.24,.27,.50],
 [.72,-1.21,1.97,.27,.02,-1.19,2.16,.28,.07],
 [.87,-1.08,1.76,.23,-.39,-.74,1.73,.26,-.68],
 [1.02,-.57,1,.15,-.45,-.41,1.04,.16,-.60]
])
// Upper arm swing, abduction, elbow bend per side. Offset the arm beats
// from the leg swing so the arms can open and brace before the hips land.
const brace=track([
 [-.63,.4,.36,-1.02,.15,.41,-1.3],
 [-.50,1.14,.49,-.46,.82,.48,-.78],
 [-.355,-.97,.64,-1.13,-1.32,.44,-1.08],
 [-.255,-2.21,.61,-.61,-1.72,.76,-.71],
 [-.14,-1.64,1.02,-.51,.26,1.24,-.56],
 [0,-.64,1.24,-.46,1.16,1.09,-.41],
 [.18,.29,1.36,-.46,1.71,.71,-.37],
 [.35,1.47,.58,-.33,1.83,.42,-.29],
 [.438,1.64,.35,-.46,1.55,.36,-.60],
 [.52,1.78,.47,-1.48,1.64,.49,-1.74],
 [.63,1.23,.54,-1.34,.48,.66,-1.44],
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
export const isShark=n=>n===5||(n>=13&&n<=15)
export function airborne(n,t,land,hip,body,head,arms,legs,side,feint){
 const overheadKick=isShark(n),u=t/land
 const w=overheadKick?fade(-.65,-.47,t)*(1-fade(.78,1.04,t)):fade(-1.8,-1.22,u)*(1-fade(1.33,1.91,u))
 if(!w)return 0
 const turn=(bone,x,y,z)=>bone.rotation.set(mix(bone.rotation.x,x,w),mix(bone.rotation.y,y,w),mix(bone.rotation.z,z,w))
 const shift=(x,y,z)=>hip.position.set(mix(hip.position.x,x,w),mix(hip.position.y,y,w),mix(hip.position.z,z,w))
 const shoulder=n===16,drive=n===9,tip=n===8||n===12
 const line=n===10?-.49:n===11?.49:shoulder?-.68:0
 const hammer=drive?1:tip?-.6:shoulder?-.78:0
 const swing=overheadKick?brace(t):sweep(u)
 const kicks=overheadKick?scissor(t):tuck(u)
 const hit=fade(-.85,-.08,u)*(1-fade(.10,.91,u))
 if(overheadKick){
  const [y,tilt,yaw,bank,z,pivot,twist,roll,look]=overhead(t)
  const cut=(n===13?1:n===14?-1:0)*hit
  shift(-.075*fade(.18,.45,t)*(1-fade(.56,.92,t)),y,z)
  turn(hip,tilt,yaw+.32*cut,bank)
  turn(body,pivot,twist-.13*cut,roll)
  turn(head,look,.34*cut-.15*twist,.11*bank)
 }else{
  const [y,z,tilt,yaw,bank,bend,twist,neck]=header(u)
  const peak=drive?.105:tip?-.02:shoulder?-.201:0
  const aim=n===12?-.42*Math.sin(t*10):line
  const crack=fade(-.26,.26,u)*2-1
  const release=fade(-.58,-.20,u)*(1-fade(.35,.96,u))
  shift(.065*bank*side,y+peak*max(0,1-u*u),z)
  turn(hip,tilt,yaw,bank)
  turn(body,bend+hit*(shoulder?-.39:tip?-.195:drive?.02:n>9?-.03:0)+.16*hammer*crack*release,
       twist+aim*release+feint*.41,(shoulder?.31:0)*hit+bank*.45)
  turn(head,neck+(drive?.24:0)*hit-.08*hammer*release*crack,aim*.33*hit+feint*.48-.26*twist,-bank*.61)
 }
 for(let i=0;i<2;i++){
  const {s,upper,elbow,hand}=arms[i],{thigh,knee,foot}=legs[i]
  const a=i*3,k=i*4
  const compact=shoulder?hit:0
  upper.rotation.set(mix(upper.rotation.x,mix(swing[a],.64,compact),w),mix(upper.rotation.y,s*.12*hit,w),mix(upper.rotation.z,s*mix(swing[a+1],.38,compact),w),'ZXY')
  elbow.rotation.x=mix(elbow.rotation.x,swing[a+2],w)
  turn(hand,.16*Math.sin(7*t+s),s*.09,s*(.11+.14*hit))
  const fold=overheadKick?1:1+hammer*.34*hit
  thigh.rotation.set(mix(thigh.rotation.x,kicks[k]*fold,w),mix(thigh.rotation.y,.09*s,w),mix(thigh.rotation.z,kicks[k+2]*s,w),'YZX')
  knee.rotation.x=mix(knee.rotation.x,kicks[k+1]*fold,w)
  turn(foot,kicks[k+3],0,0)
 }
 return w
}
