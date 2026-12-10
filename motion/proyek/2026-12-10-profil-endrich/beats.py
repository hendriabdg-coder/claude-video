# Beat musik -> waktu adegan reel profil (di-snap ke ketukan terdekat). Output: talking-head/remotion/src/reels/profil-data.json
import json
from pathlib import Path
import numpy as np, librosa
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
MUS = ROOT / "output/motion" / HERE.name / "audio/music.mp3"
y, sr = librosa.load(str(MUS), sr=22050)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
tempo = float(np.atleast_1d(tempo)[0]); beat = 60 / tempo
dur = librosa.get_duration(y=y, sr=sr)
# rencana waktu adegan (meniru referensi), lalu di-snap ke beat terdekat
PLAN = {"A": 0.0, "B": 2.0, "C": 2.6, "D": 3.4, "E": 5.4, "F": 6.4, "G": 9.4, "H": 11.0, "I": 14.0, "J": 19.0, "K": 22.0, "L": 24.0, "M": 27.2, "N": 30.2}
# grid ketukan rata dari tempo + fase (beat tracker kadang berhenti sebelum lagu habis)
b0 = float(np.median((beats - beats[0]) % beat)) + float(beats[0] % beat)
grid = np.arange(b0 % beat, dur, beat)
snap = lambda x: x if x == 0 else float(grid[np.argmin(np.abs(grid - x))])
scenes = {k: round(snap(v), 3) for k, v in PLAN.items()}
out = {"dur": round(min(dur, 34.6), 3), "tempo": tempo, "beat": round(beat, 4), "beats": [round(float(b), 3) for b in grid], "scenes": scenes}
(ROOT / "talking-head/remotion/src/reels/profil-data.json").write_text(json.dumps(out))
print(round(tempo, 1), "BPM; dur", out["dur"], scenes)
