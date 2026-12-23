import subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=8)
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","nol_kill_cek_v4.mp4","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)

print("ujung dB",[int(20*np.log10(np.sqrt((x[int(t*16000):int((t+.5)*16000)]**2).mean())+1e-9)) for t in np.arange(106,117.6,.5)])
for a,b in((100.2,101.6),(105,118.1)): print(a,[s.text for s in m.transcribe(np.pad(x[int(a*16000):int(b*16000)],8000),language="en" if a<102 else "id",beam_size=5)[0]])
