const fs=require('fs')
const setup=fs.readFileSync('work/sim.cjs','utf8').split('let shot=async')[0]
function exercise(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 options.quality=1
 const make=index=>({index,buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]})
 const a=make(1),b=make(3)
 let devices=[null,a]
 Object.defineProperty(navigator,'getGamepads',{value:()=>devices,configurable:true})
 const step=(n,on,p=a)=>{p.buttons[n].pressed=on;gamepads()}
 const tap=(n,p=a)=>{step(n,true,p);step(n,false,p)}
 check(document.title==='Maré Alta','title '+document.title)
 gamepads()
 check(!document.querySelector('.padNav').hidden&&document.querySelector('.padNav').textContent.includes('Confirmar'),'idle menu prompts')
 tap(0)
 check(document.querySelector('[data-do=start]'),'open quick match')
 tap(0)
 check(state==='play'&&phase==='ready','start '+state)
 const mouse=()=>window.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse'}))
 mouse();gamepads();render(.016)
 check($('bar').textContent.includes('Sacar')&&$('bar').textContent.includes('Voo da Águia')&&!$('bar').textContent.includes('Espaço'),'mouse must keep gamepad prompts')
 devices=[];gamepads();render(.016)
 check($('bar').textContent.includes('Espaço'),'keyboard after disconnect')
 a.id='DualSense Wireless Controller';devices=[null,a];gamepads();render(.016)
 check($('bar').querySelector('kbd').textContent==='✕'&&$('tip').textContent.includes('✕')&&!$('tip').textContent.includes('A /'),'PS prompts')
 devices=[];gamepads();delete a.id;devices=[null,a];gamepads()
 present=0;a.axes=[.8,-.4,0,0]
 step(0,true);render(.016)
 check(phase==='ready'&&view.aim.position.x>2.5&&$('bar').textContent.includes('A / ✕'),'hold and preview')
 step(0,false)
 check(phase==='kick'&&aimX>2.5&&aimZ< -5.9,'serve')
 a.axes=[0,0,0,0]
 tap(9);check(state==='paused','pause');tap(9);check(state==='play','resume')
 tap(9);tap(1);check(state==='play'&&phase==='kick','B must resume the paused match')
 const prep=hits0=>{
  start();present=0;turn=0
  if(!hits0)launch(V(0,2.4,-1.3),V(-1.4,.112,1.7),.84,0,0,0,8)
  else launch(V(1,1.5,2.7),V(-1.6,hits0===1?1.55:2.5,1.3),1.31,0,hits0,0,1)
  gamepads()
 }
 launch(V(-.5,2.6,-1.4),V(-1.6,.112,6.7),.79,0,0,0,9,1,.94)
 gamepads();render(.016)
 const planned=shot
 tap(5)
 check(shot===planned&&autoTouch()&&!flight.defended&&!$('bar').textContent.includes('De primeira'),'RB must leave reception alone')
 prep(0)
 render(.016);check($('bar').textContent.includes('Defesa')&&$('tip').textContent.includes('A / ✕'),'defense hints')
 flight.age=flight.beat.at
 step(0,true);check(shot===7&&queued,'slide '+shot)
 prep(1);check(!queued,'held defense must not select chest');step(0,false)
 for(const [i,move] of [[0,1],[2,3],[1,4],[3,6]]){
  prep(1);render(.016);check($('bar').textContent.includes('Coxa'),'lift hints');tap(i);check(queued&&shot===move,'lift '+i+' -> '+shot)
 }
 for(const [i,move] of [[0,6],[1,5],[3,16],[2,EAGLE]]){
  prep(2);render(.016)
  const labels=$('bar').textContent
  check(labels.includes('B / ○Shark')&&labels.includes('X / □Voo da Águia')&&labels.includes('A / ✕Cabeçada')&&!labels.includes('LB / L1'),'attack hints')
  tap(i);check(queued&&shot===move,'attack '+i+' -> '+shot)
  check(strikePower(shot)===(i===3?0:1),'full power on tap '+i)
 }
 prep(2);step(0,true);a.axes[1]=1;gamepads();check(shot===8&&flight.manualAim,'tip '+shot)
 step(0,false);check(flight.releasedAt!=null,'release')
 a.axes=[0,0,0,0];prep(2);step(0,true)
 a.axes[1]=1;gamepads();gamepads();check(shot===8,'sustained down')
 a.axes[1]=0;gamepads();a.axes[1]=1;gamepads();step(0,false)
 check(shot===12&&flight.releasedAt!=null&&!keys.KeyX&&!keys.Attack12,'double down')
 a.axes=[0,0,0,0];prep(2);flight.eligible=flight.armed=true
 render(.016);check($('bar').textContent.includes('A / ✕Cravada'),'special hints')
 tap(0);check(shot===6&&queued,'special header')
 prep(2);flight.eligible=flight.armed=true
 a.axes[3]=1;tap(0);check(shot===8,'special tip')
 a.axes=[0,0,0,0];prep(2);charge[0]=100;flight.eligible=flight.armed=true
 render(.016);check($('bar').textContent.includes('X / □Voo da Águia Especial'),'eagle special hints')
 step(2,true);a.axes[0]=.8;gamepads();step(2,false)
 check(queued&&shot===EAGLE&&boostFor(shot)===4&&aimX>2&&charge[0]===100,'special eagle input')
 a.axes=[1,0,0,0];prep(1);check(keys.KeyD,'movement')
 devices=[];gamepads();check(!keys.KeyD&&!pads.active(0),'disconnect')
 ready();devices=[null,a];step(0,true);devices=[];gamepads()
 check(phase==='ready','unplug while serving')
 a.buttons[0].pressed=false;a.axes[0]=0
 b.id='Xbox Wireless Controller'
 local(false);devices=[null,a,null,b];serve=1;ready();gamepads()
 render(.016)
 check($('bar').querySelectorAll('.keyRow')[1].textContent.includes('ASacar'),'J2 Xbox prompts when idle')
 tap(0);check(phase==='ready','wrong server')
 b.axes[0]=1;step(0,true,b);render(.016)
 check($('bar').textContent.includes('J2 · Controle'),'J2 hints')
 devices[1]=null;gamepads();step(0,false,b)
 check(phase==='kick'&&aimX>3,'J2 serve after J1 disconnect')
 home();devices=[null,a]
 versus([0,0,1,1],['A','B','C','D'],0,1,true)
 const sent=[];socket={send:m=>sent.push(m),close(){}}
 serve=1;ready();gamepads();a.axes[0]=1;tap(0)
 check(sent.some(m=>m.type==='serve'&&m.x< -3),'guest aim '+JSON.stringify(sent))
 a.axes[0]=0;tap(9);check($('leaveGame')?.open,'leave dialog')
 tap(1);check(!$('leaveGame')?.open&&state==='play','cancel exit')
 return 'OK menus, serve, defense, sets, attacks, pause, disconnect, local, guest'
}
eval(setup+";console.log(await ev('('+exercise.toString()+')()'))}finally{await b.close()} })()")
