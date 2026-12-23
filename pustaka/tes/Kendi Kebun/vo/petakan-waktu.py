# Petakan waktu adegan & audio dari timeline v5a (cadangan .bak) ke VO final (vo/kata.json). Jalankan dari folder Kendi Kebun.
import json,re,numpy as np,shutil
O=json.load(open('vo/kata-v5a.json',encoding='utf8')); N=json.load(open('vo/kata.json',encoding='utf8'))
def se(K):
    B={}
    for w in K: B.setdefault(w[3],[]).append(w)
    return {n:(B[n][0][1],B[n][-1][2]) for n in B}
o,n=se(O),se(N); kata=lambda k:[w for w in N if w[0].startswith(k)]
A=[(0,0)]
for k in range(1,14): A+=[(o[k][0],n[k][0]),(o[k][1],n[k][1])]
A+=[(o[15][0],n[14][0]),(o[15][1],n[14][1])]
for k in range(16,28): A+=[(o[k][0],n[k-1][0]),(o[k][1],n[k-1][1])]
A+=[(o[28][0],n[27][0]),(o[29][1],n[27][1]),(o[30][0],n[28][0]),(o[31][0],kata('Modalnya')[0][1]),(o[31][1],n[28][1])]
for k in range(32,37): A+=[(o[k][0],n[k-2][0]),(o[k][1],n[k-2][1])]
DUR=round(n[34][1]+0.82,2); A+=[(115.6,DUR)]
B=[A[0]]
for a in A[1:]:
    if a[0]>B[-1][0]+0.005 and a[1]>B[-1][1]+0.005: B.append(a)
X,Y=zip(*B)
mp=lambda x: round(float(np.interp(x,X,Y)),2)
def fmt(v): s=f'{v:.2f}'.rstrip('0'); return s+'0' if s.endswith('.') else s
num=lambda m: fmt(mp(float(m.group(1)))) if float(m.group(1))>=40 else m.group(1)
L=open('adegan_kendi.js',encoding='utf8').read().split('\n')
for i,l in enumerate(L):
    if re.match(r'\s*\{ t: [\d.]+',l): L[i]=re.sub(r'\{ t: ([\d.]+)',lambda m:'{ t: '+fmt(mp(float(m.group(1)))),l,1)
    elif 416<=i<=456: L[i]=re.sub(r'(?<![\w.])(\d+\.\d+)',num,l).replace('t < 88)','t < '+fmt(mp(88))+')')
open('adegan_kendi.js','w',encoding='utf8').write('\n'.join(L))
S=open('buat-audio-kendi.js',encoding='utf8').read().split('\n')
def dur(a,d):
    a,d=float(a),float(d); return fmt(mp(a+d)-mp(a)) if a+d>40 else fmt(d)
for i,l in enumerate(S):
    if i<14 and 'DUR' not in l: continue
    if i>=76: S[i]=re.sub(r"between\(t,([\d.]+),([\d.]+)\)",lambda m:f"between(t,{fmt(mp(float(m.group(1))))},{fmt(mp(float(m.group(2))))})",l); continue
    P=[]
    def keep(s): P.append(s); return f'\x00{len(P)-1}\x00'
    l=re.sub(r'pad\((\d+), ([\d.]+), ([\d.]+)',lambda m:keep(f'pad({m.group(1)}, {fmt(mp(float(m.group(2)))) if float(m.group(2))>=40 else m.group(2)}, {dur(m.group(2),m.group(3))}'),l)
    l=re.sub(r'e\(([\d.]+), ("\w+"), ([\d.]+), ([\d.]+)\)',lambda m:keep(f'e({fmt(mp(float(m.group(1)))) if float(m.group(1))>=40 else m.group(1)}, {m.group(2)}, {m.group(3)}, {dur(m.group(1),m.group(4))})'),l)
    l=l.replace('}, 71.0);',keep('}, 71.0);'))
    l=re.sub(r'(?<![\w.])(\d+\.\d+)',num,l)
    S[i]=re.sub('\x00(\d+)\x00',lambda m:P[int(m.group(1))],l)
open('buat-audio-kendi.js','w',encoding='utf8').write('\n'.join(S))
print('DUR',DUR,'| baris 29 payoff',n[29],'| 30',n[30])
