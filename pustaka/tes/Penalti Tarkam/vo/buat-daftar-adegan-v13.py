# daftar adegan Penalti Tarkam: tiap adegan = (demo, indeks kata pertama di kata.json, teks VO naskah, gambar, kamera)
import json,sys
K=json.load(open("kata_v13.json",encoding="utf8")); AKHIR=109.48
D=[('1', 0, 'Tiap nendang penalti, Lio malah', 'FRAME 0: Lio (kaus pink-hitam Inter Mie Ayam nomor 10) sudah melangkah jinjit pelan ke bola di titik penalti, kiper lawan jongkok siap, penonton di belakang gawang. Siang terang, lapangan tarkam berdebu, gawang bambu. Judul atas: **SEMUA LARI, DIA JALAN?!**', 'rendah di belakang bola, kaki Lio lewat dekat lensa'),
('1', 5, 'jalan pelan kayak nenek-nenek.', 'langkah kecil-kecil, tangan di punggung, badan agak bungkuk kayak nenek nyebrang', 'mengikuti dari samping, rendah'),
('1', 10, 'Dulu, dia rela diketawain sekampung', 'penonton di pinggir lapangan ngakak, menunjuk, menepuk paha; 3–4 orang merekam pakai HP; Lio tetap melangkah di latar', 'naik dari satu penonton sampai sepanjang pinggir lapangan'),
('1', 15, 'demi Piala Kades.', 'tenda panitia: Piala Kades emas besar di meja, spanduk **PIALA KADES**, panitia mengipas', 'dorong ke piala'),
('1', 18, 'Bang Ronal, bos tim Al Nasi Padang,', 'Bang Ronal (bos tim: tinggi kekar, rambut undercut klimis, kaus tanpa lengan nomor 7 pamer otot, jam emas, kacamata hitam) di kursi lipat bawah payung, pemain Al Nasi Padang (kaus kuning-biru) berdiri di belakangnya', 'dari balik bahu Lio'),
('1', 25, 'ngerekam.', 'Bang Ronal mengangkat HP; layar HP: Lio jalan pelan, titik REC merah (benda benang: rekaman ini jadi senjata Bang Ronal di final, adegan 32–33, dan muncul lagi di penutup)', 'makro HP, lalu tarik fokus ke wajah Bang Ronal'),
('1', 26, '"Nendang apa nyebrang jalan, Lio?!"', 'Bang Ronal bicara (bibir ikut VO), satu tangan pegang HP, tangan lain menirukan orang nyebrang, terbahak', 'sedang, dorong pelan'),
('1', 31, 'Tapi Lio punya cara biar tendangannya nggak ketebak.', 'Lio tetap melangkah, melirik ke kiper, senyum tipis', 'rendah ke wajah'),
('1', 39, 'Kiper kampung hampir selalu loncat', 'kiper kampung lain sudah melompat ke kanan, badan miring', 'sedang, setinggi gawang'),
('1', 44, 'sebelum bola ditendang.', 'GERAK LAMBAT: kiper melayang di udara, bola masih diam di titik; ikon kecil urutan "kiper dulu → bola"', 'makro rendah di bola, kiper melayang di latar'),
('1', 47, 'Jadi Lio jalan pelan', 'kaki Lio melangkah pelan, tidak berhenti', 'rendah menyusuri kaki'),
('1', 51, 'sambil ngeliatin kiper.', 'dari belakang kepala Lio: matanya tertuju ke kiper; panah putus-putus mata → kiper, ikon ✗ di bola', 'dari belakang bahu Lio, maju'),
('1', 54, 'Kiper loncat ke kanan,', 'kiper loncat ke kanan (gerak lambat), panah kanan', 'turun mengikuti kiper'),
('1', 58, 'bolanya ke kiri.', 'bola meluncur ke pojok kiri, jaring bergetar', 'naik mengikuti bola'),
('1', 61, 'Kiper nebak duluan, Lio tinggal milih arah!', 'kiper terbaring berdebu, Lio mengangkat tangan santai; LABEL **KIPER NEBAK, LIO MILIH ARAH** (kata thumbnail) (**adegan andalan**)', 'mengitari dari rendah'),
('1', 68, 'Aturannya, penendang boleh jalan pelan', 'kartu aturan kecil muncul di samping Lio: 🚶 jalan pelan ✓, ✋ berhenti ✗; Lio terus melangkah', 'rendah sejajar Lio, geser pelan'),
('1', 73, 'asal nggak berhenti,', 'kaki Lio terus mengayun melewati bola tanpa jeda; ikon kecil "berhenti = ✗"', 'rendah sejajar bola'),
('1', 76, 'jadi wasit Mbah Kolina nggak bisa nyemprit.', 'Mbah Kolina (botak, sarungan, kaus wasit hitam) peluit sudah di mulut, lalu diturunkan, angkat bahu', 'sedang, melingkar'),
('2', 83, 'Masalahnya,', 'sore, lapangan latihan: Lio jalan pelan ke bola sambil melirik gawang, alisnya berkerut (sesuatu nggak beres)', 'rendah dari samping Lio'),
('2', 84, 'Kurtowo, kiper timnya sendiri,', 'sore, lapangan latihan: Kurtowo (tinggi kurus, jenggot tipis, kaus kiper hijau, sarung tangan bolong) berdiri tenang di tengah gawang, tangan terbuka', 'rendah menyusuri garis gawang'),
('2', 88, 'nggak pernah loncat duluan.', 'Lio jalan pelan, Kurtowo tetap diam, keduanya saling tatap, Kurtowo senyum', 'dari balik bahu Kurtowo'),
('2', 92, 'Lio nunggu kelamaan, tendangannya lemah,', 'Lio ragu di depan bola, tendangan pelan menggelinding', 'mengikuti dari samping'),
('2', 97, 'gampang ditangkap.', 'Kurtowo memungut bola santai sambil mengunyah kacang', 'sedang, setinggi mata'),
('2', 99, 'Tiap sore Lio nendang ke pojok atas', 'Lio menendang ke pojok atas berkali-kali, bola melambung lewat; matahari turun (sore berganti)', 'sudut tetap dari samping gawang'),
('2', 106, 'sampai jempolnya biru,', 'Lio duduk di rumput, melepas sepatu, jempol kaki biru memar, meringis (kedua tangan terlihat)', 'rendah ke kaki lalu naik ke wajah'),
('2', 109, 'tapi meleset terus.', 'bola melenceng di atas mistar, Lio menjambak rambut; oranye temaram', 'high-angle'),
('2', 112, 'Akhirnya dia gantung ban bekas di situ,', 'Lio memanjat tangga bambu, mengikat ban bekas dengan tali di pojok atas gawang (benda benang)', 'rendah dari arah ban'),
('2', 118, 'sasaran yang nggak kejangkau kiper.', 'Kurtowo merentangkan tangan, ujung jari tak sampai ban; garis jangkauan putus-putus', 'dari belakang gawang'),
('2', 123, 'Mau kiper loncat atau diam,', 'Lio menendang, Kurtowo diam; bola masuk tepat lewat lubang ban, ban berayun', 'makro mengikuti bola ke ban'),
('2', 128, 'tetap gacor!', 'bola demi bola lewat ban, Lio merentangkan tangan, Kurtowo tepuk tangan (**adegan andalan**)', 'derek naik'),
('3', 130, 'Final lawan Al Nasi Padang', 'dua tim berjajar berhadapan: kaus pink-hitam vs kuning-biru, spanduk **FINAL PIALA KADES**, penonton penuh, Bang Ronal di kursi lipat bawah payung', 'rendah di antara dua barisan, naik'),
('3', 134, 'sampai adu penalti.', 'papan skor kapur 1–1, Mbah Kolina meniup peluit dan menunjuk titik penalti, penonton berdiri', 'depan papan skor naik ke lapangan'),
('3', 137, 'Plot twist,', 'Bang Ronal di kursi lipat menyeringai, mengangkat HP yang sama dengan adegan 6; label **PLOT TWIST**', 'dorong pelan ke wajah'),
('3', 139, 'Bang Ronal udah nonton rekamannya berkali-kali,', 'kilas balik malam: Bang Ronal di teras rumahnya, wajah diterangi layar HP; rekaman Lio jalan pelan diputar ulang, ikon ↻ dan hitungan 1×…12×; gelas kopi menumpuk', 'lewat bahu ke layar HP'),
('3', 146, 'dia tahu Lio nunggu kiper loncat.', 'layar HP dijeda: panah putus-putus mata Lio → kiper (grafik sama dengan adegan 12); jari Bang Ronal mengetuk layar, lalu menyeringai', 'makro layar lalu ke wajah'),
('3', 152, 'Jadi kipernya disuruh diem.', 'kembali ke final: Bang Ronal berdiri dari kursi, isyarat tangan "diam" ke kiper Al Nasi Padang (besar, plontos), kiper mengangguk dan menancapkan kaki di tengah gawang', 'dari balik bahu kiper'),
('3', 156, 'Dua tim gol terus.', 'dua gol kilat bergantian (penendang kuning-biru gol ke Kurtowo, teman jabrik gol ke kiper diam); papan skor kapur berganti 2–2, 3–3, 4–4', 'rendah di belakang gawang, potongan cepat'),
('3', 160, 'Tiap timnya gol, Bang Ronal teriak,', 'penendang Al Nasi Padang gol, Bang Ronal melompat dari kursi, tangan terkepal', 'sedang, setinggi mata'),
('3', 166, '"Siuuu!"', 'Bang Ronal selebrasi lompat-putar mendarat kaki lebar, tangan terbuka ke bawah; pemain Al Nasi Padang ikut berteriak (**adegan andalan**)', 'low-angle (tokoh unggul)'),
('4', 167, 'Tendangan kelima, Bang Ronal sendiri yang maju.', 'papan skor 4–4, label **TENDANGAN KE-5**; Bang Ronal melepas kacamata hitam, berjalan ke titik, menaruh bola sambil menatap Kurtowo', 'mengikuti dari belakang Bang Ronal, rendah'),
('4', 174, 'Ancang-ancang jauh, lari kencang,', 'Bang Ronal mundur jauh, berdiri kaki lebar tangan di pinggang, tarik napas; lalu lari kencang ke bola, debu terangkat', 'samping, lebar lalu mengikuti larinya'),
('4', 179, 'tendangannya keras banget.', 'kaki Bang Ronal menghantam bola, garis kecepatan, bola melesat', 'makro kaki ke bola, rendah'),
('4', 182, 'Tapi Kurtowo emang nggak pernah loncat duluan.', 'GERAK LAMBAT: bola sudah melaju, Kurtowo masih berdiri tenang di tengah, mata mengikuti bola (balikan kelemahan di adegan 19–20)', 'dari balik bahu Kurtowo, bola datang ke lensa'),
('4', 189, 'Dia nunggu sampai bola ditendang, terus terbang.', 'Kurtowo terbang ke arah bola, tangan terjulur', 'sedang, setinggi gawang, mengikuti loncatan'),
('4', 196, 'Ketangkep!', 'Kurtowo memeluk bola di udara lalu mendarat; efek ledak **KETANGKEP!**', 'makro bola di dekapan'),
('4', 197, 'Skill issue.', 'Bang Ronal terduduk di rumput, memegang kepala; pemain Al Nasi Padang melongo', 'high-angle (tokoh kalah)'),
('5', 199, 'Tinggal Lio. Kalau gol, juara.', 'Lio menaruh bola di titik; label **GOL = JUARA**; Mbah Kolina mengangkat peluit', 'rendah di belakang bola'),
('5', 204, 'Lio jalan pelan.', 'Lio jinjit pelan ke bola, sudut sama dengan adegan 1 (benang)', 'rendah di belakang bola, kaki Lio lewat dekat lensa'),
('5', 207, 'Kipernya diem, nggak kepancing.', 'kiper Al Nasi Padang diam di tengah, mata menyipit; di latar Bang Ronal mengintip dari sela jari', 'dari balik bahu Lio ke kiper'),
('5', 211, 'Sekampung nahan napas.', 'penonton membeku: menggigit kuku, emak menutup mata, bocah memegang pagar; suara sepi', 'naik sepanjang pinggir lapangan'),
('5', 214, 'Lio langsung nendang ke pojok atas,', 'Lio menendang ke pojok atas, kiper tetap diam', 'rendah dari samping bola, mengikuti bola'),
('5', 220, 'persis kayak ke ban tiap sore.', 'kilas balik sekejap: bola sore lewat lubang ban (sudut adegan 28), lalu bola final melintas di jalur yang sama', 'sudut sama dengan adegan 28'),
('5', 225, 'Gol!', 'jaring pojok atas bergetar, kiper cuma menoleh; efek ledak **GOL!**', 'dari belakang gawang'),
('5', 226, 'Inter Mie Ayam juara Piala Kades,', 'Lio dan tim mengangkat Piala Kades emas, Kurtowo di pundak teman, konfeti (**adegan andalan**)', 'derek naik melingkar'),
('5', 231, 'hadiahnya tiga puluh juta plus seekor sapi!', 'panitia menyerahkan papan cek besar **Rp30.000.000**; sapi berpita merah digiring masuk, Lio menepuk leher sapi, sapi melenguh', 'mundur lebar dari papan cek ke sapi'),
('5', 237, 'Bang Ronal mingkem, big L.', 'Bang Ronal mingkem, memakai lagi kacamata hitam pelan-pelan', 'high-angle (tokoh kalah)'),
('5', 242, 'Sekampung nggak ada yang ketawa.', 'penonton yang sama dengan adegan 3 kini diam kagum, ada yang tepuk tangan pelan', 'naik sepanjang pinggir lapangan (balikan adegan 3)'),
('5', 247, 'Bang Ronal ngerekam lagi.', 'Bang Ronal mengangkat HP ke arah Lio, wajah serius', 'dari balik bahu Bang Ronal'),
('5', 251, 'Kali ini, buat dipelajari.', 'layar HP: Lio jalan pelan diputar; Bang Ronal diam-diam ikut melangkah jinjit pelan di tempat, menirukan', 'makro HP lalu mundur')]
J={"1":"Demo 1: hook, ejekan, siasat","2":"Demo 2: rintangan Kurtowo + ban di pojok atas","3":"Demo 3: final, rencana Bang Ronal, Siuuu","4":"Demo 4: duel: tendangan Bang Ronal ditangkap Kurtowo","5":"Demo 5: tendangan penentu Lio + penutup"}
out=[];cur=None
for j,(demo,i0,vo,g,k) in enumerate(D):
    a=0.0 if j==0 else K[i0][1]
    b=K[D[j+1][1]][1] if j+1<len(D) else AKHIR
    if demo!=cur:
        out.append(f"\n## {J[demo]}\n| # | VO | Gambar dan akting | Kamera |\n|---|---|---|---|"); cur=demo
    out.append(f"| {j+1} ({a:.1f}-{b:.1f}) | {vo} | {g} | {k} |")
    if b-a>3.0 or b-a<0.6: print("cek durasi",j+1,round(b-a,2),vo)
assert all(D[j][1]<D[j+1][1] for j in range(len(D)-1))
open(sys.argv[1],"w",encoding="utf8").write("\n".join(out)+"\n")
print(len(D),"adegan")
