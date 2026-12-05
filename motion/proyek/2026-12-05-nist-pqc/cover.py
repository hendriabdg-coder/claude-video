# cover.png: grid 8 logo (still Remotion NistPqc frame 292) + judul + chibi kaget.
# Judul di dalam crop grid IG 3:4 (y 240-1680).  python cover.py
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FONTS = ROOT / "motion" / "gaya" / "gaya-terminal" / "public" / "fonts"
bg = Image.open(HERE / "qa" / "still.png").convert("RGB").crop((55, 675, 1025, 1400)).resize((600, 448), Image.LANCZOS)
im = Image.new("RGB", (1080, 1920), (6, 10, 18))
im.paste(bg, (30, 1150))


def font(px, name="InterDisplay-Black.ttf"):
    return ImageFont.truetype(str(FONTS / name), px)


def fit(text, px, maxw):
    while font(px).getlength(text) > maxw:
        px -= 2
    return px


d = ImageDraw.Draw(im)
d.text((540, 262), "EndrichTech", font=font(36), fill=(244, 241, 234), anchor="mt")
lab = "BERITA TEKNOLOGI · ENKRIPSI"
lf = font(36, "InterDisplay-Bold.ttf")
lw = d.textlength(lab, font=lf)
d.rounded_rectangle((540 - lw / 2 - 24, 340, 540 + lw / 2 + 24, 400), radius=12, fill=(61, 214, 245))
d.text((540, 370), lab, font=lf, fill=(244, 241, 234), anchor="mm")
y = 440
for line, col in (("8 RAKSASA TECH", (238, 243, 250)), ("KOMPAK BILANG:", (61, 214, 245)), ("SEGERA PINDAH!", (255, 79, 58))):
    f = font(fit(line, 150, 940))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((540, y + 6), line, font=f, fill=(0, 0, 0, 230), anchor="mt")
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    im.paste(sh, (0, 0), sh)
    d = ImageDraw.Draw(im)
    d.text((540, y), line, font=f, fill=col, anchor="mt")
    y += int(f.size * 1.08)
pf = font(34)
d.rounded_rectangle((60, y + 30, 690, y + 130), radius=20, fill=(244, 241, 234))
d.text((375, y + 80), "“Ini serius.” – CEO Cloudflare", font=pf, fill=(6, 10, 18), anchor="mm")
ch = Image.open(ROOT / "karakter" / "pose_fix" / "pose_4_kaget.png").convert("RGBA")
ch = ch.resize((int(ch.width * 0.55), int(ch.height * 0.55)), Image.LANCZOS)
im.paste(ch, (540 - ch.width // 2 + 270, 1690 - int(ch.height * 0.95)), ch)
out = ROOT / "output" / "motion" / HERE.name / "cover.png"
im.save(out)
print(out)
