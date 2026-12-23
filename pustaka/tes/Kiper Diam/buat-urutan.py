# Cocokkan teks VO dengan NASKAH_BERSIH.md lalu tulis URUTAN_RAKIT_KIPER_DIAM.md
import re
from collections import Counter
n=open('NASKAH_BERSIH.md',encoding='utf-8').read().split('\n',1)[1]
v=open('VO_KIPER_DIAM_elevenlabs.txt',encoding='utf-8').read()
cl=lambda t:re.sub(r'[^a-z ]','',re.sub(r'\s|…',' ',re.sub(r'\[.*?\]','',t)).lower().replace('-','')).split()
kode={'NARATOR':'N','KAPTEN REAL MANDI':'K','PENONTON':'P','PELATIH BARCELANA':'L','RAKA':'R','BEJO':'B'}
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
with open('URUTAN_RAKIT_KIPER_DIAM.md','w',encoding='utf-8') as f:
    f.write('# Kiper Diam: urutan rakit VO (untuk menyusun, JANGAN direkam)\nKode = penutur + nomor klip per penutur, sesuai urutan di VO_KIPER_DIAM_elevenlabs.txt (N narator, K kapten, P penonton, L pelatih, R Raka, B Bejo).\n\n| Urut | Kode | Teks |\n|---|---|---|\n')
    for i,(p,cd,t,q) in enumerate(pos,1): f.write(f'| {i:02d} | {cd} | {t} |\n')
print(len(pos),'baris cocok penuh:',' '.join(x[1] for x in pos))
