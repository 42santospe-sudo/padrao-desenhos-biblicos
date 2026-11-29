# Padrão aprovado para os próximos vídeos

Referência aprovada: projeto `projects/judas` (versão COM narração).

- **Entrega principal:** vídeo final COM a narração do usuário mixada (volume padrão YouTube, −14 LUFS).
  Entregar SÓ esse arquivo. A versão sem narração e a trilha `.wav` separada apenas se o usuário pedir
  (para economizar créditos).
- **Formato:** 16:9, 1920×1080, 24 fps, sem barras pretas (`bars: "none"`), sem legendas.
- **Visual:** estilo `dore` (sombras azul-escuras, terrosos, dourado). Personagens como silhuetas com manto,
  capuz e luz de contorno (`scenes/cast.js`: `robed`, `profile`). Sem rostos de desenho animado.
  Uma cena 3D de abertura. Movimento de câmera em todas as cenas.
- **Textos:** só palavras de impacto curtas (fonte Playfair Display + números "Digits"), sincronizadas
  com a fala, mais as referências bíblicas pequenas no canto superior esquerdo.
- **Som:** música gerada por humor de cena, efeitos sincronizados (impactos, risers, vento, passos,
  batidas de coração), moedas sintetizadas quando houver. Música −13 dB e efeitos −3 dB no `config.json`.
- **Fluxo:** transcrever com Whisper `small` (idioma `pt`) usando o roteiro → planejar as cenas →
  folha de contato → prévia de 30 s → render final → mixagem (`audio/mix.py`, `--no-voice` para a versão sem voz).
- Não inventar acontecimentos bíblicos nem apresentar interpretações como fatos.
