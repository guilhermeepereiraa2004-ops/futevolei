const fs=require('fs'),z=require('node:zlib'),crypto=require('node:crypto')
const root='node_modules/@mediapipe/tasks-vision/'
const files={'vision.mjs':root+'vision_bundle.mjs','pose.task':'pose.task','LICENSE':root+'LICENSE','NOTICE':root+'NOTICE'}
for(const name of fs.readdirSync(root+'wasm'))if(/\.(wasm|js)$/.test(name))files[name]=root+'wasm/'+name
function read(k,file){
 if(k!=='vision.mjs')return fs.readFileSync(file)
 // Pinned Tasks Vision build. Drop the diagnostics queue locally.
 const original=fs.readFileSync(file,'utf8')
 const disabled=original.replace(/flush\(t,e\)\{if\(this.error\)[^\n]+?odml\.pa\.googleapis\.com[^\n]+?\}\}\};class /,'flush(t,e){this.i=[];t?.()}};class ')
 if(disabled===original||disabled.includes('odml.pa.'))throw Error('Revise o envio de diagnóstico antes de atualizar o MediaPipe.')
 return Buffer.from('/* Maré Alta modified this distribution to disable diagnostic uploads. See /motion/LICENSE and /motion/NOTICE. */\n'+disabled)
}
const hash=crypto.createHash('sha256')
for(const [name,file] of Object.entries(files))hash.update(name).update(read(name,file))
const tag=hash.digest('hex')
const dest='../outputs/Movimento.dat'
if(fs.existsSync(dest)){
 const fd=fs.openSync(dest,'r'),buf=Buffer.alloc(64)
 fs.readSync(fd,buf);fs.closeSync(fd)
 if(buf.toString()===tag)return
}
let chunks=[],index={},start=0
for(const [k,file] of Object.entries(files)){
 const bytes=z.gzipSync(read(k,file),{level:6})
 index[k]=[start,bytes.length]
 chunks.push(bytes);start+=bytes.length
}
fs.writeFileSync(dest,Buffer.concat([Buffer.from(tag+JSON.stringify(index).padEnd(4032)),...chunks]))

