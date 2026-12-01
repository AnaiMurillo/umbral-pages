#!/usr/bin/env python3
"""Música instrumental original para el video (composición propia, sin muestras de terceros).

Piano eléctrico suave en arpegios, colchón de acordes y bajo, 84 BPM, en Do mayor.
Progresión de 4 compases: Cmaj9 · Am7 · Fmaj7 · G6sus. Termina resolviendo en Do.
Uso: python3 -I tools/musica/componer.py <duración_s> <salida.wav>
"""
import sys, wave
import numpy as np

SR = 48000
DUR = float(sys.argv[1]); OUT = sys.argv[2]
BPM = 84; BEAT = 60 / BPM; BAR = 4 * BEAT
n = int(SR * (DUR + 1))
L = np.zeros(n); R = np.zeros(n)
rng = np.random.default_rng(7)

def hz(m): return 440 * 2 ** ((m - 69) / 12)

# acordes (MIDI): colchón, arpegio y bajo
CH = [
    dict(pad=[60, 64, 67, 71, 74], arp=[72, 76, 79, 83, 86, 83, 79, 76], bass=36),   # Cmaj9
    dict(pad=[57, 60, 64, 67, 72], arp=[69, 72, 76, 79, 81, 79, 76, 72], bass=33),   # Am7
    dict(pad=[53, 57, 60, 64, 69], arp=[65, 69, 72, 76, 77, 76, 72, 69], bass=29),   # Fmaj7
    dict(pad=[55, 60, 62, 64, 67], arp=[67, 72, 74, 76, 79, 76, 74, 72], bass=31),   # G6sus
]
FIN = dict(pad=[48, 55, 60, 64, 67, 71], arp=[72, 76, 79, 84], bass=36)               # Cmaj7 final

def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR); j = min(n, i + len(sig))
    if i >= n: return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))

def keys(m, dur, vel):
    t = np.arange(int(SR * dur)) / SR
    f = hz(m)
    mod = np.sin(2 * np.pi * f * 2 * t) * 0.9 * np.exp(-t * 3)          # FM leve: brillo de piano eléctrico
    s = np.sin(2 * np.pi * f * t + mod) + 0.18 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t * 6)
    env = (1 - np.exp(-t / 0.006)) * np.exp(-t * 1.6)
    return s * env * vel

def pad(notes, dur):
    t = np.arange(int(SR * dur)) / SR
    s = np.zeros_like(t)
    for m in notes:
        for d in (-0.08, 0.0, 0.08):                                      # coro suave
            s += np.sin(2 * np.pi * hz(m) * (1 + d / 100) * t + rng.uniform(0, 6.28))
    a, r = 0.9, 1.2
    env = np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (dur - t) / r))
    return s * env / (len(notes) * 3)

def bass(m, dur):
    t = np.arange(int(SR * dur)) / SR
    s = np.sin(2 * np.pi * hz(m) * t) + 0.25 * np.sin(2 * np.pi * hz(m) * 2 * t)
    env = (1 - np.exp(-t / 0.02)) * np.exp(-t * 0.9)
    return s * env

nbars = int(np.ceil(DUR / BAR))
for b in range(nbars):
    t0 = b * BAR
    last = b == nbars - 1
    c = FIN if last else CH[b % 4]
    add(pad(c["pad"], BAR + 1.2 if not last else DUR - t0 + 0.5), t0, 0.0, 0.55)
    if b >= 1:                                                           # el bajo entra en el compás 2
        for k in (0, 2):
            add(bass(c["bass"], BEAT * 2), t0 + k * BEAT, 0.0, 0.42)
    if b >= 2 and not last:                                              # arpegio en corcheas desde el compás 3
        for k, m in enumerate(c["arp"]):
            vel = 0.30 if k % 2 == 0 else 0.22
            hum = rng.uniform(-0.012, 0.012)                             # pequeño desajuste humano
            add(keys(m, 1.8, vel), t0 + k * BEAT / 2 + hum, -0.35 + 0.1 * (k % 4), 1.0)
    if last:
        for k, m in enumerate(c["arp"]):
            add(keys(m, 3.0, 0.28), t0 + k * 0.18, -0.2 + 0.13 * k, 1.0)

# eco suave (no reverberación de sala): dos repeticiones filtradas
def eco(x, d, g):
    k = int(d * SR); y = x.copy(); y[k:] += x[:-k] * g; y[2 * k:] += x[:-2 * k] * g * g; return y
L = eco(L, BEAT * 0.75, 0.22); R = eco(R, BEAT * 0.75 * 1.02, 0.22)
# filtro paso bajo de un polo (~6 kHz) para que no compita con la voz
a = np.exp(-2 * np.pi * 6000 / SR)
for ch in (L, R):
    y = 0.0
    for i in range(len(ch)):
        y = (1 - a) * ch[i] + a * y; ch[i] = y
m = int(SR * DUR)
L, R = L[:m], R[:m]
t = np.arange(m) / SR
fade = np.minimum(1, t / 1.5) * np.minimum(1, (DUR - t) / 2.5)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
st = (np.stack([L, R], 1) / pk * 0.89 * 32767).astype("<i2")
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print("ok", OUT, round(DUR, 2), "s")
