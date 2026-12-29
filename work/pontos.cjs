const assert=require('node:assert/strict')
const {room}=require('./sala.js')

function setup(mode,points,auto=false,site=0){
 let saved
 const results=[],sockets=[]
 const io={load:()=>structuredClone(saved),save:r=>saved=structuredClone(r),sockets:()=>sockets,get:p=>p.meta,set:(p,m)=>p.meta=m,finish:g=>results.push(g)}
 let logic=room('ABCD1234',io)
 const send=(id,type,data={})=>logic.message(sockets[id],JSON.stringify({type,...data}))
 const add=()=>{
  const id=sockets.length
  sockets.push({readyState:1,send(raw){this.last=JSON.parse(raw)}})
  return id
 }
 const join=()=>{const i=add();send(i,'join',{nick:'P'+i,points:7})}
 send(add(),'create',{nick:'P0',mode,points,auto,site})
 return {send,join,sockets,results,state:()=>saved,reload(){logic=room('ABCD1234',io)}}
}
for(const site of [0,1,2,3,4,5,6]){
 const {state,reload,join,sockets}=setup(0,7,false,site)
 const expected=site===1?6:site
 assert.equal(state().site,expected)
 state().site=site
 reload();join()
 assert(sockets.every(p=>p.last.type==='start'&&p.last.site===expected))
}
for(const [input,expected,auto] of [[undefined,7],[0,7],[42,7],['18',7],[18,7,true],[7,7],[18,18]]){
 const {send,join,sockets,results,state,reload}=setup(0,input,auto)
 assert.equal(sockets[0].last.points,expected)
 send(0,'points',{points:12})
 if(auto)send(0,'points',{points:18})
 reload();join()
 assert(sockets.every(p=>p.last.type==='start'&&p.last.points===expected))
 send(0,'points',{points:expected===18?7:18})
 assert.equal(state().points,expected)
 const end=score=>send(0,'end',{score,match:sockets[0].last.match})
 if(expected===18)end([7,5])
 end([expected,expected-1])
 end([expected+1,expected-2])
 assert.equal(results.length,0)
 end([expected-1,expected+1])
 assert.equal(results.length,1)
 const rev=sockets[0].last.again.rev
 for(const i of [0,1])send(i,'rematch',{ready:true,rev})
 assert(sockets.every(p=>p.last.type==='start'&&p.last.points===expected))
 end([expected,0])
 assert.equal(results.length,2)
}
{
 const {send,join,state,sockets,results,reload}=setup(2,7)
 join();send(1,'points',{points:18});assert.equal(state().points,7)
 send(0,'points',{points:18});assert(sockets.every(p=>p.last.points===18))
 reload();join();join()
 for(let i=0;i<3;i++){
  assert(sockets.every(p=>p.last.type==='start'&&p.last.points===18))
  send(0,'end',{score:[18,14]})
  if(i<2)send(0,'next')
 }
 assert.equal(results.length,3)
}
for(const score of [[7,5],[18,17],[18,16]]){
 const {send,join,sockets,results}=setup(0,18)
 join()
 const a=Array(16).fill(0)
 a[2]=score;a[8]='point'
 send(0,'pose',{a,b:'0'.repeat(748),checkpoint:{servers:[0,2],served:[true,false,true,false]}})
 send(1,'leave');join()
 const over=score[1]===16
 assert.equal(results.length,over?1:0)
 assert.equal(sockets[2].last.points,18)
 assert.equal(sockets[2].last.type,over?'end':'start')
 if(!over)assert.deepEqual(sockets[2].last.checkpoint.score,score)
}
// The server supplies the player's actual seat, not the one claimed by a guest.
{
 const {send,join,sockets}=setup(0,7)
 join()
 send(1,'sharkBlock',{action:'jump',id:0,seq:19,left:9999})
 send(1,'sharkBlock',{action:'unknown',id:0,seq:19,left:0})
 assert.equal(sockets[0].last.type,'start')
 for(const action of ['prepare','cancel','jump']){
 send(1,'sharkBlock',{action,id:0,seq:19,left:-53})
 assert.deepEqual(sockets[0].last,{type:'sharkBlock',action,id:1,seq:19,left:-53})
 }
}
// A new target is a proposal, never a change to the completed match.
for(const initial of [7,18]){
 const {send,join,sockets,results,state,reload}=setup(0,initial)
 join()
 send(0,'end',{score:[initial,4]})
 const rev=state().again.rev,points=initial===7?18:7
 send(1,'rematch',{ready:true,rev})
 send(1,'points',{points,rev})
 send(0,'points',{points:9,rev})
 assert.equal(state().again.rev,rev)
 send(0,'points',{points,rev})
 assert.equal(state().points,initial)
 assert(sockets.every(s=>s.last.again.points===points&&!s.last.again.ready.some(Boolean)))
 reload()
 send(0,'rematch',{ready:true,rev})
 assert(!state().again.ready.some(Boolean))
 for(const i of [1,0])send(i,'rematch',{ready:true,rev:state().rev})
 assert(sockets.every(s=>s.last.type==='start'&&s.last.points===points))
 send(0,'end',{score:[points,2],match:state().last?.match||sockets[0].last.match})
 assert.equal(results.length,2)
}
console.log('OK 7/18, host permissions, defaults, deuce, rematch, tournament, room reload and replacement')
