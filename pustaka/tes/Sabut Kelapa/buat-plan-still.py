# susun PLAN_STILL.md dari DAFTAR_ADEGAN.md. per adegan: tinggi | ekspresi | teks
import re,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
X='''40%|W senyum pasrah|-
25%|W semangat|2.000 SABUT
tangan|-|TARGET 5 JUTA
38%|G meremehkan|-
42%|G ngakak|-
42%|G mengejek / W cemberut|-
wajah|W yakin|-
tangan|-|-
tangan|-|-
-|-|SERAT · SERBUK
tangan|-|-
-|-|-
-|-|KESET
-|-|DEKORTIKASI
20%|-|-
40%|W capek|-
wajah|W meringis|-
35%|W dapat akal|-
tangan|-|-
kaki|-|-
tangan|-|-
45%|W girang|-
35%|W lelah, senyum|-
tangan|-|-
tangan|W fokus|-
30%|W sabar|3 MINGGU
40%|W girang|-
30%|W ramah|-
35%|W senyum|-
38%|W tepuk jidat|-
bahu|W berpikir|40 × 15.000
tangan|-|600.000 · Simulasi, hasil bisa beda
-|-|MODAL 1.200.000
wajah|W kecewa|RUGI 600.000
-|-|2 MINGGU
40%|W lesu|-
wajah|W kaget, alis naik|-
38%|G bingung|-
-|-|-
tangan|W fokus|-
30%|-|-
tangan|W senyum|-
30%|W percaya diri|-
30%|G melongo / W sibuk|-
tangan|-|-
35%|W puas|-
38%|G malu-malu|-
tangan|W senyum|-
bahu|W puas|3 JUTA · Simulasi, hasil bisa beda
42%|W teringat|-
tangan|-|1.200 × 5.000
wajah|W semangat|+6 JUTA
-|-|9 − 1 − 0,6 JUTA
wajah|W terharu|7.400.000 BERSIH
35%|W ceria|-
35%|W ceria|-
30%|G melongo|-
40%|G malu senyum / W tertawa|-'''.split('\n')
rows=re.findall(r'^\| (\d+) \(([\d.]+)-([\d.]+)\) \| .*? \| (.*?) \| (.*?) \|$',open('DAFTAR_ADEGAN.md').read(),re.M)
assert len(rows)==len(X),(len(rows),len(X))
out=['# Sabut Kelapa: plan still v1. MENUNGGU PERSETUJUAN','Foto di tengah tiap potongan (detik dari vo/vo_final.mp3). Adegan > 3 dtk dipecah a/b. W = Wulan, G = Pak Gimin.','','| # | Detik foto | Komposisi | Kamera | Tinggi tokoh | Ekspresi | Teks |','|---|---|---|---|---|---|---|']
n=0
for (no,a,b,g,c),x in zip(rows,X):
    a,b=float(a),float(b);h,e,t=x.split('|')
    P=[(no+'a',a+(b-a)/4,c),(no+'b',a+3*(b-a)/4,'potongan kedua: dekat ke aksi')] if b-a>3 else [(no,(a+b)/2,c)]
    for i,d,k in P: out.append(f'| {i} | {d:.1f} | {g} | {k} | {h} | {e} | {t} |');n+=1
open('PLAN_STILL.md','w').write('\n'.join(out)+'\n');print(len(rows),'adegan',n,'potongan')
