# Gera story/shots.json: cada plano começa numa frase da narração (cortes ~0.15 s antes da fala).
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
CAV, WND, DRN = 'sfx/amb_cavern.wav', 'wind', 'sfx/amb_drone.wav'
# (id, frase inicial, cena, entrada, sfx[(at, nome, ganho, extra)], (ambiente, ganho))
PLAN = [
 # CENA 1 — o mistério
 ('j01', 'o que jesus foi', '3D: portões monumentais de pedra na névoa; silhueta de Jesus diante deles, luz celestial distante; aproximação lenta', 'cut',
   [(0.0, 'impact', -10, {'pitch': 0.45}), (0.2, 'sfx/boom_low.wav', -10, {})], (DRN, -18)),
 # CENA 2 — os três dias
 ('j02', 'entre a cruz', 'Cruz vazia no alto da colina ao entardecer, pano ao vento', 'dip',
   [(0.0, 'sfx/wind_gust.wav', -14, {})], (WND, -20)),
 ('j03', 'jesus passou tres dias', 'Túmulo de pedra fechado; o céu passa de dia a noite três vezes', 'cut',
   [(0.2, 'sfx/stone_seal.wav', -10, {})], (WND, -22)),
 ('j04', 'longe dos olhos', 'Discípulos escondidos num quarto escuro, cabeças baixas, uma lamparina', 'dip',
   [], ('sfx/amb_room.wav', -22)),
 ('j05', 'mas existem passagens', 'Rolo das Escrituras se abrindo à luz de vela', 'cut',
   [(0.0, 'sfx/scroll.wav', -12, {})], ('sfx/amb_room.wav', -24)),
 ('j06', 'que revelam algo', 'A câmera desce do túmulo para dentro da terra: uma luz fraca lá embaixo', 'cut',
   [(0.0, 'riser', -16, {'dur': 3.0}), (2.4, 'sfx/boom_low.wav', -14, {})], (DRN, -20)),
 # CENA 3 — o Credo
 ('j07', 'o credo dos', 'Manuscrito antigo aberto sobre mesa de madeira, velas', 'dip',
   [(0.1, 'sfx/page.wav', -10, {})], ('sfx/amb_room.wav', -22)),
 ('j08', 'recitado ha seculos', 'Catacumba: fiéis encapuzados em oração à luz de lamparinas, fileiras de velas', 'cut',
   [(0.2, 'murmur', -30, {'dur': 2.5})], ('sfx/amb_room.wav', -22)),
 ('j09', 'afirma que jesus', 'Jesus desce uma escadaria de pedra para a névoa da mansão dos mortos', 'dip',
   [(0.3, 'sfx/steps_stone.wav', -14, {})], (CAV, -18)),
 ('j10', 'em algumas traducoes', 'Close de páginas antigas virando, chama de vela', 'cut',
   [(0.0, 'sfx/page.wav', -10, {})], ('sfx/amb_room.wav', -24)),
 ('j11', 'desceu ao inferno', 'Abismo escuro com brilho vermelho distante, câmera mergulha', 'cut',
   [(0.0, 'sfx/boom_low.wav', -8, {}), (0.1, 'stinger', -14, {})], (DRN, -16)),
 # CENA 4 — o detalhe
 ('j12', 'mas existe um detalhe', 'A câmera aproxima de uma linha do manuscrito que brilha em dourado', 'dip',
   [(0.2, 'shimmer', -20, {})], ('sfx/amb_room.wav', -24)),
 ('j13', 'a palavra nao', 'Chamas vermelhas que esfriam e viram névoa azul-cinza', 'cut',
   [(0.0, 'sfx/fire.wav', -14, {}), (2.2, 'whoosh', -20, {'pitch': 0.6})], (DRN, -20)),
 ('j14', 'ela esta relacionada', 'Reino subterrâneo imenso: cavernas de pedra, névoa, silhuetas ao longe', 'dip',
   [(0.0, 'sfx/boom_low.wav', -16, {})], (CAV, -16)),
 ('j15', 'entendido como', 'Panorâmica lenta: almas sentadas e de pé, esperando em silêncio na penumbra', 'cut',
   [], (CAV, -16)),
 # CENA 5 — espíritos em prisão
 ('j16', 'em 1 pedro', 'Carta antiga com selo de cera, à luz de lamparina', 'dip',
   [(0.1, 'sfx/scroll.wav', -12, {})], ('sfx/amb_room.wav', -24)),
 ('j17', 'encontramos uma passagem', 'Túnel da caverna: uma luz se aproxima ao longe', 'dip',
   [(0.0, 'riser', -18, {'dur': 2.0})], (CAV, -16)),
 ('j18', 'jesus foi e pregou', 'Jesus sobre uma rocha, mão erguida, luz suave; figuras humanas ao longe', 'cut',
   [(0.0, 'shimmer', -16, {})], (CAV, -18)),
 ('j19', 'aos espiritos', 'Espíritos atrás de grades de pedra se voltam para a luz', 'cut',
   [(0.1, 'sfx/chains.wav', -14, {})], (CAV, -18)),
 # CENA 6 — a descida
 ('j20', 'ja em efesios', 'Paulo escreve uma carta à luz da lamparina', 'dip',
   [(0.3, 'sfx/quill.wav', -12, {})], ('sfx/amb_room.wav', -22)),
 ('j21', 'a descida de cristo', 'Jesus desce por uma imensa passagem de pedra, luz celestial no caminho', 'cut',
   [(0.0, 'sfx/steps_stone.wav', -14, {}), (0.1, 'whoosh', -22, {'pitch': 0.5})], (CAV, -16)),
 ('j22', 'regioes inferiores', 'Corte da terra: camadas de rocha, a luz desce até o fundo', 'cut',
   [(0.0, 'sfx/rumble.wav', -12, {})], (DRN, -16)),
 # CENA 7 — as chaves
 ('j23', 'e em apocalipse', 'Jesus caminha na caverna, a luz dourada se intensifica', 'dip',
   [(0.0, 'riser', -16, {'dur': 3.5})], (CAV, -18)),
 ('j24', 'o proprio jesus', 'Perfil de Jesus em close, luz dourada no rosto', 'cut',
   [(0.2, 'heartbeat', -18, {})], (CAV, -22)),
 ('j25', 'tenho as chaves', 'Close: a mão de Jesus segura chaves antigas e imponentes; luz dourada', 'cut',
   [(0.1, 'sfx/keys.wav', -6, {}), (0.3, 'impact', -8, {'pitch': 0.7}), (0.3, 'stinger', -14, {})], (CAV, -22)),
 ('j26', 'e do inferno', 'Os portões monumentais se abrem com uma explosão de luz', 'cut',
   [(0.0, 'sfx/gate.wav', -6, {}), (0.8, 'sfx/boom_low.wav', -10, {})], (DRN, -18)),
 # CENA 8 — a revelação
 ('j27', 'mas o que isso', 'Silhueta de Jesus no portão aberto; pausa de mistério', 'dip',
   [], (CAV, -20)),
 ('j28', 'uma interpretacao crista', 'Jesus caminha entre a multidão na mansão dos mortos', 'cut',
   [(0.0, 'murmur', -28, {'dur': 3.0})], (CAV, -18)),
 ('j29', 'para anunciar', 'Jesus ergue o braço; uma luz celestial intensa surge ao fundo', 'cut',
   [(0.0, 'riser', -18, {'dur': 1.4}), (1.2, 'impact', -14, {'pitch': 0.8}), (1.3, 'shimmer', -16, {})], (CAV, -20)),
 ('j30', 'e libertar os justos', 'Correntes caem; os justos sobem em fila em direção à luz', 'cut',
   [(0.1, 'sfx/chains_fall.wav', -8, {}), (1.0, 'shimmer', -20, {})], (CAV, -20)),
 ('j31', 'outras tradicoes', 'Mesa com vários rolos e códices à luz de velas; câmera desliza', 'dip',
   [(0.2, 'sfx/page.wav', -14, {})], ('sfx/amb_room.wav', -22)),
 # CENA 9 — a vitória
 ('j32', 'mas a mensagem', 'O túmulo fechado ao amanhecer; luz nas frestas da pedra', 'dip',
   [(0.0, 'riser', -16, {'dur': 4.0})], (WND, -22)),
 ('j33', 'a morte nao conseguiu', 'A pedra rola; raios de luz atravessam a entrada', 'cut',
   [(0.0, 'sfx/stone_roll.wav', -6, {}), (1.2, 'impact', -8, {'pitch': 0.6})], (WND, -22)),
 ('j34', 'ele entrou no', 'Jesus caminha na escuridão da morte, sua luz abre caminho', 'cut',
   [(0.0, 'sfx/boom_low.wav', -16, {})], (CAV, -20)),
 ('j35', 'e ressuscitou', 'Jesus ressuscitado sai do túmulo para uma paisagem majestosa', 'dipWhite',
   [(0.0, 'impact', -8, {'pitch': 0.8}), (0.0, 'shimmer', -14, {})], (WND, -24)),
 # CENA 10 — encerramento
 ('j36', 'jesus nao foi derrotado', 'Jesus ressuscitado na colina; sol nascendo', 'cut',
   [(0.0, 'sfx/wind_gust.wav', -18, {})], (WND, -22)),
 ('j37', 'ele venceu', 'Mais perto: Jesus abre os braços, raios de sol atrás dele', 'cut',
   [(0.0, 'riser', -18, {'dur': 2.0}), (1.6, 'impact', -12, {'pitch': 0.9})], (WND, -22)),
 ('j38', 'voce ja conhecia', 'Grande plano: horizonte dourado, Jesus pequeno na colina', 'dip',
   [], (WND, -24)),
 ('j39', 'comente e compartilhe', 'Sol pleno no horizonte; a câmera sobe; final suave', 'cut',
   [(0.0, 'shimmer', -22, {})], (WND, -26)),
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
# Trilha: mistério no início, curiosidade na explicação, tensão nas chaves, esperança na libertação,
# vitória épica na ressurreição, final crescente que termina suave.
music = [(0, T('j07'), 'mystery', 0.35), (T('j07'), T('j14'), 'mystery', 0.25), (T('j14'), T('j23'), 'dark', 0.35),
         (T('j23'), T('j27'), 'tension', 0.6), (T('j27'), T('j32'), 'hopeful', 0.45), (T('j32'), T('j36'), 'epic', 0.7),
         (T('j36'), D, 'triumph', 0.55)]
out = {'title': 'O que Jesus foi fazer no inferno', 'duration': D, 'shots': shots,
       'music': [{'start': a, 'end': b, 'mood': m, 'intensity': i} for a, b, m, i in music]}
json.dump(out, open(f'{P}/story/shots.json', 'w'), indent=1, ensure_ascii=False)
for s in shots: print(f"{s['id']} {s['start']:6.2f}-{s['end']:6.2f} ({s['end']-s['start']:4.2f}) {s['line'][:64]}")
