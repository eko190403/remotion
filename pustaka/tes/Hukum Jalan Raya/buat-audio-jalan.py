"""AUDIO "HUKUM JALAN RAYA": python "Hukum Jalan Raya/buat-audio-jalan.py" (dari folder tes)
 VO dipotong per kalimat & ditata ke garis waktu -> vo/vo_utuh.wav (utuh, untuk lip-sync) dan VO ber-TIIT; + SFX + musik -> audio-jalan.m4a
 Juga menulis kata-jalan.js (KATA_JALAN untuk subtitle, BARIS_JALAN untuk mulut, WAKTU_JALAN untuk adegan)."""
import numpy as np, subprocess, glob, os, json, re
D = os.path.dirname(os.path.abspath(__file__)); TES = os.path.dirname(D); SR = 44100
os.makedirs(D + "/vo", exist_ok=True); os.makedirs(D + "/_sfx", exist_ok=True)
def muat(f, rate=1.0):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", f"asetrate={int(SR*rate)},aresample={SR}" if rate != 1 else "anull", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(np.float64)
def muat44(f, rate=1.0):
    x = muat(f); 
    return x if rate == 1 else np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def tulis(f, x):
    x = np.atleast_2d(x); x = x if x.shape[0] == 2 else np.vstack([x, x])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", f], input=x.T.astype(np.float32).tobytes(), check=True)
DUR = 46.4; SISIP = 1.2; N = int(DUR * SR)
vo = muat(glob.glob(D + "/ElevenLabs*.mp3")[0]); vo /= np.abs(vo).max()
KA = 0.13   # "Ka" dibiarkan terdengar sekian detik sejak letupan K, baru TIIT. Angka pertama TIIT di bawah = letak letupan K terukur
# id: (mulai & akhir di rekaman, mulai di video, TIIT di rekaman [a,b] atau None, kata subtitle)
X = "K****NG"   # subtitle sensor (pilihan user): K, bintang, NG
SEG = {
 "A": (0.00, 1.18, 1.62, (0.075, 0.55), [X, "NI", "MOTOR!"]), "B": (1.42, 2.56, 3.20, None, ["Nyelip", "kayak", "kecoa!"]), "C": (2.86, 4.20, 5.35, None, ["Semoga", "ban", "lu", "bocor!"]),
 "D": (4.48, 5.74, 10.62, (4.65, 5.10), [X, "NI", "MOBIL!"]), "E": (5.94, 7.16, 11.98, None, ["Jalan", "punya", "nenek", "lu?!"]),
 "F": (7.48, 8.60, 20.95, (7.99, 8.52), ["Motor", X + "!"]), "G": (8.74, 9.86, 22.15, (9.265, 9.78), ["Mobil", X + "!"]), "H": (10.08, 11.62, 23.35, (11.065, 11.55), ["Sopir", "bus", "juga", X + "!"]),
 "I": (11.93, 13.74, 28.95, (13.085, 13.65), ["SEMUA", "KENDARAAN", X + "!!!"]), "J": (13.95, 15.32, 37.85, (14.165, 14.69), [X, "NI", "ORANG!!!"]),
 "K": (15.93, 16.98, 41.3, None, ["Di", "jalan", "raya,"]), "L": (17.18, 18.40, 42.48, None, ["kita", "semua", "Joni."]), "M": (18.66, 20.11, 43.92, None, ["Cuma", "beda", "kendaraan."]) }
# GREGET tiap umpatan (0..1.2), makin hari makin meledak: mengatur hentakan, TIIT, dan (lewat WAKTU_JALAN.MAKI) zoom, getar, muka merah
G = dict(A=0.6, D=0.75, F=0.5, G=0.65, H=0.9, I=1.1, J=1.2); MAKI = {k: (SEG[k][2] + SEG[k][3][0] - SEG[k][0], SEG[k][2] + SEG[k][3][1] - SEG[k][0]) for k in G}
utuh, bl, tiit = np.zeros(N), np.zeros((2, N)), np.zeros(N)
def pasang(bus, x, t, g=1.0):
    i = int(t * SR); n = min(len(x), N - i); bus[..., i:i + n] += x[:n] * g
def fade(x, a=0.008, b=0.03):
    x = x.copy(); na, nb = int(a * SR), int(b * SR); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb); return x
def keras(x): return np.sqrt(np.mean(x[np.abs(x) > 0.05 * np.abs(x).max()] ** 2))
ACU = np.median([keras(vo[int(SEG[k][0] * SR):int(SEG[k][1] * SR)]) for k in "ABCDEFGHI"])
for k, (a, b, t, bp, _) in SEG.items():
    x = fade(vo[int(a * SR):int(b * SR)]); pasang(utuh, x, t)
    y = x.copy()
    if k in "KLM": g = ACU * 10 ** (-2.5 / 20) / keras(x); y = np.tanh(y * g / 0.9) * 0.9; print("penutup", k, "gain dB", round(20 * np.log10(g), 1))   # penutup direkam pelan: diangkat, tetap sedikit lebih tenang dari teriakan
    if bp:
        k0 = int((bp[0] - a) * SR); bp = (bp[0] + KA, bp[1]); p0 = int((bp[0] - a) * SR); ka = np.ones(len(y)); ka[max(0, k0 - 200):p0] = 2.0; ka[max(0, k0 - 200):k0 + int(0.035 * SR)] = 3.0; ka = np.convolve(ka, np.ones(220) / 220, "same"); y = np.tanh(y * ka) if ka.max() > 1 else y   # "Ka" dikeraskan
        p, q = int((bp[0] - a) * SR), int((bp[1] - a) * SR); r = int(0.006 * SR); m = np.ones(len(y)); m[p:q] = 0; m = np.convolve(m, np.ones(r) / r, "same"); y *= m
        L = (bp[1] - bp[0]); s = np.arange(int(L * SR)) / SR; w = np.tanh(2.2 * np.sin(2 * np.pi * 1000 * s)) ; w = np.convolve(w, np.ones(7) / 7, 'same'); pasang(tiit, fade(w, 0.002, 0.006), t + bp[0] - a, 0.27 + 0.07 * G[k]); y = np.tanh(y * (1 + 0.7 * G[k])) / np.tanh(1 + 0.7 * G[k])   # suara serak-teriak
    if k == "J":   # tiga Joni: lapis nada & waktu sedikit berbeda, kiri-tengah-kanan
        for rate, dt, gL, gR in ((1.0, 0.0, 0.75, 0.75), (0.93, -0.011, 0.75, 0.25), (1.08, 0.021, 0.25, 0.75)):
            z = y if rate == 1 else np.interp(np.arange(0, len(y) - 1, rate), np.arange(len(y)), y); pasang(bl[0], z, t + dt, gL); pasang(bl[1], z, t + dt, gR)
    else: pasang(bl[0], y, t); pasang(bl[1], y, t)
tulis(D + "/vo/vo_utuh.wav", utuh)
i0, i1 = int(SEG["I"][2] * SR), int((SEG["I"][2] + 1.9) * SR)   # teriakan ke langit bergema, TIIT-nya ikut bergema
gm = np.convolve(bl[0, i0:i1] + tiit[i0:i1], np.ones(12) / 12, "same")
for j, v in ((1, 0.30), (2, 0.16), (3, 0.08)): pasang(bl[j % 2], gm, SEG["I"][2] + 0.24 * j, v); pasang(bl[(j + 1) % 2], gm, SEG["I"][2] + 0.24 * j, v * 0.45)

# ---------------- SFX ----------------
sf = np.zeros((2, N)); rng = np.random.default_rng(7)
def cari(n):
    for p in glob.glob(TES + "/*/_sfx*/" + n + ".wav"):
        if "Hukum Jalan Raya" not in p: return p
    raise SystemExit("sampel tidak ada: " + n)
def sfx(t, n, v, rate=1.0, d=None, pan=0.0):
    x = muat44(n if os.path.sep in n or "/" in n else cari(n), rate); x = x / max(1e-9, np.abs(x).max())
    if d: x = fade(x[:int(d * SR)], 0.004, min(0.2, d / 3))
    pasang(sf[0], x, t, v * (1 - max(0, pan))); pasang(sf[1], x, t, v * (1 + min(0, pan)))
def nada(t, x, v, pan=0.0): pasang(sf[0], x, t, v * (1 - max(0, pan))); pasang(sf[1], x, t, v * (1 + min(0, pan)))
def klakson(d, f=(392, 494), kasar=6):
    s = np.arange(int(d * SR)) / SR; x = sum(np.tanh(kasar * np.sin(2 * np.pi * q * s)) for q in f) / len(f); x = np.convolve(x, np.ones(9) / 9, "same"); return fade(x, 0.012, 0.05)
def mesin(d, f0, f1, v0=0.3, v1=1.0):   # mesin motor: denyut letupan + desis
    n = int(d * SR); f = np.linspace(f0, f1, n); ph = np.cumsum(f) / SR; x = np.tanh(3 * np.sin(2 * np.pi * ph)) * 0.6 + 0.4 * np.sin(4 * np.pi * ph + 1); x *= 0.75 + 0.25 * np.convolve(rng.standard_normal(n), np.ones(40) / 6.3, "same"); x = np.convolve(x, np.ones(24) / 24, "same"); return fade(x * np.linspace(v0, v1, n), 0.05, 0.15)
def decit(d, f=1150, turun=0.22):   # ban mendecit
    n = int(d * SR); s = np.arange(n) / SR; ph = np.cumsum(f * (1 - turun * s / d) * (1 + 0.012 * np.sin(2 * np.pi * 37 * s))) / SR; b = np.convolve(rng.standard_normal(n), np.ones(5) / 5, "same"); x = np.sin(2 * np.pi * ph) * 0.6 + 0.35 * np.sin(2 * np.pi * ph * 1.52) + 0.5 * b * np.sin(2 * np.pi * ph); return fade(x, 0.015, d * 0.35)
def kreek():   # spion plastik tergesek: denyut gesek makin jarang + hantaman
    d = 0.42; n = int(d * SR); s = np.arange(n) / SR; laju = np.cumsum(95 - 130 * s) / SR; p = (np.sin(2 * np.pi * laju) > 0.86).astype(float); x = p * rng.standard_normal(n); x = np.convolve(x, np.sin(2 * np.pi * 1700 * np.arange(160) / SR) * np.exp(-np.arange(160) / 45), "same"); x /= np.abs(x).max(); k = np.exp(-s * 45) * np.sin(2 * np.pi * 150 * s); return fade(x * np.exp(-s * 3.2) + 0.9 * k, 0.002, 0.08)
KR = kreek()
KENA1, KENA2 = 0.95, 14.25
for t0, k in ((0.0, KENA1), (13.3, KENA2)):   # hook & Selasa: bunyi sama persis
    nada(t0, mesin(1.6, 95, 150, 0.35, 1.0), 0.10, -0.2); nada(k, KR, 0.42, 0.2)
nada(5.0, mesin(1.3, 150, 100, 1.0, 0.1), 0.09, -0.3)                       # motor menjauh
nada(7.2, mesin(1.9, 78, 92, 0.8, 1.0), 0.045)                             # motor jalan santai
nada(8.76, decit(0.5, 1050), 0.17, 0.2)                                     # S6a mobil depan ngerem mendadak
nada(9.15, decit(0.85, 1500, 0.55), 0.24, -0.1); nada(9.2, decit(0.8, 1130, 0.5), 0.12, 0.2)   # S6b-c motor ngerem, nada melorot saat gerak lambat
nada(14.9, mesin(1.3, 48, 56, 1.0, 0.7), 0.10)                              # bus lewat
sfx(15.1, "desis", 0.05, 1.0, 0.5)
nada(17.28, decit(1.5, 900, 0.75), 0.2); nada(17.3, decit(1.3, 640, 0.7), 0.1, 0.3)   # rem bus, melorot selama gerak lambat
n_ = int(1.85 * SR); z_ = np.arange(n_) / n_; nada(17.7, fade(np.convolve(rng.standard_normal(n_), np.ones(30) / 5.5, "same") * z_ ** 2.2, 0.05, 0.01), 0.14)   # desir makin dekat ke ketiak
for t, v in ((18.0, 0.20), (18.22, 0.15), (18.65, 0.26), (18.85, 0.20), (19.1, 0.32), (19.27, 0.25)): nada(t, fade(np.sin(2 * np.pi * np.cumsum(62 + 30 * np.exp(-np.arange(int(0.2 * SR)) / SR * 40)) / SR) * np.exp(-np.arange(int(0.2 * SR)) / SR * 16), 0.003, 0.05), v)   # detak jantung, makin keras
sfx(19.55, "plok", 0.42, 0.8)
s_ = np.arange(int(0.5 * SR)) / SR; nada(19.95, fade(np.tanh(2 * np.sin(2 * np.pi * np.cumsum(190 - 130 * s_ / 0.5 + 22 * np.sin(2 * np.pi * 13 * s_)) / SR)), 0.02, 0.2), 0.13)   # "bleh"
nada(25.55, mesin(1.2, 80, 110, 0.4, 1.0), 0.08, -0.4); sfx(26.15, "byurPanjang", 0.34, 1.0, 1.3)
for t in (27.55, 27.82): nada(t, klakson(0.17, (620, 780)), 0.15, 0.2)       # tin tin!
sfx(27.7, "tuing1", 0.07)
nada(31.75, mesin(0.6, 70, 130, 0.2, 1.0), 0.11, -0.3); nada(31.8, mesin(0.55, 45, 62, 0.2, 1.0), 0.12, 0.3)   # tiga kendaraan menerjang
nada(32.28, decit(1.2, 1150, 0.45), 0.17, -0.5); nada(32.58, decit(0.95, 1480, 0.5), 0.15, 0.0); nada(32.88, decit(0.7, 800, 0.4), 0.2, 0.5)   # rem mobil, motor, bus; nada melorot saat gerak lambat
for t in (33.72, 33.8, 33.88): sfx(t, "tik", 0.12)                         # Joni tetap ngetik
nada(34.06, klakson(0.35, (392, 494)), 0.12, -0.2); nada(36.75, klakson(0.5, (233, 294, 349)), 0.13, 0.2)
sfx(35.15, "swish", 0.09); sfx(35.32, "plok", 0.10, 1.4)                         # helm dibuka
for t in (39.82, 40.32): sfx(t, "tik", 0.16)                                # kedip dua kali
for t, f, v in ((45.35, (392, 494), 0.045), (45.65, (620, 780), 0.04)): nada(t, klakson(0.2, f), v)
tulis(D + "/_sfx/sfx.wav", sf)

def hantam(d=0.42):   # jedug rendah + tepukan, tepat di huruf K
    n = int(d * SR); s = np.arange(n) / SR; x = np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(48 + 120 * np.exp(-s * 30)) / SR) * np.exp(-s * 9)); k = np.convolve(rng.standard_normal(n), np.ones(6) / 6, "same") * np.exp(-s * 70); return fade(x + 0.9 * k, 0.001, 0.1)
HT = hantam()
for k, (a, b) in MAKI.items(): nada(a - 0.005, HT, 0.42 * G[k])
nada(33.56, HT, 0.42); nada(19.55, HT, 0.36); nada(9.96, HT, 0.26); nada(10.32, HT, 0.36)   # roda berhenti sejengkal dari bemper (impact frame), lalu ekor motor jatuh
tulis(D + "/_sfx/sfx.wav", sf)

# ---------------- musik (skor di buat-musik-jalan.js) ----------------
subprocess.run(["node", D + "/buat-musik-jalan.js", str(DUR - SISIP)], check=True)
mu = os.path.join(D, "_sfx", "musik.wav"); r = subprocess.run(["ffmpeg", "-v", "error", "-i", mu, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
m = np.frombuffer(r, np.float32).reshape(-1, 2).T.astype(np.float64); q_ = int(18.5 * SR); m = np.concatenate([m[:, :q_], np.zeros((2, int(SISIP * SR))), m[:, q_:]], 1)   # skor musik memakai garis waktu lama; jeda gerak lambat ketiak disisipkan di bagian yang memang dihening-kan
m = np.pad(m, ((0, 0), (0, max(0, N - m.shape[1]))))[:, :N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 0.01 * np.abs(x).max()] ** 2)); rv = rms(bl); m *= rv * 10 ** (-9 / 20) / rms(m)   # musik ±9 dB di bawah VO
e = np.convolve(np.abs(bl).mean(0), np.ones(4410) / 4410, "same"); m *= 1 - 0.35 * np.clip(e / (e.max() * 0.35), 0, 1)
tw = np.arange(N) / SR
for k, (a, b) in MAKI.items(): m *= 1 - 0.9 * np.clip((tw - a + (1.75 if k == 'D' else 0.30)) / 0.08, 0, 1) * np.clip((b + 0.05 - tw) / 0.08, 0, 1)   # musik menahan napas sebelum umpatan
m *= 1 - 0.9 * np.clip((tw - 17.3) / 0.1, 0, 1) * np.clip((20.4 - tw) / 0.3, 0, 1)   # ketiak: musik menahan napas
m *= 1 - 0.95 * np.clip((tw - 33.3) / 0.2, 0, 1) * np.clip((34.15 - tw) / 0.15, 0, 1)   # hening sesaat: semua berhenti, Joni masih ngetik
mix = bl + tiit + sf * 0.85 + m; mix[:, -int(0.35 * SR):] *= np.linspace(1, 0, int(0.35 * SR)); tulis(D + "/_sfx/campur.wav", mix / max(1, np.abs(mix).max()))
def lufs(f): return float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="ignore").stderr)[-1])
g = -15 - lufs(D + "/_sfx/campur.wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", D + "/_sfx/campur.wav", "-af", f"volume={g + 0.4:.2f}dB,aresample=176400,alimiter=limit=0.72:attack=2:release=40:level=false,aresample=44100", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", D + "/audio-jalan.m4a"], check=True)

# ---------------- kata, baris, waktu ----------------
TEKS = {"A": "Kampret ni motor", "B": "Nyelip kayak kecoa", "C": "Semoga ban lu bocor", "D": "Kampret ni mobil", "E": "Jalan punya nenek lu", "F": "Motor kampret", "G": "Mobil kampret", "H": "Sopir bus juga kampret", "I": "Semua kendaraan kampret", "J": "Kampret ni orang", "K": "Di jalan raya", "L": "kita semua Joni", "M": "Cuma beda kendaraan"}
KATA, BARIS = [], []
for i, (k, (a, b, t, bp, ks)) in enumerate(SEG.items(), 1):
    e = t + b - a - 0.08; pj = [len(w) + 2 if X not in w else 8 for w in ks]; c = t
    for w, p in zip(ks, pj): d = (e - t) * p / sum(pj); KATA.append([w, round(c, 2), round(c + d, 2), i, "VO" if k in "KLM" else "Joni"]); c += d
    BARIS.append(dict(id=k, t0=t, t1=round(e, 2), teks=TEKS[k], siapa={"J": "Semua"}.get(k, "VO" if k in "KLM" else "Joni")))
open(D + "/kata-jalan.js", "w", encoding="utf8").write("/* dibuat buat-audio-jalan.py: jangan disunting tangan */\nwindow.KATA_JALAN = " + json.dumps(KATA, ensure_ascii=False) + ";\nwindow.BARIS_JALAN = " + json.dumps(BARIS, ensure_ascii=False) + f";\nwindow.WAKTU_JALAN = {{ KENA1: {KENA1}, KENA2: {KENA2}, DUR: {DUR}, MAKI: {json.dumps([dict(id=k, t=round(a, 3), t1=round(b, 3), g=G[k]) for k, (a, b) in MAKI.items()])} }};\n")
print("LUFS akhir", lufs(D + "/audio-jalan.m4a"), "gain", round(g, 1))
