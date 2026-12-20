const fs=require('fs'),esbuild=require('esbuild'),{chromium}=require("playwright-core"),path=require("path")
;(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1152,height:648}})
p.on('pageerror',e=>console.log('ERROR',e));p.on('console',m=>console.log(m.text().slice(0,500)))
let src=fs.readFileSync('work/game.js','utf8').replace('home();requestAnimationFrame(frame)','home(); window.check=(str)=>eval(str)').replace('view.ball.position.copy(origin);','if(n!==0) checks.push([n,origin.distanceTo(view.ball.position),origin.y]);view.ball.position.copy(origin);')
src='let checks=[];'+src
let code=esbuild.buildSync({stdin:{contents:src,resolveDir:__dirname},bundle:true,write:false}).outputFiles[0].text
let html=fs.readFileSync('outputs/Maré Alta.html','utf8'),img=html.match(/data:image\/webp;base64,[\w\/=+]+/g)
let atlas='data:image/webp;base64,'+fs.readFileSync('work/atlas.webp').toString('base64');code=code.replaceAll('@atlas@',atlas).replaceAll('@beach@',img[1]).replaceAll('@arena@',img[2])
await p.setContent(html.split('<script>')[0]);await p.addScriptTag({content:code})
let ev=s=>p.evaluate(s=>window.check(s),s)
let shot=async (n,s)=>{await ev(s);await p.waitForTimeout(150);await p.screenshot({path:'work/'+n+'.jpg',quality:87})}
await ev('start()');await p.waitForTimeout(330)
await shot('ready2','run(.01);render(.016)')
await shot('night','conf.night=1;start();run(.01);render(.1)')
for(let n of [5,1,4,0])await shot('pose'+n,'lab();labMove='+n+';labUI();labTime=1.35;showMove(0)')
console.log(JSON.stringify(await ev(`(()=>{
let results=[]
for(let mode=0;mode<3;mode++)for(let l=0;l<3;l++){
 conf.mode=mode;conf.level=l;conf.points=7;keys.Space=true;start();let t=0;let count=0;let ss=[]
 while(state==='play'&&t<1700){keys.Space=phase==='ready';if(phase==='flight'&&!turn&&!queued)hitKey(hits===1?[1,3,4][count%3]:hits===0?1:[5,8,6,9,16,12,13,14,10,11,15][count%11]);run(1/90);t+=1/90;if(phase==='point'&&timer===0){ss.push(stats[2]-count);count=stats[2]}}
 if(state!=='result')throw Error('game did not finish '+[mode,l,score,phase]);results.push([mode,l,score,stats,Math.round(t),Math.max(...ss)])
}
return [results,Array.from({length:moves.length},(_,i)=>{let a=checks.filter(([n])=>n===i);return [i,a.length,...[1,2].map(j=>a.reduce((s,r)=>s+r[j],0)/a.length)]})]
})()`)))
}finally{await b.close()}
})()
