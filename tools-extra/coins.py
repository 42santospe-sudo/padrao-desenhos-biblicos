import sys, os, numpy as np
sys.path.insert(0, sys.argv[1] + '/audio')
from dsp import SR, write_wav
out = sys.argv[2]; rng = np.random.default_rng(7)
def clink(f0, dur=0.35, amp=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    ratios = [1.0, 1.58, 2.24, 2.92, 3.61, 4.7]
    y = sum((0.9 ** i) * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6)) * np.exp(-t * (14 + 9 * i) * rng.uniform(0.8, 1.2)) for i, r in enumerate(ratios))
    tr = rng.normal(0, 1, n) * np.exp(-t * 400) * 0.6
    return (y + tr) * amp
def scene(total, events):
    buf = np.zeros(int(SR * total))
    for t0, f0, a, d in events:
        c = clink(f0, d, a); i = int(t0 * SR); buf[i:i + len(c)] += c[:len(buf) - i]
    # small stone-room reverb: a few decaying echoes
    rev = np.zeros_like(buf)
    for dl, g in [(0.031, .35), (0.047, .28), (0.071, .2), (0.113, .14), (0.171, .09)]:
        k = int(dl * SR); rev[k:] += buf[:-k] * g
    y = buf + rev; y /= np.abs(y).max() + 1e-9; y *= 0.8
    st = np.stack([y, np.roll(y, 37)], 1).astype(np.float32); return st
pour = [(0.02 + i * 0.045 + rng.uniform(0, .03), rng.uniform(2300, 3600), rng.uniform(.35, 1), rng.uniform(.15, .35)) for i in range(30)]
pour += [(0.5 + rng.uniform(0, 1.2), rng.uniform(1800, 2600), .3, .25) for _ in range(12)]   # coins settling
scatter = []
for i in range(30):
    t0 = rng.uniform(0.0, 0.25); f = rng.uniform(2000, 3800)
    for b in range(4): scatter.append((t0 + b * 0.09 * (1 + b * 0.3) + rng.uniform(0, .02), f * rng.uniform(.97, 1.03), (0.9 if b == 0 else 0.5 / b), 0.3 - b * 0.05))
single = [(0.0, 2900, 1.0, 1.2)]
os.makedirs(out, exist_ok=True)
for name, ev, T in [('coins_pour', pour, 2.0), ('coins_scatter', scatter, 1.8), ('coin_single', single, 1.4)]:
    write_wav(os.path.join(out, name + '.wav'), scene(T, ev)); print('wrote', name)
