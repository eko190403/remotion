# AUDIO "JALAN BUNTU V2" -> audio-jalan2.m4a = VO (vo/vo_susun.wav) + musik (buat-musik-jalan2.js) + SFX. Jalankan: python buat-audio-jalan2.py
# Waktu SFX = waktu gerak di adegan_jalan2.js. v = dB relatif VO (RMS puncak 50 ms).
import os, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
SR, DUR = 44100, 107.2; N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(7)
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); return np.sqrt(np.convolve(m, np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-jalan2.js"], check=True)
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
def decit(d=0.55, f0=1750): t = T(d); f = f0 * (1 - 0.22 * t / d) + 30 * np.sin(2 * np.pi * 31 * t); ph = 2 * np.pi * np.cumsum(f) / SR; y = (np.sin(ph) + 0.5 * np.sin(1.51 * ph) + 0.3 * np.sin(2.02 * ph)) * 0.5 + 0.8 * saring(R.normal(size=len(t)), 900, 4200); return mono(y * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.18))
def klakson(d=1.75):   # klakson truk: dua nada serak, sedikit turun (mendekat)
    t = T(d); y = 0
    for f in (311, 370, 155.5): f = f * (1 + 0.004 * np.sin(2 * np.pi * 5 * t)); ph = 2 * np.pi * np.cumsum(f * np.ones(len(t))) / SR; y = y + sum(np.sin(k * ph) / k ** 0.85 for k in range(1, 10))
    return mono(saring(y, 180, 3600) * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.2) * np.interp(t, [0, d], [0.7, 1]))
def bel():   # lonceng sekolah: dentang beruntun
    t = T(2.4); y = np.zeros(len(t))
    for a in np.arange(0.0, 1.45, 0.285): x = np.maximum(0, t - a); y += (t >= a) * sum(q * np.exp(-k * x) * np.sin(2 * np.pi * f * x) for f, q, k in ((1046, 1, 5), (1672, 0.7, 7), (2510, 0.5, 9), (3180, 0.35, 13), (523, 0.4, 4)))
    return mono(y)
def cangkul(): t = T(0.5); y = np.exp(-32 * t) * np.sin(2 * np.pi * 120 * t) + 0.5 * np.exp(-28 * t) * np.sin(2 * np.pi * 2350 * t) * 0.35 + 0.0; k = kerikil(0.5, 190)[:, 0]; return mono(y * 0.9 + 0.55 * k / np.abs(k).max())
def kerja(): t = T(0.22); return mono(np.exp(-40 * t) * np.sin(2 * np.pi * 330 * t) + 0.6 * np.exp(-90 * t) * saring(R.normal(size=len(t)), 800, 5000) + 0.35 * np.exp(-30 * t) * np.sin(2 * np.pi * 1900 * t))
def guling(d):   # drum besi berguling di aspal: gemuruh + dentang tiap putaran, makin rapat
    t = T(d); f = np.interp(t, [0, d], [2.2, 6.5]); ph = np.cumsum(f) / SR; y = saring(R.normal(size=len(t)), 70, 420) * (0.6 + 0.4 * np.sin(2 * np.pi * ph)); dn = np.exp(-9 * (ph % 1) / f) * (np.sin(2 * np.pi * 196 * t) + 0.6 * np.sin(2 * np.pi * 443 * t) + 0.3 * np.sin(2 * np.pi * 911 * t)); return mono((y / np.abs(y).max() + 0.4 * dn) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.06))
def ayam(n=4):   # kotek panik
    t = T(0.17 * n + 0.25); y = np.zeros(len(t))
    for k in range(n): x = t - 0.17 * k; l = 0.24 if k == n - 1 else 0.1; f0 = 620 + 260 * (k == n - 1); on = (x >= 0) & (x < l); p = 2 * np.pi * (f0 * x + 900 * x * x); y += on * np.sin(np.pi * np.clip(x / l, 0, 1)) * sum(np.sin(h * p) / h ** 0.6 for h in range(1, 9))
    return mono(saring(y, 500, 5200))
B = {"decit": decit(0.9), "muncrat": kerikil(2.3, 330), "muncratM": kerikil(1.1, 260), "guling": guling(4.75), "guling2": guling(1.9), "ayam": ayam(), "ayam1": ayam(2), "cangkul": cangkul(), "palu": kerja(), "gesek": gesek(), "retak": retak(), "daun": daun(), "kres": kres(), "guntur": guntur(), "denting": denting(), "gelang": denting(2900), "plup": pop2(), "dentum": dentum(), "tanah": kerikil(0.5, 190), "langkah": kerikil(0.16, 160, 0.6)}
for n, f in {"swish": "swishes-sound-pack/swishes/swish-3.wav", "swish2": "swishes-sound-pack/swishes/swish-9.wav", "kertas": "100-cc0-sfx/paper_02.ogg", "kertas2": "100-cc0-sfx/paper_01.ogg", "hantam": "75-cc0-breaking-falling-hit-sfx/bfh1_hit_02.ogg"}.items(): B[n] = baca(M + f)
B["batu"] = baca(M + next(x for x in ("75-cc0-breaking-falling-hit-sfx/bfh1_rock_falling_03.ogg",)))
B["whoosh"] = baca(M + "air-whoosh/whoosh2_0.wav")
for n in ("tawaBesar",):
    f = next(os.path.join(d, n + ".wav") for d, _, q in os.walk("..") if n + ".wav" in q); B[n] = baca(f)
def rapat(x): m = np.abs(x).max(1); return x[np.argmax(m > 0.06 * m.max()):]
B = {n: rapat(x) for n, x in B.items()}
SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(0.15 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); q = min(N, i + len(x)); SF[i:q] += x[: q - i]; EV.append((t, n))
def sh(n): return SHT[n]
SHT = {q[0]: q[1] for q in json.load(open("_cuplik/shot.json", encoding="utf8"))}
A = w(1, 12) - 0.1; e(0.15, "guling", -15); e(sh("02") + 1.9, "ayam1", -14, 1.1); e(A + 0.22, "muncratM", -9); e(A + 0.26, "hantam", -11, 0.8)
e(sh("05") + 0.35, "tanah", -11); e(sh("05") + 1.05, "tanah", -12, 0.9); e(w(2, 12) + 0.25, "muncratM", -12)
e(w(3, 8) - 0.05, "decit", -11, 1.0); e(sh("12") + 0.75, "whoosh", -12, 0.9)
e(sh("13") + 0.5, "muncrat", -15, 1.0, 1.6)
for k in range(3): e(w(4, 14) + 0.32 + k * 0.3, "tanah", -13, 0.9 + 0.06 * k)
e(sh("15") + 0.55, "gelang", -10); e(w(5, 10) + 0.1, "muncratM", -13); e(sh("21") + 0.2, "palu", -13, 0.6)
e(w(6) - 0.12, "guntur", -11); e(sh("24") + 0.56, "palu", -8, 1.25); e(sh("25") + 0.1, "guling2", -13)
BR = sh("26") + w(6, 21) + 0.12 - (w(6, 20) - 0.06); e(BR, "hantam", -5, 0.6); e(BR, "retak", -7); e(BR + 0.3, "ayam", -9)
e(sh("29") + 0.62, "cangkul", -10); e(sh("31") + 0.47, "cangkul", -10)
e(w(8, 22) - 0.02, "muncratM", -10); e(w(8, 22) + 0.02, "hantam", -11, 0.8)
e(sh("36b") + 1.45, "whoosh", -10, 0.8); e(w(10, 10) - 0.25, "decit", -13); e(w(11) + 0.4, "swish", -13)
H = w(12, 2) - 0.04; e(H - 0.55, "decit", -12, 1.1); e(H, "hantam", -5, 0.55); e(H, "dentum", -5); e(H + 0.12, "muncrat", -10); e(H + 1.3, "muncratM", -12, 0.85)
e(w(12, 7) + 0.1, "hantam", -13, 0.6); e(w(13) - 0.03, "dentum", -9); e(sh("42") + 0.72, "ayam1", -11)
for k in (0, 1, 2): e(sh("44") + 0.37 + 0.62 * k, "palu", -11)
e(KL[14][-1][2] - 0.02, "dentum", -9)

# ---------- hujan & mesin truk ----------
tt = np.arange(N) / SR; hj = saring(R.normal(size=(N, 2)), 700, 7000); hj /= np.sqrt((hj ** 2).mean()); g1 = np.interp(tt, [sh("22") - 0.02, sh("22") + 0.12, sh("24") - 0.05, sh("24") + 0.3, sh("30") - 0.02, sh("30") + 0.1, sh("31") - 0.05, sh("31") + 0.1], [0, 1, 1, 0, 0, 0.8, 0.8, 0]); ME = hj * 10 ** ((VDB - 18) / 20) * g1[:, None]
Q = np.array([[0, 34, -60], [sh("08"), 34, -60], [sh("08") + 0.05, 36, -20], [sh("09"), 44, -17], [sh("10") - 0.1, 60, -16], [sh("10"), 60, -60], [sh("17"), 46, -60], [sh("17") + 0.1, 46, -22], [sh("20") - 0.4, 20, -24], [sh("20"), 20, -60], [sh("36a"), 38, -60], [sh("36a") + 0.1, 38, -20], [sh("36b") + 1.9, 64, -14], [sh("36d") - 0.05, 70, -15], [sh("36d") + 0.05, 70, -26], [sh("37a") - 0.1, 74, -22], [sh("37c"), 78, -17], [H - 0.05, 84, -14], [H, 40, -22], [H + 0.6, 50, -15], [w(12, 7), 24, -18], [w(12, 7) + 0.4, 14, -60], [DUR, 14, -60]]); f = np.interp(tt, Q[:, 0], Q[:, 1]); ph = 2 * np.pi * np.cumsum(f) / SR; ms = sum(np.sin(k * ph + k * k) / k ** 0.7 for k in range(1, 12)) * (0.75 + 0.25 * np.sin(ph / 2)) + 1.2 * saring(R.normal(size=N), 90, 700); ms = saring(ms, 55, 1400); ms /= np.sqrt((ms ** 2).mean()); ME += mono(ms * 10 ** ((VDB - 2 + np.interp(tt, Q[:, 0], Q[:, 2])) / 20))
angin = saring(R.normal(size=(N, 2)), 200, 900); angin /= np.sqrt((angin ** 2).mean()); ME += angin * 10 ** ((VDB - 34) / 20) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * tt))[:, None]
# ---------- dinamika ----------
def kurva(Q): return 10 ** (np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
VO = VO * kurva([[0, 1], [w(2) - 0.1, 0.5], [w(3), -2], [w(3, 17), -1], [w(4), 0], [w(4, 21), 1.5], [w(5), 0], [w(6), -2], [w(6, 14), -1], [w(6, 18), 1.5], [w(7), 2], [w(8), 0], [w(8, 16), -2.5], [w(8, 19), 0], [w(8, 22), 2], [w(9), 0], [w(10), -2.5], [w(10, 5), 0], [w(10, 10), 2.5], [w(10, 12), 1], [w(11), 2], [w(12), 2.5], [w(12, 4), 0], [w(12, 6), -3], [w(12, 11), -3], [w(12, 12), 1.5], [w(13), 2], [w(13, 2), 0], [w(13, 12), 1], [w(14), -2.5], [w(14, 11), -2.5], [w(14, 16), 2], [107, 2]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same"))
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]
MU *= kurva([[0, 1], [w(2), 0], [w(3), -2], [w(4), 0], [w(6), -1], [w(6, 15), 1], [BR + 0.5, 1], [w(7), 0], [w(8, 16), -3], [w(8, 22), 1], [w(9), -1], [w(10), -2], [w(10, 10), 1], [w(12) + 0.2, 3], [H - 0.16, 3], [H - 0.12, -40], [H - 0.02, -40], [H, 2], [H + 0.9, -6], [w(12, 6), -14], [w(12, 11), -22], [w(12, 12) - 0.06, -8], [w(12, 12), 1], [w(13) - 0.15, 0], [w(13) - 0.05, -30], [w(13), 2], [w(13, 2), 0], [w(14) - 0.4, -3], [w(14, 15) + 0.3, -3], [w(14, 16) - 0.12, -40], [w(14, 16), -40], [w(14, 16) + 0.02, 3], [107.2, 2]])
akhir = np.interp(tt, [0, 106.8, 107.2], [1, 1, 0])[:, None]; C = (VO + SF + ME + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.82:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-jalan2.m4a"], check=True)
L = SF + ME + MU; r = []
for w, a, b, no, sp in json.load(open("vo/kata.json", encoding="utf8")): i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-jalan2.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:14]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-jalan2.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-420:])
