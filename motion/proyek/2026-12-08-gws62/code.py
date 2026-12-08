# Lirik GWS62 -> kode bergaya tiga bahasa (gaya Java, Python, Rust; nama bahasa tidak ditampilkan). Kata lirik muncul berurutan di template; tanda baca diabaikan.
# Hasil: D["code"] (segmen per baris lirik) + D["files"] (file, bahasa, header/penutup, baris lirik) ke gws-data.json.
import json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
OUT = HERE.parents[2] / "talking-head/remotion/src/reels/gws-data.json"
FILES = [
    {"name": "kerusuhan", "lang": "java", "head": ["public class Kerusuhan {"], "tail": ["}"], "lines": [0, 1, 2, 3], "ind": 4,
     "run": ["$ run kerusuhan", "kerusuhan:5: error: darurat norma", "1 error"]},
    {"name": "tanah_air", "lang": "python", "head": ["def tanah_air():"], "tail": [], "lines": [4, 5, 6, 7], "ind": 4,
     "run": ["$ run tanah_air", "Traceback (most recent call last):", "HutanError: langit memerah"]},
    {"name": "negeri", "lang": "rust", "head": ["fn main() {"], "tail": ["}"], "lines": [8, 9, 10, 11], "ind": 4,
     "run": ["$ run negeri", "thread 'main' panicked at negeri:5", "rakyat yang menampung duka"]},
]
CODE = [
    'Kerusuhan dipicu = hanya("gara-gara", isu);',
    'antar(suku).saling(siku); pemerintah.diam(bisu);',
    'if (kita != bukan.binatang) tapi.mau.diadu(domba);',
    'lekas.sembuh(Indonesia);  // yang sedang darurat norma',
    'tanah = kusewa(); air = kubeli()',
    'Tanah.Airku = sekarang("dijual beli")',
    'hutan.dibakar(); asap = kuhirup()',
    'langit.memerah(); matahari.pun.meredup()',
    'let negeriku = berdarah!(banyak, tumpah, darah);',
    'kepentingan.sepihak().picu(banyak::amarah);',
    'nilai::Pancasila.seakan(diperkosa);',
    'panic!("Petinggi tertawa, rakyat yang menampung duka");',
]
KW = {"public", "class", "if", "def", "fn", "let", "return", "panic", "tapi"}
D = json.loads(OUT.read_text(encoding="utf-8"))
W = D["words"]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
assert len(CODE) == len(D["lines"])
code, wi = [], 0
for li, src in enumerate(CODE):
    segs = []
    m = re.search(r"//.*$", src)
    body, comment = (src[:m.start()], m.group(0)) if m else (src, "")
    instr = False
    for tok in re.findall(r'"|[A-Za-z][\w-]*|\s+|=>|::|!=|[^\sA-Za-z"]', body):
        if tok == '"':
            segs.append({"s": tok, "c": "str", "w": -1}); instr = not instr; continue
        if re.match(r"[A-Za-z]", tok) and wi < len(W) and W[wi]["line"] == li and norm(tok) == norm(W[wi]["w"]):
            segs.append({"s": tok, "c": "str" if instr else "kw" if tok.lower() in KW else "fn", "w": wi}); wi += 1
        else:
            segs.append({"s": tok, "c": "str" if instr else "kw" if tok in KW else "pn", "w": -1})
    for p in re.findall(r"\S+|\s+", comment):
        if not p.isspace() and wi < len(W) and W[wi]["line"] == li and norm(p) == norm(W[wi]["w"]):
            segs.append({"s": p, "c": "cm", "w": wi}); wi += 1
        else:
            segs.append({"s": p, "c": "cm", "w": -1})
    left = [w["w"] for k, w in enumerate(W) if w["line"] == li and k >= wi]
    assert not left, (li, left, src)
    for k, sg in enumerate(segs):
        if sg["c"] == "fn":
            nx = segs[k + 1]["s"] if k + 1 < len(segs) else ""; pv = segs[k - 1]["s"] if k else ""
            sg["c"] = "call" if nx in ("(", "!") else "prop" if pv in (".", "::") else "id"
    code.append(segs)
assert wi == len(W), (wi, len(W))
# kata besar (kinetic typography): indeks kata -> teks tampil
BIG = {"Kerusuhan": "KERUSUHAN", "isu": "ISU", "bisu": "BISU", "binatang": "BINATANG", "domba": "DIADU DOMBA", "norma": "DARURAT NORMA",
       "kusewa": "DISEWA", "kubeli": "DIBELI", "beli": "DIJUAL BELI", "dibakar": "DIBAKAR", "kuhirup": "ASAP", "memerah": "MEMERAH",
       "meredup": "MEREDUP", "berdarah": "BERDARAH", "amarah": "AMARAH", "Pancasila": "PANCASILA", "diperkosa": "DIPERKOSA",
       "tertawa": "TERTAWA", "duka": "DUKA"}
D["big"] = [{"w": i, "text": BIG[re.sub(r"[^\w-]", "", w["w"])]} for i, w in enumerate(W) if re.sub(r"[^\w-]", "", w["w"]) in BIG]
D["code"] = code; D["files"] = FILES
OUT.write_text(json.dumps(D, ensure_ascii=False), encoding="utf-8")
print("ok", len(W), "kata;", len(D["big"]), "kata besar")
