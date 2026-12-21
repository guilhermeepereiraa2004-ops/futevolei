const fs=require('fs')
// Keep normal movement, physics and timing. Control just the final chance roll.
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0]
 .replace("src='let checks=[];'+src","src=src.replace('random()>=blockChance','window.roll>=blockChance');src='let checks=[];'+src")
function exercise(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 options.quality=1
 local(false)
 ready()
 function lift(team,quality=.98,depth=1.3,distance=2.3){
  turn=team
  const s=turn?-1:1
  players[(1-team)*2].pos.set(-1.93,0,-s*distance)
  players[team*2].pos.set(-1.61,0,s*2.25)
  launch(V(1,1.5,s*2.7),V(-1.6,2.5,s*depth),1.31,team,2,team*2,1,quality)
  return flight.shark
 }
 const press=code=>{for(const event of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(event,{code,bubbles:true}))}
 lift(1)
 check(localBlock()?.[4]==='prepare'&&!flight.shark,'no automatic block near net')
 ready()
 lift(1,.98,1.3,4.7)
 for(let j=0;j<55;j++)run(1/90)
 check(!flight.shark&&!flight.preparing&&flight.blocker===-1&&players[0].pos.z>3,'defense broken without input')
 ready()
 lift(1,.98,1.3,4.7)
 press('KeyE')
 check(localBlock()?.[4]==='wait'&&!flight.shark,'requested approach')
 for(let j=0;j<50&&!flight.shark;j++)run(1/90)
 check(localBlock()?.[4]==='jump'&&players[flight.shark.i].pos.z<=3,'enter zone after lift')
 press('KeyZ')
 check(!flight.preparing&&!flight.shark&&!players[0].airMove,'cancel on defense')
 for(let j=0;j<45;j++)run(1/90)
 check(players[0].pos.z>3,'return to regular coverage')
 ready()
 lift(1,.44,3.8);press('KeyE')
 check(flight.shark&&!flight.shark.committed,'preparing must not jump')
 ready()
 turn=1;players[0].pos.set(-1.55,0,1.8)
 launch(V(1,1.6,-3.1),V(-1.6,1.55,-2.6),1.58,1,1,2,1,.95)
 press('KeyE')
 check(localBlock()?.[4]==='wait','ordinary pass')
 hitKey(-1);run(1/90)
 check(localBlock()?.[4]==='jump','second-ball attack')
 const sample={delta:0,width:.095}
 check(blockChance(sample,0,0)===.78&&blockChance(sample,0,2)===.48&&
       blockChance(sample,.67,0)===0&&blockChance({...sample,delta:.096},0,0)===0,'limits')
 const play=(team,x,offset,roll,expect)=>{
  ready();window.roll=roll
  lift(team);press(team?'KeyE':'KeyN')
  const b=flight.shark,f=flight,id=1-team
  hitKey(6);aimX=x;aimZ=x>3?-2.4:-5.2;f.manualAim=true
  for(let j=0;j<160&&flight===f;j++){
   if(f.age>=b.at-offset&&b.delta==null){
    requestBlock(team)
    check(b.delta==null,'wrong owner')
    press(id?'KeyN':'KeyE')
    check(b.delta!=null,'keyboard')
    const delta=b.delta
    requestBlock(id,stats[2],0)
    check(b.delta===delta,'second try')
   }
   run(1/90)
  }
  check(b.committed&&active===(b.i^1)&&!flight.preparing,'coverage and reset')
  const next=flight,prior=teamStats[id][3]
  for(let j=0;j<50&&phase==='flight'&&flight===next;j++)run(1/90)
  const actual=!!flight.sharkReturn
  check(actual===expect,'result '+[team,x,offset,roll,actual,phase,turn,flash])
  check(teamStats[id][3]===prior+Number(expect),'record')
  if(expect){
   check(turn===team&&next.contact.z*sign(b.i)>0&&next.contact.y>=2.05,'own side')
   for(let j=0;j<30&&phase==='flight'&&!flight.crossed;j++)run(1/90)
   check(phase==='flight'&&flight.crossed,'return over net '+[phase,flash,pointReason])
  }
 }
 play(1,-1.6,0,0,true)
 play(0,-1.6,0,0,true)
 play(1,-1.6,0,.99,false)
 play(1,3.6,0,0,false)
 play(1,-1.6,.16,0,false)
 play(1,-1.6,-.14,0,false)
 // Playing against the CPU also offers the defender a choice.
 multi=null;conf.mode=0;conf.cup=0;conf.assist=0;conf.level=2;start()
 // Follow a normal serve and CPU attack without placing any player or forcing a set.
 kick()
 for(let j=0;j<620&&phase!=='point'&&!localBlock();j++)run(1/90)
 check(localBlock()?.[4]==='prepare'&&turn===1,'no prompt on the first CPU attack')
 press('KeyE')
 for(let j=0;j<550&&phase==='flight'&&!flight.shark;j++)run(1/90)
 check(localBlock()?.[4]==='jump'&&localBlock()[1]>150,'activation lost between touches')
 while(localBlock()?.[1]>4)run(1/90)
 press('KeyE')
 check(flight.shark?.committed,'first attack did not trigger a jump')
 ready()
 lift(1);press('KeyE');const solo=flight.shark
 flight.age=solo.at
 check(localBlock()&&blockHint().includes('E · Bloqueio Shark'),'solo prompt')
 press('KeyE')
 check(solo.committed,'solo input')
 const order=[1,2,0,3],names=['A','B','C','D']
 versus(order,names,0,0,true)
 ready()
 lift(1);stats[2]=21
 sent=0;socket={send:m=>window.saved=structuredClone(m)}
 sendFrame(350)
 const initial=window.saved
 const prep={type:'sharkBlock',id:1,seq:21,action:'prepare',left:0}
 onNet({...prep,id:2});onNet({...prep,seq:20});onNet({...prep,action:'jump'})
 check(!flight.preparing,'stale, wrong seat or premature jump')
 onNet(prep);onNet(prep)
 check(flight.shark&&!flight.shark.committed,'duplicate preparation jumped')
 onNet({...prep,action:'cancel'})
 check(!flight.preparing,'remote cancel')
 onNet(prep)
 const b=flight.shark
 flight.age=b.at
 check(!localBlock()&&b.i===0,'host sees wrong hint')
 sent=0;socket={send:m=>window.saved=structuredClone(m)}
 sendFrame(500)
 check(window.saved.sb[0]===0,'missing online cue')
 const packet={...prep,action:'jump'}
 onNet({...packet,id:2});onNet({...packet,seq:20})
 check(b.delta==null,'invalid guest or old sequence')
 flight.age+=.11
 onNet(packet)
 check(b.committed&&b.delta===0,'guest timing compensation')
 versus(order,names,0,1,true)
 const copy=window.saved
 socket={send:m=>window.sentBlock=m}
 onNet(initial);press('KeyE')
 check(window.sentBlock?.action==='prepare','guest prepares')
 onNet(copy)
 check(localBlock()&&blockHint().includes('Bloqueio Shark'),'guest HUD')
 press('KeyE')
 check(window.sentBlock?.type==='sharkBlock'&&window.sentBlock.seq===21&&window.sentBlock.action==='jump','guest request')
 versus(order,names,0,0,true)
 ready()
 const pad={index:0,buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]}
 Object.defineProperty(navigator,'getGamepads',{value:()=>[pad],configurable:true})
 lift(0)
 const tap=i=>{pad.buttons[i].pressed=true;gamepads();pad.buttons[i].pressed=false;gamepads()}
 gamepads();tap(1)
 check(flight.shark&&!flight.shark.committed,'B prepares')
 tap(0);check(!flight.preparing,'A cancels')
 tap(1)
 const pb=flight.shark;flight.age=pb.at;tap(1)
 check(pb.committed,'B')
 Object.defineProperty(navigator,'getGamepads',{value:()=>[]});gamepads()
 options.mobile=1;ready()
 lift(0)
 syncTouch();render(.016)
 return 'Timing, first attack, approach, retreat, position, coverage, keyboard, controller and online OK'
}
eval(setup+`;await p.setViewportSize({width:320,height:568})
console.log(await ev('('+exercise.toString()+')()'))
const block=p.locator('[data-key=SharkBlock]')
const box=await block.boundingBox()
if(!box||box.x<0||box.x+box.width>320||box.y+box.height>568)throw Error('Mobile layout '+JSON.stringify(box))
await block.click({timeout:2500})
if(!await ev('syncTouch();flight.preparing&&!flight.shark.committed'))throw Error('Mobile preparation')
await p.locator('[data-key=SharkCancel]').click({timeout:2500})
if(!await ev('syncTouch();!flight.preparing'))throw Error('Mobile cancel')
await block.click({timeout:2500})
await ev('flight.age=flight.shark.at;syncTouch()')
await block.click({timeout:2500})
if(!await ev('flight.shark.committed'))throw Error('Mobile input')
console.log('Mobile OK')
}finally{await b.close()} })()`)
