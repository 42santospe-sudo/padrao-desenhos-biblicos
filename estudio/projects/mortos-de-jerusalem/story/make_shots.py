# Gera story/shots.json: cada plano começa numa frase da narração (cortes ~0.15 s antes da fala).
# Sem textos na tela (pedido do usuário). Mateus 27:45-54 e 28:1-10.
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
TOMB, NIGHT = 'sfx/amb_tomb.wav', 'sfx/amb_night.wav'
# (id, frase inicial, cena, entrada, sfx[(at, nome, ganho, extra)], (ambiente, ganho))
PLAN = [
 ('m01', 'no dia em que', '3D: vale de túmulos cavados na rocha sob céu escuro, Jerusalém no alto', 'cut',
   [(0.0, 'riser', -22, {'dur': 3.0}), (0.2, 'impact', -18, {'pitch': 0.5})], ('wind', -24)),
 ('m02', 'os mortos', 'Encosta de sepulcros de pedra, névoa; composição ampla e misteriosa', 'dip',
   [(0.6, 'heartbeat', -22, {})], (TOMB, -20)),
 ('m03', 'tumulos', 'Aproximação lenta de um túmulo entreaberto (pedra afastada um palmo)', 'cut',
   [(0.4, 'sfx/stone_roll.wav', -18, {}), (1.6, 'stinger', -20, {})], (TOMB, -18)),
 ('m04', 'jerusalem uma', 'Do Gólgota: muralhas e templo de Jerusalém ao fundo, três cruzes em silhueta', 'dip',
   [], ('wind', -22)),
 ('m05', 'jesus esta pregado', 'Gólgota: Jesus na cruz ao centro, soldados com lanças, mulheres à distância', 'cut',
   [(0.3, 'sfx/steps_soldiers.wav', -16, {})], ('wind', -22)),
 ('m06', 'desde o meiodia', 'O céu escurece aos poucos sobre a cidade; nuvens densas cobrem o sol', 'dip',
   [(0.0, 'riser', -24, {'dur': 4.0})], ('wind', -18)),
 ('m07', 'as tres', 'Gólgota na escuridão: as três cruzes contra o céu de tempestade', 'cut',
   [], ('wind', -18)),
 ('m08', 'ele da um', 'Close: Jesus na cruz ergue a cabeça para o céu (contraluz, sem violência)', 'cut',
   [(0.1, 'impact', -18, {'pitch': 0.6})], ('wind', -20)),
 ('m09', 'e entrega', 'A cabeça se inclina; a luz se apaga devagar', 'cut',
   [(0.4, 'heartbeat', -20, {})], ('wind', -24)),
 ('m10', 'e naquele', 'Silêncio: plano geral da cruz; o vento para, poeira suspensa', 'dip',
   [(0.3, 'riser', -16, {'dur': 2.0})], ('wind', -30)),
 ('m11', 'tudo desaba', 'Relâmpago e tremor: a cena inteira estremece', 'cut',
   [(0.05, 'thunder', -8, {}), (0.1, 'sfx/quake.wav', -6, {})], ('wind', -18)),
 ('m12', 'o veu', 'Santuário do templo: o grande véu se rasga de cima a baixo; luz atravessa', 'cut',
   [(0.4, 'sfx/tear.wav', -6, {}), (0.3, 'sfx/quake.wav', -14, {})], ('roomtone', -24)),
 ('m13', 'a terra treme', 'Rua de Jerusalém tremendo, pó caindo, pessoas assustadas', 'cut',
   [(0.0, 'sfx/quake.wav', -6, {}), (0.3, 'sfx/debris.wav', -10, {})], ('murmur', -18)),
 ('m14', 'as rochas', 'Uma rocha enorme racha e se parte ao meio', 'cut',
   [(0.25, 'sfx/rock_split.wav', -4, {}), (0.2, 'impact', -12, {'pitch': 0.55})], ('wind', -20)),
 ('m15', 'os sepulcros', 'As pedras dos túmulos rolam e os sepulcros se abrem', 'cut',
   [(0.1, 'sfx/stone_roll.wav', -6, {}), (0.6, 'sfx/debris.wav', -14, {})], (TOMB, -18)),
 ('m16', 'e segundo mateus', 'Dentro do túmulo aberto, uma luz suave e dourada', 'dip',
   [(0.2, 'shimmer', -20, {})], (TOMB, -20)),
 ('m17', 'muitos santos', 'Santos de roupas antigas de pé às portas dos túmulos, em luz reverente', 'cut',
   [(0.4, 'shimmer', -18, {})], (TOMB, -22)),
 ('m18', 'depois da ressurreicao', 'Amanhecer: túmulo de Jesus aberto e Jesus ressuscitado de pé na luz', 'dipWhite',
   [(0.0, 'shimmer', -16, {})], ('wind', -30)),
 ('m19', 'eles entram', 'Porta da cidade: os santos entram em Jerusalém', 'dip',
   [(0.2, 'sfx/steps_stone.wav', -16, {})], ('murmur', -24)),
 ('m20', 'e aparecem', 'Rua: moradores admirados veem os santos passarem', 'cut',
   [(0.2, 'murmur', -18, {'dur': 2.2})], ('murmur', -22)),
 ('m21', 'um centuriao', 'O centurião ao pé da cruz, olhando para cima', 'dip',
   [(0.2, 'sfx/steps_soldiers.wav', -16, {})], ('wind', -20)),
 ('m22', 'e aterrorizado', 'Close do perfil do centurião: espanto e reverência', 'cut',
   [(0.1, 'heartbeat', -18, {})], ('wind', -26)),
 ('m23', 'verdadeiramente', 'Jesus na cruz em contraluz; uma fresta de luz abre nas nuvens', 'cut',
   [], ('wind', -30)),
 ('m24', 'filho de deus', 'O centurião baixa a lança e a cabeça diante da cruz', 'cut',
   [], ('wind', -30)),
 ('m25', 'so o evangelho', 'Pergaminho antigo aberto à luz de lamparina', 'dip',
   [(0.2, 'sfx/cloth.wav', -18, {})], (NIGHT, -22)),
 ('m26', 'quem eram', 'Os túmulos abertos de novo, à noite, na névoa', 'dip',
   [], (TOMB, -18)),
 ('m27', 'o que aconteceu', 'Jerusalém adormecida ao longe, névoa sobre o vale', 'dip',
   [], (NIGHT, -20)),
 ('m28', 'a biblia nao diz', 'O pergaminho se enrola devagar; a lamparina tremula', 'dip',
   [(0.3, 'sfx/cloth.wav', -20, {})], (NIGHT, -24)),
 ('m29', 'se voce', 'Amanhecer sobre colinas: Jesus ressuscitado de pé, luz dourada', 'dipWhite',
   [(0.0, 'shimmer', -18, {})], ('wind', -30)),
 ('m30', 'comenta amem', 'Jesus contra o sol nascente, raios de luz; fim em esperança', 'cut',
   [], ('wind', -32)),
]
idx = [find(p[1]) for p in PLAN]
starts = [0.0] + [round(max(W[i - 1]['end'] + 0.02, W[i]['start'] - 0.15), 2) for i in idx[1:]]
# o túmulo entreaberto entra na pausa depois de "túmulos" (não antes da palavra)
starts[2] = round(W[idx[2]]['end'] + 0.25, 2)
shots = []
for k, p in enumerate(PLAN):
    a = starts[k]; b = starts[k + 1] if k + 1 < len(PLAN) else D
    i0 = idx[k]; i1 = idx[k + 1] if k + 1 < len(PLAN) else len(W)
    sid, _, scene, tin, sfx, amb = p
    shots.append({'id': sid, 'start': a, 'end': round(b, 2), 'line': ' '.join(w['word'] for w in W[i0:i1]), 'scene': scene,
                  'bars': 'none', 'in': {'type': tin, **({'dur': 0.4} if tin != 'cut' else {})},
                  'sfx': [{'at': at, 'name': nm, 'gain': gn, **ex} for at, nm, gn, ex in sfx], 'amb': {'name': amb[0], 'gain': amb[1]}})
def T(s): return next(x['start'] for x in shots if x['id'] == s)
# Trilha: sombria e crescente → mais forte no terremoto e nos sepulcros → recua no centurião → esperança no fim.
music = [(0, T('m04'), 'mystery', 0.35), (T('m04'), T('m06'), 'dark', 0.3), (T('m06'), T('m10'), 'dark', 0.5),
         (T('m10'), T('m11'), 'tension', 0.4), (T('m11'), T('m16'), 'epic', 0.85), (T('m16'), T('m18'), 'wonder', 0.5),
         (T('m18'), T('m21'), 'wonder', 0.55), (T('m21'), T('m25'), 'mystery', 0.15), (T('m25'), T('m29'), 'mystery', 0.3),
         (T('m29'), D - 0.3, 'hopeful', 0.6)]
out = {'title': 'Os mortos de Jerusalém ressuscitaram?', 'duration': D, 'shots': shots,
       'music': [{'start': a, 'end': b, 'mood': m, 'intensity': i} for a, b, m, i in music]}
json.dump(out, open(f'{P}/story/shots.json', 'w'), indent=1, ensure_ascii=False)
for s in shots: print(f"{s['id']} {s['start']:6.2f}-{s['end']:6.2f} ({s['end']-s['start']:4.2f}) {s['line'][:64]}")
