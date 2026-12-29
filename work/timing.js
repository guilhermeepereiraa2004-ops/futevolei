// Seconds of simulation time. All three sets share a cue at chest height,
// even though the thigh and instep meet the ball later on the descent.
const {abs,min,max,hypot,round}=Math
const clamp=x=>max(0,min(1,x))
// A remote tap makes a full round trip through the relay. Move only the
// cue, leaving the host's collision time and green window untouched.
export function cueAdvance(beat,hostMs,peerMs){
 if(!beat)return 0
 const rtt=min(hostMs,260)+min(peerMs,260)
 return round(max(0,min(460,beat.at*1000-180,rtt-12)))
}
export function timingWindow(f,h,contact,distance,dive){
 if(h>1||f.block||f.free)return null
 let pressure=1-f.quality
 if(!h){
  // Measure the run to the planned contact, not the distance to the ball in flight.
  const stretch=max(clamp(distance/max(1,contact*6.35)),clamp((distance-1)/4.5))
  const pace=clamp((hypot(f.v.x,f.v.z)-6)/7)
  // Serve velocity comes from its trajectory. The CPU's random force
  // parameter must not change the cue on two otherwise identical serves.
  const serve=f.kind===0
  const power=serve?0:clamp(((f.force??.4)-.4)/.6)
  // Either a hard hit or a long run can demand timing. Both together are hardest.
  const difficulty=.5*max(pace,power,stretch)+.2*pace+.125*power+.175*stretch
  pressure=dive?.46+.54*difficulty:difficulty
  if(f.special)pressure=max(pressure,.85)
  if(!serve&&!dive&&pressure<.43)return null
 }
 const mode=h?3:dive?2:1
 const lead=min(contact*.52,mode===2?.39:mode===3?.32:.27)
 const tip=!h&&(f.kind===8||f.kind===12)
 const width=min(lead*.54,mode===3?.123-.055*pressure:f.special?(tip?.035:.040)-.008*pressure:tip?.093-.048*pressure:.146-.098*pressure)
 return {mode,at:max(0,contact-lead),width,pressure}
}
export function markTime(beat,age,remote){
 if(!beat||beat.delta!=null)return
 // Allow bounded delivery lag based on the cue seen by a guest.
 const left=beat.at-age
 beat.delta=Number.isFinite(remote)?max(left,min(left+.24,remote/1000)):left
}
export function timingScore(beat){
 if(!beat)return 1
 if(beat.delta==null)return .35-.18*beat.pressure
 const miss=max(0,abs(beat.delta)-beat.width)
 const severity=miss/(beat.mode===3?.093+beat.width*.78:.071+beat.width*.61)
 return .065+.935/(1+severity*severity)
}
export function passQuality(base,h,previous,beat,cpu,level,roll){
 const touch=cpu?1-(beat?.pressure||0)*(.13+.63*roll)*[1.14,.82,.43][level]:timingScore(beat)
 // A great set can rescue part of a bad pass, but cannot erase the chase.
 return clamp(min(base,touch)*(h?.29+.71*previous:1))
}
export function passPath(h,q,origin,mate,side,random){
 const loss=1-q,reach=loss**1.38
 const away=mate.x>0?-1:mate.x<0?1:origin.x>0?-1:1
 const base=h?max(-2.65,min(2.65,mate.x)):max(-2,min(2,mate.x*.56+origin.x*.24))
 const scramble=h?0:clamp((.34-q)/.25)
 const wide=away*((h?1.9:4.85)*reach+1.65*scramble)
 const x=base+wide+(random-.5)*loss*.94
 const z=h?1.19+4.95*loss:2.64+4.97*reach+1.14*scramble
 return {x,z:side*z,loss,scramble}
}
// Compact optional payload on the existing pose frame. An offset is relative
// to the host's simulation clock, never the wall clock of another device.
export function cuePacket(f,remote=false){
 const b=f.beat
 if(!b&&!f.result&&!f.free&&!f.defended)return
 const advance=remote&&b?.delta==null&&!f.defended?b?.advance||0:0
 return [b?.mode||0,b?round((b.delta??b.at-f.age)*1000)-advance:0,b?round(b.width*1000):0,b?.delta!=null||f.defended?1:0,f.result||0,f.free?1:0]
}
export function remoteCue(packet,elapsed){
 if(!Array.isArray(packet)||packet.length!==6||!packet.every(Number.isFinite))return
 const [mode,left,width,locked,result,free]=packet
 if(![0,1,2,3].includes(mode)||width<0||width>150||abs(left)>5000||!Number.isInteger(result)||result<0||result>4)return
 return [mode,locked?left:left-min(260,max(0,elapsed)),width,locked,result,free]
}
const results=['','Boa','Afastada','No sufoco','Desvio']
export function timingTip(packet,mobile,alt,h,chosen,incoming,pad=false,receiving=false){
 if(!packet)return ''
 const [mode,left,width,locked,result,free]=packet
 if(free||h===2&&result>=3)return pad?'Bola de graça · '+pad[0]+' para devolver':mobile?'Bola de graça · toque para devolver':'Bola de graça · ataque ou Espaço'
 if(!mode)return result&&h===2?'Levantamento '+(result===1?'preciso':result===2?'afastado':'difícil')+' · '+(mobile?'Toque para atacar':'Ataque e mire'):''
 const defense=pad?pad[0]:alt?'U':'Z'
 const keys=mode===3?pad?'Levantar':(mobile?'Levantar':alt?'U I O':'Z X C')
  :receiving?(mobile?'Defesa · '+chosen:defense+' · Recepção')
  :mobile?'Defesa':defense+' · Defesa'
 const good=abs(left)<=width
 const label=locked?(good?'No tempo':left>0?'Cedo':'Tarde'):good?'Agora':left<0?'Tarde':mode===3&&result>1?results[result]:'No verde'
 const pos=max(0,min(100,70-left/10))
 const state=good?'good':left<0||locked?'late':''
 const cue=locked||mode===4?chosen:mode===2?(mobile?'Defesa':defense)+' · Rasgada':incoming?(mobile?'':defense+' · ')+incoming:keys
 return '<span class="rhythm '+state+'"><span>'+cue+' · <strong>'+label+'</strong></span><span class="rail"><span style="width:'+width/5+'%"></span><b style="left:'+pos.toFixed(1)+'%"></b></span></span>'
}
