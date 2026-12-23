import json,re,sys
K=json.load(open(sys.argv[1],encoding='utf8'))
D=[
("1",["Tahun lalu, Wulan keluar pabrik,","Wulan berseragam pabrik biru keluar gerbang pabrik, melepas kartu ID karyawan dan menaruhnya di pos satpam, buruh lain menoleh heran. Siang terang. Judul atas: **KELUAR PABRIK DEMI TAWON?!**","rendah, tiang gerbang lewat dekat lensa"]),
("1",["tabungan sembilan juta dihabisin","di lapak penjual lebah dekat pabrik, Wulan (masih berseragam) menyerahkan amplop uang; 20 kotak kayu bertumpuk di belakang","dari atas meja turun ke wajah"]),
("1",["buat lebah sama kebun melon.","Wulan mendorong gerobak bertumpuk 20 kotak lebah dari jalan kampung masuk ke kebun melon muda (jembatan pabrik → kebun)","mengikuti dari samping"]),
("1",["Pak Harjo, juragan melon sebelah kebun, ketawa,","Pak Harjo di kebun sebelah (pagar bambu rendah) sedang menyemprot, tangki di punggung; menoleh ke Wulan lalu menepuk paha tertawa","dari balik bahu Wulan, menyeberang pagar"]),
("1",['"Keluar pabrik buat ngurus tawon?',"Pak Harjo bicara (bibir ikut VO), menunjuk gerobak kotak lebah","sedang, dorong pelan"]),
("1",["Melon itu disemprot obat, Lan,","Pak Harjo menyemprot kabut putih ke melonnya sambil bicara","melingkar"]),
("1",['bukan dijagain tawon!"',"Pak Harjo menirukan lebah dengan jari, terbahak","dekat setinggi mata"]),
("1",["Tapi Wulan punya cara","Wulan senyum, membuka tutup kotak, lebah kecil keluar","rendah ke wajah"]),
("1",["biar seribu pohon melonnya berbuah semua.","barisan 1.000 tanaman melon muda bermulsa perak, belum berbunga","drone maju"]),
("1",["Buah melon cuma jadi","DUNIA PENJELAS (latar polos lembut): bakal buah kecil di pangkal bunga","makro, turun ke pangkal bunga"]),
("1",["kalau serbuk bunga jantan","makro bunga jantan, serbuk kuning; label **jantan**","makro, masuk ke bunga"]),
("1",["nempel ke bunga betina.","bunga betina dengan bakal buah kecil; label **betina**","geser dari jantan ke betina"]),
("1",["Yang nganterin serbuk itu lebah klanceng,","lebah kecil hinggap, kaki berlumur serbuk, terbang ke bunga betina","makro mengikuti lebah"]),
("1",["kecil dan nggak nyengat.","kembali ke kebun: lebah hinggap di jari Wulan (kini baju kebun), ikon kecil \"tanpa sengat\", Wulan tersenyum","dekat tangan naik ke wajah"]),
("1",["Lebahnya jadi mak comblang melon!","DUNIA PENJELAS: lebah mengantar serbuk, jantan dan betina bertemu, bakal buah membesar; LABEL **MAK COMBLANG** (kata thumbnail)","makro mengitari"]),
("1",["Ini namanya penyerbukan.","tulisan **PENYERBUKAN**, dari bunga penjelas melebur ke barisan kebun muda","mundur"]),
("1",["Masalahnya, sebelum melon berbunga,","kebun masih daun saja, lebah berputar bingung","rendah menyusuri"]),
("1",["lebah bisa kabur kelaparan.","lebah terbang menjauh dari kotak, Wulan menengadah cemas","naik"]),
("1",["Jadi di pinggir kebun ditanam bunga kenikir,","Wulan menanam kenikir di pinggir kebun, cepat tumbuh jadi barisan bunga kuning-oranye","mengikuti dari samping"]),
("1",["buat warung lebah.","lebah mengerubungi kenikir, ikon kecil warung","makro"]),
("1",["Dua puluh kotak lebah ditaruh di situ,","Wulan memindahkan 20 kotak berkaki ke dekat barisan kenikir","derek naik"]),
("1",["pas melon mekar dipindah ke tengah.","bunga melon kuning mekar, Wulan mendorong gerobak kotak ke tengah kebun","mundur di depan gerobak"]),
("2",["Tapi pas musim hujan,","hujan gerimis, langit kelabu, kebun basah (suasana murung, gerimis sampai 28)","lebar rendah"]),
("2",["semut merah nyerbu kotak, nyari madu.","barisan semut merah naik kaki kotak, masuk celah","makro rendah menyusuri kaki kotak"]),
("2",["Lebahnya ngumpet, bunga melon nganggur.","penampang kotak: lebah meringkuk; lalu bunga melon kosong tanpa lebah","masuk ke kotak, pindah ke bunga"]),
("2",["Wulan ngusir semut sampai tangannya bentol-bentol.","Wulan berjas hujan plastik mengibas semut, meringis, punggung tangan bentol merah (kedua tangan terlihat)","mengikuti dari samping"]),
("2",["Akhirnya kaki kotaknya ditaruh di kaleng air.","Wulan mengangkat kotak, tiap kaki dimasukkan ke kaleng berisi air","rendah dari arah kaleng"]),
("2",["Semut nggak bisa nyeberang air.","semut berhenti di bibir air lalu berbalik, panah","makro masuk ke kaleng"]),
("2",["Besoknya, lebahnya keluar lagi,","pagi cerah, lebah keluar ramai dari kotak","dorong ke kotak"]),
("2",["makin gacor!","lebah menyebar ke bunga melon, Wulan merentangkan tangan (**adegan andalan**)","derek naik"]),
("3",["Tabungannya ludes,","di gubuk, kaleng tabungan dibalik kosong; seragam pabrik tergantung di dinding","dekat, lalu ke wajah"]),
("3",["jadi tiap subuh Wulan jualan kue buat makan.","subuh biru, Wulan berkeliling membawa tampah kue, warga membeli","mengikuti dari samping"]),
("3",["Sebulan kemudian,","kebun dari sudut tetap, siang-malam berganti, melon membesar","sudut tetap"]),
("3",["melonnya gede-gede!","Wulan menyingkap daun, melon besar berjaring, Wulan melompat kecil","dari bawah melon"]),
("3",["Tengkulak datang, melon mulus diborong,","pikap tengkulak masuk dari jalan, melon mulus diangkut ke bak","masuk dari jalan"]),
("3",["tiga ratus yang bengkok dicuekin.","pikap parkir di samping gubuk; tengkulak menggeleng, melon bengkok disisihkan jadi tumpukan di dinding gubuk","turun ke tumpukan"]),
("3",["Laku tujuh ratus buah,","bak pikap penuh melon mulus, angka 700; \"Simulasi, hasil bisa beda\"","naik ke bak pikap"]),
("3",["satu buah sepuluh ribu,","tengkulak menghitung uang ke tangan Wulan; × Rp10.000","lewat bahu"]),
("3",["dapat tujuh juta.","sore, di bale gubuk: buku catatan Rp7.000.000","dekat ke buku"]),
("3",["Modalnya sembilan juta, jadi tekor dua juta.","angka merah −Rp2.000.000, Wulan menutup buku pelan, sore murung","wajah"]),
("3",["Anehnya, yang bengkok semua","Wulan berdiri di bale gubuk menatap kebun; sisi timur tampak penuh melon bengkok, sisi lain mulus","mengikuti sepanjang sisi"]),
("3",["dari sisi yang mepet kebun Pak Harjo.","di balik pagar sisi itu, Pak Harjo menyemprot, kabut tipis (petunjuk ditanam)","naik melewati pagar"]),
("4",["Seminggu numpuk,","tumpukan melon bengkok di gubuk dari sudut tetap, hari berganti","sudut tetap"]),
("4",["melon bengkok itu kebanyakan busuk.","melon berbintik busuk, lalat, Wulan menutup hidung","sejajar tumpukan"]),
("4",["Wulan belah yang masih bagus.","Wulan membelah melon bengkok dengan pisau di meja gubuk","sejajar meja"]),
("4",["Plot twist, manisnya sama aja!","Wulan mencicip, alis naik, mata berbinar","makro daging buah lalu wajah"]),
("4",["Dihancurin, dicampur madu lebahnya,","dapur gubuk: melon dihancurkan, madu klanceng dari toples dikucurkan","dari atas"]),
("4",["jadi puding melon.","cup puding hijau berjajar","makro"]),
("4",["Dijual di gerbang pabrik.","Wulan mendorong gerobak berisi kotak pendingin dari kebun ke gerbang pabrik, menggelar meja kecil (jembatan kebun → pabrik)","masuk dari jalan"]),
("4",["Eh, auto diantre temen-temen lamanya!","bel pabrik, buruh berseragam biru keluar, antrean panjang","mundur lebar"]),
("5",["Wulan cek sisi yang bengkok.","Wulan pulang mendorong gerobak kosong, langsung ke sisi timur kebun, jongkok, menemukan lebah mati di tanah","rendah"]),
("5",["Ternyata obat semprot Pak Harjo kebawa angin.","kabut semprot dari kebun Pak Harjo melayang melewati pagar, panah angin","mengikuti kabut"]),
("5",["Lebah di situ mati, bunganya kurang serbuk,","penjelas: bunga betina hanya dapat sedikit butir serbuk","makro"]),
("5",["buahnya jadi bengkok.","penjelas: melon tumbuh sebelah, sisi tanpa serbuk kempis","mengitari"]),
("5",["Di kebun Pak Harjo, lebah liar juga mati,","lebah liar jatuh di daun, Pak Harjo terus menyemprot tanpa sadar","sedang"]),
("5",["melonnya jarang jadi.","Pak Harjo menyingkap daun, bunga rontok, buah sedikit, garuk kepala","high-angle (tokoh kalah)"]),
("5",["Skill issue.","Pak Harjo melongo memegang tangki semprot","wajah dekat"]),
("5",["Musim berikutnya,","Wulan menanam bibit baru di lahan tambahan","rendah dari arah bibit"]),
("5",["Wulan nanam seribu enam ratus pohon.","kebun lebih luas, kotak lebah tersebar, angka 1.600","drone"]),
("5",["Pak Harjo masih nyemprot, tapi Wulan santai,","Pak Harjo menyemprot di balik pagar; Wulan di gubuk mengaduk puding sambil bersenandung","melingkar"]),
("5",["yang bengkok langsung jadi puding.","melon bengkok langsung ke dapur, cup puding bertambah","dari atas"]),
("5",["Nggak ada yang kebuang.","keranjang sampah kosong, Wulan menepuk tangan","turun"]),
("5",["Wulan sampai beli motor buat nganter puding.","Wulan menaiki motor bekas, kotak pendingin di jok belakang, melaju di jalan kampung lalu pulang ke gubuk saat sore","mengikuti"]),
("5",["Panen kedua, Wulan buka buku catatannya.","gubuk sore, buku catatan yang sama","lewat bahu"]),
("5",["Melon mulus laku seribu tiga ratus buah,","angka 1.300 × Rp10.000","dekat ke buku"]),
("5",["dapat tiga belas juta!","Rp13.000.000, melon mulus menumpuk di pikap","dorong ke angka"]),
("5",["Terus melon bengkok yang dulu dicuekin?","kilas balik (warna pudar): tumpukan melon bengkok di dinding gubuk seperti adegan 36","turun ke tumpukan"]),
("5",["Jadi dua ribu cup puding, satu cup lima ribu.","2.000 cup berjajar, angka 2.000 × Rp5.000","mundur"]),
("5",["Nambah sepuluh juta!","+Rp10.000.000","dorong"]),
("5",["Dipotong biaya sama rugi musim lalu,","hitungan 13 + 10 − biaya − 2","dekat ke buku"]),
("5",["Wulan masih megang sepuluh juta.","angka akhir Rp10.000.000, Wulan memeluk buku","dorong ke angka"]),
("5",["Cuan, no debat!","Wulan mengacungkan buku, lebah berputar di sekitarnya","rendah ke wajah"]),
("5",["Besoknya, Wulan balik ke pabrik,","motor Wulan masuk gerbang pabrik; satpam mengalungkan kartu baru bertulisan **PEMASOK** di pos yang sama tempat kartu karyawannya dulu ditaruh (benda hook kembali)","derek naik"]),
("5",["tapi sebagai pemasok puding kantin.","kantin pabrik: Wulan menurunkan kotak pendingin, ibu kantin menyambut, buruh antre","mengikuti"]),
("5",["Di tiap tutupnya ada stiker:","tutup cup bergambar lebah","makro"]),
("5",["Dijagain Tawon.","tulisan stiker **DIJAGAIN TAWON** terbaca, lalu buruh membuka puding, Wulan mengedip","makro mundur ke lebar"]),
]
n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
i=0;rows=[]
for demo,(vo,g,k) in D:
    ws=vo.split();a=K[i][1]
    for w in ws:
        assert n(K[i][0])==n(w),(K[i][0],w); i+=1
    b=K[i-1][2]; rows.append((demo,a,b,vo,g,k))
assert i==len(K),(i,len(K))
J={"1":"Demo 1: hook, ejekan, siasat","2":"Demo 2: rintangan semut + kaleng air","3":"Demo 3: lompat waktu + gagal pertama","4":"Demo 4: penemuan puding","5":"Demo 5: penyebab, naik, rekap, penutup"}
out=[];cur=None
for j,(demo,a,b,vo,g,k) in enumerate(rows):
    # mulai adegan = akhir kata sebelumnya (tanpa celah)
    a0=0.0 if j==0 else rows[j-1][2]
    if demo!=cur:
        out.append(f"\n## {J[demo]}\n| # | VO | Gambar dan akting | Kamera |\n|---|---|---|---|"); cur=demo
    out.append(f"| {j+1} ({a0:.1f}-{b:.1f}) | {vo} | {g} | {k} |")
    d=b-a0
    if d>3.2: print("panjang",j+1,round(d,2),vo)
print("\n".join(out),file=open(sys.argv[2],'w',encoding='utf8'))
print(len(rows),"adegan, akhir",rows[-1][2])
