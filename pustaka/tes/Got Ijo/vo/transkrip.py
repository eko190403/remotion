import os, json, numpy as np, nvidia
from scipy.io import wavfile; from scipy.signal import resample_poly
for sub in ("cublas","cudnn"):
    p=os.path.join(nvidia.__path__[0],sub,"bin"); os.add_dll_directory(p); os.environ["PATH"]=p+os.pathsep+os.environ["PATH"]
from faster_whisper import WhisperModel
sr,x=wavfile.read("asli.wav"); y=resample_poly(x/32768.0,160,441).astype(np.float32); m=WhisperModel("large-v3",device="cuda",compute_type="int8_float16"); K=[]
for s in m.transcribe(y,language="id",word_timestamps=True,condition_on_previous_text=False,initial_prompt="Bimo, Pak Darmo, juragan pelet, comberan, lumut, azolla, ganggang, protein, terpal, spanduk, gacor, kuli angkut, pengepul, lele crispy, plot twist, auto ludes, cuan, no debat.")[0]:
    print(f"{s.start:.2f}-{s.end:.2f}",s.text.strip()); K+=[[w.word.strip(),round(w.start,3),round(w.end,3),round(w.probability,2)] for w in s.words]
json.dump(K,open("mentah.json","w",encoding="utf8"),ensure_ascii=False); print("ragu:",[k for k in K if k[3]<.5])
