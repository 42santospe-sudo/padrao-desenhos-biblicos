import json, sys
P = sys.argv[1]
W = json.load(open(P + '/timeline/words.json'))['words']
def line(a, b): return ' '.join(w['word'] for w in W if a <= w['start'] < b)
C = 'input/sfx/'
S = [
 ("s01",0,3.0,"3D: Jerusalém à noite, telhados planos, luar, câmera desliza baixo","3d",{"type":"cut"},[{"at":0.15,"name":"impact","gain":-14,"pitch":0.6},{"at":0.0,"name":"riser","gain":-20,"dur":2.8}],{"name":"wind","gain":-22}),
 ("s02",3.0,4.6,"Close perfil de Judas encapuzado, tocha à direita, push lento","street",{"type":"dip","dur":0.3},[{"at":0.0,"name":"whoosh","gain":-16,"pitch":0.7}],{"name":"wind","gain":-24}),
 ("s03",4.6,6.9,"Insert: mão do sacerdote derrama moedas de prata na palma de Judas","insert",{"type":"cut"},[{"at":0.35,"name":C+"coins_pour.wav","gain":-6}],{"name":"roomtone","gain":-28}),
 ("s04",6.9,9.1,"Judas sob um arco de pedra, cabeça baixa, tocha atrás","street",{"type":"cut"},[{"at":0.3,"name":C+"coin_single.wav","gain":-14}],{"name":"wind","gain":-22}),
 ("s05",9.1,12.3,"Wide: rua de muralhas com tochas, Judas pequeno caminha, lua","street",{"type":"cut"},[{"at":0.2,"name":"footstep","gain":-16},{"at":0.85,"name":"footstep","gain":-18},{"at":1.5,"name":"footstep","gain":-16},{"at":1.6,"name":"riser","gain":-12,"dur":1.7}],{"name":"wind","gain":-20}),
 ("s06",12.3,15.1,"Céu dourado em cima, brasa infernal embaixo, Judas no meio; CÉU OU INFERNO?","split",{"type":"flash","dur":0.35},[{"at":0.1,"name":"impact","gain":-6},{"at":0.12,"name":"stinger","gain":-14}],{"name":"wind","gain":-24}),
 ("s07",15.1,17.5,"Pátio do templo: colunas imensas, braseiro; MATEUS 27","temple",{"type":"dip","dur":0.5},[{"at":0.0,"name":"whoosh","gain":-16,"pitch":0.6}],{"name":"murmur","gain":-32}),
 ("s08",17.5,20.0,"Judas no templo percebe o que fez: mãos ao rosto","temple",{"type":"cut"},[{"at":0.6,"name":"heartbeat","gain":-12}],{"name":"roomtone","gain":-26}),
 ("s09",20.0,22.2,"Close perfil de Judas, cabeça cai, angústia","temple",{"type":"cut"},[{"at":0.2,"name":"heartbeat","gain":-10}],{"name":"roomtone","gain":-26}),
 ("s10",22.2,24.0,"Moedas lançadas caem e se espalham no chão de pedra; 30 MOEDAS","coinsfall",{"type":"cut"},[{"at":0.25,"name":"swish","gain":-12},{"at":0.55,"name":C+"coins_scatter.wav","gain":-4},{"at":0.6,"name":"impact","gain":-14,"pitch":0.7}],{"name":"roomtone","gain":-26}),
 ("s11",24.0,26.4,"Judas diante de dois sacerdotes, braseiro entre eles","temple",{"type":"cut"},[{"at":0.1,"name":"footstep","gain":-18}],{"name":"roomtone","gain":-26}),
 ("s12",26.4,30.5,"Judas ajoelhado sozinho, moedas no chão reluzem; ARREPENDIMENTO?","temple",{"type":"cut"},[{"at":1.1,"name":"shimmer","gain":-18},{"at":2.6,"name":"riser","gain":-18,"dur":1.4}],{"name":"wind","gain":-26}),
 ("s13",30.5,32.7,"Cenáculo: mesa longa, lamparinas, janelas em arco; MATEUS 26:24","upper",{"type":"dip","dur":0.5},[{"at":0.0,"name":"impact","gain":-16,"pitch":0.5}],{"name":"roomtone","gain":-26}),
 ("s14",32.7,36.5,"Jesus ao centro da mesa entre os discípulos, luz suave","upper",{"type":"cut"},[{"at":0.3,"name":"shimmer","gain":-22}],{"name":"roomtone","gain":-26}),
 ("s15",36.5,40.0,"Judas na ponta da mesa, metade na sombra; Jesus desfocado ao fundo","upper",{"type":"cut"},[{"at":0.1,"name":"whoosh","gain":-18,"pitch":0.6},{"at":1.8,"name":"heartbeat","gain":-16}],{"name":"roomtone","gain":-26}),
 ("s16",40.0,42.0,"Insert: pergaminho se desenrola à luz de lamparina; JOÃO 17:12","scroll",{"type":"cut"},[{"at":0.1,"name":"swish","gain":-14,"pitch":0.6}],{"name":"roomtone","gain":-28}),
 ("s17",42.0,45.4,"Close perfil de Judas isolado, contraluz vermelho; FILHO DA PERDIÇÃO","black",{"type":"cut"},[{"at":0.2,"name":"riser","gain":-14,"dur":1.4},{"at":1.68,"name":"impact","gain":-5},{"at":1.7,"name":"stinger","gain":-16,"pitch":0.8}],{"name":"wind","gain":-26}),
 ("s18",45.4,50.4,"Judas sai pela porta para a noite, contraluz da sala, sombra longa","street",{"type":"cut"},[{"at":0.6,"name":"footstep","gain":-14},{"at":1.4,"name":"footstep","gain":-15},{"at":2.2,"name":"footstep","gain":-16},{"at":3.0,"name":"footstep","gain":-18}],{"name":"wind","gain":-22}),
 ("s19",50.4,54.0,"Paisagem escura e tempestuosa, Judas caminha sozinho na crista","land",{"type":"dip","dur":0.6},[{"at":0.5,"name":"thunder","gain":-20}],{"name":"wind","gain":-17}),
 ("s20",54.0,59.0,"Nuvens densas, luz rasga o céu; O MISTÉRIO","sky",{"type":"cut"},[{"at":0.0,"name":"whoosh","gain":-16,"pitch":0.5},{"at":0.2,"name":"impact","gain":-12,"pitch":0.6}],{"name":"wind","gain":-19}),
 ("s21",59.0,62.1,"Judas de pé no morro contra o céu, olhando para cima, vento","land",{"type":"cut"},[],{"name":"wind","gain":-18}),
 ("s22",62.1,64.4,"Insert: Escritura aberta à luz de lamparina, linhas se apagam","scroll",{"type":"cut"},[{"at":0.1,"name":"swish","gain":-16,"pitch":0.6}],{"name":"roomtone","gain":-28}),
 ("s23",64.4,67.6,"Céu vazio com feixes de luz entre as nuvens; SEU DESTINO?","sky",{"type":"cut"},[{"at":0.0,"name":"riser","gain":-14,"dur":1.0},{"at":1.06,"name":"impact","gain":-8},{"at":1.1,"name":"shimmer","gain":-18}],{"name":"wind","gain":-20}),
 ("s24",67.6,71.6,"Wide contemplativo: aurora sobre colinas e cidade antiga distante","land",{"type":"fade","dur":0.8},[{"at":0.0,"name":"whoosh","gain":-20,"pitch":0.5}],{"name":"wind","gain":-24}),
 ("s25",71.6,75.6,"Judas sentado numa rocha de costas, olhando a aurora","land",{"type":"cut"},[],{"name":"wind","gain":-24}),
 ("s26",75.6,79.8,"Close perfil de Judas, luz fria lateral; CULPA","black",{"type":"cut"},[{"at":2.4,"name":"impact","gain":-10,"pitch":0.7},{"at":0.3,"name":"heartbeat","gain":-18}],{"name":"wind","gain":-28}),
 ("s27",79.8,82.8,"Mesmo close: luz dourada atravessa o rosto; MISERICÓRDIA","black",{"type":"cut"},[{"at":0.1,"name":"shimmer","gain":-12},{"at":0.15,"name":"impact","gain":-14,"pitch":0.5}],{"name":"wind","gain":-28}),
 ("s28",82.8,88.7,"Nuvens douradas, luz descendo, câmera sobe; E VOCÊ?","sky",{"type":"fade","dur":0.6},[{"at":0.6,"name":"impact","gain":-10,"pitch":0.6}],{"name":"wind","gain":-24}),
 ("s29",88.7,95.0,"Encerramento: luz dourada sobre a cidade antiga; AMÉM; fade-out","land",{"type":"cut"},[{"at":1.9,"name":"impact","gain":-8,"pitch":0.55},{"at":1.92,"name":"shimmer","gain":-14}],{"name":"wind","gain":-24}),
]
shots = []
for i, (id, a, b, scene, st, tr, sfx, amb) in enumerate(S):
    shots.append({"id": id, "start": a, "end": b, "line": line(a - 0.15 if i else 0, b - 0.15), "scene": scene, "set": st, "bars": "none", "in": tr, "sfx": sfx, "amb": amb})
for x, y in zip(shots, shots[1:]): assert x["end"] == y["start"]
music = [{"start":0,"end":15.1,"mood":"mystery","intensity":0.35},{"start":15.1,"end":30.5,"mood":"tension","intensity":0.45},{"start":30.5,"end":50.4,"mood":"dark","intensity":0.5},{"start":50.4,"end":67.6,"mood":"mystery","intensity":0.4},{"start":67.6,"end":82.8,"mood":"sad","intensity":0.3},{"start":82.8,"end":95.0,"mood":"hopeful","intensity":0.4}]
json.dump({"title": "Judas foi para o céu ou para o inferno?", "duration": 95.0, "shots": shots, "music": music}, open(P + '/story/shots.json', 'w'), indent=1, ensure_ascii=False)
print(len(shots), 'shots')
