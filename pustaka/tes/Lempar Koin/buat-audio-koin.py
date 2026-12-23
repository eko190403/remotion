"""AUDIO "LEMPAR KOIN": python "Lempar Koin/buat-audio-koin.py" (dari folder tes)
 vo/<id>.wav (hasil pisah-vo.py) ditata ke garis waktu video -> vo/vo_utuh.wav (amplop lip-sync)
 + SFX hemat + musik (buat-musik-koin.js) -> audio-koin.m4a (-15 LUFS). Juga menulis kata-koin.js (KATA_KOIN, BARIS_KOIN, WAKTU_KOIN).
 VO hook J0 ("Mau mutusin pacar, aku nyuruh temenku lempar koin.") dipakai bila vo/J0.wav ada; bila belum, slotnya sunyi (subtitle tetap tampil)."""
import numpy as np, subprocess, glob, os, json, re
D = os.path.dirname(os.path.abspath(__file__)); TES = os.path.dirname(D); SR = 44100
os.makedirs(D + "/_sfx", exist_ok=True)
def muat(f, rate=1.0):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32).astype(np.float64)
    return x if rate == 1 else np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def tulis(f, x):
    x = np.atleast_2d(x); x = x if x.shape[0] == 2 else np.vstack([x, x])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", f], input=x.T.astype(np.float32).tobytes(), check=True)
DUR = 91.0; N = int(DUR * SR)
DAF = {d["id"]: d for d in json.load(open(D + "/vo/daftar_vo.json", encoding="utf8"))}
KW = list(json.load(open(D + "/_kata_vo.json", encoding="utf8")).values())[0]
# id -> (mulai di video, siapa [Joni|Dimas|Sinta|Penjual|VO = narasi Joni, mulut diam], teks naskah)
SEG = {
 "J0": (0.05, "VO", "Mau mutusin pacar, aku nyuruh temenku lempar koin."),
 "J2": (3.20, "VO", "Hubunganku kayak nasi putih: nggak salah, tapi nggak ada rasanya."),
 "J3": (11.50, "VO", "Mau lanjut, tapi hambar. Mau putus, belum siap."),
 "D1": (20.80, "Dimas", "Gampang. Lempar koin. Gambar: lanjut. Angka: putus."),
 "J4": (28.10, "Joni", "Masa hidup ditentuin koin?"),
 "D2": (30.00, "Dimas", "Lempar aja dulu."),
 "D3": (32.70, "Dimas", "Gambar."),
 "J5": (34.30, "Joni", "Best of three."),
 "D4": (36.60, "Dimas", "Gambar lagi."),
 "J6": (37.90, "Joni", "Best of five."),
 "D5": (40.30, "Dimas", "…Gambar."),
 "J7": (41.55, "Joni", "Best of seven."),
 "D6": (42.70, "Dimas", "Jon, ini udah skor tiga-nol."),
 "J8": (45.10, "Joni", "Itu babak penyisihan."),
 "D7": (48.60, "Dimas", "Angka."),
 "J1": (49.50, "Joni", "YES!"),
 "D8": (51.60, "Dimas", "Skornya masih tiga-satu, lho."),
 "D9": (54.00, "Dimas", "Nah. Itu jawabanmu."),
 "J9": (57.30, "VO", "Yang bikin aku takut bukan hasil lemparannya. Tapi kenapa aku girang."),
 "J10": (62.10, "Joni", "Sin, aku mau ngomong…"),
 "S1": (62.90, "Sinta", "Jon, aku juga mau ngomong…"),
 "J11": (65.60, "Joni", "(ketawa)"),
 "S2": (65.70, "Sinta", "(ketawa)"),
 "S3": (66.50, "Sinta", "Kamu juga ngerasa, ya?"),
 "J12": (68.00, "Joni", "Iya."),
 "P1": (73.10, "Penjual", "Mas, Mbak, kami mau tutup, ya…"),
 "S4": (77.90, "Sinta", "Makasih ya, Jon."),
 "J13": (79.20, "Joni", "Makasih juga, Sin."),
 "J14": (80.60, "VO", "Malam itu kami putus. Dan itu obrolan paling seru kami selama setahun terakhir."),
 "J15": (87.50, "Joni", "…Kok malah asik pas udah putus?"),
}
def fade(x, a=0.006, b=0.04):
    x = x.copy(); na, nb = min(len(x) // 3, int(a * SR)), min(len(x) // 3, int(b * SR)); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb); return x
def keras(x): return np.sqrt(np.mean(x[np.abs(x) > 0.05 * np.abs(x).max()] ** 2))
def pasang(bus, x, t, g=1.0):
    i = int(t * SR); n = min(len(x), N - i); bus[..., i:i + n] += x[:n] * g
utuh, vo = np.zeros(N), np.zeros((2, N)); POT = {}
ADA = {k: os.path.exists(D + f"/vo/{k}.wav") for k in SEG}
ACU = np.median([keras(muat(D + f"/vo/{k}.wav")) for k in SEG if ADA[k] and not k in ("J11", "S2")])
for k, (t, siapa, teks) in SEG.items():
    if not ADA[k]:   # belum direkam: perkiraan durasi dari jumlah kata (2,6 kata/dtk) untuk subtitle
        POT[k] = (t, round(t + max(0.8, len(teks.split()) / 2.6), 3)); print(k, "BELUM ADA REKAMAN (sunyi)", POT[k]); continue
    x = fade(muat(D + f"/vo/{k}.wav")); g = np.clip(ACU / keras(x), 10 ** (-3 / 20), 10 ** (4 / 20))
    if k in ("J11", "S2"): g = np.clip(g, 0.6, 1.2) * 0.85   # tawa jangan menenggelamkan
    pan = {"Joni": 0.06, "Dimas": -0.1, "Sinta": -0.08, "Penjual": 0.12}.get(siapa, 0.0)
    pasang(utuh, x * g, t); pasang(vo[0], x * g * (1 - max(0, pan)), t); pasang(vo[1], x * g * (1 + min(0, pan)), t)
    POT[k] = (t, round(t + len(x) / SR, 3)); print(k, "mulai", t, "akhir", POT[k][1], "gain dB", round(20 * np.log10(g), 1))
tulis(D + "/vo/vo_utuh.wav", utuh)
for a, b in zip(list(SEG)[:-1], list(SEG)[1:]):
    if POT[a][1] > POT[b][0] + 0.02 and (a, b) not in (("J10", "S1"), ("J11", "S2")): print("!! TUMPANG", a, b, POT[a][1], POT[b][0])

# ---------------- SFX (hemat: aksi penting saja, ±30) ----------------
sf = np.zeros((2, N)); rng = np.random.default_rng(7)
def cari(n):
    for p in glob.glob(TES + "/*/_sfx*/" + n + ".wav"):
        if "Lempar Koin" not in p: return p
    raise SystemExit("sampel tidak ada: " + n)
def sfx(t, n, v, rate=1.0, d=None, pan=0.0):
    x = muat(cari(n), rate); x = x / max(1e-9, np.abs(x).max())
    if d: x = fade(x[:int(d * SR)], 0.004, min(0.2, d / 3))
    pasang(sf[0], x, t, v * (1 - max(0, pan))); pasang(sf[1], x, t, v * (1 + min(0, pan)))
LEMPAR = [(31.2, 0.75), (35.1, 0.75), (38.8, 0.75), (46.7, 1.4)]   # (mulai, lama di udara) — sama dengan adegan_koin.js
sfx(0.0, "ting", 0.10, 1.15)                                  # hook: koin dijentik
sfx(0.15, "swish", 0.05, 0.7, 0.8)                            # koin melayang ke lensa
for t in (5.3, 8.1, 19.6): sfx(t, "tik", 0.05, 0.9)           # sendok menyentuh piring
for t in (7.7, 8.5, 9.6, 10.5, 16.6, 17.4, 18.2): sfx(t, "pop", 0.06, 1.1)   # gelembung chat
sfx(19.0, "napas", 0.10, 1.0, 1.2)                            # menghela napas
for t0, L in LEMPAR:
    sfx(t0 + 0.14, "ting", 0.11, 1.2)                         # jentik
    sfx(t0 + 0.14 + L, "tak", 0.10, 1.3, 0.2)                 # ditangkap telapak
sfx(46.85, "swish", 0.05, 0.6, 1.2)                           # lemparan terakhir lebih lama
sfx(49.95, "hentak", 0.07, 1.0, 0.4)                          # mendarat dari lompatan YES
for i, t in enumerate(np.arange(57.4, 61.6, 0.55)): sfx(t, "langkah1", 0.035, 1.0, 0.25, 0.15 if i % 2 else -0.15)   # langkah malam
sfx(57.2, "krik", 0.05, 1.0, 3.5)                             # jangkrik jalan
for t in (75.75, 76.45, 77.15): sfx(t, "klik", 0.09, 0.9)   # = PADAM di adegan_koin.js        # bohlam dimatikan satu-satu
for i, t in enumerate((85.4, 85.75, 86.1, 86.45, 86.8)): sfx(t, "tingHP", 0.06, 1.0 + 0.04 * i, 0.4, 0.2 if i % 2 else -0.2)   # notifikasi beruntun
tulis(D + "/_sfx/sfx.wav", sf)

# ---------------- musik ----------------
subprocess.run(["node", D + "/buat-musik-koin.js", str(DUR)], check=True)
r = subprocess.run(["ffmpeg", "-v", "error", "-i", D + "/_sfx/musik.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
m = np.frombuffer(r, np.float32).reshape(-1, 2).T.astype(np.float64); m = np.pad(m, ((0, 0), (0, max(0, N - m.shape[1]))))[:, :N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 0.01 * np.abs(x).max()] ** 2)); m *= rms(vo) * 10 ** (-9 / 20) / rms(m)   # musik ±9 dB di bawah VO
e = np.convolve(np.abs(vo).mean(0), np.ones(4410) / 4410, "same"); m *= 1 - 0.35 * np.clip(e / (e.max() * 0.35), 0, 1)
tw = np.arange(N) / SR
for a, b in ((48.45, 57.0),): m *= 1 - np.clip((tw - a) / 0.08, 0, 1) * np.clip((b - tw) / 0.6, 0, 1)   # hening yang disengaja: "Angka" -> YES -> "Itu jawabanmu"
mix = vo + sf * 0.85 + m; mix[:, -int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR)); tulis(D + "/_sfx/campur.wav", mix / max(1, np.abs(mix).max()))
def lufs(f): return float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="ignore").stderr)[-1])
g = -15 - lufs(D + "/_sfx/campur.wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", D + "/_sfx/campur.wav", "-af", f"volume={g + 0.4:.2f}dB,aresample=176400,alimiter=limit=0.72:attack=2:release=40:level=false,aresample=44100", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", D + "/audio-koin.m4a"], check=True)

# ---------------- kata, baris, waktu ----------------
KATA, BARIS = [], []
for i, (k, (t, siapa, teks)) in enumerate(SEG.items(), 1):
    t0, t1 = POT[k]; ks = teks.split()
    if teks.startswith("("): BARIS.append(dict(id=k, t0=t0, t1=round(t1 - 0.05, 2), teks="ha ha ha", siapa=siapa)); continue   # tawa: mulut bergerak, tanpa subtitle
    wh = [w for w in KW if DAF.get(k) and DAF[k]["mulai"] - 0.05 <= (w[0] + w[1]) / 2 < DAF[k]["akhir"]] if ADA[k] else []
    if k == "J0" and os.path.exists(D + "/vo/J0_kata.json"): wh = [[w[0], w[1]] for w in json.load(open(D + "/vo/J0_kata.json", encoding="utf8"))]   # hook direkam terpisah: waktu kata dari faster-whisper pada vo/J0.wav
    if k == "J0" and len(wh) == len(ks): tt = [(t0 + w[0], t0 + w[1]) for w in wh]
    elif wh and len(wh) == len(ks): ar = DAF[k]["mulai"]; tt = [(max(t0, t0 + w[0] - ar), t0 + w[1] - ar) for w in wh]
    else:
        pj = [len(w) + 2 for w in ks]; e_ = t1 - 0.08; tt, c = [], t0
        for p in pj: d = (e_ - t0) * p / sum(pj); tt.append((c, c + d)); c += d
    for w, (x, y) in zip(ks, tt): KATA.append([w, round(x, 2), round(min(y, t1), 2), i, siapa])
    BARIS.append(dict(id=k, t0=t0, t1=round(t1 - 0.05, 2), teks=teks, siapa=siapa))
KATA.sort(key=lambda w: w[1])
W = {k: v[0] for k, v in POT.items()}; W["DUR"] = DUR; W["AKHIR"] = {k: v[1] for k, v in POT.items()}
open(D + "/kata-koin.js", "w", encoding="utf8").write("/* dibuat buat-audio-koin.py: jangan disunting tangan */\nwindow.KATA_KOIN = " + json.dumps(KATA, ensure_ascii=False) + ";\nwindow.BARIS_KOIN = " + json.dumps(BARIS, ensure_ascii=False) + ";\nwindow.WAKTU_KOIN = " + json.dumps(W) + ";\n")
subprocess.run(["node", TES + "/amplop-vo.js", D + "/vo/vo_utuh.wav", D + "/amplop-koin.js", "AMPLOP_KOIN"], check=True)
print("LUFS akhir", lufs(D + "/audio-koin.m4a"), "gain", round(g, 1))
