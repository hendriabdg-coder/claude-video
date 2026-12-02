# Timing kata untuk VO manual Endrich (Anthropic injak rem): segmen jeda dari silencedetect, teks Whisper-small dikoreksi telinga,
# kata disebar per segmen berdasarkan jumlah vokal. Tulis output/motion/<slug>/vo/vo-full.json (format tools/tts.py).
import json, re, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SLUG = HERE.name
SEGS = [
 (0.00, 2.03, "Anthropic baru aja nginjak rem sendiri."),
 (2.40, 5.74, "Mereka nunda pelatihan model AI berikutnya minimal 6 minggu,"),
 (5.97, 7.31, "dari November ke Januari."),
 (7.61, 8.88, "Bukan karena ada insiden,"),
 (9.17, 11.14, "katanya buat memperketat keamanan dulu."),
 (11.43, 15.52, "Lebih dari 100 engineer langsung dipindah ke tim keamanan dan pengawasan AI."),
 (15.85, 17.54, "Tapi yang bikin heboh bukan itu."),
 (17.80, 22.95, "CEO-nya, Dario Amodei, minta pemerintah Amerika bikin batas kecepatan buat AI."),
 (23.25, 23.86, "Aturannya:"),
 (24.08, 28.81, "model AI yang jauh lebih pintar nggak boleh langsung dipakai buat bikin model AI berikutnya,"),
 (29.06, 31.34, "harus nunggu 60 sampai 90 hari."),
 (31.62, 34.68, "Masalahnya, Anthropic sendiri cuma coba nunggu 2 minggu."),
 (34.92, 39.11, "Dan kritikus bilang, perusahaan ini dulu justru ngelobi nolak aturan AI yang ketat."),
 (39.40, 41.49, "Jadi, ini niat tulus jaga keamanan,"),
 (41.70, 43.94, "atau strategi biar mereka yang nulis aturannya?"),
 (44.22, 45.87, "Tulis pendapatmu di kolom komentar."),
]
NUM = {"6": 3, "100": 5, "60": 4, "90": 4, "2": 2, "ceo-nya": 4, "19": 3, "83": 4, "70": 3, "78": 5, "81": 4, "rp1300": 9, "111": 6, "34": 5, "97": 5, "17": 4, "ant": 2, "ipo": 3, "ipohnya": 4}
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
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                     str(ROOT / "output/motion" / SLUG / "vo/vo-full.mp3")]))
out = ROOT / "output/motion" / SLUG / "vo/vo-full.json"
out.write_text(json.dumps({"duration": round(dur, 3), "source": "VO manual ElevenLabs dari Endrich; timing diperkirakan", "words": words},
                          ensure_ascii=False, indent=1), encoding="utf-8")
for i, w in enumerate(words): print(i, w["word"], w["start"], end=" | ")
