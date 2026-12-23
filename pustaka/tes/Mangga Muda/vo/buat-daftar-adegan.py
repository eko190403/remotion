# Daftar adegan Mangga Muda: python buat-daftar-adegan.py kata.json ../_tabel.md  (waktu dari kata.json, VO tiap baris wajib sama urut dengan naskah)
import json,re,sys
K=json.load(open(sys.argv[1],encoding='utf8'))
D=[
("1",["Dua tahun lalu, Sekar buang","Frame 0: Sekar sudah menumpahkan keranjang penuh mangga muda hijau ke lubang tanah di depan kebun; buah berjatuhan dekat lensa. Siang terang. Judul atas: **MANGGA MUDA DIBUANG?!**","rendah, buah lewat dekat lensa"]),
("1",["lima belas ribu mangga mudanya sendiri ke lubang sampah.","dari tumpukan di lubang naik ke 8 keranjang kosong berjajar + kebun 40 pohon; angka **15.000**; Sekar mengibaskan keranjang terakhir","naik dari satu buah sampai semua terlihat"]),
("1",["Pak Bandi, tengkulak mangga, ketawa,","Pak Bandi bersandar di pikap birunya di jalan tanah (tempat mangkal tengkulak), menunjuk lubang lalu menepuk lutut tertawa","dari balik bahu Sekar"]),
("1",['"Belum mateng udah dibuang!',"Pak Bandi bicara (bibir ikut VO), tangan mengibas ke arah lubang","sedang, dorong pelan"]),
("1",['Panenmu buat tikus, Sekar?"',"Pak Bandi menirukan tikus (dua jari di depan gigi), terbahak; Sekar kalem memungut keranjang","dekat setinggi mata"]),
("1",["Masalahnya, mangga warisan bapaknya","KILAS MUSIM LALU (warna hangat pudar): dompol pohon utama penuh mangga kecil berdempet; Sekar menyentuhnya","rendah menyusuri dahan"]),
("1",["kecil-kecil, cuma dihargai Pak Bandi lima ribu sekilo.","mangga kecil di timbangan di bak pikap Pak Bandi; Pak Bandi menggeleng lalu menyodorkan uang tipis ke Sekar; teks **Rp5.000/kg**","sejajar timbangan, geser ke tangan"]),
("1",["Tapi Sekar punya cara biar lebih mahal.","kembali ke sekarang: Sekar tersenyum, mengeluarkan tangga dan keranjang kecil, menyandarkan tangga ke pohon utama","rendah ke wajah"]),
("1",["Begitu mangganya segede telur,","dompol 6 pentil sebesar telur, ikon kecil telur di sebelahnya","makro"]),
("1",["tiap tangkai cuma disisain satu, sisanya dibuang.","tangan Sekar memetik pentil satu per satu, tinggal satu yang terbesar; pentil jatuh ke keranjang","makro, turun mengikuti buah jatuh"]),
("1",["Makanan pohon itu kayak sepiring nasi.","DUNIA PENJELAS (latar krem lembut): piring nasi besar muncul di tengah","turun ke piring"]),
("1",["Dibagi sepuluh buah, nggak ada yang kenyang.","10 mangga kecil mengelilingi piring, aliran nasi terbagi tipis, buah tetap kecil","naik mengikuti aliran"]),
("1",["Buat satu, kenyang banget.","9 buah hilang, satu buah dapat aliran tebal dan membesar","masuk ke aliran"]),
("1",["Buang yang kecil, biar yang tinggal jadi raksasa!","kembali ke pohon: dompol tinggal satu, mangga membesar cepat; LABEL **RAKSASA**","makro, mengitari"]),
("1",["Ini namanya penjarangan buah.","tulisan **PENJARANGAN BUAH**; pohon utama dengan tiap dompol tinggal satu","mundur"]),
("1",["Yang tinggal dibungkus kantong kertas, biar mulus.","Sekar di tangga membungkus mangga dengan kantong kertas cokelat, memelintir kawat","makro tangan lalu melingkar"]),
("2",["Eh, pas musim hujan, lalat buah datang.","hujan, langit kelabu, kebun basah; kawanan lalat buah terbang di sela dompol (suasana murung sampai 22)","rendah menyusuri"]),
("2",["Empat puluh pohon, mana keburu kebungkus semua.","40 pohon di bawah hujan, baru sebagian berkantong; Sekar kecil di atas tangga","drone naik"]),
("2",["Yang belum kebungkus disuntik telur,","lalat hinggap di mangga tanpa kantong, menusukkan ujung perut ke kulit","makro"]),
("2",["dalamnya jadi ulat.","penampang mangga: ulat putih menggeliat di daging buah, panah kecil","masuk ke dalam buah"]),
("2",["Sekar manjat tiap sore,","sore gerimis, Sekar naik tangga dengan kantong kertas terselip di pinggang","mengikuti dari samping"]),
("2",["ngebungkusin yang ketinggalan, sampai kakinya gemeteran.","Sekar membungkus cepat di atas tangga, kaki di anak tangga gemetar, wajah capek","rendah dari kaki naik ke wajah"]),
("2",["Akhirnya dia bikin perangkap.","Sekar memikul tangga pulang ke teras rumah (jembatan kebun → rumah), duduk, mengambil botol bekas","rendah dari arah botol"]),
("2",["Botol bekas dilubangin, dikasih kapas,","botol dilubangi di empat sisi, kapas dimasukkan","makro"]),
("2",["ditetesin cairan bau bunga.","cairan diteteskan ke kapas, ikon bunga kecil + garis bau","dekat, turun ke kapas"]),
("2",["Lalatnya masuk, nggak bisa keluar.","botol tergantung di dahan; potongan dalam botol: lalat masuk lewat lubang, panah, berputar di dalam","masuk ke botol"]),
("2",["Sehari, botolnya penuh lalat!","pagi cerah, Sekar mengangkat botol penuh lalat hitam, merentangkan tangan (**adegan andalan**)","derek naik"]),
("3",["Kantong tambahan sama perangkap bikin tabungannya habis.","teras: tumpukan kantong kertas + puluhan botol; Sekar membalik kaleng tabungan, kosong, satu koin jatuh","sedang"]),
("3",["Jadi tiap malam Sekar jaga kasir, nambah modal.","malam: Sekar berpolo oranye di kasir minimarket memindai barang, jam dinding 22.00, menguap lalu tersenyum ke pembeli (kamera mulai dari luar kaca)","sedang, maju dari kaca"]),
("3",["Empat bulan sejak dibuang-buangin,","pohon utama dari sudut tetap, siang-malam berganti, kantong menggembung","sudut tetap"]),
("3",["akhirnya panen! Satu mangga hampir setengah kilo,","Sekar mendongak, menyingkap kantong, lompat kecil memeluk mangga besar, lalu menaruhnya di timbangan: 0,48 kg","dari bawah buah, turun ke timbangan"]),
("3",["kebunnya menyala! Pak Bandi gengsi beli,","kebun cerah penuh keranjang mangga besar; di jalan, pikap biru Pak Bandi lewat, melirik, buang muka, melaju","drone, turun ke jalan"]),
("3",["Sekar gelar sendiri di pinggir jalan. Yang kebungkus cepat laku,","Sekar mendorong gerobak keranjang dari kebun ke pinggir jalan aspal yang ramai (motor lewat, warung sebelah), menggelar lapak; pembeli menimbang dan membayar, piramida menyusut","masuk dari jalan sampai depan lapak"]),
("3",["tapi dua pertiga telanjur berulat,","Sekar membelah satu mangga: ulat; keranjang besar mangga berbintik menumpuk di samping lapak","turun ke tumpukan"]),
("3",["dibuang. Begitu habis,","Sekar menuang mangga berulat ke karung buangan, lalu mendorong gerobak kosong pulang saat senja (jembatan lapak → rumah)","mengikuti dari belakang"]),
("3",["dicatat. Laku delapan ratus kilo,","malam terang di teras: uang di meja, Sekar menulis di buku **800 kg**; \"Simulasi, hasil bisa beda\"","lewat bahu"]),
("3",["lima belas ribu sekilo, dua belas juta.","buku: × Rp15.000 = **Rp12.000.000**","dekat ke buku"]),
("3",["Padahal modalnya lima belas juta.","buku: Modal **Rp15.000.000**, pena berhenti","dorong ke angka"]),
("3",["Masih rugi tiga juta.","angka merah **−Rp3.000.000**, Sekar menutup buku pelan","wajah"]),
("4",["Musim berikutnya, Sekar nggak kapok,","pohon utama berpentil lagi; Sekar menjarangkan lagi dari tangga sambil tersenyum","rendah melingkar"]),
("4",["buang mangga muda lagi. Kabarnya nyebar,","keranjang penuh pentil ditaruh di meja kayu tepi jalan tanah; dua ibu hamil yang lewat berhenti, saling berbisik","sejajar meja"]),
("4",["ibu-ibu hamil langsung ngerubungin keranjangnya. Ngidam!","tiga ibu hamil mengerubungi keranjang, mengambil mangga muda, mata berbinar; teks **NGIDAM!**","dari atas keranjang, mundur"]),
("4",["Plot twist, mangga muda ternyata dicari.","makro mangga muda di tangan ibu hamil, lalu Sekar melongo, alis naik, tersenyum menerima uang","makro lalu wajah"]),
("4",["Dia kupas, iris,","teras: Sekar mengupas dan mengiris mangga muda di talenan","dari atas"]),
("4",["rendam air gula, garam, cabai.","irisan masuk toples, gula, garam, cabai ditabur; air menjadi jingga","makro"]),
("4",["Asinan mangga muda, dijual pakai cup.","Sekar menenteng toples ke lapak pinggir jalan (jembatan), menata cup ASINAN berjajar","dekat, geser sepanjang cup"]),
("4",["Eh, malah auto diantre!","antrean panjang ibu-ibu dan warga; pikap biru Pak Bandi lewat, Pak Bandi melongo","mundur lebar"]),
("5",["Perangkap dipasang dari awal,","botol perangkap tergantung di semua pohon sejak pentil","rendah menyusuri"]),
("5",["panennya berlipat, dan nggak ada lagi yang kebuang.","kebun penuh kantong, dua karyawan memetik dan mengangkut keranjang: mangga besar ke lapak, pentil ke meja asinan","drone"]),
("5",["Mangganya kesohor, tengkulak kota sampai rebutan,","pikap putih tengkulak kota berhenti, dua tengkulak berebut keranjang di depan Sekar","masuk dari jalan"]),
("5",["harganya naik. Mangga raksasa, no debat!","papan harga diganti **Rp18.000/kg**; Sekar mengangkat mangga raksasa ke kamera","dekat, dorong pelan"]),
("5",["Pas musim selesai, Sekar buka buku catatannya lagi.","malam terang di teras, Sekar membuka buku yang sama","lewat bahu"]),
("5",["Mangga gede laku dua setengah ton,","buku: **2.500 kg**","dekat ke buku"]),
("5",["delapan belas ribu sekilo. Empat puluh lima juta!","buku: × Rp18.000 = **Rp45.000.000**","dorong ke angka"]),
("5",["Terus mangga muda yang dulu dibuang?","lubang sampah dari hook kini kosong ditumbuhi rumput; kamera naik ke meja asinan","dari lubang naik"]),
("5",["Jadi tiga ribu cup asinan, lima ribu satu cup.","gunungan 3.000 cup + **× Rp5.000**","mundur"]),
("5",["Nambah lima belas juta!","buku: **+Rp15.000.000**","dekat ke buku"]),
("5",["Dikurangi biaya dua puluh juta, sama nutup rugi kemarin.","buku: **−Rp20.000.000** lalu **−Rp3.000.000** (rugi musim lalu)","geser turun"]),
("5",["Sekar masih megang tiga puluh tujuh juta. Cuan bersih!","**Rp37.000.000** dilingkari; Sekar menutup buku dan mengepalkan tangan","dorong ke angka lalu wajah"]),
("5",["Musim depannya, Pak Bandi ikut ngejarangin kebunnya,","kebun Pak Bandi di balik pagar bambu: Pak Bandi di tangga memetik pentil, menggerutu tapi rajin","sedang, setinggi mata"]),
("5",["mangga mudanya disetor ke Sekar.","pikap biru Pak Bandi berhenti di lapak asinan; Pak Bandi menurunkan keranjang mangga muda","masuk dari jalan"]),
("5",["Belum mateng, udah laku!","Sekar menepuk keranjang mangga muda (benda adegan 1) dan membayar; antrean langsung menyerbu keranjang itu, Pak Bandi melongo","derek naik"]),
]
n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
i=0;rows=[]
for demo,(vo,g,k) in D:
    ws=vo.split();a=K[i][1]
    for w in ws:
        assert n(K[i][0])==n(w),(K[i][0],w); i+=1
    b=K[i-1][2]; rows.append((demo,a,b,vo,g,k))
assert i==len(K),(i,len(K))
J={"1":"Demo 1: hook, ejekan, siasat penjarangan","2":"Demo 2: rintangan lalat buah + perangkap botol","3":"Demo 3: lompat waktu + gagal pertama","4":"Demo 4: penemuan asinan","5":"Demo 5: naik, rekap, penutup"}
out=[];cur=None
for j,(demo,a,b,vo,g,k) in enumerate(rows):
    a0=0.0 if j==0 else rows[j-1][2]
    if demo!=cur:
        out.append(f"\n## {J[demo]}\n| # | VO | Gambar dan akting | Kamera |\n|---|---|---|---|"); cur=demo
    out.append(f"| {j+1} ({a0:.1f}-{b:.1f}) | {vo} | {g} | {k} |")
    d=b-a0
    if d>3.0 or d<1.0: print("durasi",j+1,round(d,2),vo)
print("\n".join(out),file=open(sys.argv[2],'w',encoding='utf8'))
print(len(rows),"adegan, akhir",rows[-1][2])
