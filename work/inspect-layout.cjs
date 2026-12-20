const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0].replace("viewport:{width:1152,height:648}","viewport:{width:320,height:480},isMobile:true,hasTouch:true")
eval(setup+`
await ev('options.quality=1')
const problems=[]
for(const [width,height] of [[320,480],[360,640],[280,580],[568,250],[480,320],[360,414],[390,844],[640,360],[375,500],[320,568],[360,740],[667,375],[740,360],[812,375],[412,915],[844,390],[375,812]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(120)
 for(const [label,call] of [['menu','touch.off();home()'],['online','network()'],['setup','document.querySelector("[data-do=quick]")?.click()'],['serve','start();touch.show("serve");render(.016)'],['defense','touch.show("defend");render(.016)'],['set','touch.show("set");render(.016)'],['hit','start();turn=0;launch(V(1,1.5,2.7),V(-1.6,2.5,1.3),1.31,0,2,0,1);touch.show("attack");run(.01);render(.016)']]){
 if(label==='setup')await ev("home()")
 await ev(call);await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
 const report=await p.evaluate(()=>{
 const rect=s=>document.querySelector(s)?.getBoundingClientRect()
 const a=rect('#stick'),b=rect('#touchActions'),t=rect('#tip'),layer=document.querySelector('#layer')
 const issues=[...document.querySelectorAll('#layer button,#layer input,#layer select,#tools button,#stick,#touchActions button,#tip,#board')].filter(el=>{
 const r=el.getBoundingClientRect();if(!r.width)return false
 return r.x<-.5||r.right>innerWidth+.5||(!layer.contains(el)&&(r.y<-.5||r.bottom>innerHeight+.5))||el.tagName==='BUTTON'&&el.scrollWidth>el.clientWidth+1
 }).map(el=>el.id||el.dataset.key||el.dataset.do)
 if(t.width&&b.width&&t.bottom>b.y&&t.right>b.x&&t.x<b.right)issues.push('tip-actions')
 if(t.width&&a.width&&t.bottom>a.y&&t.x<a.right)issues.push('tip-stick')
 if(layer.scrollWidth>layer.clientWidth)issues.push('overflow'+(layer.scrollWidth-layer.clientWidth))
 if(a.width&&b.width&&a.right>b.x)issues.push('pad')
 return issues
 })
 if(report.length)problems.push([width,height,label,report.join(',')])
 if([280,320,568,360,480].includes(width)&&['hit','menu'].includes(label))await p.screenshot({path:'work/screen'+width+'-'+height+label+'.jpg',quality:80})
 }
}
console.log('layout checks',problems);assert.deepEqual(problems,[])
}finally{await b.close()} })()`)
