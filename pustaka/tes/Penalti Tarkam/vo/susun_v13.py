# potong jeda >0,45 dtk jadi 0,3 dtk (VO_EKSPRESI §4), lalu atempo agar <= 129,5 dtk, kompres + loudnorm
import json, subprocess, numpy as np
from scipy.io import wavfile
K=json.load(open("mentah_v13.json",encoding="utf8")); sr,x=wavfile.read("asli_v13.wav")
i=[j for j,k in enumerate(K) if k[1]>=71.0][0]; K.insert(i,["\"Siuuu!\"",70.68,71.68,1.0])  # teriakan tak tertranskrip; x=x.astype(np.float32)
# kata yang terlalu pelan di rekaman (dB vs median kata -20,9): Ketangkep -27,4, kalah -25,0, Big L -24,8
for a,b,g in []:
    x[int(a*sr):int(b*sr)]*=10**(g/20)
x=np.clip(x,-32768,32767).astype(np.int16)
keep=[]; a=0.0; hemat=0
for i in range(1,len(K)):
    g0,g1=K[i-1][2],K[i][1]
    if g1-g0>0.45:
        mid=(g0+g1)/2; keep.append((a,mid-0.15)); a=mid+0.15; hemat+=g1-g0-0.3
keep.append((a,len(x)/sr))
y=np.concatenate([x[int(s*sr):int(e*sr)] for s,e in keep]); wavfile.write("rapat_v13.wav",sr,y)
d=len(y)/sr; t=max(1.0,d/129.5); print(f"hemat jeda {hemat:.1f} dtk, rapat {d:.1f} dtk, atempo {t:.3f}")
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","rapat_v13.wav","-af",f"atempo={t:.3f},acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-14:TP=-1.5:LRA=7","-ar","44100","-b:a","192k","vo_penalti_tarkam_v13_final.mp3"],check=True)
# kata.json untuk VO final: petakan waktu asli -> waktu final (buang potongan jeda, bagi tempo)
cuts=[(keep[i][1],keep[i+1][0]) for i in range(len(keep)-1)]
def peta(t): return (t-sum(min(e,t)-s for s,e in cuts if t>s))/t_
t_=t
FIX={"Leo":"Lio","keeper":"kiper","Keeper":"Kiper","keepernya":"kipernya","Ronald":"Ronal","bokeh":"bokek","mengeset":"meleset","goal":"gol","KDS":"Kades","team":"tim","teamnya":"timnya","Intermi":"Inter Mie","Alnasi":"Al Nasi","tau":"tahu","sampe":"sampai","keban":"ke ban"}
def fx(w):
    import re; m=re.match(r"^(\W*)(\w+)(\W*)$",w)
    return m.group(1)+FIX.get(m.group(2),m.group(2))+m.group(3) if m else w
json.dump([[fx(w),round(peta(a),3),round(peta(b),3)] for w,a,b,p in K],open("kata_v13.json","w",encoding="utf8"),ensure_ascii=False)
print("kata.json", len(K), "kata, akhir", round(peta(K[-1][2]),2))
