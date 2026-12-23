# daftar adegan v1 -> DAFTAR_ADEGAN.md. Waktu dari vo/kata.json. P = panggung, A = arena
import re,json,wave
KT=json.load(open('vo/kata.json',encoding='utf8'));w_=wave.open('vo/vo_susun.wav');DUR=w_.getnframes()/w_.getframerate()
D=[("Demo 1: hook dan ejekan",[
("Empat temannya lagi dikeroyok,","A","Sejak frame 0 empat hero EVOSS dihajar lima hero RRKuy. Jurus meledak, Tank terpental","rendah, pecahan tanah lewat dekat lensa"),
("Ucup malah kabur sendirian.","A","Raja Kera menoleh sebentar, lalu lari menjauh sambil menggendong tongkat","mundur di depan Ucup, pertarungan mengecil di belakangnya"),
("Jaka, yang duduk di sebelahnya, langsung ngamuk.","P","JEMBATAN: arena mengecil jadi layar HP Ucup. Ucup berkostum Raja Kera main santai, Jaka menoleh kaget","keluar dari layar HP sampai dua-duanya terlihat"),
('"Cup! Bantuin! Beban banget lu!"',"P","Jaka bicara ke Ucup, badan condong, satu tangan menunjuk layar. Ucup mengunyah kerupuk","sedang, dorong pelan ke Jaka"),
("Wajar Jaka kesal, soalnya ini final Mobil Lejen,","P","Panggung final di lapangan kampung: spanduk, lampu hias, dua meja berhadapan, warga penuh. 2 potongan: kedua tim saling menatap","drone turun dari atas panggung"),
("hadiahnya dua juta.","P","Papan hadiah Rp2.000.000 dipegang panitia. Hanya angkanya, enam nol BELUM disorot","geser samping melewati papan"),
("Dia udah dapat sembilan kill dan belum pernah mati,","A","Hero Jaka menembak dari jauh, lawan tumbang, melompat ke belakang. Teks: JAKA 9 kill, 0 mati. 2 potongan","melingkar seperempat"),
("sedangkan Ucup, yang niat cosplay jadi Raja Kera,","P","Ucup membetulkan ikat kepala emas, tongkatnya menyenggol gelas. 2 potongan","naik dari sandal jepit ke ikat kepala"),
("masih nol.","P","Papan skor besar: UCUP 0","maju cepat ke angka 0"),
('Penonton sampai nyorakin, "Nol! Nol! Nol!"',"P","Warga membentuk angka nol dengan tangan sambil menyoraki. 2 potongan: kapten RRKuy ikut menyoraki","menyapu wajah penonton")]),
("Demo 2: gagal pertama, makin aneh",[
("Bukannya malu, Ucup malah asyik","P","Ucup nyengir, jempolnya menekan layar cepat","masuk ke layar HP (JEMBATAN)"),
("mukulin menara sendirian di pinggir.","A","Raja Kera memukuli menara dengan tongkat, serpihan batu jatuh","rendah ke atas menara"),
("Menaranya roboh semua,","A","Tiga menara roboh berurutan, debu mengepul. Jalan ke markas terbuka","drone mengikuti garis menara"),
("tapi dia ketahuan,","A","Peta kecil: titik Ucup menyala merah. Di arena, bayangan lima lawan jatuh di tanah depannya","makro ke peta, lalu turun ke wajah Ucup"),
("terus dikeroyok sampai mati.","A","Lima lawan mengepung, kepulan debu ala komik, tongkat terlempar dan menancap","mengitari kepulan"),
('Jaka makin panas. "Udah nol, mati lagi!"',"P","Jaka memegang kepala, bicara ke Ucup. 2 potongan: layar HP Ucup abu-abu, Ucup cuma garuk kepala","dari balik bahu Ucup"),
("Begitu hidup lagi,","A","Raja Kera muncul lagi dari lingkaran cahaya, menepuk debu di rompi","naik dari kaki ke wajah"),
("kelakuan Ucup malah makin aneh.","A","Berjalan jinjit sambil menengok kanan kiri, melewati menara yang sudah roboh","mengikuti dari samping"),
("Dia masuk semak, terus diam di situ.","A","Masuk semak, tinggal ikat kepala dan mata yang terlihat. Markas tampak samar di belakang","tetap, sejajar semak"),
('"Lu main apa ngumpet, Cup?!"',"P","Jaka melongo ke layar Ucup, tangan terbuka. Ucup menaruh telunjuk di bibir","dekat, dorong ke wajah Jaka")]),
("Demo 3: RRKuy rakus, Jaka sadar",[
('Kapten RRKuy sampai ketawa. "Biarin, cuma si Nol!"',"P","Kapten di meja seberang ketawa dan bicara, menepuk meja. Temannya ikut. 2 potongan","geser dari meja EVOSS ke kapten, lalu dekat"),
("Mereka pun maju semua,","A","Lima hero RRKuy berlari berjajar, tanah bergetar","rendah dari depan, mundur"),
("sampai di tim Ucup tinggal Jaka yang hidup.","A","Tank, Mage, Assassin tumbang bergantian. Tiga ikon hero di layar jadi abu-abu. 2 potongan","tiga hentakan maju, lalu melebar"),
("Padahal tinggal selangkah lagi menang,","A","RRKuy berdiri di depan markas EVOSS yang tanpa penjaga","drone naik di atas markas EVOSS"),
("mereka malah ngejar Jaka dulu,","A","Kapten menunjuk Jaka, kelimanya berbelok meninggalkan markas","putar cepat mengikuti belokan"),
("soalnya cuma dia yang belum pernah mati.","A","Jaka lari ketakutan, tulisan 0 mati di atas kepalanya dikejar lima lawan","mundur di depan Jaka"),
("Sambil lari, Jaka lihat peta, dan di situ dia baru sadar.","P","Keringat menetes, mata Jaka turun ke peta, lalu melebar. 2 potongan","maju ke mata, lalu ke peta di layar"),
("Semua lawan lagi ngejar dia,","A","PETA 3D: lima titik merah bergerombol di satu sisi","dari atas, tegak lurus"),
("sedangkan Ucup udah di depan markas mereka.","A","PETA 3D: satu titik emas di sebelah markas merah yang kosong","meluncur melintasi peta ke titik emas"),
("Dan di game ini, yang menang bukan yang kill-nya paling banyak,","A","Papan kill 24 lawan 12 muncul, lalu dicoret. 2 potongan","maju, lalu miring saat dicoret"),
("tapi yang duluan ngancurin markas!","A","Markas RRKuy berdiri megah dan kosong, menyala. Label: MARKAS = MENANG","mengitari markas")]),
("Demo 4: backdoor, Jaka pasang badan",[
("Saat itu juga Ucup keluar,","A","Semak meledak, Raja Kera melompat melawan cahaya","rendah, Ucup melompat melewati lensa (ANDALAN)"),
("manggil kembarannya,","A","Tongkat dihentak, kembaran muncul berjajar dengan pose sama","mundur lebar mengikuti jumlah kembaran"),
("terus mukulin markas itu rame-rame.","A","Semua memukul markas bergantian, retak menjalar","mengitari markas"),
("Ini namanya backdoor, masuk lewat pintu belakang.","A","Denah: depan markas ramai, garis emas masuk dari belakang. Label: BACKDOOR","naik dari belakang markas sampai denah terlihat"),
('Kapten RRKuy langsung panik. "Pulang! Pulang!"',"P","Kapten berhenti ketawa, berdiri sampai kursinya jatuh, bicara panik. 2 potongan","dekat, lalu mundur cepat"),
("Tapi tiap mau teleport,","A","Lingkaran teleport menyala di kaki lima lawan","sejajar tanah, menyusuri lingkaran"),
("mereka ditembakin Jaka sampai batal.","A","Peluru cahaya mengenai satu per satu, lingkarannya pecah","mengikuti peluru"),
("Jaka bisa aja kabur biar rekornya aman,","A","Jalan kabur kosong di belakang Jaka. Ia menengok ke sana, lalu ke lawan","dari balik bahu Jaka"),
('tapi dia malah teriak, "Hajar, Cup! Gue tahan!"',"P+A","Jaka berteriak sambil berdiri di panggung, lalu hero-nya berbalik menghadang lima lawan. 2 potongan","maju ke wajah, lalu rendah di belakang lawan"),
("Markasnya tinggal sedikit lagi,","A","Bar darah markas tinggal secuil, retakan bercahaya","makro ke retakan"),
("tapi Jaka keburu tumbang.","A","Hero Jaka jatuh berlutut lalu rebah, 0 mati berubah jadi 1","turun pelan mengikuti jatuhnya"),
("RRKuy pulang, lima-limanya nyerbu Ucup.","A","Lima cahaya teleport mendarat, kembaran lenyap satu per satu, Ucup sendirian","dari atas, turun ke Ucup"),
("Ucup mukul sekali lagi,","A","Senjata lawan tinggal sejengkal, tongkat terayun. Suara hilang sesaat","melingkar lambat (ANDALAN)"),
("dan markasnya meledak!","A","Markas pecah, cahaya menyapu arena, lawan terpental","mundur cepat lebar")]),
("Demo 5: nol jadi pujian",[
("EVOSS menang,","P","JEMBATAN: ledakan keluar dari layar HP. Tim EVOSS melompat, kapten RRKuy bengong","keluar dari layar, lalu derek naik"),
("padahal kill Ucup tetap nol.","P","Papan skor yang sama: UCUP 0, sekarang berkedip emas","sudut sama dengan adegan 9, lebih pelan"),
('Penonton teriak lagi, "Nol! Nol! Nol!",',"P","Warga membentuk angka nol lagi, kali ini melompat. 2 potongan: Ucup diangkat","menyapu penonton, arah kebalikan adegan 10"),
("dan kali ini yang paling kencang justru Jaka.","P","Jaka di barisan depan, kedua tangan membentuk nol, urat leher menonjol. 2 potongan: Ucup kaget lalu ketawa","maju ke wajah Jaka"),
("Pas hadiahnya dikasih, Jaka lihat angkanya,","P","Papan hadiah diserahkan. Jari Jaka menelusuri nol, menyala satu per satu: 1 sampai 6","makro menyusuri keenam nol"),
('terus nyengir. "Cup, nol lu ternyata ada enam!"',"P","Jaka bicara sambil merangkul Ucup. Ikat kepala Ucup melorot, keduanya ketawa. 2 potongan: nyengir dulu, lalu dialog","sedang, dorong cepat, langsung putus")])]
n=re.search(r"Empat temannya.*?(?=\n---)",open("NASKAH_BERSIH.md",encoding="utf8").read(),re.S).group(0)
assert " ".join(n.split())==" ".join(x[0] for _,L in D for x in L),"VO tidak sama dengan naskah"
t=0;k=0;iw=0;pk=None;o=[];pot=0
for j,L in D:
    o.append(f"\n## {j}\n| # | VO | Tempat | Gambar dan akting | Kamera |\n|---|---|---|---|---|")
    for v,tp,g,c in L:
        k+=1;a=t;iw+=len(v.split());t=KT[iw][1]-0.06 if iw<len(KT) else DUR+1.0;d=t-a;pot+=2 if "2 potongan" in g else 1
        if d>3.0 and "2 potongan" not in g:print("panjang",k,round(d,1),v)
        o.append(f"| {k} ({a:.1f}-{t:.1f}) | {v} | {tp} | {g} | {c} |")
head=f"""# Nol Kill: daftar adegan v2 ({k} adegan, {pot} potongan, 5 demo)
Waktu dikunci ke vo/vo_susun.wav ({DUR:.1f} detik), video {t:.1f} detik. MENUNGGU PERSETUJUAN.
Tempat: P = panggung final di kampung, A = arena game.
Benang visual: angka nol (papan skor, tangan penonton, papan hadiah), ikat kepala emas Ucup, markas RRKuy dari sudut tetap, kapten yang dulu menertawakan."""
foot="""
## Aturan kamera
- Gerak kamera tiap adegan beda dari adegan sebelumnya.
- Saat VO menjelaskan (28-31, 35), kamera tetap di gambar penjelasannya.
- Karakter 30-45% tinggi layar, kamera minimal 4,5 m, kecuali makro dan wajah.
- Tiap adegan sekitar 2-2,5 detik, yang panjang dipecah 2 potongan.
- Tidak ada karakter diam.

## Khusus konten ini
- Pindah panggung-arena: lewat layar HP di 3, 11, 46. Perpindahan lain memakai gerakan atau arah pandang yang sama.
- EVOSS selalu biru-emas dan bergerak ke kanan, RRKuy merah-hitam dan bergerak ke kiri.
- Hero memakai wajah dan rambut pemainnya supaya langsung dikenali.
- Tanpa darah. Hero yang kalah memudar jadi cahaya.
- Semua hero, menara, peta, dan tampilan layar buatan sendiri, tidak meniru Mobile Legends.
"""
open("DAFTAR_ADEGAN.md","w",encoding="utf8").write(head+"\n"+"\n".join(o)+"\n"+foot);print(k,pot,round(t,1))
