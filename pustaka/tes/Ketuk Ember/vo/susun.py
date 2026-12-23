# Susun VO Ketuk Ember: 1 file ElevenLabs (narator lalu dialog per karakter) -> urutan cerita.
# hasil: vo_susun.wav (-16 LUFS), kata.json [kata, mulai, akhir, no_kalimat, pembicara], potongan.json (peta waktu)
import json, re, os, glob, difflib, subprocess
import numpy as np
from scipy.io import wavfile
class sf:   # pengganti soundfile: wav float mono
    @staticmethod
    def read(f):
        r, x = wavfile.read(f); x = x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else (2147483648.0 if x.dtype == np.int32 else 1.0))
        return (x.mean(axis=1) if x.ndim > 1 else x), r
    @staticmethod
    def write(f, x, r): wavfile.write(f, r, (np.clip(x, -1, 1) * 32767).astype(np.int16))

d = os.path.dirname(os.path.abspath(__file__)); os.chdir(d)
SR = 44100
src = glob.glob("../ElevenLabs*.mp3")[0]
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", str(SR), "asli.wav"], check=True)
A, _ = sf.read("asli.wav"); H = json.load(open("mentah.json", encoding="utf8"))   # [kata, mulai, akhir]

# ---- naskah per karakter (tag [..] dibuang), urutan sama dengan audio ----
teks = open("../naskah_elevenlabs_per_karakter.txt", encoding="utf8").read()
blok = re.split(r"\n(?=NARATOR|PAK SARMIN|TUKANG GALON)", teks)
KAL = []   # (pembicara, kalimat)
for b in blok:
    b = b.strip();
    if not b: continue
    nama, isi = b.split("\n", 1); sp = {"NARATOR": "narator", "PAK SARMIN": "sarmin", "TUKANG GALON": "galon"}[nama.strip()]
    for par in [p.strip() for p in isi.split("\n\n") if p.strip()]:
        KAL.append((sp, re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", "", par)).strip()))
kata = [(w, i, sp) for i, (sp, k) in enumerate(KAL) for w in k.split()]

# ---- selaraskan naskah dengan transkrip ----
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
sm = difflib.SequenceMatcher(None, [n(k[0]) for k in kata], [n(h[0]) for h in H], autojunk=False); T = [None] * len(kata)
for a, b, c in sm.get_matching_blocks():
    for i in range(c): T[a + i] = (H[b + i][1], H[b + i][2])
for tag, a0, a1, b0, b1 in sm.get_opcodes():
    if tag == "equal": continue
    print("beda:", tag, [k[0] for k in kata[a0:a1]], "<-", [h[0] for h in H[b0:b1]])
    if tag == "replace":
        s, e = H[b0][1], H[b1 - 1][2]; L = sum(len(k[0]) for k in kata[a0:a1]); x = s
        for i in range(a0, a1): y = x + (e - s) * len(kata[i][0]) / L; T[i] = (x, y); x = y
for i in range(len(T)):   # kata yang tak terdengar whisper: sisipkan di antara tetangga
    if T[i] is None:
        p = next(T[j] for j in range(i - 1, -1, -1) if T[j]); q = next(T[j] for j in range(i + 1, len(T)) if T[j]); T[i] = (p[1], q[0])

# ---- rentang tiap kalimat paragraf (dengan bantalan di jeda) ----
def rentang(i):
    idx = [j for j, k in enumerate(kata) if k[1] == i]; a, b = T[idx[0]][0], T[idx[-1]][1]
    pa = T[idx[0] - 1][1] if idx[0] > 0 else 0; nb = T[idx[-1] + 1][0] if idx[-1] + 1 < len(T) else len(A) / SR
    return max(a - 0.1, (pa + a) / 2, 0), min(b + 0.14, (b + nb) / 2)
R = [rentang(i) for i in range(len(KAL))]

# ---- urutan cerita: dialog disisipkan setelah kalimat narator ----
NAR = [i for i, k in enumerate(KAL) if k[0] == "narator"]; S = [i for i, k in enumerate(KAL) if k[0] == "sarmin"]; G = [i for i, k in enumerate(KAL) if k[0] == "galon"]
cari = lambda awal: next(i for i in NAR if KAL[i][1].startswith(awal))
SISIP = {cari("Hari pertama"): S[0], cari("Tukang galon lewat"): G[0], cari("Besoknya"): G[1], cari("Pak Sarmin nyerah"): S[1], cari("Banjir surut"): G[2]}
URUT = []
for i in NAR:
    URUT.append(i)
    if i in SISIP: URUT.append(SISIP[i])

NADA = {"narator": 0, "sarmin": -1.5, "galon": 1.0}   # semiton: Sarmin lebih berat, galon lebih muda
JEDA_DIALOG = 0.22
def ambil(i):
    a, b = R[i]; x = A[int(a * SR):int(b * SR)].copy(); f = int(0.006 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    sp = KAL[i][0]
    if NADA[sp]:
        sf.write("_tmp_in.wav", x, SR)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "_tmp_in.wav", "-af", f"rubberband=pitch={2 ** (NADA[sp] / 12):.5f}:formant=preserved", "_tmp_out.wav"], check=True)
        x, _ = sf.read("_tmp_out.wav"); x = x[:int((b - a) * SR)]
    return x

out, peta, KATA, t = [], [], [], 0.0
for k, i in enumerate(URUT):
    sp = KAL[i][0]; prev = KAL[URUT[k - 1]][0] if k else "narator"
    if k and (sp != "narator" or prev != "narator"):   # jeda kecil di sekitar dialog
        out.append(np.zeros(int(JEDA_DIALOG * SR))); t += JEDA_DIALOG
    x = ambil(i); a, b = R[i]
    for j, kk in enumerate(kata):
        if kk[1] == i: KATA.append([kk[0], round(t + T[j][0] - a, 3), round(t + T[j][1] - a, 3), k + 1, sp])
    peta.append({"no": k + 1, "pembicara": sp, "asal": [round(a, 3), round(b, 3)], "mulai": round(t, 3), "akhir": round(t + len(x) / SR, 3), "teks": KAL[i][1]})
    out.append(x); t += len(x) / SR
Y = np.concatenate(out)
sf.write("_tmp_susun.wav", Y, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "_tmp_susun.wav", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "vo_susun.wav"], check=True)
for f in ("_tmp_in.wav", "_tmp_out.wav", "_tmp_susun.wav"):
    if os.path.exists(f): os.remove(f)
json.dump(KATA, open("kata.json", "w", encoding="utf8"), ensure_ascii=False)
json.dump(peta, open("potongan.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
for p in peta: print(f"{p['no']:2d} {p['pembicara']:8s} {p['mulai']:7.2f}-{p['akhir']:7.2f}  {p['teks'][:70]}")
print("TOTAL", round(t, 2), "dtk")
