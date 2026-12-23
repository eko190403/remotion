import re,json,difflib,glob,os
from faster_whisper import WhisperModel
d=os.path.dirname(os.path.abspath(__file__)); nas=open(d+"/../NASKAH.md",encoding="utf8").read()
baris=[]
for m in re.finditer(r"^(\d+)\. (.+)$", nas.split("## Naskah (")[1].split("**Petunjuk")[0], re.M):
    t=re.sub(r"\*\([^)]*\)\*|→.*$","",m[2]).replace("**",""); baris.append((int(m[1]),"NARATOR",t.split()))
kata=[(w,n,p) for n,p,ws in baris for w in ws]
f=d+"/vo-warung.mp3"
if not os.path.exists(d+"/mentah.json"):
 try: mod=WhisperModel("large-v3",device="cuda",compute_type="int8_float16")
 except Exception as e: print(e); mod=WhisperModel("medium",device="cpu",compute_type="int8")
def jalan(mod):
    seg,_=mod.transcribe(f,language="id",word_timestamps=True,condition_on_previous_text=False,initial_prompt="Bang Udin, Joni, Lampung, warung, nyetir, highway hypnosis, microsleep, halusinasi hipnagogik, dasbor, kampung gaib.")
    return [(w.word.strip(),w.start,w.end) for s in seg for w in s.words]
if os.path.exists(d+"/mentah.json"): H=json.load(open(d+"/mentah.json",encoding="utf8"))
else:
 try: H=jalan(mod)
 except Exception as e: print(e); H=jalan(WhisperModel("medium",device="cpu",compute_type="int8"))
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
out=[[k[0],round(T[i][0],2),round(T[i][1],2),k[1]] for i,k in enumerate(kata) if T[i]]
json.dump(out,open(d+"/kata.json","w",encoding="utf8"),ensure_ascii=False)
for no,p,ws in baris:
    q=[o for o in out if o[3]==no]
    if q: print(no,p,q[0][1],q[-1][2]," ".join(f"{o[0]}@{o[1]}" for o in q))
    else: print(no,p,"TIDAK ADA")
