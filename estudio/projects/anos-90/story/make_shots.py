"""Gera story/shots.json do vídeo 'Acordando em 1995' (cortes alinhados à narração)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
END = 81.5
# id, início, linha, cena, transição de entrada, efeitos, ambiente
S = [
 ("a01", 0.00, "O que aconteceria se você dormisse e acordasse nos anos 90?", "Quarto moderno à noite, herói dormindo, celular brilhando; câmera se aproxima", {"type": "cut"},
  [{"at": 0.0, "name": "sfx/hum_night.wav", "gain": -18}, {"at": 1.2, "name": "sfx/phone_buzz.wav", "gain": -14}, {"at": 2.6, "name": "sfx/phone_buzz.wav", "gain": -16}, {"at": 3.3, "name": "riser", "gain": -16, "dur": 1.3}], {"name": "sfx/amb_room_night.wav", "gain": -22}),
 ("a02", 4.45, "Você acaba de viajar 31 anos para o passado!", "Túnel do tempo (fita rebobinando) e chegada ao quarto anos 90", {"type": "flash", "dur": 0.35},
  [{"at": 0.0, "name": "sfx/rewind.wav", "gain": -8}, {"at": 0.0, "name": "whoosh", "gain": -10, "dur": 1.2}, {"at": 1.85, "name": "impact", "gain": -12}, {"at": 1.9, "name": "sfx/game_pickup.wav", "gain": -12}], None),
 ("a03", 8.30, "Dia 1. Você acorda, procura seu celular", "DIA 1 — herói senta na cama, luz da manhã", {"type": "whip", "dir": 1},
  [{"at": 0.05, "name": "sfx/game_card.wav", "gain": -8}, {"at": 0.6, "name": "sfx/cloth.wav", "gain": -16}, {"at": 0.0, "name": "sfx/birds.wav", "gain": -20}], {"name": "sfx/amb_morning.wav", "gain": -22}),
 ("a04", 11.85, "mas percebe que ele desapareceu.", "Close no criado-mudo: só um despertador; mão tateia; cara de confuso", {"type": "cut"},
  [{"at": 0.3, "name": "sfx/tap.wav", "gain": -12}, {"at": 0.75, "name": "sfx/tap.wav", "gain": -14}, {"at": 1.3, "name": "sfx/game_error.wav", "gain": -12}], {"name": "sfx/amb_morning.wav", "gain": -22}),
 ("a05", 14.15, "Ao olhar pela janela, encontra carros antigos,", "Por cima do ombro: persiana abre, carro antigo passa na rua", {"type": "zoom", "dur": 0.4},
  [{"at": 0.15, "name": "sfx/blinds.wav", "gain": -10}, {"at": 0.9, "name": "carpass", "gain": -10, "dur": 3.0}], {"name": "sfx/amb_street.wav", "gain": -20}),
 ("a06", 17.30, "roupas coloridas e uma cidade completamente diferente.", "Rua anos 90: pedestres coloridos, carros, palmeiras; herói sai de casa", {"type": "whip", "dir": -1},
  [{"at": 0.2, "name": "sfx/door.wav", "gain": -12}, {"at": 1.4, "name": "carpass", "gain": -12, "dur": 3.0}, {"at": 0.8, "name": "sfx/steps.wav", "gain": -16}], {"name": "sfx/amb_street.wav", "gain": -16}),
 ("a07", 21.35, "Você está nos anos 90!", "Plano heroico de baixo, câmera gira; lowrider pulando ao fundo", {"type": "flash", "dur": 0.25},
  [{"at": 0.0, "name": "impact", "gain": -10}, {"at": 0.05, "name": "sfx/game_pickup.wav", "gain": -10}, {"at": 0.9, "name": "sfx/hydraulics.wav", "gain": -14}, {"at": 1.6, "name": "sfx/hydraulics.wav", "gain": -15}], {"name": "sfx/amb_street.wav", "gain": -18}),
 ("a08", 23.85, "Dia 2. Você tenta acessar a internet,", "DIA 2 — herói no PC bege, liga o computador", {"type": "whip", "dir": 1},
  [{"at": 0.05, "name": "sfx/game_card.wav", "gain": -8}, {"at": 1.0, "name": "sfx/pc_boot.wav", "gain": -14}, {"at": 1.8, "name": "sfx/click.wav", "gain": -14}], {"name": "sfx/amb_room_day.wav", "gain": -22}),
 ("a09", 27.15, "mas descobre que ela ainda está começando a se popularizar.", "Tela: conectando… barra lenta; modem chiando; herói desaba na mesa", {"type": "cut"},
  [{"at": 0.0, "name": "sfx/dialup.wav", "gain": -12}], {"name": "sfx/amb_room_day.wav", "gain": -24}),
 ("a10", 30.70, "Não existe WhatsApp, Instagram ou TikTok.", "Herói olha a mão vazia; ícones genéricos de apps aparecem e são riscados", {"type": "cut"},
  [{"at": 0.55, "name": "pop", "gain": -10}, {"at": 1.2, "name": "sfx/game_error.wav", "gain": -14}, {"at": 1.5, "name": "pop", "gain": -10}, {"at": 2.15, "name": "sfx/game_error.wav", "gain": -14}, {"at": 2.35, "name": "pop", "gain": -10}, {"at": 3.0, "name": "sfx/game_error.wav", "gain": -14}], {"name": "sfx/amb_room_day.wav", "gain": -24}),
 ("a11", 34.10, "Para conversar com alguém distante, você precisa usar um telefone fixo", "Telefone fixo bege: herói tira do gancho e disca", {"type": "whip", "dir": -1},
  [{"at": 0.5, "name": "sfx/handset.wav", "gain": -12}, {"at": 1.2, "name": "sfx/dtmf.wav", "gain": -14}, {"at": 2.9, "name": "sfx/ringback.wav", "gain": -16}], {"name": "sfx/amb_room_day.wav", "gain": -24}),
 ("a12", 38.10, "ou um orelhão.", "Orelhão laranja na calçada, herói ao telefone", {"type": "zoom", "dur": 0.3},
  [{"at": 0.2, "name": "sfx/coin.wav", "gain": -10}, {"at": 0.6, "name": "carpass", "gain": -14, "dur": 2.5}], {"name": "sfx/amb_street.wav", "gain": -18}),
 ("a13", 39.65, "Dia 7. Você começa a se adaptar.", "DIA 7 — herói anda na calçada com o som no ombro, confiante", {"type": "whip", "dir": 1},
  [{"at": 0.05, "name": "sfx/game_card.wav", "gain": -8}, {"at": 0.4, "name": "sfx/steps.wav", "gain": -16}], {"name": "sfx/amb_street.wav", "gain": -18}),
 ("a14", 42.70, "Agora, para ouvir música, precisa de fitas K7 ou CDs.", "Close: fita K7 entra no som, depois CD gira no discman", {"type": "zoom", "dur": 0.35},
  [{"at": 0.55, "name": "sfx/cassette_in.wav", "gain": -8}, {"at": 1.05, "name": "sfx/click.wav", "gain": -10}, {"at": 2.45, "name": "swish", "gain": -12}, {"at": 3.0, "name": "sfx/cd_spin.wav", "gain": -12}], {"name": "sfx/amb_room_day.wav", "gain": -24}),
 ("a15", 47.20, "Para assistir a um filme, precisa ir até uma locadora", "Fachada da locadora com neon, herói entra", {"type": "whip", "dir": -1},
  [{"at": 0.2, "name": "sfx/neon_hum.wav", "gain": -18}, {"at": 1.8, "name": "sfx/door_bell.wav", "gain": -12}], {"name": "sfx/amb_street.wav", "gain": -20}),
 ("a16", 49.60, "e alugar uma fita VHS.", "Corredor da locadora: prateleiras de VHS, herói pega uma fita", {"type": "cut"},
  [{"at": 1.6, "name": "sfx/tap.wav", "gain": -12}, {"at": 1.9, "name": "sfx/game_pickup.wav", "gain": -12}], {"name": "sfx/amb_store.wav", "gain": -20}),
 ("a17", 52.65, "E os videogames têm gráficos que parecem de outro mundo.", "Herói no pufe jogando videogame na TV de tubo", {"type": "whip", "dir": 1},
  [{"at": 0.0, "name": "sfx/chiptune.wav", "gain": -12}], {"name": "sfx/amb_room_day.wav", "gain": -24}),
 ("a18", 56.80, "Dia 30. Você já está acostumado com aquela realidade.", "DIA 30 — pôr do sol, herói sentado no capô do carro com refrigerante", {"type": "flash", "dur": 0.3},
  [{"at": 0.05, "name": "sfx/game_card.wav", "gain": -8}, {"at": 1.4, "name": "sfx/can_open.wav", "gain": -12}], {"name": "sfx/amb_evening.wav", "gain": -18}),
 ("a19", 60.80, "Mas existe um detalhe impressionante.", "Aproximação lenta no rosto, sobrancelha sobe", {"type": "cut"},
  [{"at": 0.0, "name": "riser", "gain": -14, "dur": 2.8}, {"at": 1.4, "name": "heartbeat", "gain": -16}], {"name": "sfx/amb_evening.wav", "gain": -22}),
 ("a20", 63.65, "Você conhece o futuro!", "Herói no telhado olhando a cidade ao entardecer", {"type": "flash", "dur": 0.3},
  [{"at": 0.0, "name": "impact", "gain": -10}, {"at": 0.0, "name": "shimmer", "gain": -12}], {"name": "wind", "gain": -22}),
 ("a21", 65.75, "Sabe quais tecnologias vão surgir,", "Comparação: TV de tubo → TV fina; tijolão → smartphone", {"type": "whip", "dir": 1},
  [{"at": 0.1, "name": "sfx/game_pickup.wav", "gain": -12}, {"at": 1.25, "name": "whoosh", "gain": -12, "dur": 0.5}, {"at": 1.3, "name": "sfx/game_pickup.wav", "gain": -12}], None),
 ("a22", 68.10, "quais músicas farão sucesso", "Comparação: fita K7 e walkman → fone sem fio", {"type": "whip", "dir": -1},
  [{"at": 0.1, "name": "sfx/game_pickup.wav", "gain": -12}, {"at": 0.9, "name": "shimmer", "gain": -14}], None),
 ("a23", 69.95, "e como será o mundo nas próximas décadas.", "Do telhado: a cidade cresce e vira o futuro", {"type": "flash", "dur": 0.3},
  [{"at": 0.2, "name": "powerup", "gain": -12}, {"at": 0.4, "name": "riser", "gain": -14, "dur": 2.4}], {"name": "wind", "gain": -22}),
 ("a24", 72.95, "Mas agora me diga, você ficaria vivendo nos anos 90", "Herói olha direto para a câmera, rua ao pôr do sol", {"type": "dip", "dur": 0.4},
  [], {"name": "sfx/amb_evening.wav", "gain": -20}),
 ("a25", 76.30, "ou tentaria voltar para 2026?", "Câmera se afasta; pergunta final ANOS 90 OU 2026?", {"type": "cut"},
  [{"at": 1.6, "name": "impact", "gain": -10}, {"at": 1.62, "name": "sfx/game_card.wav", "gain": -8}], {"name": "sfx/amb_evening.wav", "gain": -20}),
]
shots = []
for i, (sid, st, line, scene, tr, sfx, amb) in enumerate(S):
    en = S[i + 1][1] if i + 1 < len(S) else END
    s = {"id": sid, "start": st, "end": en, "line": line, "scene": scene, "bars": "none", "in": tr, "sfx": sfx}
    if amb: s["amb"] = amb
    shots.append(s)
json.dump({"title": "Acordando em 1995", "duration": END, "shots": shots}, open(os.path.join(D, "shots.json"), "w"), ensure_ascii=False, indent=1)
print(len(shots), "shots,", END, "s")
