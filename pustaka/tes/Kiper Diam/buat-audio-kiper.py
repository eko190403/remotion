# AUDIO "KIPER DIAM" -> audio-kiper.m4a = VO (vo/vo_susun.wav) + musik (buat-musik-kiper.js) + suasana penonton + SFX. Jalankan: python buat-audio-kiper.py
# Waktu SFX = waktu gerak di adegan_kiper.js (shot.t + detik shot). v = dB relatif VO (RMS puncak 50 ms). Penonton: rekaman CC0 (sfx-unduhan/_mentah/penonton-bola).
import os, subprocess, numpy as np, re
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
SR, DUR = 44100, 103.6; N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(7)
def baca(f): x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64); return x
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); c = np.convolve(m, np.ones(w) / w, "same"); return np.sqrt(c.max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-kiper.js"], check=True)
VO = baca("vo/vo_susun.wav"); VO = np.pad(VO, ((0, max(0, N - len(VO))), (0, 0)))[:N]
blok = np.sqrt((VO[: N // 2205 * 2205] ** 2).mean(1).reshape(-1, 2205).mean(1)); VDB = db(np.percentile(blok[blok > 0.02], 80)); print("VO bicara", round(VDB, 1), "dB")

# ---------- bunyi buatan: tendangan, peluit, jaring, tangkapan ----------
def tendang(berat=1.0): t = T(0.35); f = np.cumsum(62 + 150 * np.exp(-38 * t)) / SR; y = np.exp(-13 * t) * np.sin(2 * np.pi * f) * berat + 0.6 * np.exp(-70 * t) * saring(R.normal(size=len(t)), 300, 2600); return mono(y)
def peluit():   # peluit biji: dua nada tinggi bergetar + desis
    d = 0.62; t = T(d); g = 0.5 + 0.5 * np.sin(2 * np.pi * 38 * t); f = 2780 + 90 * g; ph = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.07); y = (np.sin(ph) + 0.35 * np.sin(1.118 * ph) + 0.12 * np.sin(2 * ph)) * (0.45 + 0.55 * g) + 0.12 * saring(R.normal(size=len(t)), 2000, 6000); return mono(y * e)
def jaring(): t = T(0.5); y = saring(R.normal(size=len(t)), 900, 5200) * np.minimum(1, t / 0.03) * np.exp(-9 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 27 * t)); return mono(y)
B = {"tendang": tendang(), "peluit": peluit(), "jaring": jaring()}
F = {"swish": "swishes-sound-pack/swishes/swish-3.wav", "swish2": "swishes-sound-pack/swishes/swish-9.wav", "whoosh": "air-whoosh/whoosh2_0.wav", "dada": "37-hitspunches/hits/hit05.mp3.flac", "tepis": "37-hitspunches/hits/hit11.mp3.flac", "jatuh": "75-cc0-breaking-falling-hit-sfx/bfh1_hit_02.ogg",
     "lumpur1": "40-cc0-water-splash-slime-sfx/slime_03.ogg", "lumpur2": "40-cc0-water-splash-slime-sfx/slime_07.ogg", "lumpur3": "40-cc0-water-splash-slime-sfx/slime_11.ogg", "cipratan": "40-cc0-water-splash-slime-sfx/splash_03.ogg", "basah1": "100-cc0-sfx-2/sfx100v2_footstep_wet_01.ogg", "basah2": "100-cc0-sfx-2/sfx100v2_footstep_wet_02.ogg", "basah3": "100-cc0-sfx-2/sfx100v2_footstep_wet_03.ogg",
     "guntur": "100-cc0-sfx-2/sfx100v2_thunder_01.ogg", "ooo": "penonton-bola/ooo.ogg", "tepukKecil": "penonton-bola/tepuk_kecil.ogg"}
for n, f in F.items(): B[n] = baca(M + f)
for n, f in {"ting": "../Ketuk Ember/_sfx/ting.wav", "pop": "../Ketuk Ember/_sfx/pop.wav", "tawa": "../Pura-Pura Sakit Biar Nggak Kerja Bakti/_sfx_pura/tawaBesar.wav"}.items():
    if not os.path.exists(f): f = next(os.path.join(d, os.path.basename(f)) for d, _, q in os.walk("..") if os.path.basename(f) in q and "_sfx" in d)
    B[n] = baca(f)
def rapat(x): m = np.abs(x).max(1); i = np.argmax(m > 0.06 * m.max()); return x[i:]   # buang sunyi di depan agar tepat waktu
B = {n: rapat(x) for n, x in B.items()}
SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(0.15 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); q = min(N, i + len(x)); SF[i:q] += x[: q - i]; EV.append((t, n))
# tendangan 1 & hook
e(0.0, "whoosh", -11, 1.2, 0.9); e(3.32, "jaring", -8)
# 06 berebut bola di lumpur
e(14.1, "basah1", -13); e(14.9, "basah2", -13); e(15.8, "cipratan", -7); e(16.05, "cipratan", -10, 1.15)
e(21.1, "tawa", -14, 1.0, 1.3, -0.3)
# tendangan 2 -> dada; tendangan 3 -> dipeluk
e(23.1, "tendang", -5); e(24.35, "dada", -4); e(24.85, "lumpur2", -13)
e(29.05, "tendang", -9); e(30.05, "dada", -6, 1.2); e(30.2, "ooo", -15, 1.1)
# kilas kiper lain
e(33.7, "swish", -9); e(35.03, "jatuh", -8); e(35.06, "lumpur3", -9); e(35.2, "tendang", -11); e(36.15, "jaring", -10)
# tendangan 4
e(41.55, "tendang", -7); e(43.16, "jaring", -8)
# injak lumpur: hentakan = INJAK.daftar (0,4 dtk) ; makin pelan saat Raka bicara
for i in (0, 1, 2, 3, 6, 9): e(47.28 - 0.2 + (i + 0.86) * 0.4, f"lumpur{i % 3 + 1}", -6 if i < 4 else -15, 1 + 0.06 * (i % 4 - 1.5))
# FINAL
e(52.98, "guntur", -11, 0.9, 3.2); e(67.93, "peluit", -7)
for t, k in ((68.5, 1), (68.85, 2), (69.2, 3)): e(t, f"basah{k}", -10)
e(69.61, "tendang", 0, 0.9); e(72.45, "whoosh", -6, 0.85, 1.6)
e(74.05, "tepis", -2, 0.92); e(74.06, "tendang", -6, 1.25); e(74.6, "jatuh", -4, 0.85); e(74.62, "cipratan", -5); e(74.66, "lumpur3", -6)
for t, k, v in ((77.55, 1, -9), (77.72, 2, -9), (77.9, 3, -10), (78.05, 1, -11)): e(t, f"basah{k}", v, 1.1)   # tim menyerbu Bejo
e(79.5, "jatuh", -11, 1.1)
# detak jantung menuju tendangan terakhir: makin rapat, berhenti sesaat sebelum KETEPIS
def jantung(): t = T(0.4); u = np.maximum(0, t - 0.17); h = lambda x, f: np.exp(-16 * x) * np.minimum(1, x / 0.004) * (np.sin(2 * np.pi * f * x) + 0.45 * np.sin(4 * np.pi * f * x) + 0.2 * np.sin(6 * np.pi * f * x)); return mono(h(t, 62) + 0.7 * h(u, 54) * (t > 0.17))
B["jantung"] = jantung(); t = 60.2
while t < 73.4:
    if not 67.8 < t < 69.9: e(t, "jantung", np.interp(t, [60, 67, 70, 73.4], [-17, -10, -8, -4]))
    t += np.interp(t, [60, 73], [1.1, 0.72])
# terungkap
e(83.4, "swish2", -9); e(83.98, "ting", -10); e(85.08, "swish", -13); e(89.05, "pop", -10); e(91.93, "swish2", -12); e(94.5, "whoosh", -10, 1.1, 1.0); e(95.42, "tepis", -6)
# senja
e(96.15, "basah1", -14); e(96.65, "basah2", -14); e(99.95, "ting", -15, 1.15); e(102.5, "tepukKecil", -13, 1.0, 1.1)

# ---------- penonton: lapisan suasana (dB relatif VO), titik [detik, dB] ----------
def lapis(x, Q, hi, mulai=0.0):
    x = saring(x, 140, hi); n = int(1.0 * SR); k = len(x) - n; y = np.zeros((N + len(x), 2)); w = np.linspace(0, 1, n)[:, None] ** 0.5; z = x.copy(); z[:n] *= w; z[-n:] *= w[::-1]; i = -int(mulai * SR)
    while i < N: a = max(0, -i); y[max(0, i): i + len(z)] += z[a:]; i += k
    y = y[:N]; y /= np.sqrt((y ** 2).mean()); g = np.interp(np.arange(N) / SR, [q[0] for q in Q], [q[1] for q in Q]); return y * (10 ** ((VDB + g) / 20) * (g > -59))[:, None]
TR, TP = baca(M + "penonton-bola/teriak.ogg"), baca(M + "penonton-bola/tepuk_ramai.wav")[2 * SR: 30 * SR]; X = -60
RAME = lapis(TR, [[0, -19], [3.2, -21], [3.5, -12], [4.6, -20], [7.5, -22], [7.9, -32], [10.8, -32], [11.1, -20], [18.2, -21], [18.7, -13], [19.6, -19], [21.3, -19], [23.0, -23], [24.3, -23], [24.6, -15], [25.6, -23], [29.5, -25], [30.1, -22], [30.7, -34], [31.1, X], [36.9, X], [37.4, -27], [42.8, -26], [43.2, -14], [44.6, -22], [52.5, -24], [53.5, -30], [60.0, -35], [66.0, X], [74.0, X], [74.06, -7], [74.5, -11], [74.95, X], [76.9, X], [77.02, 0], [77.7, 0], [77.9, 5], [78.3, 3], [78.58, -15], [79.0, -24], [81.5, -30], [85.0, -32], [88.8, X], [95.8, X], [96.4, -25], [102.2, -25], [102.7, -17], [103.6, -28]], 2600)
TEPUK = lapis(TP, [[0, X], [76.92, X], [77.1, -5], [77.9, 0], [78.3, -2], [78.58, -18], [79.0, -27], [80.5, -26], [82.0, X], [95.8, X], [96.5, -27], [102.2, -27], [102.6, -18], [103.6, -30]], 7000, 3)
# ---------- dinamika: tenang -> tegang -> sepi -> meledak (VO digeser paling banyak 3,5 dB; musik lebih jauh) ----------
def kurva(Q): return 10 ** (np.interp(np.arange(N) / SR, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
VO = VO * kurva([[0, 0.5], [7.6, 0.5], [7.85, -2], [10.8, -2], [11.0, 0], [30.7, 0], [30.85, -2], [32.6, -2], [33.0, 0], [45.1, 0], [45.2, 1.5], [47.1, 1.5], [47.3, 0], [52.7, 0], [53.0, -1], [59.7, -1.5], [62.3, -2.5], [64.6, -3], [67.2, -3], [69.4, -2], [69.6, 0], [70.2, 0], [70.4, -3], [72.4, -3], [72.6, -1.5], [73.5, -1.5], [73.95, 3], [74.9, 3], [75.0, -2.5], [76.6, -2.5], [77.0, 3], [77.9, 3], [78.5, 1], [80.7, 1], [81.0, 0], [85.2, 0], [85.3, -1.5], [88.9, -1.5], [89.1, 0], [94.6, 0], [94.7, 1.5], [95.5, 1.5], [96.0, -1], [103.6, -1]])
# ---------- musik: ikut VO (duck lembut), lalu campur & master -15 LUFS ----------
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)   # ratakan: pukulan timpani tak menenggelamkan melodi
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same")); env = np.maximum.accumulate(env) * 0 + env
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]; MU *= 10 ** (np.interp(np.arange(N) / SR, [7.6, 8.0, 10.8, 11.2, 64.2, 64.6, 67.1, 67.5, 73.98, 74.04, 74.7, 75.0, 96.9, 97.2, 99.0, 99.3], [0, -2, -2, 0, 0, -6, -6, 0, 0, 5, 5, 0, 0, -2.5, -2.5, 0]) / 20)[:, None]
MU *= kurva([[0, 1], [5.2, 1], [7.8, 0], [52.7, 0], [56, -1], [60, -4], [66, -7], [68.2, -7], [69.5, -1], [69.9, -3], [70.4, -8], [72.5, -6], [73.4, -4], [73.6, -30], [74.02, -30], [74.04, 1], [76.9, 1], [76.96, 5], [78.3, 5], [78.6, -3], [80.7, -3], [81, 0], [103.6, 0]])
akhir = np.interp(np.arange(N) / SR, [0, 103.2, 103.6], [1, 1, 0])[:, None]; hening = kurva([[0, 0], [52.42, 0], [52.52, -28], [52.9, -28], [52.97, 0], [103.6, 0]])   # napas sebelum "Tendangan terakhir"
C = (VO + SF + (RAME + TEPUK + MU) * hening) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.82:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-kiper.m4a"], check=True)
# ---------- laporan: seberapa jauh latar di bawah VO saat orang bicara ----------
import json; L = SF + RAME + TEPUK + MU; r = []
for w, a, b, no, sp in json.load(open("vo/kata.json", encoding="utf8")): i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-kiper.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:10]])
wavfile.write("_sfx/musik_akhir.wav", SR, (MU * 32767).clip(-32767, 32767).astype(np.int16)); wavfile.write("_sfx/latar.wav", SR, (L * 32767 * 0.9).clip(-32767, 32767).astype(np.int16))
