# AUDIO "JANGAN RUSH" -> audio-rush.m4a = VO (vo/vo_susun.wav) + musik (buat-musik-rush.js) + SFX + ambien. Jalankan: python buat-audio-rush.py
# Cadangan VO saja: vo/audio-vo-saja.m4a. v = dB relatif VO (RMS puncak 50 ms). SFX hemat: hanya aksi penting.
import os, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
SR, DUR = 44100, 113.55; N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(11)
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); return np.sqrt(np.convolve(m, np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-rush.js"], check=True)
VO = baca("vo/vo_susun.wav"); VO = np.pad(VO, ((0, max(0, N - len(VO))), (0, 0)))[:N]
blok = np.sqrt((VO[: N // 2205 * 2205] ** 2).mean(1).reshape(-1, 2205).mean(1)); VDB = db(np.percentile(blok[blok > 0.02], 80)); print("VO bicara", round(VDB, 1), "dB")
KT = json.load(open("vo/kata.json", encoding="utf8"))
def wk(kata, sesudah=0):   # waktu mulai kata (awalan), sesudah detik tertentu
    for q in KT:
        if q[1] >= sesudah - 0.01 and re.sub(r"[^a-z0-9-]", "", q[0].lower()).startswith(kata): return q[1]
    raise SystemExit("kata tak ada: " + kata)
# ---------- bunyi buatan ----------
def kerikil(d, rapat, keras=1.0):
    n = int(d * SR); y = np.zeros(n + 4000)
    for a in R.uniform(0, 1, int(d * rapat)): i = int(a * n); m = int(R.uniform(250, 1200)); x = np.arange(m) / SR; y[i:i + m] += R.uniform(0.2, 1) * np.exp(-x * R.uniform(150, 400)) * (np.sin(2 * np.pi * R.uniform(1500, 4500) * x) + 0.8 * R.normal(size=m))
    y = y[:n]; t = np.arange(n) / SR; y = saring(y, 600, 8000) + 0.1 * keras * saring(R.normal(size=n), 300, 2000); return mono(y * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / (0.3 * d)))
def gesek(d=0.32):   # satu tarikan amplas
    t = T(d); return mono(saring(R.normal(size=len(t)), 1400, 7000) * np.sin(np.pi * t / d) ** 0.8 * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * t)))
def retak(): t = T(0.55); y = saring(R.normal(size=len(t)), 500, 6000) * np.exp(-10 * t); m = np.zeros(len(t)); [m.__setitem__(slice(int(x * SR), int(x * SR) + 400), 1) for x in R.uniform(0, 0.3, 16)]; return mono(y * (0.25 + m))
def kres(): t = T(0.16); return mono(saring(R.normal(size=len(t)), 1800, 9000) * (np.exp(-60 * t) + 0.9 * np.exp(-90 * np.maximum(0, t - 0.06)) * (t > 0.06)) + 0.3 * np.exp(-45 * t) * np.sin(2 * np.pi * 3100 * t))
def denting(f=2093): t = T(0.9); return mono(sum(q * np.exp(-k * t) * np.sin(2 * np.pi * f * r * t) for r, q, k in ((1, 1, 6), (2.76, 0.5, 9), (5.4, 0.25, 14))))
def kaching():   # dua koin berdenting + laci kasir
    t = T(0.8); y = np.zeros(len(t))
    for d0, f in ((0, 3520), (0.07, 4186), (0.13, 2637)):
        x = np.maximum(0, t - d0); y += (t >= d0) * np.exp(-9 * x) * (np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.4 * x))
    return mono(y + 0.5 * np.exp(-30 * t) * saring(R.normal(size=len(t)), 800, 5000))
def dentum(): t = T(1.2); return mono(np.exp(-3.5 * t) * np.sin(2 * np.pi * (46 * t + 2.4 * (1 - np.exp(-16 * t)))) + 0.4 * np.exp(-22 * t) * saring(R.normal(size=len(t)), 60, 900))
def tepuk(): t = T(0.18); return mono(saring(R.normal(size=len(t)), 700, 4500) * np.exp(-38 * t) + 0.4 * np.exp(-30 * t) * np.sin(2 * np.pi * 180 * t))
def desis(d):   # minyak goreng: desis + letupan kecil
    n = int(d * SR); t = np.arange(n) / SR; y = saring(R.normal(size=n), 2500, 11000) * (0.6 + 0.4 * saring(R.normal(size=n), None, 6) * 8)
    for a in R.uniform(0, d, int(d * 22)): i = int(a * SR); m = 300; y[i:i + m] += R.uniform(1, 3) * np.exp(-np.arange(len(y[i:i + m])) / 40) * R.normal(size=len(y[i:i + m]))
    return mono(y * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3))
def dengung(d):   # lalat (bau busuk)
    t = T(d); f = 210 + 25 * np.sin(2 * np.pi * 1.3 * t) + 12 * np.sin(2 * np.pi * 3.7 * t); ph = np.cumsum(f) / SR; y = np.sign(np.sin(2 * np.pi * ph)) * 0.5 + np.sin(4 * np.pi * ph) * 0.3
    return np.stack([y * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t)), y * (0.6 - 0.4 * np.sin(2 * np.pi * 0.9 * t))], 1) * np.minimum(1, np.minimum(t / 0.3, (d - t) / 0.4))[:, None]
def notif(): t = T(0.45); return mono(sum((t >= d0) * np.exp(-10 * np.maximum(0, t - d0)) * np.sin(2 * np.pi * f * np.maximum(0, t - d0)) for d0, f in ((0, 1319), (0.1, 1976))))
B = {"gesek": gesek(), "kerok": gesek(0.45), "retak": retak(), "kres": kres(), "denting": denting(), "kaching": kaching(), "dentum": dentum(), "tepuk": tepuk(), "garam": kerikil(1.1, 260, 0.6), "desis": desis(2.6), "lalat": dengung(2.3), "notif": notif()}
for n, f in {"swish": "swishes-sound-pack/swishes/swish-3.wav", "swish2": "swishes-sound-pack/swishes/swish-9.wav", "kertas": "100-cc0-sfx/paper_02.ogg", "kertas2": "100-cc0-sfx/paper_01.ogg", "kayu": "100-cc0-sfx-2/sfx100v2_wood_hit_01.ogg", "kayu2": "100-cc0-sfx/wooden_02.ogg", "hantam": "75-cc0-breaking-falling-hit-sfx/bfh1_hit_02.ogg", "klik": "100-cc0-sfx/switch_01.ogg", "plop": "100-cc0-sfx/plop_01.ogg", "ooo": "penonton-bola/ooo.ogg", "tepukRamai": "penonton-bola/tepuk_kecil.ogg", "roda": "30-cc0-sfx-loops/rolling.ogg", "didih": "30-cc0-sfx-loops/water_boiling.ogg"}.items(): B[n] = baca(M + f)
B["tawa"] = baca("../Pura-Pura Sakit Biar Nggak Kerja Bakti/_sfx_pura/tawaBesar.wav")
def rapat(x): m = np.abs(x).max(1); return x[np.argmax(m > 0.06 * m.max()):]
B = {n: rapat(x) for n, x in B.items()}
SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(0.2 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); q = min(N, i + len(x)); SF[i:q] += x[: q - i]; EV.append((round(t, 2), n))
# 01–03 jual HP, krat seribu, amplas satu-satu
e(wk("jual") + 0.15, "kaching", -12); e(2.05, "kayu", -9, 0.85); [e(3.45 + k * 0.4, "gesek", -15 - (k % 2) * 2, 1 + 0.05 * (k % 2)) for k in range(3)]
# 04–05 Broto ketawa
e(wk("ketawa") + 0.25, "tawa", -14, 1.0, 1.3)
# 07 garam dituang, 13 ember ditutup
e(13.7, "garam", -12); e(27.6, "plop", -12, 0.7)
# 15 bau busuk (lalat), 17a KREK, 17b tepuk jidat
e(32.4, "lalat", -21); e(36.52 + 0.5, "retak", -6); e(36.52 + 0.55, "hantam", -12, 1.3); e(wk("issue") - 0.05, "tepuk", -9)
# 18 kerok adonan (malam), 20 senter diklik, 21 garis terang, 22 dibuang
e(39.4, "kerok", -12); e(43.45, "klik", -10); e(wk("terang") - 0.05, "denting", -11); e(wk("dibuang") + 0.05, "plop", -11, 0.85)
# 25b rebus, 26 dibelah, 27 ngumpul, 28b tepuk tangan
e(55.3, "didih", -17, 1.0, 1.5); e(wk("dibelah") + 0.2, "kres", -8); e(wk("ngumpul") - 0.2, "ooo", -11, 1.0, 1.6); e(wk("minyaknya") + 0.35, "tepukRamai", -12, 1.0, 1.9)
# 29a dorong gerobak, 31 KREK, 32b hitungan
e(62.3, "roda", -20, 1.0, 2.5); e(67.34 + 0.5, "retak", -7); e(70.35, "kertas", -12)
# 34a rugi, 34b tutup buku
e(wk("rugi", 74) - 0.05, "dentum", -9); e(75.25, "kayu2", -14, 1.1)
# 35 belah telur pecah, 36a plot twist, 37 dihancurin & dimasak, 38 goreng
e(76.3, "kres", -9); e(wk("twist") - 0.25, "swish", -12); e(wk("dihancurin") + 0.1, "kres", -11, 0.8); e(80.6, "desis", -15); e(82.4, "desis", -16, 1.05)
# 39 diantre, 40b drone, 42 Broto antre
e(86.95, "swish2", -14)
# 43 buku dibuka, 44/47 uang, 48a dicoret, 48b cuan
e(92.2, "kertas2", -11); e(wk("juta", 96) - 0.05, "kaching", -9); e(wk("juta", 102) - 0.05, "kaching", -9); e(wk("dipotong") + 0.1, "kertas", -13)
e(wk("juta", 106) - 0.05, "kaching", -10); e(wk("cuan") - 0.02, "dentum", -13)
# 49 HP dibeli lagi, 50b toko online
e(108.0, "swish", -14); e(111.55, "notif", -11)

# ---------- ambien: siang angin tipis + burung; malam jangkrik; pasar ramai tipis ----------
tt = np.arange(N) / SR
def jendela(Q): return np.clip(sum(np.interp(tt, [a - 0.15, a + 0.15, b - 0.15, b + 0.15], [0, 1, 1, 0]) for a, b in Q), 0, 1)[:, None]
MALAM = [(38.79, 48.24), (50.79, 54.81), (68.9, 75.8), (92.04, 107.93)]
jk = np.zeros(N)
for a in np.arange(0, DUR, 0.29):   # jangkrik: semburan 4.4 kHz berulang
    for j in range(3): i = int((a + R.uniform(0, 0.02) + j * 0.045) * SR); m = int(0.03 * SR); x = np.arange(m) / SR; jk[i:i + m] += np.sin(np.pi * x / 0.03) * np.sin(2 * np.pi * 4400 * x) * R.uniform(0.5, 1)
jk = np.stack([jk, np.roll(jk, 900)], 1); jk /= np.sqrt((jk ** 2).mean())
ME = jk * 10 ** ((VDB - 31) / 20) * jendela(MALAM)
angin = saring(R.normal(size=(N, 2)), 200, 900); angin /= np.sqrt((angin ** 2).mean()); ME += angin * 10 ** ((VDB - 34) / 20) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * tt))[:, None] * (1 - jendela(MALAM))
bur = np.zeros(N)
for a in R.uniform(0, DUR, 40):
    i = int(a * SR); m = int(0.11 * SR); x = np.arange(m) / SR; f0 = R.uniform(2800, 4200); bur[i:i + m] += np.sin(2 * np.pi * (f0 * x + 6000 * x * x)) * np.sin(np.pi * x / 0.11)
bur = mono(bur[:N]); bur /= np.sqrt((bur ** 2).mean()) + 1e-9; ME += bur * 10 ** ((VDB - 38) / 20) * (1 - jendela(MALAM + [(31.6, 36.5), (72.4, 77.4)]))
ramai = baca(M + "penonton-bola/ooo.ogg"); ramai = saring(np.tile(ramai, (int(N / len(ramai)) + 1, 1))[:N], 250, 2500); ramai /= np.sqrt((ramai ** 2).mean())
ME += ramai * 10 ** ((VDB - 36) / 20) * jendela([(64.98, 67.3), (83.27, 85.2), (90.01, 92.0)])
# ---------- dinamika: sepi sebelum puncak, lepas di puncak ----------
def kurva(Q): return 10 ** (np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
VO = VO * kurva([[0, 1], [4.7, 0.5], [10.2, 0.5], [10.4, 0], [31.5, 0], [31.7, -1.5], [36.4, -2], [36.6, 0], [38.7, 0], [38.9, -2], [48.2, -1], [50.7, -1.5], [56.7, -1.5], [57, 0], [59, 1], [62, 0.5], [67.8, 0], [72.3, -2.5], [75.7, -3], [77.3, -3], [77.5, 1], [85, 0.5], [92, 0], [103, 1], [104, -1], [106.9, -1], [107.1, 2], [108, 0.5], [113.55, 0.5]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same"))
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]
k1, k2 = 36.52 + 0.45, 67.34 + 0.45   # KREK: musik putus sesaat
MU *= kurva([[0, 1], [10.2, 1], [10.4, 0], [31.5, 0], [31.7, -1.5], [k1 - 0.05, -2], [k1, -40], [37.9, -40], [38.0, -3], [38.7, -3], [43.1, -3], [43.3, -1], [48.3, 0], [50.7, -2], [56.7, -2], [57, -1], [59.0, 1.5], [62, 1], [67.2, 0.5], [k2 - 0.05, 0], [k2, -40], [k2 + 0.5, -40], [68.0, -2], [72.3, -3], [72.5, -9], [75.7, -12], [77.4, -40], [77.44, 1.5], [78.2, 2.5], [85, 1], [92, -1], [96, 0], [103.4, 1], [104, -2], [107.0, -2], [107.08, 1], [107.9, 1], [108.0, 3.5], [109.5, 1], [113.55, 1]])
akhir = np.interp(tt, [0, 113.3, 113.55], [1, 1, 0])[:, None]; C = (VO + SF + ME + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.7:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-rush.m4a"], check=True)
L = SF + ME + MU; r = []
for w, a, b, no, sp in KT: i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-rush.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:12]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-rush.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-420:])
