# python film.py <keluaran.jpg> <nomor kartu...> [n=8]  -> satu baris per kartu
import os
import sys

from PIL import Image, ImageDraw, ImageFont

d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "_cuplik")
a = sys.argv[2:]
n = next((int(x[2:]) for x in a if x.startswith("n=")), 8)
no = [int(x) for x in a if x.isdigit()]
W, H = 270, 480
L = Image.new("RGB", (W * n, H * len(no)))
dr, f = ImageDraw.Draw(L), ImageFont.truetype("arialbd.ttf", 24)
for r, g in enumerate(no):
    for i in range(n):
        L.paste(Image.open(os.path.join(d, "film", f"G{g}_{i}.jpg")).resize((W, H)), (i * W, r * H))
    dr.text((6, r * H + 4), f"G{g}", fill="yellow", stroke_width=3, stroke_fill="black", font=f)
L.save(os.path.join(d, sys.argv[1]), quality=86)
