import json,numpy as np,subprocess,glob
f=glob.glob("ElevenLabs*.mp3")[0]
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
def f0(seg):
    out=[]
    for i in range(0,len(seg)-800,320):
        w=seg[i:i+800]; w=w-w.mean()
        if np.sqrt((w*w).mean())<0.02: continue
        c=np.correlate(w,w,"full")[799:]; lo,hi=16000//450,16000//65
        p=lo+np.argmax(c[lo:hi])
        if c[p]>0.5*c[0]: out.append(16000/p)
    return np.median(out) if out else 0
K=json.load(open("vo/kata.json",encoding="utf8"))
for no in sorted(set(k[3] for k in K)):
    q=[k for k in K if k[3]==no]
    print(no,q[0][4],round(f0(x[int(q[0][1]*16000):int(q[-1][2]*16000)])))
