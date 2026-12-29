import {player,pairs} from './season.js'

import {chapters,chapterAt,guests,epilogues,moreScenes,detour,behindScenes} from './historias.js'
export {chapters,guests,epilogues}
export const attributes=['Técnica','Energia','Sintonia','Laços']
export const difficulties=[
 {name:'Bairro',level:0,speed:-.15,delay:.055,miss:1,pace:1,read:0},
 {name:'Regional',level:1,speed:-.25,delay:.045,miss:1.16,pace:1.04,read:.32},
 {name:'Nacional',level:1,speed:.24,delay:0,miss:.88,pace:.98,read:.77},
 {name:'Elite',level:2,speed:0,delay:0,miss:1,pace:1,read:1},
 {name:'Mundial',level:2,speed:.29,delay:-.016,miss:.84,pace:.955,read:1}
]
export const partners={
 Nico:{role:'Versátil',skills:[0,1,7],tone:1,kit:0},
 Bento:{role:'Defensor',skills:[0,5,6],tone:3,kit:2},
 Gael:{role:'Atacante',skills:[2,3,4],tone:2,kit:1},
 Luan:{role:'Levantador',skills:[0,1,5],tone:0,kit:3}
}
export const endings={
 roots:['A rede da rua de casa','Você e seu parceiro erguem a taça da Barra na frente da turma que segurava os postes no primeiro treino. No verão seguinte, o torneio ganha o nome da dupla.'],
 school:['A primeira turma','A associação cede duas redes. Chegam três alunos na segunda e doze na quarta. Anos depois, dois deles jogam uma final no mesmo clube onde você estreou.'],
 home:['Domingo em família','Vocês montam um quiosque ao lado da quadra. No fundo da gaveta ficam os recortes da carreira. Todo domingo alguém traz uma bola e a família inteira desce para jogar.'],
 coach:['Do outro lado da linha','Você guarda a camisa de jogo e assume o time do clube. Na estreia de seu primeiro aluno, você reconhece aquele frio na barriga. Dessa vez, é você quem diz para ele ficar.'],
 circuit:['A dupla da estrada','Na despedida, a arquibancada canta os dois nomes. Depois de tantos ônibus e quartos divididos, vocês ainda se encontram às seis de sábado para jogar sem contar os pontos.'],
 silver:['A um passo da taça','A medalha de prata de Dubai fica em casa, ao lado da primeira foto na areia. A final do Mundial vira o vídeo que você mostra aos mais novos quando eles pensam em desistir.'],
 champion:['No topo do mundo','O último ponto em Dubai passa na televisão do clube por anos. O troféu do Mundial viaja com você até o Rio, enrolado na camisa do primeiro torneio.'],
 legacy:['Uma taça para o bairro','Quando vocês voltaram de Dubai com a taça, a turma fechou a rua para receber a dupla. Desde então, as famílias conseguiram iluminar a quadra para as crianças treinarem depois da aula.']
}
export const storyKey='mare.historia.1'
export function initial(){
 return {id:'rede',stats:[24,76,35,44],partner:'Nico',wins:0,games:0,flags:{},record:[],unlocked:[],legacySteps:0,archiveSteps:0}
}
const clamp=n=>Math.min(100,Math.max(0,n))
// All decisions and completed sets form a short, replayable save. A quit mid-match leaves the fixture pending.
export function scene(s){
 const f=s.flags,p=s.partner,[tech,energy,sync,ties]=s.stats
 const option=(label,impact,next,note,partner)=>({label,impact,next,note,partner})
 const choice=(age,title,text,...options)=>({type:'choice',chapter:chapterAt(age),age,title,text,options})
 const match=(age,title,text,site,foe,level,points,win,loss)=>({
 type:'match',chapter:chapterAt(age),age,title,text,site,foe,level,points,win,loss})
 const signing=(name,role,change,next,detail)=>option(name+' · '+role,change,next,detail,name)
 switch(s.id){
 case 'rede':return choice(16,'A primeira bola','Você veio buscar a chave do quiosque da sua mãe. Uma bola escapa da quadra e derruba seu chinelo. Do outro lado da grade, Nico aponta pra você. “Falta um. Até a luz apagar, dá tempo de jogar.”',
 option('Treinar a chapa com Nico',[12,-10,4,0],'estreia','Repetir a recepção até a bola subir na medida.'),
 option('Entrar direto na roda',[4,-4,12,6],'estreia','Aprender a chamar a bola e conhecer a turma.'))
 case 'estreia':return match(16,'Rei da rede',f.rede===0?'A chapa já sai mais limpa. Nico pede a primeira bola no peito. Quem ganhar fica na quadra.':'Agora você sabe o nome de todo mundo. A dupla mais velha da roda pede um jogo valendo a quadra.',6,'Zeca / Nando',0,7,'festa','festa')
 case 'festa':return choice(17,'Sábado à noite',(f.estreia?'O pessoal ainda fala da vitória. ':'Depois da derrota, Nico quer treinar até acertar o saque. ')+'É aniversário dele. A festa vai até tarde e o treino de domingo começa às seis.',
 option('Ir à festa de Nico',[0,-12,10,16],'ferias','Na festa, Gael procura uma dupla para o verão.'),
 option('Dormir cedo e treinar',[14,8,-3,-4],'ferias','Luan vai ensinar o levantamento de peito.'))
 case 'ferias':return choice(18,'Uma vaga no carro',(f.cafe?'Raul pagou o café e até deixou gorjeta. ':f.cafe===false?'Nico pagou o café com o troco da passagem. ':'')+'Sua família sai sexta para a Barra. No grupo do clube, sobrou uma vaga na Copa Amadora. A inscrição fecha hoje.',
 option('Disputar a Copa Amadora',[6,-8,5,-6],'amador','Jogar no clube e tentar o primeiro troféu.'),
 option('Viajar com a família',[0,24,-4,18],'barra','Descansar e conhecer a quadra da praia em Salvador.'))
 case 'amador':return match(18,'Copa Amadora','Nico chega com duas camisas iguais. Pela primeira vez, os nomes de vocês aparecem na tabela de uma final.',6,'Dudu / Vini',0,7,'dupla','dupla')
 case 'barra':return match(18,'Desafio da Barra','A família arruma um canto na sombra. Nico veio no ônibus da noite. A dupla da casa quer testar vocês antes do pôr do sol.',3,'Rui / Ivo',1,7,'dupla','dupla')
 case 'dupla':{
 const friend=f.festa===0?'Gael':'Luan'
 return choice(19,'Quem joga com você?',(f.amador||f.barra?'A vitória trouxe convites. ':'Mesmo com a derrota, seu jogo chamou atenção. ')+'A seletiva exige uma dupla fixa. Nico espera sua resposta no portão.',
 signing('Nico','Versátil',[3,4,18,5],'seletiva','Continuar com quem conhece seus sinais.'),
 signing('Bento','Defesa',[5,8,-10,0],'seletiva','Ganhar cobertura de fundo e velocidade.'),
 signing(friend,partners[friend].role,[8,0,-6,2],'seletiva',friend==='Gael'?'O amigo da festa tem um Shark potente.':'O parceiro do treino coloca a bola na rede.'))
 }
 case 'seletiva':return match(20,'Seletiva carioca',p==='Nico'?'Vocês voltam ao Rio de camisa nova. Uma vitória rende o convite direto para o Estação Open.':'Nico se inscreveu com outro jogador. A primeira partida de você e '+p+' é justamente contra ele.',2,p==='Nico'?pairs[15]:'Nico / Raul',1,7,'folga','repescagem')
 case 'repescagem':return choice(20,'O ônibus das cinco','A seletiva acabou para vocês. Uma dupla desistiu da repescagem em Salvador. Ainda dá para embarcar com '+p+'.',
 option('Pegar a estrada',[6,-15,7,0],'extra','Tentar a última vaga no Estação Open.'),
 option('Ficar e recuperar as pernas',[0,24,0,9],'folga','Seguir pelo circuito regional.'))
 case 'extra':return match(20,'Última vaga','Só a dupla vencedora entra na chave do Estação Open. A arquibancada está toda do outro lado.',3,pairs[14],1,7,'folga','folga')
 case 'folga':return choice(21,'Uma noite livre',p+' reservou a quadra coberta. Seus amigos, que você não vê há meses, conseguiram uma mesa no seu bar favorito.',
 option('Sair com a turma',[0,16,3,12],'agenda','Desligar um pouco da competição.'),
 option('Treinar até fechar a arena',[15,-14,9,-5],'agenda','Ensaiar a diagonal e a cobertura curta.'))
 case 'agenda':{
 const invited=f.seletiva||f.extra
 return choice(22,'A primeira viagem',invited?'O convite para o Estação Open chegou. Na mesma data, o clube oferece uma vaga na Copa do Litoral.':'Sem a vaga direta, sobra a prévia do Estação Open. A outra opção é jogar perto de casa.',
 option(invited?'Aceitar o convite para o Estação Open':'Encarar a prévia do Estação Open',[6,-10,4,0],invited?'estacao':'previa',invited?'Estação Open · Nível nacional.':'Ganhe uma partida extra para entrar no Estação Open.'),
 option('Jogar a Copa do Litoral',[0,8,3,10],'litoral','Nível regional e torcida conhecida.'))
 }
 case 'previa':return match(22,'Prévia do Estação','A diária da pousada está paga só até amanhã. Vencer aqui garante mais uma noite e a vaga na chave principal.',6,pairs[13],1,7,'estacao','pressao')
 case 'litoral':return match(22,'Copa do Litoral','As crianças do clube pintaram uma faixa com o nome da dupla. A final é na última quadra da praia.',0,pairs[12],1,7,'pressao','pressao')
 case 'estacao':return match(22,'Estação Open','Ao entardecer no clube, a dupla adversária começa a explorar os cantos. Esta é sua primeira decisão em set longo.',6,pairs[10],2,18,'pressao','pressao')
 case 'pressao':return choice(23,'Depois da viagem',(f.estacao||f.litoral?'De volta com o troféu, vocês discordam sobre a divisão dos treinos. ':'No vídeo da derrota, vocês deixam duas bolas caírem no meio. ')+p+' quer conversar antes do Brasil Open.',
 option('Rever os pontos com '+p,[6,-4,16,3],'contrato','Combinar quem cobre cada lado.'),
 option('Fazer uma semana de treino individual',[16,-9,-10,0],'contrato','Trabalhar a precisão do seu ataque.'),
 option('Descansar em casa',[0,24,-4,13],'contrato','Recuperar energia para o próximo torneio.'))
 case 'contrato':{
 const other=p==='Nico'?'Gael':'Nico'
 return choice(24,'A proposta','Na véspera da inscrição, '+other+' chama você para formar dupla. A decisão vale pelo restante da carreira.',
 signing(p,'Renovar',[0,7,12,5],'brasil','Manter a leitura de jogo que vocês construíram.'),
 signing(other,partners[other].role,[10,6,-18,0],'brasil',other==='Nico'?'Reunir a dupla da primeira partida.':'Apostar na potência do Shark.'))
 }
 case 'brasil':return match(24,'Brasil Open','A dupla campeã ganha uma segunda chance de ir ao Mundial se perder o classificatório do TAFC. '+(sync>=65?'Vocês já se entendem só pelo olhar.':'Antes do saque, vocês revisam os sinais.'),0,pairs[8],2,18,'convite','convite')
 case 'convite':return choice(26,'Duas cartas',(f.contas===0?'Rosa devolve a primeira parcela do dinheiro emprestado. Junto do envelope, duas cartas. ':f.rifa?'O pessoal da rifa pagou o aluguel e ainda sobrou troco. Rosa deixa duas cartas no balcão. ':f.rifa===false?'A rifa não cobriu tudo. O dono aceitou parcelar o resto. Hoje chegaram duas cartas. ':'')+'Uma é da associação do bairro. Precisam de alguém para ensinar a turma de sábado. A outra traz a data do classificatório internacional.',
 option('Buscar uma vaga no Mundial',[7,-8,5,-5],'preparo','Disputar o TAFC e tentar chegar a Dubai.'),
 option('Montar uma escolinha com '+p,[0,12,9,14],'aulas','Formar a primeira turma e defender o bairro na Copa da Barra.'))
 case 'aulas':return choice(27,'Quadra emprestada',f.ferias===1?'A família que recebeu vocês em Salvador oferece a quadra da viagem para as aulas.':'A associação conseguiu uma rede usada. A turma precisa de um lugar para treinar quando escurecer.',
 option('Organizar um mutirão',[2,-9,7,18],'comunidade','Convidar os moradores para iluminar a quadra.'),
 option('Pagar a reforma com clínicas de jogo',[14,-6,8,-3],'comunidade','Ensinar o que vocês aprenderam no circuito.'))
 case 'comunidade':return match(30,'Copa da Barra','Os alunos ocupam a primeira fila. Vocês voltam à areia para defender o nome da escola contra uma dupla do circuito nacional.',3,pairs[6],2,18,'despedida','despedida')
 case 'preparo':return choice(27,'A última semana',(f.ombro===0?p+' voltou ao treino e trouxe um café para você. ':f.ombro===1?p+' assistiu ao jogo com Raul. Vocês precisam recuperar o entrosamento. ':'')+(energy<45?'As pernas pesam já no aquecimento. ':'Você termina o treino com fôlego de sobra. ')+'Faltam sete dias para o TAFC. Como chegar ao classificatório?',
 option('Reduzir a carga e visitar a família',[0,32,0,12],'tafc','Chegar com as pernas descansadas.'),
 option('Simular a final com '+p,[14,-12,14,-6],'tafc','Treinar sob pressão contra uma dupla mais rápida.'))
 case 'tafc':return match(28,'TAFC',(f.brasil?'O título brasileiro garante uma repescagem em Miami.':'Sem o título brasileiro, uma derrota encerra a busca pela vaga.')+' Vencendo aqui, vocês vão direto à semifinal em Dubai.',3,pairs[5],3,18,'dubai',f.brasil?'miami':'retorno')
 case 'miami':return match(28,'Masters de Miami','O título brasileiro valeu a viagem. É a última vaga no avião para Dubai. A dupla adversária costuma fechar a paralela.',5,pairs[4],3,18,'dubai','retorno')
 case 'retorno':return choice(30,'De volta ao clube','Sem a vaga em Dubai, '+p+' guarda as passagens numa caixa. O clube convida vocês para jogar mais uma temporada.',
 option('Aceitar o último desafio',[7,8,8,0],'mestres','Voltar ao circuito contra os campeões nacionais.'),
 option('Ajudar a treinar a base',[3,15,0,16],'despedida','Passar a próxima temporada ensinando.'))
 case 'mestres':return match(31,'Desafio dos mestres','Vocês conhecem os pontos fortes dos campeões. Eles também estudaram seus vídeos. A partida decide o último troféu da dupla.',6,pairs[3],3,18,'despedida','despedida')
 case 'dubai':return choice(29,'A primeira noite em Dubai','O avião atrasou. A arena já está aberta e a semifinal é amanhã. '+(tech>=70?'Seu ataque está em dia.':'Ainda dá para trabalhar o ataque.'),
 option('Reconhecer a quadra',[10,-8,6,0],'semi','Testar a luz da arena e as diagonais.'),
 option('Dormir cedo e ligar para casa',[0,28,0,10],'semi','Poupar energia para a semifinal.'))
 case 'semi':return match(29,'Mundial · Semifinal','Duas vitórias separam vocês da taça. Os adversários leem a cobertura antes de atacar e chegam mais cedo às bolas curtas.',4,pairs[2],4,18,'vestiario','bronze')
 case 'vestiario':return choice(29,'Antes da final',p+' tira da mochila a camisa da seletiva. A organização chama as duplas. Ainda cabem dez minutos de aquecimento.',
 option('Repetir a jogada da dupla',[4,-5,14,0],'final','Confiar na sintonia para a decisão.'),
 option('Respirar e ouvir a torcida',[0,16,0,8],'final','Recuperar o fôlego no intervalo.'))
 case 'final':return match(29,'Final do Mundial','Do outro lado da rede está a dupla mais forte do circuito. O ginásio inteiro fica em silêncio antes do primeiro saque.',4,pairs[0],4,18,'despedida','despedida')
 case 'bronze':return match(29,'Mundial · Bronze','A semifinal escapou. Vocês ainda têm uma partida para voltar ao Brasil com uma medalha.',4,pairs[1],3,18,'despedida','despedida')
 case 'despedida':return choice(35,'O último verão','Você e '+p+' combinaram encerrar a carreira neste verão. Na porta do clube, uma criança com a bola debaixo do braço pergunta quem vai dar o próximo treino.',
 option('Ficar para ensinar',[0,0,3,8],'fim','Dedicar os próximos anos à nova geração.'),
 option('Reunir a família',[0,5,0,15],'fim','Descer para a praia com quem acompanhou a viagem.'),
 option('Organizar um jogo de despedida',[0,0,10,3],'adeus','Enfrentar os primeiros rivais mais uma vez.'))
 case 'adeus':return match(35,'A última partida','Zeca e Nando voltaram ao clube. A luz ainda apaga cedo, mas desta vez a arquibancada está cheia.',6,'Zeca / Nando',2,7,'fim','fim')
 case 'fim':{
 let key
 if(f.final)key=ties>=70&&sync>=60&&f.sedeNova!==1?'legacy':'champion'
 else if(f.final===false)key='silver'
 else if(f.despedida===1&&ties>=60)key='home'
 else if(f.comunidade&&f.despedida===2&&f.adeus)key='roots'
 else if(f.convite===1)key='school'
 else if(f.despedida===0||f.retorno===1)key='coach'
 else key='circuit'
 const [title,story]=endings[key]
 const goodbye=f.despedida===0?'Você pega a bola e chama a criança para treinar.':f.despedida===1?'Você sai do clube de mãos dadas com a família.':f.adeus?'A última vitória é contra os amigos da estreia.':'Zeca e Nando levam a última partida e pagam o jantar.'
 const memory=p==='Nico'?'Nico ainda tem a bola que caiu no seu chinelo aos 16 anos.':p==='Luan'?'Luan se lembra da manhã em que você trocou a festa pelo primeiro treino juntos.':p==='Gael'&&f.dupla===2?'Gael guarda até hoje uma foto da festa em que vocês se conheceram.':p+' entrega a você uma camisa com a data da primeira partida da dupla.'
 const last=s.wins?memory:'Vocês guardam a camisa da estreia. A quadra nunca ficou vazia.'
 return {type:'end',chapter:chapterAt(35),age:35,key,title,text:goodbye+' '+story+' '+last}
 }
 default:return moreScenes(s)
 }
}

export function playStory(s,input){
 const node=scene(s)
 if(node.type==='end'){
 if(s.id!=='fim'||input!=='epilogue')return false
 s.record.push({id:'fim',title:node.title,age:35,label:'Fim da carreira',value:input})
 s.flags.fim=node.key
 s.id='chave'
 return true
 }
 const id=s.id
 let changes
 if(node.type==='choice'){
 const opt=node.options[input]
 if(!Number.isInteger(input)||!opt)return false
 s.flags[id]=input;s.id=opt.next
 if(opt.partner)s.partner=opt.partner
 changes=opt.impact
 s.record.push({id,title:node.title,label:opt.label,age:node.age,value:input,who:node.who,quote:node.quote})
 }else{
 if(!Array.isArray(input)||input.length!==2||!input.every(n=>Number.isSafeInteger(n)&&n>=0))return false
 const [a,b]=input,win=a>b
 if(node.startScore&&(a<node.startScore[0]||b<node.startScore[1]))return false
 if(Math.max(a,b)!==Math.max(node.points,Math.min(a,b)+2))return false
 s.flags[id]=win;s.id=win?node.win:node.loss
 s.games++;if(win)s.wins++
 changes=[win?4:6,node.startScore?.[0]>0?-3:node.points===7?-4:-9,node.guest?0:win?6:2,0]
 s.record.push({id,title:node.title,label:(node.guest||s.partner)+' · '+a+' × '+b+' · '+(win?'Vitória':'Derrota'),age:node.age,value:[...input]})
 }
 if(s.record.length>s.legacySteps)s.id=detour(id,s.id)
 if(s.record.length>s.archiveSteps)s.id=behindScenes(id,s.id)
 s.stats=s.stats.map((v,i)=>clamp(v+changes[i]))
 const next=scene(s)
 if(next.type==='end'&&!s.unlocked.includes(next.key))s.unlocked.push(next.key)
 return true
}
export function restoreStory(raw){
 const s=initial()
 try{
 const data=JSON.parse(raw)
 if(!Array.isArray(data?.path))return s
 const valid=new Set([...Object.keys(endings),...Object.keys(epilogues)])
 if(Array.isArray(data.unlocked))s.unlocked=[...new Set(data.unlocked.filter(k=>valid.has(k)))]
 s.legacySteps=Number.isInteger(data.legacySteps)?Math.min(data.path.length,Math.max(0,data.legacySteps)):data.path.length
 // Rebuild older saves on their original path. New material starts from
 // the next decision, including when a save spans several expansions.
 s.archiveSteps=Number.isInteger(data.archiveSteps)?Math.min(data.path.length,Math.max(0,data.archiveSteps)):data.path.length
 for(const [id,value] of data.path.slice(0,80)){
 if(s.id!==id||!playStory(s,value))break
 }
 s.legacySteps=Math.min(s.legacySteps,s.record.length)
 s.archiveSteps=Math.min(s.archiveSteps,s.record.length)
 }catch{}
 return s
}
export function saveStory(s){
 try{
 localStorage.setItem(storyKey,JSON.stringify({legacySteps:s.legacySteps,archiveSteps:s.archiveSteps,path:s.record.map(r=>[r.id,r.value]),unlocked:s.unlocked}))
 return true
 }catch{return false}
}
export function loadStory(){
 try{return restoreStory(localStorage.getItem(storyKey))}catch{return initial()}
}
export function storyTeam(s,hero,guest){
 const [tech,energy,sync]=s.stats,profile=guest?guests[guest]:partners[s.partner]
 const partner={...player(1),name:guest||s.partner,tone:profile.tone,curls:profile.tone%2,beard:profile.tone%2,cm:178+profile.tone*2,kit:profile.kit}
 // Each attribute has a physical effect through the same skill function as the circuit.
 return [hero,partner].map((p,i)=>({...p,skills:[sync, sync, tech, tech, energy, energy, energy, tech].map((v,n)=>{
 const specialist=i&&profile.skills.includes(n)
 const value=guest&&n<2?guest==='Iuri'?40:60:v
 return Math.min(99,Math.round(73+value*.20+(specialist?7:0)))
 })}))
}
