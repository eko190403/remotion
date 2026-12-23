# Sambung VO susulan (vo/susulan/senja.mp3: baris 12-13 baru, 28-29 dipadatkan, 30 payoff Ujang) ke VO v5a.
# Masukan: vo/vo-kendi-v5a.wav + vo/kata-v5a.json. Keluaran: vo/vo-kendi.wav + vo/kata.json (baris dinomori ulang 1..35)
import json,re,difflib,subprocess,os
d=os.path.dirname(os.path.abspath(__file__)); os.chdir(d)
SR=44100
def lufs(f): o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(re.findall(r'I:\s+(-?[0-9.]+) LUFS',o)[-1])
g=lufs('vo-kendi-v5a.wav')-lufs('susulan/senja.mp3')
# potongan: (file, mulai, akhir) — titik potong di jeda hening
POT=[('vo-kendi-v5a.wav',0,40.40),('susulan/senja.mp3',0,7.62),('diam',0.3),('vo-kendi-v5a.wav',46.10,90.85),('susulan/senja.mp3',7.70,17.47),('diam',0.35),('susulan/senja.mp3',17.47,25.55),('diam',0.25),('vo-kendi-v5a.wav',101.72,None)]
inp,f,lab,t=[],[],[],0.0; peta=[]
for i,p in enumerate(POT):
    if p[0]=='diam': f.append(f'anullsrc=r={SR}:cl=mono,atrim=0:{p[1]}[p{i}]'); t+=p[1]; lab.append(f'[p{i}]'); continue
    src,a,b=p; inp+=['-i',src]; k=len(inp)//2-1
    dur=(b if b else float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],capture_output=True,text=True).stdout))-a
    gain=f',volume={g:.2f}dB' if 'senja' in src else ''
    f.append(f'[{k}:a]atrim={a}:{a+dur},asetpts=PTS-STARTPTS,aresample={SR},aformat=channel_layouts=mono{gain},afade=t=in:d=0.02,afade=t=out:st={max(0,dur-0.03)}:d=0.03[p{i}]'); lab.append(f'[p{i}]')
    peta.append((src,a,a+dur,t-a)); t+=dur
f.append(''.join(lab)+f'concat=n={len(lab)}:v=0:a=1[o]')
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y',*inp,'-filter_complex',';'.join(f),'-map','[o]','vo-kendi.wav'],check=True)
# kata: lama digeser, baru diselaraskan ke naskah
K=json.load(open('kata-v5a.json',encoding='utf8')); out=[]
for w in K:
    for src,a,b,off in peta:
        if src.startswith('vo-kendi') and a<=w[1]<b and w[3] not in (12,13,28,29,30,31): out.append([w[0],round(w[1]+off,2),round(w[2]+off,2),w[3],w[4]])
BARU={12:"Mau dibilang males? Kebun Mbah paling rapi.",13:"Mau dibilang pelit air? Airnya, Mbah nimba sendiri.",28:"Dua belas batang, hampir sekilo sebatang, seratus ribu sekilo.",29:"Satu juta dua ratus semusim. Modalnya, delapan kendi bekas.",30:'Besoknya, papan di depan rumah Ujang ganti. "Sewa pompa" dicoret. Ditulis: "Dicari kendi bekas."'}
kata=[(x,n) for n,s in BARU.items() for x in s.split()]
H=json.load(open('susulan/mentah.json',encoding='utf8'))
n_=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
sm=difflib.SequenceMatcher(None,[n_(k[0]) for k in kata],[n_(h[0]) for h in H],autojunk=False); T=[None]*len(kata)
for tag,a0,a1,b0,b1 in sm.get_opcodes():
    if tag=='equal':
        for i in range(a1-a0): T[a0+i]=(H[b0+i][1],H[b0+i][2])
    elif tag=='replace' or (tag=='delete' and b0>0):
        s0=H[b0][1] if tag=='replace' else H[b0-1][2]; e0=H[b1-1][2] if tag=='replace' else s0+0.3; L=sum(len(k[0]) for k in kata[a0:a1]); x=s0
        for i in range(a0,a1): y=x+(e0-s0)*len(kata[i][0])/L; T[i]=(x,y); x=y
for i,(w,n) in enumerate(kata):
    a,b=T[i]
    for src,s0,s1,off in peta:
        if 'senja' in src and s0<=a<s1+0.05: out.append([w,round(a+off,2),round(b+off,2),n,'Narator']); break
out.sort(key=lambda w:w[1])
# nomor ulang: 31 lama dibuang, 32..36 lama -> 31..35
for w in out:
    if w[3]>=32: w[3]-=1
json.dump(out,open('kata.json','w',encoding='utf8'),ensure_ascii=False)
B={}
for w in out: B.setdefault(w[3],[]).append(w)
for n in sorted(B): print(n,B[n][0][1],B[n][-1][2],' '.join(x[0] for x in B[n])[:70])
print('gain susulan',round(g,2),'dB')
