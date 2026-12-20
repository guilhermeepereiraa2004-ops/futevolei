# Maré Alta 6.0 • publicação gratuita

O jogo está publicado em [mare-alta-6.futevolei-br.workers.dev](https://mare-alta-6.futevolei-br.workers.dev/). O projeto mare-alta-6 no Neon Free está ligado ao Worker por um segredo do Cloudflare. O acesso de jogo foi limitado a SELECT e INSERT em mare6_partidas. A atualização do servidor pode interromper partidas em andamento.

O projeto usa Workers Free, arquivos estáticos do Workers e Durable Objects com SQLite. O banco de resultados usa o Neon Free. As salas funcionam mesmo sem o banco. Nenhuma rotina do aplicativo troca de plano, registra domínio ou pede dados de cartão.

## Antes de publicar

- Confirme na conta selecionada que Workers e Neon estão no plano Free, sem método de pagamento. Se a plataforma exigir cobrança, interrompa a configuração. Verifique de novo antes de uma nova publicação.
- Use o subdomínio gratuito workers.dev. Não há necessidade de domínio próprio, R2, Workers Paid ou complemento pago.
- O plano Free tem limites. O serviço online poderá ficar indisponível se uma cota terminar. Os limites e condições são controlados pelos provedores. Consulte [Workers](https://developers.cloudflare.com/workers/platform/pricing/), [Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/) e [Neon](https://neon.com/pricing).
- A publicação disponibiliza a página, o jogo e os seus recursos. O código do Worker, as credenciais, os logs e as pastas de desenvolvimento ficam fora de public6. Use a pasta public6 exclusivamente para os arquivos gerados.

## Desenvolvimento local

Na pasta do código use Node.js 24, `npm ci` e `node build.cjs`. O comando `node server.cjs` inicia o servidor portátil na porta 4186. Para experimentar o Worker localmente, execute `npx wrangler dev --local --port 4191`. Para conferir o pacote sem envio use `npx wrangler deploy --dry-run`.

Com o simulador já iniciado, `node sexta.cjs 4191` confere dois navegadores, o convite, a entrega dos movimentos, a reconexão e a busca automática. `node banco-teste.mjs` testa o PostgreSQL local pelo PGlite. O script usa uma base temporária.

## Para reproduzir a publicação em outra conta

1. Na conta Cloudflare Free, autorize o Wrangler para Workers. Confira a conta em `npx wrangler whoami`. Se já existir um Worker mare-alta-6 que pertença a outro projeto, escolha outro nome no arquivo wrangler.jsonc.
2. Com o plano correto confirmado e o subdomínio workers.dev ativo, `npx wrangler deploy` publica os arquivos e o Worker. O comando não é executado durante a compilação ou os testes.
3. Em um projeto Neon Free dedicado ao jogo, execute neon.sql uma vez no editor SQL. A tabela armazena o identificador da rodada, data, quadra, placar, apelidos públicos, equipes e pontos. Use uma função de banco com permissões de leitura e inserção apenas na tabela do jogo.
4. No painel do Worker, configure o segredo DATABASE_URL com a conexão TLS do Neon, de preferência com pool. Também é possível usar `npx wrangler secret put DATABASE_URL` com entrada oculta. Nunca inclua a conexão no HTML, no Git, no chat ou na pasta pública.
5. Confira /api/ranking. Sem o segredo ou se o banco falhar, o jogo avisa que o ranking está indisponível. Quando conectado, a rota retorna a lista de pontuações. Faça um duelo de teste em duas redes e confira a classificação após um minuto.

O resultado de cada rodada tem uma chave única e a gravação repetida é ignorada. Não há controle de identidade ou validação independente do resultado enviado pelo anfitrião. O ranking é recreativo. A carreira individual continua no próprio navegador. Não há migração automática do progresso entre endereços.
