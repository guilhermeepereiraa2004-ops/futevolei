# Maré Alta

Jogo de futevôlei em Three.js para computador e celular, com partidas contra a máquina, treino de gestos e salas online.

[Jogar no navegador](https://mare-alta-6.futevolei-br.workers.dev/) · [Guia do jogo](work/Guia.md) · [Desenvolvimento](work/LEIA-ME.md) · [Publicação](work/Publicacao.md)

## Executar localmente

Com Node.js 24 instalado, execute na raiz do repositório

```sh
npm ci --prefix work
node work/build.cjs
node work/server.cjs
```

Abra [127.0.0.1:4186](http://127.0.0.1:4186/). A compilação gera os arquivos locais em `outputs/` e os arquivos estáticos para o Worker em `work/public6/`. A partida local funciona sem configurar Cloudflare ou Neon.

## Testar

Com o Chrome instalado, use `node work/impacto.cjs` para verificar os ataques e as aterrissagens e `node work/equilibrio.cjs` para simular defesas.

## Animações

[Captura de movimento](work/Captura.md) explica quais trechos foram aproveitados, os limites da estimativa por vídeo e como reproduzir o processamento local. Os ângulos filtrados já acompanham o jogo.
