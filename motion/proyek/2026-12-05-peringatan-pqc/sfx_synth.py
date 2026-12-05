# SFX sintetis buatan sendiri (numpy), dipakai karena aset SFX lama tidak tersedia di container ini. Tanpa lisensi pihak ketiga.
#   python sfx_synth.py -> audio/<nama>.mp3
import subprocess
from pathlib import Path
import numpy as np
SR = 48000
A = Path(__file__).resolve().parent / "audio"; A.mkdir(exist_ok=True)
rng = np.random.default_rng(7)
t_ = lambda d: np.arange(int(d * SR)) / SR
def lp(x, a):  # one-pole lowpass, a in (0,1]
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def env(d, att, dec): t = t_(d); return np.minimum(1, t / att) * np.exp(-t / dec)
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    raw = (np.stack([x, x], 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "192k", str(A / f"{name}.mp3")], input=raw, check=True)
# whoosh: noise band sweep
d = 0.8; t = t_(d); n = rng.standard_normal(len(t))
cut = 0.02 + 0.25 * np.sin(np.pi * t / d) ** 2
y = np.empty_like(n); s = 0.0
for i, v in enumerate(n): s += cut[i] * (v - s); y[i] = s
save("whoosh", y * np.sin(np.pi * t / d) ** 1.5)
# hit: sub boom + click + noise burst
d = 1.4; t = t_(d)
f = 38 + 90 * np.exp(-t / 0.06)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45)
save("hit", boom + 0.5 * lp(rng.standard_normal(len(t)), 0.3) * np.exp(-t / 0.05))
# slam: shorter, punchier
d = 0.7; t = t_(d); f = 55 + 140 * np.exp(-t / 0.03)
save("slam", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) + 0.7 * lp(rng.standard_normal(len(t)), 0.5) * np.exp(-t / 0.03))
# pop
d = 0.25; t = t_(d); f = 900 * np.exp(-t / 0.04) + 300
save("pop", np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.002, 0.05))
# tick (jam)
d = 1.6; t = t_(d); x = np.zeros(len(t))
for k in range(4):
    i0 = int(k * 0.4 * SR); m = min(len(t) - i0, int(0.03 * SR))
    x[i0:i0 + m] += np.sin(2 * np.pi * (2400 if k % 2 else 1900) * t_(m / SR)) * np.exp(-t_(m / SR) / 0.006)
save("tick", x)
# alarm: dua nada sirene pendek
d = 1.2; t = t_(d); f = np.where((t * 4).astype(int) % 2 == 0, 880, 660)
save("alarm", np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 * np.minimum(1, (d - t) / 0.2) * np.minimum(1, t / 0.01))
# glitch: potongan digital
d = 0.45; t = t_(d); sq = np.sign(np.sin(2 * np.pi * (200 + 1800 * rng.random(len(t)).reshape(-1)[::1]) * t))
gate = (np.floor(t * 40) % 3 != 0)
save("glitch", sq * gate * lp(rng.standard_normal(len(t)), 0.6) * np.exp(-t / 0.2))
# confirm: chime dua nada naik
d = 0.9; t = t_(d); x = np.zeros(len(t))
for k, fr in enumerate([880, 1318]):
    i0 = int(k * 0.12 * SR); tt = t_(d - k * 0.12)
    x[i0:] += np.sin(2 * np.pi * fr * tt) * np.exp(-tt / 0.25)
save("confirm", x)
# crack: retak kaca/kunci
d = 0.5; t = t_(d); x = rng.standard_normal(len(t)) * np.exp(-t / 0.04)
x += (rng.random(len(t)) > 0.995) * rng.standard_normal(len(t)) * 3 * np.exp(-t / 0.15)
save("crack", x - lp(x, 0.2))
# riser
d = 1.5; t = t_(d); f = 200 + 1200 * (t / d) ** 2
save("riser", (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + lp(rng.standard_normal(len(t)), 0.1 + 0.4 * 0) ) * (t / d) ** 2)
print(sorted(p.name for p in A.glob("*.mp3")))
