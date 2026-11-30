# Timing kata untuk VO manual Endrich (Rekor RSA): segmen jeda dari silencedetect, teks Whisper-small dikoreksi telinga,
# kata disebar per segmen berdasarkan jumlah vokal. Tulis output/motion/<slug>/vo/vo-full.json (format tools/tts.py).
import json, re, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SLUG = HERE.name
SEGS = [
 (0.00, 2.77, "Rekor pembobolan RSA bertahan 6 tahun,"),
 (3.06, 7.05, "terus pecah 2 kali dalam 16 hari, dan dua-duanya pakai AI."),
 (7.37, 12.32, "Tahun 2020, tim peneliti mecahin RSA 829 bit pakai CPU."),
 (12.38, 17.00, "Makan waktu setara 2.700 tahun kerja satu inti prosesor."),
 (17.29, 20.38, "Rekor itu nggak tersentuh sampai September 2026."),
 (20.64, 26.00, "Awal bulan, engineer Cognition pakai AI coding Devin buat mecahin 862 bit."),
 (26.31, 31.41, "16 hari kemudian, peneliti Anthropic pakai Claude buat mindahin software pemecahnya ke GPU,"),
 (31.59, 36.61, "jalanin sampai 2.000-an GPU yang lagi nganggur, dan tembus 896 bit."),
 (36.99, 37.85, "Ini poin pentingnya."),
 (38.10, 39.66, "AI nggak nemu rumus ajaib."),
 (39.94, 42.47, "AI bikin alat lama jalan jauh lebih cepat."),
 (42.81, 48.06, "Hasilnya, RSA 1024 sekarang dianggap rentan buat pihak yang punya banyak GPU."),
 (48.31, 53.05, "RSA 2048 masih aman, dan rumor yang bilang udah jebol belum ada buktinya."),
 (53.32, 56.11, "Kalau sistem kantormu masih pakai kunci 1024 bit,"),
 (56.46, 57.43, "ini waktunya ganti."),
 (57.74, 61.15, "Follow EndrichTech buat update keamanan siber yang jelas sumbernya."),
]
NUM = {"6": 3, "2": 2, "16": 4, "2020": 6, "829": 7, "2700": 6, "2026": 6, "862": 7, "2000an": 5, "896": 7, "1024": 7, "2048": 7, "19": 3, "83": 4, "70": 3, "78": 5, "81": 4, "rp1300": 9, "111": 6, "34": 5, "97": 5, "17": 4, "ant": 2, "ipo": 3, "ipohnya": 4}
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
