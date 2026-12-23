# AUDIO "NOL KILL" -> audio-nol.m4a = VO + musik (buat-musik-nol.js) + penyiar + penonton + SFX. Jalankan: python buat-audio-nol.py [--tanpa-musik]
# Waktu SFX = waktu gerak di adegan_nol_*.js. v = dB relatif VO. Semua sampel CC0 (sfx-unduhan) atau buatan sendiri; tidak ada bunyi dari game aslinya.
import os, sys, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
os.chdir(os.path.dirname(os.path.abspath(__file__))); SR = 44100
# waktu: waktu-nol.json dipakai bersama jeda-nol.js. V = narasi/musik mentah -> video; W = gerak adegan mentah -> video
WK = json.load(open("waktu-nol.json")); JD, INTRO = WK["jeda"], WK["intro"]; V = lambda r: INTRO + r + sum(j["h"] for j in JD if r > j["c"]); TK = [(INTRO, 0)]
for j in JD: TK += [(V(j["a"]), j["a"])] + [(V(j["c"]) + d, r) for d, r in j["k"]] + [(V(j["b"]), j["b"])]
DUR = V(WK["dasar"]); TK.append((DUR, WK["dasar"])); W = lambda r: float(np.interp(r, [q[1] for q in TK], [q[0] for q in TK])); N = int(SR * DUR); N0 = int(SR * WK["dasar"]); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(7)
def baca(f, af=None): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f] + (["-af", af] if af else []) + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def renggang(x):   # sisipkan jeda hening ke rekaman 107,3 dtk (tepi dihaluskan 12 ms)
    y = np.zeros((N, 2)); P = [0] + [j["c"] for j in JD] + [WK["dasar"]]; m = int(.012 * SR); f = np.linspace(0, 1, m)[:, None]
    for a, b in zip(P, P[1:]): q = x[int(a * SR): int(b * SR)].copy(); q[:m] *= f; q[-m:] *= f[::-1]; i = int(V(a + 1e-6) * SR); q = q[: N - i]; y[i: i + len(q)] += q
    return y
def saring(x, lo=None, hi=None): return sosfilt(butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"), x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): return np.sqrt(np.convolve((x ** 2).mean(1), np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
def gema(x, d=1.2, basah=0.35, seed=3):
    r = np.random.default_rng(seed); n = int(d * SR); t = np.arange(n) / SR; ir = r.normal(size=(n, 2)) * np.exp(-5.5 * t / d)[:, None]; ir = saring(ir, 250, 5000); ir /= np.sqrt((ir ** 2).sum(0)); x = np.pad(x, ((0, n), (0, 0)))
    return x + basah * np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1)
if "--tanpa-musik" not in sys.argv: subprocess.run(["node", "buat-musik-nol.js"], check=True)
VO = baca("vo/vo_susun.wav"); VO = renggang(np.pad(VO, ((0, max(0, N0 - len(VO))), (0, 0)))[:N0])
blok = np.sqrt((VO[: N // 2205 * 2205] ** 2).mean(1).reshape(-1, 2205).mean(1)); VDB = db(np.percentile(blok[blok > 0.02], 80))
# ---------- bunyi buatan ----------
def nada(f0, f1, d, k=8, h=(1, .5, .3)): t = T(d); ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-9 * t / d)) / SR; return mono(sum(a * np.sin((i + 1) * ph) for i, a in enumerate(h)) * np.exp(-k * t) * np.minimum(1, t / .004))
def dentum(): t = T(1.5); return mono(np.exp(-3 * t) * np.sin(2 * np.pi * (42 * t + 2.8 * (1 - np.exp(-16 * t)))) + .5 * np.exp(-20 * t) * saring(R.normal(size=len(t)), 60, 900))
def denting(f=2093): t = T(.9); return mono(sum(q * np.exp(-k * t) * np.sin(2 * np.pi * f * r * t) for r, q, k in ((1, 1, 6), (2.76, .4, 9), (5.4, .2, 14))))
def kres(): t = T(.2); g = sum((t > a) * np.exp(-70 * np.maximum(0, t - a)) for a in (0, .05, .1)); return mono(saring(R.normal(size=len(t)), 1800, 9000) * g)
def daun(d=.9): t = T(d); return mono(saring(R.normal(size=len(t)), 1500, 8000) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 7 * t + np.sin(19 * t)))) * np.minimum(1, t / .05) * np.exp(-2.6 * t))
def batu(d, rapat):
    n = int(d * SR); y = np.zeros(n + 4000)
    for a in R.uniform(0, 1, int(d * rapat)) ** 1.3: i = int(a * n); m = int(R.uniform(400, 2400)); x = np.arange(m) / SR; y[i:i + m] += R.uniform(.2, 1) * np.exp(-x * R.uniform(60, 240)) * (np.sin(2 * np.pi * R.uniform(250, 1500) * x) + .8 * R.normal(size=m))
    y = y[:n]; t = np.arange(n) / SR; return mono((saring(y, 120, 6000) + .5 * saring(R.normal(size=n), 50, 400)) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / (.5 * d)))
def turet():   # menara menembak: isi daya naik 0,2 dtk lalu lepas berat
    a = T(.2); ph = 2 * np.pi * np.cumsum(260 + 1500 * (a / .2) ** 2) / SR; isi = mono((np.sin(ph) + .4 * np.sin(2.01 * ph)) * (a / .2) ** 1.5 * .5); lep = nada(950, 70, .5, 7, (1, .6, .5, .3)); t = np.arange(len(lep)) / SR; lep += mono(saring(R.normal(size=len(t)), 300, 5000) * np.exp(-22 * t) * .9); return gema(np.vstack([isi, lep * 1.2]), .7, .25)
def kilau(naik=True): y = np.zeros((int(1.3 * SR), 2)); [y.__setitem__(slice(int(k * .06 * SR), int(k * .06 * SR) + len(q)), y[int(k * .06 * SR):int(k * .06 * SR) + len(q)] + q) for k, m in enumerate([0, 4, 7, 12, 16] if naik else [16, 12, 7, 4, 0]) for q in [denting(880 * 2 ** (m / 12))[: int(.9 * SR)]]]; return gema(y, .8, .4)
def lingkar(): t = T(1.7); return mono(sum(np.sin(2 * np.pi * (f * t + 14 * t * t) + i) for i, f in enumerate((196, 294, 392, 589))) * np.minimum(1, t / .3) * np.minimum(1, (1.7 - t) / .2) * (.75 + .25 * np.sin(2 * np.pi * 9 * t)))
def tanda(): t = T(.5); return mono(np.sign(np.sin(2 * np.pi * 988 * t)) * ((t % .16) < .09) * .4)
B = dict(dentum=dentum(), denting=denting(), kres=kres(), daun=daun(), batu=batu(1.3, 60), batukecil=batu(.5, 70), turet=turet(), kilau=kilau(), pudar=kilau(False), lingkar=lingkar(), tanda=tanda(), tembak=nada(1500, 260, .22, 18), blip=nada(660, 880, .16, 20, (1, .2)))
F = dict(swish="swishes-sound-pack/swishes/swish-3.wav", swish2="swishes-sound-pack/swishes/swish-9.wav", hantam="75-cc0-breaking-falling-hit-sfx/bfh1_hit_02.ogg", hantam2="75-cc0-breaking-falling-hit-sfx/bfh1_hit_04.ogg", runtuh="75-cc0-breaking-falling-hit-sfx/bfh1_breaking_01.ogg", runtuh2="75-cc0-breaking-falling-hit-sfx/bfh1_breaking_03.ogg", kaca="75-cc0-breaking-falling-hit-sfx/bfh1_glass_breaking_02.ogg", kacajatuh="75-cc0-breaking-falling-hit-sfx/bfh1_glass_falling_02.ogg", gelas="75-cc0-breaking-falling-hit-sfx/bfh1_glass_hit_01.ogg", logam="100-cc0-sfx/metal_02.ogg", logam2="100-cc0-sfx/metal_04.ogg", pukul="37-hitspunches/hits/hit04.mp3.flac", pukul2="37-hitspunches/hits/hit09.mp3.flac", ledak="50-cc0-sci-fi-sfx/explosion_01.ogg", ledak2="50-cc0-sci-fi-sfx/explosion_02.ogg", teleport="50-cc0-sci-fi-sfx/teleport_01.ogg", whoosh="air-whoosh/whoosh2_0.wav", kayu="100-cc0-sfx-2/sfx100v2_wood_hit_02.ogg", langkah="footsteps-0/02-footstep.ogg", jantung="heartbeat-sounds/heartbeat_slow_0.wav", kertas="100-cc0-sfx/paper_02.ogg")
for n, f in F.items(): B[n] = baca(M + f)
B["tawa"] = baca("../Pura-Pura Sakit Biar Nggak Kerja Bakti/_sfx_pura/tawaBesar.wav")
# ---------- penyiar: suara sintetis diturunkan, dipertebal, diberi gema + hentakan logam ----------
for n in ("welcome", "legendary", "turret", "slain", "double", "triple", "shutdown", "victory"):   # suara dasar: _sfx/buat-penyiar.py (Kokoro TTS, Apache 2.0)
    q = laju(baca(f"_sfx/tts_{n}.wav"), .93); q = np.vstack([q, np.zeros((600, 2))]); q /= np.abs(q).max(); low = laju(q, .75); low = np.pad(low, ((0, max(0, len(q) - len(low))), (0, 0)))[: len(q)]
    d1 = np.roll(laju(np.vstack([q, q[-300:] * 0]), 1.012), 500, 0)[: len(q)]; d1 = np.pad(d1, ((0, len(q) - len(d1)), (0, 0))); q = q + .45 * d1 * np.array([1, -.4]) + .35 * saring(q, 2200, 7500); q = np.tanh(1.9 * q / np.abs(q).max()); q = saring(q, 110); B["P_" + n] = gema(q, 1.3, .42); wavfile.write(f"_sfx/p_{n}.wav", SR, (B["P_" + n] / np.abs(B["P_" + n]).max() * .8).astype(np.float32))
def rapat(x): m = np.abs(x).max(1); return x[np.argmax(m > .06 * m.max()):]
B = {n: rapat(x) for n, x in B.items()}; SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0, bus=None, mutlak=False):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(.15 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = max(0, int((t if mutlak else W(t)) * SR)); q = min(N, i + len(x)); (SF if bus is None else bus)[i:q] += x[: q - i]; EV.append((t, n))
# 1-2 keroyokan & kabur
e(.0, "logam2", -10); e(.25, "hantam", -5, .8); e(.25, "dentum", -9); e(.5, "tembak", -13); e(.95, "pukul2", -11)
for k in range(4): e(1.5 + k * .28, "langkah", -14, 1.1)
e(2.95, "swish2", -11); e(6.3, "kres", -9); e(6.75, "kres", -13, 1.2); e(11.95, "denting", -10, 1.1)
# 7 Jaka
for t in (12.52, 13.02, 13.52): e(t, "tembak", -10)
e(14.15, "tembak", -10); e(14.43, "pukul", -7); e(14.45, "pudar", -14); 
e(16.95, "gelas", -8); e(18.0, "dentum", -12)
# 11-13 menara: pukulan tongkat, tembakan turet, runtuh
e(23.75, "whoosh", -11, 1.5, .6); e(24.32, "turet", -6, 1, None, .25); e(24.68, "pukul2", -9, .9, None, .2); e(24.58, "hantam", -8, 1.1); e(24.6, "batukecil", -13); e(25.02, "turet", -7, 1.06, None, .15); e(25.38, "hantam", -8, 1.0); e(25.4, "batukecil", -13)
for k in range(3): e(25.86 + .28 * k, ("runtuh", "runtuh2", "runtuh")[k], -7, .8, 1.2); e(25.95 + .28 * k, "dentum", -11 + k); e(26.0 + .28 * k, "batu", -12)
e(27.2, "tanda", -14); e(27.72, "dentum", -10)
for k, t in enumerate((28.36, 28.55, 28.76, 28.95)): e(t, ("pukul", "pukul2", "logam", "pukul")[k], -8)
e(29.1, "kayu", -8, .8); e(33.02, "kilau", -10)
e(35.95, "daun", -10); e(36.3, "daun", -14, 1.2)
# 21-27
e(40.15, "tawa", -10, 1.0, 1.4); e(41.0, "kayu", -12, .8)
for k in range(8): e(43.22 + k * .145, "langkah", -10, .62 + .05 * (k % 3))
e(43.25, "dentum", -13); e(44.42, "hantam", -5, .85); e(44.76, "ledak2", -8, 1.2); e(45.12, "logam", -7); e(45.12, "pukul", -7); 
e(48.95, "swish", -11)
for k in range(6): e(50.35 + k * .28, "langkah", -14, 1.05)
e(52.35, "jantung", -11, 1.15, 1.5); e(54.95, "denting", -11, .8); e(55.6, "blip", -13); e(58.2, "denting", -9); e(59.85, "swish2", -13); e(61.2, "logam2", -10, 1.2); e(61.36, "logam2", -9, 1.05); e(63.75, "dentum", -11)
# 32-35
e(65.02, "daun", -7); e(65.05, "whoosh", -10, 1.3, .7); e(66.18, "dentum", -8); e(66.18, "hantam2", -10); e(66.44, "kayu", -7, .7); e(66.55, "kilau", -10, 1.2)
for k, t in enumerate((67.36, 67.7, 68.05, 68.4, 68.74)): e(t, "hantam", -9, .95 + .07 * (k % 3), None, (k % 3 - 1) * .3); e(t + .02, "kacajatuh", -17, 1.2, .4)
e(69.4, "whoosh", -13, 1.2, 1.0); e(70.9, "denting", -11); e(72.3, "tanda", -18, .7); e(73.6, "kayu", -7, .8)
# 37-38 teleport & batal
e(74.2, "lingkar", -12)
for k in range(5): e(76.02 + .27 * k, "tembak", -12, 1.1); e(76.18 + .27 * k, "kaca", -11, 1.1 + .05 * k, .5, -.3 + .15 * k)
for k in range(3): e(81.66 + k * .3, "tembak", -14, .95)
for t in (82.72, 83.42): e(t, "hantam", -9, .8); e(t, "kacajatuh", -12, .9, .8)
e(84.05, "pukul", -6); e(84.22, "hantam", -8); e(85.2, "pudar", -11); 
for k in range(5): e(85.84 + .24 * k, "teleport", -9, .9 + .06 * k, None, -.3 + .15 * k); e(85.97 + .24 * k, "dentum", -13)
# 44-45: sunyi, detak, ayunan, LEDAKAN
e(88.2, "jantung", -9, .9, 1.0); e(89.08, "swish2", -7, .8); e(89.4, "kaca", -1); e(89.4, "ledak", -1, .85); e(89.42, "dentum", 0, .8); e(89.6, "kacajatuh", -5); e(89.75, "batu", -6, .9)
e(92.35, "denting", -10, 1.2)
# 50: enam nol, nada naik
for k, m in enumerate((0, 2, 4, 7, 9, 12)): e(100.17 + .2917 * k, "denting", -7, 2 ** (m / 12) * .75)
e(99.85, "kertas", -12); e(105.66, "dentum", -8)
# ---------- penyiar sendirian di jedanya, didahului hentakan + desis naik; pembuka ----------
PY = np.zeros((N, 2)); HT = np.ones(N)
B["hentak"] = gema(np.vstack([dentum() + np.pad(nada(1400, 90, .5, 9, (1, .7, .5, .4)) * .35, ((0, int(1.5 * SR) - int(.5 * SR)), (0, 0)))]), 1.0, .4)
def akor(M, d): t = T(d); return gema(mono(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * k * t * (1 + .0015 * (k % 2))) / k for m in M for k in range(1, 8)) * np.minimum(1, t / .015) * np.minimum(1, (d - t) / .25) * (.6 + .4 * np.exp(-3 * t))), 1.2, .4)
B.update(fanfar=akor([50, 57, 62, 66, 69, 74], 1.5), fanfar1=akor([50, 57, 62], .16), buka=akor([45, 52, 57, 64], 1.3)); t_ = T(1.1); B["naik"] = mono(saring(R.normal(size=len(t_)), 400, 7000) * (t_ / 1.1) ** 2.5)
for j in JD:
    for n, d in j["p"]:
        t = V(j["c"]) + d; e(t, "hentak", -5, bus=PY, mutlak=True); e(t + .03, "P_" + n, 5.5, bus=PY, mutlak=True)
t = V(90.81); [e(t + .02 + .13 * k, "fanfar1", -7, 2 ** (m / 12), bus=PY, mutlak=True) for k, m in enumerate((0, 0, 0))]; e(t + .42, "fanfar", -5, bus=PY, mutlak=True)
e(0.0, "buka", -11, bus=PY, mutlak=True); e(0.0, "hentak", -8, bus=PY, mutlak=True); e(.15, "naik", -12, bus=PY, mutlak=True); e(1.25, "hentak", -2, bus=PY, mutlak=True); e(1.27, "kilau", -9, bus=PY, mutlak=True); e(1.27, "fanfar", -10, .75, 1.3, bus=PY, mutlak=True); e(.42, "P_welcome", 5.5, bus=PY, mutlak=True)
# ---------- penonton ----------
tt = np.arange(N) / SR; kurva = lambda Q: 10 ** (np.interp(tt, [V(q[0]) for q in Q], [q[1] for q in Q]) / 20)[:, None]; X = -60
def isi(x): x = np.tile(x, (int(np.ceil(N / len(x))), 1))[:N]; return x / np.sqrt((x ** 2).mean()) * 10 ** (VDB / 20)
TR, TP = baca(M + "penonton-bola/teriak.ogg"), baca(M + "penonton-bola/tepuk_ramai.wav")[2 * SR: 30 * SR]
ME = isi(TR) * kurva([[0, X], [2.95, X], [3, -30], [7.7, -30], [7.9, -15], [10.8, -17], [11, -24], [12.45, -24], [12.5, X], [14.95, X], [15, -28], [18.6, -26], [19.2, -14], [22.1, -14], [22.3, -27], [23.4, -30], [24.2, X], [29.8, X], [29.9, -28], [32.9, -28], [33, X], [39.1, X], [39.2, -27], [43.1, -27], [43.2, X], [71.8, X], [71.9, -26], [74.2, -26], [74.3, X], [90.75, X], [90.95, -7], [92.2, -14], [93.8, -14], [94.5, -10], [97, -9], [99.6, -15], [100, -25], [105.5, -26], [105.8, -13], [107.3, -12]]) + isi(TP) * kurva([[0, X], [90.8, X], [91.2, -11], [93.5, -18], [99.5, -17], [100.3, -24], [102, X], [105.6, X], [105.9, -15], [107.3, -15]])
# koor "Nol! Nol! Nol!" = salinan suara VO sendiri dibuat banyak orang; ejekan jauh & kecil, pujian lebar & besar
def koor(a, b, n, v, sd):
    r = np.random.default_rng(sd); i, j = int(a * SR), int(b * SR); x = saring(VO[i:j], 180, 5200)
    for _ in range(n):
        q = laju(x, r.uniform(.8, 1.28)); k = max(0, i + int(r.uniform(-.02, .09) * SR)); m = min(N - k, len(q)); g = r.uniform(.5, 1); p = r.uniform(-.7, .7); KO[k:k + m] += q[:m] * g * np.array([1 - max(0, p), 1 + min(0, p)]) * 10 ** (v / 20) / np.sqrt(n)
KO = np.zeros((N, 2)); KATA = json.load(open("vo/kata.json", encoding="utf8")); ND = [[q[0], V(q[1]), V(q[2])] for q in KATA if re.sub(r"\W", "", q[0]).lower() == "nol" and (19.9 < q[1] < 22 or 94.7 < q[1] < 96.9)]
for q in ND: koor(q[1] - .02, q[2] + .02, 14 if q[1] < 60 else 30, -6 if q[1] < 60 else -1, int(q[1] * 10))
KO = gema(KO, 1.0, .5)[:N]; print("koor", len(ND))
# ---------- dinamika ----------
VO = VO * kurva([[0, 1], [3, .5], [7.8, 0], [17.5, 0], [17.65, -1.5], [18.6, 0], [34, 0], [34.2, -1.5], [39, -.5], [43.2, 1], [46.6, 0], [52.2, -1.5], [59.6, -1], [62.6, 1], [69, .5], [77.8, -1.5], [79.9, 0], [81.2, 2], [84, 0], [84.1, -2.5], [85.7, 0], [88.1, -3], [89.3, -3], [89.4, 3.5], [90.8, 3], [91.9, 0], [94.3, 1], [99.6, 1], [99.8, -2.5], [103.2, -2.5], [103.4, 0], [105.3, 1.5], [107.3, 1.5]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=4:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = renggang(saring(np.pad(MU, ((0, max(0, N0 - len(MU))), (0, 0)))[:N0], 35)); ekor = gema(MU, 1.0, .5)[:N] - MU; tahan = np.zeros(N); [tahan.__setitem__(slice(int(V(j["c"]) * SR), int((V(j["c"]) + j["h"]) * SR)), 1) for j in JD]; MU = MU + ekor * tahan[:, None]; MU = MU / np.abs(MU).max() * .9; wavfile.write("_sfx/m.wav", SR, (MU * 32767).astype(np.int16)); MU *= 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20)
env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same")); duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / .12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3, -3]) / 20)[:, None]
MU *= kurva([[0, 1], [3, 0], [18.6, 0], [19.4, -3], [22.1, -3], [22.3, 0], [34.1, -2], [39, -1], [43.2, 1], [46.6, 0], [52.2, -3], [59.6, -2], [62.6, 1], [64.4, 0], [66, 2], [69, 0], [77.8, -3], [79.9, 0], [81.2, 1.5], [83.9, 1.5], [84.1, -3], [85.6, -2], [85.8, 2], [87.9, 2], [88.08, -40], [89.37, -40], [89.4, 3], [93.8, 1], [94.6, -1], [99.6, 1], [99.8, -3], [103, -4], [105.6, -4], [105.65, 3], [107.3, 2]])
akhir = np.interp(tt, [0, DUR - .3, DUR], [1, 1, 0])[:, None]; h = np.convolve(tahan, np.ones(2205) / 2205, "same")[:, None]; SF *= 1 - .45 * h; ME *= 1 - .5 * h; C = (VO + SF + ME + KO + MU + PY) * akhir; wavfile.write("_sfx/campur.wav", SR, (C * .5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.82:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-nol.m4a"], check=True)
L = SF + ME + KO + MU + PY; r = []
for w, a, b, *_ in KATA: a, b = V(a), V(b - .01); i, j = int(a * SR), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))

for j in JD:
    for n, d in j["p"]: i = int((V(j["c"]) + d + .05) * SR); k = i + int(.6 * SR); print("penyiar", n, round(V(j["c"]) + d, 2), "dtk, di atas latar", round(db(np.sqrt((PY[i:k] ** 2).mean())) - db(np.sqrt(((VO + SF + ME + KO + MU)[i:k] ** 2).mean())), 1), "dB; vs VO", round(db(np.sqrt((PY[i:k] ** 2).mean())) - VDB, 1))
r.sort(); print(len(EV), "SFX | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:22]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-nol.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-420:])
# jaga: tidak boleh ada bagian bisu
ak = baca("audio-nol.m4a"); lv = [db(np.sqrt((ak[i:i + SR // 2] ** 2).mean())) for i in range(0, len(ak) - SR // 2, SR // 2)]; bisu = [round(k / 2, 1) for k, v in enumerate(lv) if v < -45]; print("BISU di detik:" if bisu else "tidak ada bagian bisu", bisu or "")
