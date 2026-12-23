# Susun VO Pohon Dikuliti (satu narator): tempo + jeda dirapatkan -> vo_susun.wav, kata.json, ../kata-nol.js
import json,re,os,difflib,subprocess,numpy as np
from scipy.io import wavfile
os.chdir(os.path.dirname(os.path.abspath(__file__))); SR=44100; TEMPO=float(os.environ.get("TEMPO","1.25"))
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","asli.wav","-af",f"atempo={TEMPO}","_a.wav"],check=True); A=wavfile.read("_a.wav")[1]/32768.0; os.remove("_a.wav")
H=[k[:3] for k in json.load(open("mentah.json",encoding="utf8"))]
H.sort(key=lambda h:h[1]); H=[(w,a/TEMPO,b/TEMPO) for w,a,b in H]
nas=re.search(r"Tahun kemarin, Galih.*",open("../NASKAH_BERSIH.md",encoding="utf8").read(),re.S).group(0); PG=[p for p in nas.split("\n\n") if p.strip()]; PEN=[]  # penutup sudah direkam (disambung di asli.wav oleh transkrip_pen.py)
kata=[(w,i) for i,p in enumerate(PG,1) for w in p.split()]; n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
T=[None]*len(kata); sm=difflib.SequenceMatcher(None,[n(k[0]) for k in kata],[n(h[0]) for h in H],autojunk=False)
for tag,a0,a1,b0,b1 in sm.get_opcodes():
    if tag=="equal":
        for i in range(a1-a0): T[a0+i]=H[b0+i][1:]
    elif tag=="replace":
        s,e=H[b0][1],H[b1-1][2]; L=sum(len(k[0]) for k in kata[a0:a1]); x=s; print("beda",[k[0] for k in kata[a0:a1]],"<-",[h[0] for h in H[b0:b1]])
        for i in range(a0,a1): y=x+(e-s)*len(kata[i][0])/L; T[i]=(x,y); x=y
    else: print("!!",tag,[k[0] for k in kata[a0:a1]],[h[0] for h in H[b0:b1]])
assert all(T)
# semua hening > batas dipotong ke batas (hanya bagian sunyi yang dibuang)
h=220; E=np.sqrt(np.convolve(A**2,np.ones(4*h)/(4*h),"same")[::h]); S=E<0.008; buang=[]; i=0
while i<len(S):
    if S[i]:
        j=i
        while j<len(S) and S[j]: j+=1
        a,b=i*h/SR,j*h/SR; akhirPar=any(kata[q][1]!=kata[q+1][1] and a-.4<T[q][1]<b+.4 for q in range(len(kata)-1)); mx=0.7 if akhirPar else 0.6
        if j>=len(S): mx=0.1
        if b-a>mx: buang.append((a+mx/2,b-mx/2))
        i=j
    else: i+=1
out=[];p=0;r=int(.006*SR)
for a,b in buang+[(len(A)/SR,)*2]:
    x=A[int(p*SR):int(a*SR)].copy(); x[:r]*=np.linspace(0,1,r); x[-r:]*=np.linspace(1,0,r); out.append(x); p=b
AW=0.1; f=lambda t:AW+t-sum(min(t,b)-a for a,b in buang if t>a)
y=np.concatenate([np.zeros(int(AW*SR))]+out); wavfile.write("_s.wav",SR,(np.clip(y,-1,1)*32767).astype(np.int16))
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","_s.wav","-af","acompressor=threshold=-20dB:ratio=2.5:attack=5:release=120,loudnorm=I=-16:TP=-1.5:LRA=11","-ar",str(SR),"vo_susun.wav"],check=True); os.remove("_s.wav")
K=[];pr=0
for (w,c),(a,b) in zip(kata,T): a=max(f(a),pr); b=max(f(b),a+.05); pr=b; K.append([w,round(a,3),round(b,3),c,"narator"])
# penutup (VO menyusul): perkiraan 2,6 kata/dtk setelah jeda 0,35 dtk — DIGANTI saat vo_got_ijo_v3_penutup.mp3 masuk
D0=len(y)/SR; x=D0+0.35
for w in (PEN[0].split() if PEN else []): d=max(0.16,len(w)*0.062)/TEMPO*1.08; K.append([w,round(x,3),round(x+d,3),10,"narator"]); x+=d+0.03
json.dump(K,open("kata.json","w",encoding="utf8"),ensure_ascii=False); open("../kata-pohon.js","w",encoding="utf8").write("// [kata,mulai,akhir,klip,pembicara] dari vo/susun.py\nwindow.KATA_POHON="+json.dumps(K,ensure_ascii=False)+";\n")
D=len(y)/SR; print("PENUTUP perkiraan sampai",round(x,2)); print("TOTAL",round(D,2),"dtk",len(K),"kata",round(len(K)/D,2),"kata/dtk; hening dibuang",round(sum(b-a for a,b in buang),1))
