# python lembar.py <keluaran.jpg> <n...>  -> lembar kontak kartu Lab Aset (detik tengah kartu ke-n = 3n + 1.5)
import os
import sys

from PIL import Image, ImageDraw, ImageFont

d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "_cuplik")
ns = [int(a) for a in sys.argv[2:]]
W, H, C = 432, 768, min(5, len(ns))
L = Image.new("RGB", (W * C, H * ((len(ns) + C - 1) // C)), "white")
dr, f = ImageDraw.Draw(L), ImageFont.truetype("arialbd.ttf", 26)
for j, n in enumerate(ns):
    im = Image.open(os.path.join(d, f"t{3 * n + 1.5:.2f}.png")).convert("RGB").resize((W, H))
    x, y = (j % C) * W, (j // C) * H
    L.paste(im, (x, y))
    dr.text((x + 8, y + 6), f"A{n}", fill="yellow", stroke_width=3, stroke_fill="black", font=f)
L.save(os.path.join(d, sys.argv[1]), quality=88)
