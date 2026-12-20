const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
const bar=()=>p.locator('#bar').innerText()
const prove=async (label,expected)=>{
 const pairs=await p.locator('#bar kbd').evaluateAll(els=>els.map(el=>[el.textContent,el.parentElement.lastChild.textContent]))
 for(const [key,action] of expected)assert(pairs.some(([k,a])=>k===key&&a===action),label+' missing '+key+' '+action)
 const layout=await p.evaluate(()=>{
 const bar=document.querySelector('#bar'),tip=document.querySelector('#tip'),r=bar.getBoundingClientRect()
 return r.width>0&&r.bottom<=innerHeight+.1&&tip.getBoundingClientRect().bottom<=r.top+.5&&
 [...bar.querySelectorAll('kbd,button,span')].every(el=>el.getBoundingClientRect().x>=0&&el.getBoundingClientRect().right<=innerWidth+.1)&&document.querySelector('#pad').hidden
 })
 assert(layout,label+' overlap')
}
const ready='options.quality=1;options.mobile=0;start();run(.01);touch.show("serve");render(.016)'
await p.evaluate(()=>Object.defineProperty(navigator,'maxTouchPoints',{value:10,configurable:true}))
await ev(ready)
await prove('hybrid',[['Espaço','Sacar'],['Setas','Mirar'],['Z','Peito'],['X','Coxa'],['C','Chapa'],['V','De segunda']])
await p.keyboard.press('Space')
assert.equal(await ev('phase'),'kick')
for(const [w,h] of [[1366,768],[1024,600],[880,480]]){
 await p.setViewportSize({width:w,height:h});await p.waitForTimeout(100)
 await ev(ready)
 for(const [count,keys] of [[0,[['Z','Defesa']]], [1,[['Z','Peito'],['X','Coxa'],['C','Chapa'],['V','De segunda']]], [2,[['Z','Cabeçada'],['X','Shark'],['C','Largada de ombro'],['V','Voo da Águia'],['Z + ↓','Pingo'],['Espaço','Atacar']]]]){
 await ev('turn=0;launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,'+count+',0,1);render(.016)')
 await prove('single '+w+' '+count,keys)
 if(count===0)assert(!/Rasgada|Peito|Coxa|Chapa/.test(await bar()))
 if(count===2){
 const ordered=await p.locator('#bar .suggest kbd').allTextContents()
 assert.deepEqual(ordered.slice(0,4),['Z','X','C','V'])
 for(const code of ['h','l','t','b','y'])await p.keyboard.press(code)
 assert(await ev('!queued&&!flight.trick'))
 }
 if(w===1366&&count===2)await shot('keyboard-atk','render(.016)')
 if(count===1){
 assert(!(await bar()).includes('Cabeçada'))
 assert.deepEqual((await p.locator('#bar .suggest kbd').allTextContents()).slice(0,4),['Z','X','C','V'])
 for(const [k,n] of [['z',1],['x',3],['c',4],['v',6]]){
 await ev('turn=0;launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,1,0,1)')
 await p.keyboard.press(k)
 assert.equal(await ev('shot'),n)
 }
 }
 }
 await ev('versus([0,0,1,1],["Caio","Davi","Sara","Ana"],0,1,true);turn=1;launch(V(1,1.5,-2.7),V(-1.6,2.5,-1.3),1.31,1,1,2,1);render(.016)')
 await prove('online '+w,[['Z','Peito'],['X','Coxa'],['C','Chapa'],['V','De segunda'],['Esc','Sair']])
 if(w===1024)await shot('keyboard-net','render(.016)')
 await ev('launch(V(1,1.5,-2.7),V(-1.6,2.5,-1.3),1.31,1,2,2,1);render(.016)')
 await prove('guest attack',[['Z','Cabeçada'],['X','Shark'],['C','Largada de ombro'],['V','Voo da Águia']])
 await ev('multi=null;local(false);render(.016)')
 await prove('local duo',[['Z','Peito'],['U','Peito'],['J','Cabeçada'],['K','Shark']])
 await ev('multi=null')
 console.log(w,'keyboard OK')
}
}finally{await b.close()} })()`)
