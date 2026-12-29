// Extra scenes for the same career. A set in progress has a fixed score and serving side.
export const chapters=['A primeira rede','Dois na areia','O preço da viagem','Na estrada','Depois da chuva','A virada','O grande desafio','O aluno','Velhos rivais','O último verão','Cinco anos depois']
export const chapterAt=age=>1+[19,21,22,25,26,29,32,33,35,40].filter(start=>age>=start).length

export const guests={
 Iuri:{role:'Estreante',skills:[4,5],tone:3,kit:4},
 Raul:{role:'Estrategista',skills:[1,6,7],tone:0,kit:2}
}
export const epilogues={
 sede:['Uma chave para cada um','Na manhã da mudança, Iuri aparece com uma caixa de chaves. Cada professor recebe a sua. Na primeira semana, seis alunos chegam antes de você. Um deles já está esticando a rede.'],
 arquivo:['Devolva na segunda','Bia monta uma pequena sala de projeção na nova sede. Cada família leva um pedaço do acervo para casa. Quando a primeira fita volta, há outra no envelope, com um jogo que ninguém lembrava de ter filmado.'],
 estreiaBia:['A voz por trás da câmera','Pela primeira vez, Bia aparece no filme. Ela tenta explicar por que guardou tantos domingos de vocês, mas acaba rindo. Na estreia do festival, a primeira fila inteira veste a camisa do clube com o nome dela nas costas.'],
 tela:['Cinema na areia','Na parede do clube, a sua mãe tenta devolver uma bola quase perdida. Você reconhece o jeito dela de esticar o pé. A plateia ri quando a câmera cai na areia. Bia deixa o projetor ligado até a bateria acabar.'],
 farol:['A quadra das seis','A velha chave passa para Iuri. Na segunda-feira, às seis em ponto, ele abre o portão para a primeira turma gratuita. Ao fundo, você reconhece a mesma bola remendada de quando ele começou.'],
 dupla:['O lado de cá','Raul pede silêncio e entrega a você a medalha dele. Na gravação da última defesa, dá para ouvir os dois chamando a mesma bola e, pela primeira vez em muitos anos, rindo juntos.'],
 fita:['O som do portão','O clube muda de endereço. Bia guarda, no fim do filme, três segundos do portão enferrujado rangendo. Na estreia, a sala inteira imita o barulho. De olhos fechados, vocês estão em casa.']
}

export function behindScenes(id,next){
 if(next==='folga'&&['passagem','anuncio'].includes(id))return 'carteira'
 if(next==='corte'&&id!=='diaria')return 'diaria'
 if(id==='pressao')return 'balanco'
 if(id==='telefonema')return 'direitos'
 if(next==='convite'&&['caixa','arrecadacao'].includes(id))return 'contas'
 if(next==='preparo'&&['ombro','substituto'].includes(id))return 'alta'
 if(next==='comunidade'&&['aluno','duplinha'].includes(id))return 'bolsa'
 if(id==='dubai')return 'scout'
 if(next==='caderno'&&id!=='volta')return 'volta'
 if(id==='estreiaFilme')return 'sedeNova'
 return next
}

// Only redirect transitions made after the upgrade. Old saves keep every recorded opponent and decision.
export function detour(id,next){
 if(id==='estreia')return 'video'
 if(id==='festa')return 'domingo'
 if(id==='dupla')return 'pacto'
 if(next==='folga'&&['seletiva','repescagem','extra'].includes(id))return 'passagem'
 if(next==='pressao'&&['previa','estacao','litoral'].includes(id))return 'corte'
 if(id==='contrato')return 'telefonema'
 if(id==='brasil')return 'chuva'
 if(id==='aulas')return 'aluno'
 if(id==='convite'&&next==='preparo')return 'ombro'
 if(next==='despedida'&&['comunidade','mestres','retorno','final','bronze'].includes(id))return 'caderno'
 return next
}

const pactos={
 Nico:['O apito do trem','Nico começou a trabalhar na oficina do pai. O último trem chega quando o treino já está pela metade. Ele aparece de uniforme, carregando a mochila numa sacola.','Se você topar a quadra das cinco da manhã, eu chego antes de você.','Acordar antes do sol','Trocar a sessão da noite pelo primeiro horário do clube.','Pedir um teste à noite','Nico vai tentar trocar de turno para jogar uma partida.'],
 Bento:['A fita no chão','Bento marca uma faixa estreita na areia com duas fitas de tecido. O defensor que você contratou quer atacar também.','Todo parceiro que eu tive pediu a mesma coisa. Fica no fundo, Bento. Será que hoje eu subo?','Inverter as posições','Ensaiar o levantamento e deixar Bento definir.','Testar a dupla valendo','Levar a nova formação para um desempate no clube.'],
 Gael:['A câmera ligada','Gael chamou um colega para gravar o Shark. Depois de cinco tentativas, o único lance bonito é uma defesa sua. Ele já está recolhendo o tripé.','Acho que essa aí merece ir pro vídeo. Como é que eu escrevo teu nome?','Editar o vídeo juntos','Mostrar o ponto inteiro, desde a defesa.','Deixar a câmera rodando','Gravar um desempate sem cortes contra a dupla da casa.'],
 Luan:['Dois toques na perna','Luan tem um caderno cheio de desenhos de quadra. No alto de cada página há um símbolo diferente. Ele tampa um deles com o polegar.','Quando eu bater duas vezes na coxa, a bola vem curta. Dá pra confiar em mim sem olhar?','Aprender os sinais','Repassar as combinações até escurecer.','Experimentar no jogo','Testar a comunicação em um desempate no clube.']
}
export function moreScenes(s){
 const f=s.flags,p=s.partner
 const old=['Nico','Bento',f.festa===0?'Gael':'Luan'][f.dupla]
 const opt=(label,impact,next,note)=>({label,impact,next,note})
 const talk=(age,title,text,who,quote,...options)=>({type:'choice',chapter:chapterAt(age),age,title,text,who,quote,options})
 const set=(age,title,text,site,foe,level,from,to,win,loss,guest,server=1)=>({
 type:'match',chapter:chapterAt(age),age,title,text,site,foe,level,points:Math.max(from,to)>=7?18:7,
 win,loss,guest,startScore:[from,to],server})
 const camera=f.video===0
 const help=f.chuva===0||f.arrecadacao===true
 const peace=f.corte===0||f.paz===0
 const coached=f.caderno===0
 const lastGame=s.record.findLast(r=>Array.isArray(r.value))
 const placar=lastGame?.value.join(' a ')
 switch(s.id){
 case 'carteira':return talk(21,'A escala de sábado',
 (f.passagem===0?'No fim do expediente, Rosa conta o caixa duas vezes.':'O pagamento da gravação só cai no mês que vem.')+' A passagem está resolvida. Faltam hospedagem e comida. Um hotel da orla precisa de alguém na recepção aos sábados.',
 'Rosa · sua mãe','Se você pegar o turno, vai ter que pedir folga cada vez que sair a tabela. Eu fiz isso até o dia em que parei de jogar.',
 opt('Aceitar o emprego',[0,-10,-3,10],'folga','Guardar uma reserva para a viagem. Os treinos passam para a noite.'),
 opt('Jogar o torneio noturno',[5,-7,5,0],'noturno','A premiação cobre duas diárias. A final está empatada em 5 a 5.'))
 case 'noturno':return set(21,'O prêmio do quiosque','O último ônibus sai em vinte minutos. '+p+' deixou as mochilas com o fiscal da mesa. A primeira dupla a abrir dois pontos leva o prêmio.',6,'Silas / Danilo',1,5,5,'folga','folga',null,0)
 case 'diaria':return talk(22,'Check-out ao meio-dia',
 'Depois do jogo de ontem, que terminou em '+placar+', o recepcionista põe a conta no balcão. '+(f.carteira===0?'Os sábados no hotel pagaram sua parte.':f.noturno?'O prêmio do noturno ainda cobre a sua parte.':'Você contava com o prêmio do noturno. Ainda falta metade da diária.')+' '+p+' já pagou o transporte da dupla.',
 p,'Quando a gente ganha, divide o prêmio. E quando a gente perde dinheiro?',
 opt('Abrir as contas da dupla',[0,-2,10,4],'corte','Anotar as despesas dos dois e dividir o saldo do mês.'),
 opt('Acertar com uma diária de trabalho',[3,-9,1,6],'corte','Ajudar a desmontar a arena depois da última partida.'))
 case 'balanco':return talk(23,'O lado vazio da quadra',
 (f.diaria===0?'Na última página do caderno de despesas, '+p+' desenhou a quadra.':'Enquanto você desmontava as arquibancadas, '+p+' ficou com a chave do depósito.')+' Ele marca com o chinelo o lugar onde costuma esperar o passe. É quase um metro atrás de onde você pensava.',
 p,'Quando a bola fica no meio, a gente olha um pro outro. Me diz uma palavra que eu vou saber o que fazer.',
 opt('Combinar uma chamada',[3,-4,10,0],'contrato','O primeiro a gritar “minha” fica com a bola.'),
 opt('Testar contra a base',[6,-6,2,4],'base','Entrar perdendo de 4 a 5. Os meninos conhecem o espaço livre.'))
 case 'base':return set(23,'Os meninos do fundo','A dupla da base treinou um mês inteiro mirando o espaço entre vocês. Ninguém na arquibancada quer que os veteranos ganhem.',6,'Jota / Marquinhos',2,4,5,'contrato','contrato')
 case 'direitos':return talk(24,'A letra miúda',
 (f.contrato===1?'A foto da antiga dupla ainda está no cartaz. ':f.base===false?'O treino que vocês perderam virou o vídeo mais visto do clube. ':'A loja quer usar uma foto da dupla. ')+'Na última página do contrato, Bia encontra um trecho que dá à marca o uso exclusivo das imagens por dois anos.',
 'Bia · sua irmã','Se eu assinar isso, até pra mostrar o nosso treino na escola vou ter que pedir licença.',
 opt('Reservar as imagens do clube',[0,-5,4,10],'brasil','Aceitar uma ajuda menor e manter as gravações com Bia.'),
 opt('Fechar o patrocínio',[5,12,0,-6],'brasil','Viajar com tudo pago. As gravações do circuito ficam com a marca por dois anos.'))
 case 'contas':return talk(25,'Até sexta-feira',
 (f.arrecadacao?'O dinheiro do jogo pagou o balcão novo. ':f.arrecadacao===false?'A bilheteria cobriu só metade do conserto. ':'Ainda tem areia dentro das tomadas. ')+(f.direitos===1?'A marca liberou o uso de uma foto para uma rifa.':'Bia fez cópias das fotos do clube para uma rifa.')+' O dono do imóvel quer o aluguel na sexta.',
 'Rosa','Eu sei que você guardou dinheiro pra viajar. Antes de me oferecer, conversa com a sua dupla.',
 opt('Dividir a reserva com Rosa',[0,-4,-3,12],'convite','Pagar o aluguel e adiar o próximo treino fora.'),
 opt('Organizar um jogo beneficente',[3,-7,4,2],'rifa','Cada ponto da dupla vale uma cartela a mais. O placar está em 12 a 14.'))
 case 'rifa':return set(25,'A última cartela','O dono da padaria comprou o primeiro número. Agora circula entre as cadeiras vendendo o resto. Rosa toma conta do placar.',0,'Breno / Luiz',2,12,14,'convite','convite',null,0)
 case 'alta':return talk(27,'A volta de '+p,
 (f.substituto!=null?'Raul devolveu a camisa da exibição. ':'A rede ficou uma semana guardada. ')+p+' terminou a fisioterapia do ombro. Na primeira bola alta, ele para no meio do salto. O treinador tira a prancheta debaixo do braço e espera.',
 p,'Eu sei que você tá com pressa. Se eu pedir pra diminuir o ritmo lá dentro, você vai ouvir?',
 opt('Fazer um treino sem placar',[0,9,9,0],'preparo','Deixar o parceiro escolher quando voltar a atacar.'),
 opt('Jogar um set de adaptação',[6,-5,6,0],'adaptacao','A dupla da casa aceita encurtar a sessão. Vocês começam em 4 a 4.'))
 case 'adaptacao':return set(27,'De volta à areia',p+' pede o primeiro levantamento, respira e aponta para a paralela. É o primeiro jogo da dupla desde a pausa.',2,'Teo / Nathan',2,4,4,'preparo','preparo',null,0)
 case 'bolsa':return talk(28,'O custo do ônibus',
 'Iuri foi o primeiro a devolver a ficha da escola. No verso, a mãe dele somou quatro passagens por treino. Ele já separou a camisa para devolver.',
 'Iuri','Se eu faltar na quarta, ainda posso vir no sábado?',
 opt('Criar um fundo de transporte',[0,-5,4,12],'comunidade','Juntar os professores para garantir a ida e a volta dos alunos.'),
 opt('Jogar pela bolsa do clube',[4,-7,4,0],'bolsista','Entrar com Iuri em uma final que vale um ano de transporte.'))
 case 'bolsista':return set(28,'Dois lugares na van','Iuri aponta a mãe na arquibancada. O saque é de vocês. Do outro lado da rede, a dupla já viu o garoto jogar.',6,'Biel / Cadu',2,5,6,'comunidade','comunidade','Iuri',0)
 case 'scout':return talk(29,'O saque que se repete',
 (f.dubai===0?'Na cabine de vídeo da arena,':'Depois da ligação para casa,')+' você vê a dupla da semifinal sacar seis vezes seguidas no mesmo atleta. '+p+' pausa a gravação e aumenta o brilho do celular.',
 p,'Se eles vierem em mim, a terceira bola é minha. Não troca de lado sem me chamar.',
 opt('Ensaiar a saída de saque',[5,-7,9,0],'semi','Repetir a recepção sob as luzes da arena.'),
 opt('Guardar o celular',[0,10,2,4],'semi','Respeitar o combinado e encerrar a reunião.'))
 case 'volta':return talk(32,'Uma terça qualquer',
 'A foto do último jogo ainda está na porta da geladeira. '+(f.bolsa===0||f.bolsista?'Iuri desce da van com uma turma inteira.':f.final?'Um menino pediu para segurar a taça de Dubai e não queria mais soltar.':f.final===false?'Rosa deixou a medalha de prata ao lado do rádio.':'O quiosque voltou a abrir às seis.')+' A associação precisa de alguém para cuidar da próxima sede.',
 'Rosa','Se amanhã você não puder mais competir, o que vai te fazer levantar cedo?',
 opt('Assumir os treinos de terça',[3,-4,0,10],'caderno','Preparar a nova turma e aprender a administrar a quadra.'),
 opt('Catalogar as fitas com Bia',[0,6,4,6],'caderno','Guardar os nomes, as datas e os jogos do bairro.'))
 case 'sedeNova':return talk(34,'Depois da sessão',
 (f.volta===0?'Os alunos ficam para empilhar as cadeiras.':'Bia recolhe uma caixa de gravações que os vizinhos trouxeram.')+' O dono do terreno avisou que o contrato da quadra termina em seis anos. Você encontra uma sala vazia no centro comunitário.',
 'Bia','A gente consegue pagar o primeiro mês. Pra que vai servir essa sala?',
 opt('Montar uma associação',[0,-3,4,9],'despedida','Formar professores do bairro e procurar uma nova quadra.'),
 opt('Guardar o acervo',[0,3,0,8],'despedida','Organizar os filmes e emprestar as gravações às famílias.'))
 case 'video':return talk(16,'O vídeo da grade',
 (f.estreia?'Nico já mandou o placar de '+placar+' no grupo do clube. Sua irmã, Bia, gravou seu primeiro jogo.':'Nico manda uma mensagem. “Esquece esse '+placar+'. Amanhã a gente volta.” Sua irmã, Bia, filmou o jogo inteiro.')+' Ela apoia o celular no balcão do quiosque da sua mãe.',
 'Bia · sua irmã','Eu filmei até a hora em que o Nico te puxou do chão. Deixo essa parte?',
 opt('Publicar o lance inteiro',[0,0,3,5],'festa','Dar a Bia o primeiro vídeo da série sobre a dupla.'),
 opt('Guardar só para a gente',[4,0,6,0],'festa','Rever o lance com Nico longe dos comentários.'))
 case 'domingo':return talk(17,'Sete e doze da manhã',
 f.festa===0?'Você ainda está de chinelo e pulseira da festa. Gael aparece com dois cocos gelados. Na quadra ao lado, Raul e Vini estão ganhando de todo mundo.':'Luan termina a sequência de levantamentos. Raul, o dono da quadra de domingo, olha para você e aponta o placar.',
 'Raul · desafiante','Vou facilitar. Vocês pegam o jogo andando. Quatro a seis, saque nosso. Se virarem, o café é por minha conta.',
 opt('Aceitar o desafio',[4,-6,2,0],'cafe','Salvar dois pontos decisivos e buscar a virada.'),
 opt('Ficar no quiosque da mãe',[0,10,0,8],'ferias','Ajudar no movimento de domingo. Raul vai lembrar da recusa.'))
 case 'cafe':return set(17,'Valendo o café','Nico tira os chinelos e toma posição. A turma se junta na areia de Ipanema. Raul ajeita a bola para sacar.',2,'Raul / Vini',1,4,6,'ferias','ferias')
 case 'pacto':{
 const [title,text,quote,a,b,c,d]=pactos[p]
 return talk(19,title,text,p,quote,opt(a,[4,-4,10,3],'seletiva',b),opt(c,[3,-6,3,0],'ensaio',d))
 }
 case 'ensaio':return set(19,'O primeiro teste','O placar está empatado. '+({Nico:'Nico ainda tem graxa da oficina debaixo das unhas. A troca de turno valeu a pena.',Bento:'Bento aponta para a rede. Você sabe quem vai receber o levantamento.',Gael:'Gael acena para a câmera e pede que ninguém corte o vídeo.',Luan:'Luan bate duas vezes na coxa. Vem bola curta.'})[p],2,'Joca / Téo',1,5,5,'seletiva','seletiva',null,0)
 case 'passagem':return talk(21,'Só uma passagem',
 'A dupla juntou dinheiro para uma passagem de ônibus. Sua mãe oferece um turno no quiosque. Uma loja também propõe pagar a viagem em troca de uma gravação.',
 'Rosa · sua mãe','Tem uma chave debaixo do vaso. Se vier trabalhar comigo, chega antes das seis. Depois começa a fila do açaí.',
 opt('Assumir o turno no quiosque',[0,-9,3,12],'folga','Guardar a chave e pagar a viagem com o próprio trabalho.'),
 opt('Aceitar a gravação',[4,5,-3,0],'anuncio',camera?'A loja já viu o vídeo da Bia e quer outra gravação.':'A marca quer contar a história de vocês pela primeira vez.'))
 case 'anuncio':return talk(21,'Fora do enquadramento','O produtor separa uma camisa e pede que '+p+' espere atrás da câmera. A proposta cobre a passagem, mas a campanha leva só um nome.',
 p,'Eu fico aqui segurando a mochila ou vou ali pegar a minha camisa?',
 opt('Pedir duas camisas',[0,-4,12,4],'folga','Gravar juntos, mesmo que o cachê seja menor.'),
 opt('Fazer a campanha solo',[7,8,-12,-4],'folga','Garantir mais diárias de treino. A camisa fica com você.'))
 case 'corte':return talk(22,'Oito segundos',
 (f.cafe?'Raul ainda reclama daquele café que pagou para vocês. ':f.cafe===false?'Raul manda uma foto do recibo do café que vocês pagaram. ':'Raul lembra do desafio que você recusou no domingo. ')+
 (camera?'Ele cortou o último vídeo de Bia bem antes da sua cobertura e publicou só o erro da dupla.':'Um vídeo da transmissão mostra só o erro de vocês. Raul compartilhou o lance com uma provocação.'),
 'Raul · mensagem privada','Pode pedir a bola de novo. Domingo eu te dou a revanche.',
 opt('Ligar para Raul',[0,6,4,7],'pressao','Conversar em particular e pedir a correção do vídeo.'),
 opt('Marcar a revanche',[4,-5,4,0],'duelo','Responder em quadra. A transmissão começa no 14 a 14.'))
 case 'duelo':return set(22,'Sem cortes','Bia prende o celular na grade. Raul e Vini chegam com a mesma camisa do jogo de domingo. Desta vez, o placar vai até 18.',0,'Raul / Vini',2,14,14,'paz','paz',null,0)
 case 'paz':return talk(22,'Depois do apito',f.duelo?'Raul demora a soltar sua mão na rede. Pela primeira vez, ele perdeu na frente da câmera.':'Raul se senta ao seu lado na areia. Você espera outra provocação. Em vez disso, ele pede o celular da Bia.',
 'Raul','Fiz besteira com aquele corte. Posso gravar uma retratação agora, se quiser.',
 opt('Aceitar as desculpas',[0,4,0,10],'pressao','Aparecer ao lado dele na gravação.'),
 opt('Ir embora com a dupla',[0,3,9,-4],'pressao','Manter a rivalidade dentro da quadra.'))
 case 'telefonema':{
 const stayed=p===old
 const trust=f.anuncio===1?'Ainda tenho a foto em que fiquei de fora. ':f.ensaio?'Lembra daquele primeiro desempate? ':''
 return talk(24,stayed?'A camisa guardada':'A última mensagem',stayed?'Depois da renovação, '+p+' abre o armário e mostra a camisa do primeiro treino.':'Você assinou com '+p+'. Antes que a notícia circule, o telefone vibra. É '+old+', seu antigo parceiro.',
 old,trust+(stayed?'Quero que você me diga quando eu estiver jogando mal. Mesmo se for no meio da final.':'Queria ter ouvido de você primeiro. Dá pra gente se encontrar?'),
 opt(stayed?'Fazer um pacto':'Sentar e conversar',[0,-3,6,9],'brasil','Deixar a dupla falar sem olhar o relógio.'),
 opt('Focar no Brasil Open',[9,4,-6,-4],'brasil','Deixar a conversa para depois da competição.'))
 }
 case 'chuva':return talk(25,'A marca na parede',
 (f.brasil?'A medalha do Brasil Open ainda está na mochila. ':'Depois do Brasil Open, você queria passar uns dias longe da areia. ')+
 'Uma ressaca alagou o quiosque. Bia envia uma foto da parede com uma linha de sal acima do balcão. À noite, vocês têm um jogo de exibição.',
 'Rosa · sua mãe',f.passagem===0?'Ainda tem a chave? A porta da frente emperrou. Entra pelos fundos.':'Salvei o caderno das contas e as fotos. O resto a gente vê amanhã.',
 opt('Voltar e ajudar na limpeza',[0,-8,0,15],'caixa','Passar o dia com a família e abrir uma caixa esquecida.'),
 opt('Jogar para arrecadar fundos',[3,-6,7,0],'arrecadacao','Buscar uma virada de 13 a 16 para pagar a reforma.'))
 case 'caixa':return talk(25,'O fundo falso','Debaixo dos guardanapos há uma fita de vídeo. Na etiqueta, escrito à mão, você lê o nome da sua mãe e a palavra “final”.',
 'Bia','Olha esse uniforme. A mãe já jogava aqui antes de ter o quiosque. Como é que a gente nunca soube?',
 opt('Digitalizar a fita com Bia',[0,4,0,7],'convite','Preservar a gravação para o futuro.'),
 opt('Pedir uma aula à mãe',[10,-3,3,6],'convite','Aprender o pingo que ela usava nas finais.'))
 case 'arrecadacao':return set(25,'A renda da noite','O locutor promete dobrar a arrecadação se a dupla da casa virar o jogo. Na varanda do clube, sua mãe acompanha cada saque de pé.',6,'Dênis / Tom',3,13,16,'convite','convite')
 case 'aluno':return talk(28,'Um par de chinelos','Toda vez que sobra uma vaga na roda, um garoto chamado Iuri corre para o portão. Hoje, deixou um par de chinelos guardando lugar para você.',
 'Iuri · aluno','Você tem coragem de jogar comigo na frente do pessoal do clube?',
 opt('Jogar ao lado de Iuri',[2,-5,0,8],'duplinha','Assumir uma dupla temporária para a estreia do garoto.'),
 opt('Chamar a turma toda',[0,4,4,10],'comunidade','Dividir o treino e levar todo mundo para a Copa da Barra.'))
 case 'duplinha':return set(28,'Padrinho de quadra','Iuri recebe a primeira camisa do clube. O time do outro lado da rede aposta que ele não vai pedir uma bola sequer.',6,'Biel / Joca',1,3,3,'comunidade','comunidade','Iuri',0)
 case 'ombro':return talk(26,'Uma semana sem rede','A equipe de '+p+' cancelou os treinos da semana. Ele passou no clube para pegar a mochila e saiu sem dar tchau.',
 p,'Eu já ouvi que sou descartável uma vez. Você vai jogar a exibição com outra pessoa?',
 opt('Esperar por '+p,[0,12,13,4],'preparo','Descansar e manter a parceria até o TAFC.'),
 opt('Aceitar um convite de Raul',[8,-6,-10,0],'substituto','Jogar uma exibição ao lado do rival sem mudar a inscrição no TAFC.'))
 case 'substituto':return set(26,'Inimigos na mesma areia','Raul ajeita a rede e pergunta de que lado você prefere jogar. Ele sabe exatamente onde você costuma deixar espaço.',0,'Vini / Cadu',3,15,15,'preparo','preparo','Raul')
 case 'caderno':{
 const opening=f.final?'A bola da final de Dubai virou peso de porta na casa da sua mãe.':f.final===false?'Bia enquadrou a medalha de prata e o cartão de embarque.':f.bronze?'Iuri experimenta a medalha de bronze de Dubai.':f.convite===1?'O primeiro grupo da escola já está entrando em torneios.':f.mestres?'Depois de vencer os campeões nacionais, você passou a receber pedidos de treino.':f.bronze===false?'O quarto lugar em Dubai ainda dói quando você revê o jogo.':'A viagem para Dubai acabou ficando para outra geração.'
 return talk(32,'Um nome na lista',opening+' '+(f.aluno!=null?'Iuri, seu antigo aluno,':'Iuri, um garoto da base do clube,')+' deixa um caderno de treinos no balcão. Na última página, ele escreveu seu nome como parceiro para uma seletiva.',
 'Iuri',f.duplinha?'Você lembra do primeiro jogo que a gente ganhou?':'Se eu errar a primeira bola, você levanta a segunda pra mim?',
 opt('Entrar na seletiva com Iuri',[3,-8,-4,10],'virada','Salvar dois pontos de jogo em uma dupla temporária.'),
 opt('Treinar Iuri nos bastidores',[5,3,6,4],'treinador','Escolher como preparar a nova dupla do clube.'))
 }
 case 'virada':return set(32,'A vez de Iuri','O placar marca 15 a 17. Iuri chama a bola. A torcida começa a bater os pés no deque do clube.',6,'Cadu / Téo',3,15,17,'recado','recado','Iuri')
 case 'treinador':return talk(32,'O banco de madeira','O parceiro de Iuri acabou de errar três levantamentos. A dupla está perdendo por dois. Iuri olha para o banco.',
 'Iuri','Professor, eu continuo pedindo a bola?',
 opt('Insistir no parceiro',[0,0,8,6],'recado','Pedir que Iuri chame a próxima bola outra vez.'),
 opt('Pedir um ataque de segunda',[6,0,3,0],'recado','Aproveitar o espaço atrás do bloqueio.'))
 case 'recado':return talk(32,'O áudio que ficou salvo',
 coached?(f.virada?'Iuri virou o placar e saiu correndo para a arquibancada.':'Iuri ficou sozinho na quadra depois da derrota. Você sentou ao lado dele até apagarem as luzes.'):
 f.treinador===0?'O levantamento subiu na medida. Iuri abraçou o parceiro antes de a bola cair do outro lado.':'Iuri atacou de segunda. O bloqueador nem saiu do chão.',
 'Bia', 'Terminei de montar o filme. Queria começar com essa cena do Iuri e depois voltar para o nosso primeiro domingo.',
 opt('Contar a história do aluno',[0,4,0,8],'convocacao','Dar a primeira fala do filme a Iuri.'),
 opt('Mostrar os dois lados da rede',[0,4,5,0],'convocacao','Pedir que Bia entreviste também os antigos rivais.'))
 case 'convocacao':return talk(33,'A ligação de Raul',
 (peace?'Raul ainda guarda o vídeo da reconciliação. ':'Fazia anos que vocês só trocavam cumprimentos na rede. ')+
 'O clube vai comemorar trinta anos. Raul quer jogar com você na quadra principal. '+p+' já reservou a data.',
 'Raul',f.substituto!=null?'A gente já dividiu o mesmo lado uma vez. Vamos repetir?':'Passei a carreira tentando te tirar da quadra. Me dá um jogo do mesmo lado?',
 opt('Fazer dupla com Raul',[4,-5,-6,6],'junto','Jogar contra '+p+' e Vini. A parceria vale só para a festa.'),
 opt('Desafiar Raul com '+p,[4,-5,10,0],'classico','Decidir a rivalidade em um set de 18 pontos.'),
 opt('Dividir o microfone',[0,12,2,8],'estreiaFilme','Passar a tarde comentando as partidas dos alunos.'))
 case 'junto':return set(33,'Do mesmo lado','A torcida não sabe para quem torcer. '+p+' fica de frente para você e aponta para o fundo da quadra. Raul acha que vem pingo.',6,p+' / Vini',3,12,14,'estreiaFilme','estreiaFilme','Raul',0)
 case 'classico':return set(33,'O clássico dos domingos','Bia mostra o placar antigo no telão. '+(f.cafe?'Raul quer recuperar o dinheiro do café.':f.cafe===false?'Desta vez, é você quem quer o café de volta.':'O café que ficou pendente aos 17 anos finalmente vale um jogo.'),6,'Raul / Vini',3,0,0,'estreiaFilme','estreiaFilme',null,0)
 case 'estreiaFilme':return talk(34,'A sessão das oito',
 (help?'No quiosque reformado, Rosa prende um lençol entre dois postes. ':'A turma se aperta no espaço que sobrou do quiosque. ')+
 (f.caixa===0?'Bia conseguiu restaurar a fita da final da sua mãe. ':camera?'A primeira gravação da grade enche a tela. ':'Bia tira da mochila o vídeo que você pediu para guardar. ')+
 (f.recado===0?'Iuri gravou a abertura.':'Raul gravou a abertura.'),
 'Bia','Antes de eu apertar o play, quero saber se posso mandar o filme para o festival.',
 opt('Inscrever o filme',[0,0,0,7],'despedida','Autorizar a exibição fora do bairro.'),
 opt('Reservar a sessão para o clube',[0,5,7,3],'despedida','Guardar a cópia original com a família.'))
 case 'chave':return talk(40,'A última noite do clube',
 'Cinco anos depois da despedida, o dono do terreno vendeu a quadra. Amanhã, às sete, o caminhão leva os postes. '+(f.passagem===0?'Você ainda tem a chave do portão.':'Sua mãe entrega a você uma chave enferrujada.'),
 'Bia',f.estreiaFilme===0?'O festival devolveu a cópia do filme. Ainda dá tempo de uma sessão.':'Achei o projetor da escola. O que a gente faz antes de fechar?',
 opt('Passar o filme na parede',[0,0,0,6],'projecao','Escolher a última cena com Bia e Rosa.'),
 opt('Chamar a turma para um jogo',[0,5,3,0],'ultimadupla','Escolher uma última dupla para defender a rede do clube.'),
 ...(f.sedeNova===0&&f.volta===0?[opt('Entregar as chaves aos professores',[0,0,0,8],'creditos','Os treinos de terça e a associação garantiram uma nova sede.')]:
 f.sedeNova===1&&f.volta===1?[opt('Abrir a sala de filmes',[0,0,0,8],'creditos','As fitas catalogadas com Bia agora podem circular pelo bairro.')]:[]))
 case 'projecao':return talk(40,'O rolo que faltava',f.caixa===0?'Na imagem restaurada, sua mãe vira o jogo com um pingo.':'Rosa traz uma caixa de fitas. Na mais antiga, ela está jogando uma final naquele mesmo clube.',
 'Rosa',f.caixa===1?'Lembra da aula que eu te dei? Olha o pingo aí.':'Acho que agora você sabe de quem puxou o pingo.',
 opt('Fechar com o jogo da mãe',[0,0,0,4],'creditos','Deixar a arquibancada descobrir quem jogava ali primeiro.'),
 opt('Gravar o último som da quadra',[0,0,0,4],'creditos','Pedir um minuto de silêncio para ouvir o portão.'),
 ...(camera&&f.estreiaFilme===0?[opt('Virar a câmera para Bia',[0,0,0,8],'creditos','O primeiro vídeo e a inscrição no festival abriram esta cena.')]:[]))
 case 'ultimadupla':return talk(40,'Quatro nomes no quadro','Iuri trouxe dois alunos e uma bola. Raul chega com uma garrafa de café. '+p+' já está na areia aquecendo.',
 'Iuri','Só cabe mais um jogo antes de desmontarem a rede. Quem vai com você?',
 opt('Jogar com Iuri',[0,0,0,6],'herdeiro','Deixar o aluno decidir o ponto.'),
 opt('Jogar com Raul',[0,0,4,0],'rivais','Tentar uma virada contra '+p+' e Iuri.'),
 opt('Chamar '+p,[0,0,8,0],'origem','Reunir a dupla que encerrou a carreira.'))
 case 'herdeiro':return set(40,'O aluno pede a bola','Iuri agora dá aula na nova quadra. Ele oferece a você o lado em que costumava jogar aos dezesseis.',6,p+' / Raul',2,5,5,'creditos','creditos','Iuri',0)
 case 'rivais':return set(40,'Dois pontos de diferença','Raul oferece o último gole de café. Vocês precisam salvar dois pontos de jogo contra quem melhor conhece seu ataque.',6,p+' / Iuri',4,15,17,'creditos','creditos','Raul')
 case 'origem':return set(40,'A velha combinação',p+' bate na coxa. Faz cinco anos que vocês não jogam juntos. A senha ainda é a mesma.',6,'Iuri / Raul',3,6,6,'creditos','creditos',null,0)
 case 'creditos':{
 const key=f.chave===2?(f.sedeNova===0?'sede':'arquivo'):f.projecao===2?'estreiaBia':f.projecao===0?'tela':f.projecao===1?'fita':f.rivais?'dupla':f.herdeiro||f.origem?'farol':'fita'
 const [title,story]=epilogues[key]
 const lead=f.projecao!=null||f.chave===2?'':f.herdeiro||f.rivais||f.origem?'A última bola cai do outro lado. ':'A partida termina em derrota. A turma ainda pede mais um ponto. '
 const keepsake=f.fim==='champion'||f.fim==='legacy'?'O troféu de Dubai vai para a sala da nova quadra.':f.fim==='silver'?'Rosa leva a prata de Dubai embrulhada num pano de prato.':f.fim==='coach'||f.fim==='school'?'Os alunos carregam a rede até a nova sede.':f.fim==='roots'?'Os moradores pintam o nome da dupla na nova quadra.':f.fim==='home'?'Rosa guarda a placa do quiosque para o novo endereço.':p+' escreve a data da próxima roda na palma da sua mão.'
 return {type:'end',chapter:chapterAt(40),age:40,key,title,text:lead+story+' '+keepsake,credits:true}
 }
 default:throw Error('Etapa desconhecida')
 }
}
