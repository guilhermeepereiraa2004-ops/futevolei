const fs=require('fs'), esbuild=require('esbuild')
process.chdir(__dirname)
const data=(file,mime)=>"data:"+mime+";base64,"+fs.readFileSync(file).toString('base64')
let code=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['game.js'],bundle:true,write:false,minify:true,legalComments:'none'}).outputFiles[0].text
code='const maImages={beach:"@beach@",arena:"@arena@",atlas:"@atlas@"};'+code.replace(/["']@(beach|arena|atlas)@["']/g,(_,k)=>'maImages.'+k)
let html=fs.readFileSync('index.html','utf8').replace('/*MENUS*/',()=>fs.readFileSync('menus.css','utf8')).replace('/*GAME*/',()=>code)
for (let name of ['hero','beach','arena','atlas'])html=html.replaceAll('@'+name+'@',data(name+'.webp','image/webp'))
for (let type of ['condensed-latin-900-italic','condensed-latin-700-normal','latin-600-normal']){
let dir='node_modules/@fontsource/barlow'+(type.startsWith('condensed')?'-condensed':'')
html=html.replace('@'+type+'@',data(dir+'/files/barlow-'+type+'.woff2','font/woff2'))}
const licenses=['three/LICENSE','@fontsource/barlow/LICENSE','@fontsource/barlow-condensed/LICENSE'].map(f=>fs.readFileSync('node_modules/'+f,'utf8')).join('\n')
fs.mkdirSync('../outputs',{recursive:true})
require('./offline.cjs')
const wsLicense=fs.readFileSync('node_modules/ws/LICENSE','utf8')
esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['server.cjs'],bundle:true,platform:'node',target:'node20',outfile:'../outputs/Servidor.cjs',banner:{js:'/*'+wsLicense+'*/'},external:['bufferutil','utf-8-validate']})
const page=Buffer.from(html+'\n<!-- '+licenses+' -->')
fs.writeFileSync('../outputs/Maré Alta.html',page)
require('./app.cjs')(page,'public6')


