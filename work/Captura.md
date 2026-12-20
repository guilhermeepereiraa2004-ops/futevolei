# Captura de movimentos no Maré Alta

O jogo usa uma seleção de oito trechos da [partida de referência](https://youtu.be/wmYG8jcZHNA). Cada trecho segue um jogador. A filmagem de uma única câmera permite estimar a postura, com incerteza na profundidade, na identificação dos lados do corpo e nas articulações encobertas. O número de quadros abaixo corresponde à seleção final de cada lance.

| Tempo aproximado do toque | Uso | Quadros a 60 Hz |
| --- | --- | ---: |
| 02:07,25 | Peito no treino e em devoluções | 90 |
| 02:10,20 | Preparação e saída da cabeçada | 93 |
| 06:06,75 | Saque | 61 |
| 06:07,99 | Defesa de peito | 42 |
| 06:09,56 | Levantamento de peito | 70 |
| 06:10,76 | Passada e impulsão do Shark | 30 |
| 08:15,87 | Recepção de saque | 71 |
| 16:18,62 | Giro e extensão do Shark | 34 |

## Como funciona

O MediaPipe Pose Landmarker Lite acompanha 33 pontos por quadro dentro de recortes móveis. A leitura dos Sharks usa rotação do recorte e correção das coordenadas na saída. O primeiro rastreamento perde o chute na inversão, então usamos somente a impulsão desse lance. No segundo, usamos o giro e a aproximação ao contato. O jogo mantém a aterrissagem animada manualmente.

O ajuste usa a inclinação projetada do tronco e as amplitudes de ombros, cotovelos, quadris e joelhos. O filtro usa uma janela triangular de até sete quadros. O módulo `captured.js` guarda nove ângulos em milirradianos por amostra a 30 Hz. `retarget.js` interpola os dados e limita a correção conforme o apoio dos pés e o tipo de toque. Nos 44 ms de cada lado do impacto a pose do jogo preserva o encaixe com a bola. Um clipe pessoal do treino substitui a correção padrão para o gesto escolhido.

## Reproduzir a extração

O jogo já inclui os ângulos necessários. Para reprocessar a mesma edição, use uma cópia autorizada de 1920 × 1080 a 60 quadros por segundo, com início e duração idênticos, em `outputs/Partida-wmYG8jcZHNA.mp4`. Os recortes, tempos e máscaras são específicos dessa gravação. É necessário ter o Chrome e o FFmpeg disponíveis. Após instalar as dependências, execute na raiz do projeto

```sh
node work/build.cjs
node work/capture/make.cjs
node work/capture/track.cjs
node work/capture/fit.cjs
node work/build.cjs
node work/capture/test.cjs
node work/impacto.cjs
```

Os recortes temporários e rastreamentos ficam em `work/scout/`. As estimativas dos pontos e os ângulos filtrados ficam em `outputs/Captura.json`. A coluna de visibilidade é uma estimativa do detector. Os pontos tridimensionais têm origem no centro do quadril. As coordenadas do recorte são normalizadas. O jogo dispensa a gravação original e não faz análise de vídeo durante uma partida.

Para renderizar a demonstração do treino em `outputs/Gestos.mp4`, execute `node work/previa-captura.cjs`.
