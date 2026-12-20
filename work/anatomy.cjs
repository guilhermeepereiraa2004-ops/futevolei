const fs=require("fs"),R=f=>fs.readFileSync(__dirname+"/assets/"+f,"utf8"), rig=JSON.parse(R("default.mhskel")),w=JSON.parse(R("default_weights.mhw")).weights
const lines=R("base.obj").split(/\r?\n/),v=lines.filter(l=>l.startsWith('v ')).map(l=>l.trim().split(/\s+/).slice(1).map(Number)),faces=lines.slice(lines.indexOf('g body'),lines.indexOf('g helper-tights')).filter(l=>l.startsWith("f ")).map(l=>l.trim().split(/\s+/).slice(1).map(f=>parseInt(f)-1))
function add(f,s){for(let line of R(f+'.target').split('\n'))if(/^\d/.test(line)){let [i,...d]=line.trim().split(/\s+/).map(Number);d.forEach((x,j)=>v[i][j]+=x*s)}}
add('african-male-young',.44);add('caucasian-male-young',.56);add('universal-male-young-maxmuscle-averageweight',1)
let joint=(name,type='head')=>{let ids=rig.joints[rig.bones[name][type]];return [0,1,2].map(k=>ids.reduce((a,i)=>a+v[i][k],0)/ids.length)}
const h=joint("upperleg01.L")
let pts=v.slice(0,Math.max(...faces.flat())+1)
console.log(v.length,faces.length,pts.length,w['head'].slice(0,3),rig.license)
for(let key of Object.keys(w))if(/^(upper|lower|hand|foot|wrist|eye|head|spine|neck|shoulder|finger3|jaw|root)/.test(key)&&!key.endsWith('.R'))console.log(key,joint(key).map(a=>a.toFixed(3)).join(' '),joint(key,'tail').map(a=>a.toFixed(3)).join(' '))
function range(a){return [0,1,2].map(i=>[Math.min(...a.map(x=>x[i])),Math.max(...a.map(x=>x[i]))].map(b=>b.toFixed(3)).join('..')).join(' ')}
console.log(range(pts))
for(let y=4;y<10;y+=.25)console.log(y,range(pts.filter(p=>Math.abs(p[1]-y)<.13&&Math.abs(p[0])<2.3)))

// Build a compact CC0 asset for the runtime skeleton. Only head, arms,
// jersey surface and legs are used. The shorts are separate geometry.
let influences=pts.map(()=>({}))
for(let [k,list] of Object.entries(w)){
 let side=k.endsWith('.L')?9:3
 let j=/^upperleg/.test(k)?side:/^lowerleg/.test(k)?side+1:/^(foot|toe)/.test(k)?side+2:/^upperarm/.test(k)?side+3:/^lowerarm/.test(k)?side+4:/^(finger|metacarpal|wrist)/.test(k)?side+5:/^(pelvis|root|spine05)/.test(k)?0:/^(spine|clavicle|shoulder|breast|neck0[12])/.test(k)?1:2
 for(let [i,a] of list)if(i<pts.length)influences[i][j]=(influences[i][j]||0)+a
}
let skin=[],shirt=[],indices=new Map(),coords=[],weights=[],bones=[]
const encode=i=>{
 if(!indices.has(i)){
 indices.set(i,indices.size)
 let [x,y,z]=pts[i]
 coords.push(...[x,y,z].map(x=>Math.round(x*3000)))
 let a=Object.entries(influences[i]).sort((a,b)=>b[1]-a[1]).slice(0,4)
 for(let j=0;j<4;j++){bones.push(+(a[j]?.[0]||0));weights.push(Math.round((a[j]?.[1]||0)*255))}
 }
 return indices.get(i)
}
for(let face of faces){
 let [x,y,z]=[0,1,2].map(i=>face.reduce((s,j)=>s+pts[j][i],0)/face.length)
 x=Math.abs(x)
 if(y<1.32&&y>.82&&x<3)continue
 let jersey=y>1.3&&y<6.96&&x<1.63+.16*Math.cos(y*2.7)&&!(y>6.18&&x<.78&&z>.58&&y>6.15+x*.88)&&!(x<.8&&y>6.8)
 let buf=jersey?shirt:skin
 for(let i=2;i<face.length;i++)buf.push(encode(face[0]),encode(face[i-1]),encode(face[i]))
}
let b64=a=>Buffer.from(a.buffer).toString("base64")
fs.writeFileSync(__dirname+'/player.json',JSON.stringify({v:b64(new Int16Array(coords)),s:b64(new Uint16Array(skin)),j:b64(new Uint16Array(shirt)),b:b64(new Uint8Array(bones)),w:b64(new Uint8Array(weights))}))

