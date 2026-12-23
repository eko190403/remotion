# Selaraskan naskah.md (blok ``` NN PENUTUR : teks) dengan VO -> vo/kata.json [kata, mulai, akhir, no_baris, penutur]
import re,json,difflib,os,sys
from faster_whisper import WhisperModel
d=os.path.dirname(os.path.abspath(__file__)); nas=open(d+"/../naskah.md",encoding="utf8").read().split("```")[1]
baris=[]
for l in [l for l in nas.strip().splitlines() if ":" in l and re.match(r"^\d+\s", l)]:
    p,t=l.split(":",1); no=int(p.split()[0]); p=re.sub(r"^\d+\s*","",p).strip(); t=re.sub(r"\[[^\]]*\]|←.*","",t).strip(); baris.append((no,p,t.split()))
kata=[(w,n,p) for n,p,ws in baris for w in ws]
f=sys.argv[1] if len(sys.argv)>1 else d+"/mentah.mp3"
def jalan(mod):
    seg,_=mod.transcribe(f,language="id",word_timestamps=True,condition_on_previous_text=False,initial_prompt="Riko, Bu Kos, anak kos, nyelimutin, panci, tabung, rice cooker, colokan, selang, warung nasi, pemerintah Inggris, jerami, angkat kaki, selang cabang.")
    return [(w.word.strip(),w.start,w.end) for s in seg for w in s.words]
try: H=jalan(WhisperModel("large-v3",device="cuda",compute_type="int8_float16"))
except Exception as e: print("cuda gagal:",e); H=jalan(WhisperModel("medium",device="cpu",compute_type="int8"))
json.dump(H,open(d+"/mentah.json","w",encoding="utf8"),ensure_ascii=False)
n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
sm=difflib.SequenceMatcher(None,[n(k[0]) for k in kata],[n(h[0]) for h in H],autojunk=False)
T=[None]*len(kata)
for a,b,c in sm.get_matching_blocks():
    for i in range(c): T[a+i]=(H[b+i][1],H[b+i][2])
for tag,a0,a1,b0,b1 in sm.get_opcodes():
    if tag!="equal": print(tag,[k[0] for k in kata[a0:a1]],"<-",[(h[0],round(h[1],2)) for h in H[b0:b1]])
    if tag=="replace":
        s,e=H[b0][1],H[b1-1][2]; L=sum(len(k[0]) for k in kata[a0:a1]); x=s
        for i in range(a0,a1): y=x+(e-s)*len(kata[i][0])/L; T[i]=(x,y); x=y
out=[[k[0],round(T[i][0],2),round(T[i][1],2),k[1],k[2]] for i,k in enumerate(kata) if T[i]]
json.dump(out,open(d+"/kata.json","w",encoding="utf8"),ensure_ascii=False)
for no,p,ws in baris:
    q=[o for o in out if o[3]==no]
    print(no,p,(q[0][1],q[-1][2]) if q else "TIDAK ADA"," ".join(o[0] for o in q)[:60])
