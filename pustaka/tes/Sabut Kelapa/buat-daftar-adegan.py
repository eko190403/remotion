# susun DAFTAR_ADEGAN.md dari vo/kata.json. Baris: kata awal | gambar | kamera; "## " = demo
import json,re,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
B='''## Demo 1: hook, ejekan, siasat
Dua|Wulan menyerahkan sepedanya, terima uang (sudah ada sejak frame 0)|rendah, roda lewat dekat lensa
buat|Gerobak sabut dituang, Wulan tersenyum lebar. Label 2.000 SABUT|naik dari satu sabut sampai gunungan terlihat
Targetnya|Wulan menulis TARGET 5 JUTA di buku catatan|dekat ke buku
Pak|Pak Gimin di lapak bibit cabai menunjuk gunungan sabut|dari balik bahu Wulan
ketawa|Pak Gimin tertawa, menepuk lutut|sedang, dorong pelan
Nanti|Pak Gimin menirukan naik sepeda di atas sabut, Wulan cemberut|sedang, mengikuti gerak
Tapi|Wulan senyum, menyingsingkan lengan baju|rendah ke wajah
Sabutnya|Sabut dibenamkan ke drum air, tangan menekan|makro percikan
Terus|Pemukul kayu menghantam sabut basah|makro dari samping
seratnya|Serat terpisah dari serbuk. Label SERAT, SERBUK|turun masuk ke dalam sabut
Seratnya|Serat ditarik kuat, lalu bayangan keset muncul|naik mengikuti serat
Serbuknya|Ember serbuk dituang ke pojok belakang rumah (sebiji cabai ikut jatuh)|sejajar tanah, maju
Sampah|Gumpalan serat berubah jadi keset. Label KESET|makro, mengitari
Ini|Label DEKORTIKASI, serat dan serbuk memisah|mengitari dari atas
## Demo 2: rintangan dan alat
Tapi|Jemuran serat sedikit, kamera geser ke gunungan sabut yang belum dikerjakan|geser lalu derek naik
Dipukul|Wulan memukul satu per satu, keringat menetes|mengikuti dari samping
Ulan|Wulan memegangi bahu, wajah meringis|dorong ke wajah
Akhirnya|Wulan menggelindingkan drum bekas dari bengkel|rendah dari arah drum
Terus|Paku ditancapkan keliling drum, palu mengayun|makro paku
Drumnya|Kaki mengayuh pedal, drum berputar. Panah putaran|masuk ke roda dan rantai
Sabut|Sabut ditempel, serat rontok beterbangan|masuk ke permukaan drum
Gas|Tumpukan serat melonjak, Wulan merentangkan tangan (adegan andalan)|derek naik
## Demo 3: lompat waktu dan gagal pertama
Siangnya|Wulan mencuci piring di warung|sedang
Buat|Upah receh masuk kantong celemek|makro tangan
Malamnya|Di bawah lampu, serat dan tali dianyam|dari atas tangan
Tiga|Kalender berganti, anyaman memanjang|sudut tetap
akhirnya|Wulan mengangkat keset pertama, lalu lompat|dari bawah keset
Dia|Lapak di dekat pasar, pejalan dan motor lewat, pedagang sebelah|masuk dari jalan
Yang|Keset rapi dibayar, keset miring ditaruh lagi|depan lapak
Skill|Tumpukan keset miring meninggi, Wulan tepuk jidat|turun ke tumpukan
Laku|Malam terang, uang dan buku: 40 x 15.000|lewat bahu
Dapat|Angka 600.000 ditulis. Teks: Simulasi, hasil bisa beda|dekat ke buku
Padahal|Ikon sabut, tali, paku dijumlah: MODAL 1.200.000|makro daftar, maju
Masih|Angka merah RUGI 600.000, Wulan menutup buku pelan|wajah
## Demo 4: penemuan
Dua|Hujan turun di belakang rumah, hari berganti|drone turun
habis|Wulan membawa sekop mendekati tumpukan serbuk|mengikuti dari belakang
Plot|Sekop berhenti, ada tanaman cabai hijau subur di serbuk|makro lalu wajah, alis naik
Padahal|Bibit di lapak Pak Gimin layu, dia garuk kepala|geser menyusuri pot
Ternyata|Potongan serbuk menyerap dan menahan air seperti spons|masuk ke dalam serbuk
Jadi|Serbuk dicuci, air cokelat berubah bening|dari atas ember
lalu|Serbuk dihampar di terpal, matahari|drone
Terus|Serbuk disendok ke kantong, barisan kantong bertambah|makro, geser
Besoknya|Kantong serbuk dijajar di lapak dengan contoh tanaman cabai|sejajar meja, maju
Eh,|Antrean panjang di lapak, Pak Gimin melongo|mundur lebar
## Demo 5: naik, rekap, penutup
Bulan|Keset miring dibongkar dan dianyam ulang|makro anyaman
Semuanya|Keset dan kantong serbuk habis, rak kosong, uang masuk|melingkar
Pak|Pak Gimin ikut antre sambil pura-pura tak lihat|dari balik antrean
Pas|Wulan membuka buku catatan yang sama|dekat ke buku
Keset|200 keset = 3 JUTA. Teks: Simulasi, hasil bisa beda|lewat bahu
Terus|Wulan mengangkat sekantong serbuk, ingat tumpukan yang mau dibuang|sedang, dorong pelan
Jadi|1.200 kantong x 5.000 di buku|mundur dari satu kantong ke barisan
Nambah|+6 JUTA muncul, Wulan mengepalkan tangan|naik ke wajah
Dipotong|Hitungan: 9 juta - 1 juta - 600 ribu|makro angka bergeser
Wulan|7.400.000 BERSIH, Wulan memeluk buku|dorong ke angka
Besoknya,|Sepeda baru berboncengan, Wulan menepuk sadel|rendah dari roda
buat|Kantong serbuk diikat di boncengan, Wulan mengayuh|mengikuti dari samping
Alamat|Sepeda berhenti di depan lapak bibit Pak Gimin|maju dari jalan
Yang|Pak Gimin menerima kantong, senyum malu, angkat jempol; Wulan tertawa|derek naik'''
K=json.load(open('vo/kata.json'));n=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
R=[];p=0;demo=None
for l in B.split('\n'):
    if l.startswith('##'):demo=l;continue
    k,g,c=l.split('|')
    i=next(i for i in range(p,len(K)) if n(K[i][0])==n(k));R.append([i,demo,g,c]);p=i+1
def vo(a,b):
    t=' '.join(w[0] for w in K[a:b]).replace(' .','.').replace(' -','-')
    for x,y in (('Ulan','Wulan'),('caba ','cabai '),('diantri','diantre'),('antri','antre'),('Gas ken','Gaskeun')):t=t.replace(x,y)
    return t
D=116.0 if False else None
import subprocess
D=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','vo/vo_final.mp3']))
out=[f'# Sabut Kelapa: daftar adegan v1 ({len(R)} adegan, 5 demo)',f'Waktu dikunci ke vo_final.mp3 ({D:.1f} detik).','Benang visual: sepeda, gunungan sabut dan serbuk di sudut tetap, buku catatan, Pak Gimin.']
last=None;dur=[]
for j,(i,demo,g,c) in enumerate(R):
    b=R[j+1][0] if j+1<len(R) else len(K); s=0 if j==0 else K[i][1]; e=K[b][1] if b<len(K) else D; dur.append((round(e-s,1),j+1))
    if demo!=last: out+=['',demo,'| # | VO | Gambar dan akting | Kamera |','|---|---|---|---|'];last=demo
    out.append(f'| {j+1} ({s:.1f}-{e:.1f}) | {vo(i,b)} | {g} | {c} |')
out+=['','## ATURAN KAMERA','- Gerak kamera tiap adegan beda (rendah, melingkar, naik, drone, makro, maju, mundur)','- Saat VO menjelaskan, kamera tetap di visual sains','- Karakter 30–45% tinggi layar, kamera ≥4,5 m kecuali makro','- Tiap adegan ±2–2,5 detik, adegan panjang dipecah jadi 2–3 potongan','- Tidak ada karakter diam, semua punya gerakan']
open('DAFTAR_ADEGAN.md','w').write('\n'.join(out)+'\n')
print(len(R),D/len(R),'panjang>3:',[x for x in dur if x[0]>3],'pendek<1:',[x for x in dur if x[0]<1])
