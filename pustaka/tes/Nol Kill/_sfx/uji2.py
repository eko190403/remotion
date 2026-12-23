import subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=8)
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","audio-nol.m4a","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
for n,a,d in (("welcome",.0,2.6),("legendary",17.65,.95),("turret",30.5,1.2),("slain",34.6,1.1),("double",50.65,1.0),("triple",51.7,1.0),("shutdown",94.05,.95),("victory",100.2,1.4)):
    q=np.pad(x[int(a*16000):int((a+d)*16000)],8000); print(n,[s.text for s in m.transcribe(q,language="en",beam_size=5)[0]])
