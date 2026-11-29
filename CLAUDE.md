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

## Novo vídeo
Crie `estudio/projects/<slug>` com `tools/new_project.py`, reaproveite `projects/judas/scenes/cast.js` e
`scenes/sets/sets.js` (personagens com manto, perfil de Judas, palavras de impacto, cenários) e escreva novas cenas.
