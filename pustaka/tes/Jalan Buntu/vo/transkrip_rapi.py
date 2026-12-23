# waktu kata presisi: audio dipotong di hening >= 0,16 dtk menjadi potongan 2-6 dtk, tiap potongan ditranskripsi sendiri -> mentah.json
import os, json, numpy as np, nvidia
from scipy.io import wavfile
for sub in ("cublas", "cudnn"):
    p = os.path.join(nvidia.__path__[0], sub, "bin"); os.add_dll_directory(p); os.environ["PATH"] = p + os.pathsep + os.environ["PATH"]
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
sr, x = wavfile.read("asli.wav"); x = x / 32768.0; h = sr // 100; E = np.sqrt([(x[i:i + 2 * h] ** 2).mean() for i in range(0, len(x) - h, h)]); S, s = [], None
for i, e in enumerate(E):
    if e < 0.008: s = i if s is None else s
    elif s is not None:
        if i - s >= 16: S.append((s / 100, i / 100))
        s = None
B, a = [], 0.0
for p, q in S:
    m = (p + q) / 2
    if m - a >= 2.0: B.append((a, m)); a = m
B.append((a, len(x) / sr)); print(len(S), "hening,", len(B), "potongan, terpanjang", max(b - a for a, b in B))
y = resample_poly(x, 160, 441).astype(np.float32); m = WhisperModel("large-v3", device="cuda", compute_type="int8_float16"); H = []
for a, b in B:
    z = np.concatenate([np.zeros(3200, np.float32), y[int(a * 16000):int(b * 16000)], np.zeros(8000, np.float32)]); seg, _ = m.transcribe(z, language="id", word_timestamps=True, condition_on_previous_text=False, initial_prompt="Pak Gimin, Pak Kades, dibuntuin, diusir, ngakak, kepake, nyodorin, pincang, cangkulin, amblas, jebakan, ongkos narik, ngeratain, kerikil, nyebrang, tikungan, blong, dikibasin, muncrat, sejengkal, ngebongkar, gemeteran, jalur penyelamat, gembur, ngelirik, nunduk, nyangkul.")
    W = [(w.word.strip(), round(a + w.start - 0.2, 3), round(a + w.end - 0.2, 3)) for s in seg for w in s.words]; H += W; print(f"{a:6.2f}-{b:6.2f}", " ".join(w[0] for w in W))
json.dump(H, open("mentah.json", "w", encoding="utf8"), ensure_ascii=False); json.dump(S, open("hening.json", "w"))
