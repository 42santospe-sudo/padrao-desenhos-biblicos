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
- `engine/styles.js`: estilo `dore` (chiaroscuro bíblico).
- `engine/player.js`: fontes Playfair Display retas (700/900) e fonte `Digits` (números alinhados).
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

- `projects/mensagem-corpo` — Deus deixou uma mensagem no seu corpo? (16:9, 27 cenas, ~81 s). Anatomia em holograma de luz
  (azul-gelo + dourado) em `scenes/anat.js`: corpo de frente, coluna com 33 vértebras (2D e 3D na abertura), 12 pares de
  costelas, coração batendo (`beat`), cérebro com sinapses, órgãos, nervo vago, lágrima, túmulo com pedra rolando, cruz,
  colina ao amanhecer, Nova Jerusalém com 12 portas, tendas das tribos. Trilha do usuário em `config.music.file`
  (cortada no tamanho do vídeo). Sons próprios: `python3 tools-extra/sons_corpo.py <pasta>` (ambiente de laboratório,
  varredura, clique de vidro, crepitar neural, gota, pedra rolando, acorde de glória).
  Capa de Reels (1080×1920) em `projects/mensagem-corpo-capa` (projeto de 1 cena: `node render.mjs --project ... --stills 1`).

## Som próprio (sem arquivos de terceiros)
- `python3 tools-extra/sons_palacio.py estudio estudio/projects/<slug>/sfx` sintetiza: água (jarro, mãos, gotas), passos em
  pedra, passos de soldados, tecido, correntes, porta e ambientes em loop (palácio, Herodes/tochas, quarto à noite).
  Normalize para −18 LUFS antes de usar (ver projeto pilatos).
- `audio/mix.py` aceita caminho de arquivo tanto em `sfx` quanto em `amb` (ex.: `"amb": {"name": "sfx/amb_palace.wav"}`).
- Conferência: a narração deve ficar 13–20 dB acima de música+efeitos (`mix.py --no-voice` gera só a cama para medir).

## Novo vídeo
Crie `estudio/projects/<slug>` com `tools/new_project.py`, reaproveite `projects/judas/scenes/cast.js` e
`scenes/sets/sets.js` (personagens com manto, perfil de Judas, palavras de impacto, cenários) e escreva novas cenas.
