"""AUDIO "MIRIP MANTAN": python "Mirip Mantan/buat-audio-mirip.py" (dari folder tes)
 Tiga rekaman (Joni, Bu Rina, Pak Bos) dipotong per kalimat (tepi dirapikan dari energi) & ditata ke garis waktu
 -> vo/vo_utuh.wav (untuk amplop lip-sync) ; + SFX hemat + musik (buat-musik-mirip.js) -> audio-mirip.m4a (-15 LUFS)
 Juga menulis kata-mirip.js (KATA_MIRIP subtitle, BARIS_MIRIP mulut, WAKTU_MIRIP)."""
import numpy as np, subprocess, glob, os, json, re
D = os.path.dirname(os.path.abspath(__file__)); TES = os.path.dirname(D); SR = 44100
os.makedirs(D + "/vo", exist_ok=True); os.makedirs(D + "/_sfx", exist_ok=True)
def muat(f, rate=1.0):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32).astype(np.float64)
    return x if rate == 1 else np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def tulis(f, x):
    x = np.atleast_2d(x); x = x if x.shape[0] == 2 else np.vstack([x, x])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", f], input=x.T.astype(np.float32).tobytes(), check=True)
DUR = 50.6; N = int(DUR * SR)
FILE = {s: glob.glob(D + "/ElevenLabs*" + k + "*.mp3")[0] for s, k in (("J", "Denas"), ("R", "Indah"), ("B", "Roger"))}
REK = {s: muat(f) for s, f in FILE.items()}
KW = json.load(open(D + "/_kata_vo.json", encoding="utf8"))
# id: (rekaman, mulai, akhir di rekaman, mulai di video, siapa [Joni|Rina|Bos|VO = narasi Joni, mulut diam], teks)
SEG = {
 "J1": ("J", 0.00, 6.20, 0.00, "VO", "Hari pertama kerja, aku udah dibenci. Dan alasannya… nggak masuk akal."),
 "J2": ("J", 6.52, 10.40, 6.50, "VO", "Aku nggak tahu salahku apa. Jadi aku coba bikin dia suka."),
 "J3": ("J", 10.66, 11.36, 10.50, "Joni", "Gorengan, Bu?"),
 "R1": ("R", 0.00, 1.20, 11.60, "Rina", "Saya diet."),
 "J4": ("J", 11.58, 12.745, 14.80, "Joni", "Bajunya bagus, Bu!"),
 "R2": ("R", 1.70, 2.95, 16.30, "Rina", "Ini seragam."),
 "R3": ("R", 3.05, 6.20, 18.60, "Rina", "…terus saya ditilang, lima ratus ribu!"),
 "J5": ("J", 12.75, 13.98, 21.80, "Joni", "Hahaha!"),
 "J6": ("J", 13.98, 16.12, 24.10, "VO", "Aku ikut ketawa. Biar akrab."),
 "J7": ("J", 17.05, 19.02, 27.00, "Joni", "Bu… salah saya apa sih?"),
 "R4": ("R", 6.20, 8.62, 29.60, "Rina", "Kamu mirip mantan saya."),
 "J8": ("J", 20.00, 22.20, 34.90, "VO", "Ya udah. Mukaku emang begini."),
 "J9": ("J", 22.26, 22.98, 37.90, "Joni", "Eh, Pak."),
 "B1": ("B", 0.00, 3.20, 38.70, "Bos", "Kamu mirip anak saya. Naik gaji ya."),
 "R5": ("R", 9.04, 11.98, 42.20, "Rina", "Pak… anak Bapak itu mantan saya."),
 "B2": ("B", 3.25, 4.15, 45.40, "Bos", "…Oh."),
}
def rapikan(x, ambang_db=-42):   # buang sunyi di tepi potongan (tetap sisakan napas pendek)
    h = 441; e = np.sqrt(np.convolve(x * x, np.ones(h) / h, "same")) + 1e-9; db = 20 * np.log10(e / e.max()); on = np.where(db > ambang_db)[0]
    if len(on) == 0: return x, 0
    a = max(0, on[0] - int(0.03 * SR)); b = min(len(x), on[-1] + int(0.09 * SR)); return x[a:b], a / SR
def fade(x, a=0.006, b=0.04):
    x = x.copy(); na, nb = min(len(x) // 3, int(a * SR)), min(len(x) // 3, int(b * SR)); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb); return x
def keras(x): return np.sqrt(np.mean(x[np.abs(x) > 0.05 * np.abs(x).max()] ** 2))
def pasang(bus, x, t, g=1.0):
    i = int(t * SR); n = min(len(x), N - i); bus[..., i:i + n] += x[:n] * g
utuh, vo = np.zeros(N), np.zeros((2, N)); POT = {}
ACU = np.median([keras(REK[r][int(a * SR):int(b * SR)]) for r, a, b, *_ in SEG.values()])
for k, (r, a, b, t, siapa, teks) in SEG.items():
    x, geser = rapikan(REK[r][int(a * SR):int(b * SR)]); x = fade(x); g = ACU / keras(x)
    g = np.clip(g, 10 ** (-3 / 20), 10 ** (4 / 20)) if k not in ("J5", "B2") else np.clip(g, 0.7, 1.6)   # tawa tetap sedikit lebih keras, "Oh" pelan tetap pelan
    if k == "B2": g *= 0.9
    t1 = t + geser; pasang(utuh, x * g, t1); pan = {"Joni": 0.06, "Rina": -0.08, "Bos": 0.1}.get(siapa, 0.0)
    pasang(vo[0], x * g * (1 - max(0, pan)), t1); pasang(vo[1], x * g * (1 + min(0, pan)), t1)
    POT[k] = (round(t1, 3), round(t1 + len(x) / SR, 3), a + geser)
    print(k, "mulai", round(t1, 2), "akhir", round(t1 + len(x) / SR, 2), "gain dB", round(20 * np.log10(g), 1))
tulis(D + "/vo/vo_utuh.wav", utuh)

# ---------------- SFX (hemat: hanya aksi penting) ----------------
sf = np.zeros((2, N)); rng = np.random.default_rng(11)
def cari(n):
    for p in glob.glob(TES + "/*/_sfx*/" + n + ".wav"):
        if "Mirip Mantan" not in p: return p
    raise SystemExit("sampel tidak ada: " + n)
def sfx(t, n, v, rate=1.0, d=None, pan=0.0):
    x = muat(cari(n), rate); x = x / max(1e-9, np.abs(x).max())
    if d: x = fade(x[:int(d * SR)], 0.004, min(0.2, d / 3))
    pasang(sf[0], x, t, v * (1 - max(0, pan))); pasang(sf[1], x, t, v * (1 + min(0, pan)))
def nada(t, x, v, pan=0.0): pasang(sf[0], x, t, v * (1 - max(0, pan))); pasang(sf[1], x, t, v * (1 + min(0, pan)))
def zing(d=0.32):   # lirikan tajam: desis naik bernada
    n = int(d * SR); s = np.arange(n) / SR; f = 900 + 2600 * (s / d) ** 1.5; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + 0.5 * np.convolve(rng.standard_normal(n), np.ones(4) / 4, "same") * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR); return fade(x * np.exp(-s * 3), 0.01, 0.1)
def gluk(f0=260):   # gelembung tuang: nada turun-naik pendek
    d = 0.16; n = int(d * SR); s = np.arange(n) / SR; f = f0 * (1 + 1.4 * s / d); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-s * 22), 0.003, 0.05)
def tuangan(d):   # kucuran kopi ke tanah pot
    n = int(d * SR); x = np.convolve(rng.standard_normal(n), np.ones(18) / 18, "same"); x *= 0.7 + 0.3 * np.sin(2 * np.pi * 7 * np.arange(n) / SR); return fade(x, 0.08, 0.25)
nada(0.0, tuangan(2.9), 0.10, -0.1)                        # S1 hook: kopi langsung dituang
for t, f in ((0.2, 300), (0.6, 250), (1.0, 280)): nada(t, gluk(f), 0.20, -0.1)   # gluk-gluk
nada(6.95, zing(), 0.10, -0.2)                             # S5 lirikan tajam Rina
for t in (6.5, 6.95, 7.4, 7.85): sfx(t, "langkah1", 0.05, 1.0, 0.25, 0.2)   # Joni lewat
sfx(13.75, "kunyah", 0.12, 1.0, 0.9)                       # Rina comot & mengunyah gorengan Dodi
for t in (14.0, 17.8, 26.0): sfx(t, "pop", 0.10)           # papan skor 0-1, 0-2, 0-3
sfx(23.05, "whoosh", 0.05, 0.8, 0.6, -0.2)                 # toleh pelan
sfx(29.85, "kertas", 0.07, 1.0, 0.5)                       # bingkai diangkat
sfx(32.0, "deng", 0.20)                                    # foto mantan
sfx(33.4, "krik", 0.12, 1.0, 1.1)                          # jangkrik
sfx(35.9, "kunyah", 0.07, 1.0, 0.7)                        # ngemil pasrah
for i, t in enumerate((37.3, 37.72, 38.14, 38.56)): sfx(t, "langkah", 0.06 + 0.012 * i, 1.0, 0.3, 0.3)   # langkah Pak Bos mendekat
for t in (39.0, 39.4): sfx(t, "plok", 0.09, 1.25)            # tepuk bahu
for t in (47.7, 48.2): sfx(t, "ting", 0.08)                 # kedip dua kali
tulis(D + "/_sfx/sfx.wav", sf)

# ---------------- musik ----------------
subprocess.run(["node", D + "/buat-musik-mirip.js", str(DUR)], check=True)
r = subprocess.run(["ffmpeg", "-v", "error", "-i", D + "/_sfx/musik.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
m = np.frombuffer(r, np.float32).reshape(-1, 2).T.astype(np.float64); m = np.pad(m, ((0, 0), (0, max(0, N - m.shape[1]))))[:, :N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 0.01 * np.abs(x).max()] ** 2)); m *= rms(vo) * 10 ** (-9 / 20) / rms(m)   # musik +-9 dB di bawah VO
e = np.convolve(np.abs(vo).mean(0), np.ones(4410) / 4410, "same"); m *= 1 - 0.35 * np.clip(e / (e.max() * 0.35), 0, 1)
tw = np.arange(N) / SR
for a, b in ((23.0, 24.05), (33.3, 34.6), (45.15, 47.0)): m *= 1 - np.clip((tw - a) / 0.08, 0, 1) * np.clip((b - tw) / 0.12, 0, 1)   # hening yang disengaja
mix = vo + sf * 0.85 + m; mix[:, -int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR)); tulis(D + "/_sfx/campur.wav", mix / max(1, np.abs(mix).max()))
def lufs(f): return float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="ignore").stderr)[-1])
g = -15 - lufs(D + "/_sfx/campur.wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", D + "/_sfx/campur.wav", "-af", f"volume={g + 0.4:.2f}dB,aresample=176400,alimiter=limit=0.72:attack=2:release=40:level=false,aresample=44100", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", D + "/audio-mirip.m4a"], check=True)

# ---------------- kata, baris, waktu ----------------
KATA, BARIS = [], []
for i, (k, (r, a, b, t, siapa, teks)) in enumerate(SEG.items(), 1):
    t0, t1, ar = POT[k]; ks = teks.split(); wh = [w for w in KW[os.path.basename(FILE[r])] if a - 0.05 <= (w[0] + w[1]) / 2 < b]
    if len(wh) == len(ks): tt = [(max(t0, t0 + w[0] - ar), t0 + w[1] - ar) for w in wh]
    else:
        pj = [len(w) + 2 for w in ks]; e_ = t1 - 0.08; tt, c = [], t0
        for p in pj: d = (e_ - t0) * p / sum(pj); tt.append((c, c + d)); c += d
    for w, (x, y) in zip(ks, tt): KATA.append([w, round(x, 2), round(min(y, t1), 2), i, siapa])
    BARIS.append(dict(id=k, t0=t0, t1=round(t1 - 0.05, 2), teks=teks, siapa=siapa))
W = {k: v[0] for k, v in POT.items()}; W["DUR"] = DUR; W["AKHIR"] = {k: v[1] for k, v in POT.items()}
open(D + "/kata-mirip.js", "w", encoding="utf8").write("/* dibuat buat-audio-mirip.py: jangan disunting tangan */\nwindow.KATA_MIRIP = " + json.dumps(KATA, ensure_ascii=False) + ";\nwindow.BARIS_MIRIP = " + json.dumps(BARIS, ensure_ascii=False) + ";\nwindow.WAKTU_MIRIP = " + json.dumps(W) + ";\n")
print("LUFS akhir", lufs(D + "/audio-mirip.m4a"), "gain", round(g, 1))
