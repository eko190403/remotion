# AUDIO "LEBAH MELON" -> audio-lebah.m4a = VO (vo/vo_susun.wav) + musik (buat-musik-lebah.js) + SFX + ambien. Jalankan: python buat-audio-lebah.py
# Waktu SFX/ambien dikunci ke kata VO lewat W(i) (indeks vo/kata.json). SFX hemat: hanya aksi penting, ±6 dB di bawah VO.
import os, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
G = lambda t: t; gi = lambda t: t
KT = json.load(open("vo/kata.json", encoding="utf8")); W = lambda i: KT[i][1]
SR = 44100; DUR = KT[-1][2] + 0.6; N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(29)
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); return np.sqrt(np.convolve(m, np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-lebah.js"], check=True)
VO = baca("vo/vo_susun.wav"); VO = np.pad(VO, ((0, max(0, N - len(VO))), (0, 0)))[:N]
blok = np.sqrt((VO[: N // 2205 * 2205] ** 2).mean(1).reshape(-1, 2205).mean(1)); VDB = db(np.percentile(blok[blok > 0.02], 80)); print("VO bicara", round(VDB, 1), "dB")
# ---------- bunyi buatan ----------
def kerikil(d, rapat, keras=1.0):   # serutan es: butiran rapat bernada tinggi
    n = int(d * SR); y = np.zeros(n + 4000)
    for a in R.uniform(0, 1, int(d * rapat)): i = int(a * n); m = int(R.uniform(250, 1200)); x = np.arange(m) / SR; y[i:i + m] += R.uniform(0.2, 1) * np.exp(-x * R.uniform(150, 400)) * (np.sin(2 * np.pi * R.uniform(1500, 4500) * x) + 0.8 * R.normal(size=m))
    y = y[:n]; t = np.arange(n) / SR; y = saring(y, 600, 8000) + 0.1 * keras * saring(R.normal(size=n), 300, 2000); return mono(y * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / (0.3 * d)))
def gesek(d=0.32):   # satu tarikan sikat / karung
    t = T(d); return mono(saring(R.normal(size=len(t)), 1400, 7000) * np.sin(np.pi * t / d) ** 0.8 * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * t)))
def roll(d=0.5):   # kuas roll cat: gesek lembut bernada rendah
    t = T(d); return mono(saring(R.normal(size=len(t)), 300, 2200) * np.sin(np.pi * t / d) * (0.8 + 0.2 * np.sin(2 * np.pi * 18 * t)))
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
def dum(): t = T(0.5); return mono(np.exp(-9 * t) * np.sin(2 * np.pi * (85 * t + 3 * (1 - np.exp(-30 * t)))) + 0.25 * np.exp(-40 * t) * saring(R.normal(size=len(t)), 150, 1500))   # drum plastik dipukul/diturunkan
def notif(): t = T(0.45); return mono(sum((t >= d0) * np.exp(-10 * np.maximum(0, t - d0)) * np.sin(2 * np.pi * f * np.maximum(0, t - d0)) for d0, f in ((0, 1319), (0.1, 1976))))
def stempel(): t = T(0.3); return mono(np.exp(-28 * t) * np.sin(2 * np.pi * 140 * t) + 0.6 * np.exp(-55 * t) * saring(R.normal(size=len(t)), 400, 3000))
def dengung(d=1.2, f=230):   # lebah terbang lewat: gergaji bergoyang, naik-turun
    t = T(d); fr = f * (1 + 0.04 * np.sin(2 * np.pi * 9 * t) + 0.02 * np.sin(2 * np.pi * 2.3 * t)); ph = 2 * np.pi * np.cumsum(fr) / SR; y = sum(np.sin(k * ph) / k for k in range(1, 9))
    y = saring(y, 180, 3000) * np.sin(np.pi * t / d) ** 1.5; return np.stack([y * (1 - t / d * 0.6), y * (0.4 + t / d * 0.6)], 1)
def desis(d=1.4):   # semprotan tangki: desis udara bertekanan
    t = T(d); return mono(saring(R.normal(size=len(t)), 2500, 11000) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.25) * (0.85 + 0.15 * np.sin(2 * np.pi * 3 * t)))
def motor(d=2.2):   # motor matic distarter lalu jalan
    t = T(d); f = 38 + 22 * np.minimum(1, t / 1.2); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.sign(np.sin(ph)) * 0.4 + np.sin(2 * ph) * 0.5
    return mono(saring(y, 60, 900) * np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.5) + 0.15 * saring(R.normal(size=len(t)), 1500, 5000) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.5))
def belah(): t = T(0.35); return mono(saring(R.normal(size=len(t)), 900, 6000) * np.exp(-25 * t) + 0.6 * np.exp(-18 * t) * np.sin(2 * np.pi * (160 * t + 1.5 * (1 - np.exp(-40 * t)))))   # pisau masuk melon: krek + dug
B = {"kres": kres(), "denting": denting(), "denting2": denting(2637), "kaching": kaching(), "dentum": dentum(), "tepuk": tepuk(), "dum": dum(), "stempel": stempel(),
     "dengung": dengung(), "dengung2": dengung(0.9, 280), "desis": desis(), "desis2": desis(2.2), "motor": motor(), "belah": belah()}
for n, f in {"guntur": "100-cc0-sfx-2/sfx100v2_thunder_01.ogg", "plop": "100-cc0-sfx/plop_01.ogg", "cipr": "40-cc0-water-splash-slime-sfx/splash_07.ogg",
             "swish": "swishes-sound-pack/swishes/swish-3.wav", "swish2": "swishes-sound-pack/swishes/swish-9.wav", "kertas": "100-cc0-sfx/paper_02.ogg", "kertas2": "100-cc0-sfx/paper_01.ogg",
             "kayu2": "100-cc0-sfx/wooden_02.ogg", "bel": "100-cc0-sfx/bell_01.ogg", "gerbang": "100-cc0-sfx/metal_03.ogg", "piring": "100-cc0-sfx/dishes_02.ogg", "ooo": "penonton-bola/ooo.ogg", "tepukRamai": "penonton-bola/tepuk_kecil.ogg"}.items(): B[n] = baca(M + f)
B["tawa"] = baca("../Pura-Pura Sakit Biar Nggak Kerja Bakti/_sfx_pura/tawaBesar.wav")
def rapat(x): m = np.abs(x).max(1); return x[np.argmax(m > 0.06 * m.max()):]
B = {n: rapat(x) for n, x in B.items()}
SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(0.2 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    t = G(t); x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); q = min(N, i + len(x)); SF[i:q] += x[: q - i]; EV.append((round(t, 2), n))
# HOOK — bel pabrik (Wulan keluar), lebah dengung lewat, Harjo ketawa, semprot obat
e(W(3), "bel", -16, 1.0, 1.5); e(W(10), "dengung", -15); e(W(20) + 0.05, "tawa", -15, 1.05, 1.3); e(W(28), "desis", -15)
# PENJELAS — klanceng terbang, mak comblang kilau
e(W(60), "dengung2", -16, 1.0, None, 0.3); e(W(69), "denting2", -13)
# KENIKIR & KOTAK — kotak kayu ditaruh
e(W(96), "kayu2", -14); e(W(102), "kayu2", -16, 1.1)
# HUJAN — guntur, semut, tepuk usir, kaki di kaleng air, GACOR
e(W(107) - 0.2, "guntur", -12, 1.0, 2.0); e(W(121), "tepuk", -14); e(W(122) + 0.3, "tepuk", -15, 1.1); e(W(131), "plop", -13); e(W(136), "cipr", -17, 1.2)
e(W(140), "dengung", -14); e(W(143) - 0.02, "denting2", -11)
# TABUNGAN LUDES — kue subuh (tampah)
e(W(150), "piring", -18)
# PANEN 1 — gede-gede, borong, laku, tekor
e(W(157) - 0.02, "denting", -12); e(W(162), "kayu2", -15); e(W(167), "swish", -15); e(W(178) - 0.05, "kaching", -12); e(W(183), "dentum", -10)
# BUSUK & BELAH — pisau, PLOT TWIST, puding, gerbang, antre
e(W(205), "belah", -10); e(W(209) - 0.2, "swish", -12); e(W(213) - 0.02, "denting2", -11); e(W(214) + 0.1, "kres", -13)
e(W(223), "gerbang", -16); e(W(226) - 0.2, "ooo", -14, 1.25, 1.3); e(W(227), "tepukRamai", -15, 1.0, 1.5)
# INVESTIGASI — semprot Harjo kebawa angin, lebah mati
e(W(236), "desis2", -14); e(W(245), "dentum", -14)
# MUSIM BARU — Harjo masih nyemprot, motor, buku catatan, uang
e(W(276), "desis", -17); e(W(284), "kres", -15); e(W(292), "motor", -15); e(W(300) + 0.05, "kertas2", -14)
e(W(312) - 0.05, "kaching", -10); e(W(330) - 0.05, "kaching", -10); e(W(342) - 0.02, "kaching", -10); e(W(342) - 0.02, "denting2", -12)
# PENUTUP — bel pabrik, stiker ditempel, dengung tutup
e(W(347), "bel", -17, 1.0, 1.5); e(W(359), "stempel", -14); e(W(361), "dengung2", -15, 1.0, None, 0.4)

# ---------- ambien ----------
tt = np.arange(N) / SR
def jendela(Q, f=0.15): return np.clip(sum(np.interp(tt, [a - f, a + f, b - f, b + f], [0, 1, 1, 0]) for a, b in Q), 0, 1)[:, None]
def rms1(x): return x / (np.sqrt((x ** 2).mean()) + 1e-9)
def ulang(x): return np.tile(x, (int(N / len(x)) + 1, 1))[:N]
SUBUH = [(W(147), W(154))]; HUJAN = [(W(105), W(126))]; PENJELAS = [(W(47), W(74)), (W(246), W(252))]; RAMAI = [(W(221), W(230)), (W(345), DUR)]
KEBUN = [(W(56), W(105)), (W(126), W(144)), (W(265), W(296))]; SEPI = [(W(179), W(186)), (W(197), W(209))]
ME = np.zeros((N, 2))
jk = np.zeros(N + SR)
for a in np.arange(0, DUR, 0.29):
    for j in range(3): i = int((a + R.uniform(0, 0.02) + j * 0.045) * SR); m = int(0.03 * SR); x = np.arange(m) / SR; jk[i:i + m] += np.sin(np.pi * x / 0.03) * np.sin(2 * np.pi * 4400 * x) * R.uniform(0.5, 1)
jk = jk[:N]; jk = rms1(np.stack([jk, np.roll(jk, 900)], 1)); ME += jk * 10 ** ((VDB - 32) / 20) * jendela(SUBUH)
hj = rms1(saring(ulang(baca(M + "amb-rain-loop-1/amb_rain_loop_1.wav")), 120)); ME += hj * 10 ** ((VDB - 21) / 20) * jendela(HUJAN)
KECUALI = HUJAN + PENJELAS + SUBUH
angin = rms1(saring(R.normal(size=(N, 2)), 200, 900)); ME += angin * 10 ** ((VDB - 35) / 20) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * tt))[:, None] * (1 - jendela(KECUALI))
bur = np.zeros(N + SR)
for a in R.uniform(0, DUR, 45):
    i = int(a * SR); m = int(0.11 * SR); x = np.arange(m) / SR; f0 = R.uniform(2800, 4200); bur[i:i + m] += np.sin(2 * np.pi * (f0 * x + 6000 * x * x)) * np.sin(np.pi * x / 0.11)
bur = rms1(mono(bur[:N])); ME += bur * 10 ** ((VDB - 39) / 20) * (1 - jendela(KECUALI + SEPI))
# kawanan lebah di kebun: dengung pelan berlapis
kw = sum(rms1(np.tile(dengung(4.0, f), (int(N / (4 * SR)) + 2, 1))[int(R.uniform(0, 2) * SR):][:N]) for f in (210, 245, 290))
ME += rms1(kw) * 10 ** ((VDB - 36) / 20) * jendela(KEBUN, 0.6)
ramai = rms1(saring(ulang(baca(M + "penonton-bola/ooo.ogg")), 300, 3000)); ME += ramai * 10 ** ((VDB - 36) / 20) * jendela(RAMAI)
ME *= (1 - 0.65 * jendela(SEPI, 0.3))
# ---------- dinamika: sepi sebelum puncak, lepas di puncak ----------
def kurva(Q): return 10 ** (np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
VO = VO * kurva([[0, 1], [W(14), 0.5], [W(34), 0], [W(104), 0], [W(106), -1.5], [W(125), -2], [W(126), -0.5], [W(142), 0], [W(143), 2.5], [W(144), -1.5], [W(148), -3], [W(154), -2], [W(157), 2], [W(159), 0],
                  [W(179), -1.5], [W(183), -3.5], [W(186), -3.5], [W(197), -4], [W(208), -4.5], [W(209), 2.5], [W(211), 1], [W(226), 2.5], [W(229), 1], [W(230), -1.5], [W(262), -2], [W(263), 0.5],
                  [W(300), 0], [W(312), 2.5], [W(313), 0], [W(330), 2.5], [W(331), -2], [W(341), -2], [W(342), 3.5], [W(345), 0.5], [DUR, 0.5]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same"))
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]
MU *= kurva([[0, 1], [W(14), 1], [W(34), 0], [W(73) - 0.1, 0], [W(73), 2], [W(74), -1], [W(82), 0], [W(105), -1], [W(106), -2], [W(120), -4], [W(126), -2], [W(142), -1], [W(143), 2.5], [W(144), -3],
              [W(154), -4], [W(157) - 0.1, -1], [W(157), 2], [W(159), 0], [W(166), -2], [W(179), -4], [W(183), -6], [W(186), -8], [W(197), -9], [W(208) - 0.05, -12], [W(208) + 0.05, -40], [W(209) - 0.02, -40],
              [W(209), 1.5], [W(212), 2], [W(226), 3], [W(229), 1.5], [W(230), -1], [W(262), -3], [W(263), 0], [W(265), 0], [W(296), 0], [W(312), 2], [W(313), 0], [W(330), 2], [W(331), -2],
              [W(341), -3], [W(342), 3.5], [W(345), 1], [DUR, 1]])
akhir = np.interp(tt, [0, DUR - 0.3, DUR], [1, 1, 0])[:, None]; C = (VO + SF + ME + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.7:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-lebah.m4a"], check=True)
L = SF + ME + MU; r = []
for w, a, b, *_ in KT: i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-lebah.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:10]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-lebah.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-420:])
