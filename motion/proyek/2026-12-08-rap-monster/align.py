# Timing per kata untuk lyric video "Rap Monster" (potongan 2:22-3:10).
# 1) vokal dipisah dari musik (UVR-MDX-NET-Voc_FT via sherpa-onnx) -> vocal16k.wav
# 2) awal tiap baris: linestart.py (Whisper jendela 1,4 dtk hop 0,1 + 3 dtk hop 0,5, dicocokkan ke lirik) -> line-starts.json
# 3) kata di dalam baris disebar berdasarkan jumlah suku kata, lalu di-snap ke onset vokal terdekat (+-0,12 dtk).
# 4) beat musik (librosa) untuk hentakan kamera.  Output: lyric-data.json untuk Remotion (komposisi RapMonster).
import json, re
from pathlib import Path
import numpy as np, librosa
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SONG = ROOT / "output/motion/2026-12-08-rap-monster/audio/song.mp3"
lines = [l for l in (HERE / "lirik.txt").read_text(encoding="utf-8").split("\n") if l.strip()]
words = [(li, w) for li, l in enumerate(lines) for w in l.split()]
N = len(words)
syl = np.array([max(1, len(re.findall(r"[aiueo]+", w.lower()))) for _, w in words], float)
cum = np.concatenate([[0], np.cumsum(syl)])            # suku kata kumulatif di awal tiap kata

LS = json.loads((HERE / "line-starts.json").read_text())   # dari linestart.py
y, sr = librosa.load(str(HERE / "vocal16k.wav"), sr=16000)
rms = librosa.feature.rms(y=y, hop_length=160)[0]
act = np.where(rms > rms.max() * 0.06)[0]
vend = min(act[-1] * 0.01, 45.9)
on = librosa.onset.onset_detect(y=y, sr=sr, hop_length=160, units="time", backtrack=True)
# awal baris yang jatuh di bagian tanpa vokal digeser ke awal suara berikutnya
vo = rms > rms.max() * 0.08
for k in range(1, len(LS)):
    f0 = int(LS[k] * 100)
    if not vo[f0:f0 + 15].any():
        nxt = np.where(vo[f0:])[0]
        if len(nxt): LS[k] = round((f0 + nxt[0]) / 100, 3)
bounds = LS + [vend]
starts = []
for i, (li, w) in enumerate(words):
    l0 = min(j for j, (lj, _) in enumerate(words) if lj == li); l1 = max(j for j, (lj, _) in enumerate(words) if lj == li) + 1
    a_, b_ = bounds[li], bounds[li + 1] - 0.08
    frac = (cum[i] - cum[l0]) / (cum[l1] - cum[l0])
    # sebar hanya di waktu ada suara vokal (jeda instrumental dilewati)
    fr = np.arange(int(a_ * 100), max(int(b_ * 100), int(a_ * 100) + 1))
    v = (rms[np.clip(fr, 0, len(rms) - 1)] > rms.max() * 0.05).astype(float) + 0.02
    cv = np.cumsum(v) / v.sum()
    t0 = float(fr[min(np.searchsorted(cv, frac), len(fr) - 1)]) / 100
    near = on[(np.abs(on - t0) < 0.12) & (on >= a_ - 0.02)]
    starts.append(float(near[np.argmin(np.abs(near - t0))]) if len(near) and i != l0 else t0)
starts = np.maximum.accumulate(np.array(starts))
for i in range(1, N):
    if starts[i] - starts[i - 1] < 0.06: starts[i] = starts[i - 1] + 0.06
ends = np.append(starts[1:], vend)
# beat dari lagu penuh
ys, srs = librosa.load(str(SONG), sr=22050)
tempo, beats = librosa.beat.beat_track(y=ys, sr=srs, units="time")
dur = librosa.get_duration(y=ys, sr=srs)
out = {"dur": round(dur, 3), "tempo": float(np.atleast_1d(tempo)[0]), "beats": [round(float(b), 3) for b in beats],
       "lines": [{"text": l, "w0": min(i for i, (li, _) in enumerate(words) if li == k), "w1": max(i for i, (li, _) in enumerate(words) if li == k)}
                 for k, l in enumerate(lines)],
       "words": [{"w": w, "line": li, "t": round(float(s), 3), "e": round(float(e), 3)} for (li, w), s, e in zip(words, starts, ends)]}
(ROOT / "talking-head/remotion/src/reels/rap-data.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
print("tempo", out["tempo"], "beats", len(beats), "vend", vend)
for k, l in enumerate(out["lines"]): print(f'{out["words"][l["w0"]]["t"]:6.2f}  {l["text"][:60]}')
