const fs=require('fs'), esbuild=require('esbuild')
process.chdir(__dirname)
const data=(file,mime)=>"data:"+mime+";base64,"+fs.readFileSync(file).toString('base64')
const prep=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['prep.js'],bundle:true,write:false,minify:true}).outputFiles[0].text
let code=esbuild.buildSync({absWorkingDir:__dirname,define:{PREPARE_MAPS:JSON.stringify(prep)},entryPoints:['game.js'],bundle:true,write:false,minify:true,legalComments:'none'}).outputFiles[0].text
code='const maImages={beach:"@beach@",arena:"@arena@",atlas:"@atlas@"};'+code.replace(/["']@(beach|arena|atlas)@["']/g,(_,k)=>'maImages.'+k)
let html=fs.readFileSync('index.html','utf8').replace('/*MENUS*/',()=>fs.readFileSync('menus.css','utf8'))
for (let type of ['condensed-latin-900-italic','condensed-latin-700-normal','latin-600-normal']){
let dir='node_modules/@fontsource/barlow'+(type.startsWith('condensed')?'-condensed':'')
html=html.replace('@'+type+'@',data(dir+'/files/barlow-'+type+'.woff2','font/woff2'))}
const licenses=['three/LICENSE','@fontsource/barlow/LICENSE','@fontsource/barlow-condensed/LICENSE'].map(f=>fs.readFileSync('node_modules/'+f,'utf8')).join('\n')
fs.mkdirSync('../outputs',{recursive:true})
require('./offline.cjs')
const wsLicense=fs.readFileSync('node_modules/ws/LICENSE','utf8')
esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['server.cjs'],bundle:true,platform:'node',target:'node20',outfile:'../outputs/Servidor.cjs',banner:{js:'/*'+wsLicense+'*/'},external:['bufferutil','utf-8-validate']})
// The downloadable edition remains self-contained. Only the hosted game is split.
html+='\n<!-- '+licenses+' -->'
let standalone=html.replace('/*GAME*/',()=>code)
const files=new Map()
function asset(name,ext,bytes){
 const id=require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0,16)
 const url='/assets/'+name+'-'+id+'.'+ext
 files.set(url,bytes)
 return url
}
for(const name of ['hero','beach','arena','atlas']){
 const marker='@'+name+'@',file=name+'.webp'
 standalone=standalone.replaceAll(marker,data(file,'image/webp'))
 const url=asset(name,'webp',fs.readFileSync(file))
 html=html.replaceAll(marker,url)
 code=code.replaceAll(marker,url)
}
// Media is local to the portable page. The website only requests photos
// when entering the story and videos when the player opens a reel.
const media={},embedded={}
for(const name of ['origem','legado','inicio','treino','curta','arena']){
 const ext=['origem','legado'].includes(name)?'webp':'mp4'
 const bytes=fs.readFileSync('bia-'+name+'.'+ext)
 media[name]=asset('bia-'+name,ext,bytes)
 embedded[name]=bytes.toString('base64')
}
const album=(page,files)=>page.replace('<script>/*GAME*/</script>',()=>'<script id="albumFiles" type="application/json">'+JSON.stringify(files)+'</script><script>/*GAME*/</script>')
html=album(html,media)
standalone=standalone.replace('<script>',()=>'<script id="albumFiles" type="application/json">'+JSON.stringify(embedded)+'</script><script>')
fs.writeFileSync('../outputs/Maré Alta.html',standalone)
const script=asset('game','js',Buffer.from(code))
const page=html.replace('<div id="back">','<div id="back" hidden>')
 .replace('<div id="layer"></div>',()=>'<div id="layer">'+fs.readFileSync('loading.html','utf8')+'</div>')
 .replace('</title>','</title><link rel="preload" href="'+script+'" as="script" fetchpriority="high">')
 .replace('<script>/*GAME*/</script>','<script defer fetchpriority="high" src="'+script+'" onerror="failedStart()"></script>')
require('./app.cjs')(Buffer.from(page),'public6',files)


