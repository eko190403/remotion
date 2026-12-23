# BANK TEKSTUR VFX (CC0, lihat LISENSI.md) -> ../tes/tekstur-vfx.js (data base64, aman file://)
# Jalankan: python -I buat-tekstur-vfx.py
# - "abu"  : tekstur abu-abu Kenney -> RGB putih, alfa = kecerahan (diwarnai lewat material.color, cocok aditif)
# - "flip" : urutan frame (render Blender) -> atlas kolom x baris, warna asli dipertahankan
import os, glob, base64, io, json
from PIL import Image

AKAR = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(AKAR, "_mentah")
KEN = os.path.join(M, "particle-pack-80-sprites", "PNG")
BLE = os.path.join(M, "25-special-effects-rendered-with-blender", "effect-images")
SMK = os.path.join(M, "smoke-particle-assets")

def cari(pola):
    f = sorted(glob.glob(os.path.join(KEN, "**", pola), recursive=True))
    if not f: raise SystemExit("tak ketemu: " + pola)
    return f[0]

ABU = {   # nama -> (file, ukuran)
    **{f"asap{k}": (cari(f"smoke_{k:02d}.png"), 256) for k in range(1, 11)},
    **{f"jejak{k}": (cari(f"trace_{k:02d}_rotated.png"), 256) for k in range(1, 8)},
    "petir1": (cari("spark_05_rotated.png"), 512), "petir2": (cari("spark_06_rotated.png"), 512),
    **{f"percik{k}": (cari(f"spark_{k:02d}.png"), 256) for k in range(1, 5)},
    **{f"cincin{k}": (cari(f"circle_{k:02d}.png"), 256) for k in range(1, 6)},
    **{f"bintang{k}": (cari(f"star_{k:02d}.png"), 128) for k in range(1, 10)},
    "flare": (cari("flare_01.png"), 256),
    **{f"cahaya{k}": (cari(f"light_{k:02d}.png"), 256) for k in range(1, 4)},
    **{f"tebas{k}": (cari(f"slash_{k:02d}.png"), 256) for k in range(1, 5)},
    "gores": (cari("scratch_01.png"), 256),
    **{f"hangus{k}": (cari(f"scorch_{k:02d}.png"), 256) for k in range(1, 4)},
    **{f"semprot{k}": (cari(f"muzzle_{k:02d}.png"), 256) for k in range(1, 6)},
    **{f"pusar{k}": (cari(f"twirl_{k:02d}.png"), 256) for k in range(1, 4)},
    "debu": (cari("dirt_01.png"), 256),
    **{f"kepul{k}": (os.path.join(SMK, "PNG", "White puff", f"whitePuff{k:02d}.png"), 256) for k in (0, 5, 10, 15, 20)},
}
FLIP = {  # nama -> (folder frame, jumlah frame dipakai, kolom, ukuran tile)
    "cincinUngu": ("ring/magic", 32, 8, 128), "cincinEmas": ("ring/fire", 32, 8, 128),
    "ledakUngu": ("explosion/magic", 24, 6, 128), "ledakEmas": ("explosion/fire", 24, 6, 128),
    "kejutUngu": ("shockwave/magic", 16, 4, 128), "kejutEmas": ("shockwave/fire", 16, 4, 128),
    "datarUngu": ("flat_effect/magic", 24, 6, 128),
}

def png64(im):
    b = io.BytesIO(); im.save(b, "PNG", optimize=True); return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

def abu(f, s):
    if not os.path.exists(f):
        alt = glob.glob(os.path.join(SMK, "**", os.path.basename(f)), recursive=True)
        if not alt: raise SystemExit("tak ketemu: " + f)
        f = alt[0]
    im = Image.open(f).convert("RGBA"); im.thumbnail((s, s), Image.LANCZOS)
    r, g, b, a = im.split(); lum = Image.merge("RGB", (r, g, b)).convert("L")
    # alfa = alfa asli x kecerahan: Kenney (putih di latar hitam) & whitePuff (putih di latar transparan) sama-sama benar
    from PIL import ImageChops
    al = ImageChops.multiply(a, lum)
    out = Image.merge("RGBA", (Image.new("L", im.size, 255),) * 3 + (al,))
    return png64(out)

def flip(rel, n, kol, s):
    fs = sorted(glob.glob(os.path.join(BLE, rel, "*.png")))
    pilih = [fs[round(i * (len(fs) - 1) / (n - 1))] for i in range(n)]
    bar = (n + kol - 1) // kol; atlas = Image.new("RGBA", (kol * s, bar * s), (0, 0, 0, 0))
    for i, f in enumerate(pilih):
        im = Image.open(f).convert("RGBA").resize((s, s), Image.LANCZOS); atlas.paste(im, ((i % kol) * s, (i // kol) * s))
    return png64(atlas), {"kolom": kol, "baris": bar, "n": n}

data, info = {}, {}
for k, (f, s) in ABU.items(): data[k] = abu(f, s)
for k, v in FLIP.items(): data[k], info[k] = flip(*v)
js = f"""// TEKSTUR VFX BERSAMA (dibuat otomatis oleh ../vfx-unduhan/buat-tekstur-vfx.py — jangan edit manual). Sumber CC0: ../vfx-unduhan/LISENSI.md
// Pakai: <script src="../tekstur-vfx.js"></script> setelah three.min.js
//   TeksturVfx.ambil("asap3")            -> THREE.Texture putih+alfa (warnai lewat material.color; cocok AdditiveBlending)
//   TeksturVfx.flip("ledakUngu")         -> {{ tx, kolom, baris, n, set(tx, u) }} atlas berwarna; set(tx,u) memilih frame u 0..1 (pakai tx hasil .salin())
//   TeksturVfx.salin(nama)               -> salinan tekstur (offset/repeat sendiri), ikut diperbarui saat gambar termuat
//   TeksturVfx.daftar                    -> semua nama
(() => {{
  "use strict";
  const D = {json.dumps(data)};
  const F = {json.dumps(info)};
  const T3 = THREE, img = {{}}, cache = {{}}, salinan = {{}};
  function gambar(n) {{ if (img[n]) return img[n]; const im = new Image(); img[n] = im; salinan[n] = [];
    im.onload = () => {{ if (cache[n]) cache[n].needsUpdate = true; salinan[n].forEach((t) => (t.needsUpdate = true)); }}; im.src = D[n]; return im; }}
  function buat(n) {{ if (!D[n]) throw new Error("TeksturVfx: tak ada " + n); const t = new T3.Texture(gambar(n)); if (F[n]) t.encoding = T3.sRGBEncoding; if (img[n].complete && img[n].naturalWidth) t.needsUpdate = true; return t; }}
  function ambil(n) {{ return cache[n] || (cache[n] = buat(n)); }}
  function salin(n) {{ const t = buat(n); salinan[n].push(t); return t; }}
  function flip(n) {{ const f = F[n]; return Object.assign({{ tx: ambil(n) }}, f, {{ set(t, u) {{ const k = Math.min(f.n - 1, Math.max(0, Math.floor(u * f.n))); t.repeat.set(1 / f.kolom, 1 / f.baris); t.offset.set((k % f.kolom) / f.kolom, 1 - (Math.floor(k / f.kolom) + 1) / f.baris); }} }}); }}
  Object.keys(D).forEach(gambar);   // mulai muat semua sejak awal
  window.TeksturVfx = {{ ambil, salin, flip, daftar: Object.keys(D), siap: () => Object.values(img).every((i) => i.complete && i.naturalWidth > 0) }};
}})();
"""
out = os.path.join(AKAR, "..", "tes", "tekstur-vfx.js")
open(out, "w", encoding="utf-8").write(js)
print("tekstur:", len(data), "->", out, f"{os.path.getsize(out) / 1e6:.2f} MB")
