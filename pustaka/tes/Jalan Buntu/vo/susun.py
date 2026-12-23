# Susun VO Jalan Buntu: rekaman per tokoh -> urutan cerita (URUTAN_RAKIT_JALAN_BUNTU.md). hasil: vo_susun.wav, kata.json, potongan.json, ../kata-jalan.js
import json, re, os, glob, difflib, subprocess, sys
import numpy as np
from scipy.io import wavfile
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR, TEMPO = 44100, float(os.environ.get("TEMPO", "1.29"))
def baca(f): r, x = wavfile.read(f); x = x.astype(np.float64) / 32768; return x.mean(axis=1) if x.ndim > 1 else x
def tulis(f, x): wavfile.write(f, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
def sh(*a): subprocess.run(list(a), check=True)
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
NAMA = {"N": "narator", "G": "gimin", "K": "kades", "W": "warga", "S": "sopir"}
NADA = {"narator": (0, ""), "gimin": (-2.0, ":formant=preserved"), "kades": (-3.6, ""), "warga": (2.4, ""), "sopir": (1.4, "")}
NADA_KLIP = {"W3": (0.9, ""), "W2": (2.0, "")}   # tiga warga = tiga orang
# urutan cerita + jeda bersih dari tabel rakit
U, JT = [], {}
for m in re.finditer(r"^\| \d+ \| (\w\d+) \| ([\d.]+) \| (.+?) \|$", open("../URUTAN_RAKIT_JALAN_BUNTU.md", encoding="utf8").read(), re.M):
    U.append((m[1], re.sub(r"\[[^\]]*\]\s*", "", m[3]).strip())); JT[m[1]] = float(m[2])
assert len(U) == 34
REK = sorted(U, key=lambda q: ("NGKWS".index(q[0][0]), int(q[0][1:])))
sh("ffmpeg", "-y", "-loglevel", "error", "-i", glob.glob("ElevenLabs*.mp3")[0], "-ac", "1", "-ar", str(SR), "-af", f"atempo={TEMPO}", "_a.wav"); A = baca("_a.wav"); os.remove("_a.wav")
H = []
for w, p, q in json.load(open("mentah.json", encoding="utf8")):
    if w.startswith("-") and H: H[-1] = (H[-1][0] + w, H[-1][1], q / TEMPO)
    else: H.append((w, p / TEMPO, q / TEMPO))
kata = [(w, i) for i, (kd, k) in enumerate(REK) for w in k.split()]; T = [None] * len(kata)
sm = difflib.SequenceMatcher(None, [n(k[0]) for k in kata], [n(h[0]) for h in H], autojunk=False)
for tag, a0, a1, b0, b1 in sm.get_opcodes():
    if tag == "equal":
        for i in range(a1 - a0): T[a0 + i] = H[b0 + i][1:]
    elif tag == "replace":
        print("beda", [k[0] for k in kata[a0:a1]], "<-", [q[0] for q in H[b0:b1]])
        s, e = H[b0][1], H[b1 - 1][2]; L = sum(len(k[0]) for k in kata[a0:a1]); x = s
        for i in range(a0, a1): y = x + (e - s) * len(kata[i][0]) / L; T[i] = (x, y); x = y
    else: print("beda", tag, [k[0] for k in kata[a0:a1]], [h[0] for h in H[b0:b1]])
assert all(T), "ada kata tanpa waktu"
for i in range(len(T)):
    a, b = T[i]; a = max(a, T[i - 1][1] - 0.02) if i else a; T[i] = (a, max(b, a + 0.06))
# energi 5 ms -> batas kata dirapikan ke hening sungguhan (batas Whisper kasar)
h = int(0.005 * SR); E = np.sqrt(np.convolve(A ** 2, np.ones(4 * h) / (4 * h), "same")[::h]); SUNYI = 0.010
def hening(a, b):   # jeda sunyi terpanjang di [a, b] -> (mulai, akhir)
    i0, i1 = max(0, int(a * SR / h)), min(len(E), int(b * SR / h)); best = (0, 0); s = None
    for i in range(i0, i1 + 1):
        if i < i1 and E[i] < SUNYI: s = i if s is None else s
        elif s is not None:
            if i - s > best[1] - best[0]: best = (s, i)
            s = None
    return (best[0] * h / SR, best[1] * h / SR) if best[1] > best[0] else None
for i in range(len(kata) - 1):
    if re.search(r"[.!?…,]$", kata[i][0]):
        g = hening(T[i][1] - 0.35, T[i + 1][0] + 0.35)
        if g and g[1] - g[0] > 0.05 and g[0] > T[i][0] + 0.05 and (g[1] < T[i + 1][1] - 0.03 or (kata[i][1] != kata[i + 1][1] and g[1] < T[i + 2][0])): T[i + 1] = (T[i + 1][0], max(T[i + 1][1], g[1] + 0.06)); T[i] = (T[i][0], g[0]); T[i + 1] = (g[1], T[i + 1][1])
        elif kata[i][1] != kata[i + 1][1]: print("!! batas klip tanpa hening:", kata[i][0], kata[i + 1][0], g)
JEDA = {".": 0.25, "!": 0.25, "?": 0.25, ",": 0.14, "…": 0.5}
KHUSUS = {("N6", "kerikil."): 0.36, ("N6", "Tebal."): 0.4, ("N14", "Pelan…"): 0.42, ("N14", "pelan…"): 0.5, ("N14", "berhenti."): 0.42, ("N15", "itu…"): 0.6, ("G5", "Pak…"): 0.55, ("S2", "Untung…"): 0.5, ("N11", "kok…"): 0.4, ("N21", "Ternyata,"): 0.3, ("N1", "dibuntuin."): 0.3, ("N16", "ketawa."): 0.34}
LAMBAT = {"W2": 0.88, "N14": 0.9, "N10": 0.94, "G5": 0.93, "K3": 0.95, "G1": 0.97}
def rms(x): f = x[: len(x) // 882 * 882].reshape(-1, 882); r = np.sqrt((f ** 2).mean(1)); r = r[r > 0.01]; return np.sqrt((r ** 2).mean())
def potong(i):
    kd = REK[i][0]; J = [j for j, k in enumerate(kata) if k[1] == i]; out, w, t = [], [], 0.0; a = max(0, T[J[0]][0] - 0.05)
    for m, j in enumerate(J):
        w.append([kata[j][0], t + T[j][0] - a, t + T[j][1] - a]); tb = kata[j][0][-1]
        if m + 1 < len(J) and tb in JEDA:
            g0, g1 = T[j][1], T[J[m + 1]][0]; jd = KHUSUS.get((kd, kata[j][0]), JEDA[tb])
            if g1 - g0 > 0.05 and g0 > a + 0.05: x = A[int(a * SR): int((g0 + 0.03) * SR)].copy(); r = int(0.008 * SR); x[-r:] *= np.linspace(1, 0, r); z = np.zeros(int(max(0, jd - 0.06) * SR)); out += [x, z]; t += (len(x) + len(z)) / SR; a = g1 - 0.03
    b = T[J[-1]][1] + 0.08; x = A[int(a * SR): int(b * SR)].copy(); out.append(x); y = np.concatenate(out); r = int(0.01 * SR); y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r); return y, w
def nada(x, sp, kd):
    st, fm = NADA_KLIP.get(kd, NADA[sp])
    if not st: return x
    tulis("_i.wav", x); sh("ffmpeg", "-y", "-loglevel", "error", "-i", "_i.wav", "-af", f"rubberband=pitch={2 ** (st / 12):.5f}{fm}", "_o.wav"); y = baca("_o.wav"); os.remove("_i.wav"); os.remove("_o.wav"); return np.pad(y, (0, max(0, len(x) - len(y))))[: len(x)]
def lambat(x, w, kd):
    f = LAMBAT.get(kd)
    if not f: return x, w
    tulis("_i.wav", x); sh("ffmpeg", "-y", "-loglevel", "error", "-i", "_i.wav", "-af", f"rubberband=tempo={f}", "_o.wav"); y = baca("_o.wav"); os.remove("_i.wav"); os.remove("_o.wav"); return y, [[k, p / f, q / f] for k, p, q in w]
idx = {kd: i for i, (kd, _) in enumerate(REK)}; KL = []
for kd, tk in U: sp = NAMA[kd[0]]; x, w = lambat(*potong(idx[kd]), kd); KL.append((kd, sp, tk, nada(x, sp, kd), w))
ref = np.median([rms(k[3]) for k in KL if k[1] == "narator"]); t = 0.12; out, KATA, peta = [np.zeros(int(t * SR))], [], []
TUJU = {"narator": 1.0, "gimin": 1.0, "kades": 1.08, "warga": 1.0, "sopir": 1.08}; TK = {"G2": 1.25, "S1": 1.2, "K1": 1.15, "G5": 0.9, "K3": 0.92, "G1": 0.95, "N12": 1.08, "N13": 1.12, "N16": 0.95}
for no, (kd, sp, tk, x, w) in enumerate(KL):
    tg = TK.get(kd, TUJU[sp])
    x = x * np.clip(ref * tg / rms(x), 0.5, 2.5); KATA += [[k, round(t + p, 3), round(t + q, 3), no + 1, sp] for k, p, q in w]; peta.append({"no": no + 1, "kode": kd, "pembicara": sp, "mulai": round(t, 3), "akhir": round(t + len(x) / SR, 3), "teks": tk})
    jd = JT[KL[no + 1][0]] if no + 1 < len(KL) else 0; out += [x, np.zeros(int(jd * SR))]; t += len(x) / SR + int(jd * SR) / SR
tulis("_s.wav", np.concatenate(out)); sh("ffmpeg", "-y", "-loglevel", "error", "-i", "_s.wav", "-af", "acompressor=threshold=-20dB:ratio=2.5:attack=5:release=120,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "vo_susun.wav"); os.remove("_s.wav")
json.dump(KATA, open("kata.json", "w", encoding="utf8"), ensure_ascii=False); json.dump(peta, open("potongan.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
open("../kata-jalan.js", "w", encoding="utf8").write("// waktu VO tersusun (vo/susun.py) [kata,mulai,akhir,klip,pembicara]\nwindow.KATA_JALAN=" + json.dumps(KATA, ensure_ascii=False) + ";\nwindow.KLIP_JALAN=" + json.dumps({p["kode"]: [p["mulai"], p["akhir"]] for p in peta}) + ";\n")
for p in peta: print(f"{p['kode']:4s}{p['mulai']:7.2f}-{p['akhir']:6.2f}  {p['teks'][:70]}")
print("TOTAL", round(t, 2), "dtk ·", len(KATA), "kata ·", round(len(KATA) / t, 2), "kata/dtk")
