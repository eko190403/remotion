import os, nvidia, numpy as np
from scipy.io import wavfile; from scipy.signal import resample_poly
for s in ("cublas","cudnn"):
    p=os.path.join(nvidia.__path__[0],s,"bin"); os.add_dll_directory(p); os.environ["PATH"]=p+os.pathsep+os.environ["PATH"]
from faster_whisper import WhisperModel
m=WhisperModel("large-v3",device="cuda",compute_type="int8_float16")
for f,a,b in (("vo_susun.wav",21.6,33),("vo_susun.wav",28.1,29.4),("asli.wav",130.2,131.8),("asli.wav",127.5,134)):
    sr,x=wavfile.read(f); y=resample_poly(x[int(a*sr):int(b*sr)]/32768.,160,441).astype(np.float32)
    y=np.concatenate([np.zeros(6000,np.float32),y,np.zeros(8000,np.float32)])
    print(f,a,[s.text for s in m.transcribe(y,language="id",condition_on_previous_text=False)[0]])
