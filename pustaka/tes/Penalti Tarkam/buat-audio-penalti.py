# AUDIO "PENALTI TARKAM" v13 -> audio-penalti.m4a = VO (vo/vo_penalti_tarkam_v13_final.mp3) + musik (buat-musik-penalti.js) + penonton + ambien + SFX. Jalankan: python buat-audio-penalti.py
# Waktu SFX bola = deteksi gerak bola tiap frame (_bola-waktu.js -> _cek/bola_waktu.json); aksi lain = shot.t + detik aksi di adegan_penalti.js. SFX hemat: aksi penting saja, ±6 dB di bawah VO.
import os, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
KT = json.load(open("vo/kata_v13.json", encoding="utf8")); W = lambda i: KT[i][1]; TS = json.load(open("vo/waktu_adegan_v13.json")); S = lambda n: TS[n - 1]
SR = 44100; DUR = round(KT[-1][2] + 0.4, 3); N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(41)
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); return np.sqrt(np.convolve(m, np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-penalti.js"], check=True)
VO = baca("vo/vo_penalti_tarkam_v13_final.mp3"); VO = np.pad(VO, ((0, max(0, N - len(VO))), (0, 0)))[:N]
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
def lenguh(d=1.1):   # sapi melenguh: dengung harmonik rendah turun + formant "ooo"
    t = T(d); f = 125 - 30 * t / d + 6 * np.sin(2 * np.pi * 5 * t); ph = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, t / 0.12) * np.minimum(1, (d - t) / 0.3)
    y = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 12)); return mono(saring(y, 90, 900) * e + 0.05 * saring(R.normal(size=len(t)), 200, 800) * e)
def dentum(): t = T(0.7); f = 38 + 70 * np.exp(-9 * t); ph = 2 * np.pi * np.cumsum(f) / SR; return mono(np.exp(-6 * t) * np.minimum(1, t / 0.003) * np.sin(ph) + 0.25 * np.exp(-50 * t) * saring(R.normal(size=len(t)), 60, 400))
def pop(): t = T(0.25); return mono(np.exp(-30 * t) * np.sin(2 * np.pi * (500 + 900 * np.exp(-40 * t)) * t) + 0.4 * np.exp(-60 * t) * saring(R.normal(size=len(t)), 1000, 6000))
B = {"lenguh": lenguh(), "tendang": tendang(), "peluit": peluit(), "prit": peluit(0.3), "jaring": jaring(), "tepuk": tepuk(), "notif": notif(), "coret": coret(), "kaching": kaching(), "koin": koin(), "denting": denting(), "denting2": denting(2637), "motor": motor(), "jantung": jantung(), "pop": pop(), "dentum": dentum()}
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
# DEMO 1 — penonton ngakak, kiper loncat duluan, gol pojok kiri, kaki tanpa jeda
e(S(3) + 0.15, "tawa", -15, 1.05, 1.6, -0.2); e(S(9) + 0.35, "whoosh", -12, 1.1, 0.8); e(S(13) + 0.1, "whoosh", -12, 0.62, 1.2)
e(22.95, "tendang", -6); e(23.68, "jaring", -8); e(30.57, "tendang", -10, 1.1)
# DEMO 2 — latihan: tendangan lemah, pojok atas meleset, tangga bambu, lewat ban, tepuk Kurtowo
e(40.67, "tendang", -14, 1.25); e(42.7, "tendang", -11); e(43.8, "tendang", -12); e(S(26) + 0.5, "whoosh", -17, 1.2, 0.5)
e(51.86, "tendang", -7); e(52.4, "swish2", -12); e(53.88, "swish2", -12); e(54.0, "jaring", -10)
e(54.25, "tepuk", -15)
# DEMO 3 — peluit adu penalti, HP diputar ulang & diketuk, dua gol kilat, Ronal melompat, SIUUU mendarat
e(S(32) + 0.05, "peluit", -8)
e(S(35) + 0.45, "pop", -19, 1.6)
e(65.6, "tendang", -8); e(65.85, "jaring", -10); e(66.39, "tendang", -8); e(66.64, "jaring", -10)
e(S(38) + 0.85, "whoosh", -15, 1.2, 0.6); e(S(39) + 0.78, "jatuh", -16); e(S(39) + 0.76, "dentum", -15)
# DEMO 4 — bola ditaruh, tendangan keras Ronal, KETANGKEP, Kurtowo mendarat
e(76.7, "tendang", -3, 0.9); e(76.69, "dentum", -10); e(76.72, "whoosh", -10, 0.9, 0.6)
e(81.31, "whoosh", -18, 1.3, 0.5); e(82.47, "dada", -3, 0.92); e(82.46, "dentum", -14); e(S(46) + 0.44, "jatuh", -20, 1.2); e(82.55, "ooo", -12); e(82.89, "jatuh", -10)
# DEMO 5 — peluit tendangan terakhir, jantung, tendangan Lio, kilas ban, GOL, konfeti, cek, sapi melenguh
e(S(48) + 0.05, "prit", -11); e(S(50) + 0.1, "jantung", -12); e(S(50) + 0.8, "jantung", -11)
e(93.12, "tendang", -5); e(S(52) + 0.45, "swish2", -15, 1.0, None, 0.0, 3000); e(94.81, "whoosh", -12, 1.1, 0.6)
e(95.3, "jaring", -6); e(95.29, "dentum", -9); e(S(54) + 0.05, "pop", -11); e(S(55) + 0.2, "kaching", -13); e(S(55) + 1.8, "lenguh", -9)

# ---------- penonton & ambien: lapisan dB relatif VO, titik [detik, dB] ----------
tt = np.arange(N) / SR; X = -60
def lapis(x, Q, lo, hi):
    x = saring(x, lo, hi); n = int(1.0 * SR); k = len(x) - n; y = np.zeros((N + len(x), 2)); w = np.linspace(0, 1, n)[:, None] ** 0.5; z = x.copy(); z[:n] *= w; z[-n:] *= w[::-1]; i = 0
    while i < N: y[i: i + len(z)] += z; i += k
    y = y[:N]; y /= np.sqrt((y ** 2).mean()); g = np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]); return y * (10 ** ((VDB + g) / 20) * (g > -59))[:, None]
def jendela(Q, f=0.15): return np.clip(sum(np.interp(tt, [a - f, a + f, b - f, b + f], [0, 1, 1, 0]) for a, b in Q), 0, 1)[:, None]
TR, TP = baca(M + "penonton-bola/teriak.ogg"), baca(M + "penonton-bola/tepuk_ramai.wav")[2 * SR: 30 * SR]
RAME = lapis(TR, [[0, -24], [S(3), -24], [S(3) + 0.3, -19], [S(4), -24], [S(10), -24], [S(10) + 0.2, -33], [S(11), -33], [S(11) + 0.2, -25], [S(13), -25], [S(13) + 0.2, -33], [23.6, -33], [23.7, -14], [24.6, -15], [25.6, -22], [S(19) - 0.2, -24], [S(19), X],
                  [S(31), X], [S(31) + 0.2, -23], [S(33), -26], [S(34) - 0.15, -28], [S(34), X], [S(36), X], [S(36) + 0.2, -26], [S(37), -21], [65.84, -21], [65.9, -15], [66.62, -18], [66.68, -14], [S(39), -15], [S(40), -24], [S(42), -28],
                  [S(43), -36], [82.44, -36], [82.5, -10], [83.4, -15], [S(46) + 0.5, -20], [S(47), -27], [S(50), -40], [S(51), -36], [S(52), X], [S(52) + 0.85, X], [S(52) + 0.95, -36], [95.27, -36], [95.33, -8], [S(54), -6], [S(55), -10], [S(56), -18],
                  [S(57), -30], [S(58), -32], [DUR, -33]], 140, 2600)
TEPUK = lapis(TP, [[0, X], [23.65, X], [23.75, -20], [25.0, -26], [25.3, X], [66.6, X], [66.7, -22], [S(39) + 0.8, -22], [S(40), X], [95.27, X], [95.4, -7], [S(55), -12], [S(56), -20], [S(57) - 0.1, -26], [S(57) + 0.4, -27], [S(58), -30], [S(58) + 0.4, X], [DUR, X]], 300, 7000)
HENING = (1 - 0.0 * tt)[:, None]
# jangkrik (teras sore / senja), burung (latihan, pasar, warung, kelas), keramaian pasar, angin halus
TERAS = [(S(34), S(36))]; LATIH = [(S(19), S(31)), (S(52), S(52) + 0.85)]; PAGI = []; PASAR = []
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
# ---------- dinamika: sepi sebelum puncak, lepas di puncak ----------
def kurva(Q): return 10 ** (np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
VO = VO * kurva([[0, 0.5], [S(10), 0.5], [S(10) + 0.1, -1], [S(11), -1], [S(11) + 0.1, 0], [S(15), 1], [S(16), 0], [S(30), 1.5], [S(31), 0], [S(39), 1.5], [S(40), 0], [S(45), 2.5], [S(46), 0], [S(50), -1], [S(51), 0], [S(53), 2.5], [S(54), 1], [S(56), 0], [DUR, 0]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same"))
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]
MU *= kurva([[0, 1], [S(10), 1], [S(10) + 0.1, -2], [23.58, -2], [23.6, 2], [24.2, 0], [S(15) - 0.2, 0], [S(15) - 0.14, 1], [S(16), 0], [53.86, 0], [53.88, 2.5], [S(31), 0], [S(33) - 0.15, 1], [S(34), -1], [S(36), 0], [S(39) - 0.05, 0], [S(39), 2.5], [S(40), 0],
              [S(42), 0], [76.68, 2], [S(43), -2], [S(44) + 2.0, -5], [82.2, -40], [82.45, -40], [82.47, 3], [S(46), 0], [S(47), -1], [S(50), -6], [S(51), -2], [S(52) + 1.3, -2], [95.1, -40], [95.28, -40], [95.3, 4], [S(54), 4], [S(55), 3], [S(56), 0],
              [S(57), -3], [S(58), -1], [DUR, -1]])
akhir = np.interp(tt, [0, DUR - 0.25, DUR], [1, 1, 0])[:, None]; C = (VO + SF + ME + (RAME + TEPUK) * HENING + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -14 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.7:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-penalti.m4a"], check=True)
L = SF + ME + RAME + TEPUK + MU; r = []
for w, a, b in KT: i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-penalti.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:10]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-penalti.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-300:])
if os.environ.get("RINCI"):
    for q, w, a in r[:6]:
        i = int(a * SR); j = i + int(0.15 * SR); print("  rinci", w, a, {n: round(db(np.sqrt((Xx[i:j] ** 2).mean())), 1) for n, Xx in (("VO", VO), ("SFX", SF), ("ambien", ME), ("rame", RAME + TEPUK), ("musik", MU))}, [ev for ev in EV if a - 1 < ev[0] <= a + 0.3])
