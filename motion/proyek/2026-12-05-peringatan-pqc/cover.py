# cover.png: grid 8 logo (still Remotion frame 440) + judul + chibi kaget.
# Judul di dalam crop grid IG 3:4 (y 240-1680).  python cover.py
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FONTS = ROOT / "motion" / "gaya" / "gaya-terminal" / "public" / "fonts"
bg = Image.open(HERE / "qa" / "still.png").convert("RGB").crop((70, 490, 1010, 1100)).resize((640, 415), Image.LANCZOS)
im = Image.new("RGB", (1080, 1920), (10, 7, 8))
im.paste(bg, (30, 1150))


def font(px, name="InterDisplay-Black.ttf"):
    return ImageFont.truetype(str(FONTS / name), px)


def fit(text, px, maxw):
    while font(px).getlength(text) > maxw:
        px -= 2
    return px


d = ImageDraw.Draw(im)
d.text((540, 262), "EndrichTech", font=font(36), fill=(244, 241, 234), anchor="mt")
lab = "PERINGATAN · KEAMANAN SIBER"
lf = font(36, "InterDisplay-Bold.ttf")
lw = d.textlength(lab, font=lf)
d.rounded_rectangle((540 - lw / 2 - 24, 340, 540 + lw / 2 + 24, 400), radius=12, fill=(255, 79, 58))
d.text((540, 370), lab, font=lf, fill=(244, 241, 234), anchor="mm")
y = 440
for line, col in (("8 RAKSASA TECH", (245, 239, 234)), ("SURUH PINDAH", (255, 176, 32)), ("ENKRIPSI!", (255, 79, 58))):
    f = font(fit(line, 150, 940))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((540, y + 6), line, font=f, fill=(0, 0, 0, 230), anchor="mt")
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    im.paste(sh, (0, 0), sh)
    d = ImageDraw.Draw(im)
    d.text((540, y), line, font=f, fill=col, anchor="mt")
    y += int(f.size * 1.08)
pf = font(42)
d.rounded_rectangle((70, y + 30, 640, y + 130), radius=20, fill=(244, 241, 234))
d.text((355, y + 80), "RSA & ECC TERANCAM?", font=pf, fill=(10, 7, 8), anchor="mm")
ch = Image.open(ROOT / "karakter" / "pose_fix" / "pose_4_kaget.png").convert("RGBA")
ch = ch.resize((int(ch.width * 0.55), int(ch.height * 0.55)), Image.LANCZOS)
im.paste(ch, (540 - ch.width // 2 + 270, 1690 - int(ch.height * 0.95)), ch)
out = ROOT / "output" / "motion" / HERE.name / "cover.png"
im.save(out)
print(out)
