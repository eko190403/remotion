# daftar adegan v1 -> DAFTAR_ADEGAN.md; waktu dari vo/kata.json. A = ada, U = diubah, B = baru
import json
KL={}
for q in json.load(open("vo/kata.json",encoding="utf8")): KL.setdefault(q[3],[]).append(q)
AKHIR=96.0
D=[("Demo 1: hook, ejekan, siasat",[
((1,0),"Lastri menggergaji sejak frame 0, lalu tajuk roboh, BRUK!","rendah, daun jatuh dekat lensa, lalu mundur","U"),
((1,6),"Sepuluh pohon gundul satu per satu","naik dari satu tunggul sampai semua terlihat","U"),
((2,0),"Pak Dul di pagar ketawa, menunjuk tunggul","dari balik bahu Lastri","U"),
((3,0),"Pak Dul bicara, perut terguncang, menunjuk Lastri","sedang, dorong pelan","A"),
((4,0),"Lastri menggigit alpukat kecil di samping keranjang","melingkar seperempat","U"),
((4,5),"Muka kepahitan, kepala geleng","dekat wajah","A"),
((5,0),"Ibu melepas gelang, pindah ke telapak Lastri. Teks: Gelang laku 10 juta","makro ke gelang","U"),
((5,4),"Lastri membayar Mang Ujo, tukang tebang","geser samping","U"),
((5,9),"Karung pupuk jatuh, lalu Lastri memegang seikat ranting. Teks: Modal 10 juta","2 potongan: rendah, lalu maju","U"),
((6,0),"Tangan menempelkan ranting ke batang tua","makro","U"),
((6,6),"Plastik es lilin disarungkan lalu diikat","makro, mengitari","U"),
((6,11),"Label GRAFTING, kecil di bawahnya: sambung pucuk","mundur sampai wajah terlihat","A"),
((7,0),"Akar tua mengisap air, lalu daun dan buah baru tumbuh di atasnya","dari dalam tanah naik mengikuti batang","A")]),
("Demo 2: rintangan dan akal",[
((8,0),"Petir, hujan deras, Lastri berlari ke pohon","rendah menyusuri tanah","U"),
((8,4),"Air menggenang di dalam plastik","makro, masuk ke plastik","A"),
((9,0),"Separuh ranting menghitam, Lastri lemas","sejajar ranting, lalu ke wajah","U"),
((10,0),"Ranting busuk dilepas, diganti yang segar, pindah pohon","mengikuti dari samping","U"),
((10,5),"Telapak lecet merah, Lastri meringis","makro tangan lalu wajah","A"),
((10,8),"Ikatan ditarik kuat, gigi dirapatkan","rendah dari arah batang","U"),
((11,0),"Plastik dibuka pelan","maju","A"),
((11,4),"Tunas di semua pohon, Lastri merentangkan tangan","derek naik, ADEGAN ANDALAN","B")]),
("Demo 3: lompat waktu dan rugi",[
((12,0),"Pohon tumbuh, siang dan malam berganti","sudut tetap, sama dengan adegan 2","B"),
((12,3),"Lastri mendongak ke buah yang bergelantungan, lompat, lalu satu dibelah","dari bawah pohon","B"),
((13,0),"Lapak ramai di pinggir jalan, buah ditimbang, tumpukan menyusut","masuk dari jalan","B"),
((13,3),"Buku catatan: Panen 6 juta","lewat bahu","B"),
((13,6),"Di bawahnya tertulis: Modal 10 juta","dekat ke buku","B"),
((13,10),"Angka merah: Rugi 4 juta. Lastri menutup buku pelan","naik dari buku ke wajah","B")]),
("Demo 4: ide dan bibit",[
((14,0),"Petani lain berjalan ke kebun sambil menengok pohon","mengikuti dari samping","U"),
((14,5),"Mereka menunjuk buah, mulut menganga","dari balik buah","U"),
((14,8),"Mereka mengerubungi Lastri, Lastri mundur selangkah","mundur lebar","B"),
((15,0),"Lastri mikir, lalu jari terangkat","maju ke wajah","A"),
((15,4),"Biji masuk ke polybag, tunasnya muncul","makro dari atas turun sejajar tanah","U"),
((16,2),"Lastri memotong ranting pohonnya sendiri","rendah ke atas","U"),
((16,8),"Ranting ditempel ke bibit","makro, mengitari","U"),
((17,0),"Layar dibagi dua: dulu di pohon, sekarang di bibit","tetap","A"),
((17,4),"Lastri menepuk batang pohonnya, ranting tinggal petik","geser samping","B"),
((17,10),"Barisan bibit menghijau, Lastri berkacak pinggang","drone","U")]),
("Demo 5: laku, hitungan, penutup",[
((18,0),"Petani menerima bibit, menyerahkan uang","depan kios","U"),
((18,6),"Antrean panjang, Pak Dul melongo dari pagar. Teks: × 2.000 bibit","mundur lebar","B"),
((18,10),"Buku yang sama: 50 juta","dekat ke buku","B"),
((19,0),"Biaya 6 juta dan rugi 4 juta dicoret satu per satu","geser turun di buku","B"),
((19,6),"Angka 40 juta dilingkari, Lastri lompat senang","dorong ke angka lalu wajah","U"),
((20,0),"Lastri mengeluarkan gelang dari balik punggung, Ibu terkejut","melingkar pelan","U"),
((20,8),"Gelang masuk ke tangan Ibu, Ibu tersenyum haru","makro, sudut sama dengan adegan 7","U"),
((21,0),"Pak Dul berjalan mendekat, tegang","rendah mengikuti kaki","U"),
((21,4),"Gergaji di tangan kiri, gelang istrinya di tangan kanan","naik dari gergaji ke gelang","U"),
((22,0),"Pak Dul malu, menunduk, keringat menetes","sedikit dari atas","U"),
((23,0),"Lastri ketawa, menunjuk kamera: Bhapp! Pak Dul ikut nyengir","sedang, dorong cepat, langsung putus","A")])]
F=[(sec,i,x) for sec,L in D for i,x in enumerate(L)]; T=[0 if k==0 else max(0,round(KL[x[0][0]][x[0][1]][1]-.08,1)) for k,(_,_,x) in enumerate(F)]+[AKHIR]
W=[(no,i,q[0],q[4]) for no in sorted(KL) for i,q in enumerate(KL[no])]; pos={(no,i):k for k,(no,i,_,_) in enumerate(W)}; P=[pos[x[0]] for _,_,x in F]+[len(W)]
KET={"A":"ada","U":"ubah","B":"baru"}; o=f"# Alpukat Gundul: daftar adegan v1 ({len(F)} adegan, 5 demo)\nWaktu dikunci ke vo_susun.wav (94.7 detik), video {AKHIR:.0f} detik.\nBenang visual: gelang (dijual, dibeli lagi, lalu dibawa Pak Dul), kebun sepuluh pohon dari sudut tetap, buku catatan, Pak Dul yang dulu mengejek.\n"
k=0
for sec,L in D:
    o+=f"\n## {sec}\n| # | VO | Gambar dan akting | Kamera | Status |\n|---|---|---|---|---|\n"
    for x in L:
        v=" ".join(w[2] for w in W[P[k]:P[k+1]]); v=f'"{v}"' if W[P[k]][3]!="narator" else v
        o+=f"| {k+1} ({T[k]:.1f}-{T[k+1]:.1f}) | {v} | {x[1]} | {x[2]} | {KET[x[3]]} |\n"; k+=1
o+='''
## Aturan kamera
- Gerak kamera tiap adegan beda dari adegan sebelumnya.
- Saat VO menjelaskan, kamera tetap di gambar penjelasannya.
- Karakter 30-45% tinggi layar, kamera minimal 4,5 m, kecuali makro dan wajah.
- Tiap adegan sekitar 2-2,5 detik, yang panjang dipecah.
- Tidak ada karakter diam.
- Hitungan uang selalu disertai tulisan "Simulasi, hasil bisa beda".
'''
open("DAFTAR_ADEGAN.md","w",encoding="utf8").write(o)
d=[T[i+1]-T[i] for i in range(len(F))]; print(len(F),{n:sum(x[3]==n for _,_,x in F) for n in "AUB"},"rata",round(sum(d)/len(d),2)); print("di luar 0.9-3:",[(i+1,round(x,1)) for i,x in enumerate(d) if x<.9 or x>3])
