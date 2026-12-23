# transkrip VO penutup, lalu sambung ke asli_utama.wav (jeda 0,6 dtk) -> asli.wav + mentah.json
import os, json, numpy as np, nvidia
from scipy.io import wavfile; from scipy.signal import resample_poly
for sub in ("cublas","cudnn"):
    p=os.path.join(nvidia.__path__[0],sub,"bin"); os.add_dll_directory(p); os.environ["PATH"]=p+os.pathsep+os.environ["PATH"]
from faster_whisper import WhisperModel
sr,u=wavfile.read("asli_utama.wav"); _,x=wavfile.read("pen.wav"); off=len(u)/sr+0.6
y=resample_poly(x/32768.0,160,441).astype(np.float32); m=WhisperModel("large-v3",device="cuda",compute_type="int8_float16"); K=[]
for s in m.transcribe(y,language="id",word_timestamps=True,condition_on_previous_text=False,initial_prompt="Cuannya dipakai bangun garasi baru di sebelah kolam. Atapnya dibikin lebar, sekalian neduhin kolam azolla. Sorenya, Pak Darmo datang bawa ember, minta bibit lumut buat lelenya sendiri.")[0]:
    print(s.text.strip()); K+=[[w.word.strip(),round(w.start+off,3),round(w.end+off,3),round(w.probability,2)] for w in s.words]
wavfile.write("asli.wav",sr,np.concatenate([u,np.zeros(int(0.6*sr),np.int16),x]).astype(np.int16))
json.dump(json.load(open("mentah_utama.json",encoding="utf8"))+K,open("mentah.json","w",encoding="utf8"),ensure_ascii=False); print(len(K),"kata penutup")
