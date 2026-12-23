# Susun VO Telur Ngambang v2.5 = rekaman lama (v2.4) + rekaman tambalan (vo_tambal/), per PARAGRAF utuh, urutan cerita v2.5.
# Turunan susun.py: tempo 1,27, jeda dalam kalimat dipadatkan, nada per tokoh, + penyamaan level per paragraf (dua sesi rekaman).
# Kata "Tenggelam" Bagas di rekaman tambalan terdengar "Pendelam" (Whisper 4×) -> diganti "tenggelam." dari kalimat narator lama "Sisanya memang tenggelam.".
# hasil: vo_susun.wav, kata.json, potongan.json, ../kata-telur.js   (arsip v2.4: arsip_v2.4/)
import json, re, os, glob, difflib, subprocess
import numpy as np
from scipy.io import wavfile

d = os.path.dirname(os.path.abspath(__file__)); os.chdir(d)
SR, TEMPO = 44100, 1.27
def baca(f):
    r, x = wavfile.read(f); x = x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else (2147483648.0 if x.dtype == np.int32 else 1.0))
    return x.mean(axis=1) if x.ndim > 1 else x
def tulis(f, x): wavfile.write(f, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
def sh(*a): subprocess.run(list(a), check=True)

NAMA = {"NARATOR": "narator", "JURAGAN KUSNO": "kusno", "PEMBELI (ibu-ibu)": "pembeli", "BAGAS": "bagas"}
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())

def sumber(nama, mp3, mentah, txt):
    wav = f"_{nama}.wav"; sh("ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-ac", "1", "-ar", str(SR), "-af", f"atempo={TEMPO}", wav)
    A = baca(wav); os.remove(wav); H = [[w, s0 / TEMPO, s1 / TEMPO] for w, s0, s1 in json.load(open(mentah, encoding="utf8"))]
    teks = "\n".join(l for l in open(txt, encoding="utf8").read().splitlines() if not l.startswith("==="))
    KAL = []
    for b in re.split(r"\n(?=NARATOR|JURAGAN KUSNO|PEMBELI|BAGAS\n)", "\n" + teks):
        b = b.strip()
        if not b: continue
        nm, isi = b.split("\n", 1); sp = NAMA[nm.strip()]
        for par in [p.strip() for p in isi.split("\n\n") if p.strip()]:
            KAL.append((sp, re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", "", par)).strip()))
    kata = [(w, i, sp) for i, (sp, k) in enumerate(KAL) for w in k.split()]
    sm = difflib.SequenceMatcher(None, [n(k[0]) for k in kata], [n(h[0]) for h in H], autojunk=False); T = [None] * len(kata)
    for a, b, c in sm.get_matching_blocks():
        for i in range(c): T[a + i] = (H[b + i][1], H[b + i][2])
    for tag, a0, a1, b0, b1 in sm.get_opcodes():
        if tag == "equal": continue
        print(f"[{nama}] beda:", tag, [k[0] for k in kata[a0:a1]], "<-", [h[0] for h in H[b0:b1]])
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
    return {"A": A, "KAL": KAL, "kata": kata, "T": T, "R": [rentang(i) for i in range(len(KAL))]}

LAMA = [f for f in glob.glob("../ElevenLabs*.mp3")]; assert len(LAMA) == 1, LAMA
S = {"lama": sumber("lama", LAMA[0], "mentah.json", "../VO_TELUR_NGAMBANG_elevenlabs.txt"),
     "baru": sumber("baru", glob.glob("../vo_tambal/ElevenLabs*.mp3")[0], "mentah_tambal.json", "../VO_TELUR_NGAMBANG_v2.5_TAMBAL_elevenlabs.txt")}

def cari(src, sp, awal):
    r = [i for i, (s, k) in enumerate(S[src]["KAL"]) if s == sp and k.startswith(awal)]; assert len(r) == 1, (src, sp, awal, r); return r[0]
URUT = [("baru", "narator", "Tiap pagi"), ("lama", "narator", "Juragan Kusno"), ("lama", "kusno", "Kalau nggak"),
        ("lama", "narator", "Bagas cuma"), ("lama", "narator", "Pembeli geleng"), ("lama", "pembeli", "Ribet"),
        ("lama", "narator", "Kusno mulai"), ("lama", "kusno", "Hati-hati"), ("lama", "narator", "Pembeli pindah"),
        ("lama", "narator", "Sementara"), ("lama", "narator", "Menjelang"), ("baru", "narator", "Kusno datang"),
        ("lama", "narator", "Diisi air"), ("lama", "narator", "Kusno ketawa"), ("lama", "kusno", "Gitu aja"),
        ("lama", "narator", "Telurnya dimasukin"), ("lama", "narator", "Sebagian"), ("lama", "narator", "Sisanya memang"),
        ("lama", "kusno", "Lho"), ("baru", "bagas", "Tenggelam"), ("baru", "narator", "Kulit telur"),
        ("baru", "narator", "Yang dibilang"), ("lama", "narator", "Besoknya"), ("baru", "kusno", "Gas"),
        ("lama", "narator", "Bagas nyodorin"), ("baru", "bagas", "Cemplungin")]
URUT = [(src, cari(src, sp, aw)) for src, sp, aw in URUT]

NADA = {"narator": (0, ""), "kusno": (-2.5, ":formant=preserved"), "pembeli": (2.0, ""), "bagas": (1.5, "")}
JEDA_DIALOG, JEDA_MAKS, JEDA_JADI = 0.22, 0.45, 0.32
SENGAJA = {("bawa…", "akuarium."): 0.6, ("Tapi…", "berdiri"): 0.6}

def potong(src, i, dari=0):
    """paragraf i (mulai kata ke-'dari') -> (audio, [(kata, t0, t1)] relatif)"""
    Q = S[src]; A, kata, T = Q["A"], Q["kata"], Q["T"]; idx = [j for j, k in enumerate(kata) if k[1] == i][dari:]
    a = Q["R"][i][0] if dari == 0 else T[idx[0]][0] - 0.06; b = Q["R"][i][1]
    keping, buang, pos = [], [], a
    for m in range(len(idx) - 1):
        j, j2 = idx[m], idx[m + 1]; g0, g1 = T[j][1], T[j2][0]; gap = g1 - g0
        bt = SENGAJA.get((kata[j][0], kata[j2][0])); jadi = min(gap, bt) if bt else (JEDA_JADI if gap > JEDA_MAKS else gap)
        if jadi < gap - 0.02: c0, c1 = g0 + jadi / 2, g1 - jadi / 2; keping.append((pos, c0)); buang.append((c0, c1 - c0)); pos = c1
    keping.append((pos, b))
    x = np.concatenate([A[int(p * SR):int(q * SR)] for p, q in keping]); f = int(0.006 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    g = lambda tt: tt - a - sum(dd for c, dd in buang if c < tt)
    return x, [(kata[j][0], g(T[j][0]), g(T[j][1])) for j in idx]

SUMBER_TENGGELAM = os.environ.get("SUMBER_TENGGELAM", "Sisanya memang")
def kata_lama(awal_par, kt):
    """ambil satu kata dari rekaman lama (menambal kata salah ucap). Titik potong awal = titik tersunyi (penutupan /t/)
    di sekitar batas Whisper, karena batas kata Whisper kurang presisi (ekor kata sebelumnya ikut terbawa)."""
    Q = S["lama"]; i = cari("lama", "narator", awal_par); j = next(j for j, k in enumerate(Q["kata"]) if k[1] == i and n(k[0]) == n(kt))
    t0, t1 = Q["T"][j]; A = Q["A"]; h = int(0.005 * SR)
    c = range(int((t0 - 0.05) * SR), int((t0 + 0.22) * SR), h)     # Whisper bisa telat/cepat ±0,15 dtk
    e = [np.sqrt((A[k:k + h] ** 2).mean()) for k in c]; mulai = list(c)[int(np.argmin(e))]
    k = mulai + int(0.3 * SR)                                         # akhir = awal hening ≥ 60 ms setelah kata
    while k < len(A) and np.sqrt((A[k:k + int(0.06 * SR)] ** 2).mean()) > 0.01: k += h
    t1 = k / SR
    x = A[mulai:k + int(0.03 * SR)].copy(); f = int(0.004 * SR); x[:f] *= np.linspace(0, 1, f); x[-int(0.006 * SR):] *= np.linspace(1, 0, int(0.006 * SR))
    print(f"  potong '{kt}' dari '{awal_par}': whisper {t0:.3f}, sunyi {mulai / SR:.3f}")
    return x, (0.0, t1 - mulai / SR)

def nada(x, sp):
    st, fm = NADA[sp]
    if not st: return x
    L = len(x); tulis("_in.wav", x)
    sh("ffmpeg", "-y", "-loglevel", "error", "-i", "_in.wav", "-af", f"rubberband=pitch={2 ** (st / 12):.5f}{fm}", "_out.wav")
    y = baca("_out.wav")[:L]; os.remove("_in.wav"); os.remove("_out.wav"); return y

def rms_ucap(x):   # RMS bagian bersuara (frame 20 ms di atas -40 dBFS)
    fr = x[:len(x) // 882 * 882].reshape(-1, 882); r = np.sqrt((fr ** 2).mean(axis=1)); r = r[r > 0.01]
    return np.sqrt((r ** 2).mean()) if len(r) else 1e-3

KEP = []
for src, i in URUT:
    sp, teks = S[src]["KAL"][i]
    if sp == "bagas" and teks.startswith("Tenggelam"):
        x1, (a1, b1) = kata_lama(SUMBER_TENGGELAM, "tenggelam."); x2, w2 = potong(src, i, dari=1); jeda = np.zeros(int(0.3 * SR)); o = (len(x1) + len(jeda)) / SR
        x = np.concatenate([x1, jeda, x2]); w = [("Tenggelam.", a1, b1)] + [(k, p + o, q + o) for k, p, q in w2]
    else:
        x, w = potong(src, i)
    KEP.append({"src": src, "sp": sp, "teks": teks, "x": nada(x, sp), "w": w})

# penyamaan level ANTAR SESI saja: rekaman tambalan digeser agar median narator-baru = median narator-lama.
# Dinamika asli tiap kalimat (dialog Kusno lebih keras, Bagas tenang) tidak diratakan.
med = lambda src: np.median([rms_ucap(k["x"]) for k in KEP if k["sp"] == "narator" and k["src"] == src])
SESI = round(20 * np.log10(med("lama") / med("baru")), 2); print("selisih sesi:", SESI, "dB")
for k in KEP: k["gain_db"] = SESI if k["src"] == "baru" else 0.0; k["x"] = k["x"] * 10 ** (k["gain_db"] / 20)

out, peta, KATA, t = [], [], [], 0.0
for no, k in enumerate(KEP):
    prev = KEP[no - 1]["sp"] if no else "narator"
    if no and (k["sp"] != "narator" or prev != "narator"): out.append(np.zeros(int(JEDA_DIALOG * SR))); t += JEDA_DIALOG
    for kt, p, q in k["w"]: KATA.append([kt, round(t + p, 3), round(t + q, 3), no + 1, k["sp"]])
    peta.append({"no": no + 1, "pembicara": k["sp"], "sumber": k["src"], "gain_db": k["gain_db"], "mulai": round(t, 3), "akhir": round(t + len(k["x"]) / SR, 3), "teks": k["teks"]})
    out.append(k["x"]); t += len(k["x"]) / SR
tulis("_susun.wav", np.concatenate(out))
sh("ffmpeg", "-y", "-loglevel", "error", "-i", "_susun.wav", "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "vo_susun.wav")
os.remove("_susun.wav")
json.dump(KATA, open("kata.json", "w", encoding="utf8"), ensure_ascii=False)
json.dump(peta, open("potongan.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
open("../kata-telur.js", "w", encoding="utf8").write("// kata naskah v2.5 + waktu VO tersusun (vo/susun25.py -> vo/vo_susun.wav) [kata,mulai,akhir,baris,pembicara]\nwindow.KATA_TELUR=" + json.dumps(KATA, ensure_ascii=False) + ";\n")
for p in peta: print(f"{p['no']:2d} {p['pembicara']:8s} {p['sumber']:4s} {p['gain_db']:+5.1f}dB {p['mulai']:7.2f}-{p['akhir']:7.2f}  {p['teks'][:60]}")
print("TOTAL", round(t, 2), "dtk ·", len(KATA), "kata ·", round(len(KATA) / t, 2), "kata/dtk")
