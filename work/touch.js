import {options} from './performance.js'
import {attacks,aimKey} from './attacks.js'
const coarse=matchMedia('(pointer:coarse)'),mouse=matchMedia('(pointer:fine) and (hover:hover)')
// Touch capability alone also matches laptops. Prefer the primary pointer
// until the user actually plays with a keyboard, mouse or touch screen.
let recent=null
addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&(mouse.matches||innerWidth>=960))recent=false
 if(e.pointerType==='touch'||e.pointerType==='pen')recent=true
},true)
export function keyboardInput(){recent=false}
export const useTouch=()=>options.mobile===1||(!options.mobile&&(recent??(coarse.matches||!mouse.matches&&navigator.maxTouchPoints>0)))
export function controller(send,aim,serve){
 const pad=document.createElement('div')
 pad.id='pad';pad.hidden=true;document.body.appendChild(pad)
 pad.innerHTML='<div id="stick" role="group" aria-label="Direcional"><i></i></div><div id="touchActions"></div>'
 const stick=pad.firstElementChild,nub=stick.firstElementChild,actions=pad.lastElementChild
 const menu=document.createElement('section'),browse=document.createElement('button')
 let pinned=attacks.find(a=>a.key==='KeyT'),selected=''
 browse.id='browseShots';browse.setAttribute('aria-controls','shotMenu');browse.innerHTML='Ataques <b>⌄</b>'
 menu.id='shotMenu';menu.hidden=true;menu.setAttribute('aria-label','Escolher ataque')
 menu.innerHTML='<header><b>Ataques</b><span></span></header><div>'+attacks.map(a=>'<button data-shot="'+a.key+'">'+a.label+'</button>').join('')+'<button data-close>Fechar</button></div>'
 pad.append(browse,menu)
 const opener=()=>actions.querySelector('[data-choose]')||browse
 function closeMenu(){
 menu.hidden=true;pad.classList.remove('choosingShot')
 opener().setAttribute('aria-expanded','false')
 }
 function openMenu(){
 if(press)return
 menu.querySelector('header span').textContent=layout==='attack'?'Toque ou segure e mire':'Escolha um atalho para o 3º toque'
 for(const b of menu.querySelectorAll('[data-shot]'))b.classList.toggle('pinned',b.dataset.shot===selected)
 opener().setAttribute('aria-expanded','true')
 pad.classList.add('choosingShot');menu.hidden=false
 }
 // A touch can emit a click over the newly revealed button. Handle the
 // pointer just once and reserve click activation for assistive controls.
 browse.onpointerdown=e=>{e.preventDefault();openMenu()}
 browse.onclick=e=>{if(!e.detail)openMenu()}
 actions.onclick=e=>{if(!e.detail&&e.target.closest('[data-choose]'))openMenu()}
 menu.querySelector('[data-close]').onclick=e=>{if(!e.detail)closeMenu()}
 document.addEventListener('pointerdown',e=>{
 if(!menu.hidden&&!menu.contains(e.target)&&!opener().contains(e.target))closeMenu()
 },true)
 // Measure only on layout changes, never during a frame of animation.
 const root=document.documentElement
 const layoutSize=new ResizeObserver(entries=>{
 for(const {target,contentRect:r} of entries){
 if(!r.height)continue
 if(target===pad)root.style.setProperty('--pad-h',Math.ceil(r.height)+'px')
 else root.style.setProperty(target===stick?'--stick-w':'--actions-w',Math.ceil(target.offsetWidth)+'px')
 }
 })
 for(const el of [pad,stick,actions])layoutSize.observe(el)
 let layout='',boost=0,stickId=null,stickVector=null,serveStick=null,move=new Set(),press=null
 // Drag from the shot button or steer with the other thumb. Both axes
 // reach the sidelines even when the button is near a screen edge.
 const clamp=v=>Math.max(-1,Math.min(1,v))
 const flickTime=165
 function steer(x,y){
 press.target=[clamp(x),clamp(y)]
 if(press.k!=='Space')aim(press.k,...press.target,false,press.auto&&press.steered)
 }
 // Swipes remain the original explicit shortcuts, independent of keyboard aim.
 const flicks={KeyX:['Attack11','Attack8','Attack10','Attack9'],KeyB:['Attack14','Attack15','Attack13',null],KeyY:[null,'Attack12',null,null]}
 function direction(x,y){return (Math.round(Math.atan2(y,x)*2/Math.PI)+4)%4}
 function drift(next){
 for(const k of move)if(!next.has(k))send(k,false)
 for(const k of next)if(!move.has(k))send(k,true)
 move=next
 }
 function slide(e){
 if(e.pointerId!==stickId)return
 const r=stick.getBoundingClientRect(),x=(e.clientX-r.left)*2/r.width-1,y=(e.clientY-r.top)*2/r.height-1
 stickVector=[x*1.15,y*1.15]
 const d=Math.max(1,Math.hypot(x,y))
 nub.style.transform='translate('+x/d*63+'%,'+y/d*63+'%)'
 if(layout==='serve'||press?.free){
 drift(new Set())
 if(!press){
 if(serveStick||Math.hypot(x,y)>=.12)serveStick=[clamp(x*1.15),clamp(y*1.15)]
 return
 }
 if(!press.auto&&!press.steered&&Math.hypot(x,y)<.12)return
 press.steered=true
 steer(...stickVector)
 return
 }
 const next=new Set()
 if(Math.abs(x)>.27)next.add(x>0?'KeyD':'KeyA')
 if(Math.abs(y)>.27)next.add(y>0?'KeyS':'KeyW')
 drift(next)
 }
 stick.onpointerdown=e=>{
 if(stickId!==null)return
 stickId=e.pointerId;capture(stick,stickId);slide(e)
 }
 // A short tap may have ended by the time a busy browser dispatches it.
 // A failed capture must not prevent the action or leave the next tap locked.
 function capture(el,id){
 try{el.setPointerCapture(id)}catch{}
 }
 stick.onpointermove=slide
 function center(){stickId=null;stickVector=null;drift(new Set());nub.style.transform=''}
 function release(e){
 if(!press)return
 const {k,target,steered,combo,at}=press
 if(k==='Space'){
 // Only a deliberate lift commits the serve. A cancel, pause or
 // layout change discards the preview without sending a key press.
 serveStick=null
 if(e)serve(...target)
 if(steered)center()
 }else{
 if(e&&combo&&!steered&&e.timeStamp-at<flickTime){
 send(combo,true);send(combo,false)
 }else if(e&&target)aim(k,...target,true,press.auto&&steered)
 send(k,false)
 if(press.auto&&steered)center()
 }
 stick.classList.remove('steering')
 press=null
 for(const btn of actions.children)btn.classList.remove('held')
 }
 // The two main shots are always in reach. The third slot remembers the
 // last special shot, so the player can prepare it before the ball arrives.
 function drawAttack(){
 if(boost===2){
 actions.innerHTML='<button data-key="KeyX">Cravada</button><button data-key="KeyB">Shark<small>Martelo</small></button><button data-key="Attack8">Pingo Curto</button><button data-key="KeyY">Águia<small>Especial</small></button>'
 return
 }
 if(!options.attackmode){
 actions.innerHTML='<button data-key="KeyX">Cabeça</button><button data-key="KeyB">Shark</button><button data-key="KeyT">Ombro</button><button data-key="KeyY">Voo da Águia</button>'
 return
 }
 actions.innerHTML=[attacks[0],attacks[1],pinned].map(a=>'<button data-key="'+a.key+'">'+a.label+'</button>').join('')+
 '<button data-choose aria-controls="shotMenu" aria-expanded="false">Ataques <b>⌃</b></button>'
 }
 menu.onpointerdown=e=>{
 if(e.target.closest('[data-close]')){e.preventDefault();closeMenu();return}
 const item=e.target.closest('[data-shot]')
 if(!item||press)return
 e.preventDefault()
 const k=item.dataset.shot,choice=attacks.find(a=>a.key===k)
 selected=k
 if(k!=='KeyX'&&k!=='KeyB')pinned=choice
 browse.innerHTML='Ataques <b>⌄</b><small>'+choice.label+'</small>'
 closeMenu()
 if(layout==='attack'){
 drawAttack()
 begin(e,actions.querySelector('[data-key="'+k+'"]'),true)
 }
 }
 actions.onpointerdown=e=>{
 if(e.target.closest('[data-choose]')){e.preventDefault();openMenu();return}
 const btn=e.target.closest('[data-key]')
 if(btn&&!btn.disabled&&!press)begin(e,btn,false)
 }
 function begin(e,btn,fromMenu){
 e.preventDefault();capture(actions,e.pointerId)
 const k=btn.dataset.key,free=k==='Space'||aimKey(k)
 press={id:e.pointerId,k,x:e.clientX,y:e.clientY,at:e.timeStamp,free,fromMenu,auto:layout==='attack'&&(boost===2||!options.attackmode)}
 if(free){
 drift(new Set())
 stick.classList.add('steering')
 }
 btn.classList.add('held')
 if(k==='Space'){
 press.target=serveStick||[0,0]
 press.steered=!!serveStick&&stickId!==null
 }
 else send(k,true,e.timeStamp)
 if(press.auto&&stickVector){
 press.steered=true
 steer(...stickVector)
 }
 }
 actions.onpointermove=e=>{
 if(!press||press.id!==e.pointerId||!press.free)return
 if(press.steered&&stickId!==null)return
 const x=e.clientX-press.x,y=e.clientY-press.y
 const k=Math.hypot(x,y)>19?direction(x,y):null
 if(Math.hypot(x,y)<5&&!press.dragged)return
 press.dragged=true
 if(!press.fromMenu&&(press.k!=='KeyY'||press.auto&&boost!==2))press.combo=flicks[press.k]?.[k]
 const reach=Math.max(46,Math.min(76,innerWidth*.155,innerHeight*.17))
 const extent=space=>Math.max(14,Math.min(reach,space*.8))
 steer(x/extent(x>0?innerWidth-press.x:press.x),y/extent(y>0?innerHeight-press.y:press.y))
 }
 for(const evt of ['pointerup','pointercancel'])window.addEventListener(evt,e=>{
 if(stickId===e.pointerId)center()
 if(press?.id===e.pointerId)release(evt==='pointerup'?e:null)
 },true)
 // Ignore capture transfers bubbling up from an implicitly captured child.
 stick.onlostpointercapture=e=>{if(e.target===stick&&stickId===e.pointerId)center()}
 actions.onlostpointercapture=e=>{if(e.target===actions&&press?.id===e.pointerId)release(null)}
 pad.oncontextmenu=e=>e.preventDefault()
 function off(){
 if(!cursor.hidden)cursor.hidden=true
 if(pad.hidden)return
 closeMenu();release();center();serveStick=null;pad.hidden=true;layout='';document.body.classList.remove('mobilePlay')
 }
 window.addEventListener('blur',off)
 // Keep the receiver's button mounted across the opponent's whole possession.
 const defense=document.createElement('button')
 defense.dataset.key='KeyZ';defense.textContent='Defesa'
 const block=document.createElement('button')
 block.dataset.key='SharkBlock';block.innerHTML='Bloqueio<small>Shark</small>'
 const controls={
 serve:[['Space','Sacar','Segure para mirar']],
 set:[['KeyZ','Peito'],['KeyC','Coxa'],['KeyV','Chapa'],['KeyE','De segunda']]
 }
 function show(kind,special=0){
 if(!useTouch()){off();return}
 if(kind!=='attack'&&kind!=='block')special=0
 if(layout===kind&&boost===special)return
 boost=special
 if(kind==='attack'||layout==='attack'||!layout)closeMenu()
 browse.hidden=!options.attackmode||kind==='attack'
 pad.hidden=false;document.body.classList.add('mobilePlay')
 release()
 if(layout==='serve'||kind==='serve'){center();serveStick=null}
 layout=kind
 if(kind==='attack')return drawAttack()
 if(kind==='block'||kind==='cover'||kind==='receive'||kind==='defend'){
 if(defense.parentNode!==actions)actions.replaceChildren(defense)
 const cancel=kind==='block'&&special!=='prepare'
 defense.disabled=kind==='cover'||kind==='block'&&!cancel
 defense.dataset.key=cancel?'SharkCancel':'KeyZ'
 defense.innerHTML=cancel?'Defesa<small>Cancelar</small>':'Defesa'
 if(kind==='block'){
 block.disabled=special==='wait'
 block.innerHTML=special==='prepare'?'Preparar<small>bloqueio</small>':special==='wait'?'Aguarde<small>o ataque</small>':'Bloqueio<small>Shark</small>'
 actions.append(block)
 }
 else block.remove()
 return
 }
 actions.innerHTML=(controls[kind]||[]).map(([key,name,hint])=>'<button data-key="'+key+'">'+name+(hint?'<small>'+hint+'</small>':'')+'</button>').join('')
 }
 const cursor=document.createElement('div')
 cursor.id='shotCursor';cursor.hidden=true;document.body.appendChild(cursor)
 function mark(pos){
 if(cursor.hidden===!!pos)cursor.hidden=!pos
 if(pos)cursor.style.transform='translate3d('+((1+pos.x)*innerWidth/2)+'px,'+((1-pos.y)*innerHeight/2)+'px,0)'
 }
 return {show,off,mark,
 get holdingServe(){return press?.k==='Space'},
 get serveTarget(){return this.holdingServe?press.target:serveStick}
 }
}
