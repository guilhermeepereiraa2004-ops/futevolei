import {EAGLE} from './attacks.js'
// The host owns the two team meters.
export const specialNames=['','Cravada','Shark Martelo','Pingo Curto','Voo da Águia Especial']
export const specialMoves=[0,9,5,8,EAGLE]
export const specialOf=n=>n===EAGLE?4:n===5||n>=13&&n<=15?2:n===8||n===12?3:n===6||n>=9&&n<=11?1:0
export const validCharge=a=>Array.isArray(a)&&a.length===2&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=100)

export function defenseReward(f,quality,cpu){
 const beat=f?.beat
 if(!beat||beat.mode===3||!f.kind||f.free||f.block||f.miss)return 0
 if(!cpu&&(!f.defended||beat.delta==null))return 0
 const perfect=quality>=.90&&(cpu||Math.abs(beat.delta)<=beat.width)
 if(perfect)return beat.mode===2||beat.pressure>=.74?60:35
 return quality>=.64?10:0
}
export function canBoost(charge,h,kind,quality,depth){
 return charge===100&&h===2&&(kind===1||kind===3||kind===4)&&quality>=.84&&Math.abs(depth)<=2.1
}
// Deceleration moves the apex towards the attacker. Solve for the net at
// the same fraction of the flight used by arc() and the gesture preview.
export function crossingFraction(ratio,brake){
 if(!brake)return ratio
 const b=1+brake
 return 2*ratio/(b+Math.sqrt(Math.max(0,b*b-4*brake*ratio)))
}
// A tip hit farther off the net needs a little more court to land
// without looping up. Use the same limits for the aim marker and the hit.
export const tipDepth=(kind,z,depth=0)=>Math.min(kind===12?1.45:1.85,Math.max(1.12,1.32*depth,z))
export function specialTarget(id,x,z,depth){
 const short=id===3
 const minDepth=short?Math.max(.91,Math.min(1.38,depth)):Math.max(3.85,2.55*depth)
 const maxDepth=short?Math.max(minDepth,1.06):7.7
 return {x:Math.max(-3.77,Math.min(3.77,x)),z:Math.min(maxDepth,Math.max(minDepth,z))}
}
// Tips retain forward momentum all the way to the sand. Derive net
// clearance using the same modest drag that the renderer samples.
export function specialFlight(id,origin,end,paraguayan=false){
 const tip=id===0||id===3
 const z=Math.abs(end.z),depth=Math.abs(origin.z)
 const brake=id===4?.065:id===3?.34:tip?.25:id===1?.18:.09
 const g=id===4?13.7:id===3?14.4:tip?11.8:id===1?14.4:13.2
 const u=crossingFraction(depth/(depth+z),brake)
 const clearance=(2.365-origin.y*(1-u)-end.y*u)/(.5*g*u*(1-u))
 const range=Math.hypot(end.x-origin.x,end.z-origin.z)
 const duration=id===4?.305+.012*range:id===3?.603:id===2?.345+.012*range:id===1?.372+.014*range:paraguayan?.708:.741
 return {g,brake,duration:Math.max(duration,Math.sqrt(Math.max(0,clearance))+.006)}
}
