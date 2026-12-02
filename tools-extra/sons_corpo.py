# Sons próprios do vídeo "Deus deixou uma mensagem no seu corpo?" (sintetizados, sem arquivos de terceiros).
# uso: python3 tools-extra/sons_corpo.py <pasta_saida>
import sys, os, numpy as np
from scipy.signal import butter, lfilter
from scipy.io import wavfile
SR = 48000; out = sys.argv[1]; os.makedirs(out, exist_ok=True); R = np.random.default_rng(7)
def t(d): return np.arange(int(SR * d)) / SR
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
def env(n, a, r): e = np.ones(n); A = int(SR * a); Rl = int(SR * r); e[:A] = np.linspace(0, 1, A); e[-Rl:] *= np.linspace(1, 0, Rl); return e
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    if x.ndim == 1: x = np.stack([x, x], 1)
    wavfile.write(os.path.join(out, name), SR, x.astype(np.float32)); print('ok', name)
# ambiente "laboratório": zumbido grave + ar filtrado + leves pulsos de dados (loop 8 s)
d = 8; tt = t(d)
hum = 0.5 * np.sin(2 * np.pi * 55 * tt) + 0.25 * np.sin(2 * np.pi * 110.3 * tt) + 0.1 * np.sin(2 * np.pi * 220.7 * tt)
air = lp(hp(R.standard_normal(len(tt)), 300), 2500) * 0.25
mod = 0.6 + 0.4 * np.sin(2 * np.pi * tt / d)
blips = np.zeros(len(tt))
for k in range(14):
    s = int(R.uniform(0, d - 0.2) * SR); f = R.choice([1320, 1760, 2093, 2637]); n = int(0.07 * SR)
    blips[s:s + n] += np.sin(2 * np.pi * f * t(0.07)) * np.exp(-t(0.07) * 60) * 0.25
x = (hum * 0.6 + air) * mod + blips; f = int(0.5 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
save('amb_lab.wav', x)
# varredura do scanner (sweep suave)
tt = t(2.0); f = np.linspace(300, 2400, len(tt)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.3, 0.8) * 0.4 + lp(R.standard_normal(len(tt)), 3000) * env(len(tt), 0.5, 1.0) * 0.3
save('scan.wav', x)
# vértebra acendendo: clique cristalino curto
tt = t(0.25); x = (np.sin(2 * np.pi * 2400 * tt) + 0.5 * np.sin(2 * np.pi * 3600 * tt)) * np.exp(-tt * 30) + hp(R.standard_normal(len(tt)), 4000) * np.exp(-tt * 120) * 0.3
save('tick_glass.wav', x)
# crepitar neural (cérebro / nervo): estalos elétricos suaves
d = 3.0; tt = t(d); x = np.zeros(len(tt))
for k in range(90):
    s = int(R.uniform(0, d - 0.05) * SR); n = int(0.02 * SR); x[s:s + n] += hp(R.standard_normal(n), 2000) * np.exp(-t(0.02) * 200) * R.uniform(0.2, 1)
x += np.sin(2 * np.pi * 180 * tt) * 0.06 * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * tt)); x *= env(len(tt), 0.3, 0.6)
save('neural.wav', x)
# gota (lágrima tocando a água)
tt = t(1.2); f = 1800 * np.exp(-tt * 9) + 500; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7) * 0.8
x += lp(R.standard_normal(len(tt)), 6000) * np.exp(-tt * 60) * 0.2
save('drop.wav', x)
# pedra rolando (túmulo)
d = 2.4; tt = t(d); x = lp(R.standard_normal(len(tt)), 180) * 3 + lp(R.standard_normal(len(tt)), 900) * 0.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 2.2 * tt))
x += np.sin(2 * np.pi * 42 * tt) * 0.4; x *= env(len(tt), 0.3, 0.9)
save('stone_roll.wav', x)
# sopro de luz (ressurreição / glória): acorde aberto suave
d = 4.0; tt = t(d); x = sum(np.sin(2 * np.pi * f * tt + k) * a for k, (f, a) in enumerate([(220, 0.5), (330, 0.4), (440, 0.35), (554.4, 0.25), (660, 0.2), (880, 0.12)]))
x = x * env(len(tt), 1.2, 2.0) + lp(R.standard_normal(len(tt)), 4000) * env(len(tt), 1.5, 2.0) * 0.08
save('glory.wav', x)
