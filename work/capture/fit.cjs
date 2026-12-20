// Run from the project root after make.cjs and track.cjs. Only joint angles ship with the game.
const fs=require('fs')
const clips={}, takes=[]
const {acos,hypot,atan2,PI,round,abs,max,min}=Math
const limits={peito:[2,91],levantamento:[3,72],recepcao:[19,89],defesa:[28,69],saque:[2,62],shark:[6,35],shark2:[26,59],cabeca:[1,93]}
const tags={peito:'Peito',levantamento:'Levantamento de peito',recepcao:'Recepção de peito',defesa:'Defesa de peito',saque:'Saque',cabeca:'Cabeçada',shark:'Shark · impulsão',shark2:'Shark · extensão'}
for(const [id] of require('./regions.json')){
 const {frames,contact,t,w,x,y}=JSON.parse(fs.readFileSync('work/scout/'+id+'.json'))
 const [start,end]=limits[id]
 const clean=frames.filter(f=>f.i>=start&&f.i<=end)
 if(clean.length!==end-start+1)throw Error(id)
 const angles=clean.map(({i,points:p})=>{
  if(p.length!==33||[11,12,23,24].some(j=>p[j][5]<.55))throw Error(id+' '+i)
  const direction=(a,b)=>[2,3,4].map(j=>p[b][j]-p[a][j])
  const angle=(a,b)=>acos(max(-1,min(1,a.reduce((s,v,j)=>s+v*b[j],0)/max(1e-7,hypot(...a)*hypot(...b)))))
  const down=[2,3,4].map(j=>p[23][j]+p[24][j]-p[11][j]-p[12][j])
  const roll=atan2(p[11][0]+p[12][0]-p[23][0]-p[24][0],p[23][1]+p[24][1]-p[11][1]-p[12][1])
  const row=[roll]
  for(const s of [1,0]){
   const arm=direction(11+s,13+s),leg=direction(23+s,25+s)
   row.push(angle(down,arm),angle(arm,direction(13+s,15+s)),angle(down,leg),angle(leg,direction(25+s,27+s)))
  }
  return row
 })
 // Low-pass over seven 60Hz frames. Keep unsmoothed estimates separately for review.
 const filtered=angles.map((row,i)=>row.map((_,j)=>{
  let s=0,n=0
  for(let k=-3;k<=3;k++){
   const q=angles[i+k];if(!q)continue
   s+=q[j]*(4-abs(k));n+=4-abs(k)
  }
  return round(s/n*1000)
 }))
 const first=start+Math.abs(start-contact)%2
 clips[id]={offset:(first-contact)/2,rows:filtered.filter((_,i)=>(start+i-first)%2===0)}
 takes.push({id,label:tags[id],contactSeconds:+(t+(contact-48)/60).toFixed(4),contactFrame:contact,start,end,crop:{width:w,centerX:x,centerY:y},frames:clean,anglesMilliRad:filtered})
 console.log(id,clean.length,clips[id].rows[Math.min(clips[id].rows.length-1,-clips[id].offset)].join(' '))
}
fs.writeFileSync('work/captured.js','// Filtered 30 Hz, milliradians. Regenerate with capture/fit.cjs. See Captura.md.\nexport const captured={\n'+Object.entries(clips).map(([id,clip])=>' '+id+':'+JSON.stringify(clip)).join(',\n')+'\n}\n')
fs.writeFileSync('outputs/Captura.json',JSON.stringify({source:'https://youtu.be/wmYG8jcZHNA',fps:60,pointFields:['cropX','cropY','worldX','worldY','worldZ','visibility'],cropNote:'Center coordinates on a 320x180 grid, linearly interpolated every 24 frames from i=0, clamped to image edges. Normalized points inside square. World coordinates in meters relative to pelvis, estimated.',angleFields:['projectedTilt','rightArmLift','rightElbow','rightHip','rightKnee','leftArmLift','leftElbow','leftHip','leftKnee'],takes}))
