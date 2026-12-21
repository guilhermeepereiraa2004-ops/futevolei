# Maré Alta

O jogo pronto está no arquivo HTML da entrega. Para editar e recompilar, instale Node.js 22 ou 24 e extraia o ZIP. Dentro da pasta que contém package.json, execute `npm ci` e `node build.cjs`. A geração cria ou atualiza `../outputs/Maré Alta.html`. O desenvolvimento usou Node.js 24 e Chrome no Windows.

O servidor local é opcional. Após compilar, execute `node server.cjs` na pasta do código ou `node Servidor.cjs` na pasta de saída. Acesse http://127.0.0.1:4186/. O pacote incorpora ws e sua licença no servidor. Para o Git, mantenha a pasta work com package.json e os fontes na raiz do projeto. A compilação na raiz usa `node work/build.cjs`.

- sala.js contém as regras compartilhadas pelo Worker e pelo servidor local. online.js controla o convite, os pacotes de poses, a medição da conexão e a retomada da sala.
- worker.mjs usa Durable Objects com SQLite. Cada código de sala é isolado. As poses seguem pelos WebSockets e o Neon recebe um registro por rodada encerrada. resultados.mjs fornece os comandos parametrizados. A chave da partida evita duplicar resultados.
- O diretório public6 é gerado por build.cjs e contém apenas o conteúdo publicado. Não coloque segredos ali. O arquivo de configuração é wrangler.jsonc. Veja Publicacao.md para o modo gratuito e as etapas de publicação.
- jornada.js e historias.js definem a história da carreira, as escolhas, os parceiros, os níveis de dificuldade e os finais. O histórico local mare.historia.1 é independente do circuito. O campo legacySteps conserva a sequência das partidas já registradas na primeira versão. A partir da próxima ação, a carreira passa a incluir os episódios novos. Na raiz, execute `node work/historia.cjs` e `node work/historia-ui.cjs` após a compilação para testar os caminhos e a integração com as partidas.
- Para gerar uma prévia em tempo real e câmera lenta, execute `node work/preview-block.cjs` com FFmpeg instalado. A simulação saca contra a máquina e grava uma tentativa bem-sucedida de bloqueio.
- Execute `node work/bloqueio.cjs` para testar a defesa sem avanço automático, a preparação manual e o cancelamento, o tempo do bloqueio, o alcance do pé, a cobertura e os comandos locais e online. Os testes de pontuação e revanche são `node work/pontos.cjs` e `node work/revanche.cjs`.
- gamepad.js lê controles padrão do navegador. Execute `node work/gamepad.cjs` para conferir os menus, o saque, os toques e a troca de controle com dispositivos simulados.
- menus.css define os menus e o enquadramento de hero.webp. choices.js apresenta as opções dos campos do jogo com navegação por teclado, mouse e toque. Depois da compilação, execute `node work/menus.cjs` na raiz para testar a interface.
- stride.js determina o apoio de cada tornozelo no espaço da quadra e resolve quadril, joelho e tornozelo.
- performance.js mede o ritmo de renderização e controla a qualidade. touch.js trata o direcional e os gestos com o dedo.
- motion.js calcula os ângulos de um vídeo escolhido localmente. O módulo de análise só é importado ao clicar em Aplicar movimento. app.cjs serve os recursos de instalação, o cache offline, o HTML e as rotas opcionais de movimento.
- offline.cjs gera Movimento.dat com o pacote MediaPipe Tasks Vision, o modelo Pose Landmarker Lite e os textos de licença. A cópia do módulo web tem o envio de diagnósticos desativado na compilação. O servidor também restringe conexões do aplicativo à própria origem. Use o arquivo de versões travadas. Ao trocar a biblioteca, revise essa modificação e repita o teste sem rede externa.
- season.js inclui as parcerias, os atributos e a progressão local.
- places.js aplica as faixas de atlas.webp e anima o ambiente.
- server.cjs e salas.cjs implementam o servidor de sala e os torneios por WebSocket. Host padrão 127.0.0.1, porta padrão 4186. A classificação é volátil, sem contas. Não há reconexão automática.
- index.html contém a interface e os estilos.
- game.js controla as partidas, entradas, menus, câmera e competições.
- athlete.js define os modelos, as poses, as transições e o apoio do joelho e o toque com o peito do pé.
- player.json contém os dados anatômicos já preparados para o jogo. Não é necessário regenerá-los para compilar. A malha e os pesos foram adaptados de arquivos CC0 do [MakeHuman](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data). O script opcional anatomy.cjs documenta a conversão a partir dos arquivos em assets. Execute com node anatomy.cjs se alterar os parâmetros da malha.
- rally.js calcula trajetória, efeito, vento e decisões táticas.
- stadium.js gera a bola, a torcida e o placar da arena.
- director.js grava e interpola as articulações para o replay e gera sons de impacto e aplausos.
- court.js cria o ambiente 3D em Three.js.
- build.cjs reúne o JavaScript, as fontes, as imagens e os avisos de licenças no HTML autônomo.
- Guia.md documenta as escolhas de regras, referências e limitações.

Para rodar os testes, organize o código na subpasta work de uma pasta vazia, compile e, a partir da pasta pai, execute `node work/rules.cjs`, `node work/sim.cjs` e `node work/test.cjs`. Os testes usam Chrome instalado e Playwright Core. O teste `node work/recepcao.cjs` verifica os gestos automáticos, o deslocamento nas quatro direções e o levantamento manual. O teste `node work/defesas.cjs` verifica a distância entre a bola e os braços na recepção, o levantamento com Z, X e C e a seleção da rasgada pelo mesmo Z usado em toda defesa. Os testes `node work/tempo.cjs` e `node work/tempo-online.cjs` verificam o tempo dos toques e a confirmação do comando do convidado. O comando adicional `node work/combos.cjs` confere as letras e combinações. Os testes quarta.cjs e momentos.cjs verificam carreira, rebote, Voo da Águia, controle simulado e replays. sessions.cjs usa o servidor compilado e quatro páginas no Chrome. torneio.cjs verifica as três rodadas pelo protocolo de salas com placares de teste. O teste de regras confere transições de placar e rodízio. O simulador completa nove partidas a sete pontos alternando ataques. Use também `node work/evolucao.cjs` para verificar as variações de ataque, a potência e o placar depois do replay e `node work/rede.cjs` para verificar bloqueio e fita. O teste `node work/checkfoot.cjs` mede o ajuste da bola no instante da rasgada em nove distâncias. As pontuações variam. A instrumentação de diagnóstico não faz parte do jogo compilado.

## Ferramentas da versão 5.0

O arquivo pose.task é o [Pose Landmarker Lite](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task) em precisão float16, revisão 1. O SHA-256 é 59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a. A licença e o aviso do MediaPipe acompanham o módulo em /motion/LICENSE e /motion/NOTICE no servidor. A versão local do módulo descarta os registros de diagnóstico antes do envio.

- Com a pasta work organizada conforme a seção de testes, rode `node work/quinta.cjs` para testar o Chrome com toque emulado, os controles, perfis e cache offline. Passe como argumento um vídeo de uma pessoa de corpo inteiro para exercitar a captura. Exemplo com um arquivo local, `node work/quinta.cjs clipe.mp4`. Use `node work/gestos5.cjs` para verificar ajustes automáticos e oito comandos por toque.
- Para gerar Atleta.glb depois de compilar, use `node work/modelo.cjs`. O script exporta o atleta inicial e 20 clipes, com 15 articulações. Reabre o resultado no Three.js e verifica os clipes. No Blender use Arquivo, Importar, glTF 2.0. Detalhes de pele e uniforme que dependem dos shaders do navegador podem aparecer diferentes. O HTML usa a malha de player.json diretamente. A exportação é unidirecional.
- `node work/previa5.cjs` gera a sequência de demonstração na pasta work/film5. A prévia usa as animações do jogo a 30 quadros por segundo. A velocidade de exibição em uma partida depende do aparelho.
