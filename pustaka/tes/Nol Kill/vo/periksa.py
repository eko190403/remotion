import os,numpy as np,nvidia,json
from scipy.io import wavfile; from scipy.signal import resample_poly
for s in ("cublas","cudnn"):
    p=os.path.join(nvidia.__path__[0],s,"bin"); os.add_dll_directory(p); os.environ["PATH"]=p+os.pathsep+os.environ["PATH"]
from faster_whisper import WhisperModel
sr,x=wavfile.read("asli.wav"); y=resample_poly(x/32768.0,160,441).astype(np.float32); m=WhisperModel("large-v3",device="cuda",compute_type="int8_float16"); R={}
for nm,a,b in (("nol1",20.9,26.0),("hajar",92.2,95.3),("nol2",108.0,111.9),("ketawa",45.4,50.1),("akhir",117.5,122.5),("lejen",10.5,14.5),("evos",104.6,106.0)):
    z=y[int(a*16000):int(b*16000)]; print("==",nm)
    for s in m.transcribe(z,language="id",word_timestamps=True,condition_on_previous_text=False,vad_filter=False)[0]:
        W=[(w.word.strip(),round(a+w.start,2),round(a+w.end,2),round(w.probability,2)) for w in s.words]; R.setdefault(nm,[]).extend(W); print(W)
json.dump(R,open("periksa.json","w",encoding="utf8"),ensure_ascii=False)
def st(a,b):
    import parselmouth
    s=parselmouth.Sound(y[int(a*16000):int(b*16000)].astype(float),16000); f=s.to_pitch().selected_array["frequency"]; f=f[f>0]; return round(float(np.median(f))),round(float(np.percentile(f,90)-np.percentile(f,10))),round(20*np.log10(np.sqrt((y[int(a*16000):int(b*16000)]**2).mean())),1)
try: print("nada,rentang,keras nol1",st(23.2,25.8),"nol2",st(109.3,111.6))
except Exception as e: print(e)
