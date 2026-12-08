# Lirik -> baris "kode" JavaScript. Kata lirik harus muncul berurutan di template (dicocokkan otomatis, tanda baca diabaikan).
# Hasil: segmen per baris {s: teks, c: kelas warna, w: indeks kata | -1} ditambahkan ke rap-data.json.  python code.py (setelah align.py)
import json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
OUT = HERE.parents[2] / "talking-head/remotion/src/reels/rap-data.json"
CODE = [
    'kan.berbagi({ biar: ko.jang("tra tau diri") });',
    'Makan.dan(minum).sesudah(temui("lirik yang mudah"));',
    'Langsung.project(jika => sudah, kasih.tau(mereka.yang("tra suka")));  // (f-ck)',
    'Cari.baku().cari.baku.tarung(mo => kendali);',
    'Tapi.tara.bisa(); kalo (Rhosy.datang) ambil.alih();',
    'Bikin.tabakar("manyala satu indo"); coba(mari);',
    'Kalo (ko.mo.adu(nyali)) sumpah.beta.tara(lari);',
    'Dari.kota(mana.punya); mari.coba.dengar(ini);',
    'Tuan.tanah(dari.kota("pala")).datang.kasih("dara badara");',
    'Masih("kentara-kentara"); bukan.editan(suara);',
    'Jelas(kamong).tara.setara; dalam.aliran(ko => parah);',
    'Baru.mo.paksa(baku.uji); tapi lidah.belum.bisa.kejar(beta);',
    'Sampe(hosa); tara.bisa.dapat(); tara.bisa.dapat();',
    'Kalo.cuma.jago(komentar, deng => kosa.kata);',
    'Bikin.diri("gangster"); tapi cuma.lagu("cinta");',
    'Baku.tipu(deng.pemirsa); makan.puji(ko.pu.apa);',
    'Beta.datang.sapu("rata"); lapis(ko.pu.guru);',
    'Sapa.tunju(muka) ? beta.ludah : pica.lapis(ko.pu.zona, dalam.muka);',
    'Ini.sudah(yang.kemarin).bikin("heboh");',
    'Kalo.soal(baku.gara("bagara")); trada.kata(setara);',
    'Ko.cuma.jago(bicara); bicara.banyak(sodara);',
    'Kentara(ko.tu.masi("baru")); masi.perlu.baca(buku);',
    'Jang(ko.pancing(kepala.batu));',
    'Ini.sudah.bocah(yang.dulu => ko.tumbang.kasih(jatuh));',
    'Sekarang.sa.pu("giliran"); bantai(ko, dalam.aliran);',
    'Sebut.inilah("sindiran keras"); buat(ko);  // motherf-ck n-gga from lk, b-ngsat',
]
KW = {"tapi", "kalo", "const", "async", "function", "await", "return"}
D = json.loads(OUT.read_text(encoding="utf-8"))
W = D["words"]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
assert len(CODE) == len(D["lines"]), (len(CODE), len(D["lines"]))
code = []
wi = 0
for li, src in enumerate(CODE):
    segs = []
    # komentar di ujung baris = satu token (berisi kata lirik juga)
    m = re.search(r"//.*$", src)
    body, comment = (src[:m.start()], m.group(0)) if m else (src, "")
    instr = False
    for tok in re.findall(r'"|[A-Za-z][\w-]*|\s+|=>|[^\sA-Za-z"]', body):
        if tok == '"':
            segs.append({"s": tok, "c": "str", "w": -1}); instr = not instr; continue
        if re.match(r"[A-Za-z]", tok) and wi < len(W) and W[wi]["line"] == li and norm(tok) == norm(W[wi]["w"]):
            nxt = body[body.find(tok):]
            c = "str" if instr else "kw" if tok.lower() in KW else "fn"
            segs.append({"s": tok, "c": c, "w": wi}); wi += 1
        else:
            segs.append({"s": tok, "c": "str" if instr else "pn", "w": -1})
    if comment:
        # kata lirik di dalam komentar: tiap kata jadi segmen sendiri
        parts = re.findall(r"\S+|\s+", comment)
        for p in parts:
            if not p.isspace() and wi < len(W) and W[wi]["line"] == li and norm(p) == norm(W[wi]["w"]) and norm(p):
                segs.append({"s": p, "c": "cm", "w": wi}); wi += 1
            else:
                segs.append({"s": p, "c": "cm", "w": -1})
    # kata yang belum termakan template -> error, supaya ketahuan
    left = [w["w"] for w in W if w["line"] == li and W.index(w) >= wi]
    assert not left, (li, left, src)
    # kelas fn untuk identifier diikuti "(" ; properti setelah "."
    for k, sgm in enumerate(segs):
        if sgm["c"] == "fn":
            nx = segs[k + 1]["s"] if k + 1 < len(segs) else ""
            pv = segs[k - 1]["s"] if k else ""
            sgm["c"] = "call" if nx == "(" else "prop" if pv == "." else "id"
    code.append(segs)
assert wi == len(W), (wi, len(W))
D["code"] = code
OUT.write_text(json.dumps(D, ensure_ascii=False), encoding="utf-8")
print("ok", len(code), "baris,", wi, "kata; terpanjang", max(len("".join(s["s"] for s in c)) for c in code), "huruf")
