# hookstrip.py out.jpg "label|video.mp4" ...  -> tiap baris 1 video: frame 0;0,5;...;3 dtk + label
import sys, subprocess, io
from PIL import Image, ImageDraw, ImageFont
out, items = sys.argv[1], sys.argv[2:]
TS = [0.05, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]; W = 150; LW = 300
font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 17)
rows = []
for it in items:
    lab, vid = it.split("|", 1); fr = []
    for t in TS:
        b = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(t), "-i", vid, "-frames:v", "1", "-vf", f"scale={W}:-2", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
        fr.append(Image.open(io.BytesIO(b)).convert("RGB") if b else Image.new("RGB", (W, 266), "black"))
    h = fr[0].height; row = Image.new("RGB", (LW + W * len(TS), h), "white"); d = ImageDraw.Draw(row)
    y = 10
    for line in lab.split("\\n"):
        d.text((8, y), line, fill="black", font=font); y += 22
    for i, f in enumerate(fr): row.paste(f.resize((W, h)), (LW + i * W, 0))
    rows.append(row)
H = sum(r.height for r in rows) + 4 * len(rows); img = Image.new("RGB", (rows[0].width, H), "gray"); y = 0
for r in rows: img.paste(r, (0, y)); y += r.height + 4
img.save(out, quality=85); print("ok", out, len(rows))
