import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
D = sys.argv[1]; OUT = sys.argv[2]
W, H = 1080, 1920
bg = Image.open(D + '/bersih_t2.30.png').convert('RGB')        # 1620x2880
# zoom sedikit ke Dia + ember
bw, bh = bg.size; z = 1.12; cw, ch = int(bw / z), int(bh / z)
x0 = int((bw - cw) * 0.42); y0 = int((bh - ch) * 0.55)
bg = bg.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.LANCZOS)
bg = ImageEnhance.Contrast(ImageEnhance.Color(bg).enhance(1.15)).enhance(1.06)
# gradasi gelap atas & bawah supaya teks terbaca
gr = Image.new('L', (W, H), 0); g = ImageDraw.Draw(gr)
for y in range(H):
    a = 0
    if y < 640: a = int(215 * (1 - y / 640) ** 1.3)
    if y > H - 620: a = max(a, int(225 * ((y - (H - 620)) / 620) ** 1.2))
    g.line([(0, y), (W, y)], fill=a)
bg = Image.composite(Image.new('RGB', (W, H), (8, 6, 4)), bg, gr)

# inset lingkaran: lele berebut
ins = Image.open(D + '/bersih_t3.90.png').convert('RGB')
iw, ih = ins.size; s = 760
ix, iy = 400, 880
ins = ins.crop((ix, iy, ix + s, iy + s)).resize((360, 360), Image.LANCZOS)
ins = ImageEnhance.Brightness(ins).enhance(1.25); ins = ImageEnhance.Contrast(ins).enhance(1.15)
m = Image.new('L', (360, 360), 0); ImageDraw.Draw(m).ellipse((0, 0, 359, 359), fill=255)
cx, cy = 860, 1120
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse((cx - 206, cy - 196, cx + 214, cy + 224), fill=(0, 0, 0, 150))
bg = Image.alpha_composite(bg.convert('RGBA'), sh.filter(ImageFilter.GaussianBlur(14)))
d = ImageDraw.Draw(bg)
d.ellipse((cx - 196, cy - 196, cx + 196, cy + 196), fill=(255, 168, 24))
bg.paste(ins, (cx - 180, cy - 180), m)

F = 'C:/Windows/Fonts/impact.ttf'
def teks(t, y, size, isi, garis=12, maks=1000):
    f = ImageFont.truetype(F, size)
    while d.textlength(t, font=f) > maks: size -= 4; f = ImageFont.truetype(F, size)
    w = d.textlength(t, font=f); x = (W - w) / 2
    d.text((x + 6, y + 8), t, font=f, fill=(0, 0, 0, 170), stroke_width=garis, stroke_fill=(0, 0, 0, 170))
    d.text((x, y), t, font=f, fill=isi, stroke_width=garis, stroke_fill=(10, 8, 6))
teks('LELE TETANGGA', 110, 170, (255, 255, 255))
teks('DIKASIH MAKAN?!', 300, 170, (255, 196, 30))
teks('TIAP SORE, PAKAI', 1520, 120, (255, 255, 255), 10)
teks('EMBER BIRU...', 1660, 150, (80, 190, 255), 12)
# label kecil "TOK! TOK! TOK!" dekat ember
f = ImageFont.truetype(F, 74)
for i, (x, y, r) in enumerate([(60, 960, 8), (120, 1060, -6), (70, 1160, 5)]):
    t = Image.new('RGBA', (300, 130), (0, 0, 0, 0)); dd = ImageDraw.Draw(t)
    dd.text((14, 14), 'TOK!', font=f, fill=(255, 255, 255), stroke_width=8, stroke_fill=(10, 8, 6))
    t = t.rotate(r, resample=Image.BICUBIC, expand=True); bg.alpha_composite(t, (x, y))
bg.convert('RGB').save(OUT, quality=95)
print('ok', OUT)
