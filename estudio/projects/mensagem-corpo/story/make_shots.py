# Gera story/shots.json: cada plano começa numa frase do roteiro (cortes ~0.15 s antes da fala).
# Música: trilha do usuário (input/trilha.mp3), cortada no tamanho do vídeo com fade no fim (config.music.file).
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
LAB, NEU = 'sfx/amb_lab.wav', 'sfx/neural.wav'
TICKS = [(0.45 + k * 2.0 / 33 * 3, 'sfx/tick_glass.wav', -20, {}) for k in range(11)]
# (id, frase inicial, cena, entrada, sfx[(at, nome, ganho, extra)], (ambiente, ganho))
PLAN = [
 ('m01', 'existem 33', '3D: coluna girando no escuro, 33 vértebras acendem; contador 33', 'cut',
   [(0.0, 'impact', -12, {'pitch': 0.45}), (0.1, 'riser', -24, {'dur': 3.0})] + TICKS, (LAB, -22)),
 ('m02', 'e jesus viveu', 'A coluna de luz vira Jesus no monte: 33 ANOS', 'dipWhite',
   [(0.0, 'sfx/glory.wav', -14, {}), (1.4, 'impact', -18, {'pitch': 0.6})], ('wind', -26)),
 ('m03', 'sera que existe', 'Jesus pequeno no cume sob as estrelas, feixe de luz: UMA MENSAGEM?', 'dip',
   [(0.0, 'whoosh', -22, {'pitch': 0.5}), (0.8, 'shimmer', -20, {})], ('wind', -24)),
 ('m04', 'pode parecer', 'Corpo em holograma com varredura e coluna: COINCIDÊNCIA?', 'dip',
   [(0.0, 'sfx/scan.wav', -12, {}), (0.6, 'stinger', -18, {})], (LAB, -18)),
 ('m05', 'voce possui', 'Tórax: 12 pares de costelas acendem par a par, contador 12', 'zoom',
   [(0.0, 'whoosh', -18, {'pitch': 0.8})] + [(0.4 + k * 0.13, 'sfx/tick_glass.wav', -18, {}) for k in range(12)], (LAB, -18)),
 ('m06', 'e o numero 12', 'Jesus e os 12 apóstolos à mesa: 12', 'dipWhite',
   [(0.0, 'impact', -16, {'pitch': 0.7}), (0.2, 'shimmer', -22, {})], ('roomtone', -24)),
 ('m07', 'nas tribos', 'As 12 tribos acampadas no deserto à noite, fogueiras', 'dip',
   [(0.0, 'whoosh', -22, {'pitch': 0.6})], ('wind', -20)),
 ('m08', 'nas portas', 'Nova Jerusalém: 12 portas de luz acendem', 'dipWhite',
   [(0.0, 'sfx/glory.wav', -14, {})], ('wind', -30)),
 ('m09', 'mas nao para', 'Mergulho no peito do holograma', 'cut',
   [(0.0, 'riser', -14, {'dur': 1.3}), (0.2, 'whoosh', -12, {'dur': 1.0, 'pitch': 0.7})], (LAB, -22)),
 ('m10', 'seu coracao bate', 'Coração batendo, ECG no rodapé', 'flash',
   [(0.0, 'impact', -14, {'pitch': 0.5})] + [(0.1 + k * 60 / 66, 'heartbeat', -6, {'bpm': 66}) for k in range(3)], (LAB, -26)),
 ('m11', 'seu cerebro', 'Cérebro em holograma com sinapses acendendo', 'zoom',
   [(0.0, NEU, -10, {}), (0.0, 'whoosh', -22, {'pitch': 1.2})], (LAB, -22)),
 ('m12', 'enquanto voce dorme', 'Pessoa dormindo à luz da lua, mente acesa', 'dip',
   [(0.0, NEU, -18, {})], ('roomtone', -22)),
 ('m13', 'e ate suas lagrimas', 'Perfil: uma lágrima escorre', 'dip',
   [(0.2, 'slowmo', -18, {})], ('roomtone', -26)),
 ('m14', 'dependendo das emocoes', 'Câmera lenta: a lágrima cai e toca a água', 'cut',
   [(0.0, 'freeze', -20, {}), (1.4, 'sfx/drop.wav', -6, {})], ('roomtone', -30)),
 ('m15', 'seu corpo e uma', 'Corpo inteiro em luz dourada com círculo e quadrado: OBRA DA CRIAÇÃO', 'dipWhite',
   [(0.0, 'sfx/glory.wav', -12, {}), (1.9, 'impact', -16, {'pitch': 0.6})], (LAB, -26)),
 ('m16', 'existe tambem o nervo', 'Sistema nervoso; o nervo vago se acende do cérebro aos órgãos: NERVO VAGO', 'dip',
   [(0.0, 'sfx/scan.wav', -14, {}), (0.9, NEU, -10, {}), (0.9, 'powerup', -18, {})], (LAB, -18)),
 ('m17', 'e ajuda a controlar', 'Impulsos chegam ao coração, pulmões, estômago, intestinos', 'zoom',
   [(0.0, NEU, -12, {}), (0.3, 'heartbeat', -12, {'bpm': 66}), (1.2, 'blip', -20, {}), (1.8, 'blip', -20, {'pitch': 1.2}), (2.2, 'blip', -20, {'pitch': 1.4})], (LAB, -18)),
 ('m18', 'e a biblia nos ensina', 'Pessoa em oração na luz da janela: TEMPLO', 'dip',
   [(0.0, 'shimmer', -18, {}), (2.1, 'sfx/glory.wav', -16, {})], ('roomtone', -22)),
 ('m19', 'jesus ressuscitou', 'A pedra rola, a luz sai do túmulo: 3º DIA', 'dip',
   [(0.0, 'sfx/stone_roll.wav', -6, {}), (0.4, 'riser', -16, {'dur': 1.4}), (1.3, 'impact', -10, {'pitch': 0.5})], ('wind', -22)),
 ('m20', 'mostrando que a morte', 'Jesus ressuscitado diante do túmulo aberto, na luz', 'dipWhite',
   [(0.0, 'sfx/glory.wav', -10, {})], ('wind', -26)),
 ('m21', 'talvez esses numeros', 'Os números 33, 12 e 3 flutuam no cosmos', 'dip',
   [(0.3, 'sfx/tick_glass.wav', -16, {}), (0.8, 'sfx/tick_glass.wav', -16, {}), (1.3, 'sfx/tick_glass.wav', -16, {})], ('wind', -30)),
 ('m22', 'mas existe algo', 'As estrelas formam o contorno de um corpo humano', 'fade',
   [(0.0, 'shimmer', -16, {}), (0.2, 'riser', -20, {'dur': 2.4})], ('wind', -30)),
 ('m23', 'a beleza e a', 'Todos os sistemas do corpo acesos juntos', 'flash',
   [(0.0, 'impact', -14, {'pitch': 0.6}), (0.1, 'sfx/glory.wav', -12, {})], (LAB, -26)),
 ('m24', 'voce nao foi criado', 'Pessoa no monte ao amanhecer: PROPÓSITO', 'dipWhite',
   [(1.3, 'impact', -16, {'pitch': 0.7})], ('wind', -22)),
 ('m25', 'e a maior mensagem', 'Os números se desfazem em luz', 'dip',
   [(0.6, 'freeze', -20, {})], ('wind', -30)),
 ('m26', 'mas revelada no amor', 'A cruz no monte ao amanhecer', 'dipWhite',
   [(0.0, 'sfx/glory.wav', -10, {}), (0.0, 'riser', -20, {'dur': 4.0})], ('wind', -24)),
 ('m27', 'jesus cristo', 'Jesus no monte iluminado, braços abertos: JESUS CRISTO', 'flash',
   [(0.0, 'impact', -8, {'pitch': 0.45}), (0.05, 'sfx/glory.wav', -8, {})], ('wind', -24)),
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
out = {'title': 'Deus deixou uma mensagem no seu corpo?', 'duration': D, 'shots': shots}
json.dump(out, open(f'{P}/story/shots.json', 'w'), indent=1, ensure_ascii=False)
for s in shots: print(f"{s['id']} {s['start']:6.2f}-{s['end']:6.2f} ({s['end']-s['start']:4.2f}) {s['line'][:64]}")
