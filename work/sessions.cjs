const {chromium}=require('playwright-core'),{fork}=require('node:child_process'),assert=require('node:assert')
const server=fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4198',HOST:'127.0.0.1'}})
let apps=[],errors=[]
async function test(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 try{
 const open=async()=>{
 let p=await b.newPage({viewport:{width:1060,height:670}})
 p.setDefaultTimeout(35000);p.on('pageerror',e=>{console.log('error',e.message.slice(0,250));errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,320))})
 await p.goto('http://127.0.0.1:4198/');apps.push(p);return p
 }
 let p=await open(),click=(k,t=p)=>t.locator('[data-do="'+k+'"]').click(),snap=async (s,t=p)=>{await t.waitForTimeout(450);await t.screenshot({path:__dirname+'/'+s+'.jpg',quality:85})}
 await snap('main4');await click('edit0');await p.fill('#edalias','Beto');await p.selectOption('#edgear','1');await p.selectOption('#edkit','2');await p.fill('#edcm','191');await click('keep');await snap('editor4')
 await p.reload();await click('career');assert((await p.innerText('body')).includes('Beto'));await snap('season4');await click('circuit');await click('compete');await snap('club4')
 await p.keyboard.press('Escape');await click('home');await click('network');await p.click('.lan summary');await click('local');await snap('duel4')
 await p.keyboard.press('Escape');await click('home')
 for(let i=0;i<4;i++){
 let q=i===0?p:await open()
 await click('network',q);await q.fill('#netNick','Player'+i)
 if(!i){await q.selectOption('#netMode','2');await q.selectOption('#netSite','3');await click('createRoom');await q.waitForSelector('h2');await q.waitForFunction(()=>document.querySelector('h2')?.textContent.startsWith('Sala '))}
 else{let code=(await p.locator('h2').textContent()).split(' ')[1];await q.fill('#netCode',code);await click('joinRoom',q)}
 }
 for(let q of apps)await q.waitForSelector('#tip:visible')
 await p.keyboard.press('Space')
 await apps[3].waitForFunction(()=>document.querySelector('#tip').textContent.includes('Defesa')||document.querySelector('#tip').textContent.includes('Levantar'))
 console.log('4 connected',await Promise.all(apps.map(q=>q.locator('#tip').textContent())))
 await snap('guest4',apps[3])
 assert.equal(errors.length,0)
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill())
