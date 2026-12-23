# Sambung VO final: v5a baris 1-11 + susulan senja (12-13 pakai "Mbah") + v5a 14-15 + rekaman ulang pria baris 16-36 (vo/susulan/pria16.mp3).
# Saran penilai: 28-29 dipadatkan + 30 payoff Ujang dari susulan Senja (7,70-25,55); 31 lama dibuang; 32-36 -> 31-35. Jeda >0,55 dtk dipendekkan.
# Baris 14 lama dibuang. Keluaran: vo/vo-kendi.wav + vo/kata.json (34 baris)
import json,re,difflib,subprocess,os
d=os.path.dirname(os.path.abspath(__file__)); os.chdir(d)
SR=44100
def lufs(f,a=0,b=None):
    x=['-ss',str(a)]+(['-to',str(b)] if b else [])
    o=subprocess.run(['ffmpeg','-hide_banner',*x,'-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(re.findall(r'I:\s+(-?[0-9.]+) LUFS',o)[-1])
ref=lufs('vo-kendi-v5a.wav',0,46)
G={'susulan/senja.mp3':ref-lufs('susulan/senja.mp3',0,25.55),'susulan/pria16.mp3':ref-lufs('susulan/pria16.mp3')}
POT=[('vo-kendi-v5a.wav',0,40.40),('susulan/senja.mp3',0,7.62),('diam',1.3),('vo-kendi-v5a.wav',51.18,52.66),('diam',0.3),('susulan/pria16.mp3',0,35.36),('susulan/senja.mp3',7.70,17.40),('diam',0.35),('susulan/senja.mp3',18.20,25.55),('diam',0.3),('susulan/pria16.mp3',44.75,57.10)]
inp,f,lab,t,peta=[],[],[],0.0,[]
for i,p in enumerate(POT):
    if p[0]=='diam': f.append(f'anullsrc=r={SR}:cl=mono,atrim=0:{p[1]}[p{i}]'); t+=p[1]; lab.append(f'[p{i}]'); continue
    src,a,b=p; inp+=['-i',src]; k=len(inp)//2-1; dur=b-a
    gain=f',volume={G[src]:.2f}dB' if src in G else ''
    f.append(f'[{k}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample={SR},aformat=channel_layouts=mono{gain},afade=t=in:d=0.02,afade=t=out:st={max(0,dur-0.03)}:d=0.03[p{i}]'); lab.append(f'[p{i}]')
    peta.append((src,a,b,t-a)); t+=dur
f.append(''.join(lab)+f'concat=n={len(lab)}:v=0:a=1[o]')
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y',*inp,'-filter_complex',';'.join(f),'-map','[o]','_susun.wav'],check=True)
K=json.load(open('kata-v5a.json',encoding='utf8')); out=[]
for w in K:
    if w[3] in (12,13) or w[3]>=16: continue
    for src,a,b,off in peta:
        if src.startswith('vo-kendi') and a<=w[1]<b: out.append([w[0],round(w[1]+off,2),round(w[2]+off,2),w[3],w[4]])
nk=open('../naskah.md',encoding='utf8').read().split('```')[1]
TEKS={int(m.group(1)):re.sub(r'\[[^\]]*\]','',m.group(2)).strip() for m in re.finditer(r'^(\d\d) [A-Z ]+:\s*(.*)$',nk,re.M)}
TEKS[28]="Dua belas batang, hampir sekilo sebatang, seratus ribu sekilo."; TEKS[29]="Satu juta dua ratus semusim. Modalnya, delapan kendi bekas."; TEKS[30]='Besoknya, papan di depan rumah Ujang ganti. "Sewa pompa" dicoret. Ditulis: "Dicari kendi bekas."'
TEKS[12]="Mau dibilang males? Kebun Mbah paling rapi."; TEKS[13]="Mau dibilang pelit air? Airnya, Mbah nimba sendiri."
n_=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
def selaras(nos,H,src):
    kata=[(x,n) for n in nos for x in TEKS[n].split()]
    sm=difflib.SequenceMatcher(None,[n_(k[0]) for k in kata],[n_(h[0]) for h in H],autojunk=False); T=[None]*len(kata)
    for tag,a0,a1,b0,b1 in sm.get_opcodes():
        if tag=='equal':
            for i in range(a1-a0): T[a0+i]=(H[b0+i][1],H[b0+i][2])
        elif tag in('replace','delete'):
            s0=H[b0][1] if tag=='replace' else (H[b0-1][2] if b0 else 0); e0=H[b1-1][2] if tag=='replace' else s0+0.3; L=sum(len(k[0]) for k in kata[a0:a1]); x=s0
            for i in range(a0,a1): y=x+(e0-s0)*len(kata[i][0])/L; T[i]=(x,y); x=y
    for i,(w,n) in enumerate(kata):
        a,b=T[i]
        for s,s0,s1,off in peta:
            if s==src and s0<=a<s1+0.05: out.append([w,round(a+off,2),round(b+off,2),n,'Narator']); break
selaras([12,13],[h for h in json.load(open('susulan/mentah.json',encoding='utf8')) if h[1]<7.62],'susulan/senja.mp3')
P16=json.load(open('susulan/pria16.json',encoding='utf8'))
selaras(range(16,28),[h for h in P16 if h[1]<35.36],'susulan/pria16.mp3')
selaras([28,29,30],[h for h in json.load(open('susulan/mentah.json',encoding='utf8')) if 7.7<=h[1]<25.55],'susulan/senja.mp3')
nb=len(out); selaras(range(32,37),[h for h in P16 if h[1]>=44.75],'susulan/pria16.mp3')
for w in out[nb:]: w[3]-=1
# pendekkan jeda hening panjang (>0,55 dtk -> 0,42; sebelum 'Konon' & 'Oh iya' -> 0,6)
import numpy as np
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','_susun.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
r=np.array([np.sqrt((x[i:i+160]**2).mean()) for i in range(0,len(x)-160,160)])<0.006
mulaiBaris={}
for w in sorted(out,key=lambda w:w[1]): mulaiBaris.setdefault(w[3],w[1])
lama={mulaiBaris[24],mulaiBaris[33]}; jaga=mulaiBaris[15]
potong=[];i=0
while i<len(r):
    if r[i]:
        j=i
        while j<len(r) and r[j]: j+=1
        a,b=i*0.01,j*0.01; tgt=0.6 if any(abs(b-m)<0.6 for m in lama) else 0.42
        if b-a>0.55 and a>0.05 and abs(b-jaga)>0.6: potong.append((a+tgt/2,b-tgt/2))
        i=j
    else: i+=1
geser=lambda t: t-sum(min(max(t-a,0),b-a) for a,b in potong)
keep=[];c=0.0
for a,b in potong: keep.append((c,a)); c=b
keep.append((c,len(x)/16000))
fl=[f'[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={max(0,b-a-0.015):.3f}:d=0.015[k{i}]' for i,(a,b) in enumerate(keep)]
fl.append(''.join(f'[k{i}]' for i in range(len(keep)))+f'concat=n={len(keep)}:v=0:a=1[o]')
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i','_susun.wav','-filter_complex',';'.join(fl),'-map','[o]','vo-kendi.wav'],check=True); os.remove('_susun.wav')
for w in out: w[1]=round(geser(w[1]),2); w[2]=round(geser(w[2]),2)
out.sort(key=lambda w:w[1])
for u,v in zip(out,out[1:]):
    if v[1]<u[2]: u[2]=v[1]
t=geser(t); print('jeda dipendekkan',len(potong),'hemat',round(sum(b-a for a,b in potong),2))
out.sort(key=lambda w:w[1])
# baris 14 (narasi tukang sayur lewat) dibuang sesuai saran penilai: diganti jeda 1,3 dtk bergambar gerobak lewat; nomor >14 turun satu
for w in out:
    if w[3]>14: w[3]-=1
json.dump(out,open('kata.json','w',encoding='utf8'),ensure_ascii=False)
B={}
for w in out: B.setdefault(w[3],[]).append(w)
for n in sorted(B): print(n,B[n][0][1],B[n][-1][2],' '.join(x[0] for x in B[n])[:60])
print('total',round(t,2),'gain',{k:round(v,2) for k,v in G.items()})
