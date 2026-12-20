const {chromium}=require('playwright-core'),{fork}=require('node:child_process'),assert=require('node:assert/strict')
const server=fork(__dirname+'/../outputs/Servidor.cjs',{env:{...process.env,PORT:'4194',HOST:'127.0.0.1'}})
async function test(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 try{
 const pages=[],errors=[]
 let link='http://127.0.0.1:4194/'
 const click=(p,k)=>p.click('[data-do="'+k+'"]')
 for(let i=0;i<2;i++){
 const p=await browser.newPage({viewport:{width:360,height:660},isMobile:true,hasTouch:true})
 pages.push(p)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(link)
 if(!i)await click(p,'network')
 await p.fill('#netNick',i?'Azul':'Verde')
 await click(p,i?'joinRoom':'createRoom')
 if(!i)link=await p.inputValue('#inviteLink')
 }
 const [host,guest]=pages
 await host.waitForSelector('#tip:visible')
 for(let j=0;j<12;j++){
 await host.waitForSelector('[data-key=Space],#againGrid',{timeout:28000})
 if(await host.locator('#againGrid').count())break
 console.log('saque',j+1)
 await host.tap('[data-key=Space]')
 await host.waitForSelector('[data-key=Space]',{state:'hidden'})
 }
 await guest.waitForSelector('#againGrid')
 assert.equal(await host.locator('#netRematchPartner').count(),0)
 console.log(await host.locator('.finalScore').innerText())
 await click(guest,'voteAgain')
 await host.waitForFunction(()=>document.querySelector('#againCount')?.textContent.startsWith('1 de 2'))
 await click(host,'voteAgain')
 await host.waitForSelector('[data-key=Space]')
 await guest.waitForSelector('#tip:visible')
 assert.deepEqual(await guest.locator('#board b').allTextContents(),['0','0'])
 await host.tap('[data-key=Space]')
 await guest.waitForFunction(()=>document.querySelector('#tip').textContent.includes('Defesa'))
 assert.deepEqual(errors,[])
 console.log('Full local duel, rematch and new serve OK')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e.message.slice(0,320));process.exitCode=1}).finally(()=>server.kill())
