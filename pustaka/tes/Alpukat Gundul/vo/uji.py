import os, json, re, subprocess, difflib, numpy as np, nvidia
for sub in ("cublas","cudnn"):
    p=os.path.join(nvidia.__path__[0],sub,"bin"); os.add_dll_directory(p); os.environ["PATH"]=p+os.pathsep+os.environ["PATH"]
from faster_whisper import WhisperModel
y=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","audio-alpukat.m4a","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
m=WhisperModel("large-v3",device="cuda",compute_type="int8_float16")
b=lambda s:re.sub(r"[^a-z0-9 ]","",s.lower().replace("-"," ")).split()
d=b(" ".join(s.text for s in m.transcribe(y,language="id",condition_on_previous_text=False,initial_prompt="Lastri, Pak Dul, digundulin, grafting, alpukat, pakein, Neng. Bap!")[0])); a=b(" ".join(q[0] for q in json.load(open("vo/kata.json",encoding="utf8"))))
S=difflib.SequenceMatcher(None,a,d,autojunk=False); print("cocok",round(S.ratio()*100,1),"%")
for o in S.get_opcodes():
    if o[0]!="equal": print(a[o[1]:o[2]],"->",d[o[3]:o[4]])
