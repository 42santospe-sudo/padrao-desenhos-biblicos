# Sintetiza sons próprios (sem arquivos de terceiros) para o vídeo "referências cruzadas":
# impacto grave (boom), pulsos de conexão, varredura de luz (arco), "desconectar", pena escrevendo, pergaminho,
# página virando, dados, cascos de jumento em pedra, ramos de palmeira e ambientes em loop (rede, sala com lamparina).
# Uso: python3 tools-extra/sons_referencias.py estudio estudio/projects/<slug>/sfx
import sys, os, numpy as np
sys.path.insert(0, os.path.join(sys.argv[1], 'audio'))
from dsp import SR, secs, t_axis, noise, lp, hp, bp, sine, stereo, reverb, delay, fade, normalize, write_wav, place, expdec
out = sys.argv[2]; os.makedirs(out, exist_ok=True)
R = np.random.default_rng(7)

def boom(T=4.0):
    n = secs(T); t = t_axis(n)
    f = 38 + 50 * np.exp(-t * 6); sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.4)
    thump = lp(noise(n, 3, 'brown'), 160) * np.exp(-t * 7) * 1.6
    air = bp(noise(n, 4), 300, 2400) * np.exp(-t * 3) * 0.12
    y = reverb(stereo((sub + thump + air).astype(np.float32), width=0.5), size=3.5, wet=0.35)
    return normalize(fade(y, 0.002, 0.8), -1)

def net_pulses(T=4.5):
    y = np.zeros(secs(T), np.float32)
    for k in range(22):
        at = R.uniform(0, T - 0.4); f = R.choice([880, 1175, 1320, 1568, 1760, 2093]) * R.uniform(0.99, 1.01); m = secs(0.09)
        b = sine(f, m) * expdec(m, 0.025) * R.uniform(0.25, 0.6); place(y, b, secs(at))
    hum = sine(110, len(y)) * 0.05 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t_axis(len(y))))
    y = delay(stereo(y + hum, width=0.8), time=0.19, fb=0.4, wet=0.35)
    return normalize(fade(reverb(y, 2.5, 0.4), 0.05, 0.8), -3)

def arc_sweep(T=2.8):
    n = secs(T); t = t_axis(n); e = np.sin(np.pi * np.clip(t / T, 0, 1)) ** 1.5
    y = np.zeros(n, np.float32)
    for h, a in [(1, 0.5), (1.5, 0.3), (2, 0.25), (3, 0.12)]:
        f = (320 + 900 * (t / T) ** 1.4) * h; y += np.sin(2 * np.pi * np.cumsum(f) / SR) * a
    y = y * e * 0.4 + bp(noise(n, 9), 2000, 8000) * e * 0.08
    return normalize(fade(reverb(stereo(y.astype(np.float32), width=0.9), 3.0, 0.45), 0.01, 0.4), -3)

def unplug(T=2.4):
    n = secs(T); t = t_axis(n); f = 900 * np.exp(-t * 1.6) + 60
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.2) * 0.4
    cr = (R.random(n) < 0.0015).astype(np.float32) * R.uniform(-1, 1, n); y = y + bp(cr.astype(np.float32), 1500, 6000) * 2 * np.exp(-t * 0.8)
    return normalize(fade(reverb(stereo(y.astype(np.float32), width=0.6), 2.5, 0.4), 0.01, 0.5), -3)

def quill(T=3.0):
    n = secs(T); y = np.zeros(n, np.float32); at = 0.1
    while at < T - 0.3:
        d = R.uniform(0.08, 0.25); m = secs(d); env = np.sin(np.pi * np.arange(m) / m) ** 0.7
        s = bp(noise(m, int(at * 1000)), 2500, 7000) * env * R.uniform(0.4, 0.9); place(y, s, secs(at)); at += d + R.uniform(0.04, 0.2)
    return normalize(fade(reverb(stereo(y, width=0.3), 0.8, 0.15), 0.005, 0.1), -4)

def crackle(n, rate, lo, hi, seed):
    r = np.random.default_rng(seed); c = (r.random(n) < rate).astype(np.float32) * r.uniform(-1, 1, n).astype(np.float32)
    return bp(c, lo, hi)

def scroll(T=2.2):
    n = secs(T); t = t_axis(n); e = np.clip(t / 0.15, 0, 1) * np.exp(-np.maximum(0, t - 1.4) * 4)
    y = crackle(n, 0.02, 1200, 7000, 5) * 3 * e + bp(noise(n, 6), 400, 3000) * e * 0.15
    return normalize(fade(reverb(stereo(y, width=0.4), 0.9, 0.2), 0.005, 0.2), -4)

def page(T=1.3):
    n = secs(T); t = t_axis(n); e = np.exp(-((t - 0.45) / 0.18) ** 2)
    y = bp(noise(n, 8), 800, 5000) * e * 0.6 + crackle(n, 0.01, 1500, 6000, 9) * 2 * e
    return normalize(fade(reverb(stereo(y, width=0.5), 1.0, 0.2), 0.005, 0.2), -4)

def dice(T=1.4):
    y = np.zeros(secs(T), np.float32); at = 0.0; gap = 0.16
    for k in range(7):
        m = secs(0.05); c = bp(noise(m, 20 + k), 1800, 5200) * expdec(m, 0.006) + sine(R.uniform(2400, 3200), m) * expdec(m, 0.01) * 0.3
        place(y, c * (1.0 - k * 0.11), secs(at)); at += gap; gap *= 0.72
    return normalize(fade(reverb(stereo(y, width=0.3), 1.2, 0.22), 0.002, 0.2), -3)

def hooves(T=4.0, rate=2.2):
    y = np.zeros(secs(T), np.float32); k = 0; at = 0.05
    while at < T - 0.2:
        m = secs(0.12); click = bp(noise(m, 40 + k), 600, 3500) * expdec(m, 0.012) * 0.8 + lp(noise(m, 60 + k, 'brown'), 200) * expdec(m, 0.03) * 0.8
        place(y, click * R.uniform(0.6, 1.0), secs(at)); at += (0.12 if k % 2 == 0 else 1 / rate - 0.12) + R.uniform(-0.02, 0.02); k += 1
    return normalize(fade(reverb(stereo(y, width=0.3), 1.6, 0.3), 0.005, 0.4), -4)

def palms(T=3.2):
    n = secs(T); t = t_axis(n); flutter = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.3 * t + 1))
    e = np.clip(t / 0.4, 0, 1) * np.clip((T - t) / 0.8, 0, 1)
    y = bp(noise(n, 70, 'pink'), 1200, 7000) * flutter * e * 0.5 + crackle(n, 0.004, 2000, 7000, 71) * e
    return normalize(fade(stereo(y.astype(np.float32), width=0.9), 0.01, 0.3), -5)

def amb_network(T=14.0):
    n = secs(T); t = t_axis(n)
    drone = sine(55, n) * 0.35 + sine(82.4, n) * 0.22 + sine(110, n) * 0.1 * (0.5 + 0.5 * np.sin(2 * np.pi * t / T * 2))
    air = lp(noise(n, 80, 'pink'), 900) * 0.25 * (0.7 + 0.3 * np.sin(2 * np.pi * t / T * 3))
    y = np.zeros(n, np.float32)
    for k in range(18):
        m = secs(0.08); place(y, sine(R.choice([1568, 1760, 2093, 2349]), m) * expdec(m, 0.03) * 0.12, secs(R.uniform(0, T - 0.2)))
    y = delay(stereo((drone + air + y).astype(np.float32), width=0.9), 0.27, 0.35, 0.25)[:n]
    y = reverb(y, 3.0, 0.3); x = secs(1.0); y[:x] = y[:x] * np.linspace(0, 1, x)[:, None] + y[-x:] * np.linspace(1, 0, x)[:, None]   # costura do loop
    return normalize(y[:n - x], -6)

def amb_chamber(T=12.0):
    n = secs(T); t = t_axis(n)
    room = lp(noise(n, 90, 'brown'), 300) * 0.5 + lp(noise(n, 91, 'pink'), 1200) * 0.05
    fire = crackle(n, 0.0009, 800, 5000, 92) * 1.4
    y = reverb(stereo((room + fire).astype(np.float32), width=0.7), 1.5, 0.3)
    x = secs(1.0); y[:x] = y[:x] * np.linspace(0, 1, x)[:, None] + y[-x:] * np.linspace(1, 0, x)[:, None]
    return normalize(y[:n - x], -6)

for name, fn in [('boom', boom), ('net_pulses', net_pulses), ('arc_sweep', arc_sweep), ('unplug', unplug), ('quill', quill), ('scroll', scroll),
                 ('page', page), ('dice', dice), ('hooves', hooves), ('palms', palms), ('amb_network', amb_network), ('amb_chamber', amb_chamber)]:
    y = fn(); write_wav(os.path.join(out, name + '.wav'), y); print('wrote', name, f'{len(y) / SR:.1f}s')
