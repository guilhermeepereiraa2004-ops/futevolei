const fs=require('fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
eval(setup+`
const errors=[]
const check=(actual,expected,label)=>{if(actual!==expected)errors.push([label,actual,expected])}
await ev('window.requestAnimationFrame=()=>0;options.mobile=2;options.quality=1;socket={send:m=>window.frameData=structuredClone(m)}')
const startAs=id=>'versus([1,1,0,0],["A1","A2","B1","B2"],0,'+id+',true);run(.01);render(.016);'
const transmit='sent=0;sendFrame(500);'
const receiveAsGuest=startAs(1)+'onNet(window.frameData);guestFrame(performance.now(),.016);'
const caption='document.querySelector("#point").hidden?"":document.querySelector("#point b").textContent'
for(let i=0;i<2;i++){
 const red=i?'Seu ponto':'Ponto adversário',green=i?'Ponto adversário':'Seu ponto'
 await ev(startAs(0)+'point('+i+',"Bola fora");render(.016);'+transmit)
 check(await ev(caption),red,'host B')
 await ev(receiveAsGuest)
 check(await ev(caption),green,'guest A')
 check(await ev('document.getElementById("point").textContent.includes("Bola fora")'),true,'reason')
 await ev('window.frameData.a[8]="ready";onNet(window.frameData)')
 check(await ev('document.getElementById("point").hidden'),true,'hide next serve')
}
for(const kind of [6,8,0,12,5]){
 await ev(startAs(0)+'launch(V(0,2.5,-2),V(-1,.112,5),1.38,0,0,0,'+kind+');render(.016);'+transmit)
 const allowed=[6,5].includes(kind)
 await ev(receiveAsGuest)
 check(await ev('document.getElementById("bar").innerText.includes("De primeira")'),allowed,'R on guest '+kind)
 await ev('options.mobile=1;frame(last+.1)')
 check(await p.isVisible('[data-key=KeyR]'),allowed,'touch '+kind)
 await ev('options.mobile=2;touch.off()')
}
for(const level of [0,1,2]){
 for(const side of [0,1]){
 const begin=startAs(0)+'conf.level='+level+';aimX=3;aimZ=-1.6;'
 for(const hit of [0,1,2]){
 const s=side?-1:1
 const r=await ev(begin+'launch(V(0,2.5,'+(-s*2)+'),V(-1,.112,'+s*4+'),1.5,'+side+','+hit+','+side*2+',6);[flight.delay,aimX,aimZ]')
 check(r[0],hit===0?.035+.11:.035,'delay '+side+' '+level+' '+hit)
 check(r[1],0,'stale aim '+side+' '+hit)
 check(r[2],-5.1,'stale depth '+side+' '+hit)
 }
 }
}
await ev(startAs(0)+'multi.sets[1].Space=true;keys=multi.sets[1];launch(V(0,2,-3),V(-1,2,-1),1.4,1,2,2,1)')
check(await ev('queued'),false,'held Space from another player')
await ev('multi.sets[0].Space=true;launch(V(0,2,-3),V(-1,2,-1),1.4,1,2,2,1)')
check(await ev('queued'),true,'own Space')
console.log('Point, defense, reaction, aim and independent Space',errors)
assert.deepEqual(errors,[])
}finally{await b.close()} })()`)
