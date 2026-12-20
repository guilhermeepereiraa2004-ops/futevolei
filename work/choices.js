// Keep the select as the single source of truth for game, lobby and saved
// settings. A shared picker handles touch, keyboard and mouse consistently.
export function decorateChoices(root){
 for(const field of root.querySelectorAll('select')){
  if(field.closest('.choice'))continue
  const title=field.getAttribute('aria-label')||field.parentElement.firstChild.textContent.trim()
  const trigger=document.createElement('span')
  trigger.className='choice'
  trigger.tabIndex=0
  trigger.setAttribute('role','button')
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.setAttribute('aria-expanded','false')
  const sync=()=>trigger.setAttribute('aria-label',title+', '+(field.selectedOptions[0]?.text||''))
  field.before(trigger)
  trigger.append(field)
  field.setAttribute('aria-hidden','true')
  field.tabIndex=-1
  field.addEventListener('change',sync)
  sync()
  trigger.parentElement.onclick=e=>{
   if(document.getElementById('choices'))return
   e.preventDefault()
   if(!field.disabled)showChoices(trigger,field,title)
  }
  trigger.onkeydown=e=>{
   if(![' ','Enter','ArrowDown','ArrowUp'].includes(e.key)||field.disabled)return
   e.preventDefault()
   e.stopPropagation()
   showChoices(trigger,field,title)
  }
 }
}
function showChoices(trigger,field,title){
 if(document.getElementById('choices'))return
 const pop=document.createElement('dialog')
 pop.id='choices'
 pop.setAttribute('aria-labelledby','pickTitle')
 pop.innerHTML='<header><span id="pickTitle"></span><button aria-label="Fechar" type="button"><svg viewBox="0 0 24 24"><path d="M6 6L18 18M18 6L6 18"/></svg></button></header><div class="pickList" role="listbox" aria-labelledby="pickTitle"></div>'
 pop.querySelector('span').textContent=title
 const list=pop.querySelector('.pickList')
 const rows=[]
 const close=()=>pop.close()
 pop.querySelector('button').onclick=close
 for(const item of field.options){
  if(item.disabled||item.hidden)continue
  const row=document.createElement('button')
  row.type='button'
  row.setAttribute('role','option')
  row.setAttribute('aria-selected',item.selected)
  row.textContent=item.text
  row.tabIndex=-1
  row.onclick=()=>{
   close()
   if(field.selectedIndex===item.index||!field.isConnected)return
   field.selectedIndex=item.index
   field.dispatchEvent(new Event('input',{bubbles:true}))
   field.dispatchEvent(new Event('change',{bubbles:true}))
  }
  rows.push(row)
  list.append(row)
 }
 if(!rows.length)return
 let active=rows.findIndex(el=>el.getAttribute('aria-selected')==='true')
 if(active<0)active=0
 function focus(i){
  rows[active].tabIndex=-1
  active=(i+rows.length)%rows.length
  const row=rows[active]
  row.tabIndex=0
  row.focus({preventScroll:true})
  row.scrollIntoView({block:'nearest'})
 }
 function position(){
  const r=trigger.getBoundingClientRect()
  if(innerWidth<601||innerHeight<450){
   pop.removeAttribute('style')
   return
  }
  const above=r.top,below=innerHeight-r.bottom
  pop.style.width=Math.max(r.width,310)+'px'
  pop.style.left=Math.max(12,Math.min(r.left,innerWidth-pop.offsetWidth-12))+'px'
  pop.style.maxHeight=Math.min(410,Math.max(above,below)-22)+'px'
  pop.style.top=(below>=pop.offsetHeight+10||below>=above?r.bottom+6:above-pop.offsetHeight-6)+'px'
 }
 pop.onclick=e=>{
  if(e.target!==pop)return
  const r=pop.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 }
 let prefix='',last=0
 pop.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='ArrowDown')focus(active+1)
  else if(e.key==='ArrowUp')focus(active-1)
  else if(e.key==='Home')focus(0)
  else if(e.key==='End')focus(rows.length-1)
  else if(e.key.length===1&&e.key!==' '&&!e.metaKey&&!e.ctrlKey){
   const now=performance.now()
   prefix=(now-last<650?prefix:'')+e.key.toLowerCase()
   last=now
   const i=rows.findIndex(row=>row.textContent.toLowerCase().startsWith(prefix))
   if(i>=0)focus(i)
  }else return
  e.preventDefault()
 }
 // A roster update can replace the partner field while the picker is open.
 const watcher=new MutationObserver(()=>{if(!trigger.isConnected||field.disabled)close()})
 pop.onclose=()=>{
  watcher.disconnect()
  window.removeEventListener('resize',position)
  trigger.setAttribute('aria-expanded','false')
  pop.remove()
  if(trigger.isConnected)trigger.focus({preventScroll:true})
 }
 document.body.append(pop)
 trigger.setAttribute('aria-expanded','true')
 pop.showModal()
 position()
 focus(active)
 window.addEventListener('resize',position)
 watcher.observe(document.body,{childList:true,subtree:true})
}
