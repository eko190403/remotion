# AUDIO "GOT IJO" -> audio-ijo.m4a = VO (vo/vo_susun.wav) + musik (buat-musik-ijo.js) + SFX + ambien. Jalankan: python buat-audio-ijo.py
# Waktu SFX/ambien dikunci ke kata VO lewat W(i) (indeks vo/kata.json). SFX hemat: hanya aksi penting, ±6 dB di bawah VO. Penutup VO menyusul (paragraf 10 masih hening).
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
subprocess.run(["node", "buat-musik-ijo.js"], check=True)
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
B = {"gesek": gesek(), "kerok": gesek(0.6), "roll": roll(), "retak": retak(), "kres": kres(), "denting": denting(), "denting2": denting(2637), "kaching": kaching(), "dentum": dentum(), "tepuk": tepuk(), "dum": dum(),
     "serut": kerikil(1.2, 300, 0.5), "notif": notif(), "stempel": stempel()}
for n, f in {"sembur": "30-cc0-sfx-loops/water_flowing.ogg", "alir": "40-cc0-water-splash-slime-sfx/loop_water_01.ogg", "byur": "40-cc0-water-splash-slime-sfx/splash_03.ogg", "cipr": "40-cc0-water-splash-slime-sfx/splash_07.ogg",
             "guntur": "100-cc0-sfx-2/sfx100v2_thunder_01.ogg", "gelas": "100-cc0-sfx/glass_02.ogg", "keran": "100-cc0-sfx/metal_03.ogg", "pintuFz": "100-cc0-sfx/microwave_door_close.ogg",
             "swish": "swishes-sound-pack/swishes/swish-3.wav", "swish2": "swishes-sound-pack/swishes/swish-9.wav", "kertas": "100-cc0-sfx/paper_02.ogg", "kertas2": "100-cc0-sfx/paper_01.ogg",
             "kayu2": "100-cc0-sfx/wooden_02.ogg", "hantam": "75-cc0-breaking-falling-hit-sfx/bfh1_hit_02.ogg", "plop": "100-cc0-sfx/plop_01.ogg", "ooo": "penonton-bola/ooo.ogg", "tepukRamai": "penonton-bola/tepuk_kecil.ogg",
             "roda": "30-cc0-sfx-loops/rolling.ogg", "didih": "30-cc0-sfx-loops/water_boiling.ogg"}.items(): B[n] = baca(M + f)
B["tawa"] = baca("../Pura-Pura Sakit Biar Nggak Kerja Bakti/_sfx_pura/tawaBesar.wav")
def rapat(x): m = np.abs(x).max(1); return x[np.argmax(m > 0.06 * m.max()):]
B = {n: rapat(x) for n, x in B.items()}
SF = np.zeros((N, 2)); EV = []
def e(t, n, v, r=1.0, d=None, pan=0.0):
    x = laju(B[n], r) if r != 1 else B[n].copy()
    if d: x = x[: int(d * SR)].copy(); k = min(len(x), int(0.2 * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    t = G(t); x = x * 10 ** ((VDB + v - db(puncak(x))) / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); q = min(N, i + len(x)); SF[i:q] += x[: q - i]; EV.append((round(t, 2), n))
# DEMO 1 — godam BRAK (visual 0,83), tuang bibit, tabur lumut, Darmo ketawa, buku modal, bayar pelet, azolla, serok, pelet ditabur
e(0.83, "hantam", -8, 0.9); e(0.85, "retak", -9); e(W(6) + 0.1, "byur", -15, 1.1); e(W(10) + 0.25, "cipr", -16, 1.2)
e(W(17) + 0.1, "tawa", -15, 1.08, 1.3); e(W(27) + 0.25, "kertas", -13); e(W(37), "kertas2", -14); e(W(98) - 0.02, "denting", -12)
e(W(101), "cipr", -15); e(W(107), "byur", -16, 1.25)
# DEMO 2 — azolla mati, siram, spanduk, GACOR
e(W(121), "dentum", -11); e(W(124), "byur", -13, 0.95); e(W(134), "swish", -13); e(W(147) - 0.02, "denting2", -11)
# DEMO 3 — guntur hujan, karung kuli, panen (lele menggeliat), laku, rugi
e(W(148) - 0.25, "guntur", -12, 1.0, 2.0); e(W(166), "dum", -13); e(W(171), "kertas2", -15); e(W(178), "cipr", -12, 0.9); e(W(193), "dum", -15, 1.2)
e(W(198), "kayu2", -15, 1.1); e(W(202) + 0.1, "kertas2", -13); e(W(211) - 0.05, "kaching", -13); e(W(218) - 0.05, "dentum", -9)
# DEMO 4 — goreng (desis), PLOT TWIST, KRIUK, bungkus, ludes
e(W(222), "didih", -17, 1.0, 3.0); e(W(230) - 0.25, "swish", -12); e(W(234) - 0.05, "kres", -8); e(W(239), "kertas", -15); e(W(253) - 0.2, "ooo", -13, 1.25, 1.4); e(W(254) + 0.1, "tepukRamai", -13, 1.0, 1.6)
# DEMO 5 — 8 kolam, rekap, BERSIH, garasi baru, ember Darmo
e(W(259), "swish2", -15); e(W(272), "kertas2", -15); e(W(284) - 0.05, "kaching", -9); e(W(296), "kaching", -10); e(W(299) - 0.02, "denting2", -12); e(W(300) + 0.1, "kertas", -13)
e(W(312) - 0.02, "dentum", -13); e(W(312) - 0.02, "kaching", -10); e(W(317), "kayu2", -14); e(W(335), "plop", -12)

# ---------- ambien ----------
tt = np.arange(N) / SR
def jendela(Q, f=0.15): return np.clip(sum(np.interp(tt, [a - f, a + f, b - f, b + f], [0, 1, 1, 0]) for a, b in Q), 0, 1)[:, None]
def rms1(x): return x / (np.sqrt((x ** 2).mean()) + 1e-9)
def ulang(x): return np.tile(x, (int(N / len(x)) + 1, 1))[:N]
MALAM = [(W(202), W(220)), (W(284), W(286)), (W(293), W(296)), (W(296), W(315))]; HUJAN = [(W(148), W(158))]; PANAS = [(W(111), W(140))]; PASAR = [(W(162), W(170))]; SEKOLAH = [(W(243), W(255))]
PENJELAS = [(W(62), W(92))]; SEPI = [(W(158), W(162)), (W(213), W(220))]
ME = np.zeros((N, 2))
jk = np.zeros(N + SR)
for a in np.arange(0, DUR, 0.29):
    for j in range(3): i = int((a + R.uniform(0, 0.02) + j * 0.045) * SR); m = int(0.03 * SR); x = np.arange(m) / SR; jk[i:i + m] += np.sin(np.pi * x / 0.03) * np.sin(2 * np.pi * 4400 * x) * R.uniform(0.5, 1)
jk = jk[:N]; jk = rms1(np.stack([jk, np.roll(jk, 900)], 1)); ME += jk * 10 ** ((VDB - 31) / 20) * jendela(MALAM)
hj = rms1(saring(ulang(baca(M + "amb-rain-loop-1/amb_rain_loop_1.wav")), 120)); ME += hj * 10 ** ((VDB - 21) / 20) * jendela(HUJAN)
KECUALI = MALAM + HUJAN + PENJELAS
angin = rms1(saring(R.normal(size=(N, 2)), 200, 900)); ME += angin * 10 ** ((VDB - 35) / 20) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * tt))[:, None] * (1 - jendela(KECUALI)) + angin * 10 ** ((VDB - 30) / 20) * jendela(PANAS)
bur = np.zeros(N + SR)
for a in R.uniform(0, DUR, 40):
    i = int(a * SR); m = int(0.11 * SR); x = np.arange(m) / SR; f0 = R.uniform(2800, 4200); bur[i:i + m] += np.sin(2 * np.pi * (f0 * x + 6000 * x * x)) * np.sin(np.pi * x / 0.11)
bur = rms1(mono(bur[:N])); ME += bur * 10 ** ((VDB - 39) / 20) * (1 - jendela(KECUALI + SEPI + PANAS))
ramai = rms1(saring(ulang(baca(M + "penonton-bola/ooo.ogg")), 300, 3000)); ME += ramai * 10 ** ((VDB - 34) / 20) * jendela(SEKOLAH) + ramai * 10 ** ((VDB - 37) / 20) * jendela(PASAR)
ME *= (1 - 0.65 * jendela(SEPI, 0.3))
# ---------- dinamika: sepi sebelum puncak, lepas di puncak ----------
def kurva(Q): return 10 ** (np.interp(tt, [q[0] for q in Q], [q[1] for q in Q]) / 20)[:, None]
VO = VO * kurva([[0, 1], [W(13), 0.5], [W(27), 0], [W(146), 0], [W(147), 1.5], [W(148), 0], [W(158), -2.5], [W(162), -1], [W(178), 1], [W(180), 0], [W(213), -3.5], [W(220), -3.5], [W(230), 1.5], [W(232), 0.5],
                  [W(253), 1.5], [W(255), 0.5], [W(300), 0], [W(311), -1], [W(312), 2.5], [W(315), 0.5], [DUR, 0.5]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same"))
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]
MU *= kurva([[0, 1], [W(13), 1], [W(27), 0], [W(98) - 0.1, 0], [W(98), 2], [W(99), 0], [W(121) - 0.1, 0], [W(121), 1.5], [W(122), -2], [W(146), -1], [W(147), 2.5], [W(148), -1], [W(158), -6], [W(162), -4], [W(178) - 0.1, -3], [W(178), 2], [W(180), 0],
              [W(195), -1], [W(202), -3], [W(213), -6], [W(218), -10], [W(229) - 0.05, -12], [W(229) + 0.05, -40], [W(230) - 0.02, -40], [W(230), 1.5], [W(232), 2.5], [W(253), 3], [W(255), 2], [W(274), 0], [W(284), 2], [W(285), 0],
              [W(299), 2.5], [W(300), -2], [W(311), -3], [W(312), 3.5], [W(315), 1], [DUR, 1]])
akhir = np.interp(tt, [0, DUR - 0.3, DUR], [1, 1, 0])[:, None]; C = (VO + SF + ME + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.7:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-ijo.m4a"], check=True)
L = SF + ME + MU; r = []
for w, a, b, no, sp in KT: i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-ijo.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:12]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-ijo.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-420:])
for q, w, a in r[:4]:
    i = int(a * SR); j = i + int(0.15 * SR); print("  rinci", w, a, {n: round(db(np.sqrt((X[i:j] ** 2).mean())), 1) for n, X in (("VO", VO), ("SFX", SF), ("ambien", ME), ("musik", MU))}, [ev for ev in EV if a - 3 < ev[0] <= a + 0.1])
