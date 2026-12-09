# Sintetiza sons próprios (sem arquivos de terceiros) para cenas de terremoto e sepulcros:
# véu rasgando, estrondo do terremoto, rocha partindo, pedrinhas caindo, pedra de túmulo rolando,
# ambiente de caverna/túmulo em loop.
# Uso: python3 tools-extra/sons_terremoto.py estudio estudio/projects/<slug>/sfx
import sys, os, numpy as np
sys.path.insert(0, os.path.join(sys.argv[1], 'audio'))
from dsp import SR, write_wav, lp, hp, bp
out = sys.argv[2]; os.makedirs(out, exist_ok=True)
R = np.random.default_rng(27)

def n(sec): return int(SR * sec)
def noise(sec): return R.normal(0, 1, n(sec)).astype(np.float32)
def env(length, att, rel):
    t = np.arange(length) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-np.maximum(0, t - att) / max(rel, 1e-4))
def place(buf, x, t0, g=1.0):
    i = n(t0); j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def fade(y, a=0.02, b=0.3):
    y = y.copy(); fa, fb = n(a), n(b); y[:fa] *= np.linspace(0, 1, fa); y[-fb:] *= np.linspace(1, 0, fb); return y
def hall(x, size=1.0, wet=0.4):  # eco de pedra grande
    y = x.copy()
    for dl, g in [(0.031, .4), (0.047, .35), (0.071, .3), (0.103, .25), (0.149, .2), (0.211, .15), (0.29, .1), (0.4, .07)]:
        d = n(dl * size); y[d:] += x[:-d] * g * wet * 2
    tail = lp(noise(2.4 * size), 2500) * np.exp(-np.arange(n(2.4 * size)) / (SR * 0.6 * size))
    return y + np.convolve(x, tail * 0.003 * wet, mode='full')[:len(x)]
def stereo(y, w=0.6):
    b = np.roll(y, 53) * w + y * (1 - w); s = np.stack([y, b], 1); s /= np.abs(s).max() + 1e-9; return (s * 0.85).astype(np.float32)

def tear(T=2.6):  # tecido pesado rasgando de cima a baixo: estalos de fibras + chiado
    b = np.zeros(n(T)); body = bp(noise(T), 900, 6000)
    t = np.arange(n(T)) / SR; e = np.clip(t / 0.15, 0, 1) * np.clip((T - 0.4 - t) / 0.5, 0, 1)
    rough = np.abs(lp(noise(T), 40)); rough /= rough.max()
    b += body * e * (0.25 + 0.75 * rough) * 0.5
    for _ in range(260):  # fibras estalando
        m = n(0.006); place(b, hp(noise(0.006), 1500) * env(m, 0.0005, 0.002), R.uniform(0.05, T - 0.5), R.uniform(0.3, 1.0))
    return stereo(hall(b, 1.2, 0.35))
def quake(T=5.0):  # estrondo grave e longo, com batidas irregulares
    b = lp(noise(T), 90) * 3.0; t = np.arange(n(T)) / SR
    b *= np.clip(t / 0.6, 0, 1) * np.exp(-np.maximum(0, t - 1.2) / 1.6)
    for k in range(9):
        t0 = R.uniform(0.1, T - 1.5); m = n(0.7); place(b, lp(noise(0.7), 160) * env(m, 0.01, 0.2) * 2.0, t0)
    sub = np.sin(2 * np.pi * 34 * t) * np.exp(-t / 1.8) * np.clip(t / 0.3, 0, 1) * 0.6
    return stereo(fade(b + sub, 0.05, 0.6), 0.3)
def debris(T=3.0):  # pedrinhas e pó caindo
    b = np.zeros(n(T))
    for _ in range(160):
        m = n(0.03); f = R.uniform(1200, 5000); tt = np.arange(m) / SR
        click = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 180) + hp(noise(0.03), 2000) * env(m, 0.0005, 0.006)
        place(b, click, R.uniform(0, T - 0.1) ** 1.0, R.uniform(0.05, 0.4) * (1 - 0.6 * R.uniform()))
    b += bp(noise(T), 300, 2000) * 0.05 * np.exp(-np.arange(n(T)) / (SR * 1.2))
    return stereo(hall(fade(b, 0.01, 0.5), 0.8, 0.3))
def rock_split(T=3.2):  # estalo seco + rachadura correndo + queda
    b = np.zeros(n(T)); m = n(0.25)
    place(b, (hp(noise(0.25), 400) * env(m, 0.0008, 0.03) * 1.5 + lp(noise(0.25), 200) * env(m, 0.002, 0.08) * 2.0), 0.05)
    for k in range(40): place(b, hp(noise(0.01), 1800) * env(n(0.01), 0.0005, 0.003), 0.12 + k * 0.012 + R.uniform(0, 0.01), R.uniform(0.3, 0.8))
    place(b, lp(noise(1.6), 120) * env(n(1.6), 0.02, 0.5) * 2.2, 0.35)
    place(b, debris(2.5)[:, 0] * 0.8, 0.5)
    return stereo(hall(fade(b, 0.005, 0.5), 1.0, 0.35))
def stone_roll(T=3.0):  # pedra redonda rolando no sulco (atrito grave)
    t = np.arange(n(T)) / SR; grind = bp(noise(T), 80, 700); wob = 0.6 + 0.4 * np.sin(2 * np.pi * 3.2 * t + np.sin(2 * np.pi * 0.7 * t))
    e = np.clip(t / 0.3, 0, 1) * np.clip((T - t) / 0.5, 0, 1); b = grind * wob * e * 1.2
    place(b, lp(noise(0.6), 140) * env(n(0.6), 0.005, 0.18) * 2.5, T - 0.55)  # batida final
    return stereo(hall(b, 0.9, 0.3))
def amb_tomb(T=8.0):  # ar de caverna: drone grave + vento fraco, em loop
    t = np.arange(n(T)) / SR; b = lp(noise(T), 120) * 0.8 + bp(noise(T), 400, 1200) * 0.08 * (0.6 + 0.4 * np.sin(2 * np.pi * t / T))
    b += np.sin(2 * np.pi * 55 * t) * 0.05; x = n(1.0); b[:x] = b[:x] * np.linspace(0, 1, x) + b[-x:] * np.linspace(1, 0, x)
    return stereo(b, 0.5)

for name, fn in [('tear', tear), ('quake', quake), ('debris', debris), ('rock_split', rock_split), ('stone_roll', stone_roll), ('amb_tomb', amb_tomb)]:
    write_wav(os.path.join(out, name + '.wav'), fn()); print('ok', name)
