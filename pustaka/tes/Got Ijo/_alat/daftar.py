# Bangun DAFTAR_ADEGAN.md + PLAN_STILL.md dari kata.json (waktu dikunci ke indeks kata VO). Jalankan dari folder Got Ijo.
import json
K=json.load(open("vo/kata.json",encoding="utf8")); DUR=K[-1][2]+0.4
# (indeks kata awal, gambar & akting, kamera, komposisi still, tinggi, ekspresi, teks layar)
S=[
("D","Demo 1: hook, ejekan, siasat"),
(0,"Siang cerah. Bimo mengayun godam ke dinding garasi bata; BRAK, dinding runtuh jadi puing, motor merah sudah dipindah ke teras","rendah, puing terlempar dekat lensa","Bimo kiri mengayun godam, dinding garasi kanan pecah","40%","ngotot","GARASI JADI KOLAM?!"),
(5,"Bekas garasi sudah jadi 4 kolam terpal biru berisi air; Bimo menuang ember bibit lele ke kolam, lele kecil berenang","naik dari kolam sampai 4 kolam terlihat","4 kolam bawah, Bimo jongkok menuang ember","38%","senang","GARASI JADI KOLAM?!"),
(8,"Kolam kelima di depan: Bimo menabur segenggam tanaman air kecil, hijau menyebar di muka air","makro tangan lalu mundur ke wajah","tangan + percikan hijau depan, wajah Bimo atas","makro→40%","senang","-"),
(13,"Seberang jalan, teras Toko Pelet Darmo: Pak Darmo menunjuk ke kolam lalu tertawa memegang perut","dari balik bahu Bimo","bahu Bimo kanan depan, Pak Darmo + tumpukan karung pelet","35%","ngakak","-"),
(18,"Pak Darmo bicara (lip-sync), menunjuk kolam di bekas garasi","sedang, dorong pelan","Pak Darmo tengah, papan TOKO PELET DARMO atas","45%","licik","-"),
(21,"Pak Darmo menepuk karung pelet di sebelahnya sambil mengejek","geser menyamping","Pak Darmo + karung pelet","42%","licik","-"),
(27,"Teras rumah: Bimo membuka buku catatan, menulis modal Rp7 juta","dari atas meja","buku + uang tengah, tangan Bimo","makro","serius","Rp7 juta · Simulasi"),
(30,"Bimo memikul karung pelet dari jalan ke kolam, terpal kolam di belakang","mengikuti dari samping","Bimo tengah memikul karung, kolam latar","38%","serius","-"),
(36,"Toko Pelet Darmo: Bimo menyerahkan uang, Pak Darmo menerima sambil tersenyum puas","lewat bahu Pak Darmo","Bimo kanan menyodor uang, Darmo kiri","40%","Darmo licik","-"),
(40,"Makro karung pelet, butiran pelet; tulisan harga","turun ke karung","karung memenuhi bawah","makro","-","1 karung Rp300 ribu · Simulasi"),
(44,"Bimo tidak marah, senyum, mengangkat serok bambu ke bahu di samping kolam hijau","rendah ke wajah","wajah Bimo tengah, serok di bahu","wajah","senang","-"),
(52,"Makro kolam: daun-daun kecil mengapung rapat","turun ke muka air","muka air penuh azolla","makro","-","-"),
(62,"Dunia penjelas: daun azolla raksasa terbelah, rongga berisi ganggang biru, udara (N2) masuk","masuk ke daun","penjelas tengah, label atas","penjelas","-","label: NITROGEN UDARA"),
(73,"Penjelas: ganggang mengubah udara jadi protein, daun menyala hijau","naik mengikuti panah","penjelas, label PROTEIN","penjelas","-","label: PROTEIN"),
(83,"Tiga nampan HARI 0 / 3 / 6: azolla 1 → 2 → 4 kali lipat","geser menyamping dari nampan 1 ke 3","nampan berjajar","penjelas","-","-"),
(92,"Kolam penuh hijau; Bimo jongkok meraup azolla dengan dua tangan","rendah dari muka air","azolla depan, Bimo jongkok","40%","girang","-"),
(96,"Kolam azolla hijau memenuhi layar","mengitari (makro)","kolam tengah","-","-","AZOLLA"),
(99,"Pagi: Bimo menyerok azolla, membawa ke kolam lele","mengikuti dari samping","Bimo + serok + kolam","40%","senang","-"),
(106,"Bimo menuang azolla + separuh ember pelet ke kolam lele; lele berebut di muka air","dari atas kolam","lele berebut bawah, tangan Bimo atas","makro","-","Pelet hemat ⅓ · Simulasi"),
("D","Demo 2: rintangan + akal"),
(111,"Kemarau: rumput menguning, matahari terik, kolam azolla tanpa naungan","rendah menyusuri kolam","kolam depan, langit putih terik","-","-","-"),
(117,"Azolla memerah lalu kering; Bimo kaget","makro lalu wajah","azolla merah depan, Bimo kaget","makro→40%","kaget","-"),
(122,"Bimo (gosong, handuk) menyiram ember air baru ke kolam, siang terik","mengikuti dari samping","Bimo menuang ember","40%","serius","-"),
(129,"Bimo menyeka keringat, kulitnya gosong","wajah","wajah Bimo gosong","wajah","lelah","-"),
(132,"Bimo menarik spanduk bekas dari tiang ke tiang di atas kolam","rendah dari arah kolam","spanduk terbentang atas, Bimo menarik","38%","serius","-"),
(140,"Kolam teduh di bawah spanduk, azolla hijau lagi","sudut tetap kolam (sama dengan 20)","kolam teduh + spanduk","-","-","-"),
(145,"Bimo merentangkan tangan di samping kolam hijau (adegan andalan)","derek naik","Bimo + kolam + spanduk dari atas","35%","girang","GACOR"),
("D","Demo 3: lompat waktu + gagal pertama"),
(148,"Hujan: bekas garasi kini kolam-kolam","sudut tetap bekas garasi","kolam penuh hujan","-","-","-"),
(153,"Motor merah basah kehujanan di teras; Bimo menutupi jok dengan karung","dari teras ke motor","motor depan, Bimo","40%","sedih","-"),
(158,"Bimo duduk di teras, membuka buku: saldo habis","lewat bahu","buku + Bimo","45%","sedih","-"),
(162,"Pasar sore: Bimo (kaos lusuh, handuk) memikul karung","mengikuti dari samping","Bimo memikul di pasar","38%","lelah","-"),
(170,"Toko Pelet Darmo: Bimo menyerahkan upah, menerima karung pelet","sedang","Bimo + Darmo","40%","serius","-"),
(174,"Kolam dari sudut tetap: siang-malam berganti","sudut tetap","8 detik waktu dipercepat","-","-","-"),
(177,"Bimo menyerok lele besar dari kolam, lele menggeliat; Bimo girang","dari bawah serok","Bimo mengangkat serok berisi lele","40%","girang","-"),
(180,"Pengepul datang dengan timbangan dacin dan basket; Bimo membawa ember lele","masuk dari jalan","pengepul + timbangan + Bimo","38%","senang","-"),
(184,"Makro kolam: lele berebut, ukurannya tidak sama","dari atas kolam","lele berebut","makro","-","-"),
(192,"Pengepul memasukkan lele besar ke basket, jarum timbangan naik","depan timbangan","basket + pengepul","40%","kalem","-"),
(195,"Pengepul menggeleng, lele kecil dikembalikan ke ember; ember penuh lele kecil","turun ke ember","ember depan, Bimo sedih","40%","sedih","-"),
(202,"Malam: buku catatan 300 kg × Rp20.000","dekat ke buku","buku","makro","-","300 kg × Rp20.000 · Simulasi"),
(210,"Buku: = Rp6 juta","dekat ke buku","buku","makro","-","= Rp6 juta"),
(213,"Modal Rp7 juta, rugi −Rp1 juta merah; Bimo menutup buku pelan","wajah","wajah Bimo, buku","wajah","sedih","−Rp1 juta"),
("D","Demo 4: penemuan"),
(220,"Dapur teras: Bimo menggoreng lele kecil di wajan, gelembung minyak","sejajar meja","wajan depan, Bimo","40%","kalem","-"),
(230,"Bimo menggigit lele crispy: KRIUK, mata melebar","makro lalu wajah","lele di mulut, wajah","wajah","kaget→girang","KRIUK!"),
(237,"Bimo memasukkan lele crispy ke plastik bening, stiker LELE CRISPY","dari atas meja","tangan + bungkus","makro","-","-"),
(243,"Depan gerbang sekolah: Bimo menata lapak lele crispy","masuk dari jalan","lapak + gerbang + Bimo","38%","senang","-"),
(247,"Anak-anak SMP berkerumun, bungkus di lapak cepat habis","mundur lebar","kerumunan + lapak menyusut","35%","girang","-"),
("D","Demo 5: naik + rekap + penutup"),
(255,"Drone: kolam bertambah jadi 8","drone naik","8 kolam dari atas","-","-","-"),
(263,"Dua teman tongkrongan menggoreng dan membungkus bersama Bimo","melingkar","3 orang di meja","35%","senang","-"),
(271,"Bimo menyerahkan uang ke teman per tumpukan bungkus","sedang","Bimo + teman","40%","senang","-"),
(274,"Panen kedua: basket-basket penuh lele besar di timbangan","rendah dari depan basket","basket + pengepul","38%","senang","-"),
(284,"Buku: 550 kg = Rp11 juta","dekat ke buku","buku","makro","-","550 kg × Rp20.000 = Rp11 juta · Simulasi"),
(286,"Tumpukan bungkus lele crispy massal di meja","mundur","bungkus memenuhi layar","makro","-","-"),
(293,"Buku: 500 × Rp10.000","dekat ke buku","buku","makro","-","500 × Rp10.000 · Simulasi"),
(296,"Bimo melempar pulpen ke atas","rendah ke wajah","Bimo","45%","girang","+Rp5 juta"),
(300,"Buku: 11 + 5 − biaya 9 − rugi 1","dorong ke angka","buku","makro","-","11 + 5 − 9 − 1 · Simulasi"),
(307,"Buku: BERSIH Rp6 juta dilingkari","dorong ke angka","buku","makro","-","BERSIH Rp6 juta"),
(312,"Bimo tersenyum lebar menepuk buku","wajah","wajah Bimo","wajah","girang","-"),
(315,"Garasi baru: rangka baja ringan, motor parkir di bawahnya, Bimo menepuk tiang","sedang","Bimo + garasi baru + motor","38%","senang","-"),
(323,"Atap lebar menaungi motor dan kolam azolla hijau","derek naik","atap + kolam azolla","-","-","-"),
(330,"Senja: Pak Darmo menyeberang jalan membawa ember, malu-malu","mengikuti dari samping","Pak Darmo + ember","38%","malu","-"),
(336,"Bimo menyerok azolla ke ember Pak Darmo; Darmo nyengir malu (ejekan berbalik)","melingkar ke dua tokoh","Bimo + Darmo + kolam","38%","Darmo malu","-"),
]
rows=[r for r in S if r[0]!="D"]; idx=[r[0] for r in rows]
def t(i): return K[i][1]
out=[];pl=[];n=0
for j,r in enumerate(S):
    if r[0]=="D": out.append(f"\n## {r[1]}\n| # | VO | Gambar dan akting | Kamera |\n|---|---|---|---|"); continue
    n+=1; i=r[0]; k=rows.index(r); e=rows[k+1][0] if k+1<len(rows) else len(K); a=t(i); b=t(e) if e<len(K) else DUR
    vo=" ".join(w[0] for w in K[i:e]); out.append(f"| {n} ({a:.2f}-{b:.2f}) | {vo} | {r[1]} | {r[2]} |")
    pl.append(f"| {n} | {(a+b)/2:.1f} | {r[3]} | {r[2]} | {r[4]} | {r[5]} | {r[6]} |")
H=f"""# Got Ijo: daftar adegan v1 ({n} adegan, 5 demo). MENUNGGU PERSETUJUAN
Waktu dikunci ke vo/vo_susun.wav ({K[-1][2]:.1f} detik termasuk penutup PERKIRAAN; mentah 132,4 dtk tempo 1,10 + jeda dirapatkan; vo/susun.py → vo/kata.json, kata-ijo.js). Adegan 59–60 (penutup) memakai waktu perkiraan sampai vo_got_ijo_v3_penutup.mp3 masuk.
Benang visual: **garasi & motor merah** (dibongkar di 1, motor kehujanan 28, garasi baru 57), **kolam azolla biru + serok bambu** (3, 11, 18, 20–26, 58, 60), **buku catatan** (7, 29, 38–40, 50–55), **Pak Darmo + karung pelet** (mengejek 4–6, jual pelet 9 dan 31, minta bibit 59–60), **ember lele kecil** (37 → 41).
Adegan andalan: **26** (derek naik di atas kolam azolla yang hijau lagi di bawah spanduk) dan **13** (penjelas: udara masuk ke daun jadi protein).
Lokasi: rumah Bimo + bekas garasi (kolam) · Toko Pelet Darmo seberang jalan · pasar (x −60) · gerbang sekolah (x 80) · dunia penjelas (z 120).
Jembatan lokasi: 8 (memikul karung dari jalan ke kolam), 30→31 (dari pasar ke toko pelet), 34 (pengepul datang dari jalan), 44 (lapak digelar di gerbang sekolah), 59 (Pak Darmo menyeberang jalan).
Tulisan layar saat angka: **"Simulasi, hasil bisa beda"**. Suara: narator semua; bibir Pak Darmo bergerak di 5–6. Judul atas detik 0–2,5: **"GARASI JADI KOLAM?!"**
Hook (HOOK.md): frame 0 Bimo sudah mengayun godam ke garasinya sendiri (pengorbanan ruang, bukan menjual barang), siang terang.
"""
open("DAFTAR_ADEGAN.md","w",encoding="utf8").write(H+"\n".join(out)+"\n")
open("PLAN_STILL.md","w",encoding="utf8").write(f"# Got Ijo: plan still v1 ({n} adegan). MENUNGGU PERSETUJUAN\nFoto di tengah adegan (detik dari vo_susun.wav). Subtitle di 2/3 bawah, label & angka di atas; wajah tak boleh tertutup.\nPemeran: Bimo (`bimo`, kaos oranye bata), Bimo gosong (`bimo_gosong`, 22–24), Bimo kuli (`bimo_kuli`, 30), Pak Darmo (`pak_darmo`), pengepul (`pengepul`), pelajar (`smp_a`..`smp_d`), dua teman (`dion`, `rizal`). Lembar wajah: LEMBAR_TOKOH.jpg.\n\n| # | Detik foto | Komposisi | Kamera | Tinggi tokoh | Ekspresi | Teks |\n|---|---|---|---|---|---|---|\n"+"\n".join(pl)+"\n")
json.dump(idx,open("_alat/idx.json","w")); print(n,"adegan")
