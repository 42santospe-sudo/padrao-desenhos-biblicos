"""Sintetiza os efeitos sonoros do vídeo 'anos 90' (tudo gerado aqui, sem arquivos de terceiros).

  python3 tools-extra/sons_anos90.py estudio estudio/projects/<slug>/sfx
Gera .wav em 48 kHz: modem discado, orelhão (ficha), telefone (DTMF/ring), fita K7, CD, sons de "jogo",
hidráulica de lowrider, porta, passos, ambientes (rua, quarto, loja, noite, entardecer) e um loop chiptune.
"""
import os, sys
import numpy as np
studio = sys.argv[1] if len(sys.argv) > 1 else "estudio"
sys.path.insert(0, os.path.join(studio, "audio"))
from dsp import SR, secs, t_axis, noise, lp, hp, bp, sine, osc, expdec, env_adsr, stereo, reverb, write_wav, rng, db

OUT = sys.argv[2] if len(sys.argv) > 2 else "sfx"
os.makedirs(OUT, exist_ok=True)


def sq(f, n, duty=0.5):
    ph = np.cumsum(np.full(n, f) if np.isscalar(f) else f) / SR
    return np.where((ph % 1) < duty, 1.0, -1.0).astype(np.float32)


def tri(f, n):
    ph = np.cumsum(np.full(n, f) if np.isscalar(f) else f) / SR
    return (2 * np.abs(2 * (ph % 1) - 1) - 1).astype(np.float32)


def env(n, a=0.005, r=0.05):
    e = np.ones(n, np.float32); na, nr = max(1, secs(a)), max(1, secs(r))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e


def put(dst, src, at, g=1.0):
    i = secs(at); j = min(len(dst), i + len(src))
    if i < len(dst): dst[i:j] += src[: j - i] * g


def norm(x, peak=-3.0):
    m = np.abs(x).max() + 1e-9; return (x / m * db(peak)).astype(np.float32)


def save(name, x, rev=0.0, width=0.3, peak=-3.0):
    x = norm(x, peak); s = stereo(x, 0.0, width, seed=len(name))
    if rev > 0: s = reverb(s, size=1.2, wet=rev)
    write_wav(os.path.join(OUT, name + ".wav"), norm(s, peak)); print("ok", name)


def loop_fade(x, f=0.4):
    n = secs(f); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x


def tone(freqs, dur, amp=1.0):
    n = secs(dur); return sum(sine(f, n) for f in freqs) * amp / len(freqs) * env(n, 0.004, 0.01)


# ---------------------------------------------------------------- sons de "jogo"
def game_pickup():
    out = np.zeros(secs(0.5), np.float32)
    for i, m in enumerate([84, 88, 91, 96]):
        f = 440 * 2 ** ((m - 69) / 12); n = secs(0.09); put(out, sq(f, n, 0.25) * expdec(n, 0.06), i * 0.06, 0.5)
    return out


def game_card():
    n = secs(1.3); out = np.zeros(n, np.float32)
    for k, (m, at) in enumerate([(57, 0.0), (64, 0.0), (67, 0.0), (72, 0.0), (69, 0.32), (76, 0.32), (79, 0.32)]):
        f = 440 * 2 ** ((m - 69) / 12); nn = secs(0.9 - at)
        v = (osc("saw", f, nn) * 0.6 + sq(f * 1.003, nn, 0.4) * 0.4) * env_adsr(nn, 0.01, 0.25, 0.35, 0.3)
        put(out, lp(v, 2600), at, 0.25)
    w = bp(noise(secs(0.5), 3), 800, 5000) * np.linspace(0, 1, secs(0.5)) ** 2; put(out, w, 0.0, 0.25)
    return out


def game_error():
    out = np.zeros(secs(0.45), np.float32)
    for i, f in enumerate([440, 311]):
        n = secs(0.16); put(out, sq(f, n, 0.5) * env(n, 0.003, 0.03), i * 0.15, 0.4)
    return out


def chiptune(dur=4.3):
    n = secs(dur); out = np.zeros(n, np.float32); bpm = 150; st = 60 / bpm / 2
    mel = [72, 76, 79, 76, 81, 79, 76, 74, 72, 76, 79, 84, 83, 79, 76, 79]
    bass = [48, 48, 55, 55, 53, 53, 55, 55]
    for i in range(int(dur / st)):
        m = mel[i % len(mel)]; f = 440 * 2 ** ((m - 69) / 12); nn = secs(st * 0.9); put(out, sq(f, nn, 0.25) * env(nn, 0.002, 0.03), i * st, 0.22)
        if i % 2 == 0: b = bass[(i // 2) % len(bass)]; fb = 440 * 2 ** ((b - 69) / 12); nb = secs(st * 1.8); put(out, tri(fb, nb) * env(nb, 0.002, 0.04), i * st, 0.35)
        if i % 4 == 2: nz = secs(0.06); put(out, noise(nz, i) * expdec(nz, 0.02), i * st, 0.25)
        if i % 4 == 0: nk = secs(0.1); put(out, sine(np.linspace(180, 50, nk), nk) * expdec(nk, 0.05), i * st, 0.5)
    return out


# ---------------------------------------------------------------- telefone / modem
def dialup():
    out = np.zeros(secs(3.6), np.float32)
    put(out, tone([350, 440], 0.45), 0.0, 0.5)
    digits = [(697, 1209), (770, 1336), (852, 1477), (941, 1336), (697, 1336), (770, 1209), (852, 1336)]
    for i, d in enumerate(digits): put(out, tone(d, 0.07), 0.5 + i * 0.1, 0.5)
    put(out, tone([425], 0.35), 1.25, 0.3)
    n = secs(0.6); a = sine(2100, n); a[secs(0.2):secs(0.4)] *= -1; put(out, a * env(n, 0.01, 0.02), 1.65, 0.35)
    n = secs(1.3); r = rng(5); seg = np.zeros(n, np.float32); k = 0
    while k < n:
        L = int(SR * r.uniform(0.02, 0.09)); f = r.choice([980, 1180, 1650, 1850, 2400, 1200]); seg[k:k + L] = sine(f, L)[: n - k] if k + L <= n else sine(f, n - k); k += L
    seg = seg * 0.5 + bp(noise(n, 9), 600, 3500) * 0.6
    put(out, seg * env(n, 0.02, 0.1), 2.3, 0.45)
    return lp(out, 3600)


def dtmf():
    out = np.zeros(secs(1.8), np.float32); keys = [(697, 1209), (852, 1336), (770, 1477), (941, 1336), (697, 1336), (852, 1209), (770, 1336), (941, 1477)]
    for i, d in enumerate(keys): put(out, tone(d, 0.11), i * 0.2, 0.5); put(out, bp(noise(secs(0.02), i), 1500, 5000) * 0.3, i * 0.2, 0.4)
    return lp(out, 3400)


def ringback(): return lp(tone([425], 1.1) * 0.6, 3400)


def handset():
    out = np.zeros(secs(1.4), np.float32); n = secs(0.12); put(out, lp(noise(n, 4), 1200) * expdec(n, 0.03), 0.0, 0.8); put(out, sine(np.linspace(220, 90, n), n) * expdec(n, 0.04), 0.0, 0.5)
    put(out, lp(tone([350, 440], 1.1) * 0.4, 3400), 0.25, 0.5); return out


def phone_buzz():
    n = secs(0.55); t = t_axis(n); out = np.zeros(n, np.float32)
    for st in (0.0, 0.3):
        m = secs(0.22); b = (np.abs(sine(150, m)) - 0.6) * (1 + 0.5 * noise(m, 3)) * env(m, 0.01, 0.02); put(out, lp(b, 900), st, 1.0)
    return out


def coin():
    out = np.zeros(secs(1.0), np.float32)
    for k, at in enumerate([0.0, 0.11, 0.18, 0.23]):
        n = secs(0.35); v = sum(sine(f * (1 + 0.03 * k), n) * a for f, a in [(2100, 1), (3300, 0.6), (5200, 0.4), (7400, 0.2)]) * expdec(n, 0.05 + 0.03 * (k == 0)); put(out, v, at, 0.5 / (k + 1) ** 0.5)
    n = secs(0.15); put(out, lp(noise(n, 8), 700) * expdec(n, 0.04), 0.4, 0.6)
    return out


# ---------------------------------------------------------------- mecânicos
def click(): n = secs(0.06); return hp(noise(n, 2), 1500) * expdec(n, 0.006)


def tap(): n = secs(0.12); return bp(noise(n, 6), 300, 2400) * expdec(n, 0.018) + sine(np.linspace(380, 220, n), n) * expdec(n, 0.02) * 0.6


def cloth(): n = secs(0.7); e = np.sin(np.linspace(0, np.pi, n)) ** 2; return bp(noise(n, 11, "pink"), 300, 3500) * e


def blinds():
    out = np.zeros(secs(0.8), np.float32); r = rng(3)
    for i in range(22): at = i * 0.028 + r.uniform(0, 0.01); n = secs(0.03); put(out, hp(noise(n, i), 2500) * expdec(n, 0.006), at, r.uniform(0.4, 1))
    put(out, bp(noise(secs(0.8), 2), 800, 4000) * np.linspace(0.3, 0, secs(0.8)), 0, 0.4); return out


def door():
    out = np.zeros(secs(1.6), np.float32); n = secs(0.12); put(out, hp(noise(n, 1), 1000) * expdec(n, 0.02), 0.0, 0.7)
    n = secs(0.9); f = 520 + 140 * np.sin(np.linspace(0, 5, n)) + 40 * noise(n, 2); cr = (osc("saw", f, n) * env(n, 0.05, 0.2)); put(out, bp(cr, 400, 2400) * 0.35, 0.1, 1)
    return out


def steps(dur=3.5, rate=0.42):
    out = np.zeros(secs(dur), np.float32); r = rng(4); k = 0
    while k * rate < dur - 0.2:
        n = secs(0.12); s = lp(noise(n, k, "pink"), 1400) * expdec(n, 0.025) + bp(noise(n, k + 50), 2000, 6000) * expdec(n, 0.01) * 0.3; put(out, s, k * rate + r.uniform(0, 0.03), r.uniform(0.6, 1)); k += 1
    return out


def hydraulics():
    out = np.zeros(secs(1.2), np.float32); n = secs(0.25); put(out, hp(noise(n, 3), 1500) * np.linspace(1, 0, n) ** 2, 0.0, 0.6)
    n = secs(0.3); put(out, sine(np.linspace(90, 40, n), n) * expdec(n, 0.08), 0.05, 1.0)
    n = secs(0.8); put(out, sine(140 + 15 * np.sin(np.linspace(0, 40, n)), n) * expdec(n, 0.2) * 0.4, 0.25, 1.0)
    return out


def pc_boot():
    out = np.zeros(secs(2.4), np.float32); n = secs(0.18); put(out, sq(1000, n, 0.5) * env(n, 0.002, 0.01), 0.0, 0.25)
    n = secs(2.2); f = np.linspace(40, 180, n); fan = bp(noise(n, 5), 200, 1800) * np.linspace(0, 1, n) ** 0.6 * 0.5 + sine(f, n) * 0.15 * np.linspace(0, 1, n); put(out, fan, 0.1, 0.6)
    r = rng(8)
    for i in range(14): at = 0.5 + r.uniform(0, 1.7); m = secs(0.015); put(out, hp(noise(m, i), 2000) * expdec(m, 0.003), at, 0.6)
    return out


def cassette_in():
    out = np.zeros(secs(0.7), np.float32)
    for at, g in [(0.0, 0.6), (0.18, 1.0), (0.42, 0.8)]: n = secs(0.05); put(out, bp(noise(n, int(at * 100)), 900, 6000) * expdec(n, 0.008) + sine(900, n) * expdec(n, 0.006) * 0.3, at, g)
    return out


def cd_spin():
    n = secs(1.5); f = np.linspace(80, 420, n); w = sine(f, n) * 0.25 + bp(noise(n, 4), 600, 3000) * 0.3; return w * env(n, 0.05, 0.3) * np.linspace(0.6, 1, n)


def can_open():
    out = np.zeros(secs(0.8), np.float32); n = secs(0.04); put(out, hp(noise(n, 1), 2000) * expdec(n, 0.006), 0.0, 1.0)
    n = secs(0.6); put(out, hp(noise(n, 2), 3000) * expdec(n, 0.18) * 0.7, 0.03, 1.0); return out


def door_bell():
    out = np.zeros(secs(1.8), np.float32)
    for at, f in [(0.0, 1320), (0.25, 1050)]: n = secs(1.4); v = sum(sine(f * k, n) * a for k, a in [(1, 1), (2.76, 0.4), (5.4, 0.2)]) * expdec(n, 0.45); put(out, v, at, 0.5)
    return out


def neon_hum(dur=2.6):
    n = secs(dur); t = t_axis(n); b = sum(sine(120 * k, n) / k for k in (1, 2, 3, 5)); fl = 1 - 0.7 * (np.sin(t * 23) > 0.85); return b * fl * 0.5 + hp(noise(n, 2), 4000) * 0.05


def rewind():
    out = np.zeros(secs(2.2), np.float32); n = secs(1.85); t = t_axis(n)
    f = 700 * (1 + 2.2 * (t / t[-1]) ** 1.5) + 60 * np.sin(t * 30); sq_ = osc("saw", f, n) * 0.35 + sine(f * 2, n) * 0.2
    put(out, bp(sq_, 500, 6000) * env(n, 0.05, 0.05), 0.0, 0.6); put(out, bp(noise(n, 7), 2000, 8000) * 0.35 * env(n, 0.05, 0.05), 0.0, 0.6)
    m = secs(0.3); put(out, lp(noise(m, 3), 500) * expdec(m, 0.05) + sine(np.linspace(120, 50, m), m) * expdec(m, 0.08), 1.85, 1.0)
    return out


def hum_night(dur=4.5): n = secs(dur); return (sine(60, n) * 0.3 + sine(120, n) * 0.15 + lp(noise(n, 4, "pink"), 400) * 0.3) * env(n, 0.5, 0.5)


# ---------------------------------------------------------------- ambientes (loops de 10 s)
def crickets(n, seed=1, dens=7):
    out = np.zeros(n, np.float32); r = rng(seed); k = 0.0
    while k < n / SR - 0.3:
        f = r.uniform(4200, 5200); m = secs(0.16); burst = sine(f, m) * (np.sin(np.linspace(0, 6 * np.pi, m)) > 0) * env(m, 0.005, 0.03); put(out, burst, k, r.uniform(0.2, 0.6)); k += r.uniform(0.15, 1.2) / dens * 3
    return out


def birds(n, seed=2, dens=1.0):
    out = np.zeros(n, np.float32); r = rng(seed); k = r.uniform(0, 0.5)
    while k < n / SR - 0.4:
        for j in range(r.integers(1, 4)):
            m = secs(r.uniform(0.06, 0.14)); f0 = r.uniform(2500, 4200); f = np.linspace(f0, f0 * r.uniform(0.7, 1.4), m); put(out, sine(f, m) * env(m, 0.01, 0.03), k + j * 0.12, r.uniform(0.2, 0.6))
        k += r.uniform(0.6, 2.2) / dens
    return out


def traffic(n, seed=3):
    r = rng(seed); base = lp(noise(n, seed, "brown"), 350) * 0.8; t = t_axis(n)
    for i in range(5):
        c = r.uniform(0, n / SR); w = np.exp(-((t - c) / r.uniform(0.8, 1.8)) ** 2); base += lp(noise(n, seed + i + 10, "pink"), 700) * w * r.uniform(0.3, 0.7)
    return base


def amb(kind, dur=10.0):
    n = secs(dur)
    if kind == "street": x = traffic(n, 3) + birds(n, 4, 0.8) * 0.25 + bp(noise(n, 5, "pink"), 300, 2000) * 0.08; h = secs(0.4); put(x, (sine(392, h) + sine(330, h)) * env(h, 0.01, 0.05) * 0.12, 6.3)
    elif kind == "morning": x = lp(noise(n, 6, "pink"), 500) * 0.25 + birds(n, 7, 1.3) * 0.5 + traffic(n, 8) * 0.25
    elif kind == "room_day": x = lp(noise(n, 9, "pink"), 600) * 0.3 + birds(n, 10, 0.5) * 0.15 + traffic(n, 11) * 0.12
    elif kind == "room_night": x = lp(noise(n, 12, "pink"), 300) * 0.3 + crickets(n, 13, 5) * 0.12
    elif kind == "store": x = lp(noise(n, 14, "pink"), 800) * 0.25 + (sine(120, n) * 0.04 + sine(240, n) * 0.02) + bp(noise(n, 15, "pink"), 250, 1500) * 0.1
    elif kind == "evening": x = crickets(n, 16, 6) * 0.25 + traffic(n, 17) * 0.4 + lp(noise(n, 18, "pink"), 250) * 0.2
    return loop_fade(x, 0.4)


if __name__ == "__main__":
    for name, fn in [("game_pickup", game_pickup), ("game_card", game_card), ("game_error", game_error), ("chiptune", chiptune), ("dialup", dialup), ("dtmf", dtmf), ("ringback", ringback),
                     ("handset", handset), ("phone_buzz", phone_buzz), ("coin", coin), ("click", click), ("tap", tap), ("cloth", cloth), ("blinds", blinds), ("door", door), ("steps", steps),
                     ("hydraulics", hydraulics), ("pc_boot", pc_boot), ("cassette_in", cassette_in), ("cd_spin", cd_spin), ("can_open", can_open), ("door_bell", door_bell), ("neon_hum", neon_hum),
                     ("rewind", rewind), ("hum_night", hum_night)]:
        save(name, fn(), rev=0.12 if name in ("door_bell", "coin", "game_card") else 0.0)
    save("birds", birds(secs(3.5), 21, 1.6), width=0.6)
    for k in ["street", "morning", "room_day", "room_night", "store", "evening"]: save("amb_" + k, amb(k), width=0.8, peak=-6)
