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
D = 146.678
# (id, frase inicial, cena, set, entrada, sfx, amb)
PLAN = [
 ('s01', '7 anjos', '3D: templo celeste entre nuvens, sete anjos avançam com taças de ouro', '3d', 'cut',
   [(0.0, 'riser', -20, {'dur': 3.0}), (0.2, 'impact', -14, {'pitch': 0.6}), (3.6, 'shimmer', -14, {})], ('wind', -22)),
 ('s02', 'desta vez', 'Close: taça de ouro nas mãos do anjo, conteúdo rubro fervendo', 'insert', 'dip',
   [(0.0, 'whoosh', -16, {'pitch': 0.7})], ('wind', -24)),
 ('s03', 'mas da punicao', 'Terra sob nuvens pesadas, multidão pequena, luz ameaçadora: PUNIÇÃO', 'land', 'cut',
   [(0.1, 'impact', -8, {}), (0.12, 'stinger', -14, {})], ('wind', -20)),
 ('s04', 'a primeira taca', 'Anjo no céu inclina a 1ª taça; jorro desce sobre a terra', 'pour', 'flash',
   [(0.0, 'whoosh', -12, {}), (0.6, 'riser', -16, {'dur': 1.4}), (2.0, 'impact', -10, {'pitch': 0.8})], ('wind', -22)),
 ('s05', 'aqueles que carregam', 'Close perfil encapuzado com a marca da besta brilhando na testa', 'street', 'cut',
   [(0.2, 'heartbeat', -12, {})], ('wind', -24)),
 ('s06', 'sao atingidos', 'Multidão curvada de dor, chagas em brasa: FERIDAS', 'land', 'cut',
   [(0.1, 'hit', -10, {}), (0.6, 'heartbeat', -12, {})], ('wind', -22)),
 ('s07', 'o juizo comeca', 'Céu de tempestade, relâmpago: JUÍZO', 'sky', 'flash',
   [(0.05, 'thunder', -8, {}), (0.1, 'impact', -10, {})], ('wind', -20)),
 ('s08', 'e a humanidade sente', 'Figuras ajoelhadas sob o peso das nuvens, câmera desce', 'land', 'cut',
   [(0.2, 'riser', -20, {'dur': 3.0})], ('wind', -20)),
 ('s09', 'a segunda taca', 'Anjo derrama a 2ª taça sobre o mar', 'pour', 'flash',
   [(0.0, 'whoosh', -12, {}), (1.8, 'impact', -10, {'pitch': 0.8})], ('wind', -22)),
 ('s10', 'e suas aguas', 'Ondas do mar mudam de azul para sangue a partir do jorro: SANGUE', 'sea', 'cut',
   [(0.2, 'riser', -16, {'dur': 1.8}), (1.3, 'stinger', -12, {})], ('wind', -20)),
 ('s11', 'toda criatura marinha', 'Sob a água vermelha, peixes afundam sem vida', 'under', 'dip',
   [(0.0, 'whoosh', -18, {'pitch': 0.5}), (0.4, 'heartbeat', -16, {})], ('hum', -26)),
 ('s12', 'e aquilo que antes', 'Praia com barcos quebrados, mar vermelho imóvel: DESTRUIÇÃO', 'sea', 'cut',
   [(2.2, 'impact', -10, {'pitch': 0.7})], ('wind', -20)),
 ('s13', 'a terceira taca', 'Anjo derrama a 3ª taça sobre rios e fontes', 'pour', 'flash',
   [(0.0, 'whoosh', -12, {}), (1.8, 'impact', -10, {'pitch': 0.8})], ('wind', -22)),
 ('s14', 'ate a agua potavel', 'Fonte de pedra e cântaro: a água que corre fica vermelha', 'spring', 'cut',
   [(0.3, 'riser', -18, {'dur': 1.6})], ('roomtone', -26)),
 ('s15', 'entao uma voz', 'Raios de luz do céu, anjo das águas de mão erguida: JUSTOS', 'heaven', 'dipWhite',
   [(0.0, 'shimmer', -10, {}), (2.2, 'stinger', -14, {})], ('wind', -24)),
 ('s16', 'pois aqueles que derramaram', 'Santos e profetas ajoelhados em névoa dourada, como memória', 'land', 'dip',
   [(0.3, 'heartbeat', -16, {})], ('wind', -24)),
 ('s17', 'agora recebem', 'Close: cálice enche de líquido vermelho', 'insert', 'cut',
   [(0.2, 'impact', -12, {'pitch': 0.6})], ('roomtone', -26)),
 ('s18', 'a quarta taca', 'Anjo derrama a 4ª taça sobre o sol', 'pour', 'flash',
   [(0.0, 'whoosh', -12, {}), (1.8, 'impact', -8, {'pitch': 0.7})], ('wind', -22)),
 ('s19', 'e seu calor', 'Sol imenso, ar tremendo de calor, homens cobrindo o rosto: QUEIMADOS', 'desert', 'cut',
   [(0.1, 'riser', -14, {'dur': 3.0}), (3.1, 'impact', -8, {})], ('wind', -18)),
 ('s20', 'mesmo diante', 'Homem de pé, imóvel e firme sob o sol ardente', 'desert', 'cut',
   [(0.3, 'heartbeat', -14, {})], ('wind', -20)),
 ('s21', 'pelo contrario', 'Homens erguem o punho contra o céu: BLASFEMAM', 'desert', 'cut',
   [(0.2, 'thunder', -14, {}), (1.0, 'stinger', -12, {})], ('wind', -18)),
 ('s22', 'a quinta taca', 'Anjo derrama a 5ª taça sobre o trono da besta', 'pour', 'flash',
   [(0.0, 'whoosh', -12, {}), (1.8, 'impact', -8, {'pitch': 0.6})], ('wind', -22)),
 ('s23', 'seu reino mergulha', 'Cidade do reino: as luzes se apagam em onda: TREVAS', 'city', 'cut',
   [(0.2, 'slowmo', -14, {}), (1.4, 'impact', -10, {'pitch': 0.5})], ('wind', -22)),
 ('s24', 'tomados pela dor', 'Seguidores no escuro, curvados de dor, depois erguem o punho', 'dark', 'cut',
   [(0.3, 'heartbeat', -14, {}), (2.5, 'thunder', -18, {})], ('wind', -22)),
 ('s25', 'recusando-se', 'Figura dá as costas à luz e caminha para a escuridão', 'dark', 'cut',
   [(0.3, 'footstep', -18, {}), (0.9, 'footstep', -18, {}), (1.5, 'footstep', -20, {})], ('wind', -22)),
 ('s26', 'a sexta taca', 'Anjo derrama a 6ª taça sobre o rio Eufrates', 'pour', 'flash',
   [(0.0, 'whoosh', -12, {}), (1.8, 'impact', -10, {'pitch': 0.8})], ('wind', -22)),
 ('s27', 'preparando o caminho', 'Leito do rio seco; reis coroados atravessam vindos do nascente', 'riverbed', 'cut',
   [(0.4, 'footstep', -20, {}), (1.1, 'footstep', -20, {}), (1.8, 'footstep', -20, {})], ('wind', -20)),
 ('s28', 'entao espiritos', 'Silhueta do dragão; fumaças escuras saem da sua boca', 'abyss', 'dip',
   [(0.0, 'riser', -16, {'dur': 2.5}), (1.4, 'stinger', -12, {})], ('hum', -24)),
 ('s29', 'da besta', 'A besta com chifres e o falso profeta, fumaça saindo das bocas', 'abyss', 'cut',
   [(0.2, 'whoosh', -16, {'pitch': 0.6})], ('hum', -24)),
 ('s30', 'enganando os governantes', 'Reis coroados; espíritos de fumaça giram ao redor das cabeças', 'abyss', 'cut',
   [(0.2, 'whoosh', -16, {'pitch': 0.5})], ('murmur', -26)),
 ('s31', 'e reunindo-os', 'Exércitos se reúnem na planície, lanças e tochas ao anoitecer', 'plain', 'cut',
   [(0.2, 'riser', -16, {'dur': 2.8}), (0.5, 'footstep', -18, {}), (1.2, 'footstep', -18, {})], ('murmur', -22)),
 ('s32', 'no lugar chamado', 'Vale de Armagedom com o monte ao fundo, fogueiras: ARMAGEDOM', 'plain', 'flash',
   [(0.05, 'impact', -6, {}), (0.1, 'stinger', -12, {})], ('wind', -20)),
 ('s33', 'mas em meio', 'Noite silenciosa; o eco da advertência numa paisagem quieta', 'nightvillage', 'dip',
   [(0.4, 'shimmer', -16, {})], ('wind', -24)),
 ('s34', 'eis que venho', 'Casa à noite, porta e luar, sombra passando: COMO LADRÃO', 'nightvillage', 'cut',
   [(0.1, 'swish', -12, {}), (0.3, 'impact', -12, {'pitch': 0.7})], ('wind', -24)),
 ('s35', 'feliz aquele', 'Figura acordada vigia com uma lamparina acesa: VIGILANTE', 'nightvillage', 'cut',
   [(0.3, 'shimmer', -14, {})], ('roomtone', -26)),
 ('s36', 'entao chega', 'O sétimo anjo; a última taça brilha intensamente', 'pour', 'dip',
   [(0.0, 'riser', -12, {'dur': 2.2})], ('wind', -20)),
 ('s37', 'ela e derramada', 'A taça é derramada no ar; o céu ondula e se contorce', 'pour', 'cut',
   [(0.0, 'whoosh', -8, {}), (0.6, 'impact', -8, {'pitch': 0.6})], ('wind', -18)),
 ('s38', 'e uma voz', 'Trono de luz no céu, raios intensos (sem figura humana)', 'heaven', 'dipWhite',
   [(0.0, 'shimmer', -12, {}), (1.4, 'riser', -12, {'dur': 1.8})], ('wind', -22)),
 ('s39', 'esta feito', 'Clarão branco, onda de choque: ESTÁ FEITO!', 'heaven', 'flash',
   [(0.0, 'impact', -3, {}), (0.02, 'stinger', -8, {})], ('wind', -18)),
 ('s40', 'relampagos', 'Tempestade de relâmpagos sobre a terra', 'sky', 'cut',
   [(0.0, 'thunder', -4, {}), (0.9, 'thunder', -8, {'seed': 3})], ('rain', -20)),
 ('s41', 'terremoto', 'O chão racha e treme', 'land', 'cut',
   [(0.0, 'impact', -4, {'pitch': 0.5}), (0.2, 'thunder', -6, {'pitch': 0.5}), (1.5, 'impact', -8, {'pitch': 0.45})], ('rain', -22)),
 ('s42', 'a grande cidade', 'A grande cidade se parte em pedaços', 'city', 'cut',
   [(0.1, 'impact', -6, {'pitch': 0.5}), (0.8, 'thunder', -10, {'pitch': 0.6})], ('wind', -18)),
 ('s43', 'cidades desmoronam', 'Prédios de pedra desabam em poeira', 'city', 'cut',
   [(0.1, 'impact', -8, {'pitch': 0.6}), (0.8, 'hit', -10, {})], ('wind', -18)),
 ('s44', 'ilhas desaparecem', 'Ilhas afundam no mar escuro', 'sea', 'cut',
   [(0.1, 'whoosh', -12, {'pitch': 0.5})], ('wind', -18)),
 ('s45', 'montanhas sao abaladas', 'Montanhas tremem, rochas rolam', 'mountains', 'cut',
   [(0.0, 'impact', -6, {'pitch': 0.45}), (0.5, 'thunder', -10, {'pitch': 0.5})], ('wind', -18)),
 ('s46', 'e enormes pedras', 'Pedras de granizo gigantes caem do céu e explodem no chão', 'land', 'cut',
   [(0.6, 'hit', -6, {}), (1.1, 'impact', -8, {}), (1.7, 'hit', -8, {}), (2.3, 'impact', -8, {'pitch': 0.8})], ('rain', -20)),
 ('s47', 'o mundo que parecia', 'Terra em ruínas, coroa caída na poeira: LIMITE', 'ruins', 'dip',
   [(0.3, 'slowmo', -14, {}), (4.0, 'impact', -10, {'pitch': 0.6})], ('wind', -20)),
 ('s48', 'e diante do cumprimento', 'As sete taças vazias em fila, luz fraca', 'insert', 'dip',
   [(0.4, 'shimmer', -16, {})], ('wind', -24)),
 ('s49', 'se esse dia', 'Figura no monte diante de uma grande luz: ESTARIA PREPARADO?', 'land', 'dip',
   [(0.0, 'riser', -16, {'dur': 3.0}), (2.4, 'shimmer', -10, {})], ('wind', -22)),
]
idx = [find(p[1]) for p in PLAN]
starts = [0.0] + [round(max(W[i - 1]['end'] + 0.02, W[i]['start'] - 0.15), 2) for i in idx[1:]]
shots = []
for k, p in enumerate(PLAN):
    a = starts[k]; b = starts[k + 1] if k + 1 < len(PLAN) else D
    i0 = idx[k]; i1 = idx[k + 1] if k + 1 < len(PLAN) else len(W)
    sid, _, scene, st, tin, sfx, amb = p
    shots.append({'id': sid, 'start': a, 'end': round(b, 2), 'line': ' '.join(w['word'] for w in W[i0:i1]), 'scene': scene, 'set': st,
                  'bars': 'none', 'in': {'type': tin, **({'dur': 0.35} if tin != 'cut' else {})},
                  'sfx': [{'at': at, 'name': n, 'gain': gn, **ex} for at, n, gn, ex in sfx], 'amb': {'name': amb[0], 'gain': amb[1]}})
def T(s): return next(x['start'] for x in shots if x['id'] == s)
music = [(0, T('s04'), 'mystery', 0.35), (T('s04'), T('s13'), 'tension', 0.45), (T('s13'), T('s22'), 'dark', 0.5),
         (T('s22'), T('s26'), 'dark', 0.55), (T('s26'), T('s33'), 'epic', 0.5), (T('s33'), T('s36'), 'mystery', 0.3),
         (T('s36'), T('s47'), 'epic', 0.7), (T('s47'), T('s49'), 'sad', 0.35), (T('s49'), D, 'hopeful', 0.35)]
out = {'title': 'As 7 taças do Apocalipse', 'duration': D, 'shots': shots,
       'music': [{'start': a, 'end': b, 'mood': m, 'intensity': i} for a, b, m, i in music]}
json.dump(out, open(f'{P}/story/shots.json', 'w'), indent=1, ensure_ascii=False)
for s in shots: print(f"{s['id']} {s['start']:6.2f}-{s['end']:6.2f} ({s['end']-s['start']:4.2f}) {s['line'][:70]}")
