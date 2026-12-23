# Sisip jeda ke VO (tanpa mengubah kata): vo-kendi.wav + kata-kendi.js bergeser. Jalankan dari folder Kendi Kebun.
import json,glob,subprocess
JEDA=[(36.5,1.0),(59.5,0.8)]   # (detik asli, lama jeda): napas setelah ejekan "diskon" (Mbah menyeruput teh) & sebelum "Yang mengilap" (label hemat)
K=json.load(open("vo/kata_asli.json",encoding="utf8"))
for a,_ in JEDA:
    for k in K: assert not (k[1]<a<k[2]), ("jeda memotong kata",k)
geser=lambda t: t+sum(d for a,d in JEDA if t>=a)
K2=[[k[0],round(geser(k[1]),2),round(geser(k[2]),2),k[3],k[4]] for k in K]
json.dump(K2,open("vo/kata.json","w",encoding="utf8"),ensure_ascii=False)
open("kata-kendi.js","w",encoding="utf8").write("// kata naskah v4 + waktu VO (faster-whisper, vo/selaras.py, jeda vo/sisip.py) [kata,mulai,akhir,baris,pembicara]\nwindow.KATA_KENDI="+json.dumps(K2,ensure_ascii=False)+";\n")
src="vo/vo-gabung.wav"; f=[];b=0;lab=[]   # VO + baris 15 pengganti (vo/ganti-b15.py)
for i,(a,d) in enumerate(JEDA):
    f.append(f"[0:a]atrim={b}:{a},asetpts=PTS-STARTPTS[s{i}]"); f.append(f"anullsrc=r=44100:cl=mono,atrim=0:{d}[z{i}]"); lab+= [f"[s{i}]",f"[z{i}]"]; b=a
f.append(f"[0:a]atrim={b},asetpts=PTS-STARTPTS[s9]"); lab.append("[s9]")
f.append("".join(lab)+f"concat=n={len(lab)}:v=0:a=1[o]")
subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-filter_complex",";".join(f),"-map","[o]","-ac","1","-ar","44100","vo/vo-kendi.wav"],check=True)
print("ok", K2[-1])
