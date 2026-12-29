import * as T from 'three'
const {min,max,abs,sin,cos}=Math
const lerp=(a,b,t)=>a+(b-a)*t
const sat=v=>min(1,max(0,v))
const smooth=x=>sat(x)**2*(3-2*sat(x))
import {footAttack} from './attacks.js'
export class Director {
 constructor(){this.frames=[]}
 reset(view){
 this.frames.length=0;this.last=null;this.saved=null
 document.getElementById('cinema').hidden=true
 view.clearDust()
 }
 touch(t,i,n,block){this.last={t,i,n,block}}
 capture(view,players,t,special=0){
 return {t,special,poses:players.map(p=>p.snapshot()),faces:players.map(p=>p.face.save()),ball:view.ball.position.clone(),q:view.ball.quaternion.clone()}
 }
 needsPose(t){return t-(this.frames.at(-1)?.t??-1)>=.021||t===this.last?.t}
 record(view,players,t,special){
 if(!view||!this.needsPose(t))return
 this.frames.push(this.capture(view,players,t,special))
 if(this.frames[0].t<t-3.6)this.frames.shift()
 }
 begin(view,players,now){
 const a=this.last
 if(!a||(!a.block&&a.n<5)||this.frames.length<18||now-a.t>3.86)return false
 this.saved=this.capture(view,players,now)
 this.camera=view.cam.position.clone()
 this.time=max(this.frames[0].t,a.t-.65)
 this.end=min(this.frames.at(-1).t,a.t+1.81)
 if(this.time>=a.t-.08)return false
 this.k=0
 const hit=this.frames.find(f=>f.t>=a.t)
 const pose=hit.poses[a.i]
 this.focus=new T.Vector3(pose[0],a.n===7?.84:1.51,pose[2])
 this.dir=a.i<2?1:-1
 this.side=this.focus.x>.25?-1:1
 this.dust=false
 view.clearDust()
 return true
 }
 step(dt){
 this.time+=dt*(.36+.55*smooth((abs(this.time-this.last.t)-.14)/.39))
 return this.time<this.end
 }
 apply(view,players,a,b,f){
 players.forEach((p,i)=>{
  p.playback(a.poses[i],b.poses[i],f)
  p.face.replay(a.faces?.[i],b.faces?.[i],f)
 })
 view.ball.position.copy(a.ball).lerp(b.ball,f)
 view.ball.quaternion.copy(a.q).slerp(b.q,f)
 }
 show(view,players,dt){
 const frames=this.frames,t=this.time,elapsed=t-this.last.t
 while(this.k<frames.length-2&&frames[this.k+1].t<t)this.k++
 const a=frames[this.k],b=frames[this.k+1]
 this.apply(view,players,a,b,sat((t-a.t)/(b.t-a.t)))
 view.aim.visible=view.marker.visible=view.target.visible=view.mound.visible=false
 const cam=view.cam,ball=view.ball.position
 const follow=smooth((elapsed-.09)/.82),wide=max(1,Math.min(2.15,1.27/cam.aspect))
 const tracking=this.focus.clone().lerp(ball,.14+.68*follow)
 tracking.y=max(.66,tracking.y)
 const radius=(4.25+2.46*follow)*wide,pan=.29+.37*elapsed
 cam.position.set(this.focus.x+radius*this.side*cos(pan),1.08+.96*follow+.28*(elapsed+.75),this.focus.z+this.dir*radius*sin(pan)-this.dir*follow*2.5)
 cam.position.x=Math.max(-7.58,Math.min(7.58,cam.position.x))
 cam.position.y+=3.31*follow;cam.position.z-=this.dir*follow*3.44
 if(this.alt){cam.position.set(tracking.x-3.2*this.side,4.38,tracking.z+this.dir*4.52)}
 cam.fov=47+5*follow;cam.updateProjectionMatrix()
 cam.lookAt(tracking)
 if(!this.dust&&elapsed>=(this.last.n===7?-.02:players[this.last.i].legsDown(this.last.n))){
 this.dust=true;view.puff(this.focus.x,this.focus.z,39)
 }
 view.draw(dt*.46,t>=b.t?b.special:a.special)
 }
 restore(view,players){
 if(!this.saved)return
 this.apply(view,players,this.saved,this.saved,0)
 view.cam.position.copy(this.camera);view.clearDust();this.saved=null
 document.getElementById('cinema').hidden=true
 }
}
let noise,sounds
const softTouch=n=>n===1||n===3||n===7||n===8||n===12||n===16
const footTouch=n=>n===0||n===4||footAttack(n)
function prepareNoise(audio){
 if(noise)return
 noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*2.5),audio.sampleRate)
 let data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
}
// Bake the existing effects during menu idle time. During a point the host
// only schedules one buffer instead of constructing up to 52 filter chains.
const clips=[[0,0,.34],[1,.34,.34],[6,.68,.34],[-2,1.02,.34],[-1,1.36,2.42],[-1,3.78,2.42]]
export async function prepareSfx(audio){
 prepareNoise(audio)
 if(sounds||typeof OfflineAudioContext==='undefined')return
 try{
  const rate=audio.sampleRate
  const mix=new OfflineAudioContext(1,Math.ceil(rate*6.2),rate)
  for(const [n,at] of clips)synthesize(mix,n,at)
  sounds=await mix.startRendering()
 }catch{/* Live synthesis remains available on restricted devices. */}
}
export function sfx(audio,n){
 if(sounds){
  const i=n===-1?(Math.random()<.5?4:5):n===-2?3:footTouch(n)?0:softTouch(n)?1:2
  const src=audio.createBufferSource()
  src.buffer=sounds
  src.connect(audio.destination)
  src.start(audio.currentTime,clips[i][1],clips[i][2])
  return
 }
 prepareNoise(audio)
 synthesize(audio,n,audio.currentTime)
}
function synthesize(audio,n,t){
 function burst(delay,duration,hz,q,gain,attack=.006){
 let start=t+delay,src=audio.createBufferSource(),band=audio.createBiquadFilter(),env=audio.createGain()
 src.buffer=noise;band.type='bandpass';band.frequency.value=hz;band.Q.value=q
 env.gain.setValueAtTime(.00001,start);env.gain.exponentialRampToValueAtTime(gain,start+attack)
 env.gain.exponentialRampToValueAtTime(.00001,start+duration)
 src.connect(band);band.connect(env);env.connect(audio.destination)
 src.start(start,0,duration)
 }
 if(n===-1){
 for(let i=0;i<6;i++)burst(i*.104,1.86,425+i*123,4,.084,.24)
 for(let i=0;i<46;i++)burst(.14+Math.random()*1.05,.085,1080+Math.random()*900,1,.029)
 return
 }
 const soft=softTouch(n),foot=footTouch(n)
 burst(0,.134,foot?1510:soft?420:840,.8,soft?.125:.22)
 burst(.014,.29,n===-2?360:soft?91:foot?186:135,2.4,.55)
 let osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.setValueAtTime(foot?208:soft?113:154,t)
 osc.frequency.exponentialRampToValueAtTime(52,t+.114)
 gain.gain.setValueAtTime(soft?.08:.155,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
 osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.16)
}
