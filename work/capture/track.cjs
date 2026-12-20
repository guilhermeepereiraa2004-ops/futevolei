const {chromium}=require("playwright-core"),fs=require("fs"),http=require('http')
const regions=require('./regions.json')
const limits={saque:[0,64,46],peito:[0,96,45],cabeca:[0,96,48],shark:[4,72,50],levantamento:[0,96,46],recepcao:[18,95,48],defesa:[21,73,46],shark2:[24,78,55]}
const server=http.createServer((req,res)=>{
 const u=req.url.slice(1)
 if(!u){res.setHeader("Content-Type","text/html");return res.end('<body></body>')}
 if(!/^[\w/.]+$/.test(u)||u.includes('..'))return res.end()
 res.setHeader("Content-Type",u.endsWith("mjs")||u.endsWith(".js")?"text/javascript":u.endsWith("wasm")?"application/wasm":"image/jpeg")
 fs.createReadStream('work/'+(u.startsWith('motion/')?'public6/':'scout/')+u).on('error',()=>res.end()).pipe(res)
})
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage()
 await p.goto('http://127.0.0.1:'+server.address().port)
 for(const [id,t,w,x,y] of regions){
 if(process.argv.length>2&&!process.argv.includes(id))continue
 let [start,end,contact]=limits[id]
 const frames=await p.evaluate(async({id,start,end,contact})=>{
 const {FilesetResolver,PoseLandmarker}=await import('/motion/vision.mjs')
 const model=await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('/motion'),{baseOptions:{modelAssetPath:'/motion/pose.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.32,minPosePresenceConfidence:.30,minTrackingConfidence:.34})
 const canvas=document.createElement('canvas');canvas.width=canvas.height=384
 const ctx=canvas.getContext('2d'),frames=[]
 for(let i=start;i<=end;i++){
 const im=new Image();im.src='/'+id+'/'+String(i).padStart(3,'0')+'.jpg';await im.decode()
 const phase=[[4,0],[17,5],[24,23],[33,40],[40,58],[44,75],[48,101],[52,128],[56,165],[60,180],[73,195]]
 const k=Math.max(1,phase.findIndex(a=>a[0]>=i))
 const [a,d]=phase[k-1],[b,e]=phase[k]
 const spin=id==='shark'?-(d+(e-d)*(i-a)/(b-a))*Math.PI/180:id.startsWith('shark')?(id==='shark'?-1:1)*Math.PI*Math.max(0,Math.min(1,(i-contact+28)/44)):0
 ctx.fillStyle='#ccc';ctx.fillRect(0,0,384,384);ctx.save();ctx.translate(192,192);ctx.rotate(spin);ctx.drawImage(im,-192,-192)
 ctx.fillStyle='#c4b39c'
 if(id==='cabeca'&&i<24)ctx.fillRect(-192,-192,87,190)
 if(id==='shark2'&&i<38)ctx.fillRect(-192,-192,Math.max(82,134-(i-24)*4),220)
 if(id==='shark'&&i<12)ctx.fillRect(81,26,111,166)
 if(id==='defesa'){ctx.fillRect(-192,-192,384,55);ctx.fillRect(i<52?62:i<62?15:-120,45,124,154)}
 ctx.restore()
 const r=model.detectForVideo(canvas,1000+i*1000/60)
 const points=(r.landmarks[0]||[]).map(({x,y,visibility},k)=>{
 let a=r.worldLandmarks[0][k],c=Math.cos(spin),s=Math.sin(spin)
 return [.5+(x-.5)*c+(y-.5)*s,.5+(y-.5)*c-(x-.5)*s,a.x*c+a.y*s,a.y*c-a.x*s,a.z,visibility].map(v=>Math.round(v*10000)/10000)
 })
 frames.push({i,points})
 }
 model.close();return frames
 },{id,start,end,contact})
 const result={id,t,w,x,y,contact,start,end,frames}
 fs.writeFileSync('work/scout/'+id+'.json',JSON.stringify(result))
 console.log(id,frames.filter(f=>f.points.length===33).length,'/',frames.length)
 }
 }finally{await b.close()}
}
server.listen(0,'127.0.0.1',()=>run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
