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
VOICE_END = W[-1]['end']
# Sons próprios em sfx/ (tools-extra/sons_referencias.py e sons_palacio.py) + biblioteca do estúdio.
NET, NIT, CH = 'sfx/amb_network.wav', 'sfx/amb_night.wav', 'sfx/amb_chamber.wav'
PLAN = [
 # ---- CENA 1/2: o grande mistério / as conexões
 ('r01', 'cada linha dessas', '3D: o gráfico monumental de arcos na escuridão; câmera se aproxima devagar', 'cut',
   [(0.0, 'sfx/boom.wav', -6, {}), (0.2, 'riser', -20, {'dur': 3.6}), (0.4, 'sfx/net_pulses.wav', -14, {})], (NET, -22)),
 ('r02', 'sao 63779', 'Close nos arcos; contador sobe até 63.779 LIGAÇÕES', 'dip',
   [(0.42, 'counter', -18, {'dur': 2.6}), (3.12, 'sfx/boom.wav', -8, {}), (3.15, 'stinger', -16, {})], (NET, -22)),
 ('r03', 'esse grafico impressionante', 'O gráfico inteiro aparece (recuo); créditos de Chris Harrison e Christoph Römhild', 'fade',
   [(0.1, 'sfx/arc_sweep.wav', -12, {}), (1.6, 'blip', -20, {})], (NET, -22)),
 ('r04', 'revela milhares', 'Rasante pela base: as 1.189 barras dos capítulos acendem em sequência', 'cut',
   [(0.0, 'whoosh', -16, {'pitch': 0.7}), (0.3, 'sfx/net_pulses.wav', -14, {}), (2.25, 'sfx/boom.wav', -12, {})], (NET, -22)),
 ('r05', 'mas o mais surpreendente', 'Um arco longo acende em ouro, do Antigo ao Novo Testamento', 'cut',
   [(0.2, 'riser', -20, {'dur': 2.4}), (2.6, 'sfx/arc_sweep.wav', -10, {}), (3.4, 'shimmer', -18, {})], (NET, -22)),
 ('r06', 'conectando antigas', 'Pergaminho antigo à esquerda; a luz viaja até a silhueta de Jesus à direita', 'dip',
   [(0.4, 'sfx/scroll.wav', -12, {}), (1.4, 'sfx/arc_sweep.wav', -12, {}), (3.2, 'shimmer', -16, {})], ('wind', -28)),
 # ---- CENA 3: Belém
 ('r07', 'cerca de 700', 'Miqueias de perfil, à luz da lamparina: 700 ANOS', 'dip',
   [(0.75, 'sfx/boom.wav', -12, {}), (0.3, 'sfx/quill.wav', -16, {})], (CH, -22)),
 ('r08', 'o profeta miqueias', 'Belém antiga na colina, à noite; casas de pedra, estrela: BELÉM', 'fade',
   [(0.2, 'wind', -24, {'dur': 3.0}), (2.75, 'sfx/boom.wav', -12, {}), (2.8, 'ding', -20, {'pitch': 0.8})], (NIT, -20)),
 ('r09', 'e mateus registra', 'Casa em Belém: Maria com o menino, José; luz da estrela pela janela; arco dourado se fecha', 'dipWhite',
   [(0.0, 'shimmer', -16, {}), (1.2, 'sfx/arc_sweep.wav', -14, {})], (NIT, -24)),
 # ---- CENA 4: o rei e o jumentinho
 ('r10', 'zacarias anunciou', 'Zacarias no alto do monte, ao entardecer, aponta para Jerusalém: UM REI', 'dip',
   [(0.0, 'wind', -22, {'dur': 3.4}), (1.42, 'sfx/boom.wav', -12, {})], ('wind', -24)),
 ('r11', 'seculos depois jesus', 'Plano aberto: Jesus entra pela porta de Jerusalém montado num jumento; a multidão observa', 'fade',
   [(0.0, 'sfx/hooves.wav', -10, {}), (0.3, 'murmur', -18, {'dur': 2.6}), (0.8, 'sfx/palms.wav', -14, {})], ('murmur', -22)),
 ('r12', 'exatamente dessa', 'Mais perto: Jesus no jumento passa; ramos de palmeira e mantos no caminho; arco dourado', 'cut',
   [(0.0, 'sfx/hooves.wav', -10, {}), (0.2, 'cheer', -22, {}), (0.4, 'sfx/palms.wav', -14, {})], ('murmur', -20)),
 # ---- CENA 5: as vestes
 ('r13', 'o salmo 22', 'Pergaminho dos salmos se desenrola ao lado de uma lira: SALMO 22', 'dip',
   [(0.0, 'sfx/scroll.wav', -10, {}), (0.25, 'sfx/boom.wav', -12, {})], (CH, -24)),
 ('r14', 'suas vestes seriam', 'Soldados romanos ajoelhados lançam sortes sobre a túnica; só a base da cruz aparece', 'dip',
   [(0.2, 'sfx/cloth.wav', -14, {}), (2.1, 'sfx/dice.wav', -8, {}), (3.3, 'sfx/dice.wav', -14, {})], ('wind', -24)),
 ('r15', 'isso aconteceu', 'Gólgota ao longe: três cruzes sob o céu escuro', 'cut',
   [(0.0, 'thunder', -22, {}), (0.2, 'sfx/boom.wav', -14, {})], ('wind', -20)),
 # ---- CENA 6: os ossos
 ('r16', 'o salmo 34', 'A cruz em contra-plongée, nuvens abrindo, luz natural: NENHUM OSSO QUEBRADO', 'dip',
   [(0.0, 'wind', -22, {'dur': 4.0}), (2.95, 'sfx/boom.wav', -12, {})], ('wind', -22)),
 ('r17', 'e joao relaciona', 'Ao pé da cruz, o soldado baixa a lança e se afasta; arco dourado liga as Escrituras', 'cut',
   [(0.3, 'sfx/steps_soldiers.wav', -14, {}), (1.0, 'sfx/arc_sweep.wav', -14, {})], ('wind', -24)),
 # ---- CENA 7: as feridas
 ('r18', 'isaias escreveu', 'Isaías escreve no pergaminho à luz da lamparina', 'dip',
   [(0.1, 'sfx/quill.wav', -12, {})], (CH, -22)),
 ('r19', 'pelas suas feridas', 'Jesus na cruz em silhueta; luz atravessa as nuvens: PELAS SUAS FERIDAS', 'dipWhite',
   [(0.0, 'shimmer', -16, {}), (0.2, 'heartbeat', -22, {}), (1.8, 'sfx/boom.wav', -14, {})], ('wind', -26)),
 ('r20', 'seculos depois pedro', 'Pedro, já idoso, escreve sua carta; arco dourado do profeta ao apóstolo', 'dip',
   [(0.4, 'sfx/quill.wav', -14, {}), (2.2, 'sfx/arc_sweep.wav', -14, {})], (CH, -24)),
 # ---- CENA 8: uma única história
 ('r21', 'percebe o que', 'De volta ao gráfico, a câmera recua: a rede inteira', 'dip',
   [(0.0, 'sfx/boom.wav', -12, {}), (0.1, 'sfx/net_pulses.wav', -16, {})], (NET, -22)),
 ('r22', 'a biblia nao', 'Os arcos se apagam e os livros se afastam, soltos', 'cut',
   [(0.2, 'sfx/unplug.wav', -12, {}), (1.6, 'whoosh', -22, {'pitch': 0.6})], (NET, -26)),
 ('r23', 'e uma unica', 'Tudo se reconecta em ouro e converge para um ponto de luz no centro: UMA ÚNICA HISTÓRIA', 'cut',
   [(0.0, 'riser', -18, {'dur': 0.6}), (0.15, 'sfx/boom.wav', -8, {}), (0.4, 'sfx/arc_sweep.wav', -10, {}), (4.15, 'shimmer', -14, {})], (NET, -24)),
 # ---- CENA 9: encerramento
 ('r24', 'e se deus', 'Bíblia aberta à luz de vela; uma página vira devagar', 'dipWhite',
   [(0.8, 'sfx/page.wav', -10, {})], (CH, -26)),
 ('r25', 'podemos confiar', 'Perto das páginas, a luz sobe do livro: O SEU SIM', 'cut',
   [(0.2, 'riser', -22, {'dur': 3.6}), (4.05, 'sfx/boom.wav', -10, {}), (4.1, 'shimmer', -14, {})], (CH, -26)),
 ('r26', 'guarde este', 'As cinco passagens lado a lado sobre a Bíblia, ligadas por arcos dourados', 'dip',
   [(1.35 + 0.3 * k, 'blip', -20, {}) for k in range(5)], (CH, -26)),
]
idx = [find(p[1]) for p in PLAN]
starts = [0.0] + [round(max(W[i - 1]['end'] + 0.02, W[i]['start'] - 0.15), 2) for i in idx[1:]]
END_CARD = round(VOICE_END + 0.25, 2)
shots = []
for k, p in enumerate(PLAN):
    a = starts[k]; b = starts[k + 1] if k + 1 < len(PLAN) else END_CARD
    i0 = idx[k]; i1 = idx[k + 1] if k + 1 < len(PLAN) else len(W)
    sid, _, scene, tin, sfx, amb = p
    shots.append({'id': sid, 'start': a, 'end': round(b, 2), 'line': ' '.join(w['word'] for w in W[i0:i1]), 'scene': scene,
                  'bars': 'none', 'in': {'type': tin, **({'dur': 0.5 if tin == 'fade' else 0.4} if tin != 'cut' else {})},
                  'sfx': [{'at': at, 'name': nm, 'gain': gn, **ex} for at, nm, gn, ex in sfx], 'amb': {'name': amb[0], 'gain': amb[1]}})
shots.append({'id': 'r27', 'start': END_CARD, 'end': D, 'line': '', 'bars': 'none', 'in': {'type': 'dip', 'dur': 0.5},
              'scene': 'Encerramento: Bíblia aberta, luz suave: A BÍBLIA CONTA UMA ÚNICA HISTÓRIA. E O CENTRO DELA É JESUS.',
              'sfx': [{'at': 0.2, 'name': 'sfx/boom.wav', 'gain': -10}, {'at': 0.25, 'name': 'shimmer', 'gain': -14}, {'at': 1.75, 'name': 'sfx/boom.wav', 'gain': -12}],
              'amb': {'name': CH, 'gain': -28}})
def T(s): return next(x['start'] for x in shots if x['id'] == s)
# Trilha por cena: mistério no gráfico → maravilha na revelação → profecias (esperança contida) →
# crucificação (emocional, respeitosa) → retorno ao gráfico (cresce) → encerramento épico e inspirador.
music = [(0, T('r05'), 'mystery', 0.35), (T('r05'), T('r07'), 'wonder', 0.4), (T('r07'), T('r13'), 'hopeful', 0.3),
         (T('r13'), T('r21'), 'sad', 0.35), (T('r21'), T('r23'), 'mystery', 0.3), (T('r23'), T('r24'), 'wonder', 0.55),
         (T('r24'), D, 'epic', 0.5)]
out = {'title': 'Referências cruzadas: a Bíblia conta uma única história', 'duration': D, 'shots': shots,
       'music': [{'start': a, 'end': b, 'mood': m, 'intensity': i} for a, b, m, i in music]}
json.dump(out, open(f'{P}/story/shots.json', 'w'), indent=1, ensure_ascii=False)
for s in shots: print(f"{s['id']} {s['start']:6.2f}-{s['end']:6.2f} ({s['end']-s['start']:4.2f}) {s['line'][:64]}")
