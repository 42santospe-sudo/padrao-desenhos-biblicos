# Gera story/shots.json: cada plano começa numa frase do roteiro (cortes ~0.15 s antes da fala).
import json, re, unicodedata, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(f'{P}/timeline/words.json'))['words']
def nz(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
toks = [nz(w['word']) for w in W]
pos = 0
def find(snip):
    global pos
    s = [nz(x) for x in snip.split()]
    for i in range(pos, len(toks)):
        if toks[i:i+len(s)] == s: pos = i + 1; return i
    raise SystemExit('não achei: ' + snip)
D = json.load(open(f'{P}/config.json'))['duration']
# Som: ambientes próprios em sfx/ (tools-extra/sons_palacio.py) + biblioteca do estúdio. Efeitos só onde têm propósito.
PAL, HER, NIT = 'sfx/amb_palace.wav', 'sfx/amb_herod.wav', 'sfx/amb_night.wav'
# (id, frase inicial, cena, entrada, sfx[(at, nome, ganho, extra)], (ambiente, ganho))
PLAN = [
 ('p01', 'o homem mais frio', 'Gancho: perfil de Pilatos na penumbra fria, aproximação lenta', 'cut',
   [(0.0, 'riser', -22, {'dur': 4.0}), (0.3, 'impact', -16, {'pitch': 0.5})], (PAL, -24)),
 ('p02', 'nao estava julgando', 'Do alto da sede, Pilatos olha Jesus de pé, sozinho na luz', 'dip',
   [], (PAL, -22)),
 ('p03', 'mas talvez', 'Close: mão de Pilatos aperta o braço da cadeira; sombra avança: TARDE DEMAIS', 'cut',
   [(0.1, 'heartbeat', -18, {}), (1.0, 'stinger', -16, {})], (PAL, -24)),
 ('p04', 'pilatos estava acostumado', 'Pretório: Pilatos sentado no alto, prisioneiros acorrentados abaixo', 'dip',
   [(0.2, 'sfx/chains.wav', -14, {}), (0.4, 'sfx/steps_soldiers.wav', -12, {})], (PAL, -20)),
 ('p05', 'rebeldes e homens', 'Homens ajoelhados implorando diante da sede', 'cut',
   [(0.3, 'sfx/cloth.wav', -16, {})], (PAL, -20)),
 ('p06', 'mas jesus era diferente', 'Jesus de pé, sereno, na luz: DIFERENTE', 'dipWhite',
   [(0.0, 'shimmer', -18, {})], (PAL, -24)),
 ('p07', 'diante das acusacoes', 'Sacerdotes apontam e acusam; Jesus em silêncio: SILÊNCIO', 'cut',
   [(0.0, 'murmur', -22, {'dur': 1.6})], (PAL, -22)),
 ('p08', 'nao implorava', 'Perfil de Jesus, calmo, olhar baixo, luz quente', 'cut',
   [], (PAL, -26)),
 ('p09', 'pilatos interrogou', 'Salão de colunas: Pilatos e Jesus frente a frente', 'dip',
   [(0.2, 'sfx/steps_stone.wav', -12, {})], (PAL, -20)),
 ('p10', 'entao tentando escapar', 'Pilatos dá as costas e se afasta', 'cut',
   [(0.2, 'sfx/cloth.wav', -14, {}), (0.6, 'sfx/steps_stone.wav', -14, {})], (PAL, -22)),
 ('p11', 'enviou jesus a herodes', 'Soldados conduzem Jesus pela rua à noite, com tochas', 'dip',
   [(0.0, 'sfx/steps_soldiers.wav', -10, {}), (1.8, 'sfx/door.wav', -12, {})], ('wind', -26)),
 ('p12', 'mas herodes', 'Herodes no trono com coroa, salão de tochas; Jesus calado diante dele', 'cut',
   [(0.1, 'whoosh', -22, {'pitch': 0.6})], (HER, -18)),
 ('p13', 'depois de zombar', 'Zombaria: manto brilhante posto em Jesus; risos em silhueta; devolvido', 'cut',
   [(0.2, 'sfx/cloth.wav', -12, {}), (1.6, 'sfx/steps_soldiers.wav', -14, {})], (HER, -18)),
 ('p14', 'agora o governador', 'Pilatos sozinho na varanda ao amanhecer: ESCOLHA', 'dip',
   [(0.3, 'heartbeat', -20, {})], ('wind', -26)),
 ('p15', 'sua propria esposa', 'Mensageiro entrega o recado a Pilatos', 'cut',
   [(0.2, 'sfx/steps_stone.wav', -16, {}), (1.2, 'sfx/cloth.wav', -16, {})], (PAL, -26)),
 ('p16', 'nao se envolvesse', 'A esposa no quarto, à luz de uma lamparina: JUSTO', 'dip',
   [], (NIT, -22)),
 ('p17', 'pois havia sofrido', 'Sonho inquieto: a esposa dorme agitada, uma luz distante entre sombras', 'dip',
   [(0.2, 'riser', -24, {'dur': 2.4}), (0.5, 'heartbeat', -22, {})], (NIT, -24)),
 ('p18', 'pilatos sabia', 'Close do perfil de Pilatos: INOCENTE', 'cut',
   [(0.05, 'impact', -18, {'pitch': 0.6})], (PAL, -24)),
 ('p19', 'mesmo assim', 'A multidão abaixo da varanda exige; punhos e tochas: CONDENAÇÃO', 'cut',
   [(0.4, 'murmur', -14, {'dur': 2.6})], ('murmur', -20)),
 ('p20', 'ele ofereceu', 'Na varanda, Pilatos aponta para os dois prisioneiros', 'cut',
   [(0.5, 'sfx/chains.wav', -16, {})], ('murmur', -18)),
 ('p21', 'jesus ou barrabas', 'Quadro dividido: Jesus na luz em cima, Barrabás na sombra embaixo', 'cut',
   [(0.0, 'stinger', -16, {})], ('murmur', -18)),
 ('p22', 'um homem conhecido', 'Barrabás de perto, correntes, luz vermelha', 'cut',
   [(0.1, 'sfx/chains.wav', -12, {})], ('murmur', -17)),
 ('p23', 'e a multidao escolheu', 'A multidão grita e ergue os punhos: BARRABÁS!', 'cut',
   [(0.85, 'cheer', -12, {}), (1.1, 'impact', -12, {'pitch': 0.7})], ('murmur', -14)),
 ('p24', 'pilatos ainda', 'Pilatos ergue a mão tentando acalmar; a multidão pressiona', 'cut',
   [(0.0, 'murmur', -14, {'dur': 2.0})], ('murmur', -15)),
 ('p25', 'mas o medo', 'Perfil de Pilatos; sombras de punhos crescem atrás: MEDO', 'cut',
   [(0.2, 'riser', -16, {'dur': 4.0}), (0.6, 'heartbeat', -14, {})], ('murmur', -16)),
 ('p26', 'entao diante de todos', 'Varanda: servo traz a bacia diante da multidão', 'dip',
   [(0.1, 'sfx/steps_stone.wav', -14, {})], ('murmur', -20)),
 ('p27', 'lavou as maos', 'Close: água do jarro sobre as mãos de Pilatos', 'cut',
   [(0.0, 'sfx/water_pour.wav', -6, {}), (0.6, 'sfx/hands_wash.wav', -8, {})], (PAL, -26)),
 ('p28', 'tentando se isentar', 'Mãos pingando sobre a bacia; o reflexo escuro', 'cut',
   [(0.0, 'sfx/drips.wav', -8, {})], (PAL, -26)),
 ('p29', 'mas uma pergunta', 'A sede vazia, a bacia, a toalha, poeira na luz', 'dip',
   [], (PAL, -28)),
 ('p30', 'de que adianta', 'Mãos ainda molhadas na penumbra; silêncio final', 'dip',
   [(1.0, 'sfx/drips.wav', -14, {})], (PAL, -36)),
]
idx = [find(p[1]) for p in PLAN]
starts = [0.0] + [round(max(W[i - 1]['end'] + 0.02, W[i]['start'] - 0.15), 2) for i in idx[1:]]
shots = []
for k, p in enumerate(PLAN):
    a = starts[k]; b = starts[k + 1] if k + 1 < len(PLAN) else D
    i0 = idx[k]; i1 = idx[k + 1] if k + 1 < len(PLAN) else len(W)
    sid, _, scene, tin, sfx, amb = p
    shots.append({'id': sid, 'start': a, 'end': round(b, 2), 'line': ' '.join(w['word'] for w in W[i0:i1]), 'scene': scene,
                  'bars': 'none', 'in': {'type': tin, **({'dur': 0.4} if tin != 'cut' else {})},
                  'sfx': [{'at': at, 'name': nm, 'gain': gn, **ex} for at, nm, gn, ex in sfx], 'amb': {'name': amb[0], 'gain': amb[1]}})
def T(s): return next(x['start'] for x in shots if x['id'] == s)
# Trilha: mistério/tensão no início, cresce no dilema, sobe na escolha de Barrabás, ápice na lavagem das mãos,
# depois recua para a pergunta final e termina antes do silêncio.
music = [(0, T('p04'), 'mystery', 0.35), (T('p04'), T('p11'), 'tension', 0.3), (T('p11'), T('p14'), 'dark', 0.35),
         (T('p14'), T('p16'), 'tension', 0.35), (T('p16'), T('p18'), 'mystery', 0.25), (T('p18'), T('p21'), 'tension', 0.5),
         (T('p21'), T('p26'), 'epic', 0.6), (T('p26'), T('p29'), 'sad', 0.8), (T('p29'), 91.3, 'sad', 0.2)]
out = {'title': 'Pilatos: o homem que condenou um inocente', 'duration': D, 'shots': shots,
       'music': [{'start': a, 'end': b, 'mood': m, 'intensity': i} for a, b, m, i in music]}
json.dump(out, open(f'{P}/story/shots.json', 'w'), indent=1, ensure_ascii=False)
for s in shots: print(f"{s['id']} {s['start']:6.2f}-{s['end']:6.2f} ({s['end']-s['start']:4.2f}) {s['line'][:64]}")
