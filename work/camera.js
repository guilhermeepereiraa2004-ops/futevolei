import {options} from './performance.js'
const {min,max,atan2,atan,tan,sin,cos,PI,exp}=Math
const clamp=(x,a,b)=>max(a,min(x,b)),rad=PI/180
// Fit the ball and the athletes before framing the stands. Keep a clear band for thumbs.
export function mobileCamera(){
 let previous=0,tilt=0,width=0
 function reset(){previous=0}
 function follow(cam,players,player,ball,dt,side=1,screenHeight=innerHeight){
 const C=cam.position,a=cam.aspect,portrait=a<.85||Math.round(screenHeight*a)<=460&&a<1.1,still=options.camera===1,close=options.camera===2
 const resetFrame=previous!==a
 previous=a
 const move=resetFrame?1:1-exp(-dt*4.6)
 // Distances are measured from the viewer's end. X remains in world space.
 const first=side===1?0:2
 const p=players[first].pos,q=players[first+1].pos
 const near=still?10:max(4,side*p.z,side*q.z,side*ball.z)
 const depth=clamp((near-4)/5.5,0,1)
 const targetZ=(portrait?13.45:14.8)+depth*(portrait?4.2:3.1)-(close?.8:0)
 const z=max(side*C.z+move*(targetZ-side*C.z),near+6.6)
 C.z=side*z
 const height=portrait?5.55:3.82
 C.y+=move*(height-C.y)
 const y=C.y
 const floor=atan2(y+.12,z-near-.32)
 let top=atan2(y-2.55,z+9.4)
 top=min(top,still?atan2(y-5,z-6):atan2(y-ball.y-.47,max(2,z-side*ball.z)))
 // Short viewports need additional room above the controls. Preserve the
 // original framing when the phone has enough vertical space.
 const bottom=portrait?clamp(1-169/screenHeight,.56,.69):clamp(1-65/screenHeight,.73,.827)
 const ceiling=portrait?clamp(71/screenHeight,.145,.21):clamp(49/screenHeight,.175,.215)
 const fromTop=1-2*ceiling,fromBottom=2*bottom-1
 let half=tan((floor-top)/(2*(bottom-ceiling)))
 half=clamp(half,tan((portrait?(close?23:26):(close?14.5:16))*rad),tan((portrait?36:30)*rad))
 const focus=player.pos
 // Project the ground corners of the players into the horizontal field.
 const need=(u,v,padding)=> (Math.abs(u.x-v.x)+padding)/(a*max(4,2*z-side*(u.z+v.z)))
 if(portrait&&!still){
 const fit=max(need(ball,focus,1.05),need(p,q,1.32),need(ball,p,.75),need(ball,q,.75))
 half=max(half,min(.77,fit))
 }
 if(resetFrame)width=half
 width+=(half-width)*(1-exp(-dt*(half>width?10:3.4)))
 width=still&&portrait?.76:max(width,half*.95)
 const limitBottom=floor-atan(fromBottom*width),limitTop=top+atan(fromTop*width)
 let goal=portrait?limitBottom:(limitBottom+limitTop)*.5
 if(limitTop<limitBottom)goal=limitTop
 if(resetFrame)tilt=goal
 tilt+=(goal-tilt)*(1-exp(-dt*5))
 tilt=clamp(tilt,min(limitBottom-.035,limitTop),limitTop+.014)
 // Center the rally in portrait, without camera jumps as control switches.
 let lower=-5,upper=5
 for(const point of [p,q,players[2-first].pos,players[3-first].pos,focus,ball]){
 const range=width*a*((z-side*point.z)*cos(tilt)+(y-point.y)*sin(tilt))-(point===ball?.31:.60)
 if(point===ball){lower=min(lower,point.x+range);upper=max(upper,point.x-range)}
 lower=max(lower,point.x-range);upper=min(upper,point.x+range)
 }
 const x=still?0:portrait?.35*focus.x+.36*ball.x+.145*(p.x+q.x):.22*focus.x+.18*ball.x
 const center=lower>upper?(lower+upper)*.5:clamp(x,lower,upper)
 C.x+=move*((still?0:center)-C.x)
 if(!still&&portrait&&lower<=upper)C.x=clamp(C.x,lower-.13,upper+.13)
 cam.fov=2*atan(width)/rad
 cam.updateProjectionMatrix()
 cam.lookAt(C.x,y-sin(tilt),side*(z-cos(tilt)))
 }
 return {reset,follow}
}
