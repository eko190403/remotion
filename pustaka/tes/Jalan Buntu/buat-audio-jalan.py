# AUDIO "JALAN BUNTU" -> audio-jalan.m4a = VO (vo/vo_susun.wav) + musik (buat-musik-jalan.js) + SFX. Jalankan: python buat-audio-jalan.py
# Waktu SFX = waktu gerak di adegan_jalan.js. v = dB relatif VO (RMS puncak 50 ms).
import os, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
SR, DUR = 44100, 114.64; N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(7)
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); return np.sqrt(np.convolve(m, np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-jalan.js"], check=True)
VO = baca("vo/vo_susun.wav"); VO = np.pad(VO, ((0, max(0, N - len(VO))), (0, 0)))[:N]
blok = np.sqrt((VO[: N // 2205 * 2205] ** 2).mean(1).reshape(-1, 2205).mean(1)); VDB = db(np.percentile(blok[blok > 0.02], 80)); print("VO bicara", round(VDB, 1), "dB")

# ---------- bunyi buatan ----------
def decit(d=0.55, f0=1750): t = T(d); f = f0 * (1 - 0.22 * t / d) + 30 * np.sin(2 * np.pi * 31 * t); ph = 2 * np.pi * np.cumsum(f) / SR; y = (np.sin(ph) + 0.5 * np.sin(1.51 * ph) + 0.3 * np.sin(2.02 * ph)) * 0.5 + 0.8 * saring(R.normal(size=len(t)), 900, 4200); return mono(y * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.18))
def klakson(d=1.75):   # klakson truk: dua nada serak, sedikit turun (mendekat)
    t = T(d); y = 0
    for f in (311, 370, 155.5): f = f * (1 + 0.004 * np.sin(2 * np.pi * 5 * t)); ph = 2 * np.pi * np.cumsum(f * np.ones(len(t))) / SR; y = y + sum(np.sin(k * ph) / k ** 0.85 for k in range(1, 10))
    return mono(saring(y, 180, 3600) * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.2) * np.interp(t, [0, d], [0.7, 1]))
def bel():   # lonceng sekolah: dentang beruntun
    t = T(2.4); y = np.zeros(len(t))
    for a in np.arange(0.0, 1.45, 0.285): x = np.maximum(0, t - a); y += (t >= a) * sum(q * np.exp(-k * x) * np.sin(2 * np.pi * f * x) for f, q, k in ((1046, 1, 5), (1672, 0.7, 7), (2510, 0.5, 9), (3180, 0.35, 13), (523, 0.4, 4)))
    return mono(y)
def kerikil(d, rapat, keras=1.0):   # hujan kerikil: butir-butir acak
    n = int(d * SR); y = np.zeros(n + 4000)
    for a in R.uniform(0, 1, int(d * rapat)) ** 1.15: i = int(a * n); m = int(R.uniform(250, 1500)); x = np.arange(m) / SR; y[i:i + m] += R.uniform(0.2, 1) * np.exp(-x * R.uniform(120, 380)) * (np.sin(2 * np.pi * R.uniform(900, 3400) * x) + 0.8 * R.normal(size=m))
    y = y[:n]; t = np.arange(n) / SR; y = saring(y, 350, 7000) + 0.16 * keras * saring(R.normal(size=n), 120, 900); return mono(y * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / (0.4 * d)))
def cangkul(): t = T(0.5); y = np.exp(-32 * t) * np.sin(2 * np.pi * 120 * t) + 0.5 * np.exp(-28 * t) * np.sin(2 * np.pi * 2350 * t) * 0.35 + 0.0; k = kerikil(0.5, 190)[:, 0]; return mono(y * 0.9 + 0.55 * k / np.abs(k).max())
def kerja(): t = T(0.22); return mono(np.exp(-40 * t) * np.sin(2 * np.pi * 330 * t) + 0.6 * np.exp(-90 * t) * saring(R.normal(size=len(t)), 800, 5000) + 0.35 * np.exp(-30 * t) * np.sin(2 * np.pi * 1900 * t))
def dentum(): t = T(1.3); return mono(np.exp(-3.2 * t) * np.sin(2 * np.pi * (44 * t + 2.6 * (1 - np.exp(-16 * t)))) + 0.5 * np.exp(-22 * t) * saring(R.normal(size=len(t)), 60, 900))
def jantung(): t = T(0.5); u = np.maximum(0, t - 0.2); h = lambda x, f: np.exp(-15 * x) * np.minimum(1, x / 0.004) * (np.sin(2 * np.pi * f * x) + 0.45 * np.sin(4 * np.pi * f * x) + 0.25 * np.sin(6 * np.pi * f * x)); return mono(h(t, 60) + 0.7 * h(u, 52) * (t > 0.2))
B = {"dentum": dentum(), "jantung": jantung(), "decit": decit(), "klakson": klakson(), "bel": bel(), "muncrat": kerikil(2.3, 330), "muncratM": kerikil(1.1, 260), "kerikilKecil": kerikil(0.9, 45, 0.3), "cangkul": cangkul(), "palu": kerja(), "garuk": kerikil(0.42, 260, 0.6)}
for n, f in {"swish": "swishes-sound-pack/swishes/swish-3.wav", "swish2": "swishes-sound-pack/swishes/swish-9.wav", "whoosh": "air-whoosh/whoosh2_0.wav", "kertas": "100-cc0-sfx/paper_02.ogg", "kertas2": "100-cc0-sfx/paper_01.ogg", "hantam": "75-cc0-breaking-falling-hit-sfx/bfh1_hit_02.ogg", "batu": "75-cc0-breaking-falling-hit-sfx/bfh1_rock_falling_03.ogg", "pintu": "100-cc0-sfx-2/sfx100v2_door_02.ogg"}.items(): B[n] = baca(M + f)
for n in ("tawaBesar", "pop"):
    f = next(os.path.join(d, n + ".wav") for d, _, q in os.walk("..") if n + ".wav" in q); B[n] = baca(f)
def rapat(x): m = np.abs(x).max(1); return x[np.argmax(m > 0.06 * m.max()):]
B = {n: rapat(x) for n, x in B.items()}
SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(0.15 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); q = min(N, i + len(x)); SF[i:q] += x[: q - i]; EV.append((t, n))
e(0.0, "decit", -7); e(0.12, "garuk", -11)                                   # hook: rem motor
for t in (1.84, 2.46, 3.08): e(t, "palu", -9)
e(4.85, "tawaBesar", -10, 1.0, 1.25, -0.2); e(16.1, "kertas", -11)           # warga ngakak; surat diselipkan
e(23.80, "cangkul", -4); e(24.0, "kerikilKecil", -10)                        # "Tebal": cangkul terbenam
e(27.55, "cangkul", -12, 1.06); e(28.9, "cangkul", -15, 1.06)
e(32.02, "muncratM", -5); e(32.05, "hantam", -9, 0.9)                        # motor amblas
e(39.4, "garuk", -12); e(40.3, "garuk", -13, 1.08)
e(45.02, "bel", -8)
e(53.22, "klakson", -5); e(55.95, "klakson", -13, 1.02, 0.55)
e(58.75, "swish", -10); e(60.5, "swish2", -13)
e(64.35, "whoosh", -9, 0.9, 0.75); e(65.05, "hantam", -1, 0.6); e(65.06, "dentum", 0); e(65.15, "muncrat", -10, 0.55, 1.1); e(66.1, "muncrat", -5); e(67.2, "muncratM", -10, 0.85)
for t, v in ((67.75, -10), (68.55, -9), (69.45, -8), (70.4, -10)): e(t, "jantung", v)      # makin pelan: detak jantung melambat, lalu hening
e(51.95, "swish2", -13, 0.8); e(54.05, "whoosh", -11, 1.2, 0.7); e(59.75, "swish", -9, 0.8); e(61.7, "whoosh", -12, 1.1, 1.1)   # kerikil menangkap truk
e(69.4, "kerikilKecil", -13, 0.8); e(70.72, "hantam", -11, 0.6); e(71.2, "kerikilKecil", -14, 0.9)   # berhenti; butir terakhir
e(81.45, "pintu", -15); e(90.75, "kertas", -11); e(91.75, "kertas2", -9)
e(94.55, "muncratM", -12); e(96.31, "cangkul", -10)
e(109.83, "cangkul", -9); e(111.18, "cangkul", -12)

# ---------- mesin truk: dengung diesel mengikuti kecepatan; padam saat truk berhenti ----------
tt = np.arange(N) / SR; Q = np.array([[0, 34, -60], [42.8, 34, -60], [43.1, 34, -19], [44.8, 36, -19], [45.0, 36, -60], [49.2, 40, -60], [49.5, 42, -24], [51.3, 50, -22], [52.9, 60, -14], [54.8, 66, -13], [56.2, 68, -15], [56.4, 66, -22], [59.7, 72, -20], [62.8, 76, -17], [64.9, 80, -14], [65.15, 40, -22], [65.95, 36, -22], [66.3, 60, -12], [67.7, 44, -14], [69.6, 30, -17], [70.75, 18, -19], [70.95, 14, -60], [102.5, 60, -60], [102.65, 62, -17], [104.3, 68, -17], [104.45, 68, -60], [DUR, 60, -60]])
f = np.interp(tt, Q[:, 0], Q[:, 1]); ph = 2 * np.pi * np.cumsum(f) / SR; mesin = sum(np.sin(k * ph + k * k) / k ** 0.7 for k in range(1, 12)) * (0.75 + 0.25 * np.sin(ph / 2)) + 1.2 * saring(R.normal(size=N), 90, 700); mesin = saring(mesin, 55, 1400); mesin /= np.sqrt((mesin ** 2).mean()); g = np.interp(tt, Q[:, 0], Q[:, 2]); ME = mono(mesin * 10 ** ((VDB + g) / 20) * (g > -59))
# ---------- dinamika ----------
def kurva(Q): return 10 ** (np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
VO = VO * kurva([[0, 0.5], [8.0, 0.5], [8.2, -1.5], [11.3, -1.5], [11.5, 0], [17.3, 0], [17.5, -1], [21.5, -1], [21.7, 0], [25.4, 0], [25.6, -1.5], [29.4, -1.5], [29.7, 0], [49.2, 0], [53, 1], [54.8, 2], [59.7, 1], [59.8, 2.5], [62.8, 2.5], [62.9, 1.5], [66.4, 1], [67.6, -1.5], [70.4, -3], [73.3, -3], [73.6, -2], [77, -1.5], [81.8, -2], [85.7, -1.5], [93.6, -1], [93.8, 0], [98.9, 0], [99.1, -2.5], [106.2, -2.5], [106.6, -1], [114.6, -1]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same"))
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]
MU *= kurva([[0, 1], [8, 0], [49.2, 0], [53, 0.5], [60, 1.5], [64.2, 0.5], [65.0, 1], [65.08, -16], [65.95, -14], [66.3, -1], [67.6, -3], [70.3, -5], [70.6, -40], [73.3, -40], [73.6, -3], [77, -1], [81.8, -2], [93.5, -2], [93.8, 0], [98.8, 0], [99.2, -3], [106.2, -3], [106.6, 0], [114.6, 1]])
akhir = np.interp(tt, [0, 114.25, 114.64], [1, 1, 0])[:, None]; C = (VO + SF + ME + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.82:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-jalan.m4a"], check=True)
L = SF + ME + MU; r = []
for w, a, b, no, sp in json.load(open("vo/kata.json", encoding="utf8")): i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-jalan.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:14]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-jalan.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-420:])
