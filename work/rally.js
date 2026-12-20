import * as T from 'three'
const {min,max,sqrt,sin,abs,random}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
const foot=n=>n===5||n>=13&&n<=15
// Keep a single analytic path for rendering, intercepts and the crossing test.
export function arc(from,end,duration,team,kind,wind=0,quality=1,force=.45){
 const start=from.clone(),v=end.clone().sub(start).divideScalar(duration)
 const side=kind===10||kind===13?1:kind===11||kind===14?-1:0
 const aggression=foot(kind)||kind===9?1:kind===0?.42:0
 const curve=side*1.12+(kind===0?v.x*.16:kind===12?1.8*(team?-1:1):0)
 const g=9.81+aggression*(.58+1.1*force)
 v.y+=.5*g*duration
 const spin=new T.Vector3(v.z*(.79+aggression*.51),curve*6+v.x*.42,-v.x*.87)
 return {age:0,start,v,spin,wind,curve,quality,force,g,duration,miss:false,crossed:false,team,kind,
 loc(t){
 const a=start.clone().addScaledVector(v,t)
 a.y-=.5*g*t*t
 a.x+=t*(duration-t)*curve+.5*wind*t*t
 return a
 },
 timeTo(y){return (v.y+sqrt(max(0,v.y*v.y+2*g*(start.y-y))))/g}}
}
export class Tactics{
 constructor(){this.history=[[],[]]}
 learn(team,x,z,kind){
 const samples=this.history[team]
 samples.push({x,z,kind})
 if(samples.length>6)samples.shift()
 }
 read(team){
 let short=0,wing=0,power=0
 for(const a of this.history[1-team]){
 short+=a.z<2.8?1:0
 wing+=a.x/3.6
 power+=foot(a.kind)||a.kind===9?1:0
 }
 const total=max(3,this.history[1-team].length)
 return {short:short/total,wing:wing/total,power:power/total}
 }
 cover(i,ball,depth,hits,level,blocker,dest){
 const team=i>>1,dir=team?-1:1,wing=i%2?1:-1
 const read=this.read(team),ability=team&&level!=null?[.42,.75,1][level]:.86
 const front=(ball<0?-1:1)===wing
 const shift=read.wing*ability
 dest.x=clamp(wing*1.96+ball*.18+shift*.66,-3.48,3.48)
 if(hits>0){
 dest.z=dir*(front?3.83-1.92*read.short*ability:5.85-.93*read.short*ability)
 if(blocker>=0&&hits===2){
 if(i===blocker)dest.set(clamp(ball*.95,-3.32,3.32),0,dir*.81)
 else dest.set(clamp(ball*-.26+shift,-2.1,2.1),0,dir*5.05)
 }else if(depth>4.3)dest.z+=dir*.42
 }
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
