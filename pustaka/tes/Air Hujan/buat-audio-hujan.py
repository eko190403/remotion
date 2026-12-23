# AUDIO "AIR HUJAN" -> audio-hujan.m4a = VO (vo/vo_susun.wav) + musik (buat-musik-hujan.js) + SFX + ambien. Jalankan: python buat-audio-hujan.py
# v = dB relatif VO (RMS puncak 50 ms). SFX hemat: hanya aksi penting. Ambien: ombak (pesisir), hujan, angin kemarau, jangkrik malam.
import os, subprocess, numpy as np, re, json
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("_sfx", exist_ok=True)
GS = json.load(open("geser-hujan.json")); C0, DL = GS["c0"], GS["delta"]   # VO tambahan disisip di C0: semua waktu lama >= C0 bergeser DL
G = lambda t: t + DL if t >= C0 else t; gi = lambda t: t - DL if t >= C0 + DL else min(t, C0)
SR, DUR = 44100, GS["dur"]; N = int(SR * DUR); M = "../../sfx-unduhan/_mentah/"; R = np.random.default_rng(23)
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def saring(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "bandpass" if lo and hi else ("highpass" if lo else "lowpass"), fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def db(x): return 20 * np.log10(x + 1e-12)
def puncak(x, w=2205): m = (x ** 2).mean(1); return np.sqrt(np.convolve(m, np.ones(w) / w, "same").max())
def laju(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
mono = lambda y: np.stack([y, y], 1); T = lambda d: np.arange(int(d * SR)) / SR
subprocess.run(["node", "buat-musik-hujan.js"], check=True)
VO = baca("vo/vo_susun.wav"); VO = np.pad(VO, ((0, max(0, N - len(VO))), (0, 0)))[:N]
blok = np.sqrt((VO[: N // 2205 * 2205] ** 2).mean(1).reshape(-1, 2205).mean(1)); VDB = db(np.percentile(blok[blok > 0.02], 80)); print("VO bicara", round(VDB, 1), "dB")
KT = json.load(open("vo/kata.json", encoding="utf8"))
def wk(kata, sesudah=0):   # waktu mulai kata (awalan), sesudah detik tertentu
    for q in KT:
        if q[1] >= G(sesudah) - 0.01 and re.sub(r"[^a-z0-9-]", "", q[0].lower()).startswith(kata): return gi(q[1])
    raise SystemExit("kata tak ada: " + kata)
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
# 01–02 jaket digantung, keran diputar, air cokelat menyembur
e(0.05, "sembur", -15, 1.0, 3.0)
# 03 Bu Darsih ketawa
e(wk("ketawa") + 0.2, "tawa", -15, 1.08, 1.3)
# 06b timba sumur asin, 07b es warung
e(12.6, "byur", -15, 1.1); e(15.4, "gelas", -14)
# 09 uang semester, 10 drum diturunkan dari pikap
e(19.8, "kertas", -12); e(22.0, "dum", -11)
# 11 hujan turun + guntur, 13a air kotor masuk paralon, 14 bola naik (PLOK), 15 air ngalir ke drum, 16 dibuang
e(24.12, "guntur", -11, 1.0, 2.2); e(28.4, "alir", -18, 1.0, 1.4); e(32.6, "plop", -10, 0.9); e(wk("ngalir") - 0.1, "alir", -17, 1.0, 1.6); e(wk("dibuang", 35) + 0.05, "cipr", -14)
# 19 RED FLAG, 20 penjelas lumut
e(41.6, "dentum", -9); 
# 21 nyikat di dalam drum (gaung), 22 baju ijo
[e(45.9 + k * 0.5, "gesek", -15 - (k % 2) * 2, 0.9 + 0.08 * (k % 2)) for k in range(2)]
# 23 karung dibungkus, cat roll; 25 hujan lagi, BENING
e(49.4, "kerok", -15); e(50.3, "roll", -17); e(wk("bening") - 0.02, "denting", -11)
# 26 notif HP teman kuliah, 27a ikan ditimbang, 27b kantong es
e(55.3, "notif", -12)
# 29 direbus, dibekukan (pintu freezer), 30 es batu, 31 gerobak, 32 laku, 33 ditolak
e(62.5, "didih", -18, 1.0, 1.3); e(63.8, "pintuFz", -13); e(wk("batu", 64) - 0.05, "gelas", -11, 0.9); e(wk("laku", 67) - 0.05, "kaching", -13); e(wk("ditolak", 69) + 0.05, "kayu2", -14, 1.1)
# 34 buku dibuka (malam), 35b dapat dua juta, 36b RUGI
e(71.1, "kertas2", -12); e(wk("dapat", 74) + 0.1, "kaching", -14); e(wk("rugi", 77) - 0.05, "dentum", -9)
# 37 KRAK es keruh dipecahin (visual 79.87), 38 plot twist
e(79.87, "retak", -6); e(79.9, "hantam", -12, 1.3); e(wk("twist") - 0.25, "swish", -12)
# 40–41 serut, dikepal, susu; 42 ES KEPAL
e(85.4, "serut", -13); e(87.75, "serut", -14, 1.1, 0.7); e(wk("dikepal") + 0.1, "tepuk", -12); e(wk("kepal", 90) - 0.02, "denting2", -11)
# 43b SD auto ludes (anak-anak), 44a gaskeun, 44b freezer ditambah, 45 pembeli datang
e(wk("auto") - 0.2, "ooo", -13, 1.25, 1.4); e(wk("ludes") + 0.1, "tepukRamai", -13, 1.0, 1.6); e(wk("gaskeun") - 0.1, "swish2", -14); e(95.6, "pintuFz", -14, 0.9)
# 46 buka buku catatan, 47 enam juta, 48a es keruh?, 49 lima juta, 50a dicoret, 50b BERSIH
e(99.3, "kertas2", -11); e(wk("juta", 102) - 0.05, "kaching", -9); e(wk("juta", 107) - 0.05, "kaching", -9); e(wk("dikurangi") + 0.1, "kertas", -13)
e(wk("bersih", 111) - 0.02, "dentum", -13); e(wk("bersih", 111) - 0.02, "kaching", -10)
# 51b amplop di loket + stempel LUNAS, 52 Bu Darsih pesan
e(114.67, "stempel", -11)

# ---------- ambien ----------
tt = np.arange(N) / SR
def jendela(Q, f=0.15): return np.clip(sum(np.interp(tt, [G(a) - f, G(a) + f, G(b) - f, G(b) + f], [0, 1, 1, 0]) for a, b in Q), 0, 1)[:, None]
def rms1(x): return x / (np.sqrt((x ** 2).mean()) + 1e-9)
def ulang(x): return np.tile(x, (int(N / len(x)) + 1, 1))[:N]
MALAM = [(70.89, 78.42)]; HUJAN = [(24.08, 33.4)]; HUJAN2 = [(52.76, 55.14)]; PESISIR = [(10.67, 17.31), (56.78, 60.11), (65.85, 70.89), (90.85, 98.08)]; PENJELAS = [(25.34, 33.4), (42.52, 45.15), (50.98, 52.76), (83.42, 87.12)]
SEPI = [(55.14, 56.78), (77.23, 81.08)]   # teman kuliah & rugi: ambien turun
ME = np.zeros((N, 2))
# jangkrik malam
jk = np.zeros(N + SR)
for a in np.arange(0, DUR, 0.29):
    for j in range(3): i = int((a + R.uniform(0, 0.02) + j * 0.045) * SR); m = int(0.03 * SR); x = np.arange(m) / SR; jk[i:i + m] += np.sin(np.pi * x / 0.03) * np.sin(2 * np.pi * 4400 * x) * R.uniform(0.5, 1)
jk = jk[:N]; jk = rms1(np.stack([jk, np.roll(jk, 900)], 1)); ME += jk * 10 ** ((VDB - 31) / 20) * jendela(MALAM)
# hujan: loop unduhan (deras di 25, sedang di 11–14; lebih pelan saat penjelas)
hj = rms1(saring(ulang(baca(M + "amb-rain-loop-1/amb_rain_loop_1.wav")), 120)); ME += hj * 10 ** ((VDB - 24) / 20) * jendela(HUJAN) * (1 - 0.6 * jendela(PENJELAS)) + hj * 10 ** ((VDB - 20) / 20) * jendela(HUJAN2)
# ombak pesisir: derau rendah dengan ayunan 7 detik
ob = saring(R.normal(size=(N, 2)), 150, 1400); sw = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * tt / 7.0)) ** 2; ob = rms1(ob * sw[:, None]); ME += ob * 10 ** ((VDB - 33) / 20) * jendela(PESISIR)
# angin siang (bukan malam/hujan), burung tipis
KECUALI = MALAM + HUJAN + HUJAN2
angin = rms1(saring(R.normal(size=(N, 2)), 200, 900)); ME += angin * 10 ** ((VDB - 35) / 20) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * tt))[:, None] * (1 - jendela(KECUALI))
bur = np.zeros(N + SR)
for a in R.uniform(0, DUR, 36):
    i = int(a * SR); m = int(0.11 * SR); x = np.arange(m) / SR; f0 = R.uniform(2800, 4200); bur[i:i + m] += np.sin(2 * np.pi * (f0 * x + 6000 * x * x)) * np.sin(np.pi * x / 0.11)
bur = rms1(mono(bur[:N])); ME += bur * 10 ** ((VDB - 39) / 20) * (1 - jendela(KECUALI + SEPI + PENJELAS + [(38.94, 42.52), (60.11, 64.28)]))
# keramaian anak SD tipis
ramai = rms1(saring(ulang(baca(M + "penonton-bola/ooo.ogg")), 300, 3000)); ME += ramai * 10 ** ((VDB - 34) / 20) * jendela([(91.74, 93.13)])
ME *= (1 - 0.65 * jendela(SEPI, 0.3))
# ---------- dinamika: sepi sebelum puncak, lepas di puncak ----------
def kurva(Q): return 10 ** (np.interp(tt, [G(q[0]) for q in Q], [q[1] for q in Q]) / 20)[:, None]
VO = VO * kurva([[0, 1], [3.1, 0.5], [9.0, 0.5], [9.2, 0], [38.8, 0], [39.0, -1.5], [41.5, -1.5], [41.6, 0.5], [42.5, 0], [54.7, 0.5], [55.1, -3.5], [56.7, -3.5], [56.9, 0], [64.4, 0], [64.5, 1], [68.6, 0.5], [68.8, -1.5], [70.9, -2.5],
                  [77.3, -4], [78.4, -4], [80.9, -4.5], [81.1, 1.5], [84.9, 0.5], [90.2, 0.5], [90.3, 1.5], [98.0, 0.5], [102.7, 0.5], [102.8, 1.5], [104.0, 0], [107.3, 0.5], [107.4, 1.5], [108.6, 0], [111.3, -1.5], [111.4, 2.5], [112.0, 0.5], [117.9, 0.5]])
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/musik.wav", "-af", "loudnorm=I=-18:TP=-1:LRA=20,acompressor=threshold=-26dB:ratio=5:attack=4:release=180:makeup=2", "-ar", str(SR), "_sfx/musik_rata.wav"], check=True)
MU = baca("_sfx/musik_rata.wav"); MU = np.pad(MU, ((0, max(0, N - len(MU))), (0, 0)))[:N]; MU = saring(MU, 35)
wavfile.write("_sfx/m.wav", SR, (MU / np.abs(MU).max() * 0.9 * 32767).astype(np.int16))
MU = MU / np.abs(MU).max() * 0.9 * 10 ** ((-25.5 - lufs("_sfx/m.wav")) / 20); env = np.sqrt(np.convolve((VO ** 2).mean(1)[::441], np.ones(12) / 12, "same"))
duk = np.interp(np.arange(N), np.arange(len(env)) * 441, np.convolve(np.clip(env / 0.12, 0, 1), np.ones(25) / 25, "same")); MU *= 10 ** (np.interp(duk, [0, 1], [3.0, -3.0]) / 20)[:, None]
k1 = 79.87   # KRAK es dipecah: musik putus sampai plot twist
MU *= kurva([[0, 1], [9.0, 1], [9.2, 0], [10.6, 0], [10.8, -2], [17.2, -2], [17.4, 0], [24.0, 0], [24.2, -2], [37.3, -1], [37.4, 1], [38.8, 0], [39.0, -2], [41.5, -2], [41.58, 1], [42.5, -1], [48.7, -1], [52.7, 0], [54.7, 0.5], [54.8, 2], [55.1, -6], [56.7, -6],
              [56.85, 0], [64.4, 0], [64.48, 2], [68.6, 1], [68.8, -3], [70.9, -4], [75.6, -5], [77.6, -9], [78.4, -12], [k1 - 0.05, -12], [k1, -40], [81.04, -40], [81.08, 1.5], [82.0, 2.5], [89.9, 1.5], [90.3, 3], [92, 2], [98.0, 0], [102.7, 0], [102.78, 2],
              [103.2, -2], [104.9, 0], [107.3, 0.5], [107.38, 2.5], [108.6, 0], [108.7, -3], [111.3, -3], [111.38, 2], [112.0, 3.5], [113.0, 1], [117.9, 1]])
akhir = np.interp(tt, [0, DUR - 0.3, DUR], [1, 1, 0])[:, None]; C = (VO + SF + ME + MU) * akhir
wavfile.write("_sfx/campur.wav", SR, (C * 0.5).astype(np.float32)); g = -15 - lufs("_sfx/campur.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "_sfx/campur.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.7:level=false", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "audio-hujan.m4a"], check=True)
L = SF + ME + MU; r = []
for w, a, b, no, sp in KT: i, j = max(0, int(a * SR)), int(b * SR); r.append((db(np.sqrt((VO[i:j] ** 2).mean())) - db(np.sqrt((L[i:j] ** 2).mean())), w, a))
r.sort(); print(len(EV), "SFX | akhir", lufs("audio-hujan.m4a"), "LUFS | selisih VO-latar median", round(np.median([q[0] for q in r]), 1), "dB | terendah:", [(w, round(a, 1), round(q, 1)) for q, w, a in r[:12]])
print(subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio-hujan.m4a", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr[-420:])
for q, w, a in r[:4]:
    i = int(a * SR); j = i + int(0.15 * SR); print("  rinci", w, a, {n: round(db(np.sqrt((X[i:j] ** 2).mean())), 1) for n, X in (("VO", VO), ("SFX", SF), ("ambien", ME), ("musik", MU))}, [ev for ev in EV if a - 3 < ev[0] <= a + 0.1])
