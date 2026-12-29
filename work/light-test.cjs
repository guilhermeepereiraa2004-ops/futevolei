// Run from repository root after node work/build.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict')
const setup=fs.readFileSync('work/sim.cjs','utf8').split("await shot('ready2'")[0]
 .replace("src='let checks=[];'",'src="import {sandBed} from \'./sand-bed.js\';window.sandCheck=("+sandCheck.toString()+");let checks=[];"')
 .replace("console.log(m.text().slice(0,500))","m.type()==='error'&&errors.push(m.text().slice(0,1800))")
function sandCheck(){
 const r=new T.WebGLRenderer(),gl=r.getContext()
 const bed=sandBed(),tex=bed.texture,{data,width,height}=tex.image
 const clean=data.slice(),pixels=new Uint8Array(data.length),fb=gl.createFramebuffer()
 const verify=()=>{
  r.initTexture(tex)
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,r.properties.get(tex).__webglTexture,0)
  gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  if(gl.getError()||!pixels.every((v,i)=>v===data[i]))throw Error('Incorrect sand texture on GPU')
 }
 verify()
 let copies=0,reads=0
 const copy=gl.texSubImage2D.bind(gl),read=gl.getParameter.bind(gl)
 gl.texSubImage2D=(...args)=>{copies++;copy(...args)}
 gl.getParameter=(...args)=>{reads++;return read(...args)}
 for(const mark of [[1,3,.2,.28,-1],[1.03,3,.2,.28,1],[-3,-6,1,.78],[8.1,11.8,0,.19]])bed.mark(...mark)
 bed.flush(r)
 if(reads||read(gl.UNPACK_ROW_LENGTH)!==0)throw Error('Synchronous read or leaked unpack state')
 verify()
 if(!pixels.some((v,i)=>v!==clean[i])||copies!==3)throw Error('Missing or redundant patch')
 bed.mark(0,0,0,.3)
 bed.reset();bed.flush(r)
 if(copies!==3)throw Error('Stale patches')
 gl.texSubImage2D=copy;gl.getParameter=read
 verify()
 if(!pixels.every((v,i)=>v===clean[i]))throw Error('Stale sand after side change')
 gl.deleteFramebuffer(fb);tex.dispose();r.dispose()
 return {copies,bytes:clean.length}
}
const errors=[]
eval(setup+`
p.on('pageerror',e=>errors.push(e.message))
console.log('Sand GPU check',await p.evaluate(()=>window.sandCheck()))
for(const [site,level] of [[0,4],[4,4],[2,3],[3,2],[4,3],[5,4],[6,2],[0,1],[4,1],[0,2],[0,4]]){
 if(level===1){
  await p.setViewportSize({width:390,height:844})
  await ev('options.mobile=1')
 }
 await ev('options.quality='+level+';view.gfx.tick(0);setPlace('+site+');start();run(.01);render(.016)')
 await p.waitForTimeout(260)
 await shot('light-'+site+'-'+level+(await p.evaluate(()=>innerWidth<400)?'-phone':''),'run(.01);render(.016)')
 const result=await ev('(()=>{const scene=view.ball.parent,mat=scene.children.find(o=>o.material?.normalScale&&o.geometry?.parameters?.width===60).material;return [view.gfx.level,!!mat.normalMap,!!mat.roughnessMap,!!mat.aoMap,!!scene.environment,document.getElementById("game").getContext("webgl2").getError()]})()')
 console.log(site,level,result,await ev('view.gfx.label'))
 assert.deepEqual(errors,[])
 assert.deepEqual(result,[level,level>=2,level>=2,level>=2,level>=3&&await p.evaluate(()=>!!document.querySelector('#game').getContext('webgl2').getExtension('EXT_color_buffer_float')),0])
 const pass=await ev(\`(()=>{
  const p=view.people[0],body=p.root.children.find(m=>m.isSkinnedMesh&&Array.isArray(m.material))
  const {geometry,material}=body, shadows=[]
  body.onBeforeShadow=(r,o,c,light,mesh,depth,group)=>shadows.push([mesh.index.count,group===null])
  view.draw(.04)
  body.onBeforeShadow=()=>{}
  const soft=view.ball.parent.children.find(m=>m.geometry?.attributes.color?.itemSize===4&&m.geometry.attributes.color.count===52)
  return [geometry===body.geometry&&material===body.material,shadows.length,
   shadows.every(([n,single])=>single&&(view.gfx.level===2?n<=geometry.index.count:n===geometry.index.count)),
   soft.geometry.drawRange.count]
 })()\`)
 assert.deepEqual(pass.slice(0,3),[true,level===1?0:1,true])
 assert(pass[3]>=30&&pass[3]<=78)
}
for(const site of [3,4,6]){
 await ev('options.quality=2;view.gfx.tick(0);setPlace('+site+');start();run(.016);render(.016)')
 await shot('portrait-'+site,'run(.016);render(.016)')
 const check=await ev(\`(()=>{
  const scene=view.ball.parent,water=scene.getObjectByName('Ondas')
  const background=water.parent.children.find(m=>m.geometry?.type==='CylinderGeometry'&&m.geometry.parameters.radiusTop===21)
  const before=water.material.uniforms.time.value
  view.venue(!!conf.night,'Sala privada',true,conf.site,-1)
  view.cam.position.set(0,5.2,-18);view.cam.lookAt(0,1.56,0);view.draw(.03)
  return [background.visible,water.visible,water.material.uniforms.time.value>before,water.parent.rotation.y===Math.PI,document.getElementById('game').getContext('webgl2').getError()]
 })()\`)
 assert.deepEqual(check,[false,site===3||site===4,true,true,0])
 assert.deepEqual(errors,[])
}
assert.deepEqual(await ev('setPlace(1);[conf.site,conf.night]'),[6,0])
await p.setViewportSize({width:1152,height:648})
await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
await ev('options.mobile=0;lab();labMove=5;labUI();labTime=1.35;showMove(0)')
await shot('light-shark','showMove(0)')
await ev('options.quality=0;for(let i=0;i<400;i++)view.gfx.tick(.052);showMove(0)')
assert.equal(await ev('view.gfx.level'),1)
assert.equal(await ev('view.ball.parent.environment'),null)
assert.deepEqual(errors,[])
}finally{await b.close()} })()`)
