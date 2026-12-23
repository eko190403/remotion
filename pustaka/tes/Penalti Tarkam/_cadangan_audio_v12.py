# AUDIO "PENALTI TARKAM" -> audio-penalti.m4a = VO (vo/vo_penalti_tarkam_v12_final.mp3) + musik (buat-musik-penalti.js) + penonton + ambien + SFX. Jalankan: python buat-audio-penalti.py
# Waktu SFX bola = deteksi gerak bola tiap frame (_bola-waktu.js -> _cek/bola_waktu.json); aksi lain = shot.t + detik aksi di adegan_penalti.js. SFX hemat: aksi penting saja, ±6 dB di bawah VO.
import os, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
KT = json.load(open("vo/kata.json", encoding="utf8")); W = lambda i: KT[i][1]; TS = json.load(open("vo/waktu_adegan.json")); S = lambda n: TS[n - 1]
SR = 44100; DUR = round(KT[-1][2] + 0.4, 3); N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(41)
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); return np.sqrt(np.convolve(m, np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-penalti.js"], check=True)
VO = baca("vo/vo_penalti_tarkam_v12_final.mp3"); VO = np.pad(VO, ((0, max(0, N - len(VO))), (0, 0)))[:N]
blok = np.sqrt((VO[: N // 2205 * 2205] ** 2).mean(1).reshape(-1, 2205).mean(1)); VDB = db(np.percentile(blok[blok > 0.02], 80)); print("VO bicara", round(VDB, 1), "dB")
# ---------- bunyi buatan ----------
def tendang(berat=1.0): t = T(0.35); f = np.cumsum(62 + 150 * np.exp(-38 * t)) / SR; return mono(np.exp(-13 * t) * np.sin(2 * np.pi * f) * berat + 0.6 * np.exp(-70 * t) * saring(R.normal(size=len(t)), 300, 2600))
def peluit(d=0.62):   # peluit biji
    t = T(d); g = 0.5 + 0.5 * np.sin(2 * np.pi * 38 * t); f = 2780 + 90 * g; ph = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.07)
    return mono(((np.sin(ph) + 0.35 * np.sin(1.118 * ph) + 0.12 * np.sin(2 * ph)) * (0.45 + 0.55 * g) + 0.12 * saring(R.normal(size=len(t)), 2000, 6000)) * e)
def jaring(): t = T(0.5); return mono(saring(R.normal(size=len(t)), 900, 5200) * np.minimum(1, t / 0.03) * np.exp(-9 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 27 * t)))
def tepuk(): t = T(0.18); return mono(saring(R.normal(size=len(t)), 700, 4500) * np.exp(-38 * t) + 0.4 * np.exp(-30 * t) * np.sin(2 * np.pi * 180 * t))
def notif(): t = T(0.45); return mono(sum((t >= d0) * np.exp(-10 * np.maximum(0, t - d0)) * np.sin(2 * np.pi * f * np.maximum(0, t - d0)) for d0, f in ((0, 1319), (0.1, 1976))))
def coret(d=0.35): t = T(d); return mono(saring(R.normal(size=len(t)), 1500, 6500) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)))   # pulpen di kertas
def kaching():
    t = T(0.8); y = np.zeros(len(t))
    for d0, f in ((0, 3520), (0.07, 4186), (0.13, 2637)): x = np.maximum(0, t - d0); y += (t >= d0) * np.exp(-9 * x) * (np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.4 * x))
    return mono(y + 0.5 * np.exp(-30 * t) * saring(R.normal(size=len(t)), 800, 5000))
def koin(): t = T(0.5); return mono(sum((t >= d0) * np.exp(-14 * np.maximum(0, t - d0)) * np.sin(2 * np.pi * f * np.maximum(0, t - d0)) for d0, f in ((0, 2350), (0.06, 2790), (0.11, 2100))) + 0.3 * np.exp(-40 * t) * saring(R.normal(size=len(t)), 300, 1500))
def denting(f=2093): t = T(0.9); return mono(sum(q * np.exp(-k * t) * np.sin(2 * np.pi * f * r * t) for r, q, k in ((1, 1, 6), (2.76, 0.5, 9), (5.4, 0.25, 14))))
def motor(d=2.7):   # motor matic lewat: dengung + doppler
    t = T(d); u = t / d; f = 92 * (1 + 0.06 * np.tanh((0.5 - u) * 6)); ph = 2 * np.pi * np.cumsum(f) / SR; amp = np.exp(-((u - 0.5) / 0.28) ** 2)
    y = (np.sign(np.sin(ph)) * 0.25 + np.sin(ph) + 0.5 * np.sin(2 * ph)) * amp; y = saring(y, 60, 1800) + 0.3 * amp * saring(R.normal(size=len(t)), 200, 1200); return np.stack([y * (1 - 0.6 * (u - 0.5)), y * (1 + 0.6 * (u - 0.5))], 1)
def jantung(): t = T(0.4); u = np.maximum(0, t - 0.17); h = lambda x, f: np.exp(-16 * x) * np.minimum(1, x / 0.004) * (np.sin(2 * np.pi * f * x) + 0.45 * np.sin(4 * np.pi * f * x) + 0.2 * np.sin(6 * np.pi * f * x)); return mono(h(t, 62) + 0.7 * h(u, 54) * (t > 0.17))
def pop(): t = T(0.25); return mono(np.exp(-30 * t) * np.sin(2 * np.pi * (500 + 900 * np.exp(-40 * t)) * t) + 0.4 * np.exp(-60 * t) * saring(R.normal(size=len(t)), 1000, 6000))
B = {"tendang": tendang(), "peluit": peluit(), "prit": peluit(0.3), "jaring": jaring(), "tepuk": tepuk(), "notif": notif(), "coret": coret(), "kaching": kaching(), "koin": koin(), "denting": denting(), "denting2": denting(2637), "motor": motor(), "jantung": jantung(), "pop": pop()}
for n, f in {"swish": "swishes-sound-pack/swishes/swish-3.wav", "swish2": "swishes-sound-pack/swishes/swish-9.wav", "whoosh": "air-whoosh/whoosh2_0.wav", "dada": "37-hitspunches/hits/hit05.mp3.flac", "jatuh": "75-cc0-breaking-falling-hit-sfx/bfh1_hit_02.ogg",
             "kertas": "100-cc0-sfx/paper_02.ogg", "kertas2": "100-cc0-sfx/paper_01.ogg", "kayu": "100-cc0-sfx-2/sfx100v2_wood_02.ogg", "kayuHit": "100-cc0-sfx-2/sfx100v2_wood_hit_01.ogg", "besi": "100-cc0-sfx-2/sfx100v2_metal_hit_01.ogg", "besi2": "100-cc0-sfx-2/sfx100v2_metal_hit_02.ogg",
             "buku": "100-cc0-sfx/slam_02.ogg", "ooo": "penonton-bola/ooo.ogg", "tepukKecil": "penonton-bola/tepuk_kecil.ogg"}.items(): B[n] = baca(M + f)
B["tawa"] = baca("../Pura-Pura Sakit Biar Nggak Kerja Bakti/_sfx_pura/tawaBesar.wav")
def rapat(x): m = np.abs(x).max(1); return x[np.argmax(m > 0.06 * m.max()):]
B = {n: rapat(x) for n, x in B.items()}
SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0, lp=None):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(0.15 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    if lp: x = saring(x, None, lp)
    x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); q = min(N, i + len(x)); SF[i:q] += x[: q - i]; EV.append((round(t, 2), n))
# DEMO 1 — penonton ngakak, kiper loncat duluan, gol pojok kiri
e(S(3) + 0.15, "tawa", -15, 1.05, 1.6, -0.2); e(S(9) + 0.35, "whoosh", -12, 1.1, 0.8); e(S(13) + 0.1, "whoosh", -12, 0.62, 1.2)
e(20.72, "tendang", -6); e(21.25, "jaring", -8); e(26.28, "tendang", -10, 1.1)
# DEMO 2 — latihan: tendangan lemah, pojok atas meleset, tangga bambu, lewat ban, tepuk Kurtowo
e(36.82, "tendang", -14, 1.25); e(38.52, "tendang", -11); e(39.62, "tendang", -12); e(S(26) + 0.05, "whoosh", -13, 1.2, 0.7)
e(46.62, "tendang", -7); e(47.15, "swish2", -12); e(47.28, "jaring", -10); e(48.15, "swish2", -14); e(48.28, "jaring", -12)
for k in range(2): e(48.75 + k * 0.32, "tepuk", -15)
# DEMO 3 — dompet isi daun, peluit parkir, amplop daftar, bagan dicoret, final: peluit, Lio gol, gemetar, KETANGKEP, buku ditutup, selebrasi
e(S(31) + 0.4, "kertas2", -16); e(S(32) + 0.15, "prit", -11); e(S(33) + 0.35, "kertas", -15)
e(57.52, "tendang", -7); e(58.12, "jaring", -9)
e(S(38) + 0.1, "peluit", -8); e(60.55, "tendang", -6); e(61.12, "jaring", -9)
e(63.22, "tendang", -8); e(63.58, "dada", -3, 0.92); e(S(45) + 1.5, "buku", -13); e(S(46) + 0.45, "whoosh", -14, 1.1, 0.8)
# DEMO 4 — notif viral, papan kardus, motor Bang Ronal lewat, gawang besi
for k, tt in enumerate((S(48) + 0.15, S(48) + 0.75)): e(tt, "notif", -17 + k * 2, 1 + k * 0.08)
e(S(49) + 0.1, "notif", -15, 1.12); e(S(51) + 0.5, "kayuHit", -14); e(S(53) + 0.3, "besi", -14)
# DEMO 5 — teman lewat ban, peluit final, kilas, 5 tendangan, JUARA, buku rekap, koin kas, kaching 4 juta, worth it, U-12 gol
e(88.95, "tendang", -9); e(89.38, "swish2", -14); e(S(56) + 0.1, "peluit", -9)
e(96.11, "tendang", -5); e(96.36, "jaring", -7)
e(97.5, "pop", -11); e(S(66) + 0.1, "tawa", -19, 1.0, 1.5, 0.2, 1800)
e(S(64) + 0.3, "coret", -17); e(S(68) + 0.85, "koin", -12); e(S(69) + 0.4, "coret", -17); e(S(72) + 0.3, "coret", -16, 0.8)
e(S(73) + 0.45, "kaching", -12); e(W(332) - 0.02, "denting2", -13); e(128.72, "tepukKecil", -17, 1.0, 0.8)

# ---------- penonton & ambien: lapisan dB relatif VO, titik [detik, dB] ----------
tt = np.arange(N) / SR; X = -60
def lapis(x, Q, lo, hi):
    x = saring(x, lo, hi); n = int(1.0 * SR); k = len(x) - n; y = np.zeros((N + len(x), 2)); w = np.linspace(0, 1, n)[:, None] ** 0.5; z = x.copy(); z[:n] *= w; z[-n:] *= w[::-1]; i = 0
    while i < N: y[i: i + len(z)] += z; i += k
    y = y[:N]; y /= np.sqrt((y ** 2).mean()); g = np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]); return y * (10 ** ((VDB + g) / 20) * (g > -59))[:, None]
def jendela(Q, f=0.15): return np.clip(sum(np.interp(tt, [a - f, a + f, b - f, b + f], [0, 1, 1, 0]) for a, b in Q), 0, 1)[:, None]
TR, TP = baca(M + "penonton-bola/teriak.ogg"), baca(M + "penonton-bola/tepuk_ramai.wav")[2 * SR: 30 * SR]
RAME = lapis(TR, [[0, -24], [S(3), -24], [S(3) + 0.3, -19], [S(4), -24], [S(10), -24], [S(10) + 0.2, -33], [S(11), -33], [S(11) + 0.2, -25], [S(13), -25], [S(13) + 0.2, -33], [20.7, -33], [20.78, -14], [21.6, -15], [22.6, -22], [S(20) - 0.2, -24], [S(20), X],
                  [S(35), X], [S(35) + 0.2, -23], [57.4, -26], [58.1, -26], [58.16, -14], [S(38), -22], [60.5, -32], [61.08, -32], [61.14, -13], [61.25, -20], [61.4, -36], [63.56, -36], [63.6, -10], [64.2, -13], [S(44) - 0.2, -20], [S(44), X], [S(46), X], [S(46) + 0.1, -19], [S(47) - 0.1, -21], [S(47), X],
                  [S(56), X], [S(56) + 0.2, -25], [S(58), -30], [95.6, -34], [96.3, -34], [96.38, -10], [96.8, -9], [97.5, -5], [98.6, -8], [S(62), -14], [S(63) - 0.15, -20], [S(63), X],
                  [S(75), X], [S(75) + 0.2, -28], [S(76), -30], [S(76) + 0.3, -42], [128.66, -42], [128.76, -22], [DUR, -24]], 140, 2600)
TEPUK = lapis(TP, [[0, X], [21.0, X], [21.1, -20], [22.5, -26], [22.8, X], [60.9, X], [61.14, -20], [61.25, X], [97.45, X], [97.6, -7], [99.0, -12], [S(62), -20], [S(63) - 0.15, -26], [S(63), X], [128.7, X], [128.8, -25], [DUR, -25]], 300, 7000)
HENING = (1 - 0.0 * tt)[:, None]
# jangkrik (teras sore / senja), burung (latihan, pasar, warung, kelas), keramaian pasar, angin halus
TERAS = [(S(44), S(46)), (S(63), S(66)), (S(69), S(75))]; LATIH = [(S(20), S(31)), (S(51), S(56))]; PAGI = [(S(31), S(35)), (S(47), S(51)), (S(67), S(69))]; PASAR = [(S(32), S(33))]
def rms1(x): return x / (np.sqrt((x ** 2).mean()) + 1e-9)
ME = np.zeros((N, 2)); jk = np.zeros(N + SR)
for a in np.arange(0, DUR, 0.29):
    for j in range(3): i = int((a + R.uniform(0, 0.02) + j * 0.045) * SR); m = int(0.03 * SR); x = np.arange(m) / SR; jk[i:i + m] += np.sin(np.pi * x / 0.03) * np.sin(2 * np.pi * 4400 * x) * R.uniform(0.5, 1)
jk = rms1(np.stack([jk[:N], np.roll(jk[:N], 900)], 1)); ME += jk * 10 ** ((VDB - 32) / 20) * jendela(TERAS)
bur = np.zeros(N + SR)
for a in R.uniform(0, DUR, 70):
    i = int(a * SR); m = int(0.11 * SR); x = np.arange(m) / SR; f0 = R.uniform(2800, 4200); bur[i:i + m] += np.sin(2 * np.pi * (f0 * x + 6000 * x * x)) * np.sin(np.pi * x / 0.11)
bur = rms1(mono(bur[:N])); ME += bur * 10 ** ((VDB - 37) / 20) * jendela(LATIH + PAGI)
angin = rms1(saring(R.normal(size=(N, 2)), 200, 900)); ME += angin * 10 ** ((VDB - 36) / 20) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * tt))[:, None]
ME += lapis(TR, [[0, -30], [DUR, -30]], 300, 1500) * jendela(PASAR)
# ---------- dinamika: sepi sebelum puncak, lepas di puncak ----------
def kurva(Q): return 10 ** (np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
VO = VO * kurva([[0, 0.5], [S(10), 0.5], [S(10) + 0.1, -1.5], [S(11), -1.5], [S(11) + 0.1, 0], [W(69), 1], [W(70), 0], [W(136), 1.5], [W(137) + 0.4, 0], [W(164), -1.5], [61.2, -3], [63.3, -3.5], [W(174), 3], [W(175) + 0.4, 0],
                  [W(176), -3], [W(188), -3], [W(189), 0], [W(203), 1.5], [W(205), 0], [W(243), -1], [95.6, -1.5], [97.4, 1.5], [W(270), 3], [W(273), 0], [W(291), -2], [W(295), -3], [W(300), -3], [W(301), 0], [W(311), 1.5], [W(312), 0], [W(332), 3], [W(334) + 0.3, 0.5],
                  [W(335), -2.5], [W(345), -3.5], [W(349), -2.5], [DUR, -2.5]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same"))
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]
MU *= kurva([[0, 1], [S(10), 1], [S(10) + 0.1, -2], [20.7, -2], [20.72, 2], [21.6, 0], [W(69) - 0.05, 0], [W(69), 2], [W(70), 0], [47.2, 0], [47.22, 2.5], [48.6, 0], [W(164), -1], [61.05, -3], [61.12, 1.5], [61.2, -2], [62.4, -4], [63.15, -8],
              [63.3, -40], [63.56, -40], [63.58, 3], [W(175) + 0.4, 0], [W(176), -6], [W(188), -6], [W(189), -1], [W(203) - 0.05, -1], [W(203), 2], [W(205), 0], [W(243), -1], [95.9, -2], [96.0, -40], [96.34, -40], [96.36, 2], [97.45, 2], [97.5, 5], [99.0, 4], [W(273), 0],
              [W(291), -4], [W(295), -5], [W(301) - 0.1, -5], [W(301), 0], [W(311) - 0.05, 0], [W(311), 2.5], [W(312), 0], [W(332) - 0.05, 0], [W(332), 4.5], [W(335), -1], [W(335) + 0.3, -5], [W(345), -7], [W(349), -3], [DUR, -2]])
akhir = np.interp(tt, [0, DUR - 0.25, DUR], [1, 1, 0])[:, None]; C = (VO + SF + ME + (RAME + TEPUK) * HENING + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.7:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-penalti.m4a"], check=True)
L = SF + ME + RAME + TEPUK + MU; r = []
for w, a, b in KT: i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-penalti.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:10]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-penalti.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-300:])
if os.environ.get("RINCI"):
    for q, w, a in r[:6]:
        i = int(a * SR); j = i + int(0.15 * SR); print("  rinci", w, a, {n: round(db(np.sqrt((Xx[i:j] ** 2).mean())), 1) for n, Xx in (("VO", VO), ("SFX", SF), ("ambien", ME), ("rame", RAME + TEPUK), ("musik", MU))}, [ev for ev in EV if a - 1 < ev[0] <= a + 0.3])
