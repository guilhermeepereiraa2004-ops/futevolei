import * as T from 'three'
import {roomPoints} from './sala.js'
import {EAGLE,isShark,footAttack,moves,shortcuts,attacks,comboShots,aimKey,tricks,directedShot,directionalKeys,arrowVector,attackBindings} from './attacks.js'
import {timingWindow,markTime,passQuality,passPath,cuePacket,cueAdvance,remoteCue,timingTip} from './timing.js'
import {specialNames,specialMoves,specialOf,defenseReward,canBoost,tipDepth,specialTarget,specialFlight,validCharge} from './specials.js'
let charge=[0,0]
const pointReward=5
function earnCharge(team,amount){
 const before=charge[team]
 charge[team]=Math.min(100,before+amount)
 return charge[team]>before
}
function boostFor(n){
 return phase==='flight'&&hits===2&&flight?.armed?specialOf(n):0
}
function specialSound(id){
 if(id===4){beep(121,.18,.11,40);beep(980,.083,.036,185)}
 else if(id===3)beep(465,.074,.034,260)
 else{beep(id===2?148:182,.15,.10,44);beep(760,.045,.04,120)}
}
import {arc,headerFlight,sharkFlight,serveFlight,Tactics} from './rally.js'
import {serveAdvance,serveDepth,serveLanding,serveLead} from './gestures.js'
import {Director,prepareSfx,sfx} from './director.js'
let rallyLength=0,present=0,tactics,director=new Director()
function audioHit(n){if(sound&&audio)sfx(audio,n)}
import {decorateChoices} from './choices.js'
import {studio,hasMotion} from './motion.js'
import {mobileCamera} from './camera.js'
const phoneCam=mobileCamera()
import {options,pref,presets} from './performance.js'
import {court,prepareMaps} from './court.js'
const $=s=>document.getElementById(s),layer=$('layer'),hud=$('hud'),tools=$('tools'),back=$('back')
import {padControls,padHints} from './gamepad.js'
import {controller,useTouch,keyboardInput} from './touch.js'
const icons={
 online:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18Z',
 team:'M2 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M5 7a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M16 4a3.5 3.5 0 0 1 0 7M17 14q5 1 5 6',
 medal:'M5 3h5l4 7M19 3h-5l-3 5M5 3l4 8M19 3l-4 8M6 16a6 6 0 1 0 12 0 6 6 0 1 0-12 0M12 14v4M10.8 15l1.2-1',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M9 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
 prefs:'M3 6H7M11 6H21M3 12H14M18 12H21M3 18H6M10 18H21M7 4H11V8H7ZM14 10H18V14H14ZM6 16H10V20H6Z',play:'M6 3L21 12 6 21Z',cup:'M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V20M7 21H17',book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',train:'M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12M8 12A4 4 0 1 0 16 12A4 4 0 1 0 8 12M12 12L21 3',sound:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',mute:'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M16 15L22 9',full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',pause:'M8 5V19M16 5V19',exit:'M4 4L20 20M4 20L20 4'}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const names=['Partida rápida','TAFC','Estação Open','Mundial','Brasil Open'],rounds=['Quartas de final','Semifinal','Final'],rivals=['Rui / Léo','Ivo / Raul','Gil / Alan','Ian / Hugo','Teo / Yuri','Tom / Vini'],ath=['Caio','Davi']
const {abs,min,max,random,sin,cos,atan2,hypot,sqrt,PI}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),bound=(v,a,b)=>max(a,min(v,b)),mix=(a,b,t)=>a+(b-a)*t,sign=i=>i<2?1:-1
let state='menu',view,audio,sound=true,conf={site:0,opponent:0,cup:0,night:0,mode:0,level:1,points:7,assist:0,voice:0,replays:0},stage=0,sets,score,serve,servers,flip,phase,active,turn,hits,flight,timer,queued,shot,select,now=0,keys={},players,aimX,aimZ,labMove=5,labTime=0,slow=false,angle=0,pauseState,lastWinner=-1,matchScores,stats,flash='',flashUntil=0
function beep(hz=390,len=.09,vol=.05,to=hz*.68,delay=0){
 if(!sound||!audio)return
 let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+len)
}
function toolbox(){
 tools.innerHTML=[...(!multi?.online?[['prefs','Gráficos e controles']]:[]),[sound?'sound':'mute',sound?'Desligar som':'Ligar som'],...(document.fullscreenEnabled&&document.documentElement.requestFullscreen?[['full','Tela cheia']]:[]),...(state==='play'?[['pause','Pausar']]:state==='lab'?[['exit','Sair do treino']]:[])].map(([k,t])=>'<button class="icon" title="'+t+'" aria-label="'+t+'" data-do="'+k+'">'+icon(k)+'</button>').join('')
}
function panel(title,sub,body,end='',cover=true){
 if(cover)state='menu'
 back.hidden=!cover;hud.hidden=cover;layer.className='dark';layer.innerHTML='<section class="panel"><div class="meta">'+sub+'</div><h2>'+title+'</h2>'+body+(end?'<div class="end">'+end+'</div>':'')+padNav+'</section>';decorateChoices(layer);layer.scrollTop=0;toolbox()
}
const padNav='<div class="padNav" hidden></div>'
const button=(id,t,c='')=>'<button data-do="'+id+'" class="'+c+'">'+t+'</button>'
function home(){
 leaveFixture()
 $('leaveGame')?.close()
 if(careerMode&&careerBefore){Object.assign(conf,careerBefore);careerBefore=null}
 if(socket){socket.close();socket=null}
 hold=false;$('waiting').hidden=$('signal').hidden=true
 if(multi?.before)Object.assign(conf,multi.before)
 multi=null;careerMode=false;statOpen=false;keys={}
 if(view)view.ball.visible=true
 $('live').hidden=true
 window.speechSynthesis?.cancel();window.speechSynthesis?.getVoices();
 state='menu';hud.hidden=true;back.hidden=false;layer.className='lobby'
 const modes=[['quick','Partida rápida','play'],['network','Multijogador','online'],
  ['career','Carreira','medal'],['cups','Campeonatos','cup'],['edit0','Minha dupla','team'],
  ['train','Treino de gestos','train'],['help','Como jogar','book']]
 layer.innerHTML='<main class="home"><div class="brand"><svg aria-hidden="true" viewBox="0 0 76 36"><path d="M0 31Q24 -10 58 6Q32 5 25 23Q39 9 61 14L75 18Q47 15 31 32H18L23 23L13 31Z"/></svg>Futevôlei<span id="padStatus" role="status" hidden></span></div>'+
 '<h1>MARÉ <em>ALTA</em></h1><nav aria-label="Menu principal" class="btns">'+modes.map(([k,t,i],j)=>button(k,icon(i)+'<span>'+t+'</span>',j?'':'primary')).join('')+'</nav>'+padNav+'</main>'+
 '<div class="location">'+icon('pin')+'Ipanema <span>Rio de Janeiro</span></div>'
 layer.scrollTop=0
 toolbox()
}
function cups(){
 panel('Campeonatos','Temporada 2026', '<div class="cards">'+names.slice(1).map((n,i)=>'<button data-do="cup'+(i+1)+'" style="--bg:url('+pictures[+(i===2)]+')"><b>'+n+'</b><small>'+['Praia • Rio de Janeiro','Clube • Fim de tarde','Arena • Dubai','Praia • Salvador'][i]+'</small></button>').join('')+'</div><p class="sm">Chaves simuladas com parcerias do ranking masculino LBF 2026. Atletas 3D genéricos. Das quartas de final ao título, vença três confrontos seguidos.</p>',button('home','Voltar'))
}
const pictures=['@beach@','@arena@']
function option(k,label,opts){
 return selectList(k,label,opts,conf[k])
}
function setup(){
 let cup=conf.cup
 panel(names[cup],cup?'Campeonato • Quartas de final':'Amistoso • 2 × 2','<div class="opts matchOptions">'+option('mode','Quem você controla',['Dupla • troca automática','Só '+labels()[0]+' • nº 1','Só '+labels()[1]+' • nº 2'])+(cup?'':option('opponent','Dupla adversária • 2026',pairs))+option('site','Cenário',places)+option('assist','Deslocamento',['Corrida assistida','Manual • setas ou WASD'])+option('level','Dificuldade',['Iniciante','Intermediário','Profissional'])+(!cup?option('pointsIdx','Set único',['7 pontos','18 pontos']):'')+option('replays','Replay dos ataques',['Câmera lenta','Desligado'])+option('voice','Narração de pontos',['Desligada',window.speechSynthesis?.getVoices().some(v=>v.localService&&/^pt[-_]BR/i.test(v.lang))?'Voz local • PT-BR':'PT-BR se disponível'])+'</div>'+(cup?'<p>Quartas e semifinal em set único de 18. '+(cup===2?'Final em set único de 21.':'Final em melhor de três, com decisão em 15.')+' Vantagem de dois.</p>':'')+'<details class="lan tips"><summary>Regras e controles</summary><p class="sm">Ganhe o set com dois pontos de vantagem. Use <strong>setas ou WASD</strong> para correr. Na primeira bola, use <strong>Z</strong> ou <strong>Defesa</strong>. Para receber o saque, aperte no verde. O atleta usa chapa, peito ou cabeça conforme a bola. Na defesa de ataques, aperte no verde quando a barra aparecer, inclusive na rasgada. Para levantar, escolha <strong>Z</strong> peito, <strong>X</strong> coxa ou <strong>C</strong> chapa. Para atacar de segunda, use <strong>V</strong>. <strong>Espaço</strong> saca ou ataca.</p><p class="sm">No controle, segure <strong>A / ✕</strong> para mirar o saque e solte. Aperte o mesmo botão para defender. A barra inferior mostra as opções de cada toque.</p></details>',button(cup?'cups':'home','Voltar')+button('start','Entrar em quadra','play'))
}
function help(paused=false){
 const section=(name,text,open=false)=>'<details class="lan chapter"'+(open?' open':'')+'><summary>'+name+'</summary><p>'+text+'</p></details>'
 panel('Como jogar','Maré Alta • Guia de quadra',
 section('Defesa e levantamento','<strong>Setas ou WASD</strong> movem o atleta. Na primeira bola use <strong>Z</strong> ou toque em <strong>Defesa</strong>. Na recepção de saque, aperte uma vez no verde. O jogo escolhe chapa, peito ou cabeça pela altura e pelo alcance. Se errar o tempo ou não apertar, o passe sai pior e dificulta o levantamento. Na defesa de ataques, a cabeça é o último recurso quando peito, coxa e chapa ficam fora de alcance. Para bolas curtas, o jogo também pode escolher a rasgada. Quando aparecer a barra, aperte no verde, inclusive nos pingos. As defesas de ataques fáceis continuam assistidas.</p><p><strong>Levantamento manual</strong> · Escolha no verde. Vale o primeiro toque. <strong>Z</strong> peito, <strong>X</strong> coxa ou <strong>C</strong> chapa. Para atacar de segunda, use <strong>V</strong> antes de a bola chegar. Sem escolha, a bola cai. Toques adiantados ou atrasados afastam a bola da rede. Se ela vier muito ruim, ataque para devolver uma bola alta. <strong>Espaço</strong> saca ou ataca.',true)+
 section('Bloqueio de Shark','A dupla mantém a cobertura até você escolher <strong>Preparar bloqueio</strong>. Com a bola do adversário, aperte <strong>E</strong> uma vez para avançar. Quando a barra aparecer, aperte <strong>E de novo no verde</strong> para saltar. Antes do salto, <strong>Z</strong> cancela e o jogador volta à defesa. Para o J2 no mesmo teclado, use <strong>N</strong> e <strong>U</strong>. No controle, use <strong>B / ○</strong> para preparar e saltar e <strong>A / ✕</strong> para cancelar. No celular toque em <strong>Preparar bloqueio</strong> e depois em <strong>Bloqueio Shark</strong>, ou em <strong>Defesa</strong> para cancelar. A escolha vale só para o ataque atual.')+
 section('Ataques e especiais','<strong>Ataque direto</strong> · Um toque já usa a força máxima disponível para o golpe. Segure apenas para ajustar a mira. Mire no meio, na paralela ou na diagonal para o fundo oposto para fazer um lob. A força depende da qualidade do levantamento.</p><p><strong>Especial da dupla</strong> · Uma boa defesa vale 10%, uma perfeita vale 35% e uma perfeita em bola muito difícil ou rasgada vale 60%. Cada ponto soma mais 5%. Aos 100%, os golpes especiais aparecem automaticamente no próximo bom levantamento perto da rede. A carga só é gasta no contato. <strong>Z</strong> Cravada, <strong>X</strong> Shark Martelo, <strong>Z + ↓</strong> Pingo Curto e <strong>V</strong> Voo da Águia Especial. No controle, use <strong>X / □</strong> para o Voo da Águia normal ou especial.')+
 section('Controle USB ou Bluetooth','Conecte o controle ao aparelho e pressione um botão. Use o analógico esquerdo ou o direcional nos menus e na quadra. <strong>A / ✕</strong> confirma e <strong>B / ○</strong> volta. Segure <strong>A / ✕</strong> para mirar o saque e solte para sacar. Na recepção, aperte <strong>A / ✕</strong> no verde para defender, inclusive de rasgada.</p><p>No segundo toque, use <strong>A / ✕</strong> para peito, <strong>X / □</strong> para coxa, <strong>B / ○</strong> para chapa e <strong>Y / △</strong> para atacar de segunda.</p><p>No ataque, aperte <strong>A / ✕</strong> para cabeçada, <strong>B / ○</strong> para Shark, <strong>Y / △</strong> para ombro ou <strong>X / □</strong> para Voo da Águia. Para mirar, segure o botão e mova o analógico. Puxe para baixo na cabeçada para o pingo. Puxe duas vezes para baixo segurando <strong>A / ✕</strong> para o pingo para trás. <strong>Start / Options</strong> pausa a partida local.')+
 section('Controles do celular','Segure Sacar, mire com o direcional e solte o botão para sacar. Um toque rápido mantém o saque padrão. No terceiro toque, toque em <strong>Cabeça, Shark, Ombro ou Voo da Águia</strong>. Para ajustar a direção, segure o botão, mire com o analógico e solte. Com Cabeça, mire no centro para a porrada de meio, puxe para baixo para o pingo ou cruze curto para a diagonal curta. Para o <strong>Pingo paraguaio</strong>, deslize rápido para baixo no botão Voo da Águia. Em Gráficos e controles, você também pode ativar o seletor com os '+attacks.length+' ataques.')+
 section('Ataques no teclado','No terceiro toque aperte <strong>Z</strong> (cabeçada), <strong>X</strong> (shark), <strong>C</strong> (ombro) ou <strong>V</strong> (Voo da Águia). Para mirar, segure a tecla do golpe e use as setas. Combine duas setas para alcançar os cantos. Segure a direção para ir mais longe. Solte a letra para fixar o alvo.</p><p>Com <strong>Z</strong>, use ↑ para a porrada de meio e ↓ para o pingo. Cruze ↓ e uma seta lateral para a diagonal curta no lado oposto. Mire no mesmo lado para a paralela. Toque ↓ duas vezes com Z pressionado para o pingo paraguaio.</p><p><strong>X + ← / →</strong> direciona o shark. <strong>X + ↓</strong> encurta. <strong>C</strong> larga de ombro.</p><p>No segundo toque, <strong>Y</strong> simula o levantamento e ataca. No terceiro, <strong>V</strong> executa o Voo da Águia. O atleta gira de costas para a rede e bate com a parte externa do pé. <strong>Tab</strong> estatísticas · <strong>M</strong> câmera do replay.')+
 section('Movimentação e saque','Solte as direções para retomar a corrida assistida. O círculo branco mostra a posição para o toque. <strong>Q</strong> troca o recebedor na defesa da dupla. No modo individual, o parceiro joga sozinho.</p><p>No saque ou depois de preparar o ataque com Espaço, as <strong>setas</strong> ajustam a mira. ↑ fundo, ↓ curta. WASD continua movendo o atleta durante o ataque.')+
 section('Regras da partida','Até três toques alternados, sem mãos ou braços. A linha vale. A dupla que ganha o ponto saca. Os atletas alternam ao recuperar o saque. Troca de lado a cada seis pontos, com a câmera acompanhando sua dupla.'),button(paused?'pause':'home','Voltar')+button(paused?'resume':'quick',paused?'Continuar':'Partida rápida','play'),!paused)
}
function clearUI(kind){
 $('cinema').hidden=true;
 layer.innerHTML='';layer.className='';hud.hidden=false;back.hidden=true;state=kind;toolbox()
 for(let id of ['bar','board','tip'])$(id).hidden=kind==='lab'
 $('point').hidden=true;$('lab').hidden=kind!=='lab'
}
let impact=[],boostImpact=[]
let builder
function prepareStep(idle=false){
 builder??=court($('game'))
 const next=builder.next(idle)
 if(next.done){
 view=next.value
 builder=null
 let p=view.people[0]
 impact=moves.map((name,n)=>{p.pose(0,0,0,n,0,.5);return p.contact(n)})
 boostImpact=moves.map((_,n)=>{
 const sp=specialOf(n)
 if(!sp)return impact[n]
 p.pose(0,0,0,n,0,.5,0,0,false,1,0,0,0,0,0,0,0,sp)
 return p.contact(n)
 })
}
 return next.value
}
function init(){while(!view)prepareStep()}
let preparation
function prepareMenu(){
 if(view||builder||preparation)return
 let done
 preparation=new Promise(resolve=>{done=resolve})
 prepareMaps()
 const schedule=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:320}):setTimeout(fn,24)
 function step(){
  if(view){preparation=null;done();return}
  if(document.hidden){document.addEventListener('visibilitychange',step,{once:true});return}
  try{
   const waiting=prepareStep(true)
   if(view){
    // Release the UI even on a driver that never reports shader completion.
    const finish=()=>{clearTimeout(limit);preparation=null;done()}
    const limit=setTimeout(finish,8000)
    Promise.resolve(view.warm()).then(finish,finish)
    return
   }
   if(waiting)setTimeout(()=>schedule(step),35)
   else schedule(step)
  }catch(err){
   console.warn('Preparação 3D',err)
   builder=null;preparation=null;done()
  }
 }
 schedule(step)
}
let labSpecial=0
function lab(){
 labSpecial=0
 init();identity();view.ball.visible=true;clearUI('lab');view.venue(false,'Maré Alta',false);view.people.forEach((p,i)=>{p.root.visible=!i;p.root.position.set(0,0,4);p.root.rotation.set(0,0,0)})
 view.marker.visible=view.aim.visible=view.target.visible=false;labTime=0;labUI()
}
function labUI(){
 $('lab').innerHTML='<div class="meta">Treino de gestos &nbsp; / &nbsp; '+(labSpecial?['','Z','X','Z + ↓','V'][labSpecial]:shortcuts[labMove])+'</div><h2>'+moves[labMove]+'</h2><p>'+(['Dê um passo, firme o pé de apoio e gire o quadril. Bata de chapa e deixe o joelho subir.','Abra os braços, dobre os cotovelos e projete o peito para amortecer a bola.','Ajuste a base e conduza a bola com a testa.','Eleve o joelho e amorteça com a parte da frente da coxa.','Abra os braços, levante o joelho e vire o pé para fora para usar a parte interna.','Suba o joelho, troque as pernas e bata com a sola para a frente e para baixo.','Ganhe altura e projete a testa para direcionar o ataque.','Para salvar o pingo, deslize sobre um joelho, estenda a outra perna e levante a bola com o peito do pé.','Suba como na cabeçada e abaixe o tronco no toque para a bola cair atrás da rede.','Salte e projete o tronco para cabecear com força entre os defensores.','Balance os ombros para um lado e cruze a cabeçada curta para o outro.','Ataque junto à linha do seu lado da quadra.','Pingo para trás. Passe por baixo da bola e toque de volta por cima do ombro.','Gire o quadril para finalizar à esquerda com o pé.','Gire o quadril para finalizar à direita com o pé.','Reduza a força do shark e busque a frente da quadra.','Gire o tronco e use a parte de cima do ombro para largar a bola.','Vire de costas para a rede, troque as pernas no ar e bata com a parte de fora do pé.'][labMove])+'</p>'+specialNames.slice(1).map((name,i)=>button('special'+(i+1),name,'gold'+(labSpecial===i+1?' primary':''))).join('')+'<br>'+moves.map((n,i)=>button('move'+i,n,!labSpecial&&i===labMove?'primary':'')).join('')+'<br>'+button('slow',slow?'Velocidade normal':'Câmera lenta')+button('angle','Girar câmera')+(labMove===EAGLE||labSpecial?'':button('capture',hasMotion(labMove)?'Vídeo aplicado ✓':'Usar meu vídeo'))
 if(labSpecial){
 $('lab').querySelector('h2').textContent=specialNames[labSpecial]
 $('lab').querySelector('p').textContent=['','Suba alto e projete o tronco para cabecear com força para baixo.','Eleve o quadril e estenda a perna para bater com a sola no ponto mais alto.','Mostre a cravada e tire a força no último instante para encurtar a bola.','Suba mais alto, gire de costas e bata com a parte externa do pé para acelerar a bola para o fundo da quadra.'][labSpecial]
 }
}
function showMove(dt,center=4,camera=null){
 labTime=(labTime+dt*(slow?.33:1))%2.7
 let t=labTime-1.35,p=view.people[0],diving=labMove===7
 view.mound.visible=false
 let pt=(labSpecial?boostImpact:impact)[labMove].clone().multiply(p.root.scale);pt.z+=center
 let slide=diving?2.35*bound(t,-.44,0)+.314*(1-Math.exp(-max(0,t)*7.5)):0
 const aerial=jump(labMove),kick=footAttack(labMove)
 const step=bound((t+1.23)/.79,0,1),exit=bound((t-(kick?.84:.5))/.48,0,1)
 const approach=step*step*(3-2*step),follow=exit*exit*(3-2*exit)
 const speed=aerial?6*(1.12*step*(1-step)/.79+.34*exit*(1-exit)/.48):0
 p.root.position.z=center+slide+(aerial?1.12*(approach-1)+.34*follow:labMove===0?serveAdvance(t):0)
 p.pose(labTime,speed,aerial?approach*6.9+follow*3:0,labMove,t,.5,0,0,false,1,0,0,0,0,0,0,0,labSpecial,0,1)
 let landing=diving?-.028:p.legsDown(labMove)
 if(aerial&&t>=-landing&&t-dt*(slow?.33:1)<-landing)takeOff(p,0)
 if((diving||jump(labMove))&&t>=landing&&t-dt*(slow?.33:1)<landing)footfall({...p,pos:p.root.position,dir:0},labMove,t)
 let y=pt.y+(t<0?(labMove===0?0:-4*t):(drop(labMove)?1.85:jump(labMove)?-1.4:5)*t)-4.9*t*t
 let lateral=labMove===10?5.4:labMove===13?-4:[11,14].includes(labMove)?4:0
 if(labMove!==0)view.ball.rotation.x+=dt*(slow?2:8)
 view.ball.position.set(pt.x+max(0,t)*lateral,max(.112,y),pt.z+(t<0?(labMove===0?0:-1.2*t):t*(drop(labMove)?2.5:labMove===9?10:jump(labMove)||labMove===0?7:2.1)))
 let effect=0
 if(t>=0&&(labSpecial||drop(labMove)||labMove===10||kick)){
 // Training uses the same path as a shot from 1.3 m behind the net.
 const tip=drop(labMove),back=labMove===12&&!labSpecial
 const depth=labSpecial===3?specialTarget(3,0,1.06,1.3).z:labSpecial?5.1:tip?tipDepth(labMove,back?1.42:1.69,1.3):labMove===15?2.21:labMove===10?2.57:5.1
 const cross=labSpecial?0:back?2.5:labMove===10?3.55:labMove===13?-3:labMove===14?3:0
 const from=V(pt.x,pt.y,1.3),to=V(pt.x+cross,.112,-depth)
 const path=labSpecial||tip?specialFlight(labSpecial,from,to,back)
 :kick?sharkFlight(labMove,1,from,to,.73,11):headerFlight(10,1,false,from,to,.85,11)
 if(t<path.duration)effect=labSpecial
 const sample=arc(from,to,path.duration,0,labMove,0,1,1,path.g,path.brake).loc(min(t,path.duration))
 view.ball.position.set(sample.x,sample.y,pt.z+1.3-sample.z)
 }
 if(labMove===0){
  const from=V(pt.x,pt.y,8.45),to=V(pt.x,.112,-5.9)
  const path=serveFlight(from,to),serveArc=arc(from,to,path.duration,0,0,0,1,.4,path.g)
  const sample=serveArc.loc(max(0,t))
  if(t>0)view.ball.rotation.x-=serveArc.spin.x*min(t,dt*(slow?.33:1))
  view.ball.position.set(pt.x,sample.y,pt.z+from.z-sample.z)
  view.mound.visible=t<0
  view.mound.position.set(pt.x,-.01,pt.z)
 }else view.mound.visible=false
 if(camera){camera(view.cam);view.draw(dt,effect);return}
 view.cam.fov=view.cam.aspect<.85?52:46;view.cam.updateProjectionMatrix()
 let a=[diving?-1.917:.84,.22,-1.29,2.51][angle],d=max(diving?2.98:labSpecial?4.94:4.42,(view.cam.aspect<.85?2.86:4.1)/view.cam.aspect)
 view.cam.position.set(d*sin(a),diving?1.09:1.55,4+d*cos(a));view.cam.lookAt(0,diving?.78:labSpecial?1.55:1.25,diving?4.29:4);if(view.cam.aspect<.85)view.cam.translateY(-d*.185);else view.cam.translateX(diving?-.84:-.96);view.draw(dt,effect)
}
function start(){
 storyReel=null
 charge=[0,0]
 keys={...keys};entrance=[]
 tactics=new Tactics();init();identity();view.ball.visible=true;clearUI('play')
 teamStats=Array.from({length:2},()=>[0,0,0,0,0]);highlights=[];report=null;statOpen=false;$('live').hidden=true;sets=[0,0];score=[0,0];servers=[0,2];serve=0;flip=false;matchScores=[];lastWinner=-1;stats=[0,0,0];players=view.people.map((p,i)=>{p.root.visible=true;p.reset();p.served=false;if(i>1)p.rename(rival().split(' / ')[i-2]);return {...p,i,pos:p.root.position,vel:V(),phase:i,act:-1,at:-10,dir:sign(i)>0?PI:0}})
 if(fixture?.node.startScore){
 score=[...fixture.node.startScore]
 serve=fixture.node.server
 flip=!!(Math.floor((score[0]+score[1])/6)%2)
 }
 view.cam.position.set(0,4.05,17.82*viewerSide());matchVenue();ready();if(conf.cup||careerMode||fixture){present=2.52;entrance=players.map(p=>p.pos.clone())}
}
function best(){return conf.cup&&stage===2&&conf.cup!==2?2:1}
function limit(){return !conf.cup?conf.points:best()===2&&sets[0]+sets[1]===2?15:conf.cup===2&&stage===2?21:18}
function rival(){return fixture?fixture.node.foe:multi?multi.names.slice(2).join(' / '):careerMode?careerRival():conf.cup?pairs[conf.cup*2-stage]:pairs[conf.opponent]}
function announce(winner){
 if(!conf.voice||!sound||!window.speechSynthesis)return
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^pt[-_]BR/i.test(v.lang))
 if(!voice)return
 let n=director.last?.n,title=setOver()?'Acabou! ':rallyLength>=5?'Que troca de bola! ':director.last?.block?'Bloqueio! ':n===7?'Que defesa! ':footAttack(n)?'Que ataque! ':drop(n)?'Pingo! ':''
 let say=new SpeechSynthesisUtterance(title+'Ponto de '+(winner?rival().replace(' / ',' e '):ath.slice(0,2).join(' e '))+'. '+score.join(' a '))
 say.voice=voice;say.lang='pt-BR';say.rate=1.13;say.volume=.78;speechSynthesis.cancel();speechSynthesis.speak(say)
}
function titleOfMatch(){return fixture?fixture.node.title:multi?multi.coop?'Cooperativo':multi.online?'Sala privada':'Duelo local':careerMode?event()[0]:names[conf.cup]}
function updateMeters(){
 charge.forEach((value,i)=>{
 const bar=$('power'+i)
 if(!bar)return
 bar.style.setProperty('--pct',value+'%')
 bar.classList.toggle('full',value===100)
 bar.setAttribute('aria-valuenow',value)
 bar.lastElementChild.textContent=value===100?'Especial':value+'%'
 })
}
function board(){
 view.score(score,titleOfMatch(),rival(),homeNames())
 $('board').innerHTML='<header>'+titleOfMatch()+' &nbsp; / &nbsp; '+(conf.cup?rounds[stage]:'Até '+limit())+'</header>'+[homeNames(),rival()].map((n,i)=>'<div><label>'+n+'</label> <em>'+(serve===i?'●':'')+'</em><span>'+(best()>1?sets[i]:'')+'</span><b>'+score[i]+'</b><small class="charge" role="meter" aria-label="Desempenho da dupla '+(i+1)+'" id="power'+i+'"><i></i><strong></strong></small></div>').join('')
 updateMeters()
}
function controlled(i){if(multi)return multi.order[i]>=0;return i<2&&(!conf.mode||conf.mode-1===i)}
function user(){
 if(phase==='flight'&&flight?.preparing&&!multi)return flight.front
 if(multi)return multi.coop&&turn?select:active
 return conf.mode?conf.mode-1:turn===0?active:select
}
// World positions are shared. Only the camera and player inputs are local.
function viewerSide(){return multi?.online?sign(multi.seat):1}
function inputSide(){return multi?.online?sign(active):1}
function matchVenue(){view.venue(conf.night,titleOfMatch(),flip,conf.site,viewerSide())}
function focusPlayer(){
 const b=localBlock()
 if(b&&b[4]!=='prepare'&&(!multi||multi.online))return b[0]
 if(!multi?.online)return user()
 return multi.order[active]===multi.id?active:multi.seat
}
function ready(){
 phoneCam.reset()
 rallyLength=0;present=0;director.reset(view);
 phase='ready';timer=0;turn=serve;active=servers[serve];select=serve?0:active;hits=0;queued=false;shot=0;flight=null;aimX=0;aimZ=-5.9;flash='';$('point').hidden=true
 for(let p of players){
 let s=sign(p.i);p.pos.set((p.i%2?1:-1)*1.93,0,s*(p.i===active?serveDepth(-serveLead):5.48));p.reset();p.vel.setScalar(0);p.dir=s===1?PI:0;p.act=-1;p.at=-10;p.gaze=p.guard=p.brake=p.cut=0;p.landAt=0;p.airMove=null;p.blockLean=p.blockDrop=p.special=p.strikePower=0;p.root.rotation.set(0,p.dir,0)
 }
 view.ball.position.set(players[active].pos.x-offsetFor(0).x*sign(active),max(.125,height(0)),(serveDepth(0)-impact[0].z)*sign(active));board();beep(1420,.14,.035,1660)
}
function kick(){
 if(phase!=='ready')return
 if(present>0)players.forEach((p,i)=>{p.pos.copy(entrance[i]);p.vel.setScalar(0);p.dir=sign(i)>0?PI:0})
 phase='kick';present=0;timer=0;players[active].act=0;players[active].at=now+serveLead;queued=true
}
const gestureKeys={KeyZ:1,KeyX:2,KeyC:3,KeyV:4,KeyB:5,KeyF:7,KeyT:16}
const hint=a=>[a.shortcut,a.label,a.id]
const attackHints=attacks.filter(a=>directionalKeys.includes(a.key)).map(hint)
const comboHints=attacks.filter(a=>comboShots.has(a.key)).map(hint)
comboHints.push(['Z + ↑ + ←/→','Lob cruzado'])
const combos={ArrowDown:8,ArrowUp:9,ArrowLeft:10,ArrowRight:11}
const drop=n=>n===8||n===12
const jump=n=>n===5||n===6||n>=8
function strike(n){return n>=8||n===6}
function arrowAttack(){
 let c=Object.keys(combos).map(key=>keys[key]&&combos[key]).find(Boolean)
 return c||6
}
function aimCombo(n){
 if(drop(n)||n===15||n===16){aimZ=n===15?-2.21:n===16?-1.86:-1.53;aimX=bound(aimX,-2.9,2.9)}
 if(n===9){aimZ=-6.35;aimX=0}
 if(n===10||n===11){aimX=(players[active].pos.x<0?-1:1)*(n===10?-3.21:3.31);aimZ=n===10?-2.57:-6.55}
 if(n===13||n===14){aimX=inputSide()*(n===13?-3.21:3.21);aimZ=-5.35}
}
function hitKey(n){
 if(!Number.isInteger(n)||n< -1||n>=moves.length)return
 if(phase==='ready'&&controlled(active)){if(n!==7)kick();return}
 if(phase!=='flight'||!controlled(active)||flight.miss)return
 if(flight.beat?.delta!=null)return
 if(hits===0){
 // Confirm a foot slide on a tip even if a previous standing plan was selected.
 // Z confirms the receiver's plan. Only the second touch treats Z as chest.
 if(n!==1||flight.defended||flight.override)return
 if(flight.pingo&&shot!==7){shot=7;queued=false;orientDive();setupBeat()}
 if(shot!==7){
 markTime(flight.beat,flight.age,flight.remoteTime)
 flight.defended=true
 return
 }
 n=7
 }else if(hits===1){
 if(![1,3,4,-1].includes(n))return
 }else if(n===7||n<0)return
 const beat=flight.beat
 let next=n<0?arrowAttack():n===2&&hits===2?6:n
 if(!n)next=shot
 let remaining=flight.timeTo(height(next))-flight.age
 // Credit delivery time only for the current ball. A swing still needs
 // preparation and the actual contact/reach checks below are unchanged.
 const lag=flight.inputLag||0,air=jump(next)
 const lead=air?max(.09,.20-lag):max(.022,.085-lag)
 if((next!==shot||!queued)&&remaining<lead){flash='Comando atrasado';flashUntil=now+.53;return}
 if(beat){
 if((hits===1&&!strike(next))||next===7)markTime(beat,flight.age,flight.remoteTime)
 else flight.beat=null
 }
 if(next===7){
 if(flight.pingo&&beat){
 // Match the displayed millisecond cue. Once the foot is committed,
 // a held stick must not keep driving the runner past the ball.
 flight.timedSlide=Math.abs(Math.round(beat.delta*1000))<=Math.round(beat.width*1000)
 flight.shortDive=abs(beat.delta)>beat.width+(flight.special?.096:.134)
 }
 flight.defended=true;if(flight.diveDir==null)orientDive()}
 if(next>=8)aimCombo(next)
 if(!queued||next!==shot)flight.timing=remaining+lag
 shot=next;queued=true
 flight.manualAim=false
 if(n){flight.override=true;flight.trick=null;flight.decoy=0}
}
function orientDive(){
 let p=players[active],where=flight.loc(flight.timeTo(height(7)))
 let dx=where.x-p.pos.x,dz=where.z-p.pos.z
 // Keep the supporting knee on the player's side even for a very tight drop.
 if(where.z*sign(active)<1.69)dz=-sign(active)*max(.39,abs(dz))
 flight.diveDir=hypot(dx,dz)<.65?(turn?0:PI):atan2(dx,dz)
}
function takeOff(p,dir){
 const l=p.footAt(0),r=p.footAt(1),pt=l.y<r.y?l:r
 if(pt.y>.18)return
 view.puff(pt.x,pt.z,11,-.49*sin(dir),-.49*cos(dir))
 view.mark(pt.x,pt.z,dir,.32,pt===l?-1:1)
}
function footfall(p,number,t){
 if(footAttack(number)){
 const support=p.armPoints()[1][2],hip=p.hipAt()
 view.puff(support.x,support.z,12)
 view.puff(hip.x,hip.z,31,-.29*sin(p.dir),-.29*cos(p.dir))
 view.mark(hip.x,hip.z,p.dir,.78)
 }else if(number===7){
 let a=p.dir,knee=p.kneeAt(),toe=p.footAt(0)
 view.puff(knee.x,knee.z,32,.35*sin(a),.35*cos(a))
 view.puff(toe.x,toe.z,32,-.6*sin(a),-.6*cos(a))
 view.mark(knee.x,knee.z,a,.73)
 }else{
 for(let i=0;i<2;i++){let pt=p.footAt(i);view.puff(pt.x,pt.z,29);view.mark(pt.x,pt.z,p.dir,.38,i?1:-1)}
 }
 beep(85,.16,.052,30)
}

const header=n=>n===6||n===9||n===10||n===11
const canDrive=n=>header(n)||footAttack(n)
function strikePower(n){
 if(!canDrive(n)||phase!=='flight'||hits!==2||flight.armed||flight.quality<.59||!controlled(active))return 0
 // Tapping and holding use the same strike. A poor set still limits the finish.
 return bound((flight.quality-.59)/.25,0,1)
}
function isLob(n){
 return n===6&&hits===2&&!flight.armed&&abs(aimX)>=1.2&&aimZ<=-6.55
}
function shotLabel(){
 return specialNames[boostFor(shot)]||flight.trick||(isLob(shot)?'Lob':moves[shot])
}
const touchPoint=n=>boostFor(n)?boostImpact[n]:impact[n]
function finishWing(n){
 if((n!==10&&n!==12)||boostFor(n)||phase!=='flight')return 1
 const p=players[active],x=controlled(active)?aimX:(flight.attack?.x??0)
 const to=Math.sign(x-contactSide())||-Math.sign(p.pos.x)||1
 return -sign(active)*to*Math.sign(p.root.scale.x)
}
function offsetFor(n,wing=finishWing(n)){
 const offset=touchPoint(n).clone().multiply(players[active].root.scale)
 offset.x*=wing
 return offset
}
const height=n=>(touchPoint(n).y+.118*strikePower(n))*players[active].root.scale.y
function plan(n){
 // The predicted contact stays fixed along one arc until the receiver,
 // technique, direction or power changes. Consumers treat it as read-only.
 const f=flight,y=height(n),wing=finishWing(n),anchor=touchPoint(n),last=f.plan
 if(last&&last.n===n&&last.player===active&&last.hits===hits&&last.y===y&&
    last.wing===wing&&last.anchor===anchor&&(n!==7||last.dir===f.diveDir))return last
 const t=f.timeTo(y),pos=f.loc(t),s=sign(active)
 let forward=hits===2||n===6||n===5?0:hits===1?(active%2?-.64:.64):.1
 let dir=(s>0?PI:0)-s*forward
 if(n===7){if(f.diveDir==null)orientDive();dir=f.diveDir}
 let offset=offsetFor(n,wing)
 pos.y=0;pos.x-=sin(dir)*offset.z+cos(dir)*offset.x;pos.z-=cos(dir)*offset.z-sin(dir)*offset.x
 pos.x=bound(pos.x,-5.9,5.9);pos.z=s*bound(s*pos.z,.62,10.4)
 return f.plan={pos,dir,t,n,player:active,hits,y,wing,anchor}
}
function autoTouch(){
 return hits===0&&shot!==7
}
function aiming(){
 return (!turn||!!multi)&&controlled(active)&&(phase==='ready'||phase==='kick'||phase==='flight'&&queued&&(hits===2||nAttack()))
}
// Estimate where the descending ball will meet this receiver after one
// step forward. Reject poses that are too high, too late or out of reach.
function reception(p){
 const f=flight,land=f.timeTo(.112),net=Number.isFinite(f.netTime)?f.netTime:0
 const dx=p.pos.x-f.start.x,dz=p.pos.z-f.start.z
 const speed=hypot(f.v.x,f.v.z),along=(dx*f.v.x+dz*f.v.z)/max(speed,.01)
 const ahead=bound(.52+.085*speed,.6,1.42)
 const meet=bound((along-ahead)/max(speed,.01),max(f.age,f.v.y/f.g,net),land)
 const y=f.loc(meet).y
 // For serves compare all three contact heights. Against attacks keep
 // the forehead as a last resort if the lower touches would be too late.
 const serve=f.kind===0
 let best=4,cost=Infinity,reachable=false
 for(let n of serve?[1,2,4]:[1,3,4,2]){
 if(!serve&&n===2&&reachable)break
 let pose=plan(n),dt=pose.t-f.age
 if(dt<.055||pose.t<net||abs(f.loc(pose.t).y-height(n))>.02)continue
 const distance=p.pos.distanceTo(pose.pos)
 const retreat=bound(sign(p.i)*(pose.pos.z-p.pos.z)/max(.01,distance),0,1)
 const reach=max(0,dt-max(0,f.delay-f.age)-.06)*(6.35-2.45*retreat)+.34
 if(!serve&&n===2)return distance<=reach?2:best
 if(distance<=reach&&!reachable){reachable=true;cost=Infinity}
 if(reachable&&distance>reach)continue
 const penalty=abs(height(n)-y)+max(0,distance-reach)*5+.075*distance
 if(penalty<cost){cost=penalty;best=n}
 }
 return best
}
function defensePlan(p){
 const f=flight
 if(f.pingo)return 7
 const normal=reception(p)
 // On short shots, slide only when the foot's extra reach can save a late run.
 if(![10,15,16].includes(f.kind))return normal
 const standing=plan(normal)
 const spare=target=>max(0,target.t-f.age-max(0,f.delay-f.age)-.06)*6.35-p.pos.distanceTo(target.pos)
 if(spare(standing)>-.4||abs(standing.pos.z)>3.5)return normal
 const slide=plan(7)
 if(slide.t-f.age>.29&&spare(slide)>spare(standing)+.35)return 7
 f.diveDir=null
 return normal
}
function prepareTouch(){
 const pad=multi?multi.sets[multi.order[active]]:keys
 if(!hits&&(!turn||multi&&!multi.coop)){
 if(controlled(active)){flight.miss=false;flight.shortDive=false}
 flight.diveDir=null;flight.override=false;flight.defended=false
 shot=defensePlan(players[active])
 if(shot===7)orientDive()
 }
 queued=!controlled(active)||autoTouch()||(hits===2&&!!pad?.Space)
}

function setupBeat(){
 const f=flight
 if(hits>1||f.miss){f.beat=null;return}
 const target=plan(hits?1:shot)
 f.beat=timingWindow(f,hits,target.t,players[active].pos.distanceTo(target.pos),shot===7)
 // Freeze the lead for this touch so a ping update cannot move the marker.
 const owner=multi?.online?multi.order[active]:0
 if(f.beat&&owner>0)f.beat.advance=cueAdvance(f.beat,ping,multi.latencies?.[owner]??0)
}
// The defender can enter or leave the blocking zone while the ball is in flight.
const blockZone=3
function offerBlock(f){
 if(!f.preparing||f.shark?.delta!=null)return
 // A set threatens a third touch immediately. On earlier touches wait for a real attack.
 const attack=hits===2||queued&&jump(shot)&&!f.block
 if(f.miss||!attack){f.shark=null;return}
 if(f.shark&&abs(players[f.shark.i].pos.z)<=blockZone+.15)return
 f.shark=null
 const line=f.blockLine,defender=players[f.front]
 if(abs(defender.pos.z)>blockZone||defender.landAt>now||defender.airMove)return
 const width=f.eligible?.095:.12
 // Estimate flight to the net without disclosing the attacker's aim.
 const at=f.timeTo(2.55)-.48+bound((f.blockDepth-1.3)*.083,-.04,.27)
 // Late arrivals still get a chance to jump, until the last take-off before contact.
 const last=f.timeTo(2.55)-.21
 if(f.age>last+width)return
 f.shark={i:defender.i,line,at:min(last,max(at,f.age+.23)),width}
}
function blockOwner(i){return multi?multi.order[i]:0}
// [defender, milliseconds to the target, tolerance, locked, next action]
// Only an explicit request can move a player out of regular coverage.
function blockPacket(){
 if(state!=='play'||phase!=='flight'||!flight||flight.miss)return
 if(multi?.guest){
 const b=flight.sb
 if(!b)return
 if(b[4]!=='jump'||b[3])return b
 return [b[0],b[1]-min(100,max(0,performance.now()-multi.at)),b[2],0,'jump']
 }
 if(flight.front==null)return
 if(!flight.preparing)return [flight.front,0,0,0,'prepare']
 const b=flight.shark
 if(!b)return [flight.front,0,0,0,'wait']
 return [b.i,Math.round(1000*(b.delta??b.at-flight.age)),Math.round(1000*b.width),+(b.delta!=null),'jump']
}
function localBlock(){
 const b=blockPacket()
 if(!b||multi?.online&&blockOwner(b[0])!==multi.id)return
 return b
}
function canCancelBlock(b,id){
 return !!b&&!b[3]&&b[4]!=='prepare'&&blockOwner(b[0])===id
}
function blockHint(){
 const b=localBlock()
 if(!b)return ''
 const [i,left,width,locked,action]=b,shared=multi&&!multi.online,id=blockOwner(i)
 const pad=pads.labels(shared?id:0),mobile=!shared&&!pad&&useTouch()
 const key=pad?.[1]||(mobile?'':shared&&id?'N':'E')
 const cancel=pad?.[0]||(mobile?'Defesa':shared&&id?'U':'Z')
 const prefix=shared?'J'+(id+1)+' · ':''
 if(action==='prepare')return shared||mobile||flight.sharkReturn?'':key+' · Preparar bloqueio'
 if(action==='wait')return prefix+'Preparando bloqueio · '+cancel+' para cancelar'
 const title=prefix+(key?key+' · ':'')+'Bloqueio Shark'
 return timingTip([4,left,width,locked,0,0],false,false,2,title)
}
function requestBlock(id,seq=stats[2],remote,action){
 const timing=blockPacket()
 if(!timing||hold||seq!==stats[2]||id!==blockOwner(timing[0])||timing[3])return
 action??=timing[4]
 if(action==='cancel'){
 if(!canCancelBlock(timing,id))return
 }else if(action==='wait'||action!==timing[4])return
 if(multi?.guest){
 const tag=seq+'-'+action
 if(multi.blockSent===tag)return
 multi.blockSent=tag
 tx({type:'sharkBlock',action,seq,left:Math.round(timing[1])})
 return
 }
 if(action==='cancel'){
 flight.preparing=false;flight.shark=null
 return
 }
 if(action==='prepare'){
 flight.preparing=true
 offerBlock(flight)
 return
 }
 const b=flight.shark,p=players[b.i],left=b.at-flight.age
 markTime(b,flight.age,remote)
 // A mistimed attempt still plays the jump and leaves the other defender on cover.
 if(p.landAt>now||p.airMove)return
 const at=now+bound(.57+left-.62*b.delta,.32,.68)
 flight.blocker=b.i
 b.committed=true
 p.airMove={n:5,at,special:0,drive:0,wing:1,blockLine:b.line*.86}
 if(!multi)select=b.i
}
function blockChance(b,gap,special){
 const error=abs(b.delta)/b.width
 const reach=.46
 if(error>1||gap>=reach)return 0
 return (special?.48:.78)*(1-.6*error*error)*(1-(gap/reach)**2)
}
function attemptBlock(f){
 const b=f.intercept
 if(!b||!f.crossed||f.age<b.t)return false
 delete f.intercept
 const p=players[b.i],pt=f.loc(b.t)
 if(pt.z*sign(b.i)<=0||pt.y<2.05||!p.airMove||abs(now-p.airMove.at-(p.airMove.adjust||0))>.16)return false
 const gap=p.contact(5).distanceTo(pt)
 if(random()>=blockChance(b,gap,f.special))return false
 // Reflect from the measured crossing, never pull a missed ball onto the foot.
 f.block='shark';f.contact=pt
 active=p.i;shot=5;queued=true
 if(!turn)select=active
 execute(p,5)
 return true
}
function launch(from,end,Tm,to,h,forced=-1,kind=0,quality=1,force=.45,free=false,special=0,gravity,brake=0,drive=0,lob=false){
 let wind=conf.night?0:(.105*sin(now*.57)+.075*cos(now*1.38))*(flip?-1:1)
 let previous=flight
 flight=arc(from,end,Tm,turn,kind,wind,quality,force,gravity,brake)
 let f=flight;turn=to;hits=h;phase='flight'
 f.free=free;f.special=special;f.drive=drive;f.lob=lob
 // Short diagonals, shoulders and short Sharks can also drop just behind the net.
 f.pingo=!h&&!free&&(drop(kind)||special===3||abs(end.z)<=1.8&&[10,15,16].includes(kind))
 f.eligible=canBoost(charge[to],h,kind,quality,end.z)
 f.armed=f.eligible
 if(h)f.result=quality>=.84?1:quality>=.59?2:quality>=.32?3:4
 let a=players[to*2],b=players[to*2+1],pt=f.loc(f.timeTo(f.pingo?.43:1.5));pt.y=0
 let dist=p=>p.pos.distanceTo(pt)+max(0,(p.landAt||0)-now)*3
 const contest=!h&&!free&&previous?.shark?.committed?previous.shark:null
 if(contest){
 // The other defender covers the court while the blocker is in the air.
 forced=contest.i^1
 const t=f.netTime+.26/abs(f.v.z),p=players[contest.i],air=p.airMove
 if(air?.blockLine!=null&&t>0&&t<f.duration){
 f.intercept={...contest,t}
 // Match the last part of the leg swing to the ball, keeping the jump and lateral reach limited.
 air.syncAt=now
 air.syncTime=t
 air.adjust=bound(now+t-air.at+contest.delta*.48,-.15,.15)
 const crossing=f.loc(t)
 // Bank the hips towards the ball, without changing the take-off point or ball path.
 air.lean=bound(crossing.x-air.blockLine,-.58,.58)
 air.lower=bound(impact[5].y-crossing.y/p.root.scale.y-.17*air.lean**2,-.135,.47)
 }
 }
 active=forced<0?(dist(a)<=dist(b)?a.i:b.i):forced
 if(!turn)select=active
 f.blocker=-1
 f.blockLine=bound(end.x,-3.35,3.35)
 f.blockDepth=abs(end.z)
 // Keep the same volunteer across the opponent's reception and set only.
 if(h&&previous?.preparing&&!previous.shark?.committed&&(previous.front>>1)!==to){
 f.front=previous.front;f.preparing=true
 }else{
 let cost=Infinity
 for(const p of players){
 if((p.i>>1)===to||!controlled(p.i))continue
 const d=hypot(p.pos.x-f.blockLine,p.pos.z)
 if(d<cost){cost=d;f.front=p.i}
 }
 }
 if(h===2){
 if(!controlled(active)){
 f.attack=tactics.target(to,players,turn?conf.level:1)
 f.armed=f.eligible&&!!specialOf(f.attack.kind)
 }
 const read=tactics.read(1-to)
 let nearest=players.slice(to?0:2,to?2:4).sort((a,b)=>abs(a.pos.x-end.x)-abs(b.pos.x-end.x))[0]
 const blockOdds=to?.41:[.11,.35,.23][conf.level]
 if(f.front==null&&!controlled(nearest.i)&&abs(end.z)<1.75&&random()<blockOdds*(1+read.power-read.short*.9))f.blocker=nearest.i
 }
 shot=h===2?(f.attack?.kind??6):h===1?(controlled(active)?1:[1,1,3,4][Math.floor(random()*4)]):drop(kind)?7:1
 // The solo difficulty must never slow down the second human team.
 f.delay=turn&&!controlled(active)?[.26,.119,.062][conf.level]+(fixture?.difficulty.delay||0):.035
 // The automatic chase takes a moment to read an attack. Directional
 // input still starts immediately at the athlete's full running speed.
 if(!h&&!free&&jump(kind)&&!drop(kind)&&kind!==15){
 const human=controlled(active)
 const smash=human&&footAttack(kind)?bound((force-.3)*2,0,1):0
 f.chase=human?.80-.07*smash:.96
 f.delay+=human?.11+.06*smash:.025
 if(!human&&turn){
 const wide=abs(end.x)>2.65
 const lateRead=lob?.237:footAttack(kind)?(wide?.062:.02):wide?.126:.038
 f.delay+=.026+drive*lateRead*(conf.level===1?.77:1)
 f.chase-=.035+.026*drive
 if(lob)f.retreat=drive*bound((6.65-abs(players[active].pos.z))/2.5,0,1)
 }
 }
 if(!h&&!free&&drop(kind)){
 // The automatic first step waits for the disguised touch. A manual run
 // still has full speed, including while waiting to commit the slide.
 if(controlled(active)){
 f.delay+=special?.169:kind===12?.174:.153
 f.chase=special?.67:.693
 }else{
 f.delay+=special?.158:.088
 f.chase=special?.77:.91
 }
 }
 if(!controlled(active)&&!h){
 const p=players[active],read=tactics.read(to)
 shot=defensePlan(p)
 let net=f.netTime
 if(!contest&&!special&&p.i===previous?.blocker&&jump(kind)&&!drop(kind)&&net>0){
 let blockTime=net+.49/abs(f.v.z),cross=f.loc(blockTime)
 if(abs(cross.y-height(6))<.16&&abs(p.pos.x-cross.x)<.79&&abs(p.pos.z)<1.38){
 f.block=true;shot=6;f.delay=0
 }
 }
 if(kind!==0&&!free&&!f.block){
 const d=dist(p),reach=d/(f.timeTo(1.45)+.05)
 if(shot===7)orientDive()
 let pressure=bound(.34+abs(end.x)*.073+reach*.123,.43,1.84)*(footAttack(kind)?1.34:kind===9?1.23:drop(kind)?1.13:1)
 if(drop(kind)){
 pressure*=1-read.short*.28
 // A disguised tip looks like a smash until the last instant. A player
 // who has read several short shots is less likely to shift backwards.
 const surprise=(special?.95:kind===12?.68:.44)*(1-.6*read.short)
 f.backStep=surprise
 f.delay+=.12*surprise
 }
 if(special)pressure*=special===3?1.84:1.53
 if(kind===12)f.delay+=.12
 if(kind===10||kind===11)pressure*=1-read.wing*Math.sign(end.x)*.3
 const pro=turn&&conf.level===2
 const error=turn?[.48,.208,.125][conf.level]*(fixture?.difficulty.miss??1):.15
 // A receiver moving the wrong way loses more time. An athlete already
 // set on the line of the ball still has a good chance to keep it alive.
 if(turn&&drive){
 const target=plan(shot),toBall=target.pos.clone().sub(p.pos)
 const distance=toBall.length(),closing=p.vel.dot(toBall)/max(.1,distance)
 const remaining=max(.08,target.t-f.delay)
 const stretch=bound((distance-.32-closing*.085)/(remaining*6.1),0,1.35)
 const seam=abs(end.x)<1.2&&abs(a.pos.x-b.pos.x)>2.65
 const exposed=bound(stretch+.14*(seam?1:0)+.1*abs(end.x)/3.6,0,1.25)
 f.delay+=max(0,-closing)*.012
 const corner=abs(end.x)>2.65
 const strain=(corner?.44:.12)+exposed*(corner?1.47:.99)+(f.retreat||0)*.93
 pressure+=drive*strain*(pro?1:.48)
 f.scramble=drive*exposed
 }
 const fatigue=min(pro?.072:.22,(pro?.007:.019)*max(0,rallyLength-5))
 f.miss=random()<error*pressure+fatigue+(special&&pro?.065:0)
 if(f.miss&&shot===7){f.miss=false;f.shortDive=true}
 }
 }
 prepareTouch()
 setupBeat()
 offerBlock(f)
 // First- and second-touch attacks also need their own neutral aim.
 if(controlled(active)){aimX=0;aimZ=-5.1}
}
function chestTake(){
 return hits===1?1:flight?.kind===0?2:jump(flight?.kind)?3:0
}
function execute(p,n){
 if(n===1)p.chest=chestTake()
 let s=sign(p.i),origin=flight?.contact??p.contact(n),cpu=!controlled(p.i),dest,tm
 if(!n&&(s*origin.z<=8||abs(origin.x)>4)){point(1-turn,'Falta de saque');return}
 let quality=1,force=cpu?.35+random()*.54:jump(n)?1:.4
 if(n&&flight?.block!=='shark'){
 const target=plan(n),gap=p.pos.distanceTo(target.pos)
 const passing=hits<2&&!jump(n)
 const late=passing?0:bound((jump(n)?.39:.235)-(flight.timing??1),0,.33)
 quality=bound(1-gap*(1.04-.46*skill(p.i,hits===1?1:0))-late*(1.5-.64*skill(p.i,4))-(1-flight.quality)*(passing?0:hits?.44:.08),.19,1)
 if(!hits&&flight.defended&&!flight.beat)quality+=.45*(1-quality)
 if(cpu&&!hits&&flight.scramble)quality-=.135*flight.scramble
 if(passing)quality=passQuality(quality,hits,flight.quality,flight.beat,cpu,turn?conf.level:1,cpu?random():0)
 }
 const sp=boostFor(n),drive=strikePower(n),lob=!cpu&&n>0&&isLob(n)&&flight.quality>=.59
 if(!hits&&n>0&&!jump(n)){
 if(earnCharge(turn,defenseReward(flight,quality,cpu)))updateMeters()
 }
 // Spending is tied to actual ball contact, never to pressing or missing.
 if(sp){charge[turn]=0;updateMeters();specialSound(sp)}
 p.blockDrop=flight?.block==='shark'?p.airMove?.lower:0
 p.blockLean=flight?.block==='shark'?p.airMove?.lean:0
 p.special=sp;p.strikePower=drive;p.finishWing=finishWing(n)
 view.ball.position.copy(origin);p.act=n;p.at=now;p.facing=p.dir;p.airMove=null
 const trick=flight?.trick,decoy=flight?.decoy
 teamStats[turn][flight?.block?3:jump(n)||hits===2?2:hits===1?1:0]+=n?1:0
 if(trick)teamStats[turn][4]++
 director.touch(now,p.i,n,flight?.block)
 director.last.special=sp;director.last.lob=lob
 view.compress(drive>.7?.25:n===1?.08:footAttack(n)||n===9?.21:.12)
 audioHit(n)
 if(drive>.7&&footAttack(n))beep(126,.09,.056,64)
 if(n===7){p.facing=p.dir}
 else if(jump(n)){p.landAt=now+p.legsDown(sp?specialMoves[sp]:n);p.facing=p.dir}
 else if(n===0){
 view.mark(origin.x,origin.z,p.dir,.21)
 view.puff(origin.x,origin.z,11,0,-.85*s)
 }
 else view.puff(p.pos.x,p.pos.z,11)
 const block=flight?.block
 if(n===0||hits===2||strike(n)||block){
 let serving=n===0,attack=jump(n)
 const free=!serving&&!block&&hits>0&&flight.quality<.59
 let read=flight?.attack
 let x=cpu?(read?.x??(random()-.5)*5.81):aimX,z=cpu?(read?.z??(5+random()*2)):-aimZ
 if(cpu||!flight?.manualAim){
 if(drop(n)){z=n===12?1.42:1.69;if(n===12)x=bound(x*.65+(p.pos.x>0?-1.3:1.3),-3.23,3.23)}
 if(n===9){x=0;z=6.35}
 if(n===15)z=2.21
 if(n===16)z=1.86
 }
 if(cpu&&turn&&conf.level===2&&attack&&!drop(n)&&!block)force=.85+.14*quality
 if(sp)force=sp===3?.23:1
 if(block==='shark'){x=bound(origin.x-flight.v.x*.12,-3.15,3.15);z=4.6+random()*1.5;force=.75}
 else if(block){x=bound(origin.x-flight.v.x*.24,-3.28,3.28);z=2.61+random()*2.4;force=.18}
 let error=(cpu?(turn?[.83,.413,.174][conf.level]:.27):footAttack(n)?.33:.162)+(1-quality)*1.47+max(0,force-.78)*.85
 error*=(1-.39*skill(p.i,7))*(sp?.42:1-.44*drive)
 x+=(random()-.5)*error*2;z=max(1.02,z+(random()-.5)*error*2)
 // Off the net the hitter can only send a high, readable return.
 if(free){force=.1;x=bound(x*.52,-2.25,2.25);z=5.3+bound((z-4)*.22,-.85,.85)}
 if(sp)({x,z}=specialTarget(sp,x,z,abs(origin.z)))
 else if(!free&&drop(n))z=tipDepth(n,z,abs(origin.z))
 dest=V(x,.112,-s*z)
 tm=drop(n)?(n===12?1.055:1.15):n===16?1.24:n===9?.715:block==='shark'?.61:block?1.06:attack?(footAttack(n)?.57:.772)+.039*z:1.53
 tm*=1-.082*skill(p.i,footAttack(n)?3:2)+(1-quality)*.13+(.4-force)*(drop(n)?.067:.21)
 let frac=abs(origin.z)/(abs(origin.z)+z)
 let clearance=2.37-.266*(1-quality)-.13*max(0,force-.64)
 let g=9.81+(footAttack(n)||n===9?1:serving?.42:0)*(.58+1.1*force)
 let need=(clearance-mix(origin.y,.112,frac))/(.5*g*frac*(1-frac))
 if(cpu&&turn&&conf.level===2&&attack&&!drop(n)&&!free&&!block)tm*=1-.09*quality
 if(fixture&&cpu&&turn&&attack&&!drop(n)&&!free&&!block)tm*=fixture.difficulty.pace
 tm=max(tm,sqrt(max(0,need))+.012)
 const trajectory=serving?serveFlight(origin,dest,skill(p.i,2))
 :sp||(!free&&drop(n))?specialFlight(sp,origin,dest,n===12)
 :!drive?null:footAttack(n)?sharkFlight(n,drive,origin,dest,tm,g):headerFlight(n,drive,lob,origin,dest,tm,g)
 if(trajectory)tm=trajectory.duration
 const remainingHits=hits+1
 if(free)tm=max(tm,1.88+.21*(1-quality))
 else if(!serving&&remainingHits<3&&quality<.72&&abs(origin.z)>.94&&!block)tm=min(tm,.54)
 if(!block&&!turn&&isShark(n))stats[1]++
 const attacker=turn
 if(!serving)rallyLength++
 launch(origin,dest,tm,1-turn,0,-1,free?2:sp?specialMoves[sp]:n,quality,force,free,sp,trajectory?.g,trajectory?.brake,drive,lob)
 if(!serving&&!free)tactics.learn(attacker,x,z,n)
 if(block==='shark')flight.sharkReturn=true
 flight.used=remainingHits;flight.lastPlayer=p.i
 if(!free&&decoy&&!controlled(active)){
 const fooled=random()<[.89,.64,.23][conf.level]
 if(fooled){flight.delay+=.19;flight.wrong=decoy;flight.block=false;if(shot===6)shot=3}
 }
 }else{
 const mate=players[p.i^1],path=passPath(hits,quality,origin,mate.pos,s,random())
 dest=V(path.x,hits===0?1.55:2.5,path.z)
 let cushion=n===1?.094:n===3?.031:n===4?-.065:0
 tm=(hits===0?max(n===7?1.66:1.52,min(1.74,origin.distanceTo(dest)/4.4)):1.31)+cushion-(hits?.16:.46)*path.loss-.17*path.scramble
 launch(origin,dest,tm,turn,hits+1,mate.i,n,quality)
 }
 if(s===1)stats[0]++
 stats[2]++
 flash=block==='shark'?'Bloqueio Shark':block?'Bloqueio de cabeça':specialNames[sp]||trick||(lob?'Lob':moves[n]);flashUntil=now+.59
}

let pointReason=''
function pointNotice(winner,why){
 const mine=winner===(viewerSide()<0?1:0)
 const swap=(score[0]+score[1])%6===0&&!setOver()
 const notice=$('point')
 notice.hidden=false
 notice.innerHTML=mine?'<b><em>Seu ponto</em></b>':'<b>Ponto adversário</b>'
 notice.append(why+(swap?' • Troca de lado':''))
 const reward=document.createElement('small')
 reward.textContent=charge[winner]===100?'Especial pronto':'+'+pointReward+'% de especial'
 notice.append(reward)
 return mine
}
function point(winner,why){
 if(phase==='point'||phase==='replay')return
 phase='point';lastWinner=winner;timer=0;score[winner]++
 earnCharge(winner,pointReward)
 if(flight){
 flight.fall=V(flight.v.x*.15,1.05,flight.v.z*.15)
 if(view.ball.position.y>.2){flight.fall.z*=-.45;flight.fall.y=-.45}
 }
 if(serve!==winner){if(players[servers[winner]].served)servers[winner]^=1;serve=winner}
 board();pointReason=why
 const mine=pointNotice(winner,why)
 view.cheer();audioHit(-1);announce(winner);beep(mine?580:240,.32,.07,mine?890:106)
}
function setOver(){return max(...score)>=limit()&&abs(score[0]-score[1])>=2}
function nextPoint(){
 let swap=(score[0]+score[1])%6===0
 if(setOver()){
 sets[lastWinner]++;matchScores.push(score.join(' × '))
 if(sets[lastWinner]===best()){finish();return}
 score=[0,0];serve=(sets[0]+sets[1])%2;swap=true;servers=[0,2];players.forEach(p=>p.served=false)
 }
 if(swap){flip=!flip;matchVenue()}
 ready()
}
function finish(){result()}
// These vectors are consumed within one player's movement step. They
// never escape to a saved pose, an input event or a replay.
const stepVelocity=V(),stepTarget=V()
function run(dt,displayFrame=true,untilDisplay=0){
 if(phase==='replay'){
 if(!director.step(dt)){director.restore(view,players);nextPoint()}
 return
 }
 now+=dt;timer+=dt;present=max(0,present-dt)
 if(!multi&&!displayFrame){
  // Reuse the next visible pose for replays if it falls within 1/30 s
  // of the previous sample. Always solve the actual impact and blocks.
  const capture=(phase==='flight'||phase==='point'&&timer<.32)&&director.needsPose(now)&&
   now+untilDisplay-(director.frames.at(-1)?.t??-1)>1/30+.0001
  displayFrame=capture||phase==='flight'&&(flight.intercept||flight.timeTo(height(shot))-flight.age<.12)||
   phase==='kick'&&now>=players[active].at
 }
 if(multi)keys=multi.sets[multi.order[active]]||{}
 let f=flight,B=view.ball.position,uid=user(),aim=aiming()
 let x=Number(!!(keys.KeyD||!aim&&keys.ArrowRight))-Number(!!(keys.KeyA||!aim&&keys.ArrowLeft))
 let z=Number(!!(keys.KeyS||!aim&&keys.ArrowDown))-Number(!!(keys.KeyW||!aim&&keys.ArrowUp))
 if(aim&&hits===2&&phase==='flight'&&directionalKeys.includes(f.heldKey)){
 if(f.arrowAim&&f.releasedAt==null)steerArrows(null,dt)
 }else if(aim&&shot<8){
 aimX=bound(aimX+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*dt*5.1*inputSide(),-3.9,3.9)
 aimZ=bound(aimZ+((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*dt*5*(turn&&!multi?.online?-1:1),-7.9,-1.4)
 }
 if(phase==='ready'&&((!controlled(active)&&timer>1.3)||(controlled(active)&&keys.Space&&timer>.27)))kick()
 let goal=null,eta=10
 if(phase==='flight'){
 f.age+=dt;f.loc(f.age,B);view.ball.rotateOnWorldAxis(f.spinAxis,dt*f.spinSpeed)
 if(autoTouch()&&(!turn||multi)&&f.beat?.delta==null&&!f.override&&!f.miss&&f.age>=(f.recheck||.10)&&f.timeTo(height(shot))-f.age>.21){
 f.recheck=f.age+.08
 let pose=plan(shot),left=pose.t-f.age
 if(players[active].pos.distanceTo(pose.pos)>left*6.35+.12){
 let next=reception(players[active])
 if(height(next)<height(shot)){
  shot=next
  // Follow a lower fallback early in the chase. Once the green interval
  // begins, keep the cue the player has already seen, like a manual set.
  if(f.kind===0&&f.beat&&f.age<f.beat.at-f.beat.width)setupBeat()
 }
 }
 }
 if(hits===2&&turn&&!controlled(active)&&conf.level>0&&!f.committed&&f.quality>=.59&&f.age>=f.duration*.39){
 f.committed=true
 if(conf.level===2||random()<(fixture?.difficulty.read??.50)){
 f.attack=tactics.finish(turn,players,f.loc(f.duration),f.eligible)
 shot=f.attack.kind
 f.armed=f.eligible&&!!specialOf(shot)
 }
 }
 goal=plan(shot);eta=goal.t-f.age
 if(!f.crossed&&f.start.z*B.z<=0){
 f.crossed=true
 if(abs(B.x)>3.89)point(1-f.team,'Fora das antenas')
 else{
 let crossing=f.loc(f.netTime)
 if(crossing.y<2.31){
 view.tapeHit(B.x,Math.sign(f.v.z));audioHit(-2)
 if(crossing.y<2.235&&crossing.y>1.19&&f.kind&&f.used<3){
 let side=Math.sign(f.start.z);crossing.z=side*.115;turn=f.team
 launch(crossing,V(bound(crossing.x+f.v.x*.125,-4.7,4.7),.112,side*1.97),.91,turn,f.used,f.lastPlayer^1,1,.72)
 flight.crossed=true;flash='Rebote na rede';flashUntil=now+.6;return
 }
 if(crossing.y<2.235||abs(f.v.z)<2.4){B.z=Math.sign(f.start.z)*.12;point(1-f.team,'Bola na rede')}
 else{
 // The tape takes speed off the ball without resetting the incoming side.
 let old=f.team,signZ=Math.sign(f.v.z)
 crossing.z=.025*signZ;crossing.y=2.315
 turn=old
 launch(crossing,V(crossing.x+f.v.x*.32,.112,signZ*bound(abs(f.v.z)*.28,.91,4.24)),.805,1-old,0,-1,f.kind,f.quality*.72)
 flight.crossed=true;flash='Desvio na fita';flashUntil=now+.47
 return
 }
 }
 }
 }
 if(phase==='flight'&&B.y<=.112){
 B.y=.112;view.puff(B.x,B.z,28);view.mark(B.x,B.z,0,.19)
 let inside=abs(B.x)<=4&&abs(B.z)<=8
 point(inside?(B.z>0?1:0):1-f.team,inside?(f.timedSlide?'No tempo, mas fora de alcance':'Bola no chão'):'Bola fora')
 }
 }
 const coverX=phase==='flight'&&hits===2?(f.coverX??=f.loc(f.duration).x):B.x
 const tracking=1-Math.exp(-dt*9),steering=1-Math.exp(-dt*11)
 for(let p of players){
 let i=p.i,s=sign(i),isActive=active===i,manual=uid===i,action=p.act,t=now-p.at,wish=stepVelocity.set(0,0,0),speed=i<2||controlled(i)?6.35:[4.6,5.86,6.55][conf.level]+stage*.16+(fixture?.difficulty.speed||0)
 speed*=1+.128*skill(i,5)+(!hits?.072*skill(i,6):0)
 speed*=1-min(.16,max(0,rallyLength-4)*.013)
 let dir=s===1?PI:0
 let mx=x,mz=z
 if(multi&&multi.order[i]>=0&&multi.order[i]!==multi.order[active]){
 const pad=multi.sets[multi.order[i]]
 manual=f?.preparing&&multi.order[f.front]===multi.order[i]?f.front===i:multi.order.indexOf(multi.order[i])===i
 mx=Number(!!(pad.KeyD||pad.ArrowRight))-Number(!!(pad.KeyA||pad.ArrowLeft))
 mz=Number(!!(pad.KeyS||pad.ArrowDown))-Number(!!(pad.KeyW||pad.ArrowUp))
 }
 // Team B sees the court from the opposite end, even on the host.
 if(multi?.online&&s<0){mx=-mx;mz=-mz}
 if(phase==='flight'){
 let dest=stepTarget.set((i%2?1:-1)*1.98,0,s*5.38)
 if(isActive&&goal){
 dest.copy(goal.pos);dir=goal.dir
 if(f.miss)dest.lerp(p.pos,.92)
 if(shot===7&&(queued||f.pingo)){
 let approach=bound(eta,0,.38)*2.35+(f.shortDive?.63:0)
 dest.x-=sin(dir)*approach;dest.z-=cos(dir)*approach
 }
 if(f.age<f.delay&&!f.timedSlide){
 dest.copy(p.pos)
 if(f.wrong)dest.x+=f.wrong*.53
 if(f.backStep)dest.z+=s*f.backStep*.49
 // A short first step towards the net costs a front defender time on a lob.
 if(f.retreat&&f.age<.18)dest.z-=s*f.retreat*.39
 }
 if(eta<.31)speed+=.42
 if(f.chase&&!f.timedSlide&&(shot!==7||drop(f.kind))&&!f.block&&!(manual&&(mx||mz||conf.assist)))speed*=f.chase
 // A slide needs a planted support leg. Its last step cannot be a sprint.
 if(shot===7&&queued&&f.pingo&&eta<.26)speed=min(speed,2.45+max(0,eta)*12)
 if(jump(shot)&&eta>0&&queued&&isActive&&(!manual||!conf.assist)){
 let sprint=p.pos.distanceTo(goal.pos)/max(.17,eta-.08)
 speed+=bound(sprint-speed+.3,0,1.26)
 }
 }else if((i>>1)===turn){
 if(hits===0)dest.set((i%2?1:-1)*1.27,0,s*3.1)
 if(hits===1)dest.set(bound(p.pos.x,-2.7,2.7),0,s*1.85)
 if(hits===2)dest.z=s*3.25
 }else{
 tactics.cover(i,coverX,abs(B.z),hits,controlled(i)?null:conf.level,f.blocker,dest)
 if(f.preparing&&f.blocker<0&&i===f.front){
 dest.z=s*1.85
 if(hits===2||f.shark)dest.x=f.blockLine*.91
 }
 if(f.decoy&&!controlled(i)&&eta<.56)dest.x+=f.decoy*.81
 }
 if(!isActive){
 dir=atan2(B.x-p.pos.x,B.z-p.pos.z)
 let partner=players[i^1]
 if(dest.distanceTo(partner.pos)<1.24)dest.x+=i%2?1:-1
 }
 wish.copy(dest).sub(p.pos);wish.y=0
 if(wish.length()>1.7&&(!isActive||eta>.62)){
 let pursue=atan2(wish.x,wish.z)
 if(wish.length()>3.95||!(!hits||turn)&&sin(pursue)*sin(dir)+cos(pursue)*cos(dir)>.32)dir=pursue
 }
 wish.clampLength(0,speed/6.8).multiplyScalar(6.8)
 const slide=isActive&&shot===7&&f.pingo&&f.defended&&!f.shortDive
 const finishAssist=slide||isActive&&!conf.assist&&autoTouch()&&!f.override&&eta<.32&&wish.length()<1.85
 if(manual&&!finishAssist&&(mx||mz||conf.assist&&!(f.preparing&&i===f.front))){
 wish.set(mx,0,mz).normalize().multiplyScalar(speed)
 if(!isActive||eta>.55)dir=(mx||mz)&&!(!hits||turn)?atan2(mx,mz):atan2(B.x-p.pos.x,B.z-p.pos.z)
 }
 // A pass can sail behind the receiver on the way to the setter.
 // Keep the pelvis open to the net. Let the neck track the ball separately.
 const leavingPass=action>=1&&action<=4&&!isActive&&hits===1&&turn===(i>>1)
 if(leavingPass&&!(manual&&(mx||mz))){
 const front=s===1?PI:0
 const open=atan2(B.x-p.pos.x,max(.85,abs(B.z-p.pos.z)))
 const watch=bound((t-.13)/.47,0,1)*bound(1-p.vel.length()/8,.23,1)
 dir=front-s*bound(open,-.87,.87)*watch
 }
 if(leavingPass&&t<.46){
 const rise=bound((t-.086)/.374,0,1)
 wish.multiplyScalar(rise*rise*(3-2*rise))
 }else if(action>=1&&action<=4&&t<.32&&!isActive){
 const ready=bound((t-.15)/.17,0,1)
 wish.multiplyScalar(ready)
 dir=p.facing+atan2(sin(dir-p.facing),cos(dir-p.facing))*ready
 }
 if(jump(action)&&t<p.legsDown(action)+.22){
 let braced=bound((t-p.legsDown(action))/.22,0,1)
 wish.multiplyScalar(braced);if(!braced)dir=p.facing
 }
 if(action===7&&t>=0&&t<.95){
 let recovery=bound((t-.54)/.31,0,1)
 let carry=2.35*Math.exp(-t*7.5)
 wish.multiplyScalar(recovery);wish.x+=sin(p.facing)*carry;wish.z+=cos(p.facing)*carry
 if(!recovery)dir=p.facing
 }
 if(slide&&!f.miss&&eta>-.056){
 // Aim the supporting leg so the extended foot meets the descending ball.
 // Keep the existing speed and deceleration limits, including on manual play.
 dir=goal.dir
 wish.copy(goal.pos).sub(p.pos).multiplyScalar(1/max(.055,eta)).clampLength(0,speed+.33)
 }else if(isActive&&eta<.39&&eta>0&&(finishAssist||!(manual&&(conf.assist||x||z)))&&!f.miss){
 // Brake into the last supporting step rather than running through the ball.
 const plant=shot===2&&queued&&!hits?.095:0
 wish.copy(dest).sub(p.pos).multiplyScalar(1/max(.075,eta-plant))
 // Track the moving slide target without lagging behind it at foot contact.
 if(shot===7&&queued){
 let glide=2.35*bound((.39-eta)/.085,0,1)
 wish.x+=sin(dir)*glide;wish.z+=cos(dir)*glide
 }
 wish.clampLength(0,speed+.33)
 }
 }else if(manual&&(phase==='ready'||phase==='kick')&&!isActive&&(mx||mz)){
 // The receiver's movement belongs to their own controller.
 wish.set(mx,0,mz).normalize().multiplyScalar(speed)
 }
 // Complete the step through the ball before accelerating into coverage.
 // Keep the contact frame independent of the display refresh rate.
 const serving=action===0&&(phase==='kick'||phase==='flight'&&!isActive&&t<serveLanding)
 if(serving){
 const clock=phase==='kick'?min(0,t):t
 dir=s===1?PI:0
 wish.set(0,0,(s*serveDepth(clock)-p.pos.z)/max(dt,1e-6))
 p.vel.copy(wish)
 }else if(action===0&&phase==='flight'&&!isActive&&t<serveLanding+.235){
 const resume=bound((t-serveLanding)/.235,0,1)
 wish.multiplyScalar(resume*resume*(3-2*resume))
 const front=s===1?PI:0
 dir=front+atan2(sin(dir-front),cos(dir-front))*resume
 }
 if(phase==='ready'&&present>0){
 let u=bound((present-.61)/1.91,0,1),q=u*u*(3-2*u),wing=i%2?1:-1
 p.pos.copy(entrance[i]);p.pos.x+=wing*q*2.31;p.pos.z+=s*q*.63
 p.vel.set(-wing*2.31,0,-s*.63).multiplyScalar(6*u*(1-u)/1.91)
 dir+=atan2(sin(atan2(-wing,-.27*s)-dir),cos(atan2(-wing,-.27*s)-dir))*bound(q*4.6,0,1)
 wish.copy(p.vel)
 }
 if(phase==='point'&&timer>.26&&lastWinner===(i>>1)&&!(p.landAt>now||action===7&&t<.83)){
 let ally=players[i^1].pos
 wish.copy(ally).sub(p.pos)
 dir=atan2(wish.x,wish.z)
 wish.setLength(bound((wish.length()-.94)*1.9,0,2.68))
 }
 const ambush=p.airMove
 if(ambush?.blockLine!=null&&now<ambush.at+.62){
 const left=ambush.at-now
 dir=s>0?PI:0
 // Plant on our own side and let the take-off momentum carry into the kick.
 wish.set(ambush.blockLine-p.pos.x,0,s*.69-p.pos.z).multiplyScalar(1/max(.07,left-.33)).clampLength(0,speed)
 if(left<.3)wish.multiplyScalar(bound((left+.02)/.32,0,1))
 if(left<=p.legsDown(5)&&!ambush.jumped){ambush.jumped=true;takeOff(p,dir)}
 }
 // A defender changes support before reversing a lateral run. Measure the
 // push in the athlete's frame so both ends of the court react alike.
 const beforeCos=cos(p.dir),beforeSin=sin(p.dir)
 const across=(wish.x-p.vel.x)*beforeCos-(wish.z-p.vel.z)*beforeSin
 p.cut=mix(p.cut,bound(across/4.5,-1,1),1-Math.exp(-dt*12))
 p.vel.lerp(wish,1-Math.exp(-dt*(isActive&&eta<.31?24:13)));p.pos.addScaledVector(p.vel,dt)
 p.pos.z=s*bound(s*p.pos.z,.64,10.5);p.pos.x=bound(p.pos.x,-6.4,6.4)
 // Match the next stride to the actual supporting foot, regardless of
 // which leg was leading when the action started.
 if(serving&&t>=.215&&t-dt<.215)p.phase=-.94
 if(action===2&&!isActive&&t>=.105&&t-dt<.105&&p.vel.length()<1.4)p.phase=1.83
 let vel=p.vel.length(),before=p.phase
 const strideRate=bound(5.6-vel*.55,2.15,5.2)*(1+.11*Math.abs(beforeCos*p.vel.x-beforeSin*p.vel.z)/max(.1,vel))
 p.phase+=dt*min(15.8,vel*strideRate)
 let stride=Math.floor(before/PI)!==Math.floor(p.phase/PI)&&vel>1.1
 // Let the player finish absorbing the landing before turning to cover.
 // Steering and the planned contact retain priority on the next ball.
 const recovery=footAttack(action)?bound((t-.49)/.38,0,1):jump(action)?bound((t-p.legsDown(action))/.21,0,1):action===7?bound((t-.54)/.31,0,1):1
 const liveBall=isActive&&phase==='flight'&&eta<.46
 const limit=liveBall||action<0||t<0||t>1.04?Infinity:dt*(action===2||action===0?4.2:9.6)*recovery
 const yaw=atan2(sin(dir-p.dir),cos(dir-p.dir))*steering
 p.dir+=bound(yaw,-limit,limit);p.root.rotation.set(0,p.dir,0)
 // A committed slide must play through even if the foot falls short.
 const diving=shot===7&&f?.defended
 let prep=phase==='flight'&&isActive&&queued&&!f.miss&&eta<.66&&eta>-.065&&(diving||p.pos.distanceTo(goal.pos)<max(1,eta*(jump(shot)?7.9:7)+.5))
 if(prep&&shot===7&&eta<(diving?.39:.09)&&eta>=0){
 if(!f.landedSlide){p.landAt=now+eta-.028;f.landedSlide=true}
 p.special=p.strikePower=0;p.act=7;p.at=now+eta;p.facing=p.dir
 }
 let gaze=atan2(B.x-p.pos.x,B.z-p.pos.z)-p.dir
 let brace=phase==='flight'&&(!isActive&&(i>>1)!==turn||isActive&&!hits)?1:0
 let brake=bound((vel-wish.length())/3,0,1)
 let smooth=tracking
 p.brake=mix(p.brake||0,brake,smooth)
 p.guard=mix(p.guard||0,brace,smooth)
 if(phase==='point'||phase==='ready'&&i!==active){
  const other=players[phase==='point'?i^1:active].pos
  gaze=atan2(other.x-p.pos.x,other.z-p.pos.z)-p.dir
 }
 let attention=bound(atan2(sin(gaze),cos(gaze)),-1,1)
 // No instantaneous neck reversal when the ball crosses directly behind.
 if(cos(gaze)<-.88)attention=(p.gaze||0)*.67
 p.gaze=mix(p.gaze||0,attention,smooth)
 let reaction=phase==='point'?bound((timer-.15)/.47,0,1)*(lastWinner===(i>>1)?1:-1):0
 const fake=prep&&f.decoy&&eta>.096
 const gather=phase==='flight'&&isActive&&hits===2&&!queued&&!f.miss?bound((.63-eta)*4,0,1)*bound((eta+.05)*6,0,1):0
 let display=prep?shot:action,clock=prep?-eta:t,sp=prep?boostFor(shot):p.special,drive=prep?strikePower(shot):p.strikePower
 let wing=prep?finishWing(shot):p.finishWing,lower=prep?0:p.blockDrop,lean=prep?0:p.blockLean
 // A player who has left the sand must finish landing even on a missed ball.
 if(prep&&jump(shot)&&eta<=p.legsDown(sp?specialMoves[sp]:shot)){
 if(!p.airMove){takeOff(p,p.dir);p.airMove={};if(sp)view.puff(p.pos.x,p.pos.z,18)}
 p.airMove.n=shot;p.airMove.special=sp;p.airMove.drive=drive;p.airMove.wing=wing;p.airMove.at=now+eta
 }else if(p.airMove&&!prep){
 const air=p.airMove
 if(now<air.at+1.05){
 display=air.n;sp=air.special;drive=air.drive;wing=air.wing;clock=now-air.at
 if(air.blockLine!=null){
 const u=air.syncTime?bound((now-air.syncAt)/air.syncTime,0,1):0
 clock-=(air.adjust||0)*u
 const follow=u*u*(3-2*u)
 lower=mix(.23,air.lower??.23,follow)
 lean=(air.lean||0)*follow
 }
 if(!air.landed&&clock>=p.legsDown(sp?specialMoves[sp]:air.n)){footfall(p,air.n,clock);air.landed=true}
 }else p.airMove=null
 }
 if(phase==='ready'&&isActive&&present<=.61){display=0;clock=-serveLead}
 const chest=display===1?(prep?chestTake():p.chest):0
 if(phase==='kick'&&isActive)clock=min(0,clock)
 if(display===2&&prep)p.receivePace=bound((f.v.length()-10)/6,0,1)
 const plant=serving&&t>=-.222&&t-dt<-.222
 const landedServe=action===0&&t>=serveLanding&&t-dt<serveLanding
 const runningStep=stride&&!serving&&!(action===0&&t<.51)
 // Keep physics at 90 Hz. On intermediate steps we only need a full
 // skeleton for measured contacts, footprints, takeoff and landing.
 if(displayFrame||plant||landedServe||runningStep||p.airMove||p.landAt&&now>=p.landAt||
    isActive&&(phase==='kick'||phase==='flight'&&eta<.12)){
  const c=cos(p.dir),sine=sin(p.dir),pace=max(vel,.1)
  const side=(c*p.vel.x-sine*p.vel.z)/pace
  const forward=(sine*p.vel.x+c*p.vel.z)/pace
  p.pose(now,vel,p.phase,display,clock,bound((B.y-1.4)*.35,0,1),side,reaction,true,forward,p.gaze,p.guard,p.brake,fake?f.decoy*bound((eta-.096)*8,0,1):0,gather,p.cut,chest,sp,drive,wing,lower,lean,p.receivePace)
 }
 if(plant){
 const step=p.footAt(1)
 view.mark(step.x,step.z,p.dir,.3,Math.sign(p.root.scale.x));view.puff(step.x,step.z,8)
 }
 if(p.landAt&&now>=p.landAt){footfall(p,p.act,t);if(p.special)view.puff(p.pos.x,p.pos.z,16);p.landAt=0}
 if((landedServe||runningStep)&&!p.landAt&&!p.airMove&&!prep&&!(footAttack(action)&&t<.78)&&!(action===7&&t<.95)){
 // At a phase crossing, the stance leg is opposite the lifted knee.
 const foot=landedServe||cos(p.phase)>0?0:1,pt=p.footAt(foot)
 view.puff(pt.x,pt.z,7);view.mark(pt.x,pt.z,p.dir,.28,foot?1:-1)
 }
 }
 if(phase==='flight')offerBlock(f)
 let p=players[active]
 if(phase==='flight'&&attemptBlock(f)){
 if(!multi)director.record(view,players,now,0)
 return
 }
 // Never bend a short shot toward the defender in the last frames.
 if(phase==='flight'&&goal&&!f.shortShot&&!f.miss&&!f.shortDive&&queued&&eta>0&&eta<.16&&p.pos.distanceTo(goal.pos)<.7){
 let predicted=offsetFor(shot).applyAxisAngle(V(0,1,0),p.dir).add(p.pos)
 if(shot===7)predicted.addScaledVector(p.vel,eta*.73)
 let shift=predicted.sub(f.loc(goal.t)).clampLength(0,.5)
 B.addScaledVector(shift,(1-eta/.16)**2)
 }
 if(phase==='kick'&&now>=p.at){
 p.impactPose(now,p.phase,0,0,0,1)
 p.served=true;execute(p,0)
 }else if(phase==='flight'&&goal&&!f.miss){
 if(hits===1&&!queued&&shot===1&&eta<=0){
 // A thigh or instep set can still be selected as the ball falls.
 if(f.timeTo(height(4))-f.age<.08)f.miss=true
 }else if(eta<=0&&eta>-.056&&queued&&!f.shortDive&&p.pos.distanceTo(goal.pos)<.47){
 const reach=p.contact(shot).distanceTo(B)
 if(reach<(shot===7?.6:.52)&&!(jump(shot)&&B.z*sign(active)<.005)){
 p.impactPose(now,p.phase,shot,boostFor(shot),strikePower(shot),finishWing(shot));execute(p,shot)
 }else if(eta<-.04)f.miss=true
 }else if(eta<=-.056)f.miss=true
 }else if(phase==='point'){
 if(f?.fall){B.addScaledVector(f.fall,dt);f.fall.y-=9.81*dt
 if(B.y<.112){B.y=.112;f.fall.multiplyScalar(.25);f.fall.y=abs(f.fall.y)}}
 if(timer>1.47){
 keepClip()
 if(!multi&&conf.replays!==1&&director.begin(view,players,now)){
 phase='replay';timer=0;keys={};$('point').hidden=true
 }else nextPoint()
 }
 }
 if(!multi&&(displayFrame||director.last?.t===now)&&(phase==='flight'||phase==='point'&&timer<.32))director.record(view,players,now,phase==='flight'?flight.special:0)
}
function nAttack(){return jump(shot)}
function render(dt,networkTime){
 if(phase==='replay'){
 $('bar').hidden=true;$('tip').hidden=true
 $('cinema').hidden=false;$('lance').textContent=director.last.block==='shark'?'Bloqueio Shark':director.last.block?'Bloqueio de cabeça':specialNames[director.last.special]||(director.last.lob?'Lob':moves[director.last.n]);director.show(view,players,dt)
 return
 }
 const live=$('live'),bar=$('bar'),cinema=$('cinema')
 if(live.hidden===statOpen)live.hidden=!statOpen
 if(statOpen)live.innerHTML=numbers()
 if(bar.hidden)bar.hidden=false
 if(!cinema.hidden)cinema.hidden=true
 let uid=focusPlayer(),pl=players[uid],B=view.ball.position
 const side=viewerSide(),mine=!multi?.online||multi.order[active]===multi.id
 view.mound.visible=phase==='ready'||phase==='kick'
 if(view.mound.visible)view.mound.position.set(B.x,-.01,B.z)
 let goal=!multi?.guest&&phase==='flight'&&(!turn||multi)&&!flight.miss?plan(shot):null
 view.marker.visible=phase!=='point';view.marker.position.set(pl.pos.x,.023,pl.pos.z)
 if(!multi?.guest){
 view.target.visible=!!goal&&controlled(active)
 if(goal)view.target.position.set(goal.pos.x,.026,goal.pos.z)
 }
 if(!mine)view.target.visible=false
 const preview=multi?.guest&&multi.preview
 const pending=preview&&preview.active===active&&preview.hits===hits&&phase===preview.phase&&preview.until>performance.now()
 const choosing=phase==='ready'&&(pads.serveTarget(padSlot())||touch.serveTarget)
 const target=choosing?courtTarget(...choosing,-5.9):pending?preview:null
 const targetZ=target?target.z:aimZ
 view.aim.visible=mine&&(aiming()||!!target)
 const sp=boostFor(shot)
 const mark=sp?specialTarget(sp,target?target.x:aimX,-targetZ,abs(view.target.position.z)):drop(shot)?{z:tipDepth(shot,-targetZ,abs(view.target.position.z))}:null
 view.aim.position.set(mark?.x??target?.x??aimX,.026,(turn?1:-1)*(mark?.z??-targetZ))
 let cam=view.cam,C=cam.position,near=bound((max(pl.pos.z,players[0].pos.z-.65,players[1].pos.z-.65,B.z-.52,goal?goal.pos.z-.45:0)-3.7)/4.8,0,1),follow=1-Math.exp(-dt*3.9)
 if(view.gfx.mobile)phoneCam.follow(cam,players,pl,B,dt,side,view.gfx.height)
 else{
 phoneCam.reset()
 C.x=mix(C.x,pl.pos.x*.34+B.x*.15,follow)
 C.z=mix(C.z,min(19.65,12.1+near*5.72+max(0,1.4-cam.aspect)*5)-(options.camera===2?.68:0),follow)
 C.y=mix(C.y,4.05+.36*(1-near),follow)
 cam.fov=max(46,Math.min(74,62/cam.aspect));cam.updateProjectionMatrix()
 cam.lookAt(B.x*.21,1.23+bound(B.y-2,0,3)*.26-(cam.aspect<.85?1.68:0),1.8)
 if(multi||options.camera===1){
 cam.position.set(multi?.4*B.x:0,6.55,side*min(19.8,18.6+max(0,1.15-cam.aspect)*8));cam.lookAt(0,1.42,side);cam.fov=bound(62/cam.aspect,50,74);cam.updateProjectionMatrix()
 }
 if(present>0&&!choosing&&options.camera!==1&&cam.aspect>.85){
 let blend=bound(present/1.12,0,1);blend=blend*blend*(3-2*blend)
 let regular=V(0,4.05,17.82)
 cam.position.copy(regular).lerp(V(-2.3-present*.43,1.98+present*.23,13.96),blend)
 cam.lookAt(-.67*blend,1.23,1.8+blend*5.21)
 view.marker.visible=view.aim.visible=false
 }
 }
 // The target and poses are ready. Send before blocking on the local GPU.
 if(networkTime!==undefined)sendFrame(networkTime)
 view.draw(dt,phase==='flight'?flight?.special:0,!!multi?.guest)
 const myAim=view.aim.visible&&
 (useTouch()?(choosing||pending||phase==='kick'||phase==='flight'):phase==='flight'&&hits===2&&queued)
 touch.mark(myAim?view.aim.position.clone().project(cam):null)
 if(multi){multiHUD();return}
 let msg=phase==='point'?'':phase==='ready'||phase==='kick'?(controlled(active)?'<em>ESPAÇO</em> &nbsp; Sacar &nbsp; · &nbsp; Setas para mirar':turn?'Saque adversário':'Saque do parceiro'):turn?'Prepare a defesa':!controlled(active)?'Seu parceiro vai tocar':flight.miss?'Bola em jogo':(queued?'<em>✓ '+shotLabel()+'</em>':'<em>Espaço</em> '+moves[shot])+' &nbsp; / &nbsp; '+['Recepção','Levantamento','Ataque'][hits]
 if(phase==='flight'&&!turn&&controlled(active)&&!flight.miss){
 if(!hits&&!flight.override)msg='<em>Z</em> Defesa · '+moves[shot]
 else if(hits===1)msg=!queued?'<em>Z</em> Peito &nbsp; <em>X</em> Coxa &nbsp; <em>C</em> Chapa &nbsp; <em>V</em> De segunda':'<em>✓ '+moves[shot]+'</em> &nbsp; / &nbsp; '+(strike(shot)?'Ataque de segunda':'Levantamento')
 }
 if(phase==='flight'&&hits===2&&!turn&&!queued&&controlled(active))msg='<em>Ataque</em> · Setas para mirar'
 if(phase==='flight'&&flashUntil>now&&(turn||flash==='Comando atrasado'))msg=flash+' &nbsp; · &nbsp; '+msg
 if(phase==='flight'&&flight.trick&&hits!==2)msg='<em>'+flight.trick+'</em> &nbsp; '+msg
 if(present>0)msg=homeNames()+' &nbsp; <em>×</em> &nbsp; '+rival()+' &nbsp; · &nbsp; <em>Espaço</em> Sacar'
 if(usingPad()&&!turn&&controlled(active)&&padCue())msg=padCue()
 else if(useTouch()&&phase!=='point'){
 msg=turn?'Prepare a defesa':!controlled(active)?'Seu parceiro vai tocar':phase==='ready'?serveHint():phase==='kick'?'Saque':!hits&&!flight.override?'Defesa · '+moves[shot]:queued?'✓ '+shotLabel():hits===2?'Toque para atacar · Segure para mirar':hits===1?'Escolha o levantamento':'Defesa'
 }
 if(!turn&&controlled(active))msg=touchTip()||msg
 msg=blockHint()||(phase==='flight'&&flight.sharkReturn&&turn?'Bloqueio Shark!':msg)
 const tip=$('tip')
 if(tip.hidden===!!msg)tip.hidden=!msg
 const html=present||msg.includes('class="rhythm')?msg:'<em>'+ath[uid]+'</em> &nbsp; &nbsp; '+msg
 displayTip(tip,html)
 keyboardBar(!turn&&controlled(active))
}
function pause(){
 if(multi?.online){if(confirm('Sair e liberar sua vaga para outra pessoa?'))home();return}
 if(multi)multi.sets=[{},{},{},{}]
 $('cinema').hidden=true;
 state='paused';keys={};panel('Pausa',titleOfMatch(),'<p>'+homeNames()+' &nbsp; <strong>'+score.join(' × ')+'</strong> &nbsp; '+rival()+'</p><div class="opts">'+option('mode','Controle',['Dupla • troca automática','Só '+labels()[0]+' • nº 1','Só '+labels()[1]+' • nº 2'])+option('assist','Deslocamento',['Corrida assistida','Manual • setas ou WASD'])+'</div><div class="row">'+button('instructions','Como jogar')+button('restart','Reiniciar partida')+'</div>',button('home','Sair para o menu')+button('resume','Continuar','play'),false)
}
function resume(){clearUI('play');if(phase==='point')$('point').hidden=false}
document.addEventListener('change',e=>{
 let k=e.target.id;if(!k)return
 if(k==='netAgainPoints'&&multi?.again){tx({type:'points',points:+e.target.value,rev:multi.again.rev});return}
 if(k==='netRematchPartner'){tx({type:'partner',id:+e.target.value,rev:multi.again.rev});return}
 if(k==='netRoomPoints'){tx({type:'points',points:+e.target.value});return}
 if(k==='netPartner'){if(e.target.value)tx({type:'partner',id:+e.target.value});return}
 if(k.startsWith('ed')||k.startsWith('net')||$('studio')||$('prefs'))return
 conf[k]=+e.target.value
 if(k==='site')setPlace(conf.site)
 if(k==='pointsIdx')conf.points=conf[k]?18:7
 if(k==='mode'&&state==='paused'&&phase==='flight'){
 if(!hits){prepareTouch();setupBeat()}
 else queued=!controlled(active)||!!flight.override
 }
})
document.addEventListener('click',async e=>{
 let cmd=e.target.closest('[data-play]')
 if(cmd&&state==='play'&&!multi){
 let n=+cmd.dataset.play;cmd.blur()
 if(n===-3)pause()
 else if(n===EAGLE){localKey('KeyY',true);localKey('KeyY',false)}
 else if(n===0||phase!=='ready')hitKey(n)
 return
 }
 let b=e.target.closest('[data-do]');if(!b)return
 let k=b.dataset.do
 if(k==='prefs'){settings();return}
 if(!audio&&window.AudioContext){
  audio=new AudioContext()
  const preload=()=>prepareSfx(audio)
  if(window.requestIdleCallback)requestIdleCallback(preload,{timeout:650})
  else setTimeout(preload,50)
 }
 if(audio?.state==='suspended')audio.resume()
 if(k==='skip'&&state==='film'){clipIdx++;clipPlay();return}
 if(k==='clips'){clipIdx=0;clipPlay();return}
 if(k==='skip'&&state==='play'&&phase==='replay'){director.restore(view,players);nextPoint();return}
 if(k==='full'){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{});return}
 if(k==='sound'||k==='mute'){sound=!sound;if(!sound)window.speechSynthesis?.cancel();toolbox();beep();return}
 beep(600,.056,.03);b.blur()
 if(typeof PREPARE_MAPS!=='undefined'&&state==='menu'&&
   (['start','storyMatch','compete','train','local','coop','joinRoom','createRoom','find'].includes(k)||k.startsWith('edit'))){
  if(b.hasAttribute('aria-busy'))return
  if(!view&&!preparation)prepareMenu()
  if(preparation){
   const text=b.innerHTML
   b.setAttribute('aria-busy','true')
   b.textContent='Preparando quadra…'
   await preparation
   if(!b.isConnected)return
   b.innerHTML=text;b.removeAttribute('aria-busy')
   if(b.disabled)return
  }
 }
 try{
 if(k==='home'&&inviteCode())history.replaceState(null,'',location.pathname+location.search)
 if(k==='capture')studio(labMove,moves[labMove],labUI)
 else if(k==='network')network()
 else if(k==='returnRoom')restoreLobby(savedLobby(false))
 else if(k==='local'||k==='coop')local(k==='coop')
 else if(['createRoom','joinRoom','ranking','find'].includes(k))connect(k)
 else if(k==='copyRoom')copyRoom()
 else if(k==='pickSide')tx({type:'pick',side:+b.dataset.side})
 else if(k==='beginPairs')tx({type:'begin',teams:JSON.parse(b.dataset.teams)})
 else if(k==='nextGame')tx({type:'next'})
 else if(k==='voteAgain'&&multi?.again&&!hold)tx({type:'rematch',rev:multi.again.rev,ready:!multi.again.ready[netId]})
 else if(k==='career')storyPage()
 else if(k.startsWith('story'))storyAction(k)
 else if(k==='circuit')season()
 else if(k==='compete')campaign()
 else if(k==='br'||k==='world')race(k==='world')
 else if(k==='training'||k.startsWith('skill'))training(+k.at(-1)||0)
 else if(k.startsWith('raise')){let a=career.duo[editorId].skills,i=+k.at(-1);if(career.stars>0&&a[i]<99){career.stars--;a[i]++;persist();training(editorId)}}
 else if(k==='partners')partners()
 else if(k.startsWith('hire'))buy(+k.at(-1))
 else if(k.startsWith('edit'))editor(+k.at(-1))
 else if(k==='rotate')spin+=PI*.5
 else if(k==='keep'){draft.name||='Atleta';career.duo[editorId]=draft;persist();editor(editorId);$('saved').textContent=saveOK?'Atleta salvo neste navegador.':'Armazenamento local indisponível.'}
 else if(k==='quick'){conf.cup=0;setup()}
 else if(k.startsWith('cup')&&k!=='cups'){conf.cup=+k.slice(3);setPlace([0,0,6,4,3][conf.cup]);setup()}
 else if(/^special[1234]$/.test(k)){labSpecial=+k.slice(-1);labMove=specialMoves[labSpecial];labTime=.44;labUI()}
 else if(k.startsWith('move')){labSpecial=0;labMove=+k.slice(4);labTime=.44;labUI()}
 else if(k==='slow'){slow=!slow;labUI()}
 else if(k==='angle')angle=(angle+1)%4
 else if(k==='start'||k==='retry'){stage=0;start()}
 else if(k==='advance'){stage++;start()}
 else ({home,cups,help:()=>help(),train:lab,exit:home,pause,resume,restart:start,instructions:()=>help(true)})[k]?.()
 }catch(err){console.error(err);panel('Erro ao iniciar','Maré Alta','<p>Verifique se a aceleração gráfica e o WebGL 2 estão habilitados. Abra o arquivo no Chrome ou Edge atualizado.</p>',button('home','Menu'))}
})
// Hold the same action through key-up even if the ball changed hands.
const heldCodes=new Map()
const setBindings=new Map([['KeyZ','KeyZ'],['KeyX','KeyC'],['KeyC','KeyV'],['KeyV','KeyE']])
addEventListener('keydown',e=>{
 let k=e.code
 if($('studio')||$('prefs')||$('choices')||$('memories'))return
 if(state==='film'&&k==='KeyM'){highlights[clipIdx].alt=!highlights[clipIdx].alt;return}
 if(state==='film'&&['Escape','Space','Enter'].includes(k)){e.preventDefault();clipIdx=k==='Escape'?highlights.length:clipIdx+1;clipPlay();return}
 if(k==='Tab'&&state==='play')e.preventDefault()
 if(k==='Escape'&&!e.repeat){if(state==='play')pause();else if(state==='paused')resume();else home();return}
 if(state!=='play'&&state!=='lab')return
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 const attacking=state==='play'?phase==='flight'&&hits===2:!e.shiftKey
 // V on the second touch still uses the internal KeyE command.
 if(state==='play'&&k==='KeyE'){keyboardInput();k='SharkBlock'}
 if(state==='play'&&k==='KeyZ'&&canCancelBlock(localBlock(),multi?.id||0))k='SharkCancel'
 if(state==='play'&&phase==='flight'&&hits===1&&setBindings.has(k))k=setBindings.get(k)
 else if(attacking&&attackBindings.has(k))k=attackBindings.get(k)
 else if(directionalKeys.includes(k)){
 const setFeint=state==='play'&&phase==='flight'&&hits===1&&k==='KeyY'
 const headDemo=state==='lab'&&e.shiftKey&&k==='KeyX'
 if(!setFeint&&!headDemo)return
 }
 heldCodes.set(e.code,k)
 if(state==='play'){
 if(k==='Space'||combos[k]||/^Key[WASDZXCVEFBTYQ]$/.test(k))keyboardInput()
 localKey(k,true);return
 }
 keys[k]=true
 if(state==='lab'){
 let n=k==='Space'?0:k==='KeyY'?EAGLE:gestureKeys[k]
 if(attacking&&(k==='KeyX'||k==='KeyB'||combos[k]&&(keys.KeyX||keys.KeyB))){
 const {h,v}=arrowVector(keys),key=k==='KeyB'||combos[k]&&keys.KeyB?'KeyB':'KeyX'
 // The training example attacks from the left.
 n=h||v?directedShot(key,h*2.7,-5.1+v*2.4,-1.6):key==='KeyX'?6:5
 }
 if(n===8&&labMove===8&&labTime<.91)n=12
 if(n!=null){labSpecial=0;labMove=n;labTime=.43;labUI()}return
 }
 })
function playKey(k){
 if(phase==='flight'&&hits===2&&flight?.armed&&k==='KeyT')return
 if(multi&&k==='KeyQ')return
 if(phase==='replay'){
 if(k==='KeyM')director.alt=!director.alt
 if(k==='Space'||k==='Enter'){director.restore(view,players);nextPoint()}
 return
 }
 if(k==='Tab'){statOpen=!statOpen;return}
 if(k==='KeyM'){director.alt=!director.alt;return}
 // The selector sends one command for each combination, even over a slow connection.
 if(comboShots.has(k)){
 if(phase!=='flight'||hits!==2||!controlled(active))return
 hitKey(comboShots.get(k))
 if(shot!==comboShots.get(k))return
 }
 readTrick(k)
 if(k==='Space')hitKey(0)
 if(gestureKeys[k])hitKey(gestureKeys[k])
 if(combos[k]&&phase==='flight'&&hits===2&&controlled(active))steerArrows(k,0)
 if(k==='KeyE')hitKey(-1)
 if((k==='Space'||aimKey(k))&&phase==='flight'&&controlled(active)&&queued&&jump(shot)){
 flight.heldKey=k;flight.releasedAt=null
 flight.arrowAim=false;flight.downAt=null
 if(hits===2&&directionalKeys.includes(k))steerArrows(k,0)
 }
 if(k==='KeyQ'&&!multi&&!conf.mode&&phase==='flight'){
 if(turn)select^=1
 else if(!hits){if(flight.defended||flight.beat?.delta!=null)return;active^=1;select=active;prepareTouch();setupBeat()}
 }
}
addEventListener('keyup',e=>{
 const k=heldCodes.get(e.code)
 if(!k)return
 heldCodes.delete(e.code)
 if(state==='play')localKey(k,false);else keys[k]=false
})
addEventListener('blur',()=>{heldCodes.clear();keys={};if(multi?.online){for(const k of ['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space',...directionalKeys])localKey(k,false)}else if(state==='play')pause()})
// Only the assigned receiver can time a touch. Show the same target while
// the other team prepares the return, including serves and second-ball attacks.
function syncTouch(){
 if(state!=='play'||hold||phase==='replay'||phase==='point'||usingPad()||(multi&&!multi.online))return touch.off()
 const mine=multi?.online?multi.order[active]===multi.id:controlled(active)
 if(!mine){
 const block=localBlock()
 if(block&&!block[3])return touch.show('block',block[4])
 const defending=sign(active)!==viewerSide()||(phase==='flight'&&hits===0)
 return touch.show(defending?'cover':'move')
 }
 if(phase==='ready'||phase==='kick')return touch.show('serve')
 if(!hits)return touch.show('receive')
 if(hits===1)return touch.show('set')
 touch.show('attack',flight?.eligible?(flight.armed?2:1):0)
}
let last=performance.now()
function frame(t){
 let elapsed=(t-last)/1000,dt=min(.085,elapsed);last=t
 gamepads()
 if(hold||$('prefs')&&!multi?.online){requestAnimationFrame(frame);return}
 if(view&&['play','edit','lab','film'].includes(state))view.gfx.tick(elapsed,!!multi?.online,state!=='play'||phase==='point'||phase==='ready')
 if(state==='play'&&!multi?.guest&&phase==='flight'&&footAttack(shot)&&flight.timeTo(height(shot))-flight.age<.33&&queued&&!flight.miss)dt*=.85
 if(state==='play'&&multi?.guest)guestFrame(performance.now()+min(16,dt*500),dt)
 else if(state==='play'){
 // Avoid a spurious fourth step at 30 fps from floating-point residue.
 for(let rem=dt;rem>1e-9&&state==='play';rem-=1/90)run(min(1/90,rem),rem<=1/90+1e-9,max(0,rem-1/90))
 if(state==='play')render(dt,t)
 }else if(state==='lab'&&!$('studio'))showMove(dt)
 else if(state==='edit')fitting(dt)
 else if(state==='film'){let c=highlights[clipIdx];if(c.step(dt))c.show(view,players,dt);else{clipIdx++;clipPlay()}}
 syncTouch()
 requestAnimationFrame(frame)
}
import {events,pairs,attrs,player,clean,loadCareer,save,reward} from './season.js'
import {places,siteId} from './sites.js'
let entrance=[],career=loadCareer(),careerMode=false,editorId=0,draft,spin=0,saveOK=true
let multi=null,socket=null,highlights=[],clipIdx=0,teamStats,report,statOpen=false
const homeNames=()=>ath.slice(0,2).join(' / ')
const labels=()=>(fixture?.team||career.duo).map(p=>p.alias||p.name)
const event=()=>events[career.event]
const persist=()=>{saveOK=save(career)}
const selectList=(id,title,list,current)=>'<label>'+title+'<select id="'+id+'">'+Object.entries(list).map(([i,v])=>'<option value="'+i+'" '+(+i===current?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
function setPlace(site){
 conf.site=siteId(site);conf.night=+(conf.site===4)
}
function identity(){
 let names=multi?multi.names:labels().concat(rival().split(' / '))
 ath.splice(0,ath.length,...names)
 view.people.forEach((p,i)=>{
 if(i<2&&(!multi||!multi.online))p.customize((fixture?.team||career.duo)[i])
 else {if(i<2)p.customize({...player(i),name:names[i]});p.rename(names[i])}
 })
}
function editor(id=0){
 init();editorId=id;draft=structuredClone(career.duo[id]);spin=.32
 state='edit';hud.hidden=true;back.hidden=true;layer.className='edit';toolbox()
 view.venue(0,'Maré Alta',false,2)
 view.marker.visible=view.aim.visible=view.target.visible=view.mound.visible=view.ball.visible=false
 view.people.forEach((p,j)=>{p.root.visible=id===j;p.root.position.set(0,0,4)})
 view.people[id].customize(draft)
 let inputs=[['build','Porte',['Atlético','Leve','Forte']],['tone','Pele',['Bronze','Castanha','Clara','Escura','Dourada']],['curls','Corte',['Baixo','Cacheado']],['color','Cabelo',['Preto','Castanho','Loiro','Prata']],['beard','Barba',['Rosto liso','Curta']],['ink','Tatuagem',['Sem','Faixas']],['gear','Acessório',['Sem','Óculos','Munhequeira']],['kit','Cores',['Maré','Cobalto','Coral','Violeta','Verde','Ouro']],['suit','Uniforme',['Bermuda','Short curto','Sunga']],['left','Pé de ataque',['Direito','Esquerdo']],['cheer','Comemoração',['Braços ao alto','Um braço','Punhos fechados']]]
 layer.innerHTML='<section class="panel editBox"><div class="meta">Vestiário &nbsp; / &nbsp; Nº '+(id+1)+'</div><h2>Minha dupla</h2><div class="row">'+labels().map((n,i)=>button('edit'+i,n,i===id?'primary':'')).join('')+'</div><div class="opts fields">'+['name','alias'].map((k,i)=>'<label>'+(i?'Apelido':'Nome')+'<input id="ed'+k+'" maxlength="14" value="'+draft[k]+'"></label>').join('')+'<label>Altura em cm<input id="edcm" type="number" value="'+draft.cm+'" min="160" max="205"></label>'+inputs.map(([k,n,v])=>selectList('ed'+k,n,v,draft[k])).join('')+'</div><div class="row">'+button('rotate','Girar')+button('home','Voltar')+button('keep','Salvar','primary')+'</div><p id="saved">Salve antes de trocar de atleta.</p></section>'
 decorateChoices(layer)
}
document.addEventListener('input',e=>{
 if(state!=='edit'||!e.target.id.startsWith('ed'))return
 let k=e.target.id.slice(2),v=e.target.value
 draft[k]=k==='alias'||k==='name'?clean(v):k==='cm'?bound(+v,160,205):+v
 view.people[editorId].customize(draft)
})
function fitting(dt){
 let p=view.people[editorId];p.root.rotation.set(0,spin,0)
 p.pose(performance.now()*.001,0,0,-1,5,.15)
 let cam=view.cam;cam.fov=39;cam.updateProjectionMatrix()
 cam.position.set(0,1.17,cam.aspect<.85?10.65:7.74);cam.lookAt(0,1,4);if(cam.aspect<.85)cam.translateY(-1.04);else cam.translateX(-.49*cam.aspect)
 view.draw(dt)
}
function standings(world=false){
 const table=pairs.map((p,i)=>[p,Math.round((world?2680:5280)*(1-i/16)**2)])
 if(world)table.push(['Costa Azul • POR',2420],['Sunset • EUA',1850],['Riviera • ITA',1240])
 table.push([labels().join(' / '),world?career.world:career.points,true])
 return table.sort((a,b)=>b[1]-a[1])
}
function race(world=false){
 panel(world?'Internacional':'Brasil','Ranking da carreira • Simulação', '<div class="list">'+standings(world).map(([n,pts,us],i)=>'<div class="'+(us?'mine':'')+'"><b>'+(i+1)+'º</b> '+n+'<strong>'+pts+'</strong></div>').join('')+'</div><p>Parcerias da temporada 2026. Pontos e times internacionais fictícios.</p>',button('circuit','Carreira')+button(world?'br':'world',world?'Brasil':'Internacional'))
}
import {initial,scene,loadStory,saveStory,playStory,storyTeam,chapters,attributes,partners as storyPartners,guests,epilogues,difficulties,endings} from './jornada.js'
import {illustrate,openAlbum} from './album.js'
let journey=loadStory(),fixture=null,storySaved=true,storyReel=null,returnFromReel=false
function leaveFixture(){
 if(!fixture)return
 Object.assign(conf,fixture.before)
 fixture=null;stage=0
}
function storyStats(){
 return '<div class="storyStats">'+attributes.map((name,i)=>{
 const v=journey.stats[i]
 return '<div><span>'+name+'</span><b>'+v+'</b><i style="--value:'+v+'%"></i></div>'
 }).join('')+'</div>'
}
function storyWarning(){
 return storySaved?'':'<p role="alert">O navegador bloqueou o salvamento. Se você fechar a página, perderá o progresso desta sessão.</p>'
}
function messageCard(n){
 if(!n.quote)return ''
 return '<aside class="storyMessage"><span aria-hidden="true">'+n.who.slice(0,1)+'</span><div><b>'+n.who+'</b><q>'+n.quote+'</q></div></aside>'
}
function storyPage(){
 leaveFixture()
 const s=journey,n=scene(s),end=n.type==='end',game=n.type==='match',hero=labels()[0]
 const results=s.games?s.wins+(s.wins===1?' vitória em ':' vitórias em ')+s.games+(s.games===1?' jogo':' jogos'):'Início da carreira'
 const banner='<div class="storyIdentity"><b>'+hero+' <span>/</span> '+n.age+' anos</b><span>'+results+'</span></div>'
 const track='<div class="storyTrack" aria-hidden="true">'+chapters.slice(0,-1).map((_,i)=>'<i class="'+(i<n.chapter?'reached':'')+'"></i>').join('')+'</div>'
 const mate=n.guest||s.partner
 const profile=n.guest?guests[mate]:storyPartners[mate]
 const status='<div class="storyMate">'+icon('team')+'<span>'+(n.guest?'Convidado':'Dupla com')+' <b>'+mate+'</b> · '+profile.role+'</span></div>'
 let main=''
 if(game){
 const d=difficulties[n.level]
 const live=n.startScore?.some(Boolean)
 const challenge=live?'<div class="storyChallenge"><span>Jogo em andamento</span><b>'+n.startScore.join(' × ')+'</b><span>'+(n.server?'Saque rival':'Seu saque')+'</span></div>':''
 main='<section class="storyMatch"><div>'+icon('pin')+places[n.site]+'</div><h3>'+hero+' / '+mate+' <em>×</em> '+n.foe+'</h3>'+challenge+'<div class="storyLevel">'+
 '<b aria-hidden="true">'+difficulties.map((_,i)=>'<i class="'+(i<=n.level?'reached':'')+'"></i>').join('')+'</b>'+d.name+' · Até '+n.points+' pontos</div>'+
 button('storyMatch',live?'Assumir a partida':'Entrar em quadra','play')+'</section>'
 }else if(end){
 const awards=[['amador','Copa Amadora'],['litoral','Copa do Litoral'],['estacao','Estação Open'],['brasil','Brasil Open'],['tafc','TAFC'],['miami','Masters de Miami'],['comunidade','Copa da Barra'],['mestres','Desafio dos mestres'],['bronze','Bronze mundial'],['final','Ouro mundial']].filter(([id])=>s.flags[id]).map(a=>a[1])
 if(s.flags.final===false)awards.push('Prata mundial')
 const collection=n.credits?epilogues:endings
 const total=Object.keys(collection)
 const discovered=total.filter(id=>s.unlocked.includes(id)).length
 const medal=n.credits?'Carreira · '+endings[s.flags.fim][0]:awards.join(' · ')
 main='<div class="storyEnd"><strong>'+discovered+' de '+total.length+(n.credits?' epílogos descobertos':' finais descobertos')+'</strong>'+(medal?'<p>'+medal+'</p>':'')+
 (n.credits?'':button('storyEncore','Cinco anos depois','play'))+button('storyReset','Nova história',n.credits?'play':'storyAgain')+'</div>'
 }else{
 main='<div class="storyChoices">'+n.options.map((opt,i)=>{
 const impact=opt.impact.map((v,j)=>{
 const gain=bound(s.stats[j]+v,0,100)-s.stats[j]
 return gain?'<span class="'+(gain>0?'gain':'loss')+'">'+(gain>0?'+':'')+gain+' '+attributes[j]+'</span>':''
 }).join('')
 return button('storyPick'+i,'<b>'+opt.label+'</b><small>'+opt.note+'</small><div>'+impact+'</div>')
 }).join('')+'</div>'
 }
 const meta=end?(n.credits?'Fim da história':'Fim de carreira'):n.chapter===chapters.length?'Epílogo · '+chapters.at(-1):'Carreira · '+String(n.chapter).padStart(2,'0')+' / '+(chapters.length-1)+' · '+chapters[n.chapter-1]
 const recent=storyReel&&highlights===storyReel.clips&&highlights.length?
 button('storyClips','▶ Seus lances · '+storyReel.title,'personalReel'):''
 panel(n.title,meta,banner+track+status+storyStats()+'<p class="storyText">'+n.text+'</p>'+messageCard(n)+recent+main+storyWarning(),
 button('home','Menu')+button('storyLog','Diário')+button('storyAlbum','Álbum da Bia')+button('circuit','Circuito clássico'))
 const pane=layer.querySelector('.panel')
 pane.classList.add('storyPane')
 illustrate(pane,s)
}
function storyLog(){
 const s=journey
 const list=s.record.slice().reverse().map(r=>'<li><small>'+r.age+' anos · '+r.title+'</small><b>'+r.label+'</b>'+(r.quote?'<details><summary>Mensagem de '+r.who.split(' · ')[0]+'</summary>'+messageCard(r)+'</details>':'')+'</li>').join('')
 const discoveries=(catalog,title)=>{
 const names=Object.keys(catalog).filter(id=>s.unlocked.includes(id)).map(id=>catalog[id][0])
 return '<details class="lan chapter"><summary>'+title+' · '+names.length+' / '+Object.keys(catalog).length+'</summary><p>'+(names.join('<br>')||'Continue a história para descobrir.')+'</p></details>'
 }
 panel('Diário de carreira',labels()[0]+' · '+s.games+(s.games===1?' partida':' partidas'),
 '<p>Técnica melhora a precisão e a força dos ataques. Energia ajuda na corrida, na impulsão e na defesa. Sintonia melhora a recepção e o levantamento. Laços influenciam seu futuro fora da quadra.</p>'+
 '<p class="sm">As decisões e os placares finais ficam neste navegador. Se sair no meio de uma partida, você volta ao início dela. O Circuito clássico tem progresso separado.</p>'+
 discoveries(endings,'Finais descobertos')+discoveries(epilogues,'Epílogos descobertos')+
 (list?'<ol class="storyLog">'+list+'</ol>':'<p>Suas escolhas vão aparecer aqui.</p>')+storyWarning(),
 button('career','Voltar','primary')+button('storyAlbum','Álbum da Bia')+(list?button('storyReset','Recomeçar história'):''))
}
function storyAction(k){
 if(k==='storyAlbum'||k==='storyWatch')return openAlbum(journey,k==='storyWatch')
 if(k==='storyClips'&&highlights.length&&highlights===storyReel?.clips){
 returnFromReel=true;clipIdx=0;return clipPlay()
 }
 if(k==='storyBack'){
 if(careerBefore)Object.assign(conf,careerBefore)
 careerBefore=null;careerMode=false;return storyPage()
 }
 if(k==='storyLog')return storyLog()
 if(k==='storyEncore'&&playStory(journey,'epilogue')){storySaved=saveStory(journey);return storyPage()}
 if(k==='storyReset')return panel('Recomeçar?','Carreira','<p>Você volta aos 16 anos e apaga as escolhas e partidas desta história. Os finais e epílogos descobertos, o atleta e o Circuito clássico ficam salvos.</p>',button('career','Cancelar')+button('storyErase','Recomeçar','primary'))
 if(k==='storyErase'){
 const unlocked=journey.unlocked
 journey=initial();journey.unlocked=unlocked;storyReel=null
 storySaved=saveStory(journey);return storyPage()
 }
 const n=scene(journey)
 if(k.startsWith('storyPick')&&n.type==='choice'){
 if(playStory(journey,+k.slice(9)))storySaved=saveStory(journey)
 return storyPage()
 }
 if(k==='storyMatch'&&n.type==='match'){
 const profile=difficulties[n.level]
 // The last match in Dubai has faster recovery than the semifinal, without changing human timing.
 const difficulty=journey.id==='final'?{...profile,speed:profile.speed+.12,miss:profile.miss*.94}:profile
 fixture={node:n,team:storyTeam(journey,career.duo[0],n.guest),difficulty,before:{...conf}}
 stage=0;setPlace(n.site)
 Object.assign(conf,{cup:0,points:n.points,mode:0,level:difficulty.level})
 start()
 }
}
function storyResult(){
 if(!fixture.complete&&playStory(journey,score)){
 storyReel={title:fixture.node.title,clips:highlights}
 fixture.complete=true;storySaved=saveStory(journey)
 }
 const next=scene(journey)
 return (storySaved?'':'Progresso não salvo. ')+(next.type==='end'?'Chegou a hora de conhecer seu final.':'A seguir · '+next.title)
}

let careerBefore=null
function season(){
 if(!careerMode)careerBefore={...conf}
 careerMode=true
 const [name,site,cup,prize]=event(),r=career
 panel('Circuito clássico','Temporada '+r.season+' • '+r.won+' títulos • '+r.played+' partidas','<div class="bill" style="--bg:url('+pictures[+(site===4)]+')"><div class="meta">Etapa '+(r.event+1)+' de 8 &nbsp; / &nbsp; '+(cup?rounds[r.round]:'Final')+'</div><h3>'+name+'</h3>'+places[site]+' &nbsp; • &nbsp; '+labels().join(' / ')+' × '+careerRival()+'</div><div class="row metrics">'+['R$ '+r.coins,r.stars+' treino',standings().findIndex(a=>a[2])+1+'º Brasil',r.won>=5?'Onda Pro':r.won>=2?'Sol Sports':'Sem patrocínio'].map(x=>'<b>'+x+'</b>').join('')+'</div><div class="row">'+button('training','Treinar')+button('br','Rankings')+button('partners','Parceiros')+'</div><p class="sm">Ganhe o torneio para avançar. Derrota reinicia a etapa. Patrocínios aos 2 e 5 títulos. Prêmio pela final de R$ '+prize*3+'.</p>'+r.log.slice(0,2).map(([n,w,m,p])=>'<p class="sm">'+n+' · '+(w?'Vitória':'Derrota')+' · R$ '+m+' · +'+p+' pts</p>').join('')+(!saveOK?'<p>O navegador bloqueou o salvamento local.</p>':''),button('storyBack','História')+button('compete','Disputar etapa','play'))
}
function careerRival(){return pairs[[[15],[14],[13],[12,10,1],[11,8,5],[9,6,2],[4],[7,3,0]][career.event][career.round]]}
function training(id=0){
 editorId=id
 panel('Treinamento',career.stars+' pontos disponíveis','<div class="row">'+labels().map((n,i)=>button('skill'+i,n,id===i?'primary':'')).join('')+'</div><div class="list">'+attrs.map((a,i)=>'<div>'+a+'<meter min="60" max="99" value="'+career.duo[id].skills[i]+'"></meter><b>'+career.duo[id].skills[i]+'</b>'+button('raise'+i,'+ 1')+'</div>').join('')+'</div><p>O treino vale para a carreira. Limite de 99 por atributo.</p>',button('circuit','Voltar'))
}
function partners(){
 panel('Parceiros','Mercado • R$ '+career.coins,'<p>Trocar o parceiro substitui o segundo atleta. Cada um conserva seus treinos.</p><div class="list">'+['Original','Bento • Defesa','Gael • Shark','Luan • Levantamento'].map((n,i)=>'<div>'+n+button('hire'+i,i===career.partner?'Na dupla':career.bench?.[i]?'Voltar':'R$ '+i*180)+'</div>').join('')+'</div>',button('circuit','Voltar'))
}
function buy(i){
 if(career.partner===i)return
 const b=career.bench??={};let price=b[i]?0:i*180
 if(career.coins<price)return
 career.coins-=price;b[career.partner]=career.duo[1]
 let p=b[i]||player(1)
 if(!b[i]){p.name=['Davi','Bento','Gael','Luan'][i];p.tone=i;p.skills[[0,6,3,1][i]]=92;p.curls=i%2}
 career.duo[1]=p;career.partner=i;persist();partners()
}
function skill(i,n){return (fixture||careerMode)&&i<2?((fixture?.team||career.duo)[i].skills[n]-80)/19:0}
function campaign(){
 const [,site,cup]=event()
 conf.cup=cup;stage=career.round;setPlace(site);conf.level=min(2,Math.floor(career.event/3));conf.points=career.event<3?7:18
 start()
}
function readTrick(k){
 if(k!=='KeyY'||phase!=='flight'||!controlled(active)||hits===0||flight.beat?.delta!=null)return
 if(hits===2){hitKey(EAGLE);return}
 hitKey(-1)
 if(!queued)return
 flight.decoy=-Math.sign(aimX||players[active].pos.x||1)
 flight.trick=flash=tricks.KeyY;flashUntil=now+.62
}
function numbers(){
 return ['Recepções','Levantamentos','Ataques','Bloqueios','Simulações'].map((n,i)=>'<div><b>'+teamStats[0][i]+'</b> &nbsp; '+n+' &nbsp; <b>'+teamStats[1][i]+'</b></div>').join('')
}
function keepClip(){
 if(multi||!director.last||director.frames.length<10)return
 const clip=new Director()
 clip.alt=highlights.length%2===0;clip.frames=director.frames.slice();clip.last={...director.last};clip.at=now;clip.index=rallyLength
 if(clip.begin(view,players,now)){
 highlights.push(clip);highlights.sort((a,b)=>b.index-a.index);highlights.length=min(3,highlights.length)
 }
}
function clipPlay(){
 const c=highlights[clipIdx]
 if(!c&&returnFromReel){
 returnFromReel=false;$('cinema').hidden=true;storyPage();return
 }
 if(!c){layer.innerHTML=report;state='result';$('cinema').hidden=true;toolbox();return}
 clearUI('film');$('tip').hidden=$('bar').hidden=$('board').hidden=true
 $('cinema').hidden=false;$('lance').textContent=(c.last.block==='shark'?'Bloqueio Shark':specialNames[c.last.special]||(c.last.lob?'Lob':moves[c.last.n]))+' · '+(clipIdx+1)+' / '+highlights.length
 c.begin(view,players,c.at)
}
function result(){
 state='result';$('live').hidden=$('point').hidden=$('tip').hidden=$('bar').hidden=true
 if(multi?.online){netFinish();return}
 const win=!lastWinner,advance=win&&conf.cup&&stage<2
 let foe=rival(),title=titleOfMatch(),bonus=''
 if(fixture)bonus=storyResult()
 else if(careerMode){bonus=reward(career,win);persist()}
 panel(multi?(win?homeNames():foe)+' venceu':win?(advance?'Classificação!':conf.cup?'Campeões!':'Vitória!'):'Fim de partida',title+' • '+(conf.cup?rounds[stage]:'Resultado'),'<p>'+homeNames()+' &nbsp; <strong>'+matchScores.join(' &nbsp; • &nbsp; ')+'</strong> &nbsp; '+foe+'</p><div class="metrics">'+numbers()+'</div><p>'+bonus+'</p>'+(highlights.length?button('clips','▶ Melhores momentos'):''),
 button('home','Menu')+(fixture?button('career','Continuar história','play'):careerMode?button('circuit','Carreira','play'):button(advance?'advance':'retry',advance?'Avançar':conf.cup?'Recomeçar copa':'Revanche','play')),false)
 report=layer.innerHTML
}
const second={KeyN:'SharkBlock',ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',Enter:'Space',KeyU:'KeyZ',KeyI:'KeyC',KeyO:'KeyV',KeyJ:'KeyX',KeyK:'KeyB',KeyP:'KeyE',KeyL:'KeyY',KeyH:'KeyT'}
const axes={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'}
import {session,pack,unpack,invite,inviteCode,savedLobby,PoseStream} from './online.js'
let sent=0,netId=0,netCup=false,hold=false,roomCode='',nickname='',ping=0
function restoreLobby(saved){
 if(!saved||socket)return
 hold=false;ping=0
 panel('Voltando à sala '+saved.code,'Multijogador','<p>Recuperando sua vaga…</p>',button('home','Cancelar'))
 socket=session({type:'resume',code:saved.code,token:saved.token},onNet)
}
function pointsSelector(id,points=7){
 return '<label'+(id!=='netPoints'?' class="pairWith"':'')+'>Pontuação<select id="'+id+'">'+
 [7,18].map(n=>'<option value="'+n+'"'+(points===n?' selected':'')+'>'+n+' pontos</option>').join('')+'</select></label>'
}
function lobbyPoints(m){
 const points=roomPoints(m.points)
 return netId===0&&!m.auto?pointsSelector('netRoomPoints',points):'<p id="roomPoints" class="sm" role="status">Até <strong>'+points+' pontos</strong> · Dois de vantagem</p>'
}
function openInvite(code,error=''){
 const saved=savedLobby(false)
 panel('Sala privada','Maré Alta · Convite',
 '<div id="inviteEntry"><div class="inviteCode">Sala <b>'+code+'</b></div>'+
 '<input type="hidden" hidden id="netCode" value="'+code+'">'+
 '<label for="netNick">Seu nome</label><input id="netNick" placeholder="Como quer aparecer no jogo?" maxlength="14" autocomplete="nickname" enterkeyhint="go" autocapitalize="words" spellcheck="false" aria-describedby="netMsg">'+
 '<p id="netMsg" role="status"></p>'+button('joinRoom','Entrar na sala','primary')+
 (saved?.code===code?button('returnRoom','Recuperar minha vaga'):'')+
 '<small>Seu nome e o placar podem aparecer no ranking.</small></div>',button('home','Voltar ao início'))
 const field=$('netNick'),join=layer.querySelector('[data-do="joinRoom"]')
 field.value=nickname
 $('netMsg').textContent=error
 const validate=()=>{join.disabled=!clean(field.value)}
 field.oninput=()=>{validate();$('netMsg').textContent=''}
 field.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){e.preventDefault();validate();if(!join.disabled)join.click()}
 }
 validate()
 if(error){field.focus();field.select()}
}
function network(){
 const can=location.protocol.startsWith('http')
 const code=inviteCode(),saved=can&&savedLobby(false)
 const nick=nickname||(labels()[0]==='Caio'?'Caio '+(1000+Math.floor(random()*9000)):labels()[0])
 panel('Multijogador','Maré Alta',
 (saved&&(!code||saved.code===code)?button('returnRoom','Voltar à sala '+saved.code,'primary'):'')+
 (can?'<div class="netGrid"><div><h3>'+icon('online')+'Duelo rápido</h3><label>Seu apelido<input id="netNick" maxlength="14" value="'+clean(nick)+'"></label>'+button('find','Buscar adversário','primary')+'<p>Cada pessoa controla uma dupla. Vence quem chegar a sete com dois de vantagem.</p></div><div><h3>'+icon('team')+'Sala privada</h3>'+selectList('netMode','Formato',['Duelo • 2 pessoas','2 × 2 • 4 pessoas','Torneio • 4 pessoas'],0)+selectList('netSite','Quadra',places,conf.site)+pointsSelector('netPoints')+button('createRoom','Criar sala')+'</div></div><div class="row join"><input id="netCode" aria-label="Código da sala" maxlength="8" placeholder="Código da sala" value="'+code+'">'+button('joinRoom','Entrar',code?'primary':'')+button('ranking','Ranking')+'</div><p class="sm" role="status" id="netMsg">'+(code?'Convite recebido. Use um apelido diferente do anfitrião.':location.hostname==='127.0.0.1'||location.hostname==='localhost'?'Servidor local • o link deste computador só funciona aqui.':'Use um apelido público. O placar e os apelidos podem aparecer no ranking.')+'</p>':'<p>Para jogar em rede, abra o endereço do servidor.</p>')+
 '<details class="lan"><summary>Jogar no mesmo aparelho</summary><div class="row">'+button('local','Duelo local')+button('coop','Dupla contra CPU')+'</div><p class="sm">J1 usa WASD, Espaço e F. Usa Z X C V no segundo e no terceiro toque. J2 usa setas, Enter e N. Levanta com U I O e ataca com J K H L. No cooperativo, cada um controla um atleta. Também é possível jogar com dois controles ou um controle e o teclado de J2.</p></details>',
 button('home','Voltar'))
 if(!can)$('layer').querySelector('details').open=true
}
function pairLobby(m){
 const names=m.names.map(clean),teams=m.teams,mine=teams[netId],host=netId===0,full=names.length===4
 const away=m.away||[],ready=full&&!away.length&&!teams.includes(-1)
 const label=i=>names[i]+(i===netId?' <small>Você</small>':away.includes(i)?' <small>Voltando</small>':'')
 const card=side=>{
 const ids=names.map((_,i)=>i).filter(i=>teams[i]===side)
 const joined=mine===side,locked=!joined&&ids.length===2
 const name='Dupla '+(side?'B':'A')
 const slot=i=>ids[i]==null?'<span class="vacant">Vaga livre</span>':'<span>'+label(ids[i])+'</span>'
 return '<div class="side '+(side?'blue':'lime')+(joined?' chosen':'')+'"><header>'+name+'<b>'+ids.length+'/2</b></header>'+slot(0)+slot(1)+
 '<button data-do="pickSide" data-side="'+(joined?-1:side)+'" aria-label="'+(joined?'Sair da ':'Entrar na ')+name+'"'+(locked?' disabled':'')+'>'+(joined?'Liberar vaga':locked?'Completa':'Entrar')+'</button></div>'
 }
 const waiting=names.filter((_,i)=>teams[i]===-1)
 const hint=away.length?'Aguardando o retorno de '+away.map(i=>names[i]).join(' · '):ready?(host?'Confira as duplas e inicie a partida.':'Duplas formadas. Aguarde o anfitrião iniciar.'):waiting.length?'Sem dupla · '+waiting.join(' · '):'Aguardando os demais jogadores.'
 const partner=!ready?-1:teams.findIndex((s,i)=>i!==netId&&s===mine)
 const arrange=host&&full?'<label class="pairWith">Jogar com<select id="netPartner"><option value="" disabled'+(partner<0?' selected':'')+'>Escolha seu parceiro</option>'+names.map((n,i)=>i?'<option value="'+i+'"'+(i===partner?' selected':'')+'>'+n+'</option>':'').join('')+'</select></label>':''
 const share=full?'':'<div class="row join"><input readonly id="inviteLink" aria-label="Link do convite" value="'+invite(m.code)+'">'+button('copyRoom','Copiar link','primary')+'</div><span id="copied" role="status"></span>'
 const start=host?'<button class="primary" data-do="beginPairs" data-teams="'+JSON.stringify(teams)+'"'+(ready?'':' disabled')+'>Iniciar partida</button>':''
 panel('Sala '+m.code,'2 × 2 &nbsp; / &nbsp; '+(names.length-away.length)+' de 4 conectados',lobbyPoints(m)+share+
 '<div class="pairGrid">'+card(0)+card(1)+'</div><p id="pairNotice" role="status">'+hint+'</p>'+arrange+
 (host&&full?'<div class="pairHelp">Ao escolher seu parceiro, os outros dois formam a outra dupla.</div>':''),button('home','Sair')+start)
 layer.querySelector('.panel').classList.add('pairRoom')
}
function vacancyPanel(m){
 const free=m.names.filter(n=>!n).length
 const away=(m.away||[]).map(i=>clean(m.names[i])).join(' · ')
 const card=side=>{
 const ids=[...new Set(m.order.slice(2*side,2*side+2))]
 return '<div class="side '+(side?'blue':'lime')+'"><header>Dupla '+(side?'B':'A')+'</header>'+ids.map(i=>m.names[i]?'<span>'+clean(m.names[i])+(i===netId?' <small>Você</small>':'')+'</span>':'<span class="openSeat">Vaga aberta</span>').join('')+'</div>'
 }
 const note=m.playing?'A partida volta no saque com o placar mantido.':m.more?'O torneio continua na próxima rodada.':'A revanche fica disponível quando a sala estiver completa.'
 const share=free?'<p>Convide alguém pelo mesmo link ou código.</p><div class="row join"><input readonly id="inviteLink" aria-label="Link do convite" value="'+invite(m.code)+'">'+button('copyRoom','Copiar link','primary')+'</div><span id="copied" role="status"></span>':'<p>Aguardando o retorno de '+(away||'outros jogadores')+'.</p>'
 panel('Sala '+m.code,(m.playing?'Partida pausada':'Último placar')+' &nbsp; / &nbsp; '+m.score.join(' × ')+' · Até '+roomPoints(m.points),
 '<div class="pairGrid" id="vacancies">'+card(0)+card(1)+'</div>'+share+'<p class="sm">'+note+'</p>'+
 '<div class="pairHelp">Anfitrião · '+clean(m.names[0])+(netId===0?' (você)':'')+'</div>',button('home','Sair'))
 layer.querySelector('.panel').classList.add('pairRoom')
}
function rematchPanel(m){
 const names=m.names.map(clean),duel=names.length===2
 const previous=side=>[...new Set(m.lineup.slice(2*side,2*side+2))].map(clean).join(' / ')
 const scoreline='<div class="finalScore"><span>'+previous(0)+'</span><b>'+m.score.join(' × ')+'</b><span>'+previous(1)+'</span></div>'
 const points=tableRows(m.table)+'<p class="sm">Vitória vale 100 pontos mais o saldo da partida.</p>'
 const results=netCup?points:'<details><summary>Pontos da partida</summary>'+points+'</details>'
 const choose=netId===0&&!duel?'<label class="pairWith">Trocar duplas<select id="netRematchPartner" aria-label="Escolha seu parceiro para a revanche">'+names.map((n,i)=>i?'<option value="'+i+'">Com '+n+'</option>':'').join('')+'</select></label>':''
 const target=netId===0?pointsSelector('netAgainPoints',roomPoints(m.again.points??m.points)):'<p class="sm" id="againPoints"></p>'
 const next='<section id="again"><div class="againTitle"><b>'+(netCup?'Novo torneio':'Revanche')+'</b><span id="againCount"></span></div><div id="againGrid"></div>'+target+choose+'<p id="againHint" role="status"></p></section>'
 panel(netCup?'Resultado do torneio':'Fim de partida','Sala '+roomCode,scoreline+results+'<p class="sm" id="rankSaved"></p>'+next,button('home','Sair')+button('voteAgain','Revanche','primary'))
 layer.querySelector('.panel').classList.add('pairRoom','rematchRoom')
 multi.roster=names
 updateRematch(m.again)
}
function updateRematch(again,changed=false){
 if(!$('againGrid'))return
 const {order,ready}=again,names=multi.roster,accepted=ready[netId]
 multi.again=again
 const points=roomPoints(again.points),field=$('netAgainPoints')
 if(field){
 field.value=points
 field.parentElement.setAttribute('aria-label','Pontuação, '+points+' pontos')
 }else $('againPoints').textContent=(netCup?'Novo torneio':'Revanche')+' · Até '+points+' pontos'
 const side=n=>'<div class="side '+(n?'blue':'lime')+'"><header>Dupla '+(n?'B':'A')+'</header>'+
 [...new Set(order.slice(n*2,n*2+2))].map(i=>'<span class="'+(ready[i]?'confirmed':'')+'">'+names[i]+(i===netId?' <small>Você</small>':'')+(ready[i]?'<b aria-label="Confirmado">✓</b>':'')+'</span>').join('')+'</div>'
 $('againGrid').innerHTML=side(0)+side(1)
 $('againCount').textContent=ready.filter(Boolean).length+' de '+names.length+' confirmados'
 const partner=$('netRematchPartner')
 if(partner){
 partner.value=order[order.indexOf(0)^1]
 partner.parentElement.setAttribute('aria-label',partner.getAttribute('aria-label')+', '+partner.selectedOptions[0]?.text)
 }
 const vote=layer.querySelector('[data-do="voteAgain"]')
 vote.textContent=accepted?'Cancelar confirmação':'Revanche'
 vote.classList.toggle('primary',!accepted)
 const hint=accepted?'Aguardando '+names.filter((_,i)=>!ready[i]).join(', ')+'.':changed==='points'?'Pontuação alterada para '+points+' pontos. Confirmem novamente.':changed?'Duplas alteradas. Confirme a nova formação.':netCup?'Todos confirmam para iniciar três novas rodadas com rodízio.':'A revanche começa quando todos confirmarem.'
 $('againHint').textContent=hint
}
function netExit(text){
 home()
 panel('Sala encerrada','Multijogador','<p>'+text+'</p>',button('network','Voltar','primary'))
}
async function copyRoom(){
 const field=$('inviteLink')
 try{await navigator.clipboard.writeText(field.value);if($('copied'))$('copied').textContent=state==='menu'?'Link copiado. Volte em até 10 minutos para manter sua vaga.':'Link copiado.'}
 catch{if(field.isConnected){field.select();$('copied').textContent='Copie o link selecionado.'}}
}
function tx(m){socket?.send(m)}
function tableRows(rows){return '<div class="list">'+rows.map(([nick,pts],i)=>'<div>'+(i+1)+'º &nbsp; '+clean(nick)+'<strong>'+Number(pts)+'</strong></div>').join('')+'</div>'}
async function connect(action){
 const msg=$('netMsg')
 if(!msg)return
 if(action==='ranking'){
 msg.textContent='Carregando classificação…'
 try{
 const r=await fetch('/api/ranking',{signal:AbortSignal.timeout(8000)})
 const data=await r.json()
 if(!$('netMsg')||$('netMsg')!==msg)return
 if(!r.ok||!Array.isArray(data.table))throw Error()
 panel('Ranking',data.local?'Neste servidor • sessão atual':'Online • por apelido',data.table.length?tableRows(data.table)+'<p>Vitória vale 3 pontos e derrota vale 1. Apelidos sem verificação.</p>':'<p>A primeira partida ainda não terminou.</p>',button('network','Voltar'))
 }catch{msg.textContent='Ranking indisponível no momento. As salas funcionam de forma independente.'}
 return
 }
 nickname=clean($('netNick').value)
 const config={type:action==='createRoom'?'create':action==='find'?'auto':'join',nick:nickname,mode:action==='createRoom'?+$('netMode').value:0,site:+($('netSite')?.value??conf.site),code:$('netCode').value.trim().toUpperCase()}
 if(config.type==='create')config.points=+$('netPoints').value
 if(!nickname){msg.textContent='Digite um apelido.';return}
 if(config.type==='join'&&!/^[A-F0-9]{8}$/.test(config.code)){msg.textContent='Confira o código de oito caracteres.';return}
 socket?.close()
 hold=false;ping=0
 panel('Conectando…','Multijogador','<p>Preparando a sala.</p>',button('home','Cancelar'))
 let joining=config.type==='join'&&inviteCode()===config.code
 socket=session(config,m=>{
 if(joining&&m.type==='fail'){socket=null;return openInvite(config.code,m.text)}
 if(m.type==='id')joining=false
 onNet(m)
 })
}
function onNet(m){
 if(m.type==='fail'){
 if($('again')){
 hold=false;$('waiting').hidden=true
 $('again').textContent=m.text+' A revanche ficou indisponível.'
 layer.querySelector('[data-do="voteAgain"]')?.remove()
 return
 }
 return netExit(m.text)
 }
 if(m.type==='reconnecting'){
 if($('copied'))$('copied').textContent='Reconectando à sala…'
 else if($('pairNotice'))$('pairNotice').textContent='Reconectando à sala…'
 }
 if(m.type==='search')panel('Buscando adversário','Duelo online','<p>Aguardando outra pessoa entrar na fila…</p>',button('home','Cancelar'))
 if(['id','seat','resumed'].includes(m.type))netId=m.id
 if(['vacancy','start','end'].includes(m.type)){
 roomCode=m.code;netCup=m.cup;hold=false
 $('waiting').hidden=true
 }
 if(m.type==='vacancy'){
 $('signal').hidden=true;keys={};touch.off()
 return vacancyPanel(m)
 }
 if(m.type==='latency'){
  ping=m.ms;$('signal').textContent=ping+' ms'
  if(multi?.guest&&state==='play')tx({type:'rtt',ms:ping})
 }
 if(m.type==='rtt'&&multi?.online&&!multi.guest){
  multi.latencies??=[]
  multi.latencies[m.id]=m.ms
 }
 if(m.type==='hold'||m.type==='go'){
 hold=m.type==='hold';$('waiting').hidden=!hold
 if(hold&&multi?.guest)multi.cur=null
 keys={};if(multi)multi.sets=[{},{},{},{}]
 touch.off()
 if(!hold&&state==='result'&&!netId)netFinish()
 }
 if(m.type==='teamNotice'&&$('pairNotice'))$('pairNotice').textContent=m.text
 if(m.type==='lobby'){
 netCup=m.cup;roomCode=m.code
 if(inviteCode()&&inviteCode()!==roomCode)history.replaceState(null,'',location.pathname+location.search)
 if(m.teams)return pairLobby(m)
 const away=m.away||[]
 const status=away.length?'<p class="sm" role="status" id="lobbyAway">Aguardando o retorno de '+away.map(i=>clean(m.names[i])).join(' · ')+'. A vaga fica reservada por até 10 minutos.</p>':''
 panel(m.auto?'Buscando adversário':'Sala '+m.code,(m.names.length-away.length)+' de '+m.size+' conectados',lobbyPoints(m)+'<p>'+m.names.map(clean).join(' · ')+'</p>'+status+(m.auto?'<p>A partida começa assim que alguém entrar na fila.</p>':'<p>Compartilhe o link ou o código da sala. Cada jogador precisa de um apelido diferente.</p><div class="row join"><input readonly id="inviteLink" aria-label="Link do convite" value="'+invite(roomCode)+'">'+button('copyRoom','Copiar link','primary')+'</div><p id="copied" class="sm" role="status">'+(['127.0.0.1','localhost'].includes(location.hostname)?'Este link local só funciona neste computador.':'Convide apenas quem você quer na partida.')+'</p>'),button('home','Sair'))
 }
 if(m.type==='start'){
 const names=m.order.map((id,i)=>clean(m.names[id])+(m.names.length===2?' '+(i%2+1):''))
 versus(m.order,names,m.site,netId,true,false,m.points)
 multi.match=m.match
 if(m.checkpoint){
 const cp=m.checkpoint
 if(validCharge(cp.charge))charge=cp.charge.slice()
 score=cp.score;serve=cp.serve;servers=cp.servers
 flip=!!(Math.floor((score[0]+score[1])/6)%2)
 matchVenue()
 ready()
 players.forEach((p,i)=>p.served=cp.served[i])
 }
 $('signal').hidden=false;$('signal').textContent=ping?ping+' ms':'Conectado'
 }
 if(m.type==='sharkBlock'&&multi?.online&&!multi.guest&&Number.isInteger(m.seq))requestBlock(m.id,m.seq,m.left,m.action??'jump')
 if(m.type==='key'&&state==='play'){
 // Never reinterpret a late set as a shot, or a shot as the next serve.
 if(m.on&&m.seq!=null&&(phase!=='flight'||m.seq!==stats[2]))return
 if(m.defense&&(phase!=='flight'||hits!==0))return
 const lag=m.seq!=null&&Number.isFinite(m.seen)?bound(now-m.seen/1000,0,.24):0
 input(m.id,m.k,m.on,m.rh,lag)
 }
 if(m.type==='aim'&&multi?.online&&!multi.guest&&(m.seq==null||m.seq===stats[2]))placeShot(m.id,m.k,m.x,m.z,m.auto)
 if(m.type==='serve'&&multi?.online&&!multi.guest)placeServe(m.id,m.x,m.z)
 if(m.type==='pose'&&multi?.guest)receive(unpack(m),m.trick,m.kind,m.reason,m.rh,m.sp,m.sb,m.sharkReturn,m.tick)
 if(m.type==='rematch')updateRematch(m.again,m.changed)
 if(m.type==='end'){
 state='result';$('signal').hidden=true;touch.off()
 // A substitute may join during the results, before their first match.
 multi={before:multi?.before||{...conf},match:m.match,online:true,id:netId,order:m.order,guest:netId!==0,sets:[{},{},{},{}]}
 if(m.again)return rematchPanel(m)
 panel(netCup?m.more?'Fim da rodada':'Resultado do torneio':'Fim de partida',m.score.join(' × '),tableRows(m.table)+'<p>'+(m.more?'O anfitrião inicia a próxima rodada. ':'')+'Vitória vale 100 pontos mais o saldo da partida.</p><p class="sm" id="rankSaved"></p>',button('home','Sair')+(m.more&&!netId?button('nextGame','Próxima rodada','play'):''))
 }
 if(m.type==='saved'&&m.match===multi?.match&&$('rankSaved'))$('rankSaved').textContent=m.saved?'Resultado salvo. O ranking pode levar um minuto para atualizar.':'Resultado apenas nesta partida. Ranking online indisponível.'
}

function versus(order,names,site,id,online,coop=false,points=7){
 const before=multi?.before||{...conf}
 multi={before,order,names,online,id,seat:order.indexOf(id),coop,guest:online&&id!==0,sets:[{},{},{},{}]}
 keys={};stage=0;setPlace(site);Object.assign(conf,{cup:0,mode:0,assist:0,points:roomPoints(points),replays:1})
 start()
 if(multi.guest&&ping)tx({type:'rtt',ms:ping})
}
function local(coop){
 versus(coop?[0,1,-1,-1]:[0,0,1,1],labels().concat(coop?pairs[0].split(' / '):['Azul','Léo']),conf.site,0,false,coop)
}

function netFinish(){tx({type:'end',match:multi.match,score})}
function sendFrame(t){
 if(!multi?.online||multi.guest)return
 const changed=multi.sentPhase!==phase||multi.sentHit!==stats[2]
 if(!changed&&t-sent<49)return
 // Retain the fraction of a frame left over at 30/45 Hz, so a busy
 // host still sends around 20 updates/s without a catch-up burst.
 sent=changed?t:Math.max(t-18,sent+50)
 multi.sentPhase=phase;multi.sentHit=stats[2]
 tx({type:'pose',tick:Math.round(now*1000),b:pack(players),rh:beatData(true),sb:blockPacket(),sharkReturn:flight?.sharkReturn,sp:[...charge,+!!flight?.eligible,+!!flight?.armed,flight?.special||0],trick:flight?.trick||undefined,kind:phase==='flight'?flight.kind:undefined,
 reason:phase==='point'?pointReason:undefined,checkpoint:phase==='point'?{servers,charge:charge.slice(),served:players.map(p=>!!p.served)}:undefined,a:[
view.ball.position.toArray(),view.ball.quaternion.toArray(),score,turn,hits,active,shot,queued,phase,serve,aimX,aimZ,!!flight?.miss,phase==='flight'&&!flight.miss?view.target.position.toArray():null,stats[2],lastWinner]})
}
function receive(a,trick,kind,reason,packet,sp,sb,sharkReturn,tick){
 if(!Array.isArray(a)||a.length!==17||a[6]<0||a[6]>3||!Number.isInteger(a[6])||a[7]<0||a[7]>=moves.length||!Number.isInteger(a[7])||a[1]?.length!==3||a[2]?.length!==4||a[3]?.length!==2||a[14]!==null&&(!Array.isArray(a[14])||a[14].length!==3||!a[14].every(Number.isFinite))||!Array.isArray(a[0])||a[0].length!==4||!a[0].every(p=>Array.isArray(p)&&p.length===70&&p.every(Number.isFinite))||![1,2,3].every(i=>Array.isArray(a[i])&&a[i].every(Number.isFinite))||![4,5,6,7,10,11,12,15,16].every(i=>Number.isFinite(a[i]))||!['ready','kick','flight','point'].includes(a[9]))return
 const arrival=performance.now()
 const reset=!multi.cur||a[9]==='ready'&&phase!=='ready'
 const previousShot=reset?a[7]:multi.cur[7]
 multi.stream??=new PoseStream()
 multi.stream.push(a,tick,arrival,reset)
 if(a[9]==='point'&&phase!=='point')multi.celebrate=arrival
 multi.cur=a;multi.at=arrival;multi.tick=Number.isSafeInteger(tick)?tick:undefined
 let old=score.join()+serve
 ;[score,turn,hits,active,shot,queued,phase,serve,aimX,aimZ]=a.slice(3,13)
 flight={packet,sharkReturn:sharkReturn===true,miss:a[13],kind:Number.isInteger(kind)&&moves[kind]?kind:0,trick:Object.values(tricks).includes(trick)?trick:null};lastWinner=a[16]
 if(Array.isArray(sb)&&sb.length===5&&sb.slice(0,4).every(Number.isFinite)&&[0,1,2,3].includes(sb[0])&&(sb[0]>>1)!==turn&&sb[2]>=0&&sb[2]<=120&&['prepare','wait','jump'].includes(sb[4]))flight.sb=sb
 flight.result=packet?.[4]
 if(Array.isArray(sp)&&sp.length===5&&validCharge(sp.slice(0,2))){
 if(sp[0]!==charge[0]||sp[1]!==charge[1]){charge=sp.slice(0,2);updateMeters()}
 flight.eligible=phase==='flight'&&hits===2&&sp[2]===1&&charge[turn]===100
 flight.armed=flight.eligible&&sp[3]===1
 flight.special=Number.isInteger(sp[4])&&specialNames[sp[4]]?sp[4]:0
 if(stats[2]!==a[15]&&flight.special)specialSound(flight.special)
 }
 if(phase!=='point'){if(!$('point').hidden)$('point').hidden=true}
 else if($('point').hidden||old!==score.join()+serve)pointNotice(lastWinner,typeof reason==='string'?reason.slice(0,40):'')
 if(old!==score.join()+serve){board();view.cheer();audioHit(-1)}
 if(phase!=='point'){
 const swapped=!!(Math.floor((score[0]+score[1])/6)%2)
 if(flip!==swapped){flip=swapped;matchVenue()}
 }
 if(stats[2]!==a[15]){stats[2]=a[15];audioHit(previousShot)}
 syncTouch()
}
const remoteVector=new T.Vector3(),remoteRotation=new T.Quaternion()
function guestFrame(t,dt){
 if(!multi.cur)return
 const {a,b,u,ahead}=multi.stream.sample(t)
 view.ball.position.fromArray(a[1]).lerp(remoteVector.fromArray(b[1]),u)
 if(ahead){
 const ball=view.ball.position
 ball.add(remoteVector.set(b[1][0]-a[1][0],b[1][1]-a[1][1],b[1][2]-a[1][2]).multiplyScalar(ahead).clampLength(0,.72))
 ball.y=max(.112,ball.y)
 }
 view.ball.quaternion.fromArray(a[2]).slerp(remoteRotation.fromArray(b[2]),u)
 const cheer=phase==='point'?bound((t-(multi.celebrate??t)-150)/470,0,1):0
 players.forEach((p,i)=>{
  p.playback(a[0][i],b[0][i],u)
  if(ahead){
   const from=a[0][i],to=b[0][i]
   p.root.position.add(remoteVector.set(to[0]-from[0],0,to[2]-from[2]).multiplyScalar(ahead).clampLength(0,.29))
  }
  p.face.remote(t*.001,p.root,view.ball.position,cheer*(lastWinner===(i>>1)?1:-1),phase==='flight'?1:0)
 })
 const target=multi.cur[14]
 view.target.visible=Array.isArray(target);if(view.target.visible)view.target.position.fromArray(target)
 render(dt)
}
// Show the controls for the current play on either side of the net.
function keyboardBar(mine){
 const bar=$('bar'),shared=multi&&!multi.online
 const gamepad=usingPad(),mobile=!shared&&!gamepad&&useTouch()
 hud.classList.toggle('touchUI',mobile)
 if(mobile)return
 const who=multi?.online?'Você controla '+ath.filter((_,i)=>multi.order[i]===multi.id).join(' / ')+' ':''
 const serveNow=mine&&(phase==='ready'||phase==='kick')
 const stage=mine&&phase==='flight'?hits:-1
 const attack=stage===2,setting=stage===1
 const side=attack&&!mobile&&!shared?(multi?.guest?view.target.position.x:contactSide()):0
 const wing=abs(side)<.25?0:Math.sign(side)*viewerSide()
 const boost=attack&&flight?.eligible,armed=boost&&flight.armed
 const lob=attack&&queued&&isLob(shot)
 const defenseBlock=localBlock()
 const blockId=defenseBlock&&!defenseBlock[3]?blockOwner(defenseBlock[0]):-1
 const cache=[blockId,defenseBlock?.[4],padSlot(),pads.labels(0)?.[0],pads.labels(1)?.[0],boost,armed,lob,mobile,who,!!shared,stage,serveNow,phase,shot,queued,!!conf.mode,!!multi,flight?.trick,wing,!!beatData()?.[3]].join('|')
 if(bar.dataset.context===cache)return
 bar.dataset.context=cache
 const key=([k,name,id],lit=false)=>{
 if(!gamepad&&wing&&id===10)k='Z + ↓ + '+(wing<0?'→':'←')
 if(wing&&name==='Lob cruzado')k='Z + ↑ + '+(wing<0?'→':'←')
 if(wing&&id===11)k='Z + '+(wing<0?'←':'→')
 const click=!multi&&id!=null&&(mine||id===-3)
 const tag=click?'button':'span'
 const selected=lob?name==='Lob cruzado':stage===0&&id===1?!!beatData()?.[3]:stage===2&&flight.trick?name===flight.trick:stage>=0&&id!=null&&shot===id&&(queued||shot===7)
 return '<'+tag+(click?' type="button" data-play="'+id+'"':'')+' class="'+(armed&&[5,6,8,EAGLE].includes(id)?'gold':selected?'on':lit?'suggest':'')+'"><kbd>'+k+'</kbd>'+name+'</'+tag+'>'
 }
 let html=who?'<span class="owner">'+who+'</span>':''
 if(!mobile){
 if(shared){
 for(const [label,move,serveKey,z,c,v,e,x,b,t,y] of [['J1','WASD','Espaço','Z','X','C','V','Z','X','C','V'],['J2','Setas','Enter','U','I','O','P','J','K','H','L']]){
 const player=label==='J1'?0:1
 if(pads.active(player)){
 const playing=multi.order[active]===player
 const hints=padHints(playing?stage:-1,playing&&serveNow,armed,false,pads.labels(player))
 html+='<div class="keyRow"><strong>'+label+' · Controle</strong>'+key(['Analógico','Mover / mirar'])+hints.map(a=>key(a,playing)).join('')+'</div>'
 continue
 }
 const actions=[[move,'Mover / mirar'],[serveKey,'Sacar / atacar'],...(stage<1?[[z,'Defesa']]:[])]
 const lifts=[[z,'Peito'],[c,'Coxa'],[v,'Chapa'],[e,'De segunda']]
 const shots=armed&&multi.order[active]===player?[[x,'Cravada'],[b,'Shark Martelo'],[x+(player?' + ↓':' + S'),'Pingo Curto'],[y,specialNames[4]]]:[[x,moves[6]],[b,moves[5]],[t,'Ombro'],[y,moves[EAGLE]]]
 html+='<div class="keyRow"><strong>'+label+'</strong>'+actions.map(a=>key(a)).join('')+
 (attack||stage===0?'':'<strong>2º</strong>'+lifts.map(a=>key(a)).join(''))+
 (setting||stage===0?'':'<strong>3º</strong>'+shots.map(a=>key(a)).join(''))+'</div>'
 }
 }else if(gamepad){
 const face=pads.labels(0)
 const hints=padHints(stage,serveNow,armed,!multi&&!conf.mode,face)
 const title=serveNow?'Saque':setting?'Levantamento':attack?(armed?'Especial':'Ataque'):'Defesa'
 html+='<strong>'+title+'</strong>'+hints.map(a=>key(a,true)).join('')
 html+=key(['Analógico',serveNow||attack?'Mirar':setting?'Mover / mirar':'Mover'])
 html+=key([face[6],multi?.online?'Sair':'Pausa'])
 if(phase==='ready'&&!multi?.online){
  const row=(title,n)=>'<div><strong>'+title+'</strong>'+padHints(n,false,false,false,face).slice(0,4).map(a=>key(a)).join('')+'</div>'
  html+='<div class="padGuide">'+row('2º toque',1)+row('3º toque',2)+'</div>'
 }
 }else{
 const aim=serveNow||attack||queued&&setting&&strike(shot)
 const moving=[aim?'WASD':'WASD / Setas','Mover']
 const set=[['Z','Peito',1],['X','Coxa',3],['C','Chapa',4],['V','De segunda',-1]]
 const main=armed?[['Z','Cravada',6],['X','Shark Martelo',5],['Z + ↓','Pingo Curto',8],['V',specialNames[4],EAGLE],['Setas','Mirar']]:
 attack?[...attackHints,['Setas','Mirar'],['Espaço','Atacar',0]]:
 setting?[...set,['Y',tricks.KeyY]]:
 serveNow?[['Espaço','Sacar',0],['Setas','Mirar']]:
 [['Z','Defesa',1],...(stage===0&&!multi&&!conf.mode?[['Q','Trocar']]:[])]
 html+=key(moving)+main.map(a=>key(a,mine)).join('')
 if(attack&&!armed)html+=comboHints.map(a=>key(a)).join('')
 else if(stage<0)html+='<strong>2º toque</strong>'+set.map(a=>key(a.slice(0,2))).join('')+
 '<strong>3º toque</strong>'+attackHints.map(a=>key(a.slice(0,2))).join('')
 html+=key(['Esc',multi?'Sair':'Pausa',-3])
 }
 }
 if(blockId>=0&&!mobile){
 const slot=shared?blockId:0,label=pads.labels(slot)?.[1]||(slot?'N':'E')
 const prefix=shared?'J'+(slot+1)+' · ':''
 if(defenseBlock[4]!=='wait')html+=key([label,prefix+(defenseBlock[4]==='prepare'?'Preparar bloqueio':'Bloqueio Shark')],true)
 if(defenseBlock[4]!=='prepare')html+=key([pads.labels(slot)?.[0]||(slot?'U':'Z'),prefix+'Cancelar bloqueio'])
 }
 bar.innerHTML=html
}
function beatData(outgoing=false){
 if(phase!=='flight'||!flight||flight.miss)return
 return multi?.guest?remoteCue(flight.packet,performance.now()-multi.at):cuePacket(flight,outgoing)
}
function touchTip(alt=false){
 if(phase==='flight'&&hits===2&&!flight.miss&&charge[turn]===100){
 if(flight.armed)return queued?specialNames[boostFor(shot)]:'Especial pronto · Escolha o golpe'
 if(!flight.eligible)return ((flight.result??beatData()?.[4])>=3?'Bola de graça':'Fora da rede')+' · Especial guardado'
 }
 const packet=beatData()
 if(!packet)return ''
 if(!hits&&!packet[0]&&packet[3])return '✓ Defesa · '+moves[shot]
 if(!hits&&packet[5])return 'Bola de graça · defesa assistida'
 if(hits===2&&queued)return packet[4]>=3?'✓ Devolução alta · bola de graça':''
 return timingTip(packet,!usingPad()&&useTouch(),alt,hits,moves[shot],flight.sharkReturn?'Bloqueio Shark':specialNames[flight.special],pads.labels(padSlot()),!hits&&flight.kind===0)
}
let tipTemplate,tipMarker,tipChild
function displayTip(tip,html){
 // Keep the same elements mounted while the timing marker moves.
 const marker=html.match(/left:([0-9.]+%)/)
 const template=marker?html.replace(marker[0],'left:0%'):html
 if(template!==tipTemplate||tipChild!==tip.firstChild){
  tip.innerHTML=html
  tipChild=tip.firstChild
  tipTemplate=template
  tipMarker=marker&&tip.querySelector('.rail b')
 }else if(marker&&tipMarker)tipMarker.style.left=marker[1]
}
function multiHUD(){
 const a=multi.order[active],mine=!multi.online||a===multi.id,other=multi.coop&&turn
 const tag=other?'CPU':multi.online?(mine?'VOCÊ':turn?'EQUIPE B':'EQUIPE A'):'J'+(a+1)
 let alt=a===1&&!multi.online
 let cue=phase==='point'?(lastWinner?rival():homeNames())+' marcou':phase==='ready'||phase==='kick'?'Saque':!hits?'Defesa · '+(alt?'U':'Z'):hits===1?'Levantar · '+(alt?'U I O P':'Z X C V'):'Atacar · '+(alt?'J K H L':'Z X C V')
 if(multi.online){
 cue=cue.split(' · ')[0]
 if(mine&&phase==='ready')cue=useTouch()?serveHint():'Espaço para sacar'
 if(mine&&phase==='flight'&&hits===2)cue=useTouch()?'Toque para atacar · Segure para mirar':'Ataque · Setas para mirar'
 }
 if(mine&&!other&&usingPad()&&padCue())cue=padCue()
 const hiddenHeader=multi.online&&viewerSide()!==sign(active)&&hits===2&&header(shot)
 if(phase==='flight'&&queued&&hits&&!hiddenHeader)cue=shotLabel()
 const tip=$('tip')
 if(tip.hidden)tip.hidden=false
 const rhythm=blockHint()||mine&&!other&&touchTip(alt)
 if(rhythm)displayTip(tip,rhythm)
 else{
 const text=phase==='flight'&&flight.sharkReturn?'Bloqueio Shark!':tag+'   /   '+ath[active]+'   ·   '+cue
 if(tip.firstElementChild||tip.textContent!==text)tip.textContent=text
 }
 keyboardBar(mine&&!other)
}
function input(id,k,on,remote,lag=0,pressedAt){
 if(state!=='play'||hold)return
 if(k==='SharkBlock'){if(on)requestBlock(id);return}
 if(k==='SharkCancel'||on&&k==='KeyZ'&&canCancelBlock(localBlock(),id)){
 if(on)requestBlock(id,stats[2],undefined,'cancel')
 return
 }
 if(multi?.guest){
 if(on&&aimKey(k)){multi.preview=null;multi.sentAim=0}
 if(on&&combos[k])multi.preview=null
 const action=on&&phase==='flight'&&(k==='Space'||gestureKeys[k]||aimKey(k))
 const time=performance.now()
 const pressed=pressedAt>0&&pressedAt<=time?max(time-120,pressedAt):time
 const elapsed=bound(pressed-multi.at,0,260)
 const cue=action&&remoteCue(flight?.packet,elapsed)
 tx({type:'key',k,on,seq:action?stats[2]:undefined,seen:action&&multi.tick!=null?multi.tick+Math.round(elapsed):undefined,
 defense:on&&k==='KeyZ'&&phase==='flight'&&!hits||undefined,rh:cue?.[0]?Math.round(cue[1]):undefined});return
 }
 if(multi){
 let set=multi.sets[id];if(!set)return
 set[k]=on
 if(id!==multi.order[active])return
 keys=set
 }
 keys[k]=on
 if(!on){if(flight?.heldKey===k)flight.releasedAt=now;return}
 const current=flight
 if(current){current.remoteTime=remote;current.inputLag=lag}
 playKey(k)
 if(current){current.remoteTime=undefined;current.inputLag=0}
}
function localKey(k,on,pressedAt){
 let id=multi?.id||0
 if(multi&&!multi.online){
 id=second[k]?1:0
 k=second[k]||axes[k]||k
 }
 input(id,k,on,undefined,0,pressedAt)
}
const padSlot=()=>multi&&!multi.online?multi.order[active]:0
const usingPad=()=>pads.active(padSlot())
function padCue(){
 const face=pads.labels(padSlot())
 if(phase==='ready')return 'Segure '+face[0]+' e mire · Solte para sacar'
 if(phase==='kick')return 'Saque'
 if(phase!=='flight'||flight.miss)return ''
 if(hits&&queued)return '✓ '+shotLabel()
 return !hits?face[0]+' · Defesa':hits===1?'Escolha o levantamento':'Ataque · Analógico para mirar'
}
function gamepads(){
 const shared=!!multi&&!multi.online
 const owner=state==='play'&&controlled(active)?(multi?multi.order[active]:0):-1
 const b=localBlock()
 pads.poll({state,phase,hits,owner,blockId:b&&!b[3]?blockOwner(b[0]):-1,shared,id:multi?.id||0,armed:flight?.armed,blocked:hold,
  solo:!multi&&!conf.mode,round:phase+'|'+active+'|'+hits})
}
// Wire X is a court coordinate. Depth is always relative to the net.
function courtTarget(h,v,center=-5.1){
 const depth=turn&&!multi?.online?-v:v
 return {x:bound(h*3.9*inputSide(),-3.9,3.9),z:bound(center+depth*(depth<0?7.9+center:-1.4-center),-7.9,-1.4)}
}
function serveHint(){
 return touch.holdingServe?'Mire no direcional · solte para sacar':touch.serveTarget?'Toque em Sacar para confirmar':'Segure Sacar para mirar'
}
function placeServe(id,x,z){
 if(state!=='play'||hold||phase!=='ready'||!controlled(active))return
 if(multi&&multi.order[active]!==id)return
 if(!Number.isFinite(x)||!Number.isFinite(z))return
 aimX=bound(x,-3.9,3.9);aimZ=bound(z,-7.9,-1.4)
 kick()
}
function touchServe(h,v,id=multi?.id||0){
 if(state!=='play'||hold||phase!=='ready')return
 const {x,z}=courtTarget(h,v,-5.9)
 if(!multi?.guest)return placeServe(id,x,z)
 if(multi.order[active]!==multi.id)return
 // The host receives the target and the kick as one command.
 multi.preview={x,z,active,hits,phase,until:performance.now()+600}
 tx({type:'serve',x,z})
}
// Run on the match host for both local and remote players. Only new presses
// select a direction. Releasing diagonal keys one by one keeps the last aim.
function steerArrows(pressed,dt){
 const f=flight,k=f.heldKey
 if(!directionalKeys.includes(k)||!keys[k]||f.releasedAt!=null||!queued||f.miss)return
 const {h:horizontal,v}=arrowVector(keys),h=horizontal*inputSide()
 if(!h&&!v)return
 if(pressed){
 if(k==='KeyX'&&v===1&&!h){
 if(pressed==='ArrowDown'&&f.downAt!=null&&now-f.downAt<.47){
 hitKey(12)
 f.downAt=null;f.arrowAim=false
 return
 }
 f.downAt=now
 }else f.downAt=null
 f.arrowAim=true
 }
 // Both teams use down for a short ball. The marker is mirrored in render().
 const x=pressed?h*2.7:bound(aimX+h*dt*2.65,-3.65,3.65)
 const z=pressed?-5.1+v*2.4:bound(aimZ+v*dt*2.7,-7.65,-1.55)
 placeShot(multi?multi.order[active]:0,k,x,z,true)
}
// Predict the contact side once so the hints and shot agree during a run-up.
function contactSide(){
 return flight.contactX??=flight.loc(flight.timeTo(height(6))).x
}
function placeShot(id,k,x,z,auto=false){
 if(state!=='play'||hold||phase!=='flight'||!controlled(active)||flight.miss)return
 if(multi&&multi.order[active]!==id)return
 if(!queued||!jump(shot)||!aimKey(k)||flight.heldKey!==k||flight.releasedAt!=null)return
 if(!Number.isFinite(x)||!Number.isFinite(z))return
 if(auto&&hits===2&&(k==='KeyX'||k==='KeyB')){
 const side=inputSide(),next=flight.armed?(k==='KeyB'?5:z>=-3.45?8:6):directedShot(k,x*side,z,contactSide()*side)
 if(next!==shot&&flight.timeTo(height(next))-flight.age>.12){
 shot=next
 }
 }
 flight.manualAim=true
 aimX=bound(x,-3.9,3.9);aimZ=bound(z,-7.9,-1.4)
}
function touchAim(k,h,v,final,auto=false,id=multi?.id||0){
 if(state!=='play'||hold||phase!=='flight'||flight.miss)return
 const {x,z}=courtTarget(h,v)
 if(!multi?.guest)return placeShot(id,k,x,z,auto)
 if(multi.order[active]!==multi.id)return
 // Draw immediately while the host processes the input. Always send
 // the final position ahead of key-up, even in the same frame.
 const t=performance.now()
 multi.preview={x,z,active,hits,phase,until:t+300}
 if(final||!multi.sentAim||t-multi.sentAim>=40){
 multi.sentAim=t
 tx({type:'aim',k,x,z,auto,seq:stats[2]})
 }
}
const touch=controller(localKey,touchAim,touchServe)
function padPause(){
 if(!multi?.online){pause();return}
 const modal=document.createElement('dialog')
 modal.className='panel';modal.id='leaveGame'
 modal.innerHTML='<h2>Sair da partida?</h2><p>O jogo continua enquanto você decide. Se sair, outra pessoa poderá ocupar sua vaga.</p><div class="row"><button class="primary">Continuar</button><button>Sair da sala</button></div>'
 const [stay,leave]=modal.querySelectorAll('button')
 stay.onclick=()=>modal.close()
 leave.onclick=()=>{modal.close();home()}
 modal.onclose=()=>modal.remove()
 document.body.appendChild(modal);modal.showModal()
}
const pads=padControls({
 input,pause:padPause,resume,
 keyboardSlot:k=>multi&&!multi.online&&state==='play'?(second[k]?1:0):null,
 activate(){keyboardInput();touch.off()},
 serve:(id,h,v)=>touchServe(h,v,id),
 aim:(id,k,h,v,final)=>touchAim(k,h,v,final,true,id)
})
function settings(){
 if($('prefs')||multi?.online)return
 touch.off();keys={}
 const modal=document.createElement('dialog')
 modal.id='prefs'
 modal.innerHTML='<div class="meta">Maré Alta</div><h2>Gráficos e controles</h2><div class="opts">'+selectList('cfgQuality','Qualidade',presets,options.quality)+selectList('cfgMobile','Botões na tela',['Automático','Sempre','Desativados'],options.mobile)+selectList('cfgAttackMode','Ataques no celular',['Analógico • 4 botões','Seletor • '+attacks.length+' ataques'],options.attackmode)+selectList('cfgCamera','Câmera de jogo',['Dinâmica','Estável','Próxima'],options.camera)+'</div><p id="perf"></p><p>Controle USB ou Bluetooth · Pressione um botão do controle para ativar.</p><p>O modo automático ajusta a resolução, as sombras e a torcida para manter a partida fluida. Para economizar bateria, escolha Econômico.</p><button class="primary">Concluir</button>'
 document.body.appendChild(modal)
 const info=()=>{$('perf').textContent=view?.gfx.label||'Os ajustes são salvos neste navegador.'}
 modal.onchange=e=>{
 const key=e.target.id.slice(3).toLowerCase()
 if(!Object.hasOwn(options,key))return
 pref(key,options[key]=+e.target.value);view?.gfx.tick(0);info()
 }
 modal.querySelector('button').onclick=()=>modal.close()
 modal.onclose=()=>{modal.remove();last=performance.now()}
 decorateChoices(modal);info();modal.showModal()
}
if(location.protocol.startsWith('http')){
 const link=document.createElement('link');link.rel='manifest';link.href='/manifest.webmanifest';document.head.appendChild(link)
 navigator.serviceWorker?.register('/sw.js').catch(()=>{})
}
home();requestAnimationFrame(frame)
if(typeof PREPARE_MAPS!=='undefined')requestAnimationFrame(()=>setTimeout(prepareMenu,350))
if(location.protocol.startsWith('http')){
 const saved=savedLobby()
 if(saved&&(!inviteCode()||inviteCode()===saved.code))restoreLobby(saved)
 else if(inviteCode())openInvite(inviteCode())
}
addEventListener('hashchange',()=>{if(inviteCode()&&state==='menu'&&!socket)openInvite(inviteCode())})


