# dengar ulang hasil susun: tiap klip ditranskripsi sendiri lalu dibandingkan dengan naskah
import os, json, re, difflib, numpy as np, nvidia
from scipy.io import wavfile; from scipy.signal import resample_poly
for sub in ("cublas", "cudnn"):
    p = os.path.join(nvidia.__path__[0], sub, "bin"); os.add_dll_directory(p); os.environ["PATH"] = p + os.pathsep + os.environ["PATH"]
from faster_whisper import WhisperModel
sr, x = wavfile.read("vo_susun.wav"); x = x / 32768.0; m = WhisperModel("large-v3", device="cuda", compute_type="int8_float16"); n = lambda s: re.sub(r"[^a-z]", "", s.lower().replace("nggak", "gak").replace("tahu", "tau"))
for p in json.load(open("potongan.json", encoding="utf8")):
    y = resample_poly(np.concatenate([np.zeros(sr // 3), x[int(p["mulai"] * sr):int(p["akhir"] * sr)], np.zeros(sr // 2)]), 160, 441).astype(np.float32); t = " ".join(s.text.strip() for s in m.transcribe(y, language="id", condition_on_previous_text=False, initial_prompt="Pak Gimin, Pak Kades, dibuntuin, diusir, ngakak, kepake, nyodorin, pincang, cangkulin, amblas, jebakan, ongkos narik, ngeratain, kerikil, nyebrang, tikungan, blong, dikibasin, muncrat, sejengkal, ngebongkar, gemeteran, jalur penyelamat, gembur, ngelirik, nunduk, nyangkul.")[0]); r = difflib.SequenceMatcher(None, n(p["teks"]), n(t)).ratio()
    print(f"{p['kode']:4s}{r:.2f}", "" if r > 0.94 else f"<<< {t}")
