const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const js=buildSync({stdin:{contents:"export {capturedPose} from './retarget.js';export {captured} from './captured.js'",resolveDir:__dirname+'/..'},bundle:true,format:'cjs',write:false})
const api={}
new Function('module',js.outputFiles[0].text)(api)
const {captured,capturedPose}=api.exports
assert.equal(Object.keys(captured).length,8)
for(const {offset,rows} of Object.values(captured)){
 assert(Number.isInteger(offset)&&rows.length>=15)
 assert(rows.every(r=>r.length===9&&r.every(Number.isFinite)))
}
function pose(n,t,chest,w=1){
 const bone=(x=0)=>({rotation:{x,z:0}})
 const body=bone()
 body.parent=bone()
 const arms=[-1,1].map(s=>({s,upper:bone(-.4),elbow:bone(-.5)}))
 const legs=[-1,1].map(s=>({s,thigh:bone(-.2),knee:bone(.3)}))
 capturedPose(n,t,w,body,arms,legs,chest)
 return [body.rotation.x,body.rotation.z,...arms.flatMap(a=>[a.upper.rotation.x,a.upper.rotation.z,a.elbow.rotation.x]),...legs.flatMap(l=>[l.thigh.rotation.x,l.knee.rotation.x])]
}
const rest=pose(-1,0,0)
for(const n of [0,1,5,6,8,9,10,11,12,13,14,15]){
 for(const t of [-.9,-.043,0,.043,.9])assert.deepEqual(pose(n,t,0),rest)
 assert.deepEqual(pose(n,-.2,0,0),rest)
 assert.notDeepEqual(pose(n,-.2,0),rest)
 for(let i=-80;i<=80;i++)assert(pose(n,i/100,0).every(Number.isFinite))
}
assert.equal(new Set([0,1,2,3].map(i=>JSON.stringify(pose(1,-.16,i)))).size,4)
for(const n of [2,3,4,7,16])assert.deepEqual(pose(n,-.21,0),rest)
console.log('OK: 8 takes, chest variations, contact window and unaffected gestures')
