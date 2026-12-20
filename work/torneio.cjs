const WS=require('ws'),assert=require('node:assert'),{fork}=require('node:child_process')
let server=fork(__dirname+'/server.cjs',{env:{...process.env,PORT:'4197',HOST:'127.0.0.1'}})
let peers=[],timer=setTimeout(()=>{server.kill();process.exit(1)},19000)
function connect(code){
 const p=new WS('ws://127.0.0.1:4197/quadra',{origin:'http://127.0.0.1:4197'})
 const id=peers.length;peers.push(p)
 p.sendData=data=>p.send(JSON.stringify(data))
 p.on('open',()=>p.sendData({type:code?'join':'create',nick:'P'+id,mode:2,code}))
 p.on('message',raw=>{
 const m=JSON.parse(raw)
 if(id===0&&m.type==='lobby'&&peers.length<4)connect(m.code)
 if(m.type==='start'&&!id){
 assert.equal(m.order[1],m.round+1)
 console.log('round',m.round,m.order)
 p.sendData({type:'end',score:[7,4]})
 }
 if(!id&&m.type==='end'){
 if(m.more)p.sendData({type:'next'})
 else{assert.equal(m.table[0][1],309);console.log('PASS',m.table);clearTimeout(timer);peers.forEach(x=>x.close());server.kill()}
 }
 })
}
setTimeout(()=>connect(),1100)
