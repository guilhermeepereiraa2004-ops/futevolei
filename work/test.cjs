const {chromium}=require("playwright-core"),path=require("path"),{pathToFileURL}=require('url')
;(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1152,height:648}})
p.on('pageerror',e=>console.log('ERROR',e));p.on('console',m=>console.log(m.text().slice(0,200)))
await p.goto(pathToFileURL(path.join(__dirname,'../outputs/Maré Alta.html')).href)
let shot=async n=>{await p.waitForTimeout(400);await p.screenshot({path:'work/'+n+'.jpg',quality:88,timeout:15000})},click=k=>p.click('[data-do="'+k+'"]',{timeout:9000})
await shot('home');await click('quick');await click('start');await shot('ready')
console.log(await p.locator('#tip').innerText())
await p.click('[data-play="0"]',{timeout:5000})
await p.waitForTimeout(650)
if((await p.locator('#tip').textContent()).includes('Sacar'))throw Error('saque por clique')
await p.keyboard.down('Space')
for(let i=0;i<5;i++){await p.waitForTimeout(1200);console.log(await p.locator('#tip').textContent());if(i===3)await shot('action')}
await p.keyboard.up('Space');await p.keyboard.press('Escape');await click('home');await click('train');await shot('lab')
for(const [ch,label] of [['f','Rasgada'],['Shift+z','Peito'],['Shift+v','Chapa'],['Shift+c','Coxa'],['z','Cabeçada'],['x','Shark'],['c','Largada de ombro'],['v','Voo da Águia']]){
 await p.keyboard.press(ch)
 if(await p.locator('#lab h2').textContent()!==label)throw Error(label)
}
await p.keyboard.down('ArrowDown');await p.keyboard.press('z');await p.keyboard.up('ArrowDown')
console.log(await p.locator('#lab h2').textContent())
}finally{await b.close()}
})()
