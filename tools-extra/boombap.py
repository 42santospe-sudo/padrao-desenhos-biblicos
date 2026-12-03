"""Trilha instrumental hip-hop anos 90 (boom-bap / G-funk), 100% sintetizada aqui.

  python3 tools-extra/boombap.py estudio saida.wav --dur 81.5 --start 8.3 --break 60.8 63.65 --outro 72.95
Batida a 90 BPM entrando no segundo --start; intro de teclado antes; pausa da bateria em --break;
outro mais leve a partir de --outro. Acordes Am9 – D9 – Fmaj7 – E7#9, baixo com glide, assobio (lead) e chiado de vinil.
"""
import argparse, os, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("studio"); ap.add_argument("out"); ap.add_argument("--dur", type=float, default=81.5)
ap.add_argument("--start", type=float, default=8.3); ap.add_argument("--break", dest="brk", type=float, nargs=2, default=[60.8, 63.65]); ap.add_argument("--outro", type=float, default=72.95)
ap.add_argument("--lead", type=float, nargs="*", default=[24.0, 40.0, 63.65])
a = ap.parse_args()
sys.path.insert(0, os.path.join(a.studio, "audio"))
from dsp import SR, secs, t_axis, noise, lp, hp, bp, sine, osc, expdec, env_adsr, stereo, reverb, delay, write_wav, rng, db

BPM = 90; B = 60 / BPM; BAR = 4 * B; N = secs(a.dur)
L = np.zeros(N, np.float32)
drums, keys, bass, lead, vinyl = [np.zeros(N, np.float32) for _ in range(5)]
mh = lambda m: 440 * 2 ** ((m - 69) / 12)


def put(dst, src, at, g=1.0):
    i = secs(at)
    if i >= len(dst) or i + len(src) <= 0: return
    s0 = max(0, -i); i = max(0, i); j = min(len(dst), i + len(src) - s0); dst[i:j] += src[s0:s0 + j - i] * g


def kick():
    n = secs(0.45); f = 50 + 110 * np.exp(-t_axis(n) / 0.03); return (sine(f, n) * expdec(n, 0.18) + lp(noise(n, 1), 3000) * expdec(n, 0.004) * 0.4)


def snare(seed=2):
    n = secs(0.35); body = sine(190, n) * expdec(n, 0.05) * 0.6; nz = bp(noise(n, seed), 1200, 7000) * expdec(n, 0.09); return body + nz


def hat(open_=False, seed=3):
    n = secs(0.3 if open_ else 0.06); return hp(noise(n, seed), 7000) * expdec(n, 0.08 if open_ else 0.015)


def rhodes(m, dur, vel=1.0):
    n = secs(dur); f = mh(m); t = t_axis(n)
    v = sine(f, n) + 0.35 * sine(2 * f, n) * expdec(n, 0.25) + 0.12 * sine(3 * f, n) * expdec(n, 0.12) + 0.08 * sine(7 * f, n) * expdec(n, 0.03)
    return v * env_adsr(n, 0.005, 0.6, 0.45, 0.25) * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * t)) * vel


def bass_note(m0, m1, dur):
    n = secs(dur); f = np.linspace(mh(m0), mh(m1), n) if m0 != m1 else np.full(n, mh(m0)); f[: secs(0.06)] = np.linspace(mh(m0) * 0.97, f[secs(0.06)], secs(0.06))
    v = osc("saw", f, n) * 0.5 + sine(f, n) * 0.8; return lp(v, 420) * env_adsr(n, 0.008, 0.2, 0.75, 0.08)


def whistle(m0, m1, dur):
    n = secs(dur); t = t_axis(n); f = mh(m0) + (mh(m1) - mh(m0)) * np.clip(t / 0.12, 0, 1); f = f * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.3, 0, 1))
    return (sine(f, n) + 0.08 * sine(2 * f, n)) * env_adsr(n, 0.04, 0.1, 0.85, 0.12)


CH = [[57, 60, 64, 67, 71], [50, 54, 57, 60, 64], [53, 57, 60, 64, 67], [52, 56, 59, 62, 67]]   # Am9 D9 Fmaj7 E7#9
BASSLINE = [[(45, 0, 1.5), (45, 1.5, 0.5), (52, 2.0, 1.0), (55, 3.0, 0.75)], [(50, 0, 1.5), (50, 1.75, 0.5), (57, 2.5, 1.0), (54, 3.5, 0.5)],
            [(41, 0, 1.5), (41, 1.5, 0.5), (48, 2.0, 1.0), (45, 3.0, 0.75)], [(40, 0, 1.5), (40, 1.75, 0.5), (47, 2.5, 0.75), (44, 3.25, 0.75)]]
MELODY = [(76, 0, 1.0), (79, 1.0, 0.5), (76, 1.5, 0.5), (74, 2.0, 2.0), (74, 4.0, 1.0), (78, 5.0, 0.5), (76, 5.5, 2.5),
          (72, 8.0, 1.0), (76, 9.0, 0.5), (72, 9.5, 0.5), (71, 10.0, 2.0), (68, 12.0, 1.5), (71, 13.5, 2.5)]


def in_break(t): return a.brk[0] <= t < a.brk[1]


# intro: só teclado filtrado, sem tempo marcado
t = 0.2
while t < a.start - 0.5:
    c = CH[int(t / 2.2) % 4]
    for i, m in enumerate(c[:4]): put(keys, rhodes(m + 12, 2.6, 0.5), t + i * 0.05, 0.35)
    t += 2.2
# batida
bar0 = a.start; nb = int((a.dur - bar0) / BAR) + 1
for b in range(nb):
    t0 = bar0 + b * BAR; ch = b % 4
    if t0 > a.dur - 0.5: break
    outro = t0 >= a.outro; brk = in_break(t0) or in_break(t0 + BAR * 0.5)
    for i, m in enumerate(CH[ch]): put(keys, rhodes(m, BAR * 0.95, 0.7 if not brk else 0.9), t0 + i * 0.012, 0.3)
    put(keys, rhodes(CH[ch][2] + 12, B * 1.2, 0.5), t0 + 2.5 * B, 0.18)
    if not brk:
        for (m, st, du) in BASSLINE[ch]: put(bass, bass_note(m, m if st != 0 else m, du * B * 0.95), t0 + st * B, 0.9 if not outro else 0.6)
    for s16 in range(16):
        tt = t0 + s16 * B / 4 + (0.045 if s16 % 2 else 0.0)
        if brk or tt > a.dur - 0.3: continue
        if s16 in (0, 7, 10) or (s16 == 13 and b % 2): put(drums, kick(), tt, 1.0 if not outro else 0.7)
        if s16 in (4, 12): put(drums, snare(b * 16 + s16), tt, 0.75)
        if s16 % 2 == 0 and not (outro and s16 % 4): put(drums, hat(s16 == 14 and b % 2 == 1, b * 16 + s16), tt, 0.32 if s16 % 4 else 0.42)
# lead (assobio)
for L0 in a.lead:
    s = bar0 + round((L0 - bar0) / BAR) * BAR
    for (m, st, du) in MELODY:
        tt = s + st * B
        if tt + du * B > a.dur - 1 or in_break(tt) or (tt > a.outro and L0 < a.outro and tt > s + 16 * B): continue
        put(lead, whistle(m - 2 if st > 0 else m, m, du * B * 0.98), tt, 0.32)
# vinil
n = N; vin = hp(noise(n, 99, "pink"), 1500) * 0.03; r = rng(7)
for k in range(int(a.dur * 9)): i = int(r.uniform(0, n - 400)); vin[i:i + 200] += hp(noise(200, k), 3000) * r.uniform(0.05, 0.4)
vinyl = vin
# mixagem
d = stereo(drums, 0, 0.1); d = d + reverb(stereo(hp(drums, 900), 0, 0.3), size=0.9, wet=0.25) * 0.35
k = reverb(stereo(lp(keys, 3200), -0.1, 0.5), size=1.8, wet=0.3)
bs = stereo(bass, 0, 0)
ld = delay(reverb(stereo(lead, 0.15, 0.2), size=2.2, wet=0.35), time=B * 0.75, fb=0.3, wet=0.25)
vn = stereo(vinyl, 0, 0.8)
fit = lambda x: np.pad(x[:N], ((0, max(0, N - len(x))), (0, 0)))
d, k, bs, ld, vn = map(fit, (d, k, bs, ld, vn))
mix = d * 0.9 + k * 0.85 + bs * 0.8 + ld * 0.9 + vn * 0.6
# pausa: filtra tudo (efeito de tensão) e corta o fim com cauda
i0, i1 = secs(a.brk[0]), secs(a.brk[1]); mix[i0:i1] = lp(mix[i0:i1], 900) * 1.1
ft = secs(1.8); mix[-ft:] *= np.linspace(1, 0, ft)[:, None]
mix = mix / (np.abs(mix).max() + 1e-9) * db(-1.5)
write_wav(a.out, mix.astype(np.float32)); print("wrote", a.out, f"{a.dur:.1f}s")
