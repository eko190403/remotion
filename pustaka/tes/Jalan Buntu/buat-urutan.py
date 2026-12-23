# Cocokkan teks VO dengan NASKAH_BERSIH.md lalu tulis URUTAN_RAKIT_JALAN_BUNTU.md
import re
from collections import Counter
n=open('NASKAH_BERSIH.md',encoding='utf-8').read().split('\n',1)[1]
v=open('VO_JALAN_BUNTU_elevenlabs.txt',encoding='utf-8').read()
cl=lambda t:re.sub(r'[^a-z ]','',re.sub(r'\s|…',' ',re.sub(r'\[.*?\]','',t)).lower().replace('-','')).split()
kode={'NARATOR':'N','PAK GIMIN':'G','PAK KADES':'K','WARGA':'W','SOPIR TRUK':'S'}
# jeda (detik) SEBELUM klip; kunci = awal teks klip. Lainnya 0.25
JEDA={'Rodanya tenggelam':0.4,'Padahal itu':0.5,'Siang itu':0.5,'Truk itu':1.0,'Di balik tikungan':0.4,'Sopirnya turun':0.7,'Udah, Pak':0.4,'Ini jalur':0.4,'Pak Kades ngelirik':0.6,'Waktu rem':0.8,'Besok subuhnya':0.8,'Mudah-mudahan nggak kepake':0.9,'Mudah-mudahan nggak pernah':0.15,'Pak Kades marah':0.4,'Remnya blong':0.1,'Lurus!':0.1}
L=[];k=None;c=Counter()
for l in v.split('\n'):
    if l.startswith('===') or not l.strip(): continue
    if l in kode: k=kode[l]; continue
    c[k]+=1; L.append((f'{k}{c[k]}',l))
full=' '.join(cl(n)); pos=[]
for code,t in L:
    w=' '.join(cl(t)); m=[x.start() for x in re.finditer(r'(?<!\S)'+re.escape(w)+r'(?!\S)',full)]
    assert len(m)==1,(code,t,len(m)); pos.append((m[0],code,t,len(w)))
pos.sort()
assert ' '.join(full[p:p+q] for p,_,_,q in pos)==full
with open('URUTAN_RAKIT_JALAN_BUNTU.md','w',encoding='utf-8') as f:
    f.write('# Jalan Buntu: urutan rakit VO (untuk menyusun, JANGAN direkam)\nKode = penutur + nomor klip per penutur, sesuai urutan di VO_JALAN_BUNTU_elevenlabs.txt (N narator, G Pak Gimin, K Pak Kades, W warga, S sopir truk).\n\n| Urut | Kode | Jeda sebelum (dtk) | Teks |\n|---|---|---|---|\n')
    for i,(p,cd,t,q) in enumerate(pos,1): 
        b=re.sub(r'\[.*?\] ?','',t); h=[s for a,s in JEDA.items() if b.startswith(a)]
        f.write(f'| {i:02d} | {cd} | {0 if i==1 else h[0] if h else 0.25} | {t} |\n')
print(len(pos),'baris cocok penuh:',' '.join(x[1] for x in pos))
