# Plan still Mangga Muda: python vo/buat-plan-still.py  -> PLAN_STILL.md (detik & kamera dibaca dari DAFTAR_ADEGAN.md)
import re,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
R=re.findall(r"^\| (\d+) \(([\d.]+)-([\d.]+)\) \| [^|]* \| [^|]* \| ([^|]*) \|",open("DAFTAR_ADEGAN.md",encoding="utf8").read(),re.M)
S="Simulasi, hasil bisa beda"
P=[
("Sekar kanan tengah memiringkan keranjang, mangga muda jatuh ke lubang di bawah, satu buah besar dekat lensa kiri bawah, kebun latar","40%","tenang, mantap","MANGGA MUDA DIBUANG?!"),
("lubang penuh mangga hijau bawah, 8 keranjang kosong berjajar tengah, Sekar kanan mengibaskan keranjang, 40 pohon latar","30%","ringan","MANGGA MUDA DIBUANG?! · 15.000"),
("bahu & rambut Sekar kanan depan (kabur tipis), Pak Bandi kiri tengah bersandar di pikap biru, menepuk lutut","38%","ngakak","-"),
("Pak Bandi tengah dada ke atas, tangan mengibas ke kiri (lubang), pikap biru latar","42%","mengejek","-"),
("Pak Bandi kiri dua jari di depan gigi, Sekar kecil kanan belakang memungut keranjang","wajah + 30%","terbahak / Sekar kalem","-"),
("dompol penuh mangga kecil berdempet tengah atas, tangan Sekar menyentuh dari kanan, warna hangat pudar","makro + tangan","sendu","-"),
("timbangan di bak pikap tengah, mangga kecil di piring, Pak Bandi kiri menggeleng, tangan Sekar kanan menerima uang tipis","35%","Bandi meremehkan / Sekar kecewa","Rp5.000/kg · "+S),
("Sekar tengah bawah mendongak tersenyum, tangga bersandar ke pohon utama kanan, keranjang kecil di tangan","40%","senyum yakin","-"),
("dompol 6 pentil tengah, ikon telur kecil di kanan","makro","-","-"),
("tangan kanan memetik pentil, satu pentil terbesar tersisa tengah, pentil jatuh ke kiri bawah","makro tangan","-","-"),
("dunia penjelas: piring nasi besar tengah bawah, latar krem","-","-","sepiring nasi"),
("10 mangga kecil melingkar, aliran nasi tipis dari piring ke tiap buah","-","-","÷10"),
("satu mangga membesar kanan, aliran tebal dari piring, sisa sembilan memudar","-","-","-"),
("dompol tinggal satu tengah, mangga membesar mengisi bawah layar, daun bingkai atas","makro","-","RAKSASA"),
("pohon utama utuh tengah, tiap dompol satu buah, Sekar kecil di kaki tangga","20%","puas","PENJARANGAN BUAH"),
("Sekar di tangga kanan atas, kedua tangan membungkus mangga dengan kantong kertas tengah","35% / tangan","fokus","-"),
("kebun basah rendah, garis hujan, lalat buah melintas dekat lensa kanan, dompol tanpa kantong tengah","-","-","-"),
("40 pohon dari atas di bawah hujan, sebagian kantong cokelat, Sekar kecil di tangga tengah","kecil 6%","-","40 pohon"),
("lalat tengah hinggap di kulit mangga hijau, ujung perut menusuk","makro","-","-"),
("penampang mangga: daging krem, 3 ulat putih, panah kecil","makro","-","-"),
("Sekar naik tangga kiri, kantong kertas terselip di pinggang, gerimis, sore kelabu","38%","capek tapi lanjut","-"),
("kaki Sekar di anak tangga gemetar bawah, wajah capek atas, tangan memegang kantong","38%","capek, meringis","-"),
("Sekar memikul tangga masuk teras rumah kanan, botol bekas di bangku kiri depan","35%","lelah lalu berpikir","-"),
("botol tengah, ujung pisau melubangi sisi, kapas di tangan kiri","makro","-","-"),
("tetes cairan jatuh ke kapas di dalam botol, ikon bunga kecil + garis bau","dekat","-","-"),
("botol tergantung di dahan tengah, potongan dalam: lalat masuk lubang, panah melingkar","makro","-","-"),
("pagi cerah: Sekar tengah mengangkat botol penuh lalat tinggi-tinggi, tangan satu terentang, kebun latar","35%","bangga, tertawa","-"),
("teras: tumpukan kantong + botol kiri, Sekar kanan membalik kaleng tabungan, satu koin jatuh","38%","menghela napas","-"),
("Sekar berpolo oranye di belakang meja kasir tengah, pembeli kanan depan, jam 22.00 di dinding kiri atas","40%","menguap lalu senyum","-"),
("pohon utama tengah dari sudut tetap, kantong menggembung, langit siang-malam berganti","15%","-","4 bulan kemudian"),
("mangga besar di tangan Sekar tengah, timbangan bawah kanan jarum 0,48","40%","girang, lompat","0,48 kg"),
("kebun cerah dari atas penuh keranjang mangga besar, jalan di bawah dengan pikap biru kecil","kecil 8%","Bandi buang muka","-"),
("lapak kanan di pinggir jalan aspal, Sekar di balik meja, pembeli menimbang, motor lewat kiri, gerobak kosong di samping","35%","ramah, sibuk","Rp15.000/kg"),
("Sekar kiri membelah mangga di talenan, ulat terlihat, keranjang mangga berbintik besar kanan bawah","38%","kecewa","-"),
("Sekar mendorong gerobak kosong menjauh di jalan saat senja, karung buangan kiri depan","35%","lesu","-"),
("bahu Sekar kiri depan, buku terbuka tengah, uang di meja, lampu teras hangat","bahu + buku","serius","800 kg · "+S),
("halaman buku: 800 kg × Rp15.000 = Rp12.000.000","buku","-","Rp12.000.000"),
("buku: Modal Rp15.000.000, pena berhenti di atas angka","buku","-","Rp15.000.000"),
("wajah Sekar tengah, buku menutup pelan di bawah, angka merah memudar","wajah","sedih","−Rp3.000.000"),
("pohon utama berpentil, Sekar di tangga kanan menjarangkan, tersenyum","35%","senyum","-"),
("meja kayu tepi jalan tanah dengan keranjang pentil tengah, dua ibu hamil kiri berhenti dan berbisik","35%","penasaran","-"),
("keranjang tengah bawah dari atas, tiga ibu hamil mengelilingi, tangan mengambil mangga","35%","berbinar","NGIDAM!"),
("mangga muda di tangan ibu hamil depan, wajah Sekar kanan melongo lalu senyum","makro + wajah","kaget → senang","PLOT TWIST"),
("talenan dari atas: mangga dikupas & diiris, tangan Sekar","dari atas","-","-"),
("toples kaca: irisan, gula, garam, cabai ditabur, air jingga","makro","-","-"),
("barisan cup ASINAN di lapak, tangan Sekar menata, toples di belakang","dekat","-","Rp5.000 / cup"),
("antrean panjang dari lapak asinan kiri ke kanan, pikap biru lewat jalan dengan Pak Bandi melongo","antrean 25%","Bandi melongo","-"),
("deretan pohon dengan botol perangkap tergantung, sudut rendah menyusuri","-","-","-"),
("kebun penuh kantong dari atas, 2 karyawan mengangkut keranjang ke jalan","kecil 8%","sibuk","-"),
("pikap putih kiri, dua tengkulak kota berebut keranjang di depan Sekar tengah","38%","tengkulak ngotot / Sekar senang","-"),
("Sekar tengah mengangkat mangga raksasa ke lensa, papan harga Rp18.000 di belakang","42%","bangga","Rp18.000/kg"),
("bahu Sekar, buku yang sama terbuka, malam teras terang","bahu + buku","senyum tipis","-"),
("buku: 2.500 kg","buku","-","2.500 kg · "+S),
("buku: × Rp18.000 = Rp45.000.000","buku","-","Rp45.000.000"),
("lubang hook kini kosong berumput bawah, meja asinan di atas setelah kamera naik","-","-","-"),
("gunungan 3.000 cup asinan tengah","-","-","3.000 × Rp5.000"),
("buku: +Rp15.000.000","buku","-","+Rp15.000.000"),
("buku: −Rp20.000.000 lalu −Rp3.000.000","buku","-","−Rp20.000.000 · −Rp3.000.000"),
("angka Rp37.000.000 dilingkari tengah, lalu wajah Sekar mengepalkan tangan","buku → wajah","senang sekali","Rp37.000.000"),
("kebun Pak Bandi: Pak Bandi di tangga tengah memetik pentil, pagar bambu depan bawah","38%","menggerutu tapi rajin","-"),
("pikap biru berhenti di lapak asinan, Pak Bandi menurunkan keranjang mangga muda","35%","malu-malu","-"),
("Sekar kiri menepuk keranjang mangga muda tengah, antrean menyerbu dari kanan, Pak Bandi melongo di samping pikap; naik memperlihatkan kebun","30%","Sekar puas / Bandi melongo","-"),
]
assert len(P)==len(R),(len(P),len(R))
H=f'''# Mangga Muda: plan still v1 ({len(R)} adegan). MENUNGGU PERSETUJUAN
Foto di tengah adegan (detik dari vo/vo_susun.wav, waktu & kamera ikut DAFTAR_ADEGAN.md v1). Subtitle 2 kata di 2/3 bawah, label & angka di atas; wajah tak boleh tertutup daun/tangga/kantong.
Pemeran: Sekar (`sekar`, `ayu`, kemeja bata + bot hijau), Sekar kasir (`sekar_kasir`, polo oranye, hanya 29), Pak Bandi (`pak_bandi`, topi pet, hawai kuning, pikap biru), ibu hamil (`ibu_hamil_a/b/c`, 41–42, 47, 62), tengkulak kota (`tengkulak_kota_a/b`, 50), karyawan (`tukang_manjat` + 1 warga, 49), pembeli warga (33, 47).
Tinggi tokoh 30–45% kecuali makro/wajah/drone; kamera ≥4,5 m untuk adegan lebar. Bibir Pak Bandi bergerak di 4–5 (suara narator).

## Catatan produksi
- Adegan andalan: **27** (derek naik, Sekar mengangkat botol penuh lalat di pagi cerah) dan **13** (penjelas: satu buah dapat aliran nasi tebal lalu membesar).
- Lokasi: kebun Sekar 40 pohon + lubang · teras rumah Sekar · lapak pinggir jalan aspal (mangga lalu asinan) · minimarket malam · kebun Pak Bandi di balik pagar bambu · dunia penjelas (11–13).
- Jembatan lokasi: 23 (memikul tangga kebun → teras), 29 (kamera dari luar kaca masuk minimarket), 33 (gerobak kebun → pinggir jalan), 35 (gerobak kosong pulang lapak → rumah), 46 (toples teras → lapak), 61 (pikap Pak Bandi datang lewat jalan).
- Suasana: kebun siang cerah hangat · kilas musim lalu 6–7 hangat pudar · hujan 17–22 kelabu murung · minimarket malam putih neon · senja lesu 35 · teras malam terang hangat 36–39 & 52–59 · pagi cerah 27.
- Hook (HOOK.md): frame 0 Sekar sudah menumpahkan keranjang, siang terang. Judul atas 0–2,5 dtk.
- Aset tambahan saat membangun: muka luar minimarket (29), gerobak dorong (33, 35), talenan + pisau (34, 44), kaleng tabungan (28), gunungan cup (56), papan harga ganti angka (51), ikon telur (9), hujan SuasanaWaktu (17–22).

| # | Detik foto | Komposisi | Kamera | Tinggi tokoh | Ekspresi | Teks |
|---|---|---|---|---|---|---|
'''
L=[f"| {n} | {(float(a)+float(b))/2:.1f} | {p[0]} | {k.strip()} | {p[1]} | {p[2]} | {p[3]} |" for (n,a,b,k),p in zip(R,P)]
open("PLAN_STILL.md","w",encoding="utf8").write(H+"\n".join(L)+"\n")
print(len(L),"baris")
