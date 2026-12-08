# Awal tiap baris lirik dari transkrip Whisper jendela 1,4 dtk (hop 0,1 dtk, whisper-win01.json) + jendela 3 dtk (whisper-windows.txt).
# Untuk tiap jendela: cari awalan baris (12 huruf) di dalam teks jendela (local alignment). Kalau cocok, waktu awal baris
# = awal jendela + posisi huruf / panjang teks x panjang jendela. Median semua estimasi = awal baris. Baris tanpa estimasi
# diisi interpolasi berdasarkan jumlah suku kata.  -> line-starts.json
import json, re
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent
lines = [l for l in (HERE / "lirik.txt").read_text(encoding="utf-8").split("\n") if l.strip()]
norm = lambda s: re.sub(r"[^a-z]", "", s.lower())
W = [(a, 1.4, t) for a, t in json.loads((HERE / "whisper-win01.json").read_text())]
W += [(float(l.split("\t")[0]), 3.0, l.rstrip("\n").split("\t")[1]) for l in open(HERE / "whisper-windows.txt") if "\t" in l]
def local(p, t):
    n, m = len(p), len(t); H = np.zeros((n + 1, m + 1)); best = (0, 0)
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            H[i, j] = max(0, H[i - 1, j - 1] + (2 if p[i - 1] == t[j - 1] else -1), H[i - 1, j] - 1.5, H[i, j - 1] - 1.5)
    # skor harus mencakup awal p: telusuri balik dari sel terbaik di baris n
    j = int(H[n].argmax()); sc = H[n, j] / (2 * n)
    # posisi awal kira-kira j - n
    return sc, max(0, j - n)
syl = np.array([len(re.findall(r"[aiueo]+", l.lower())) for l in lines], float)
est = [[] for _ in lines]
for a, dur, raw in W:
    t = norm(raw)
    if len(t) < 6 or re.search(r"musik|suara|berbicara|bicara\)", raw.lower()) and raw.strip().startswith(("(", "[", "*")): continue
    for l, line in enumerate(lines):
        p = norm(line)[:12]
        sc, pos = local(p, t)
        if sc >= 0.8 and pos < len(t) - 6:
            est[l].append(a + dur * pos / max(len(t), 1))
cum = np.concatenate([[0], np.cumsum(syl)])
start = np.full(len(lines), np.nan)
for l, e in enumerate(est):
    if len(e) >= 2:
        e = np.array(e); med = np.median(e); e = e[np.abs(e - med) < 1.0]
        if len(e) >= 2: start[l] = float(np.median(e))
start[0] = 0.05
# koreksi dari jendela 3 dtk yang diawali kata pertama/awal baris (cek manual whisper-windows.txt: 19.5 'bukan', 23.0 'tapi', 24.0 'Sampe', 17.5 'Tuan')
for l, v in {8: 17.6, 9: 19.15, 11: 22.1, 12: 24.05}.items(): start[l] = v; est[l] = est[l] + [v] * 5
# paksa monoton: buang yang melanggar urutan
for _ in range(3):
    ok = ~np.isnan(start); idx = np.where(ok)[0]
    for a_, b_ in zip(idx[:-1], idx[1:]):
        if start[b_] <= start[a_] + 0.3 * (b_ - a_):
            # buang yang lebih sedikit buktinya
            drop = a_ if len(est[a_]) < len(est[b_]) and a_ != 0 else b_
            start[drop] = np.nan
VEND = 45.9
known = np.where(~np.isnan(start))[0]
kx = list(cum[known]) + [cum[-1]]; ky = list(start[known]) + [VEND]
fill = np.interp(cum[:-1], kx, ky)
res = np.where(np.isnan(start), fill, start)
for l in range(len(lines)):
    print(f"{res[l]:6.2f} {'*' if np.isnan(start[l]) else ' '} n={len(est[l]):2d} | {lines[l][:50]}")
(HERE / "line-starts.json").write_text(json.dumps([round(float(x), 3) for x in res]))
