# Padrão Desenhos Bíblicos — instruções para o Claude

Este repositório guarda o estúdio de vídeos animados bíblicos do usuário. Fale sempre em português do Brasil, de forma simples.

**Antes de qualquer vídeo, leia `PADRAO_DOS_VIDEOS.md`** e siga-o. Referência aprovada: `estudio/projects/judas`.

## Preparar o ambiente (uma vez por sessão)
1. Instalar o plugin: ele está em `plugin/growkaz-stickman.plugin` (zip). Crie um marketplace local com ele e rode
   `claude plugin marketplace add <pasta>` e `claude plugin install growkaz-stickman@<marketplace>`.
   As skills do plugin (make-2d-video, render-video, video-sound…) explicam o pipeline. A pasta do estúdio
   **já existe** em `estudio/` (com ajustes): use-a, não copie o kit do plugin por cima.
2. Dentro de `estudio/`: `npm install` e `pip install numpy scipy faster-whisper`.
3. Navegador: `render.mjs` já usa o Chromium pré-instalado em `/opt/pw-browsers/...` se existir
   (ou a variável `CHROME_PATH`). Não rode `npx playwright install`.
4. Whisper baixa o modelo do huggingface.co (já liberado na rede do ambiente).

## Ajustes feitos no estúdio (em relação ao kit original do plugin)
- `engine/styles.js`: estilo `dore` (chiaroscuro bíblico) e estilo `sa90` (mundo aberto anos 90).
- `engine/player.js`: fontes Playfair Display retas (700/900), fonte `Digits` (números alinhados), `Bungee` e `Anton`
  (`@fontsource/bungee`, `@fontsource/anton` no package.json).
- `render.mjs`: `CHROME_PATH` / Chromium pré-instalado.
- `audio/mix.py`: opção `--no-voice` (trilha sem narração, só se o usuário pedir).
- `tools-extra/coins.py`: sintetiza sons de moedas de prata. `tools-extra/make_shots.py`: exemplo de geração do shots.json.

## Se a rede de pacotes estiver bloqueada (npm/pip/huggingface recusados)
O git do GitHub costuma funcionar mesmo assim. Monte o `estudio/node_modules` assim:
- Three.js r169: `git clone --depth 1 --filter=blob:none --sparse https://github.com/mrdoob/three.js /tmp/three_src`,
  `git sparse-checkout set --no-cone /build/ /examples/jsm/postprocessing/ /examples/jsm/shaders/`,
  `git fetch --depth 1 --filter=blob:none origin tag r169 && git checkout r169`; copie `build/` e `examples/jsm/` para
  `node_modules/three/` (com um package.json `{"name":"three","type":"module","main":"build/three.module.js"}`).
- Fontes: clone esparso de `google/fonts` (`/ofl/playfairdisplay/`, `/ofl/nunito/`) e copie os `.ttf` variáveis para os
  nomes `.woff2` que o `player.js` pede em `node_modules/@fontsource/...` (o Chrome aceita TTF com esse nome).
- Playwright: `ln -s /opt/node-tools/node_modules/playwright node_modules/playwright` (e `playwright-core`).
- Sem Whisper: `python3 tools-extra/align_pausas.py estudio/projects/<slug>` alinha o roteiro pelas pausas do áudio
  (usado no vídeo `sete-tacas`, ficou preciso por frase).

## Vídeos feitos
- `projects/judas` — Judas foi para o céu ou para o inferno (referência aprovada).
- `projects/sete-tacas` — As 7 taças do Apocalipse (49 cenas, anjo derramando a taça como motivo recorrente,
  pares espelhados; peças reutilizáveis em `scenes/kit.js`: anjo com asas, taça, jorro, mar, dragão, besta, exército, cidade).

- `projects/pilatos` — Pilatos: o homem que condenou um inocente. **Vertical 9:16 (1080×1920)** para Shorts/Reels/TikTok,
  a pedido do usuário. Peças em `scenes/kit.js`: perfil de Pilatos (sem capuz, manto vermelho com fíbula), soldado com elmo,
  pretório romano, varanda com multidão (`mob` com punhos e tochas), palácio de Herodes, mãos/jarro/bacia/água.
  Narração com 2,6 s de silêncio acrescentado no fim (`input/voiceover_pad.mp3`) para a pergunta final "respirar".

- `projects/anos-90` — "Acordando em 1995" (16:9, 25 cenas, **todas em 3D**): estilo `sa90` (jogo de mundo aberto
  anos 90: low-poly, cel-shading, contorno preto, neblina quente de cidade). Sem logo/nome/personagens de jogos reais.
  Peças em `scenes/kit.js`: herói articulado (`person(HERO)`: bigode, camisa preta com faixa branca, bermuda, chinelo)
  com `reach()` (IK de braço) e `lookAt()`; pedestres coloridos; rua (`street`), casa do herói (`heroHouse` + `room90`),
  quarto moderno, carros/lowrider, palmeiras, orelhão, locadora (fachada + interior), telhado com cidade, torres do
  futuro; telas animadas (PC conectando, jogo pixelado, celular); cartões "DIA N" e pergunta final (fonte Bungee).
  Trilha: `python3 tools-extra/boombap.py estudio <saida.wav>` (boom-bap/G-funk 90 BPM sintetizado).
  Efeitos: `python3 tools-extra/sons_anos90.py estudio <pasta>` (modem, orelhão, K7, CD, sons de jogo, ambientes).

## Som próprio (sem arquivos de terceiros)
- `python3 tools-extra/sons_palacio.py estudio estudio/projects/<slug>/sfx` sintetiza: água (jarro, mãos, gotas), passos em
  pedra, passos de soldados, tecido, correntes, porta e ambientes em loop (palácio, Herodes/tochas, quarto à noite).
  Normalize para −18 LUFS antes de usar (ver projeto pilatos).
- `audio/mix.py` aceita caminho de arquivo tanto em `sfx` quanto em `amb` (ex.: `"amb": {"name": "sfx/amb_palace.wav"}`).
- Conferência: a narração deve ficar 13–20 dB acima de música+efeitos (`mix.py --no-voice` gera só a cama para medir).

## Novo vídeo
Crie `estudio/projects/<slug>` com `tools/new_project.py`, reaproveite `projects/judas/scenes/cast.js` e
`scenes/sets/sets.js` (personagens com manto, perfil de Judas, palavras de impacto, cenários) e escreva novas cenas.
