import os, numpy as np, nvidia
from scipy.io import wavfile; from scipy.signal import resample_poly
for sub in ("cublas","cudnn"):
    p=os.path.join(nvidia.__path__[0],sub,"bin"); os.add_dll_directory(p); os.environ["PATH"]=p+os.pathsep+os.environ["PATH"]
from faster_whisper import WhisperModel
sr,x=wavfile.read("asli.wav"); y=resample_poly(x/32768.0,160,441).astype(np.float32); m=WhisperModel("large-v3",device="cuda",compute_type="int8_float16")
def d(a,b,pr,k=1.0):
    z=y[int(a*16000):int(b*16000)]
    if k!=1: z=resample_poly(z,int(100*k),100).astype(np.float32)
    z=np.concatenate([np.zeros(3200,np.float32),z,np.zeros(8000,np.float32)])
    return " ".join(s.text.strip() for s in m.transcribe(z,language="id",beam_size=10,initial_prompt=pr,word_timestamps=True)[0])
for n,a,b in (("cangkul",61.5,63.4),("cangkul panjang",58.2,65.3),("drum",0,3.4),("gali",58.2,60.2),("jalan skip",67.3,69.7),("truk kerikil",26.0,28.4),("ambles roda",34.7,36.7),("escape",39.0,42.0),("aura",96.6,98.9)):
    print(n,"|",d(a,b,None),"|",d(a,b,None,1.25),"|",d(a,b,"Kerikilnya dia cangkul. Drum, ambles."))
