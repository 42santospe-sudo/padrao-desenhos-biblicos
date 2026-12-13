#!/usr/bin/env python3
"""Gera o Reels do Bil a partir de video.yaml (ou do arquivo passado).

Uso:  python3 gerar_video.py [config.yaml]
Precisa de: python3 com Pillow, numpy, pyyaml  +  ffmpeg.
Arquivo que faltar vira uma imagem provisória (marcada "FALTA").
"""
import math, os, re, subprocess, sys
import numpy as np
import yaml
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
FONTE_TITULO = os.path.join(AQUI, "fontes/LuckiestGuy-Regular.ttf")
FONTE_TEXTO = os.path.join(AQUI, "fontes/AlfaSlabOne-Regular.ttf")
FONTE_PLACA = os.path.join(AQUI, "fontes/Rye-Regular.ttf")
EXT = [".png", ".jpg", ".jpeg", ".webp", ".mp3", ".wav", ".m4a", ".aac", ".ogg"]
faltando = []


# ----------------------------------------------------------------- utilidades
def achar(caminho):
    """Acha o arquivo aceitando nome sem extensão e maiúsculas/minúsculas."""
    if not caminho:
        return None
    p = os.path.join(AQUI, caminho)
    if os.path.isfile(p):
        return p
    pasta, nome = os.path.split(p)
    base = os.path.splitext(nome)[0].lower()
    if os.path.isdir(pasta):
        for f in sorted(os.listdir(pasta)):
            b, e = os.path.splitext(f)
            if b.lower() == base and e.lower() in EXT:
                return os.path.join(pasta, f)
    faltando.append(caminho)
    return None


def cor(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def sim(v):
    return v is True or str(v).strip().lower() in ("sim", "s", "yes", "true", "1")


def fonte(arq, tam):
    return ImageFont.truetype(arq, int(tam))


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease_back(x, s=1.70158):
    x = clamp(x) - 1
    return x * x * ((s + 1) * x + s) + 1


def ease_out(x):
    return 1 - (1 - clamp(x)) ** 3


def ease_in(x):
    return clamp(x) ** 3


def recortar_transparente(im):
    if im.mode == "RGBA":
        bb = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
        if bb:
            im = im.crop(bb)
    return im


def caber(im, larg, alt):
    k = min(larg / im.width, alt / im.height)
    return im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)


def colar(base, im, x, y, alpha=1.0):
    """Cola im (RGBA) com canto sup-esq em (x,y), com opacidade."""
    if alpha <= 0:
        return
    if alpha < 1:
        im = im.copy()
        im.putalpha(im.getchannel("A").point(lambda a: int(a * alpha)))
    base.paste(im, (int(round(x)), int(round(y))), im)  # fundo é opaco: a máscara basta


def sombra(im, raio=14, desloc=(0, 14), opac=110):
    pad = raio * 3
    s = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
    a = im.getchannel("A").point(lambda v: v * opac // 255)
    s.paste((40, 15, 5, 255), (pad + desloc[0], pad + desloc[1]), a)
    s = s.filter(ImageFilter.GaussianBlur(raio))
    s.alpha_composite(im, (pad, pad))
    return s


def texto_img(txt, arq_fonte, tam, cor_txt, cor_cont, larg_max=1000, contorno=None):
    """Texto com contorno grosso e sombra; diminui até caber na largura."""
    tam = int(tam)
    while True:
        f = fonte(arq_fonte, tam)
        cont = contorno if contorno is not None else max(4, tam // 11)
        bb = ImageDraw.Draw(Image.new("RGBA", (1, 1))).textbbox((0, 0), txt, font=f, stroke_width=cont)
        if bb[2] - bb[0] <= larg_max or tam <= 20:
            break
        tam = int(tam * 0.94)
    im = Image.new("RGBA", (bb[2] - bb[0] + 4, bb[3] - bb[1] + 4), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((2 - bb[0], 2 - bb[1]), txt, font=f, fill=cor_txt,
                            stroke_width=cont, stroke_fill=cor_cont)
    return sombra(im, raio=6, desloc=(0, 8), opac=120)


# ------------------------------------------------------- imagens provisórias
def provisorio_bil(tipo, area):
    im = Image.new("RGBA", (900, 1100), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((150, 380, 750, 1090), fill=(120, 70, 40, 255), outline=(60, 30, 15, 255), width=10)   # corpo
    d.ellipse((250, 180, 650, 560), fill=(150, 90, 50, 255), outline=(60, 30, 15, 255), width=10)    # cabeça
    d.polygon([(270, 250), (170, 130), (320, 215)], fill=(245, 235, 210, 255))                       # chifres
    d.polygon([(630, 250), (730, 130), (580, 215)], fill=(245, 235, 210, 255))
    d.ellipse((330, 300, 390, 360), fill="white"); d.ellipse((510, 300, 570, 360), fill="white")
    d.ellipse((345, 315, 380, 350), fill="black"); d.ellipse((525, 315, 560, 350), fill="black")
    d.ellipse((330, 420, 570, 530), fill=(240, 170, 150, 255))                                       # focinho
    f = fonte(FONTE_TEXTO, 46)
    d.text((450, 800), "FALTA", font=f, fill="white", anchor="mm", stroke_width=4, stroke_fill="black")
    d.text((450, 860), tipo, font=fonte(FONTE_TEXTO, 34), fill="white", anchor="mm", stroke_width=3, stroke_fill="black")
    if "placa" in tipo:  # placa de madeira em branco na área configurada
        x0, y0 = area["x"] * 900, area["y"] * 1100
        x1, y1 = x0 + area["largura"] * 900, y0 + area["altura"] * 1100
        d.rectangle((x0 + 60, y1 - 10, x0 + 90, y1 + 220), fill=(110, 70, 35, 255))
        d.rectangle((x1 - 90, y1 - 10, x1 - 60, y1 + 220), fill=(110, 70, 35, 255))
        d.rounded_rectangle((x0, y0, x1, y1), 24, fill=(214, 164, 100, 255), outline=(110, 70, 35, 255), width=14)
        for k in range(1, 4):
            yy = y0 + (y1 - y0) * k / 4
            d.line((x0 + 20, yy, x1 - 20, yy), fill=(190, 140, 80, 255), width=4)
    if "tabua" in tipo:
        d.rounded_rectangle((200, 640, 700, 760), 30, fill=(170, 110, 55, 255), outline=(90, 55, 25, 255), width=8)
        d.ellipse((330, 600, 570, 700), fill=(190, 40, 40, 255))
    if "joinha" in tipo:
        d.rounded_rectangle((700, 520, 840, 660), 30, fill=(150, 90, 50, 255), outline=(60, 30, 15, 255), width=8)
        d.rounded_rectangle((740, 420, 800, 540), 25, fill=(150, 90, 50, 255), outline=(60, 30, 15, 255), width=8)
    return im


def provisorio_foto(nome):
    im = Image.new("RGBA", (900, 700))
    d = ImageDraw.Draw(im)
    for y in range(700):
        k = y / 700
        d.line((0, y, 900, y), fill=(int(170 + 40 * k), int(45 + 20 * k), int(45 + 10 * k), 255))
    for i in range(7):
        d.arc((100 + i * 40, 150 + i * 30, 800 - i * 40, 600 - i * 20), 200, 340, fill=(245, 220, 210, 255), width=10)
    d.text((450, 330), "FALTA FOTO", font=fonte(FONTE_TEXTO, 60), fill="white", anchor="mm", stroke_width=5, stroke_fill="black")
    d.text((450, 420), nome, font=fonte(FONTE_TEXTO, 50), fill="white", anchor="mm", stroke_width=5, stroke_fill="black")
    return im


def provisorio_logo():
    im = Image.new("RGBA", (600, 600), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((10, 10, 590, 590), fill=(255, 245, 225, 255), outline=(150, 30, 20, 255), width=24)
    d.text((300, 250), "BOI", font=fonte(FONTE_TITULO, 150), fill=(150, 30, 20, 255), anchor="mm")
    d.text((300, 390), "FORTE", font=fonte(FONTE_TITULO, 120), fill=(150, 30, 20, 255), anchor="mm")
    d.text((300, 500), "(logo falta)", font=fonte(FONTE_TEXTO, 34), fill=(90, 60, 40, 255), anchor="mm")
    return im


def abrir(caminho, provisorio):
    p = achar(caminho)
    if p:
        return recortar_transparente(Image.open(p).convert("RGBA"))
    return provisorio()


# ---------------------------------------------------------------- áudio
def duracao_audio(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                         capture_output=True, text=True).stdout.strip()
    return float(out)


def achar_pausas(p):
    """Lista de (inicio, fim) dos silêncios da narração."""
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "silencedetect=noise=-35dB:d=0.22",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(ini, fim + [duracao_audio(p)] * (len(ini) - len(fim))))


def envelope_voz(p, n_frames, atraso):
    """Volume da voz por frame (0..1) — faz o Bil 'falar'."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    env = np.zeros(n_frames)
    passo = 16000 / FPS
    for i in range(n_frames):
        c = int((i / FPS - atraso) * 16000)
        if 0 <= c < len(a):
            env[i] = math.sqrt(float(np.mean(a[c:c + int(passo)] ** 2)) + 1e-12)
    ref = np.percentile(env[env > 0], 95) if np.any(env > 0) else 1
    env = np.clip(env / (ref + 1e-9), 0, 1)
    for i in range(1, n_frames):  # suaviza a queda
        env[i] = max(env[i], env[i - 1] * 0.75)
    return env


def alinhar_cenas(cenas, pausas, fala_ini, fala_fim, dur_plano):
    """Escolhe uma pausa para cada troca de cena, perto do tempo planejado."""
    n = len(cenas)
    internas = [(a, b) for a, b in pausas if a > fala_ini + 0.3 and b < fala_fim - 0.3]
    if len(internas) < n - 1:
        return None
    escala = (fala_fim - fala_ini) / max(1.0, cenas[-1]["inicio"] + (dur_plano - cenas[-1]["inicio"]) * 0.6)
    alvo = [fala_ini + cenas[i + 1]["inicio"] * escala for i in range(n - 1)]
    m = len(internas)
    custo = lambda i, j: abs((internas[j][0] + internas[j][1]) / 2 - alvo[i]) - 1.5 * min(internas[j][1] - internas[j][0], 1.0)
    INF = 1e9
    dp = [[INF] * m for _ in range(n - 1)]
    de = [[-1] * m for _ in range(n - 1)]
    for j in range(m):
        dp[0][j] = custo(0, j)
    for i in range(1, n - 1):
        melhor, idx = INF, -1
        for j in range(m):
            if j > 0 and dp[i - 1][j - 1] < melhor:
                melhor, idx = dp[i - 1][j - 1], j - 1
            if idx >= 0:
                dp[i][j] = melhor + custo(i, j)
                de[i][j] = idx
    j = min(range(m), key=lambda k: dp[n - 2][k])
    escolha = []
    for i in range(n - 2, -1, -1):
        escolha.append(internas[j])
        j = de[i][j]
    return escolha[::-1], internas


def transcrever(p):
    """Palavras com tempo (faster-whisper). Guarda em cache em saida/. None se não houver Whisper."""
    import json, difflib  # noqa
    cache = os.path.join(AQUI, "saida", "transcricao.json")
    chave = f"{p}|{os.path.getmtime(p)}"
    if os.path.isfile(cache):
        d = json.load(open(cache, encoding="utf-8"))
        if d.get("chave") == chave:
            return d["segmentos"]
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return None
    print("Transcrevendo a narração (Whisper)...")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).copy()
    segs, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(a, language="pt", word_timestamps=True)
    out = [{"ini": s.start, "texto": s.text.strip(),
            "palavras": [[w.word.strip(), w.start] for w in s.words]} for s in segs]
    os.makedirs(os.path.dirname(cache), exist_ok=True)
    json.dump({"chave": chave, "segmentos": out}, open(cache, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return out


def _norm(s):
    import unicodedata
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(ch for ch in s if unicodedata.category(ch) != "Mn"))


def _parecido(a, b):
    import difflib
    return difflib.SequenceMatcher(None, _norm(a), _norm(b)).ratio() >= 0.72


def achar_palavra(segs, chaves, depois_de, seg_novo=True):
    """Primeira palavra falada (após 'depois_de') parecida com alguma chave → (seg_ini, palavra_ini)."""
    chaves = [k for k in chaves if len(_norm(k)) >= 4]
    lista = [(s["ini"], w, t) for s in segs for w, t in s["palavras"]]
    for i, (si, w, t) in enumerate(lista):
        if (si if seg_novo else t) <= depois_de:
            continue
        for k in chaves:
            if _parecido(w, k) or (i + 1 < len(lista) and _parecido(w + lista[i + 1][1], k)):
                return si, t
    return None


def alinhar_por_palavras(cenas, segs, atraso):
    """Cena começa na frase onde aparece sua palavra-chave; foto entra quando o corte é falado."""
    rel, ultimo = [], -1.0
    fotos_t = {}
    for i, ce in enumerate(cenas):
        chaves = []
        if ce.get("comeca_na_palavra"):
            chaves = [ce["comeca_na_palavra"]]
        else:
            for k in ("placa", "titulo", "subtitulo"):
                chaves += str(ce.get(k) or "").split()
            for fo in ce.get("fotos") or []:
                chaves += str(fo.get("nome", "")).split()
            for it in ce.get("textos") or []:
                chaves += str(it.get("texto", "")).split()
        if i > 0:
            r = achar_palavra(segs, chaves, ultimo + 0.05)
            if not r:
                return None, [f"Não achei na fala a cena '{ce['nome']}'."]
            ce["inicio"] = round(max(r[0] - 0.12, ultimo + 0.5) + atraso, 2)
            cenas[i - 1]["fim"] = ce["inicio"]
            ultimo = r[0]
        for k, fo in enumerate(ce.get("fotos") or []):
            r = achar_palavra(segs, str(fo.get("nome", "")).split()[:1], ultimo - 0.01, seg_novo=False)
            if r:
                fotos_t[(i, k)] = r[1] + atraso - 0.15
    return fotos_t, ["Tempos ajustados palavra por palavra (Whisper)."]


# ------------------------------------------------------------ montagem
def preparar(cfg):
    c = cfg["cores"]
    cenas = cfg["cenas"]
    D = float(cfg.get("duracao", 30))
    nar = cfg.get("narracao") or {}
    atraso = float(nar.get("comeca_em", 0.2))
    p_nar = achar(nar.get("arquivo")) if nar.get("arquivo") else None
    pausas_por_cena = {}
    relatorio = []

    if p_nar:
        L = duracao_audio(p_nar)
        pausas = achar_pausas(p_nar)
        fala_ini = pausas[0][1] if pausas and pausas[0][0] < 0.05 else 0.0
        fala_fim = pausas[-1][0] if pausas and pausas[-1][1] >= L - 0.05 else L
        D = max(D, round(fala_fim + atraso + 1.2, 1))
        segs = transcrever(p_nar) if sim(nar.get("ajustar_pelas_palavras", "sim")) else None
        fotos_t, msg = alinhar_por_palavras(cenas, segs, atraso) if segs else (None, [])
        relatorio += msg
        if fotos_t is not None:
            cfg["_fotos_t"] = fotos_t
        elif sim(nar.get("ajustar_pelas_pausas", "sim")):
            r = alinhar_cenas(cenas, pausas, fala_ini, fala_fim, D)
            if r:
                escolha, internas = r
                for i, (a, b) in enumerate(escolha):
                    t = max((a + b) / 2, b - 0.25) + atraso
                    cenas[i]["fim"] = cenas[i + 1]["inicio"] = round(t, 2)
                for i, ce in enumerate(cenas):
                    pausas_por_cena[i] = [b + atraso for a, b in internas
                                          if ce["inicio"] + 0.3 < b + atraso < ce.get("fim", D) - 0.6]
                relatorio.append("Tempos ajustados pelas pausas da narração.")
            else:
                relatorio.append("Poucas pausas na narração: usei os tempos do video.yaml.")
    else:
        relatorio.append("Sem narração: usei os tempos do video.yaml.")
    cenas[0]["inicio"] = 0
    if D - cenas[-1]["inicio"] < 3.5:   # WhatsApp na tela por pelo menos 3 s
        D = cenas[-1]["inicio"] + 3.5
    cenas[-1]["fim"] = D
    return D, cenas, p_nar, atraso, pausas_por_cena, relatorio


def fundo(c):
    im = Image.new("RGBA", (W, H))
    a, b = np.array(cor(c["fundo_cima"])[:3], float), np.array(cor(c["fundo_baixo"])[:3], float)
    k = np.linspace(0, 1, H)[:, None]
    grad = (a * (1 - k) + b * k)
    arr = np.repeat(grad[:, None, :], W, axis=1)
    yy, xx = np.mgrid[0:H, 0:W]
    luz = np.exp(-(((xx - 540) / 700) ** 2 + ((yy - 820) / 800) ** 2))[..., None]
    arr = arr * (0.82 + 0.3 * luz)
    ang = np.arctan2(yy - 820, xx - 540)
    raios = (np.sin(ang * 14) > 0.55)[..., None] * 18 * luz            # raios de sol (xilogravura)
    arr = np.clip(arr + raios, 0, 255)
    ruido = np.random.default_rng(3).normal(0, 4, (H, W, 1))
    arr = np.clip(arr + ruido, 0, 255).astype(np.uint8)
    im = Image.fromarray(np.dstack([arr, np.full((H, W), 255, np.uint8)]), "RGBA")
    return im


BANDEIRAS = ["#E63946", "#FFD23F", "#2A9D8F", "#1D4ED8", "#FFFFFF", "#F77F00"]


def bandeirinhas(d, t):
    """Bandeirinhas de São João balançando no topo."""
    for fileira, (y0, flecha, n, tam) in enumerate([(40, 60, 11, 70), (95, 70, 9, 80)]):
        pts = []
        for i in range(n + 1):
            x = -40 + (W + 80) * i / n
            y = y0 + flecha * math.sin(math.pi * i / n)
            pts.append((x, y))
        d.line([(p[0], p[1]) for p in pts], fill=(70, 40, 20, 255), width=4)
        for i in range(n):
            (x1, y1), (x2, y2) = pts[i], pts[i + 1]
            mx, my = (x1 + x2) / 2, (y1 + y2) / 2
            ang = 0.12 * math.sin(t * 2.2 + i * 0.9 + fileira)
            larg = (x2 - x1) * 0.42
            vert = [(-larg, 0), (larg, 0), (larg, tam), (0, tam * 0.72), (-larg, tam)]
            rot = [(mx + vx * math.cos(ang) - vy * math.sin(ang), my + vx * math.sin(ang) + vy * math.cos(ang)) for vx, vy in vert]
            d.polygon(rot, fill=cor(BANDEIRAS[(i + fileira * 3) % len(BANDEIRAS)]), outline=(70, 40, 20, 255))


def icone(tipo, tam, c):
    im = Image.new("RGBA", (tam, tam), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if tipo == "local":
        r = tam * 0.34
        d.polygon([(tam * 0.5 - r * 0.85, tam * 0.42), (tam * 0.5 + r * 0.85, tam * 0.42), (tam * 0.5, tam * 0.96)], fill=cor("#E63946"))
        d.ellipse((tam * 0.5 - r, tam * 0.06, tam * 0.5 + r, tam * 0.06 + 2 * r), fill=cor("#E63946"))
        d.ellipse((tam * 0.5 - r * 0.42, tam * 0.06 + r * 0.58, tam * 0.5 + r * 0.42, tam * 0.06 + r * 1.42), fill="white")
    elif tipo == "whatsapp":
        d.ellipse((2, 2, tam - 2, tam - 2), fill="white")
        d.polygon([(tam * 0.12, tam * 0.98), (tam * 0.22, tam * 0.66), (tam * 0.40, tam * 0.85)], fill="white")
        d.ellipse((tam * 0.12, tam * 0.12, tam * 0.88, tam * 0.88), fill=cor(c["whatsapp"]))
        # fone
        d.rounded_rectangle((tam * 0.30, tam * 0.26, tam * 0.44, tam * 0.40), 6, fill="white")
        d.rounded_rectangle((tam * 0.56, tam * 0.58, tam * 0.72, tam * 0.72), 6, fill="white")
        d.arc((tam * 0.28, tam * 0.24, tam * 0.78, tam * 0.74), 90, 180, fill="white", width=max(4, tam // 9))
    return im


def linha_com_icone(item, c, larg_max):
    estilo = item.get("estilo", "normal")
    if estilo == "titulo":
        t = texto_img(item["texto"], FONTE_TITULO, 108, cor(c["titulo"]), cor(c["contorno"]), larg_max)
    elif estilo == "destaque":
        t = texto_img(item["texto"], FONTE_TEXTO, 84, (255, 255, 255, 255), cor("#0B5D2A"), larg_max - 160, contorno=5)
    else:
        t = texto_img(item["texto"], FONTE_TEXTO, 74, cor(c["texto"]), cor(c["contorno"]), larg_max - 120)
    ic = icone(item["icone"], int(t.height * 0.95), c) if item.get("icone") else None
    gap = 18 if ic else 0
    wtot = t.width + (ic.width + gap if ic else 0)
    pad = 34 if estilo == "destaque" else 0
    im = Image.new("RGBA", (wtot + 2 * pad, max(t.height, ic.height if ic else 0) + 2 * pad // 2), (0, 0, 0, 0))
    if estilo == "destaque":
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((0, 0, im.width - 1, im.height - 1), im.height // 2, fill=cor(c["whatsapp"]),
                            outline=(255, 255, 255, 255), width=6)
    x = pad
    if ic:
        im.alpha_composite(ic, (x, (im.height - ic.height) // 2)); x += ic.width + gap
    im.alpha_composite(t, (x, (im.height - t.height) // 2 - 4))
    return sombra(im, 10, (0, 10), 90) if estilo == "destaque" else im


def cartao(foto, nome, larg, alt, c, giro, ajuste="caber"):
    """Foto recortada no tamanho, borda branca, cantos redondos e etiqueta."""
    if ajuste == "preencher":   # foto com fundo próprio: corta para encher o cartão
        k = max(larg / foto.width, alt / foto.height)
        f = foto.resize((int(foto.width * k) + 1, int(foto.height * k) + 1), Image.LANCZOS)
        f = f.crop(((f.width - larg) // 2, (f.height - alt) // 2, (f.width - larg) // 2 + larg, (f.height - alt) // 2 + alt))
    else:                       # foto em fundo branco: mostra o corte inteiro, sem cortar
        bb = foto.convert("L").point(lambda v: 255 if v < 232 else 0).getbbox()   # tira a sobra branca
        a = foto.getchannel("A").getbbox() if foto.mode == "RGBA" else bb
        if bb and a:
            foto = foto.crop((max(bb[0], a[0]), max(bb[1], a[1]), min(bb[2], a[2]), min(bb[3], a[3])))
        f = Image.new("RGBA", (larg, alt), (255, 255, 255, 255))
        p = caber(foto, larg * 0.9, alt * 0.84)
        f.alpha_composite(p, ((larg - p.width) // 2, (alt - p.height) // 2 - 10))
    b = 14
    card = Image.new("RGBA", (larg + 2 * b, alt + 2 * b + 20), (0, 0, 0, 0))
    ImageDraw.Draw(card).rounded_rectangle((0, 0, card.width - 1, alt + 2 * b - 1), 34, fill="white")
    m = Image.new("L", (larg, alt), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, larg - 1, alt - 1), 24, fill=255)
    card.paste(f.convert("RGB"), (b, b), m)
    et = texto_img(nome, FONTE_TITULO, 62, (255, 255, 255, 255), cor("#5A0F0A"), larg - 20, contorno=4)
    tag = Image.new("RGBA", (et.width + 50, et.height + 10), (0, 0, 0, 0))
    ImageDraw.Draw(tag).rounded_rectangle((0, 0, tag.width - 1, tag.height - 1), 18, fill=cor(c["etiqueta"]),
                                          outline=(255, 255, 255, 255), width=5)
    tag.alpha_composite(et, (25, 2))
    full = Image.new("RGBA", (card.width, card.height + tag.height // 2 + 10), (0, 0, 0, 0))
    full.alpha_composite(card, (0, 0))
    full.alpha_composite(tag, ((full.width - tag.width) // 2, alt + 2 * b - tag.height // 2))
    full = full.rotate(giro, Image.BICUBIC, expand=True)
    return sombra(full, 16, (0, 18), 120)


def bil_com_placa(im, texto, area, cor_letra):
    """Escreve o texto da cena na placa de madeira do Bil."""
    im = im.copy()
    x0, y0 = area["x"] * im.width, area["y"] * im.height
    lw, lh = area["largura"] * im.width, area["altura"] * im.height
    tam = int(lh * 0.62)
    while True:
        f = fonte(FONTE_PLACA, tam)
        bb = ImageDraw.Draw(im).textbbox((0, 0), texto, font=f)
        if (bb[2] - bb[0]) <= lw * 0.92 and (bb[3] - bb[1]) <= lh * 0.7 or tam < 12:
            break
        tam -= 2
    camada = Image.new("RGBA", (int(lw), int(lh)), (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    cx, cy = lw / 2, lh / 2
    grosso = max(1, tam // 28)
    d.text((cx, cy + max(2, tam // 18)), texto, font=f, fill=(255, 235, 200, 150), anchor="mm",
           stroke_width=grosso, stroke_fill=(255, 235, 200, 150))   # brilho (entalhe)
    d.text((cx, cy), texto, font=f, fill=cor(cor_letra), anchor="mm", stroke_width=grosso, stroke_fill=cor(cor_letra))
    giro = float(area.get("giro", 0) or 0)
    if giro:
        camada = camada.rotate(-giro, Image.BICUBIC, expand=True)
    im.alpha_composite(camada, (int(x0 + lw / 2 - camada.width / 2), int(y0 + lh / 2 - camada.height / 2)))
    return im


def main():
    arq_cfg = os.path.join(AQUI, sys.argv[1] if len(sys.argv) > 1 else "video.yaml")
    cfg = yaml.safe_load(open(arq_cfg, encoding="utf-8"))
    c = cfg["cores"]
    area = cfg.get("placa_area", {"x": 0.15, "y": 0.05, "largura": 0.7, "altura": 0.3})
    D, cenas, p_nar, atraso, pausas_cena, relatorio = preparar(cfg)
    N = int(round(D * FPS))

    # ---- pré-montagem de cada cena
    logo = abrir(cfg.get("logo"), provisorio_logo)
    logo_peq = sombra(caber(logo, 190, 190), 8, (0, 6), 90)
    BG = fundo(c)
    prep = []
    for i, ce in enumerate(cenas):
        tipo = os.path.basename(ce.get("bil", "bil"))
        b = abrir(ce.get("bil"), lambda: provisorio_bil(tipo, area))
        if ce.get("placa"):
            b = bil_com_placa(b, ce["placa"], area, cfg.get("placa_cor_letra", "#3B1F0E"))
        alt_bil = float(ce.get("bil_altura", 880))
        b = caber(b, 1040, alt_bil * 1.06)
        p = {"bil": b, "alt": alt_bil, "itens": [], "fotos": []}
        pasta_q = os.path.splitext(os.path.join(AQUI, ce["bil_video"]))[0] + "_quadros" if ce.get("bil_video") else None
        if pasta_q and os.path.isdir(pasta_q):   # Bil animado por IA (quadros sem fundo)
            qs = sorted(os.path.join(pasta_q, f) for f in os.listdir(pasta_q) if f.endswith(".png"))
            caixa = None
            for q in qs[::6]:
                bb = Image.open(q).getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
                if bb:
                    caixa = bb if not caixa else (min(caixa[0], bb[0]), min(caixa[1], bb[1]), max(caixa[2], bb[2]), max(caixa[3], bb[3]))
            k = min(1040 / (caixa[2] - caixa[0]), alt_bil * 1.06 / (caixa[3] - caixa[1]))
            p["quadros"], p["caixa"], p["k"] = qs, caixa, k
        elif ce.get("bil_video"):
            faltando.append(ce["bil_video"] + " (rode tirar_fundo_video.py)")
        y = 215 if not ce.get("logo_grande") else 170
        if ce.get("logo_grande"):
            lg = sombra(caber(logo, 560, 400), 14, (0, 14), 110)
            p["itens"].append((lg, y - 20, 0.0)); y += lg.height - 30
        elif sim(cfg.get("logo_pequeno_no_topo", "sim")):
            p["logo_peq"] = True
        if ce.get("titulo"):
            t = texto_img(ce["titulo"], FONTE_TITULO, 150, cor(c["titulo"]), cor(c["contorno"]), 960)
            y = max(y, 330); p["itens"].append((t, y, 0.0)); y += t.height - 10
        if ce.get("subtitulo"):
            t = texto_img(ce["subtitulo"], FONTE_TEXTO, 76, cor(c["texto"]), cor(c["contorno"]), 960)
            p["itens"].append((t, y, 0.12)); y += t.height + 10
        for k, item in enumerate(ce.get("textos") or []):
            t = linha_com_icone(item, c, 1000)
            p["itens"].append((t, y, 0.15 + 0.2 * k)); y += t.height + 6
        fotos = ce.get("fotos") or []
        if fotos:
            topo, baixo = y + 20, H - alt_bil + 5
            alt = int(min(430, baixo - topo - 60))
            dur = ce["fim"] - ce["inicio"]
            ps = pausas_cena.get(i, [])
            base_t = ps[0] - ce["inicio"] - 0.15 if ps and ps[0] - ce["inicio"] < dur * 0.7 else dur * 0.28
            for k, fo in enumerate(fotos):
                im = abrir(fo.get("arquivo"), lambda: provisorio_foto(fo.get("nome", "")))
                if len(fotos) == 1:
                    cw, giro, cx = 760, -3, W / 2
                else:
                    cw, giro, cx = 450, (-5 if k % 2 == 0 else 5), W * (0.27 if k % 2 == 0 else 0.73)
                cd = cartao(im, fo.get("nome", ""), cw, alt, c, giro, fo.get("ajuste", "caber"))
                if "entra" in fo:
                    ent = float(fo["entra"])
                elif (i, k) in cfg.get("_fotos_t", {}):
                    ent = cfg["_fotos_t"][(i, k)] - ce["inicio"]
                else:
                    ent = base_t + 0.7 * k
                p["fotos"].append({"img": cd, "cx": cx, "cy": topo + alt / 2 + 25, "t": clamp(ent, 0.1, dur - 0.8),
                                   "lado": 1 if k % 2 else -1})
        prep.append(p)

    env = envelope_voz(p_nar, N, atraso) if p_nar else np.zeros(N)

    os.makedirs(os.path.dirname(os.path.join(AQUI, cfg["saida"])), exist_ok=True)
    video_mudo = os.path.join(AQUI, "saida", "_video_sem_som.mp4")
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                            "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", video_mudo],
                           stdin=subprocess.PIPE)
    print(f"Renderizando {N} quadros ({D:.1f} s)...")
    for n in range(N):
        t = n / FPS
        i = max(k for k, ce in enumerate(cenas) if ce["inicio"] <= t + 1e-6)
        ce, p = cenas[i], prep[i]
        lt, dur = t - ce["inicio"], ce["fim"] - ce["inicio"]
        saindo = ease_in((lt - (dur - 0.28)) / 0.28) if i < len(cenas) - 1 else 0.0
        fr = BG.copy()
        d = ImageDraw.Draw(fr)
        bandeirinhas(d, t)
        if p.get("logo_peq"):
            colar(fr, logo_peq, W - logo_peq.width - 18, 150)

        # --- Bil: entra com pulo, respira, balança e "fala" com a voz
        pop = ease_back(lt / 0.45, 2.2)
        fala = env[n]
        esc = (0.80 + 0.20 * pop) * (1 + 0.018 * math.sin(2 * math.pi * t / 1.7)) * (1 + 0.025 * fala)
        giro = 2.0 * math.sin(2 * math.pi * t / 2.6) + 1.5 * fala * math.sin(t * 9)
        bi = p["bil"]
        if p.get("quadros"):
            q = p["quadros"][min(int(lt * FPS), len(p["quadros"]) - 1)]
            bq = Image.open(q).crop(p["caixa"])
            bi = bq.resize((int(bq.width * p["k"]), int(bq.height * p["k"])), Image.BILINEAR)
            parado = lt * FPS >= len(p["quadros"]) - 1   # acabou o clipe: segue com a animação leve
            if not parado:
                esc, giro, fala = 0.80 + 0.20 * pop, 0.0, 0.0
        bi = bi.resize((int(bi.width * esc), int(bi.height * esc * (1 + 0.02 * fala))), Image.BILINEAR)
        bi = bi.rotate(giro, Image.BICUBIC, expand=True)
        by = H - bi.height + 40 + 10 * math.sin(2 * math.pi * t / 0.9) * (0.3 + fala) + 300 * ease_in(saindo) * 0
        bx = W / 2 - bi.width / 2 + float(ce.get("bil_x", 0)) + math.sin(math.radians(giro)) * bi.height * 0.45
        colar(fr, bi, bx, by + 260 * saindo * (i + 1 < len(cenas) and cenas[i + 1].get("bil") != ce.get("bil")))

        # --- fotos deslizando
        for fo in p["fotos"]:
            e = (lt - fo["t"]) / 0.5
            if e <= 0:
                continue
            x = fo["cx"] - fo["img"].width / 2 + (1 - ease_back(e, 1.4)) * 900 * -fo["lado"] * -1
            x -= saindo * 1200
            colar(fr, fo["img"], x, fo["cy"] - fo["img"].height / 2)

        # --- textos caindo do alto
        for im, y, atr in p["itens"]:
            e = (lt - atr) / 0.45
            if e <= 0:
                continue
            yy = y - (1 - ease_back(e, 1.6)) * 160
            puls = 1.0
            if im.width > 700 and ce is cenas[-1] and y > 800:
                puls = 1 + 0.03 * max(0, math.sin(2 * math.pi * (lt - 1) / 1.2))
            if puls != 1.0:
                im = im.resize((int(im.width * puls), int(im.height * puls)), Image.BILINEAR)
            colar(fr, im, W / 2 - im.width / 2, yy - (im.height * (puls - 1)) / 2, alpha=clamp(e * 2) * (1 - saindo))
        enc.stdin.write(fr.convert("RGB").tobytes())
        if n % 150 == 0:
            print(f"  {t:4.1f} s")
    enc.stdin.close(); enc.wait()

    # ---- áudio: narração + música baixa (abaixa quando o Bil fala)
    saida = os.path.join(AQUI, cfg["saida"])
    entradas, filtros, voz = ["-i", video_mudo], [], []
    idx = 1
    if p_nar:
        entradas += ["-i", p_nar]
        ms = int(atraso * 1000)
        filtros.append(f"[{idx}:a]aresample=48000,adelay={ms}|{ms},apad[v{idx}]"); voz.append(f"[v{idx}]"); idx += 1
    else:
        for ce in cenas:
            pa = achar(ce["audio"]) if ce.get("audio") else None
            if pa:
                entradas += ["-i", pa]
                ms = int((ce["inicio"] + 0.15) * 1000)
                filtros.append(f"[{idx}:a]aresample=48000,adelay={ms}|{ms},apad[v{idx}]"); voz.append(f"[v{idx}]"); idx += 1
    mus = cfg.get("musica") or {}
    p_mus = achar(mus.get("arquivo")) if mus.get("arquivo") else None
    if p_mus:
        entradas += ["-stream_loop", "-1", "-i", p_mus]
        vol = float(mus.get("volume", 0.14))
        filtros.append(f"[{idx}:a]aresample=48000,volume={vol},afade=t=in:d=0.8,afade=t=out:st={D - 2:.2f}:d=2[mus]"); idx += 1
    if voz:
        filtros.append("".join(voz) + f"amix=inputs={len(voz)}:normalize=0,atrim=0:{D:.3f}[voz]")
    if voz and p_mus:
        filtros += ["[voz]asplit[va][vb]",
                    "[mus][vb]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=500[md]",
                    "[va][md]amix=inputs=2:normalize=0[mx]"]
        fim = "[mx]"
    elif voz:
        fim = "[voz]"
    elif p_mus:
        fim = "[mus]"
    else:
        entradas += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
        filtros.append(f"[{idx}:a]anull[mx]"); fim = "[mx]"
    filtros.append(f"{fim}atrim=0:{D:.3f},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
    subprocess.run(["ffmpeg", "-y", "-v", "error"] + entradas +
                   ["-filter_complex", ";".join(filtros), "-map", "0:v", "-map", "[a]", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-t", f"{D:.3f}", "-movflags", "+faststart", saida],
                   check=True)
    os.remove(video_mudo)

    # ---- relatório
    linhas = relatorio + ["", "Tempos das cenas:"]
    linhas += [f"  {ce['nome']:<10} {ce['inicio']:5.2f}s → {ce['fim']:5.2f}s" for ce in cenas]
    if faltando:
        linhas += ["", "ARQUIVOS QUE FALTAM (usei imagem provisória / sem som):"] + [f"  - {f}" for f in dict.fromkeys(faltando)]
    linhas += ["", f"Vídeo pronto: {cfg['saida']}"]
    txt = "\n".join(linhas)
    open(os.path.join(AQUI, "saida", "relatorio.txt"), "w", encoding="utf-8").write(txt + "\n")
    print("\n" + txt)


if __name__ == "__main__":
    main()
