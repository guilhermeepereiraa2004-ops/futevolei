// Standard Gamepad layout. Button positions stay stable across Xbox and PS.
const xbox=['A','B','X','Y','LB','RB','Start']
const playstation=['✕','○','□','△','L1','R1','Options']
const generic=xbox.map((k,i)=>i===6?k:k+' / '+playstation[i])
function labelsFor(id){
 if(/playstation|dualshock|dualsense|054c|sony interactive/i.test(id))return playstation
 if(/xbox|xinput|045e/i.test(id))return xbox
 return generic
}
function menuHints(labels){
 const nav=document.querySelector('.padNav')
 if(nav&&nav.dataset.layout!==(labels?.[0]||'')){
  nav.dataset.layout=labels?.[0]||''
  nav.hidden=!labels
  nav.innerHTML=labels?'<span><kbd>↕ ↔</kbd> Navegar</span><span><kbd>'+labels[0]+'</kbd> Confirmar</span><span><kbd>'+labels[1]+'</kbd> Voltar</span>':''
 }
 const skip=document.querySelector('#cinema kbd')
 const key=labels?.[0]||'Espaço'
 if(skip&&skip.textContent!==key)skip.textContent=key
}
const press=(p,i)=>p.buttons[i]?.pressed||p.buttons[i]?.value>.5
const axis=x=>Math.sign(x)*Math.min(1,Math.max(0,(Math.abs(x)-.21)/.79))
function read(p){
 let bits=0
 for(let i=0;i<16;i++)if(press(p,i))bits|=1<<i
 const x=+!!(bits&32768)-+!!(bits&16384),y=+!!(bits&8192)-+!!(bits&4096)
 const h=x||y?x:axis(p.axes[0]||0),v=x||y?y:axis(p.axes[1]||0)
 const rx=axis(p.axes[2]||0),ry=axis(p.axes[3]||0)
 return {bits,h,v,x:rx||ry?rx:h,y:rx||ry?ry:v}
}
const fresh=()=>({index:-1,bits:0,enabled:false,motion:new Set(),held:new Map(),repeat:0,dir:'',serve:null})
function focusItem(el){
 if(!el)return
 el.focus({preventScroll:true})
 el.scrollIntoView({block:'nearest',inline:'nearest'})
}
function navigate(state,buttons,dir){
 if(state==='film'){
  if(buttons&3)document.querySelector('#cinema [data-do=skip]')?.click()
  return
 }
 const dialog=document.querySelector('dialog[open]#choices')||document.querySelector('dialog[open]')
 const root=dialog||document.getElementById(state==='lab'?'lab':'layer')
 if(buttons&2){
  if(dialog)dialog.close()
  else if(state==='lab')document.querySelector('#tools [data-do="exit"]')?.click()
  else (root.querySelector('[data-do="resume"]')||root.querySelector('[data-do="home"],[data-do="cups"],[data-do="exit"]'))?.click()
  return
 }
 const fields=[...root.querySelectorAll('button:not(:disabled),.choice,summary,input:not(:disabled)')]
 if(!dialog)fields.push(...document.querySelectorAll('#tools button'))
 const items=fields.filter(el=>el.getClientRects().length&&!el.querySelector('select:disabled'))
 const current=items.includes(document.activeElement)?document.activeElement:
  items.find(el=>el.matches('[data-do="resume"],[data-do="start"],[data-do="quick"],[aria-selected="true"],#lab .primary'))||items[0]
 if(!current)return
 if(buttons&1){focusItem(current);current.click();return}
 if(!dir){focusItem(current);return}
 const rect=current.getBoundingClientRect(),vertical=dir==='up'||dir==='down'
 const sign=dir==='down'||dir==='right'?1:-1
 let next,best=Infinity
 for(const el of items){
  const r=el.getBoundingClientRect()
  const x=(r.left+r.right-rect.left-rect.right)/2,y=(r.top+r.bottom-rect.top-rect.bottom)/2
  const ahead=sign*(vertical?y:x),across=Math.abs(vertical?x:y)
  if(ahead<5||across>ahead*2.5)continue
  const score=ahead+across*2
  if(score<best){best=score;next=el}
 }
 const index=items.indexOf(current)
 focusItem(next||items[(index+sign+items.length)%items.length])
}
export function padHints(stage,serve,armed,first,solo,face){
 const item=(i,name)=>[face[i],name]
 if(serve)return [item(0,'Sacar')]
 if(stage===1)return [item(0,'Peito'),item(2,'Coxa'),item(1,'Chapa'),item(3,'De segunda'),item(4,'Simular levantamento')]
 if(stage===2)return armed?[item(0,'Cravada'),item(2,'Voo da Águia Especial'),item(1,'Shark Martelo'),[face[0]+' + ↓','Pingo curto']]:
  [item(0,'Cabeçada'),item(2,'Voo da Águia'),item(3,'Ombro'),item(1,'Shark'),[face[0]+' + ↓','Pingo'],[face[0]+' + ↓↓','Pingo para trás']]
 return [item(0,'Defesa'),...(stage===0&&first?[item(5,'De primeira')]:[]),...(stage===0&&solo?[item(4,'Trocar')]:[])]
}
const mappings=[
 ['KeyZ',null,null,null,'KeyQ','KeyR'],
 ['KeyZ','KeyV','KeyC','KeyE','KeyY','KeyE'],
 ['KeyX','KeyB','KeyY','KeyT']
]
export function padControls({input,aim,serve,pause,resume,activate,keyboardSlot}){
 const slots=[fresh(),fresh()]
 let menuPad=false,touchMode=false
 // The shortcut display follows the assigned device, even before the first input.
 const labels=i=>!touchMode&&slots[i]?.labels
 const active=i=>!!labels(i)
 const release=(s)=>{
  for(const k of s.motion)input(s.id,k,false)
  for(const k of s.held.values())if(k!=='serve')input(s.id,k,false)
  s.motion.clear();s.held.clear();s.serve=null;s.aim=null;s.target=null;s.downAt=null;s.pulled=false
 }
 function reset(){
  for(const s of slots){release(s);s.enabled=false}
  document.body.classList.remove('gamepad')
  menuPad=false
 }
 addEventListener('blur',reset)
 addEventListener('pointerdown',e=>{
  touchMode=e.pointerType==='touch'||e.pointerType==='pen'
  reset()
 },true)
 addEventListener('keydown',e=>{
  const j=keyboardSlot(e.code)
  if(j==null){reset();return}
  release(slots[j]);slots[j].enabled=false
 },true)
 function poll({state,phase,hits,owner,blockId,shared,id,armed,blocked,solo,round}){
  const devices=new Map()
  try{
   const pads=navigator.getGamepads?.()||[]
   for(let i=0;i<pads.length;i++){
    const p=pads[i]
    if(p&&p.connected!==false)devices.set(p.index??i,p)
   }
  }catch{/* Access can be disabled by the browser. */}
  if(!devices.size&&slots.every(s=>s.index===-1))return
  const time=performance.now(),menu=state!=='play'||!!document.querySelector('dialog[open]')
  const count=shared?2:1
  // Preserve J2's seat if J1 unplugs in a local match.
  for(let j=0;j<2;j++){
   const s=slots[j]
   if(j>=count||!devices.has(s.index)){
    if(s.index!==-1){release(s);slots[j]=fresh()}
   }
  }
  for(let j=0;j<count;j++){
   const s=slots[j]
   if(s.index===-1)for(const index of devices.keys()){
    if(!slots.some(slot=>slot.index===index)){s.index=index;s.labels=labelsFor(devices.get(index).id);touchMode=false;break}
   }
   const p=devices.get(s.index)
   if(!p)continue
   const a=read(p),down=a.bits&~s.bits
   s.bits=a.bits
   const who=shared?j:id
   if(s.id!==who||s.round!==round||menu||blocked){release(s);s.id=who;s.round=round}
   if(blocked||document.hidden)continue
   if(down||Math.max(Math.abs(a.x),Math.abs(a.y))>.35){
    touchMode=false
    if(!s.enabled){s.enabled=true;activate()}
    document.body.classList.add('gamepad')
   }
   if(!s.enabled)continue
   if(menu){
    const dir=Math.max(Math.abs(a.h),Math.abs(a.v))<.45?'':Math.abs(a.h)>Math.abs(a.v)?a.h<0?'left':'right':a.v<0?'up':'down'
    const step=dir&&(dir!==s.dir||time>=s.repeat)
    if(step)s.repeat=time+(s.dir===dir?155:365)
    s.dir=dir
    if(state==='paused'&&(down&512)&&!document.querySelector('dialog[open]'))resume()
    else if(step||down&3)navigate(state,down,step?dir:'')
    else if(!menuPad||document.activeElement===document.body&&state!=='film')navigate(state,0,'')
    menuPad=true
    continue
   }
   menuPad=false
   if(down&512){release(s);pause();break}
   if(phase==='replay'){
    if(down&1)input(who,'Space',true),input(who,'Space',false)
    if(down&4)input(who,'KeyM',true),input(who,'KeyM',false)
    continue
   }
   if(who===blockId&&(down&3))input(who,down&1?'SharkCancel':'SharkBlock',true)
   const mine=owner===who,serving=mine&&phase==='ready'
   // Bind the physical press to this touch until release, even if ownership changes.
   for(const [i,k] of s.held)if(!(a.bits&(1<<i))){
    if(k==='serve'){if(serving)serve(who,...(s.serve||[0,0]));s.serve=null}
    else{
     if(s.aim?.k===k&&mine){aim(who,k,s.aim.x,s.aim.y,true);s.aim=null}
     input(who,k,false)
    }
    s.held.delete(i)
   }
   if(serving&&(a.x||a.y))s.serve=[a.x,a.y]
   if(serving&&(down&1))s.held.set(0,'serve')
   if(mine&&phase==='flight')for(let i=0;i<8;i++)if(down&(1<<i)){
    const k=mappings[hits]?.[i]
    if(!k||k==='KeyQ'&&!solo||armed&&hits===2&&!['KeyX','KeyB','KeyY'].includes(k))continue
    if([...s.held.values()].includes(k))continue
    s.held.set(i,k);input(who,k,true)
    if(hits===2||k==='KeyE'||k==='KeyR')s.target=k
   }
   if(![...s.held.values()].includes(s.target))s.target=null
   // Two distinct downward flicks while holding the header, as on the keyboard.
   if(mine&&hits===2&&!armed&&s.target==='KeyX'){
    if(a.y<.25)s.pulled=false
    if(!s.pulled&&a.y>.65&&Math.abs(a.x)<.42){
     s.pulled=true
     if(s.downAt!=null&&time-s.downAt<470){
      input(who,'KeyX',false)
      s.target='Attack12';s.held.set(0,s.target)
      input(who,s.target,true)
     }
     s.downAt=time
    }
   }else{s.downAt=null;s.pulled=false}
   if(mine&&s.target&&(a.x||a.y)){
    const k=s.target
    s.aim={k,x:a.x,y:a.y}
    aim(who,k,a.x,a.y,false)
   }
   const move=!serving&&!s.target&&phase==='flight'
   for(const [k,v] of [['KeyA',-a.h],['KeyD',a.h],['KeyW',-a.v],['KeyS',a.v]]){
    const on=move&&v>.2
    if(on===s.motion.has(k))continue
    if(on)s.motion.add(k);else s.motion.delete(k)
    input(who,k,on)
   }
  }
  if(menu||phase==='replay'||!devices.size)menuHints(labels(0))
  const status=document.getElementById('padStatus')
  const label=devices.size?'Controle conectado':''
  if(status&&status.textContent!==label){status.hidden=!label;status.textContent=label}
  if(!slots.some(s=>s.enabled)){menuPad=false;document.body.classList.remove('gamepad')}
 }
 return {poll,active,labels,serveTarget:i=>slots[i]?.serve}
}
