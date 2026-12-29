import * as T from 'three'
import {crossingFraction} from './specials.js'
const {min,max,sqrt,sin,abs,random}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
// Solve the launch for the chosen depth. A short serve still needs lift,
// whereas a deep ball should skim the net and keep its pace.
export function serveFlight(origin,end,skill=0){
 const u=abs(origin.z)/(abs(origin.z)+abs(end.z))
 const g=10.54+.32*skill
 const crossing=2.57-.115*skill
 const lift=crossing-origin.y*(1-u)-end.y*u
 return {g,duration:sqrt(2*lift/(g*u*(1-u)))}
}
import {EAGLE,footAttack as foot} from './attacks.js'
// Blend towards a driven header only when the player charges the shot.
// A deep cross-court lob keeps its arc and descends behind a shallow pair.
export function headerFlight(n,drive,lob,origin,end,base,gravity){
 const distance=Math.hypot(origin.x-end.x,origin.z-end.z)
 const g=gravity+((lob?16.75:13.05)-gravity)*drive
 const target=lob?.776+.009*distance:(n===9?.431:n===10?.557:.465)+.015*distance
 const duration=base+(target-base)*drive
 const u=Math.abs(origin.z)/(Math.abs(origin.z)+Math.abs(end.z))
 const clearance=(2.343-origin.y*(1-u)-end.y*u)/(.5*g*u*(1-u))
 return {g,duration:max(duration,sqrt(max(0,clearance))+.006)}
}
// The short Shark clears the net by adjusting launch speed, without a late stall.
export function sharkFlight(n,drive,origin,end,base,gravity){
 const distance=Math.hypot(origin.x-end.x,origin.z-end.z)
 const short=n===15,brake=.085*drive
 const g=gravity+((short?12.6:13.2)-gravity)*drive
 const target=n===EAGLE?.356+.015*distance:(short?.469:.414)+.017*distance
 const u=crossingFraction(abs(origin.z)/(abs(origin.z)+abs(end.z)),brake)
 const clearance=(2.343-origin.y*(1-u)-end.y*u)/(.5*g*u*(1-u))
 return {g,brake,duration:max(base+(target-base)*drive,sqrt(max(0,clearance))+.006)}
}
// Keep a single analytic path for rendering, intercepts and the crossing test.
export function arc(from,end,duration,team,kind,wind=0,quality=1,force=.45,gravity,brake=0){
 const start=from.clone(),v=end.clone().sub(start).divideScalar(duration)
 // For a cut shot the chosen target already determines the diagonal.
 // Keep spin on the mesh without adding a second sideways impulse.
 const shortShot=kind===8||kind===10||kind===12||kind===15||foot(kind)&&abs(end.z)<=3.45
 const side=kind===13?1:kind===11||kind===14?-1:0
 const aggression=foot(kind)||kind===9?1:kind===0?.42:0
 const curve=shortShot?0:kind===0?v.x*.025:side*1.12
 const g=gravity??(9.81+aggression*(.58+1.1*force))
 v.y+=.5*g*duration
 const spin=new T.Vector3(v.z*(.79+aggression*.51),curve*6+v.x*.42,-v.x*.87)
 if(kind===0)spin.multiplyScalar(.075)
 const netTime=v.z?duration*crossingFraction(-start.z/(duration*v.z),brake):Infinity
 return {age:0,netTime,start,v,spin,spinAxis:spin.clone().normalize(),spinSpeed:spin.length(),wind,curve,shortShot,quality,force,g,duration,miss:false,crossed:false,team,kind,
 loc(t,out=new T.Vector3()){
 const a=out.copy(start).addScaledVector(v,t)
 a.y-=.5*g*t*t
 if(brake){
 const advance=brake*t*(1-t/duration)
 a.x+=v.x*advance;a.z+=v.z*advance
 }
 // Compensate for the breeze when aiming a short shot.
 a.x+=shortShot?.5*wind*t*(t-duration):t*(duration-t)*curve+.5*wind*t*t
 return a
 },
 timeTo(y){return (v.y+sqrt(max(0,v.y*v.y+2*g*(start.y-y))))/g}}
}
export class Tactics{
 constructor(){this.history=[[],[]];this.reads=[]}
 learn(team,x,z,kind){
 const samples=this.history[team]
 this.reads[1-team]=null
 samples.push({x,z,kind})
 if(samples.length>6)samples.shift()
 }
 read(team){
 if(this.reads[team])return this.reads[team]
 let short=0,wing=0,power=0
 for(const a of this.history[1-team]){
 short+=a.z<2.8?1:0
 wing+=a.x/3.6
 power+=foot(a.kind)||a.kind===9?1:0
 }
 const total=max(3,this.history[1-team].length)
 return this.reads[team]={short:short/total,wing:wing/total,power:power/total}
 }
 cover(i,ball,depth,hits,level,blocker,dest){
 const team=i>>1,dir=team?-1:1,wing=i%2?1:-1
 const read=this.read(team),ability=team&&level!=null?[.42,.75,1][level]:.86
 const front=(ball<0?-1:1)===wing
 const shift=read.wing*ability
 dest.x=clamp(wing*1.96+ball*.18+shift*.66,-3.48,3.48)
 if(hits>0){
 dest.z=dir*(front?3.83-1.92*read.short*ability:5.85-.93*read.short*ability)
 // The front player shades the net, the other covers the seam.
 if(team&&level===2){
 dest.x=clamp(wing*1.77+ball*.10+shift*.55,-3.22,3.22)
 dest.z=dir*(front?3.21-.98*read.short:4.92-1.12*read.short)
 }
 if(blocker>=0&&hits===2){
 if(i===blocker)dest.set(clamp(ball*.95,-3.32,3.32),0,dir*.81)
 else dest.set(clamp(ball*-.26+shift,-2.1,2.1),0,dir*5.05)
 }else if(depth>4.3)dest.z+=dir*.42
 }
 }
 // Compare travel to the likely interception, not to the bounce.
 // Read positions and momentum once, before the attacker leaves the sand.
 finish(team,players,source,special){
 const receivers=players.slice(team?0:2,team?2:4).map(p=>({
 x:p.pos.x+clamp(p.vel.x*.19,-.78,.78),
 z:abs(p.pos.z+clamp(p.vel.z*.19,-.78,.78))
 }))
 const recent=this.history[team].slice(-3)
 const repeated=recent.filter(p=>p.z<2.65).length
 let best=-Infinity,choice
 for(const x of [-3.54,-1.68,0,1.68,3.54]){
 for(const z of [1.34,5.34,7.35]){
 const tip=z<2
 if(tip&&abs(source.z)>2.55)continue
 const line=abs(x-source.x),hard=abs(x)>.5||z>6
 const meet=tip?.96:hard?.83:.78
 const cx=source.x+(x-source.x)*meet
 const cz=tip?z+.94:z*meet-abs(source.z)*(1-meet)+.34
 const gap=min(...receivers.map(p=>Math.hypot(p.x-cx,p.z-cz)))
 const time=tip?(special?.59:.77):special?.40:hard?.49+.018*z:.62
 const reach=6.35*max(0,time-(tip?.19:.255))*(tip?.85:.76)
 const last=recent.at(-1)
 const repeat=last&&abs(last.x-x)<1&&abs(last.z-z)<2
 const score=gap-reach-.044*line-(repeat?.85:0)-(tip?.60*repeated:0)+random()*.4
 if(score>best){
 best=score
 choice={x,z,kind:tip?(special||random()>.3?8:12):hard?5:9}
 }
 }
 }
 return choice
 }
 // Sample open zones against a short extrapolation of each opponent's movement.
 target(team,players,level){
 const opponents=players.slice(team?0:2,team?2:4)
 const zones=[[-3.21,6.74],[3.21,6.74],[0,5.72],[-2.76,1.63],[2.76,1.63],[0,1.7]]
 let best=-Infinity,choice
 for(const [x,z] of zones){
 const gap=min(...opponents.map(p=>Math.hypot(p.pos.x+p.vel.x*.18-x,abs(p.pos.z+p.vel.z*.18)-z)))
 const last=this.history[team].at(-1),recent=this.history[team].slice(-3)
 const shortRun=recent.filter(p=>p.z<2.65).length
 const score=gap+random()*[5.5,2.45,1.1][level]-(last&&abs(last.x-x)<1&&abs(last.z-z)<2?1.35:0)-(z<2.65?shortRun*1.13:0)
 if(score>best){best=score;choice={x,z}}
 }
 let {x,z}=choice
 const kind=z<2?random()<.32?12:8:abs(x)<.8?9:random()<.27?6:[5,5,13,14][Math.floor(random()*4)]
 return {x,z,kind}
 }
}
