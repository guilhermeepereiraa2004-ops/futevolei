const fs=require('node:fs'),{execFileSync:exec}=require('node:child_process')
for(const [id,t0,w,xs,ys] of JSON.parse(fs.readFileSync('work/capture/regions.json','utf8').replace(/^\uFEFF/,''))){
 if(process.argv.length>2&&!process.argv.includes(id))continue
 const offset=a=>{
  if(typeof a==='number')return a*6-w*3
  let expr=a.at(-1)
  for(let j=a.length-2;j>=0;j--)expr='if(lt(n,'+24*(j+1)+'),'+a[j]+'+('+ (a[j+1]-a[j])+')*(n-'+24*j+')/24,'+expr+')'
  return '('+expr+')*6-'+w*3
 }
 let dir='work/scout/'+id
 fs.mkdirSync(dir,{recursive:true})
 const ff=(...args)=>exec('ffmpeg',['-v','error','-y',...args])
 ff('-threads','6','-ss',String(t0-.8),'-i','outputs/Partida-wmYG8jcZHNA.mp4','-vf',"crop="+w*6+":"+w*6+":'"+offset(xs)+"':'"+offset(ys)+"',scale=384:384",'-frames:v','97','-start_number','0','-q:v','2',dir+'/%03d.jpg')
 ff('-framerate','60','-start_number','0','-i',dir+'/%03d.jpg','-vf',"select='not(mod(n,4))',scale=144:144,tile=5x5",'-frames:v','1','-q:v','2',dir+'.jpg')
 console.log(id,t0)
}
