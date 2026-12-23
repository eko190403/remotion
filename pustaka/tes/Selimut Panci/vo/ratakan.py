# Ratakan keras-pelan per kalimat (VO_EKSPRESI.md: sd antarkalimat <= 2 dB).
# pakai: python ratakan.py <wav> <kata.json [kata,t0,t1,baris,penutur]>   -> menimpa <wav>
# Kalimat = kata sampai tanda . ? ! ; tiap kalimat digeser ke median RMS (KUAT x selisih, maks +-6 dB), sambungan crossfade 40 ms di jeda.
import sys, json, wave, numpy as np
wav, kj = sys.argv[1], sys.argv[2]; KUAT = 0.9
W = wave.open(wav, 'rb'); sr = W.getframerate(); assert W.getnchannels() == 1 and W.getsampwidth() == 2; x = np.frombuffer(W.readframes(W.getnframes()), np.int16) / 32768.0; W.close(); K = json.load(open(kj, encoding="utf8"))
kal = []; a = None
for k in K:
    if a is None: a = k[1]
    if k[0].rstrip("”\"'")[-1:] in ".?!…": kal.append((a, k[2])); a = None
if a is not None: kal.append((a, K[-1][2]))
db = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9)
L = [db(x[int(a * sr):int(b * sr)]) for a, b in kal]; med = float(np.median(L))
g = np.ones(len(x)); batas = [0.0] + [(kal[i][1] + kal[i + 1][0]) / 2 for i in range(len(kal) - 1)] + [len(x) / sr]
G = [10 ** (np.clip((med - l) * KUAT, -6, 6) / 20) for l in L]
for i in range(len(kal)): g[int(batas[i] * sr):int(batas[i + 1] * sr)] = G[i]
w = int(0.04 * sr); g = np.convolve(g, np.ones(w) / w, mode="same")
y = x * g; pk = np.max(np.abs(y)); y = y / pk * 0.89 if pk > 0.89 else y
O = wave.open(wav, 'wb'); O.setnchannels(1); O.setsampwidth(2); O.setframerate(sr); O.writeframes((y * 32767).astype(np.int16).tobytes()); O.close()
print("kalimat", len(kal), "median", round(med, 1), "dB; geser:", " ".join(f"{20*np.log10(v):+.1f}" for v in G))
