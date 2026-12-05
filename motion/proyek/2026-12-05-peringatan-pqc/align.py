# Timing kata untuk VO manual Endrich (Peringatan NSA + 8 raksasa tech, enkripsi pasca-kuantum): segmen jeda dari silencedetect
# (-38 dB dan -32 dB), teks Whisper-small dikoreksi telinga, kata disebar per segmen berdasarkan jumlah vokal.
# Tulis output/motion/<slug>/vo/vo-full.json, lalu siapkan public/ Remotion + pqc-data.json (T, track chibi).
import json, re, shutil, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SLUG = HERE.name
sys.path.insert(0, str(HERE.parents[1] / "gaya"))
SEGS = [
 (0.00, 3.31, "Kalau 8 raksasa teknologi bilang, pindah secepat mungkin,"),
 (3.57, 5.39, "bisnis di Indonesia harus dengar."),
 (5.80, 6.83, "Tanggal 2 Desember,"),
 (7.01, 7.59, "Google,"), (7.73, 8.23, "Apple,"), (8.34, 9.04, "Microsoft,"), (9.14, 9.75, "Amazon,"),
 (9.86, 10.66, "OpenAI,"), (10.76, 11.39, "Anthropic,"),
 (11.58, 15.08, "Cloudflare dan Oracle mendukung penuh imbauan pemerintah AS."),
 (15.32, 18.11, "Segera pakai enkripsi pasca-kuantum standar NIST."),
 (18.43, 20.21, "CEO Cloudflare menegaskan,"),
 (20.44, 21.57, "jangan diremehkan,"), (21.79, 22.61, "ini serius."),
 (22.89, 24.43, "Ini bukan cuma urusan Amerika."),
 (24.72, 27.35, "Server bank, data pasien, sistem logistik,"),
 (27.45, 31.45, "sampai database perusahaan di sini, semuanya pakai gembok digital yang sama."),
 (31.75, 33.27, "RSA dan ECC."),
 (33.54, 35.34, "Ancamannya sudah jalan dari sekarang."),
 (35.59, 36.86, "Data disadap hari ini,"), (36.96, 38.26, "disimpan bertahun-tahun,"),
 (38.41, 40.36, "lalu dibongkar begitu tekniknya matang."),
 (40.61, 42.93, "Jadi data yang harus rahasia"), (43.02, 45.59, "5-10 tahun ke depan, sebenarnya sudah dalam bahaya."),
 (45.94, 47.94, "Kabar baiknya, internet belum jebol,"), (48.08, 49.55, "dan penggantinya sudah ada."),
 (49.85, 51.79, "Langkah pertama, bukan beli alat mahal."),
 (52.05, 56.18, "Langkah pertama adalah memetakan dulu sistem mana saja yang pakai enkripsi lama."),
 (56.45, 59.86, "Inggris menargetkan migrasi prioritas rampung 2031."),
 (60.12, 61.93, "Cloudflare malah 2027."),
 (62.25, 63.04, "Kita mulai kapan?"),
 (63.27, 65.06, "Sektor apa yang paling mendesak menurut kamu?"),
]
NUM = {"8": 3, "2": 2, "as": 2, "nist": 2, "ceo": 3, "rsa": 3, "ecc": 3, "510": 5, "2031": 7, "2027": 7, "openai": 4}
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
CTA = T[len(words) - 25]   # mulai "Langkah pertama adalah ..." ; chibi masuk di bagian solusi + CTA
cta_in = round(T[[i for i, w in enumerate(words) if w["word"] == "Inggris"][0]] - 0.3, 2)
emph = [(T[[i for i, w in enumerate(words) if w["word"] == "2027."][0]], "kaget"),
        (T[[i for i, w in enumerate(words) if w["word"] == "kapan?"][0]] - 0.4, "mikir"),
        (T[[i for i, w in enumerate(words) if w["word"] == "Sektor"][0]], "tunjuk"),
        (T[len(words) - 1] + 0.5, "netral")]
track, em = rc.chibi_track(HERE, cta_in, DUR, emph, blinks=[cta_in + 1.2])
RM = ROOT / "talking-head/remotion"
pub = RM / "public/pqc"; pub.mkdir(parents=True, exist_ok=True)
shutil.copy(HERE / "public/vo.mp3", pub / "vo.mp3")
if not (pub / "pose").exists(): shutil.copytree(ROOT / "karakter/pose_fix", pub / "pose")
(RM / "src/reels/pqc-data.json").write_text(json.dumps({"dur": DUR, "T": [T[i] for i in range(len(words))], "ctaIn": cta_in, "track": track, "emph": em}), encoding="utf-8")
print("\nDUR", DUR, "ctaIn", cta_in)
