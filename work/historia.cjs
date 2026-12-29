const assert=require('node:assert/strict')
const {scene,initial,restoreStory,saveStory,storyKey,playStory,loadStory,endings,storyTeam,partners,guests,epilogues,difficulties}=require('./jornada.js')
const {player,events}=require('./season.js')
const {places}=require('./sites.js')
for(const [,site] of events)assert(places[site])
const storage=new Map()
global.localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)}
storage.set('mare.circuito.4','original')
const s=initial()
assert(!playStory(s,3))
assert(playStory(s,0))
for(const a of [[7,6],[10,5],[0,1],[8,8],[4,-1],[3,7.5]])assert(!playStory(s,a))
assert(playStory(s,[12,10]))
assert.equal(s.wins,1)
assert.deepEqual(restoreStory('bad data'),initial())
assert.deepEqual(restoreStory('{"path":[["other",0]]}'),initial())
let seed=982
const draw=n=>Math.floor(((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)*n)
const extras=new Set(),trials=new Set(),guestList=new Set(),found=new Set(),played=new Set(),duos=new Set(),decisions=new Set(),levels=new Set()
let minGames=100,maxGames=0,maxActions=0
for(let run=0;run<2100;run++){
 const a=initial()
 let chapter=1,age=16
 for(let i=0;i<=64;i++){
  const n=scene(a)
  if(n.type==='match')assert(places[n.site],a.id)
  assert(n.chapter>=chapter&&n.age>=age)
  chapter=n.chapter;age=n.age
  if(n.type==='end'){
   assert(a.unlocked.includes(n.key)&&!playStory(a,0))
   if(n.credits){extras.add(n.key);break}
   found.add(n.key)
   minGames=Math.min(minGames,a.games);maxGames=Math.max(maxGames,a.games)
   assert(playStory(a,'epilogue'))
   assert.equal(a.flags.fim,n.key)
   continue
  }
  if(n.type==='choice'){
   decisions.add(a.id)
   const id=draw(n.options.length)
   if(a.id==='dupla')assert.equal(n.options[2].partner,a.flags.festa===0?'Gael':'Luan')
   assert(playStory(a,id))
  }else{
   played.add(a.id);duos.add(a.partner);levels.add(n.level)
   assert(n.foe.split(' / ').length===2)
   if(a.id==='miami')assert(a.flags.brasil&&!a.flags.tafc)
   if(a.id==='final')assert(a.flags.semi)
   if(a.id==='amador')assert.equal(a.flags.ferias,0)
   if(a.id==='barra')assert.equal(a.flags.ferias,1)
   const points=n.points
   const win=run===0||run!==1&&draw(2)
   const [us,them]=n.startScore||[0,0]
   if(n.guest){
    const team=storyTeam(a,player(0),n.guest)
    assert.equal(team[1].name,n.guest)
    guestList.add(n.guest)
   }
   if(us||them){
    trials.add(a.id)
    assert(!playStory(a,[points,0]))
   }
   const loser=Math.max(4,win?them:us)
   const winner=Math.max(points,loser+2)
   assert(playStory(a,win?[winner,loser]:[loser,winner]))
  }
  assert(a.stats.every(v=>v>=0&&v<=100))
 }
 assert.equal(a.id,'creditos')
 maxActions=Math.max(maxActions,a.record.length)
 if(run<80){assert(saveStory(a));assert.deepEqual(loadStory(),a)}
}
assert.equal(storage.get('mare.circuito.4'),'original')
assert.deepEqual(found,new Set(Object.keys(endings)))
assert.deepEqual(extras,new Set(Object.keys(epilogues)))
assert.deepEqual(guestList,new Set(Object.keys(guests)))
// A save made before the expansion must not play inserted episodes retroactively.
const old=[['rede',1],['estreia',[7,2]],['festa',0],['ferias',1],['barra',[3,7]],['dupla',2]]
const resumed=restoreStory(JSON.stringify({path:old,unlocked:['silver']}))
assert.equal(resumed.id,'seletiva')
assert.equal(resumed.partner,'Gael')
assert.equal(resumed.games,2)
assert(playStory(resumed,[7,2]))
assert.equal(resumed.id,'passagem')
assert(saveStory(resumed))
assert.deepEqual(loadStory(),resumed)
const retired=restoreStory(JSON.stringify({path:[...old,['seletiva',[7,2]],['folga',0],['agenda',1],['litoral',[5,7]],['pressao',1],['contrato',0],['brasil',[18,4]],['convite',1],['aulas',0],['comunidade',[18,7]],['despedida',0]]}))
assert.equal(retired.id,'fim')
assert(playStory(retired,'epilogue'))
assert(saveStory(retired))
assert.equal(loadStory().id,'chave')
// A save from the ten-chapter release already included detours, but
// did not yet have the extra hotel shift between the ticket and folga.
const path=[['rede',0],['estreia',[7,4]],['video',0],['festa',1],['domingo',1],['ferias',0],['amador',[7,1]],['dupla',0],['pacto',0],['seletiva',[7,3]],['passagem',0],['folga',1],['agenda',0]]
const previous=restoreStory(JSON.stringify({legacySteps:0,path}))
assert.equal(previous.id,'estacao')
assert.equal(previous.record.length,path.length)
assert(playStory(previous,[18,13]))
assert.equal(previous.id,'diaria')
assert(saveStory(previous))
assert.deepEqual(loadStory(),previous)
assert.deepEqual(duos,new Set(Object.keys(partners)))
assert.equal(levels.size,difficulties.length)
const hero=player(0)
const base=initial()
const fast=storyTeam({...base,stats:[100,100,100,0]},hero)
const slow=storyTeam({...base,stats:[0,0,0,100]},hero)
assert(fast[0].skills.every((v,i)=>v>slow[0].skills[i]))
assert.deepEqual(hero,player(0))
assert(storyTeam({...base,partner:'Gael'},hero)[1].skills[3]>storyTeam({...base,partner:'Bento'},hero)[1].skills[3])
for(let i=1;i<difficulties.length;i++){
 const speed=d=>[4.6,5.86,6.55][d.level]+d.speed
 const miss=d=>[.48,.208,.125][d.level]*d.miss
 const delay=d=>[.26,.119,.062][d.level]+d.delay
 const d=difficulties[i],prev=difficulties[i-1]
 assert(speed(d)>speed(prev)&&miss(d)<miss(prev)&&delay(d)<delay(prev)&&d.read>=prev.read)
}
console.log({endings:[...found],partners:[...duos],levels:levels.size,decisions:decisions.size,fixtures:played.size,trials:trials.size,epilogues:[...extras],minGames,maxGames,maxActions})
