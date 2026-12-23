"""PISAH VO "LEMPAR KOIN": python pisah-vo.py (dari folder Lempar Koin)
 Rekaman gabungan ElevenLabs (urutan: Dimas, Joni, Penjual, Sinta) -> vo/<id>.wav per kalimat.
 Batas kasar dari transkrip per kata (_kata_vo.json, faster-whisper), batas halus dari energi (tepi sunyi dirapikan)."""
import numpy as np, subprocess, glob, os, json
D = os.path.dirname(os.path.abspath(__file__)); SR = 44100; os.makedirs(D + "/vo", exist_ok=True)
SRC = glob.glob(D + "/ElevenLabs_2026-12-16T01_28_27*.mp3")[0]   # rekaman gabungan (hook J0 direkam terpisah, dipotong ke vo/J0.wav)
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
# id: (perkiraan mulai, perkiraan akhir, siapa, teks) — dari transkrip
L = [
 ("D1", 0.00, 7.36, "Dimas", "Gampang. Lempar koin. Gambar: lanjut. Angka: putus."),
 ("D2", 7.70, 8.62, "Dimas", "Lempar aja dulu."),
 ("D3", 9.80, 10.17, "Dimas", "Gambar."),
 ("D4", 10.82, 11.66, "Dimas", "Gambar lagi."),
 ("D5", 12.68, 13.42, "Dimas", "…Gambar."),
 ("D6", 13.82, 15.78, "Dimas", "Jon, ini udah skor tiga-nol."),
 ("D7", 16.54, 17.28, "Dimas", "Angka."),
 ("D8", 17.68, 19.38, "Dimas", "Skornya masih tiga-satu, lho."),
 ("D9", 19.80, 21.78, "Dimas", "Nah. Itu jawabanmu."),
 ("J1", 22.18, 22.76, "Joni", "YES!"),
 ("J2", 23.56, 27.58, "VO", "Hubunganku kayak nasi putih: nggak salah, tapi nggak ada rasanya."),
 ("J3", 27.90, 32.89, "VO", "Mau lanjut, tapi hambar. Mau putus, belum siap."),
 ("J4", 33.74, 35.44, "Joni", "Masa hidup ditentuin koin?"),
 ("J5", 35.82, 36.48, "Joni", "Best of three."),
 ("J6", 36.72, 37.44, "Joni", "Best of five."),
 ("J7", 37.62, 38.36, "Joni", "Best of seven."),
 ("J8", 38.80, 39.61, "Joni", "Itu babak penyisihan."),
 ("J9", 40.82, 45.06, "VO", "Yang bikin aku takut bukan hasil lemparannya. Tapi kenapa aku girang."),
 ("J10", 45.70, 47.48, "Joni", "Sin, aku mau ngomong…"),
 ("J11", 47.55, 48.35, "Joni", "(ketawa)"),
 ("J12", 48.44, 48.96, "Joni", "Iya."),
 ("J13", 49.36, 50.42, "Joni", "Makasih juga, Sin."),
 ("J14", 51.52, 56.88, "VO", "Malam itu kami putus. Dan itu obrolan paling seru kami selama setahun terakhir."),
 ("J15", 56.95, 59.22, "Joni", "…Kok malah asik pas udah putus?"),
 ("P1", 59.56, 61.98, "Penjual", "Mas, Mbak, kami mau tutup, ya…"),
 ("S1", 62.44, 64.48, "Sinta", "Jon, aku juga mau ngomong…"),
 ("S2", 64.55, 65.40, "Sinta", "(ketawa)"),
 ("S3", 65.48, 66.72, "Sinta", "Kamu juga ngerasa, ya?"),
 ("S4", 67.28, len(x) / SR, "Sinta", "Makasih ya, Jon."),
]
# batas manual di titik sunyi yang diukur (jendela otomatis jatuh di tengah kata/napas): id -> (jendela_awal, jendela_akhir)
JENDELA = {"J13": (None, 50.72), "J14": (50.72, None), "S1": (None, 64.85), "S2": (64.88, None)}
h = 441; e = np.sqrt(np.convolve(x * x, np.ones(h) / h, "same")) + 1e-9; db = 20 * np.log10(e / e.max())
def tepi(a, b):   # cari tepi suara di jendela [a,b] (detik), sisakan napas pendek
    i, j = int(a * SR), int(b * SR); on = np.where(db[i:j] > -42)[0]
    if len(on) == 0: return None
    return (i + max(0, on[0] - int(0.03 * SR))) / SR, (i + min(j - i, on[-1] + int(0.09 * SR))) / SR
out = []
for k, (id_, a, b, siapa, teks) in enumerate(L):
    lo = (L[k - 1][2] + a) / 2 if k else 0.0; hi = (b + L[k + 1][1]) / 2 if k + 1 < len(L) else len(x) / SR   # jendela = tengah jeda ke kalimat tetangga
    jl = JENDELA.get(id_, (None, None)); lo = jl[0] if jl[0] is not None else lo; hi = jl[1] if jl[1] is not None else hi
    t = tepi(lo, hi)
    if not t: print(id_, "TIDAK ADA SUARA"); continue
    s0, s1 = t; seg = x[int(s0 * SR):int(s1 * SR)].copy(); n = min(len(seg) // 3, int(0.006 * SR)); seg[:n] *= np.linspace(0, 1, n); m = min(len(seg) // 3, int(0.04 * SR)); seg[-m:] *= np.linspace(1, 0, m)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", D + f"/vo/{id_}.wav"], input=seg.astype(np.float32).tobytes(), check=True)
    out.append(dict(id=id_, siapa=siapa, teks=teks, mulai=round(s0, 3), akhir=round(s1, 3), durasi=round(s1 - s0, 2)))
    print(f"{id_:4} {siapa:7} {s0:6.2f}-{s1:6.2f} ({s1 - s0:4.2f} dtk)  {teks}")
json.dump(out, open(D + "/vo/daftar_vo.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
