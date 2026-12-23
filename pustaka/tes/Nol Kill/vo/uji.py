import os,re,numpy as np,nvidia
from scipy.io import wavfile; from scipy.signal import resample_poly
for s in ("cublas","cudnn"):
    p=os.path.join(nvidia.__path__[0],s,"bin"); os.add_dll_directory(p); os.environ["PATH"]=p+os.pathsep+os.environ["PATH"]
from faster_whisper import WhisperModel
sr,x=wavfile.read("vo/vo_susun.wav"); y=resample_poly(x/32768.0,160,441).astype(np.float32)
m=WhisperModel("large-v3",device="cuda",compute_type="int8_float16")
print(" ".join(s.text.strip() for s in m.transcribe(y,language="id",condition_on_previous_text=False,initial_prompt="Ucup, Jaka, Mobil Lejen, Raja Kera, RRKuy, EVOSS, backdoor.")[0]))
