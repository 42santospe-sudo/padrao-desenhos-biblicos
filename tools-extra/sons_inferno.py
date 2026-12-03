# Sintetiza sons próprios (sem arquivos de terceiros) para cenas de caverna/túmulo/portões:
# ambientes (caverna com gotas, drone grave, quarto), boom grave, rajada de vento, pedra selando/rolando,
# portão pesado, chaves, correntes caindo, rolo/página/pena, fogo, ronco da terra.
# Uso: python3 tools-extra/sons_inferno.py estudio estudio/projects/<slug>/sfx
import sys, os, numpy as np
sys.path.insert(0, os.path.join(sys.argv[1], 'audio'))
from dsp import SR, write_wav, lp, hp, bp
out = sys.argv[2]; os.makedirs(out, exist_ok=True)
R = np.random.default_rng(29)
def n(sec): return int(SR * sec)
def wn(sec): return R.normal(0, 1, n(sec)).astype(np.float32)
def env(length, att, rel):
    t = np.arange(length) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-np.maximum(0, t - att) / max(rel, 1e-4))
def place(buf, x, t0, g=1.0):
    i = n(t0); j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g
def room(x, size=1.0, wet=0.35):
    y = x.astype(np.float64).copy()
    for dl, g in [(0.029, .42), (0.043, .36), (0.061, .3), (0.089, .25), (0.127, .2), (0.181, .15), (0.25, .1), (0.34, .07)]:
        d = n(dl * size); y[d:] += x[:-d] * g * wet * 2.2
    tail = lp(wn(1.8 * size), 3000) * np.exp(-np.arange(n(1.8 * size)) / (SR * 0.45 * size))
    return y + np.convolve(x, tail * 0.004 * wet, mode='full')[:len(x)]
def stereo(y, w=0.6):
    s = np.stack([y, np.roll(y, 41) * w + y * (1 - w)], 1); s /= np.abs(s).max() + 1e-9; return (s * 0.85).astype(np.float32)
def loopfade(y, f=0.5):
    k = n(f); y[:k] *= np.linspace(0, 1, k) ** 0.5; y[-k:] *= np.linspace(1, 0, k) ** 0.5; return y
def bubble(f0, dur, amp):
    m = n(dur); t = np.arange(m) / SR; f = f0 * (1 + 2.2 * t / dur); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40) * amp

def cavern(T=8.0):   # caverna enorme: ar grave, gotas distantes com eco longo
    b = lp(wn(T), 160).astype(np.float64) * 0.6 + bp(wn(T), 200, 700) * 0.03
    for t0 in [0.7, 2.3, 3.1, 5.2, 6.6]: place(b, bubble(R.uniform(700, 1300), 0.05, 0.35), t0)
    return stereo(loopfade(room(b, 2.6, 0.7)), 0.8)
def drone(T=8.0):    # drone sobrenatural grave (mistério)
    t = np.arange(n(T)) / SR
    y = sum(a * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.11 * t * (k + 1))) for k, (f, a) in enumerate([(43.6, 1), (65.4, 0.5), (87.3, 0.25), (130.8, 0.08)]))
    y = y * (0.8 + 0.2 * np.sin(2 * np.pi * 0.125 * t)) + lp(wn(T), 120) * 0.4
    return stereo(loopfade(y), 0.7)
def roomamb(T=6.0):  # quarto com velas: ar baixo e leve crepitar
    b = lp(wn(T), 200).astype(np.float64) * 0.25
    for _ in range(25): place(b, hp(wn(0.01), 2500) * env(n(0.01), 0.001, 0.003), R.uniform(0, T - 0.05), R.uniform(0.03, 0.12))
    return stereo(loopfade(b), 0.9)
def boom(T=4.0):     # impacto grave e profundo com cauda
    t = np.arange(n(T)) / SR; f = 30 + 40 * np.exp(-t * 6)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.2) + lp(wn(T), 200) * env(n(T), 0.005, 0.5) * 0.8
    return stereo(room(y, 2.5, 0.5), 0.5)
def gust(T=3.0):
    m = n(T); e = np.interp(np.arange(m), [0, m * 0.35, m], [0, 1, 0])
    return stereo(bp(wn(T), 250, 1400) * e * (0.7 + 0.3 * np.abs(lp(wn(T), 4))), 0.8)
def stone(T=2.6, roll=True):  # pedra grande arrastando/rolando sobre rocha
    m = n(T); t = np.arange(m) / SR
    grind = bp(wn(T), 60, 500) * (0.6 + 0.4 * np.abs(lp(wn(T), 12))) * np.interp(t, [0, 0.2, T - 0.6, T], [0, 1, 1, 0])
    y = grind.astype(np.float64) * (1.4 if roll else 1.0)
    if roll: y += lp(wn(T), 80) * np.interp(t, [0, 0.3, T - 0.3, T], [0, 1.2, 1.2, 0])
    thud = lp(wn(0.8), 150) * env(n(0.8), 0.004, 0.15) * 3; place(y, thud, T - 0.7)
    return stereo(room(y, 1.6, 0.5), 0.6)
def gate(T=3.2):     # portões monumentais abrindo: rangido grave + estrondo
    m = n(2.0); t = np.arange(m) / SR; b = np.zeros(n(T))
    creak = np.sin(2 * np.pi * np.cumsum(70 + 25 * np.sin(t * 5) + 15 * R.normal(0, 1, m)) / SR) * np.interp(t, [0, 0.2, 1.8, 2.0], [0, 0.6, 0.5, 0])
    place(b, bp(creak.astype(np.float32), 50, 600), 0.0); place(b, bp(wn(2.0), 80, 400) * np.interp(t, [0, 0.3, 2], [0, 0.6, 0]), 0.0)
    place(b, lp(wn(1.0), 120) * env(n(1.0), 0.004, 0.25) * 3, 1.9)
    return stereo(room(b, 2.5, 0.6), 0.6)
def keys(T=1.6):     # molho de chaves de metal pesado
    b = np.zeros(n(T))
    for i in range(9):
        m = n(0.6); t = np.arange(m) / SR; f0 = R.uniform(900, 2200)
        y = sum((0.7 ** j) * np.sin(2 * np.pi * f0 * r * t + R.uniform(0, 6)) * np.exp(-t * (9 + 6 * j)) for j, r in enumerate([1, 2.76, 5.4]))
        place(b, y, 0.02 + i * 0.07 + R.uniform(0, 0.04), R.uniform(0.2, 0.5))
    return stereo(room(b, 1.0, 0.35))
def chains(T=1.4):
    b = np.zeros(n(T))
    for i in range(14):
        m = n(0.25); t = np.arange(m) / SR; f0 = R.uniform(1400, 2600)
        y = sum((0.8 ** j) * np.sin(2 * np.pi * f0 * r * t + R.uniform(0, 6)) * np.exp(-t * (30 + 12 * j)) for j, r in enumerate([1, 1.47, 2.09, 2.76]))
        place(b, y, R.uniform(0, 0.9), R.uniform(0.2, 0.6))
    return stereo(room(b, 0.9, 0.35))
def chains_fall(T=2.4):
    b = np.zeros(n(T)); 
    for k, t0 in enumerate([0.05, 0.17, 0.29, 0.41, 0.53]):
        c = chains(0.8)[:, 0]; place(b, c, t0, 0.8); place(b, lp(wn(0.4), 300) * env(n(0.4), 0.003, 0.06) * 1.2, t0 + 0.3)
    return stereo(room(b, 1.6, 0.5))
def scroll(T=1.2):
    m = n(T); x = bp(wn(T), 1500, 7000) * np.interp(np.arange(m), [0, m * 0.1, m * 0.7, m], [0, 1, 0.6, 0]) * (0.5 + 0.5 * np.abs(lp(wn(T), 20)))
    return stereo(room(x, 0.6, 0.15))
def page(T=0.8):
    m = n(T); x = bp(wn(T), 1200, 8000) * np.interp(np.arange(m), [0, m * 0.25, m * 0.45, m], [0, 0.4, 1, 0])
    return stereo(room(x, 0.6, 0.15))
def quill(T=2.4):
    b = np.zeros(n(T))
    for i in range(12): place(b, bp(wn(0.12), 3000, 9000) * env(n(0.12), 0.01, 0.04), 0.05 + i * 0.18 + R.uniform(0, 0.05), R.uniform(0.3, 0.7))
    return stereo(room(b, 0.5, 0.1))
def fire(T=4.0):
    b = lp(wn(T), 500).astype(np.float64) * 0.5
    for _ in range(160): place(b, hp(wn(0.015), 1800) * env(n(0.015), 0.001, 0.004), R.uniform(0, T - 0.05), R.uniform(0.1, 0.6))
    return stereo(loopfade(b, 0.4), 0.7)
def rumble(T=2.6):
    m = n(T); y = lp(wn(T), 90) * np.interp(np.arange(m), [0, m * 0.3, m], [0, 1.5, 0]) + bp(wn(T), 90, 300) * 0.3
    return stereo(room(y, 2.0, 0.4), 0.5)
def steps(T=2.8, k=5, step=0.5):
    b = np.zeros(n(T))
    for i in range(k):
        m = n(0.18); thud = lp(wn(0.18), 400) * env(m, 0.003, 0.03) * 1.4; click = hp(wn(0.18), 2500) * env(m, 0.001, 0.008) * 0.5
        place(b, thud + click, 0.1 + i * step + R.uniform(-0.03, 0.03), R.uniform(0.7, 1))
    return stereo(room(b, 1.8, 0.6))

for name, fn in [('amb_cavern', cavern), ('amb_drone', drone), ('amb_room', roomamb), ('boom_low', boom), ('wind_gust', gust),
                 ('stone_seal', lambda: stone(1.8, False)), ('stone_roll', stone), ('gate', gate), ('keys', keys), ('chains', chains),
                 ('chains_fall', chains_fall), ('scroll', scroll), ('page', page), ('quill', quill), ('fire', fire), ('rumble', rumble), ('steps_stone', steps)]:
    y = fn(); write_wav(os.path.join(out, name + '.wav'), y); print('wrote', name, f'{len(y) / SR:.1f}s')
