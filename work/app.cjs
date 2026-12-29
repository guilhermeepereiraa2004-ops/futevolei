const fs=require('fs'),z=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto')
function png(n){
 const be=v=>{let b=Buffer.alloc(4);b.writeUInt32BE(v);return b}
 function chunk(k,s){let b=Buffer.concat([Buffer.from(k),s]);return Buffer.concat([be(s.length),b,be(z.crc32(b))])}
 const image=Buffer.alloc((n*3+1)*n)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 const x=i/n,y=j/n,w=.61-.075*Math.sin((x-.1)*6.28)
 let color=0x07232d
 if((x-.57)**2+(y-.415)**2<.043&&y<w-.041)color=0xd5ff37
 if(y>w&&y<w+.083)color=0xffffff
 if(y>w+.12)color=0x058a97
 image.writeUIntBE(color,j*(n*3+1)+1+i*3,3)
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([be(n),be(n),Buffer.from([8,2,0,0,0])])),chunk('IDAT',z.deflateSync(image)),chunk('IEND',Buffer.alloc(0))])
}
module.exports=(html,output,files=new Map())=>{
 const tag=crypto.createHash('sha256').update(html).digest('hex').slice(0,16)
 const sizes=[192,512]
 const manifest=JSON.stringify({name:'Maré Alta',short_name:'Maré Alta',display:'standalone',lang:'pt-BR',theme_color:'#07232d',background_color:'#07232d',start_url:'/',icons:sizes.map(n=>({src:'/icon'+n+'.png',sizes:n+'x'+n,type:'image/png'}))})
 const optional=[...files.keys()].filter(path=>path.startsWith('/assets/bia-'))
 const urls=['/','/manifest.webmanifest','/icon192.png','/icon512.png',...[...files.keys()].filter(path=>!optional.includes(path))]
 const sw="const name='mare-alta-"+tag+"',urls="+JSON.stringify(urls)+",optional="+JSON.stringify(optional)+";"+`
 self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(name)
  // Reuse the immutable script and images already downloaded by this tab.
  await cache.addAll(urls.map(path=>new Request(path,{cache:path.startsWith('/assets/')?'force-cache':'no-cache'})))
  await self.skipWaiting()
 })()))
 self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mare-alta-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
 self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==self.location.origin||e.request.method!=='GET')return
 if(optional.includes(u.pathname)){
  // Store only requested career media. Cache full short clips even when
  // Safari asks for a byte range, then serve the requested fragment.
  e.respondWith((async()=>{
   const cache=await caches.open(name)
   let res=await cache.match(u.pathname)
   if(!res){
    res=await fetch(u.pathname)
    if(!res.ok)return res
    try{await cache.put(u.pathname,res.clone())}catch{}
   }
   const range=/^bytes=([0-9]+)-([0-9]*)$/.exec(e.request.headers.get('range')||'')
   if(!range)return res
   const data=await res.blob(),from=Number(range[1]),end=range[2]?Math.min(data.size,Number(range[2])+1):data.size
   if(from>=end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+data.size}})
   return new Response(data.slice(from,end,data.type),{status:206,headers:{'Content-Type':data.type,'Accept-Ranges':'bytes','Content-Length':end-from,'Content-Range':'bytes '+from+'-'+(end-1)+'/'+data.size}})
  })())
  return
 }
 if(!urls.includes(u.pathname))return
 e.respondWith((async()=>{
  const cached=await (await caches.open(name)).match(u.pathname)
  if(!cached)return fetch(e.request)
  if(u.pathname!=='/')return cached
  // Allow a fresh, small HTML shell without waiting indefinitely on slow links.
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),1500)
  try{
   const res=await fetch(e.request,{signal:controller.signal})
   if(!res.ok)return cached
   await res.clone().arrayBuffer()
   return res
  }catch{return cached}finally{clearTimeout(timeout)}
 })())
 })`
 const assets=new Map([['/',['text/html; charset=utf-8',z.gzipSync(html),true]],['/manifest.webmanifest',['application/manifest+json',manifest]],['/sw.js',['text/javascript',sw]]])
 for(const size of sizes)assets.set('/icon'+size+'.png',['image/png',png(size)])
 const pack=path.join(__dirname,fs.existsSync(path.join(__dirname,'Movimento.dat'))?'Movimento.dat':'../outputs/Movimento.dat')
 if(output){
 fs.mkdirSync(path.join(output,'motion'),{recursive:true})
 fs.mkdirSync(path.join(output,'assets'),{recursive:true})
 for(const [url,bytes] of files)fs.writeFileSync(path.join(output,url.slice(1)),bytes)
 for(const [url,[,data,gzip]] of assets)fs.writeFileSync(path.join(output,url==='/'?'index.html':url.slice(1)),gzip?z.gunzipSync(data):data)
 const bytes=fs.readFileSync(pack),dir=JSON.parse(bytes.subarray(64,4096).toString())
 for(const [k,[offset,size]] of Object.entries(dir)){
 if(!/^[\w.]+$/.test(k))throw Error('Pacote inválido')
 fs.writeFileSync(path.join(output,'motion',k),z.gunzipSync(bytes.subarray(4096+offset,4096+offset+size)))
 }
 fs.writeFileSync(path.join(output,'_headers'),"/*\n  Content-Security-Policy: connect-src 'self' blob: data:\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n/motion/vision.mjs\n  Content-Type: text/javascript\n/sw.js\n  Cache-Control: no-cache\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n")
 return
 }
 let index
 return (req,res)=>{
 const url=req.url
 let item=assets.get(url)
 if(req.method==='GET'&&url.startsWith('/motion/')&&fs.existsSync(pack)){
 const name=url.slice(8)
 let fd
 try{
 fd=fs.openSync(pack,'r')
 if(!index){const header=Buffer.alloc(4096);fs.readSync(fd,header);index=JSON.parse(header.subarray(64).toString())}
 if(Object.hasOwn(index,name)){
 const [offset,size]=index[name],data=Buffer.alloc(size)
 fs.readSync(fd,data,0,size,4096+offset)
 item=[name.endsWith('js')?'text/javascript':name.endsWith('.wasm')?'application/wasm':name.endsWith('.task')?'application/octet-stream':'text/plain',data,true]
 }
 }catch{item=null}finally{if(fd!=null)fs.closeSync(fd)}
 }
 if(!item||req.method!=='GET'){res.writeHead(404);res.end();return}
 let [mime,data,gz]=item
 const headers={'Content-Type':mime,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Vary':'Accept-Encoding'}
 if(url==='/')headers['Content-Security-Policy']="connect-src 'self' blob: data:"
 if(gz){if(/\bgzip\b/.test(req.headers['accept-encoding']||''))headers['Content-Encoding']='gzip';else data=z.gunzipSync(data)}
 res.writeHead(200,headers);res.end(data)
 }
}
