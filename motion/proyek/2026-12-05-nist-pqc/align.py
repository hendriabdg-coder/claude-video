# Timing kata untuk VO manual Endrich (NIST.mp3: 8 raksasa tech kompak, Prince "sudah di-briefing", Cloudflare 2027, ML-KEM/ML-DSA/SLH-DSA): segmen jeda dari silencedetect
# (-38 dB dan -32 dB), teks Whisper-small dikoreksi telinga, kata disebar per segmen berdasarkan jumlah vokal.
# Tulis output/motion/<slug>/vo/vo-full.json, lalu siapkan public/ Remotion + nist-data.json (T, track chibi).
import json, re, shutil, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SLUG = HERE.name
sys.path.insert(0, str(HERE.parents[1] / "gaya"))
SEGS = [
 (0.00, 2.37, "Delapan raksasa teknologi dunia"), (2.47, 3.37, "baru saja kompak bersuara."),
 (3.66, 4.16, "Google,"), (4.38, 4.81, "Apple,"), (5.02, 5.76, "OpenAI,"), (5.94, 6.53, "Anthropic,"),
 (6.73, 7.42, "Microsoft,"), (7.58, 8.15, "Amazon,"), (8.29, 9.65, "Cloudflare dan Oracle."),
 (9.94, 12.66, "Tanggal 2 Desember, mereka merilis pernyataan bersama:"),
 (12.91, 15.71, "pindah ke enkripsi pasca-kuantum standar NIST,"), (16.15, 17.04, "secepat mungkin."),
 (17.34, 19.96, "Ini menyusul imbauan pemerintah AS dan NSA."),
 (20.25, 21.20, "Yang bikin merinding,"), (21.38, 22.74, "CEO Cloudflare, Matthew Prince,"), (22.84, 24.04, "langsung menulis:"),
 (24.20, 25.21, "jangan abaikan ini."),
 (25.40, 26.38, "Jangan remehkan,"), (26.59, 28.26, "kami sudah di-briefing soal sesuatu,"), (28.71, 29.63, "dan ini serius."),
 (29.80, 31.12, "Detailnya belum bisa dibuka."),
 (31.43, 37.00, "Sehari kemudian, Cloudflare memajukan target migrasinya dari 2029 ke 2027."),
 (37.24, 38.09, "Kenapa buru-buru?"), (38.30, 39.75, "Karena ada ancaman bernama"), (39.91, 41.54, "panen sekarang, bongkar nanti."),
 (41.77, 43.87, "Data terenkripsi kamu disadap hari ini,"), (44.07, 44.69, "disimpan,"), (44.84, 46.49, "lalu dibongkar begitu tekniknya matang."),
 (46.97, 49.32, "Kabar baiknya, internet belum jebol hari ini."),
 (49.54, 52.76, "Lembaga AS sendiri bilang belum ada ancaman langsung yang meluas."),
 (52.94, 54.53, "Tapi perisai barunya sudah ada:"), (54.72, 55.97, "ML-KEM,"), (56.13, 57.35, "ML-DSA,"), (57.50, 59.20, "dan SLH-DSA."),
 (59.43, 61.31, "Tinggal soal siapa yang pasang duluan."),
 (61.53, 63.56, "Menurutmu sektor apa di Indonesia"), (63.66, 64.65, "yang paling mendesak pindah?"), (64.85, 65.59, "Tulis di komentar."),
]
NUM = {"mlkem": 4, "mldsa": 5, "slhdsa": 6, "nsa": 3, "2029": 7, "openai": 4, "dibriefing": 4, "8": 3, "2": 2, "as": 2, "nist": 2, "ceo": 3, "rsa": 3, "ecc": 3, "510": 5, "2031": 7, "2027": 7, "openai": 4}
def weight(w):
    w = w.lower()
    if w == "ai": return 2
    if w in NUM: return NUM[w]
    return max(1, len(re.findall(r"[aiueo]+", w)))
words = []
for s, e, text in SEGS:
    toks = text.split()
    ws = [weight(re.sub(r"[^\w]", "", t)) + (0.6 if re.search(r"[.,?]$", t) else 0) for t in toks]
    tot, acc = sum(ws), 0.0
    for t, w in zip(toks, ws):
        a = s + (e - s) * acc / tot; acc += w; b = s + (e - s) * acc / tot
        words.append({"word": t, "start": round(a, 3), "end": round(b, 3)})
vo = ROOT / "output/motion" / SLUG / "vo"
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(vo / "vo-full.mp3")]))
(vo / "vo-full.json").write_text(json.dumps({"duration": round(dur, 3), "source": "VO manual ElevenLabs dari Endrich; timing diperkirakan", "words": words},
                                            ensure_ascii=False, indent=1), encoding="utf-8")
for i, w in enumerate(words): print(i, w["word"], round(w["start"] + 0.2, 2), end=" | ")

import reel_common as rc
rc.TAIL = 1.4
DUR = rc.setup(HERE, SLUG)
T = rc.words(SLUG)
W = [w["word"] for w in words]
ix = lambda w: W.index(w)
cta_in = round(T[ix("Tinggal")] - 0.3, 2)
emph = [(T[ix("Menurutmu")], "mikir"), (T[ix("Tulis")] - 0.1, "tunjuk"), (T[len(words) - 1] + 0.6, "netral")]
track, em = rc.chibi_track(HERE, cta_in, DUR, emph, blinks=[cta_in + 1.2])
RM = ROOT / "talking-head/remotion"
pub = RM / "public/nist"; pub.mkdir(parents=True, exist_ok=True)
shutil.copy(HERE / "public/vo.mp3", pub / "vo.mp3")
if not (pub / "pose").exists(): shutil.copytree(ROOT / "karakter/pose_fix", pub / "pose")
(RM / "src/reels/nist-data.json").write_text(json.dumps({"dur": DUR, "T": [T[i] for i in range(len(words))], "ctaIn": cta_in, "track": track, "emph": em}), encoding="utf-8")
print("\nDUR", DUR, "ctaIn", cta_in)
