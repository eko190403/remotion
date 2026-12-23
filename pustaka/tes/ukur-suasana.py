# UKUR-SUASANA.PY — mengukur "vibe" visual & suara sebuah video (pustaka bersama).
#   python ukur-suasana.py <keluar_dir> <video1.mp4> [video2.mp4 ...]
# Per video: 16 cuplikan merata -> <keluar_dir>/<nama>_strip.jpg, dan angka:
#   terang   : rata-rata luma (0-255)            jenuh : rata-rata saturasi HSV (0-1)
#   hangat   : rata-rata (R-B) / 255 (+ = kuning/oranye, - = biru)
#   kontras  : simpangan luma dalam frame         vignet: tepi / tengah terang (< 1 = tepi lebih gelap)
#   kedalaman: beda terang atas-bawah frame (langit vs tanah)
#   ragam_*  : simpangan baku antar-cuplikan (seberapa sering suasana BERUBAH sepanjang video)
#   lantai_suara: persentil-10 LUFS momentary (dasar ambien/musik yang selalu ada di bawah VO)
#   hening_pct: % waktu < -40 LUFS
import sys, os, subprocess, json, re
import numpy as np

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
W, H = 90, 160

def frames(v, n=16):
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v]).decode().strip())
    fs = []
    for i in range(n):
        t = d * (i + 0.5) / n
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", v, "-frames:v", "1", "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        if len(raw) == W * H * 3: fs.append(np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float32))
    return d, fs

def stat(f):
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    y = 0.299 * r + 0.587 * g + 0.114 * b
    mx, mn = f.max(2), f.min(2); s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    c = y[H // 4:3 * H // 4, W // 4:3 * W // 4].mean(); e = np.concatenate([y[:, :W // 8].ravel(), y[:, -W // 8:].ravel(), y[:H // 12].ravel(), y[-H // 12:].ravel()]).mean()
    return dict(terang=y.mean(), jenuh=s.mean(), hangat=(r - b).mean() / 255, kontras=y.std(), vignet=e / max(c, 1), kedalaman=(y[:H // 3].mean() - y[-H // 3:].mean()) / 255)

def suara(v):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", v, "-af", "ebur128", "-f", "null", "-"], capture_output=True).stderr.decode(errors="ignore")
    M = [max(-70, float(m)) if m != "-inf" else -70 for m in re.findall(r"M:\s*(-?[\d.]+|-inf)", log)]
    if not M: return {}
    M = np.array(M); return dict(lantai_suara=float(np.percentile(M, 10)), puncak_suara=float(np.percentile(M, 95)), hening_pct=float((M < -40).mean() * 100))

hasil = {}
for v in sys.argv[2:]:
    nm = os.path.splitext(os.path.basename(v))[0]
    d, fs = frames(v)
    st = [stat(f) for f in fs]; k = st[0].keys()
    r = {x: float(np.mean([s[x] for s in st])) for x in k}
    r.update({"ragam_terang": float(np.std([s["terang"] for s in st])), "ragam_hangat": float(np.std([s["hangat"] for s in st])), "ragam_jenuh": float(np.std([s["jenuh"] for s in st]))})
    r.update(suara(v)); r["durasi"] = d; hasil[nm] = r
    strip = np.concatenate([f.astype(np.uint8) for f in fs], 1)
    subprocess.run(["magick", "-size", f"{strip.shape[1]}x{strip.shape[0]}", "-depth", "8", "rgb:-", "-resize", "200%", os.path.join(OUT, nm + "_strip.jpg")], input=strip.tobytes())
    print(nm, json.dumps({a: round(b, 3) for a, b in r.items()}))
json.dump(hasil, open(os.path.join(OUT, "suasana.json"), "w"), indent=1)
