// The album is reconstructed from the same ordered, validated decisions
// as the story. Never put media data or a second copy of the save in storage.
import {scene} from './jornada.js'

const photographs=[
 ['A primeira rede','Bola e chinelos na areia ao pôr do sol'],
 ['Pela lente da Bia','Bia filma a quadra através da grade'],
 ['Aniversário do Nico','Amigos reunidos em torno do bolo'],
 ['Treino de dupla','Dois atletas caminham juntos até a rede'],
 ['Em casa','Rosa e o filho conferem as contas da viagem'],
 ['Na estrada','O litoral visto da janela do ônibus'],
 ['Depois do apito','Atleta sentado na areia ao fim de um jogo'],
 ['Noite de decisão','Arquibancadas em volta da arena iluminada'],
 ['Depois da chuva','Voluntários limpam a sede alagada'],
 ['A recuperação','Fisioterapeuta coloca uma bandagem no ombro do atleta'],
 ['Conversa de dupla','Companheiros de equipe conversam na arquibancada vazia'],
 ['Dubai','Arena à beira-mar com a cidade iluminada ao fundo'],
 ['O dia da taça','Atleta comemora com um troféu'],
 ['A nova turma','Professor desenha uma jogada para os alunos na areia'],
 ['A sessão do clube','As famílias assistem à projeção ao ar livre'],
 ['O portão','A última chave do clube ao entardecer']
]
const photos={}
for(const [i,ids] of [
 'rede domingo caixa despedida','video anuncio corte direitos recado','festa',
 'estreia dupla pacto ensaio amador barra seletiva litoral preparo adaptacao origem',
 'ferias passagem carteira diaria contas','repescagem extra agenda previa miami',
 'retorno','noturno estacao duelo brasil arrecadacao rifa tafc mestres classico',
 'chuva','ombro alta','pressao contrato telefonema balanco paz convocacao junto substituto',
 'dubai scout semi vestiario final bronze','',
 'aulas base aluno duplinha bolsa bolsista comunidade caderno virada treinador herdeiro',
 'estreiaFilme projecao sedeNova','chave ultimadupla adeus'
].entries())for(const id of ids.split(' '))photos[id]=i
const reels={
 inicio:['Primeiro treino','Chapa e recepção de peito'],
 treino:['Treino de domingo','Saque e defesa de rasgada'],
 curta:['Bolas curtas','Pingo e diagonal curta'],
 arena:['Sob os refletores','Cabeçada e Shark na arena']
}
const films={}
for(const [key,ids] of Object.entries({
 inicio:'rede video pacto aluno aulas estreiaFilme',
 treino:'domingo treino ensaio folga preparo adaptacao treinador',
 curta:'corte caixa base scout caderno projecao',
 arena:'estacao brasil tafc semi final classico recado'
}))for(const id of ids.split(' '))films[id]=key

let files
function source(name){
 files??=JSON.parse(document.getElementById('albumFiles').textContent)
 const url=files[name]
 return url.startsWith('/')?url:'data:'+(reels[name]?'video/mp4':'image/webp')+';base64,'+url
}
function photoOf(id,s){
 const f=s.flags
 if(id==='volta')return f.final?12:f.final===false||f.bronze===false?6:13
 if(id==='convite')return f.rifa===false?6:4
 if(id==='folga')return f.noturno===false?6:3
 if(id==='fim')return f.final?12:f.fim==='school'||f.despedida===0?13:f.despedida===1?4:3
 if(id==='creditos')return f.chave===2&&f.sedeNova===0||f.herdeiro?13:f.projecao!=null||f.chave===2?14:15
 return photos[id]??3
}
function picture(el,i){
 const row=Math.floor(i%8/2)
 const img=el.querySelector('.memoryPhoto')
 img.setAttribute('aria-label',photographs[i][1])
 img.style.backgroundImage='url("'+source(i<8?'origem':'legado')+'")'
 img.style.backgroundPosition=(i%2?'99.6%':'.4%')+' '+(.2+row*33.2)+'%'
 img.style.aspectRatio=i<8?'16/9':'2/1'
}
export function illustrate(pane,s){
 const cover=document.createElement('div')
 cover.className='memoryCover'
 cover.innerHTML='<div class="memoryPhoto" role="img"></div>'
 pane.prepend(cover)
 const index=photoOf(s.id,s),film=films[s.id]
 picture(cover,index)
 const play=document.createElement('button')
 play.className='memoryPlay'
 play.dataset.do=film?'storyWatch':'storyAlbum'
 play.textContent=film?'▶  Vídeo · '+reels[film][0]:'Ver foto'
 cover.append(play)
}
export function openAlbum(s,watch=false){
 if(document.getElementById('memories'))return
 const entries=[...s.record,{...scene(s),id:s.id}]
 const dialog=document.createElement('dialog')
 dialog.id='memories'
 dialog.setAttribute('aria-label','Álbum da Bia')
 dialog.innerHTML='<header><b>Álbum da Bia</b><span></span><button aria-label="Fechar álbum">×</button></header>'+
 '<div class="albumFrame"><div class="memoryPhoto" role="img"></div><video playsinline muted controls preload="none" hidden></video><button class="memoryPlay"></button></div>'+
 '<section aria-live="polite"><small></small><h3></h3><p></p></section>'+
 '<footer><button aria-label="Anterior">‹</button><button class="autoFilm">Ver retrospectiva</button><button aria-label="Próxima">›</button></footer>'
 const q=selector=>dialog.querySelector(selector)
 const video=q('video'),play=q('.memoryPlay'),prev=q('footer button'),next=q('footer button:last-child'),auto=q('.autoFilm')
 let index=entries.length-1,timer,rolling=false
 function pause(){
  clearTimeout(timer);rolling=false;auto.textContent='Ver retrospectiva'
 }
 function show(i){
  clearTimeout(timer);index=i
  video.pause();video.hidden=true;video.removeAttribute('src');video.load()
  const entry=entries[i],img=photoOf(entry.id,s),film=films[entry.id]
  picture(dialog,img)
  q('header span').textContent=(i+1)+' / '+entries.length
  q('small').textContent=entry.age+' anos · '+photographs[img][0]
  q('h3').textContent=entry.title
  q('p').textContent=entry.label||entry.text
  play.hidden=!film
  if(film)play.textContent='▶  '+reels[film][0]
  prev.disabled=i===0;next.disabled=i===entries.length-1
  auto.hidden=entries.length<2
  if(rolling){
   if(next.disabled)pause()
   else timer=setTimeout(()=>show(index+1),3300)
  }
 }
 function runVideo(){
  pause()
  const film=films[entries[index].id]
  if(!film)return
  play.hidden=true;video.hidden=false;video.muted=true
  video.setAttribute('aria-label',reels[film][1])
  video.src=source(film)
  video.play().catch(()=>{})
 }
 video.onerror=()=>{
  if(!video.hasAttribute('src'))return
  video.hidden=true;play.hidden=false;play.textContent='Tentar vídeo novamente'
 }
 prev.onclick=()=>{pause();show(index-1)}
 next.onclick=()=>{pause();show(index+1)}
 auto.onclick=()=>{
  if(rolling)return pause()
  rolling=true;auto.textContent='Pausar';show(index===entries.length-1?0:index)
 }
 play.onclick=runVideo
 q('header button').onclick=()=>dialog.close()
 dialog.onclose=()=>{pause();video.pause();dialog.remove()}
 dialog.onkeydown=e=>{
  if(e.target===video)return
  if(e.key==='ArrowLeft')prev.click()
  if(e.key==='ArrowRight')next.click()
 }
 document.body.append(dialog)
 show(index);dialog.showModal()
 if(watch)runVideo()
}
