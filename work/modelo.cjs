// Export a reusable copy of the default athlete without loading an exporter in the game.
const fs=require('node:fs'),esbuild=require('esbuild'),{chromium}=require('playwright-core')
process.chdir(__dirname)
async function exportModel(){
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
 const page=await browser.newPage()
 page.on('console',m=>console.log(m.text().slice(0,170)))
 const src=`
 import * as T from 'three'
 import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 import {athlete} from './athlete.js'
 window.generate=async()=>{
 const scene=new T.Scene(),player=athlete(scene,0,"Caio"),root=player.root
 const mesh=root.children.find(o=>o.isSkinnedMesh)
 const joints=mesh.skeleton.bones
 const names=['Hips','Spine','Head',...['R','L'].flatMap(s=>['Thigh','Shin','Foot','Arm','Forearm','Hand'].map(k=>k+'_'+s))]
 joints.forEach((j,i)=>j.name=names[i])
 const actions=['Saque','Peito','Cabeça','Coxa','Chapa','Shark','Cabeçada','Rasgada','Pingo','Porrada de meio','Diagonal curta','Paralela','Pingo paraguaio','Shark esquerda','Shark direita','Shark curto','Ombro','Espera','Corrida','Deslocamento lateral']
 const clips=actions.map((name,index)=>{
 const times=[],coords=[],rotations=joints.map(()=>[])
 player.reset()
 for(let i=0;i<=60;i++){
 let sec=i/30
 player.pose(sec,index>=18?3.8:0,2*Math.PI*sec,index<17?index:-1,sec-1,.3,index===19?1:0)
 times.push(sec)
 coords.push(...joints[0].position.toArray())
 joints.forEach((j,k)=>rotations[k].push(...j.quaternion.toArray()))
 }
 return new T.AnimationClip(name,2,[new T.VectorKeyframeTrack('Hips.position',times,coords),...rotations.map((list,i)=>new T.QuaternionKeyframeTrack(names[i]+'.quaternion',times,list))])
 })
 player.pose(0,0,0,-1,2)
 mesh.material[0].onBeforeCompile=()=>{}
 mesh.userData={};scene.updateMatrixWorld(true)
 const buf=await new GLTFExporter().parseAsync(scene,{binary:true,animations:clips,trs:true,onlyVisible:true})
 const test=await new GLTFLoader().parseAsync(buf,'')
 let count=0
 test.scene.traverse(o=>{if(o.isSkinnedMesh)count+=o.skeleton.bones.length})
 if(test.animations.length!==actions.length||count<15)throw Error('Falha ao reabrir a malha')
 const mixer=new T.AnimationMixer(test.scene)
 for(const clip of test.animations){mixer.stopAllAction();mixer.clipAction(clip).play();mixer.update(.99);test.scene.updateMatrixWorld(true)}
 console.log('Reaberto no Three.js, '+test.animations.length+' movimentos')
 const r=new FileReader()
 return new Promise(done=>{r.onload=()=>done(r.result.split(',')[1]);r.readAsDataURL(new Blob([buf]))})
 }`
 const code=esbuild.buildSync({stdin:{contents:src,resolveDir:__dirname},bundle:true,write:false}).outputFiles[0].text
 await page.addScriptTag({content:code})
 const data=await page.evaluate(()=>window.generate())
 fs.writeFileSync('../outputs/Atleta.glb',Buffer.from(data,'base64'))
 }finally{await browser.close()}
}
exportModel().catch(e=>{console.error(e);process.exitCode=1})
