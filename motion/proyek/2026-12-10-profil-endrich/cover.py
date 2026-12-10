# cover.png: still "100+" (cairan merah) + "Hai, aku Endrich." + label.  python cover.py
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]
F = ROOT / "motion/gaya/gaya-terminal/public/fonts"
im = Image.open(HERE / "still.png").convert("RGB")
d = ImageDraw.Draw(im)
f1 = ImageFont.truetype(str(F / "InterDisplay-Black.ttf"), 96); f2 = ImageFont.truetype(str(F / "InterDisplay-SemiBold.ttf"), 44)
d.text((540, 1150), "Hai, aku Endrich", font=f1, fill=(11, 11, 11), anchor="mt")
w = d.textlength("Hai, aku Endrich", font=f1); d.ellipse((540 + w / 2 + 6, 1150 + 70, 540 + w / 2 + 30, 1150 + 94), fill=(220, 38, 38))
d.text((540, 1290), "Kreator AI & tech · @end.rich9", font=f2, fill=(110, 110, 110), anchor="mt")
out = ROOT / "output/motion" / HERE.name / "cover.png"; im.save(out); print(out)
