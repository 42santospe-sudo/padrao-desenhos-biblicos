# Sintetiza sons próprios (sem arquivos de terceiros) para cenas de palácio/julgamento:
# água (jarro, mãos, gotas), passos em pedra, tecido, correntes, porta pesada e ambientes em loop.
# Uso: python3 tools-extra/sons_palacio.py estudio estudio/projects/<slug>/sfx
import sys, os, numpy as np
sys.path.insert(0, os.path.join(sys.argv[1], 'audio'))
from dsp import SR, write_wav, lp, hp, bp
out = sys.argv[2]; os.makedirs(out, exist_ok=True)
R = np.random.default_rng(11)

def n(sec): return int(SR * sec)
def env(length, att, rel):  # ataque linear + decaimento exponencial
    t = np.arange(length) / SR; e = np.minimum(1, t / max(att, 1e-4)) * np.exp(-np.maximum(0, t - att) / max(rel, 1e-4)); return e
def place(buf, x, t0, g=1.0):
    i = n(t0); j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def room(x, size=1.0, wet=0.35):  # reverberação de sala de pedra (ecos decrescentes + cauda difusa)
    y = x.copy()
    for k, (dl, g) in enumerate([(0.029, .42), (0.043, .36), (0.061, .3), (0.089, .25), (0.127, .2), (0.181, .15), (0.25, .1), (0.34, .07)]):
        d = n(dl * size); y[d:] += x[:-d] * g * wet * 2.2
    tail = lp(R.normal(0, 1, n(1.8 * size)).astype(np.float32), 3000) * np.exp(-np.arange(n(1.8 * size)) / (SR * 0.45 * size))
    y = y + np.convolve(x, tail * 0.004 * wet, mode='full')[:len(x)]
    return y
def stereo(y, w=0.6):
    a = y.copy(); b = np.roll(y, 41) * w + y * (1 - w); s = np.stack([a, b], 1); s /= np.abs(s).max() + 1e-9; return (s * 0.85).astype(np.float32)

def bubble(f0, dur, amp):  # bolha d'água: senoide curta com pitch subindo
    m = n(dur); t = np.arange(m) / SR; f = f0 * (1 + 2.2 * t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40) * amp

def water_pour(T=3.0):
    b = np.zeros(n(T)); body = bp(R.normal(0, 1, n(T)).astype(np.float32), 500, 4000); e = np.ones(n(T)); f = n(0.25); e[:f] = np.linspace(0, 1, f); e[-n(0.6):] = np.linspace(1, 0, n(0.6))
    b += body * e * 0.25
    for _ in range(140): place(b, bubble(R.uniform(350, 1300), R.uniform(0.02, 0.06), R.uniform(0.2, 0.7)), R.uniform(0.05, T - 0.4))
    return stereo(room(b, 0.8, 0.3))
def hands_wash(T=2.6):
    b = np.zeros(n(T))
    for i in range(9):
        t0 = 0.1 + i * 0.26 + R.uniform(-0.03, 0.03); m = n(0.22)
        sp = bp(R.normal(0, 1, m).astype(np.float32), 700, 5000) * env(m, 0.01, 0.07) * R.uniform(0.5, 1)
        place(b, sp, t0)
        for _ in range(6): place(b, bubble(R.uniform(500, 1500), 0.03, 0.4), t0 + R.uniform(0, 0.15))
    return stereo(room(b, 0.8, 0.3))
def drips(T=2.4):
    b = np.zeros(n(T))
    for t0 in [0.15, 0.55, 0.82, 1.3, 1.62, 2.05]: place(b, bubble(R.uniform(900, 1500), 0.05, 0.9), t0 + R.uniform(-0.04, 0.04))
    return stereo(room(b, 1.0, 0.45))
def footsteps(T=2.8, k=5, step=0.5):
    b = np.zeros(n(T))
    for i in range(k):
        t0 = 0.1 + i * step + R.uniform(-0.03, 0.03); m = n(0.18)
        thud = lp(R.normal(0, 1, m).astype(np.float32), 400) * env(m, 0.003, 0.03) * 1.4
        click = hp(R.normal(0, 1, m).astype(np.float32), 2500) * env(m, 0.001, 0.008) * 0.5
        scuff = bp(R.normal(0, 1, m).astype(np.float32), 800, 3000) * env(m, 0.02, 0.05) * 0.15
        place(b, thud + click + scuff, t0, R.uniform(0.7, 1))
    return stereo(room(b, 1.3, 0.5))
def cloth(T=1.0):
    m = n(T); x = bp(R.normal(0, 1, m).astype(np.float32), 1200, 6000)
    e = np.interp(np.arange(m), [0, n(0.15), n(0.4), n(0.6), m - 1], [0, 1, 0.5, 0.8, 0]); a = (0.6 + 0.4 * np.abs(lp(R.normal(0, 1, m).astype(np.float32), 30)))
    return stereo(room(x * e * a, 0.6, 0.15))
def chains(T=1.4):
    b = np.zeros(n(T))
    for i in range(14):
        t0 = R.uniform(0, 0.9); m = n(0.25); t = np.arange(m) / SR; f0 = R.uniform(1400, 2600)
        y = sum((0.8 ** j) * np.sin(2 * np.pi * f0 * r * t + R.uniform(0, 6)) * np.exp(-t * (30 + 12 * j)) for j, r in enumerate([1, 1.47, 2.09, 2.76]))
        place(b, y, t0, R.uniform(0.2, 0.6))
    return stereo(room(b, 0.9, 0.35))
def door(T=2.2):
    b = np.zeros(n(T)); m = n(1.2); t = np.arange(m) / SR
    creak = np.sin(2 * np.pi * np.cumsum(140 + 60 * np.sin(t * 9) + 30 * R.normal(0, 1, m)) / SR) * np.interp(t, [0, 0.2, 1.0, 1.2], [0, 0.4, 0.3, 0])
    place(b, bp(creak.astype(np.float32), 100, 900), 0.0)
    mm = n(0.6); thud = lp(R.normal(0, 1, mm).astype(np.float32), 180) * env(mm, 0.004, 0.09) * 2.2; place(b, thud, 1.15)
    return stereo(room(b, 1.5, 0.55))
def palace(T=6.0):   # sala de pedra ampla: ar grave, eco distante de passos e vozes
    m = n(T); air = lp(R.normal(0, 1, m).astype(np.float32), 220) * 0.5 + bp(R.normal(0, 1, m).astype(np.float32), 300, 1200) * 0.04
    b = air.astype(np.float64)
    for t0 in [1.1, 1.6, 4.2]: place(b, lp(R.normal(0, 1, n(0.15)).astype(np.float32), 500) * env(n(0.15), 0.003, 0.03) * 0.25, t0)
    vm = n(1.4); voice = bp(R.normal(0, 1, vm).astype(np.float32), 250, 900) * np.abs(np.sin(np.arange(vm) / SR * 5.3)) * np.interp(np.arange(vm), [0, vm * 0.2, vm * 0.8, vm], [0, 1, 1, 0]) * 0.08
    place(b, voice, 2.6)
    y = room(b, 2.0, 0.6); f = n(0.5); y[:f] *= np.linspace(0, 1, f) ** 0.5; y[-f:] *= np.linspace(1, 0, f) ** 0.5
    return stereo(y, 0.8)
def torches(T=6.0):  # palácio de Herodes: tochas crepitando + burburinho grave
    m = n(T); b = lp(R.normal(0, 1, m).astype(np.float32), 400).astype(np.float64) * 0.35
    for _ in range(140): t0 = R.uniform(0, T - 0.05); mm = n(0.02); place(b, hp(R.normal(0, 1, mm).astype(np.float32), 1500) * env(mm, 0.001, 0.004), t0, R.uniform(0.1, 0.5))
    mur = bp(R.normal(0, 1, m).astype(np.float32), 200, 700) * (0.5 + 0.5 * np.abs(lp(R.normal(0, 1, m).astype(np.float32), 3))) * 0.25; b += mur
    y = room(b, 1.4, 0.45); f = n(0.5); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return stereo(y, 0.7)
def night(T=6.0):   # quarto à noite: quase silêncio, grilos distantes, ar
    m = n(T); t = np.arange(m) / SR; b = lp(R.normal(0, 1, m).astype(np.float32), 150).astype(np.float64) * 0.25
    for c0 in np.arange(0.2, T - 0.5, 0.9):
        cm = n(0.32); tt = np.arange(cm) / SR; chirp = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 28 * tt) > 0.2) * np.exp(-tt * 4)
        place(b, chirp * 0.05, c0 + R.uniform(0, 0.2))
    f = n(0.5); b[:f] *= np.linspace(0, 1, f); b[-f:] *= np.linspace(1, 0, f)
    return stereo(b, 0.9)

for name, fn in [('water_pour', water_pour), ('hands_wash', hands_wash), ('drips', drips), ('steps_stone', footsteps), ('steps_soldiers', lambda: footsteps(3.0, 8, 0.34)),
                 ('cloth', cloth), ('chains', chains), ('door', door), ('amb_palace', palace), ('amb_herod', torches), ('amb_night', night)]:
    y = fn(); write_wav(os.path.join(out, name + '.wav'), y); print('wrote', name, f'{len(y) / SR:.1f}s')
