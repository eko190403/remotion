# AUDIO "ALPUKAT GUNDUL" -> audio-alpukat.m4a = VO (vo/vo_susun.wav) + musik (buat-musik-alpukat.js) + SFX. Jalankan: python buat-audio-alpukat.py
# Waktu SFX = waktu gerak di adegan_alpukat.js. v = dB relatif VO (RMS puncak 50 ms).
import os, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
SR, DUR = 44100, 96.0; N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(7)
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); return np.sqrt(np.convolve(m, np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-alpukat.js"], check=True)
VO = baca("vo/vo_susun.wav"); VO = np.pad(VO, ((0, max(0, N - len(VO))), (0, 0)))[:N]
blok = np.sqrt((VO[: N // 2205 * 2205] ** 2).mean(1).reshape(-1, 2205).mean(1)); VDB = db(np.percentile(blok[blok > 0.02], 80)); print("VO bicara", round(VDB, 1), "dB")

KT = json.load(open("vo/kata.json", encoding="utf8")); KL = {}
for q in KT: KL.setdefault(q[3], []).append(q)
w = lambda no, i=0: KL[no][i][1]
# ---------- bunyi buatan ----------
def kerikil(d, rapat, keras=1.0):   # hujan kerikil: butir-butir acak
    n = int(d * SR); y = np.zeros(n + 4000)
    for a in R.uniform(0, 1, int(d * rapat)) ** 1.15: i = int(a * n); m = int(R.uniform(250, 1500)); x = np.arange(m) / SR; y[i:i + m] += R.uniform(0.2, 1) * np.exp(-x * R.uniform(120, 380)) * (np.sin(2 * np.pi * R.uniform(900, 3400) * x) + 0.8 * R.normal(size=m))
    y = y[:n]; t = np.arange(n) / SR; y = saring(y, 350, 7000) + 0.16 * keras * saring(R.normal(size=n), 120, 900); return mono(y * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / (0.4 * d)))
def dentum(): t = T(1.3); return mono(np.exp(-3.2 * t) * np.sin(2 * np.pi * (44 * t + 2.6 * (1 - np.exp(-16 * t)))) + 0.5 * np.exp(-22 * t) * saring(R.normal(size=len(t)), 60, 900))
def gesek():   # satu tarikan gergaji tangan
    t = T(0.3); g = (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 74 * t))) * np.sin(np.pi * t / 0.3) ** 0.7; return mono(saring(R.normal(size=len(t)), 900, 5200) * g)
def retak(): t = T(0.6); y = saring(R.normal(size=len(t)), 300, 4500) * np.exp(-9 * t); m = np.zeros(len(t)); [m.__setitem__(slice(int(x * SR), int(x * SR) + 500), 1) for x in R.uniform(0, 0.4, 14)]; return mono(y * (0.35 + m))
def daun(d=1.1): t = T(d); return mono(saring(R.normal(size=len(t)), 1500, 8000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t + np.sin(19 * t)))) * np.minimum(1, t / 0.05) * np.exp(-2.6 * t))
def kres(): t = T(0.16); return mono(saring(R.normal(size=len(t)), 1800, 9000) * (np.exp(-60 * t) + 0.9 * np.exp(-90 * np.maximum(0, t - 0.06)) * (t > 0.06)) + 0.3 * np.exp(-45 * t) * np.sin(2 * np.pi * 3100 * t))
def guntur(): t = T(2.6); return mono(saring(R.normal(size=len(t)), 35, 260) * np.minimum(1, t / 0.05) * np.exp(-1.5 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * t)))
def denting(f=2093): t = T(0.9); return mono(sum(q * np.exp(-k * t) * np.sin(2 * np.pi * f * r * t) for r, q, k in ((1, 1, 6), (2.76, 0.5, 9), (5.4, 0.25, 14))))
def pop2(): t = T(0.14); return mono(np.exp(-28 * t) * np.sin(2 * np.pi * (420 * t + 1500 * t * t)))
B = {"gesek": gesek(), "retak": retak(), "daun": daun(), "kres": kres(), "guntur": guntur(), "denting": denting(), "gelang": denting(2900), "plup": pop2(), "dentum": dentum(), "tanah": kerikil(0.5, 190), "langkah": kerikil(0.16, 160, 0.6)}
for n, f in {"swish": "swishes-sound-pack/swishes/swish-3.wav", "swish2": "swishes-sound-pack/swishes/swish-9.wav", "kertas": "100-cc0-sfx/paper_02.ogg", "kertas2": "100-cc0-sfx/paper_01.ogg", "hantam": "75-cc0-breaking-falling-hit-sfx/bfh1_hit_02.ogg"}.items(): B[n] = baca(M + f)
for n in ("tawaBesar",):
    f = next(os.path.join(d, n + ".wav") for d, _, q in os.walk("..") if n + ".wav" in q); B[n] = baca(f)
def rapat(x): m = np.abs(x).max(1); return x[np.argmax(m > 0.06 * m.max()):]
B = {n: rapat(x) for n, x in B.items()}
SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(0.15 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); q = min(N, i + len(x)); SF[i:q] += x[: q - i]; EV.append((t, n))
for k in range(5): e(0.02 + k * 0.349, "gesek", -9 - (k % 2) * 2, 1.0 + 0.06 * (k % 2))
tr = w(1, 4) - 0.15; e(tr, "retak", -6); e(tr + 0.72, "hantam", -5, 0.75); e(tr + 0.7, "dentum", -8); e(tr + 0.75, "daun", -13)
D = w(2) - w(1, 6)
for j in (0, 5, 9): e(w(1, 6) + 0.75 + j * D * 0.062, "hantam", -13, 0.85 + 0.05 * j)
e(w(2, 2) + 0.2, "tawaBesar", -11, 1.0, 1.2)
e(w(4, 5) - 0.25, "kres", -10, 0.7)
e(w(5) + 0.65, "gelang", -9); e(w(5, 4) + 0.75, "kertas", -10); e(w(5, 9) + 0.12, "hantam", -9, 0.7)
e(w(6, 12) - 0.02, "plup", -7)
e(w(7, 2), "daun", -10, 1.1)
e(w(8, 2) - 0.05, "guntur", -7)
e(w(10, 2), "kres", -13)
e(w(11, 4) - 0.02, "denting", -9)
e(w(12, 5) + 0.1, "kres", -9, 0.75)
e(w(13, 3), "kertas", -11)
e(w(11, 4) + 0.1, "swish", -14); e(w(13, 10), "kertas2", -12)
e(w(15, 2), "denting", -9)
for k in (0, 1): e(w(16, 2) + 0.35 + 0.9 * k, "kres", -8)
e(w(18, 8), "plup", -10, 1.1); e(w(18, 12), "denting", -10, 1.1); e(w(19, 6), "denting", -9)
e(w(20, 8) + 1.1, "gelang", -9)
e(w(21, 7), "gelang", -13); e(KL[24][-1][2] - 0.02, "dentum", -9)

# ---------- hujan 28-33,9 (malam) & ambien kebun tipis ----------
tt = np.arange(N) / SR; a, b2 = w(8) - 0.1, w(9) - 0.08; hj = saring(R.normal(size=(N, 2)), 700, 7000); hj /= np.sqrt((hj ** 2).mean()); ME = hj * 10 ** ((VDB - 17) / 20) * np.interp(tt, [a - 0.02, a + 0.12, b2 - 0.1, b2 + 0.12], [0, 1, 1, 0])[:, None]
angin = saring(R.normal(size=(N, 2)), 200, 900); angin /= np.sqrt((angin ** 2).mean()); ME += angin * 10 ** ((VDB - 34) / 20) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * tt))[:, None]
# ---------- dinamika ----------
def kurva(Q): return 10 ** (np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
r0, r1 = w(13, 10), w(14)
VO = VO * kurva([[0, 1], [4.7, 0.5], [9.4, 0.5], [9.6, -2], [13.6, -2], [14, 0], [28.3, 0], [28.6, 0.5], [33.9, -2.5], [40.2, -2], [42.5, 1], [47, 1], [51.5, 0], [r0, -4], [r1 - 0.3, -4], [r1, 0], [70, 0.5], [71.4, 1], [80.3, 1], [80.8, -4], [85.9, -4], [86.4, 0], [90.3, 0], [90.5, -3], [92.8, -3], [93.1, 0], [94.3, 2], [96, 2]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same"))
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]
MU *= kurva([[0, 1], [9.3, 0.5], [9.5, -2], [13.8, -1], [20.9, 0], [28.3, 0], [33.9, -1], [40.3, -1], [42.6, 1.5], [51.5, 0.5], [r0 - 0.1, -8], [r0 + 1.2, -40], [r1 - 0.2, -40], [r1, -1], [60.3, 0], [71.4, 1], [80.3, 1], [80.7, -2], [86, -2], [86.4, 0], [w(22) - 0.4, -4], [w(23) - 0.15, -4], [w(24) - 0.16, -2], [w(24) - 0.1, -40], [w(24) + 0.03, -40], [w(24) + 0.05, 3], [96, 3]])
akhir = np.interp(tt, [0, 95.7, 96.0], [1, 1, 0])[:, None]; C = (VO + SF + ME + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.82:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-alpukat.m4a"], check=True)
L = SF + ME + MU; r = []
for w, a, b, no, sp in json.load(open("vo/kata.json", encoding="utf8")): i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-alpukat.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:14]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-alpukat.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-420:])
