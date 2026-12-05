# SFX + musik untuk reel "Peringatan NSA + 8 raksasa tech (enkripsi pasca-kuantum)". SFX sintetis buatan sendiri (sfx_synth.py);
# musik Eleven Music baru (music_v2_5, instrumental, tegang-siber, ~70 dtk) di audio/music.mp3.
# Musik di-duck oleh VO, gain diukur ~13,5 dB di bawah VO saat bicara; akhir alimiter + loudnorm -14 LUFS.
#   python mix.py   ->  renders/final.mp4
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "gaya"))
from reel_common import words  # noqa: E402

A = HERE / "audio"
T = words(HERE.name)
GAP_DB = 13.5


def pcm(path, sr=48000):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"])
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def analyse(name):
    x = pcm(A / f"{name}.mp3")
    pk = float(np.abs(x).max()) + 1e-9
    on = int(np.argmax(np.abs(x) > pk * 10 ** (-30 / 20)))
    return 20 * np.log10(pk), on / 48000


# visual dari Remotion: talking-head/remotion (komposisi PeringatanPqc) -> renders/visual.mp4
P = -14  # pop
C = [(0.0, "hit", -5, 1.4), (0.05, "alarm", -19, 1.2), (0.12, "whoosh", -15, 0.8), (T[5], "slam", -8, 0.7), (T[8], "pop", P, 0.25),
     (T[13] - 0.1, "whoosh", -14, 0.8)] + [(T[i] - 0.05, "pop", P, 0.25) for i in (16, 17, 18, 19, 20, 21, 22, 24)] + [
     (T[25], "confirm", -13, 0.9),
     (T[30] - 0.08, "whoosh", -14, 0.8), (T[32], "riser", -17, 1.5), (T[34], "pop", P, 0.25), (T[34] + 0.15, "pop", P, 0.25), (T[34] + 0.3, "pop", P, 0.25),
     (T[36] - 0.08, "whoosh", -14, 0.8), (T[39], "slam", -8, 0.7), (T[41], "hit", -10, 1.0), (T[43] - 0.15, "whoosh", -14, 0.8), (T[46], "pop", P, 0.25),
     (T[48] - 0.08, "whoosh", -14, 0.8), (T[50], "pop", P, 0.25), (T[52], "pop", P, 0.25), (T[55], "pop", P, 0.25), (T[59], "glitch", -15, 0.45),
     (T[65], "slam", -9, 0.7), (T[67], "pop", P, 0.25),
     (T[68] - 0.08, "whoosh", -14, 0.8), (T[73], "tick", -16, 1.6), (T[77], "pop", P, 0.25), (T[80], "crack", -11, 0.5),
     (T[84] - 0.15, "whoosh", -14, 0.8), (T[89], "riser", -16, 1.5), (T[94], "slam", -8, 0.7),
     (T[97] - 0.08, "whoosh", -14, 0.8), (T[99], "confirm", -13, 0.9), (T[103], "confirm", -13, 0.9),
     (T[106] - 0.15, "whoosh", -14, 0.8), (T[109], "glitch", -15, 0.45), (T[114], "pop", P, 0.25), (T[117], "tick", -17, 1.6),
     (T[124] - 0.08, "whoosh", -14, 0.8), (T[129], "pop", P, 0.25), (T[132], "hit", -10, 1.0),
     (T[133] - 0.2, "whoosh", -14, 0.8)] + [(T[137] + i * 0.25, "pop", P, 0.25) for i in range(4)] + [(T[141], "confirm", -12, 0.9)]


def music_gain(vo, music, probe=-10.0):
    """Gain so the ducked music sits GAP_DB under the voice while the voice speaks (Eleven Music beds vary in level)."""
    fx = (f"[0:a]aformat=sample_rates=48000:channel_layouts=mono,asplit=2[v][k];[1:a]aformat=sample_rates=48000:channel_layouts=mono,"
          f"volume={probe}dB[m0];[m0][k]sidechaincompress=threshold=0.05:ratio=2.5:attack=20:release=350[m]")
    tmp = {k: HERE / "renders" / f"_{k}.raw" for k in ("v", "m")}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(vo), "-i", str(music), "-filter_complex", fx,
                    "-map", "[v]", "-f", "s16le", str(tmp["v"]), "-map", "[m]", "-f", "s16le", str(tmp["m"])], check=True)
    v, m = (np.fromfile(tmp[k], np.int16).astype(np.float32) / 32768 for k in ("v", "m"))
    for f in tmp.values():
        f.unlink()
    n = min(len(v), len(m)) // 4800 * 4800
    rv, rm = (20 * np.log10(np.sqrt((x[:n].reshape(-1, 4800) ** 2).mean(1)) + 1e-9) for x in (v, m))
    act = rv > rv.max() - 20
    return round(probe - (GAP_DB - float(np.median(rv[act] - rm[act]))), 1)


src, out = HERE / "renders" / "visual.mp4", HERE / "renders" / "final.mp4"
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)]))
args, chains = ["ffmpeg", "-v", "error", "-y", "-i", str(src), "-i", str(A / "music.mp3")], []
for k, (t, name, db, maxlen) in enumerate(sorted(C), start=2):
    pk, on = analyse(name)
    args += ["-ss", f"{on:.3f}", "-i", str(A / f"{name}.mp3")]
    chains.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{maxlen:.3f},"
                  f"afade=t=out:st={max(maxlen - 0.15, 0):.3f}:d=0.15,volume={db - pk:.2f}dB,adelay={int(round(max(t, 0) * 1000))}:all=1[s{k}]")
n = len(C)
gain = music_gain(HERE / "public" / "vo.mp3", A / "music.mp3")
fx = ";".join(chains)
fx += f";{''.join(f'[s{k}]' for k in range(2, n + 2))}amix=inputs={n}:normalize=0:duration=longest,atrim=0:{dur:.3f}[bed]"
fx += ";[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=3[voice][k1][k2]"
fx += ";[bed][k1]sidechaincompress=threshold=0.06:ratio=2:attack=10:release=180[sfx]"
fx += (f";[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{dur:.3f},volume={gain}dB,"
       f"afade=t=out:st={dur - 1.5:.3f}:d=1.5[mus0];[mus0][k2]sidechaincompress=threshold=0.05:ratio=2.5:attack=20:release=350[mus]")
fx += ";[voice][sfx][mus]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.84,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[mix]"
subprocess.run(args + ["-filter_complex", fx, "-map", "0:v", "-map", "[mix]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                       "-movflags", "+faststart", str(out)], check=True)
print(n, "cues, music", gain, "dB ->", out)
