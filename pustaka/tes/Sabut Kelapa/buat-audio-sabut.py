# AUDIO "SABUT KELAPA" -> audio-sabut.m4a = VO (vo/vo_final.mp3) + musik (buat-musik-sabut.js) + SFX + ambien. Diturunkan dari Mangga Muda/buat-audio-mangga.py.
import os, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
s0 = open("kata-sabut.js", encoding="utf8").read(); KT = json.loads(s0[s0.index("=") + 1:].strip().rstrip(";")); W = lambda i: KT[i][1]
TM = [0.0, 2.0, 3.9, 5.7, 7.7, 10.0, 11.9, 14.7, 16.8, 17.8, 19.2, 21.6, 23.6, 25.9, 27.7, 29.5, 31.5, 33.7, 35.9, 37.4, 39.0, 41.2, 42.1, 44.2, 45.5, 48.0, 49.2, 51.0, 52.4, 55.2, 56.2, 58.5, 59.8, 63.4, 65.0, 66.1, 68.7, 71.9, 74.5, 77.1, 79.5, 80.3, 81.9, 83.2, 85.2, 87.7, 88.9, 90.5, 93.4, 96.1, 98.2, 100.9, 102.9, 106.5, 109.4, 111.5, 112.8, 114.6]
S = lambda n: TM[n - 1]
SR = 44100; DUR = 117.5; N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(37)
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); return np.sqrt(np.convolve(m, np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-sabut.js"], check=True)
VO = baca("vo/vo_final.mp3"); VO = np.pad(VO, ((0, max(0, N - len(VO))), (0, 0)))[:N]
blok = np.sqrt((VO[: N // 2205 * 2205] ** 2).mean(1).reshape(-1, 2205).mean(1)); VDB = db(np.percentile(blok[blok > 0.02], 80)); print("VO bicara", round(VDB, 1), "dB")
# ---------- bunyi buatan (yang tak ada di bank CC0) ----------
def gemuruh(d=1.3):   # keranjang mangga muda ditumpahkan ke lubang: banyak buah keras berjatuhan saling bentur
    n = int(d * SR); y = np.zeros(n + 6000)
    for a in np.sort(R.beta(1.4, 2.6, 70)): i = int(a * n * 0.85); m = int(R.uniform(1500, 4000)); x = np.arange(m) / SR; f = R.uniform(140, 420); y[i:i + m] += R.uniform(0.3, 1) * np.exp(-x * R.uniform(35, 70)) * (np.sin(2 * np.pi * f * x) + 0.5 * saring(R.normal(size=m), 300, 2500))
    return mono(saring(y[:n], 70, 4000))
def cicit(): t = T(0.32); f = 2600 + 900 * np.sin(2 * np.pi * 9 * t); return mono(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.32) ** 2 * 0.8)   # Bandi menirukan tikus
def dengung(d=1.1, f=330):   # lalat buah: dengung tipis naik-turun, berpindah kiri-kanan
    t = T(d); fr = f * (1 + 0.06 * np.sin(2 * np.pi * 11 * t) + 0.03 * np.sin(2 * np.pi * 2.7 * t)); ph = 2 * np.pi * np.cumsum(fr) / SR; y = sum(np.sin(k * ph) / k for k in range(1, 7))
    y = saring(y, 250, 4000) * np.sin(np.pi * t / d) ** 1.5; return np.stack([y * (1 - t / d * 0.7), y * (0.3 + t / d * 0.7)], 1)
def tetes():   # tiga tetes cairan jatuh ke kapas
    t = T(1.2); y = np.zeros(len(t))
    for d0 in (0.0, 0.38, 0.76): x = np.maximum(0, t - d0); y += (t >= d0) * np.exp(-30 * x) * np.sin(2 * np.pi * (900 + 1400 * np.exp(-40 * x)) * x)
    return mono(y)
def tusuk(): t = T(0.22); return mono(saring(R.normal(size=len(t)), 1500, 8000) * np.exp(-26 * t) + 0.5 * np.exp(-35 * t) * np.sin(2 * np.pi * 620 * t))   # pisau menembus botol plastik
def koin(): t = T(0.9); return mono(sum((t >= d0) * np.exp(-8 * np.maximum(0, t - d0)) * (np.sin(2 * np.pi * f * np.maximum(0, t - d0)) + 0.4 * np.sin(2 * np.pi * f * 2.7 * np.maximum(0, t - d0))) for d0, f in ((0, 3300), (0.11, 3100), (0.2, 3500))))
def bip(): t = T(0.16); return mono(np.sin(2 * np.pi * 2350 * t) * np.minimum(1, t / 0.005) * np.minimum(1, (0.16 - t) / 0.02))   # pemindai kasir
def denting(f=2217): t = T(0.9); return mono(sum(q * np.exp(-k * t) * np.sin(2 * np.pi * f * r * t) for r, q, k in ((1, 1, 6), (2.76, 0.5, 9), (5.4, 0.25, 14))))
def kaching():
    t = T(0.8); y = np.zeros(len(t))
    for d0, f in ((0, 3520), (0.07, 4186), (0.13, 2637)): x = np.maximum(0, t - d0); y += (t >= d0) * np.exp(-9 * x) * (np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.4 * x))
    return mono(y + 0.5 * np.exp(-30 * t) * saring(R.normal(size=len(t)), 800, 5000))
def dentum(): t = T(1.2); return mono(np.exp(-3.5 * t) * np.sin(2 * np.pi * (46 * t + 2.4 * (1 - np.exp(-16 * t)))) + 0.4 * np.exp(-22 * t) * saring(R.normal(size=len(t)), 60, 900))
def belah(): t = T(0.35); return mono(saring(R.normal(size=len(t)), 900, 6000) * np.exp(-25 * t) + 0.5 * np.exp(-22 * t) * np.sin(2 * np.pi * (220 * t + 1.2 * (1 - np.exp(-40 * t)))))   # pisau membelah mangga
B = {"gemuruh": gemuruh(), "cicit": cicit(), "lalat": dengung(), "lalat2": dengung(0.8, 380), "tetes": tetes(), "tusuk": tusuk(), "koin": koin(), "bip": bip(),
     "denting": denting(), "denting2": denting(2793), "kaching": kaching(), "dentum": dentum(), "belah": belah()}
for n, f in {"batu": "100-cc0-sfx-2/sfx100v2_stones_02.ogg", "guntur": "100-cc0-sfx-2/sfx100v2_thunder_01.ogg", "plop": "100-cc0-sfx/plop_01.ogg", "plop2": "100-cc0-sfx/plop_02.ogg",
             "cipr": "40-cc0-water-splash-slime-sfx/splash_07.ogg", "swish": "100-cc0-sfx-2/sfx100v2_air_01.ogg", "kertas": "100-cc0-sfx/paper_02.ogg", "kertas2": "100-cc0-sfx/paper_01.ogg",
             "pegas": "100-cc0-sfx/spring_02.ogg", "kayu": "100-cc0-sfx-2/sfx100v2_wood_hit_01.ogg", "kayu2": "100-cc0-sfx/wooden_02.ogg", "anak": "100-cc0-sfx-2/sfx100v2_footstep_wood_01.ogg",
             "anak2": "100-cc0-sfx-2/sfx100v2_footstep_wood_02.ogg", "ooo": "penonton-bola/ooo.ogg", "tepukRamai": "penonton-bola/tepuk_kecil.ogg"}.items(): B[n] = baca(M + f)
B["paku"] = baca(M + "100-cc0-sfx/metal_01.ogg"); B["gesek"] = np.pad(mono(saring(R.normal(size=int(1.9 * SR)), 700, 4500) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * T(1.9)))), ((0, 0), (0, 0))); q = laju(B["denting2"], 1.1); B["bel"] = np.concatenate([q[:9000], q[:20000]])
def rapat(x): m = np.abs(x).max(1); return x[np.argmax(m > 0.06 * m.max()):]
B = {n: rapat(x) for n, x in B.items()}
SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(0.2 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); q = min(N, i + len(x)); SF[i:q] += x[: q - i]; EV.append((round(t, 2), n))
# SFX: hanya aksi penting; S(n) = awal adegan n, W(i) = kata
e(S(2) + 0.2, "batu", -16, 0.8, 1.2); e(S(8) + 0.5, "cipr", -17)
for q in (0.25, 0.7): e(S(9) + q, "kayu", -14)
e(W(69) - 0.02, "denting", -15)
for q in (0.3, 0.9, 1.5): e(S(16) + q, "kayu", -16, 0.9)
for q in (0.2, 0.55, 0.9): e(S(19) + q, "paku", -15)
e(S(21) + 0.1, "gesek", -16, 1.0, 1.9); e(S(23) + 0.5, "cipr", -19, 1.2); e(W(127) - 0.02, "denting2", -13); e(W(135) - 0.05, "kaching", -15)
e(W(158) - 0.03, "dentum", -12); e(W(173) - 0.15, "swish", -14); e(W(173) - 0.02, "denting2", -12); e(S(39) + 0.4, "tetes", -15); e(S(40) + 0.3, "cipr", -18, 1.2)
e(S(42) + 0.5, "kertas", -16); e(W(217), "ooo", -16, 1.25, 1.2); e(S(48) + 0.4, "kertas2", -15); e(W(245) - 0.05, "kaching", -13); e(W(259) - 0.05, "kaching", -12); e(W(277) - 0.05, "kaching", -12)
e(S(56) + 0.1, "bel", -15); e(W(299) - 0.05, "denting", -13)
# ---------- ambien (ikut lokasi per shot) ----------
tt = np.arange(N) / SR
def jendela(Q, f=0.15): return np.clip(sum(np.interp(tt, [a - f, a + f, b - f, b + f], [0, 1, 1, 0]) for a, b in Q), 0, 1)[:, None]
def rms1(x): return x / (np.sqrt((x ** 2).mean()) + 1e-9)
def ulang(x): return np.tile(x, (int(N / len(x)) + 1, 1))[:N]
HUJAN = [(S(35), S(36))]; PENJELAS = []; TOKO = []; SEPI = []
MALAM = [(S(25), S(26)), (S(31), S(35))]; RAMAI = [(S(28), S(30)), (S(43), S(45)), (S(46), S(48))]
ME = np.zeros((N, 2))
hj = rms1(saring(R.normal(size=(N, 2)), 900, 7000)); ME += hj * 10 ** ((VDB - 21) / 20) * jendela(HUJAN)
jk = np.zeros(N + SR)   # jangkrik malam teras
for a in np.arange(0, DUR, 0.29):
    for j in range(3): i = int((a + R.uniform(0, 0.02) + j * 0.045) * SR); m = int(0.03 * SR); x = np.arange(m) / SR; jk[i:i + m] += np.sin(np.pi * x / 0.03) * np.sin(2 * np.pi * 4400 * x) * R.uniform(0.5, 1)
jk = rms1(np.stack([jk[:N], np.roll(jk[:N], 900)], 1)); ME += jk * 10 ** ((VDB - 31) / 20) * jendela(MALAM)
dg = rms1(mono(saring(np.sin(2 * np.pi * 100 * tt) + 0.5 * np.sin(2 * np.pi * 200 * tt) + 0.3 * R.normal(size=N), 60, 1200))); ME += dg * 10 ** ((VDB - 36) / 20) * 0   # dengung lampu/AC minimarket
LUAR = 1 - jendela(HUJAN + MALAM)
angin = rms1(saring(R.normal(size=(N, 2)), 200, 900)); ME += angin * 10 ** ((VDB - 35) / 20) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * tt))[:, None] * LUAR
bur = np.zeros(N + SR)   # kicau burung kebun
for a in R.uniform(0, DUR, 55):
    i = int(a * SR); m = int(0.11 * SR); x = np.arange(m) / SR; f0 = R.uniform(2800, 4200); bur[i:i + m] += np.sin(2 * np.pi * (f0 * x + 6000 * x * x)) * np.sin(np.pi * x / 0.11)
bur = rms1(mono(bur[:N])); ME += bur * 10 ** ((VDB - 38) / 20) * LUAR
ramai = rms1(saring(ulang(baca(M + "penonton-bola/ooo.ogg")), 300, 3000)); ME += ramai * 10 ** ((VDB - 34) / 20) * jendela(RAMAI)
# ---------- musik: rata, ±9,5 dB di bawah VO; aksen kecil hanya di puncak ----------
def kurva(Q): return 10 ** (np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=11,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
wavfile.write("_sfx/v.wav", SR, (VO / np.abs(VO).max() * 0.9 * 32767).astype(np.int16)); LV = lufs("_sfx/v.wav") + db(np.abs(VO).max() / 0.9)
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((LV - 9.5 - lufs("_sfx/m.wav")) / 20)
env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same")); duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same"))
MU *= 10 ** (np.interp(duk, [0, 1], [2.0, -1.5]) / 20)[:, None]   # sela bicara musik sedikit naik
P = lambda i, a=1.5: [[W(i) - 0.15, 0], [W(i), a], [W(i) + 0.9, 0]]
Q = [[0, 0]] + sum((P(i) for i in (103, 127, 173, 217, 245, 259, 277, 299)), []) + [[W(157), 0], [W(158), -2], [W(160), -2], [W(161), 0], [DUR, 0]]
MU *= kurva(sorted(Q))
akhir = np.interp(tt, [0, DUR - 0.3, DUR], [1, 1, 0])[:, None]; C = (VO + SF + ME + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -14 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.8:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-sabut.m4a"], check=True)
L = SF + ME + MU; r = []
for w, a, b, *_ in KT: i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:8]])
print("VO", round(LV, 1), "LUFS | musik", round(lufs("_sfx/m.wav") + db(np.abs(MU).max() / 0.9), 1), "LUFS")
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-sabut.m4a", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-520:])
