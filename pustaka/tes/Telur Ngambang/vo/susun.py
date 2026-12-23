# Susun VO Telur Ngambang: 1 file ElevenLabs (narator, lalu dialog Kusno, lalu pembeli) -> urutan cerita.
# Turunan Ketuk Ember/vo/susun.py + pemangkasan jeda dalam kalimat (VO_EKSPRESI §4).
# hasil: vo_susun.wav (-16 LUFS), kata.json [kata, mulai, akhir, no_potongan, pembicara], potongan.json (peta waktu)
import json, re, os, glob, difflib, subprocess
import numpy as np
from scipy.io import wavfile
class sf:
    @staticmethod
    def read(f):
        r, x = wavfile.read(f); x = x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else (2147483648.0 if x.dtype == np.int32 else 1.0))
        return (x.mean(axis=1) if x.ndim > 1 else x), r
    @staticmethod
    def write(f, x, r): wavfile.write(f, r, (np.clip(x, -1, 1) * 32767).astype(np.int16))

d = os.path.dirname(os.path.abspath(__file__)); os.chdir(d)
SR = 44100
src = glob.glob("../ElevenLabs*.mp3")[0]
TEMPO = 1.27   # ElevenLabs dibaca ±1,83 kata/dtk (Speed 1,0) -> dipercepat ke ±2,3 tanpa ubah nada (VO_EKSPRESI §3.7)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-af", f"atempo={TEMPO}", "asli.wav"], check=True)
A, _ = sf.read("asli.wav"); H = [[w, s0 / TEMPO, s1 / TEMPO] for w, s0, s1 in json.load(open("mentah.json", encoding="utf8"))]

# ---- naskah per karakter (baris === dan tag [..] dibuang) ----
teks = open("../VO_TELUR_NGAMBANG_elevenlabs.txt", encoding="utf8").read()
teks = "\n".join(l for l in teks.splitlines() if not l.startswith("==="))
NAMA = {"NARATOR": "narator", "JURAGAN KUSNO": "kusno", "PEMBELI (ibu-ibu)": "pembeli"}
blok = re.split(r"\n(?=NARATOR|JURAGAN KUSNO|PEMBELI)", "\n" + teks)
KAL = []
for b in blok:
    b = b.strip()
    if not b: continue
    nama, isi = b.split("\n", 1); sp = NAMA[nama.strip()]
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
for i in range(len(T)):
    if T[i] is None:
        p = next(T[j] for j in range(i - 1, -1, -1) if T[j]); q = next(T[j] for j in range(i + 1, len(T)) if T[j]); T[i] = (p[1], q[0])

def rentang(i):
    idx = [j for j, k in enumerate(kata) if k[1] == i]; a, b = T[idx[0]][0], T[idx[-1]][1]
    pa = T[idx[0] - 1][1] if idx[0] > 0 else 0; nb = T[idx[-1] + 1][0] if idx[-1] + 1 < len(T) else len(A) / SR
    return max(a - 0.1, (pa + a) / 2, 0), min(b + 0.14, (b + nb) / 2)
R = [rentang(i) for i in range(len(KAL))]

# ---- urutan cerita: dialog disisipkan setelah kalimat narator ----
NAR = [i for i, k in enumerate(KAL) if k[0] == "narator"]
K = [i for i, k in enumerate(KAL) if k[0] == "kusno"]; P = [i for i, k in enumerate(KAL) if k[0] == "pembeli"]
cari = lambda awal: next(i for i in NAR if KAL[i][1].startswith(awal))
SISIP = {cari("Juragan Kusno"): K[0], cari("Pembeli geleng"): P[0], cari("Kusno mulai"): K[1],
         cari("Kusno ketawa"): K[2], cari("Sisanya memang"): K[3], cari("Besoknya"): K[4]}
URUT = []
for i in NAR:
    URUT.append(i)
    if i in SISIP: URUT.append(SISIP[i])

# nada (semiton) + formant: Kusno lebih berat; pembeli ibu-ibu naik dengan formant ikut bergeser
NADA = {"narator": (0, ""), "kusno": (-2.5, ":formant=preserved"), "pembeli": (2.0, "")}
JEDA_DIALOG = 0.22
JEDA_MAKS, JEDA_JADI = 0.45, 0.32          # jeda dalam kalimat > 0,45 dtk dipadatkan ke 0,32
SENGAJA = {("bawa…", "akuarium."): 0.6, ("Tapi…", "berdiri"): 0.6}   # elipsis sengaja, maks 0,6 dtk

def ambil(i):
    a, b = R[i]; idx = [j for j, k in enumerate(kata) if k[1] == i]
    # potong jeda panjang di antara kata
    keping, peta_waktu, pos, t = [], [], a, 0.0
    for m in range(len(idx) - 1):
        j, j2 = idx[m], idx[m + 1]; g0, g1 = T[j][1], T[j2][0]; gap = g1 - g0
        batas = SENGAJA.get((kata[j][0], kata[j2][0]), None)
        jadi = min(gap, batas) if batas else (JEDA_JADI if gap > JEDA_MAKS else gap)
        if jadi < gap - 0.02:
            c0, c1 = g0 + jadi / 2, g1 - jadi / 2
            keping.append((pos, c0)); peta_waktu.append((c0, c1 - c0)); pos = c1
    keping.append((pos, b))
    x = np.concatenate([A[int(p * SR):int(q * SR)] for p, q in keping])
    f = int(0.006 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    st, fm = NADA[KAL[i][0]]
    if st:
        L = len(x); sf.write("_tmp_in.wav", x, SR)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "_tmp_in.wav", "-af", f"rubberband=pitch={2 ** (st / 12):.5f}{fm}", "_tmp_out.wav"], check=True)
        x, _ = sf.read("_tmp_out.wav"); x = x[:L]
    geser = lambda tt: tt - a - sum(dd for c, dd in peta_waktu if c < tt)   # waktu asli -> waktu dalam keping
    return x, geser

out, peta, KATA, t = [], [], [], 0.0
for k, i in enumerate(URUT):
    sp = KAL[i][0]; prev = KAL[URUT[k - 1]][0] if k else "narator"
    if k and (sp != "narator" or prev != "narator"):
        out.append(np.zeros(int(JEDA_DIALOG * SR))); t += JEDA_DIALOG
    x, geser = ambil(i); a, b = R[i]
    for j, kk in enumerate(kata):
        if kk[1] == i: KATA.append([kk[0], round(t + geser(T[j][0]), 3), round(t + geser(T[j][1]), 3), k + 1, sp])
    peta.append({"no": k + 1, "pembicara": sp, "asal": [round(a, 3), round(b, 3)], "mulai": round(t, 3), "akhir": round(t + len(x) / SR, 3), "teks": KAL[i][1]})
    out.append(x); t += len(x) / SR
Y = np.concatenate(out)
sf.write("_tmp_susun.wav", Y, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "_tmp_susun.wav", "-af",
                "acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "vo_susun.wav"], check=True)
for f in ("_tmp_in.wav", "_tmp_out.wav", "_tmp_susun.wav"):
    if os.path.exists(f): os.remove(f)
json.dump(KATA, open("kata.json", "w", encoding="utf8"), ensure_ascii=False)
json.dump(peta, open("potongan.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
for p in peta: print(f"{p['no']:2d} {p['pembicara']:8s} {p['mulai']:7.2f}-{p['akhir']:7.2f}  {p['teks'][:70]}")
nk = sum(1 for kk in KATA)
print("TOTAL", round(t, 2), "dtk ·", nk, "kata ·", round(nk / t, 2), "kata/dtk")
