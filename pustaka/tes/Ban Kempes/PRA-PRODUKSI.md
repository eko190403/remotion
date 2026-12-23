# Ban Kempes — Pra-produksi v0.1 (8 Des 2026)
Naskah: naskah.md v2 (revisi user, 229 kata, ±100–108 dtk). VO menyusul (arahan user: kerjakan dulu semua yang tak butuh VO).
Pemeran baru (tokoh-seri3d.js): `sopir_kempes` ("dia", topi biru dongker, kaos hijau zaitun, handuk di leher), `pak_darmin` (kemeja hitam polos + celana krem, kumis tebal; diganti 8 Des agar kontras dgn truk merah), `tukang_tambal` (kaos abu bernoda oli, celana pendek, topi merah). Sopir figuran truk lain: tokoh WARGA yang ada.

## Pustaka baru (bersama): ../properti-galian3d.js
- `Properti.trukPasir` — truk engkel 6 roda (belakang ganda). Ban bisa kempes (tapak pipih + menggembung, badan turun), roda berputar (tapak bergulir), amblas (belakang tenggelam, hidung naik, miring, kubangan lumpur), lumpur muncrat, semburan "psss" dari pentil, pintu sopir membuka, muatan pasir, tali tambang tergantung di dinding depan bak, pompa baru berlabel harga di bak, stiker harga "BARU Rp2.750.000" di dinding ban (truk dia, roda depan-kanan), tulisan pintu belakang (dia "SABAR ITU MAHAL", Pak Darmin "RAJA JALANAN").
- `Properti.taliTarik` (tali lentur antar kait), `gulungTali`, `pompaMini`, `kompresorBengkel`, `hujan`.
- `SetKampung.galianPasir` — kali + dasar pasir + tebing 3 m + tanjakan tanah berjejak ban; atas tebing: parkir 2 truk berdampingan, pos galian bertulisan cat "ATURAN GALIAN · TRUK AMBLAS DITARIK TRUK LAIN · ONGKOS Rp200.000", bengkel tambal ban di mulut galian sebelum aspal (tumpukan ban, papan ban "TAMBAL BAN", "ISI ANGIN Rp5.000/BAN", kompresor, ember cek bocor, bangku), jalan aspal. `setLembek` (dasar basah, genangan, air keruh naik), `setHujan`, `taruh(truk, x, z, yaw)` mengikuti lereng.
Kabin truk berongga (8 Des): lubang pintu sopir benar-benar terbuka, lantai + ambang pintu, tokoh di kabin kelihatan saat pintu dibuka.
Uji: Uji_Set.html (#0–14), lembar `_lembar_set.jpg`.

## Shot list (draf; detik final dikunci ke kata VO nanti)
| Baris | Shot (kamera gaya siasat: eye-level, ±50 mm, push-in pelan; 2 ketukan orang → barang) |
|---|---|
| 01 | HOOK: CU ban baru (stiker harga) → psss keras, ban pipih. Teks hantaman "BAN BARU... DIKEMPESIN?" → MS dia jongkok di samping ban, kalem |
| 02 | Cepat 3 potongan: ban 2, 3–6 kempes berurutan (psss berderet) |
| 03–04 | Wide galian dari atas tebing → push-in papan aturan di dinding pos (Rp200.000) |
| 05 | MS Pak Darmin mengelus ban keras, dada membusung (low-angle ringan: dia sedang "unggul") → CU ban keras mengkilap |
| 06 | Two-shot parkir berdampingan: Darmin bicara (wajah terlihat) → dia tersenyum, lanjut jongkok |
| 07–08 | Montase: pagi kempesin (psss) / sore di bengkel tambal ban, kompresor mengisi (petunjuk 1) |
| 09 | CU tali tambang tergantung di bak (petunjuk 2) |
| 10–11 | Darmin parkir di sebelah, terganggu tiap pagi "psss" (reaksi wajah) |
| 12–13 | Tukang tambal lewat, nahan ketawa, menoleh ke dia; "Saya tunggu di bengkel ya, Bang." → dia acungkan jempol tanpa menoleh |
| 14–15 | Darmin ngebut turun tanjakan, debu → PANEL TERBELAH: kiri truk Darmin ngebul, kanan dia jongkok tenang (hal baru konten ini) |
| 16 | Malam hujan deras di kali (musik murung/tegang) |
| 17 | Pagi dasar kali lembek & genangan; Darmin yakin turun duluan |
| 18 | "Dua meter." BRRRR... BLOP: ban belakang muter di tempat, lumpur muncrat, truk miring (CU roda → MS) |
| 19 | Truk 2–5 amblas berderet; sopir melongok dari jendela (high-angle: mereka kalah) |
| 20 | Truk ban kempes lewat pelan, mulus, melintasi barisan (eye-level, roda kempes menapak lebar) |
| 21 | Berhenti di depan truk Darmin → dia turun (pintu), ambil tali tambang |
| 22 | Darmin wajah kecut (high-angle) — "Pagi itu, yang pertama" |
| 23–24 | Darmin: "Berapa, Bang?" → dia: "Sesuai aturan, Pak." (teks Rp200.000) → tali dipasang, truk Darmin ditarik keluar |
| 25–26 | Diagram potong: ban keras (tapak sempit, ambles) vs ban kempes (tapak lebar, mengapung) + teks kecil keamanan |
| 27 | 5 tarikan berderet; hitungan 5 × Rp200.000 = Rp1.000.000 |
| 28 | "Modalnya, angin." — CU pentil, psss pelan |
| 29 | Dia senyum, menepuk ban |
| 30 | Sore: high-angle bak → pompa baru berlabel harga → potong ke Darmin (punchline) → loop ke hook |

## Kartu gerak (Lab_Gerak.html, gerak-ban.js) — lembar `_lab_a.jpg` (kartu 1–6), `_lab_b.jpg` (7–12), `_lab_c.jpg` (13–15)
| # | Tokoh | Gerak | Baris | Status |
|---|---|---|---|---|
| 1 | Dia | jongkok di depan roda depan-kanan menghadap ke belakang truk (wajah ke kamera), tangan kanan menyamping mencubit pentil → psss, ban pipih bertahap, berdiri | 01, 02, 15 | dicek Claude |
| 2 | Dia | jongkok menekan pentil, menoleh ke atas-kiri (Pak Darmin), senyum, kembali ke ban | 06 | dicek Claude |
| 3 | Dia | tetap menekan pentil, tangan kiri acung jempol ke samping tanpa menoleh | 13 | dicek Claude |
| 4 | Dia | duduk di kabin → pintu terbuka → berdiri → geser ke ambang → lompat turun → mendarat menekuk → menoleh ke bak | 21 | dicek Claude |
| 5 | Dia | jalan ke dinding depan bak, raih gulungan tali di gantungan, angkat turun, dipeluk | 21 | dicek Claude |
| 6 | Dia | memeluk gulungan menghadap Pak Darmin (sisi kamera), bicara kalem + angguk → berbalik, jongkok, kaitkan ujung tali ke kait depan truk amblas | 24 | dicek Claude |
| 7 | Dia | berdiri di depan roda, menepuk tapak ban 2×, senyum hangat ke kamera | 29 | dicek Claude |
| 8 | Darmin | telapak menyapu tapak ban keras, dada membusung, dagu naik, tangan kiri ke pinggang, sok | 05 | dicek Claude |
| 9 | Darmin | menunjuk ke kanan-bawah (ban kempes), bicara nyinyir | 06 | dicek Claude |
| 10 | Darmin | dua tangan di pinggang → kepala tersentak ke kanan (psss), mendelik, ketus | 10–11 | dicek Claude |
| 11 | Darmin | di kabin: tangan di setir, roda belakang berputar, truk amblas & miring, lumpur muncrat, condong ke jendela terbuka, panik | 17–18 | dicek Claude |
| 12 | Darmin | garuk kepala, bicara "Berapa, Bang?", kecut → kikuk | 23 | dicek Claude |
| 13 | Tambal | jalan lewat, tangan menutup mulut menahan tawa (bahu berguncang), berhenti, menoleh ke kamera, nyengir, bicara | 12–13 | dicek Claude |
| 14 | Tambal | jongkok di roda, nosel selang kompresor ditekan ke pentil, ban mengembang lagi | 08 | dicek Claude |
| 15 | Figuran | di kabin truk oranye: amblas, condong ke jendela, kaget | 19 | dicek Claude |

Pelajaran lab: `AK()` di file gerak menormalkan vektor (panjang 1 m) — untuk geser kecil pakai `OF()` (tanpa normal). Tokoh jongkok di roda: menghadap ke belakang truk dengan roda di sisi kanan, agar wajah ke kamera (bukan membelakangi). Tokoh di kabin ditempel ke `badan` truk (`tempel`) supaya ikut miring saat amblas.

## Cek sebelum lanjut
- [x] Set, truk & 3 tokoh disetujui user (8 Des)
- [x] Kartu gerak disetujui user (8 Des, "lanjut")
- [x] Shot list + kamera dibangun: Ban_Kempes.html + adegan_ban.js (71 shot), lolos cek-kamera.js, lembar `_lembar_adegan_1..3.jpg` — MENUNGGU persetujuan user
- [ ] VO direkam user → kunci waktu shot ke kata VO, audio −15 LUFS

## Adegan v0.1 (8 Des) — Ban_Kempes.html / adegan_ban.js / kata-ban.js
- Waktu kata = PERKIRAAN (kata-ban.js, 229 kata, ±104 dtk). Shot dikunci ke [baris, kata] lewat T(b,k)/TA(b): ganti kata-ban.js dengan waktu VO asli -> semua shot ikut.
- Tebing (y 3): shot `lt: 3` menggeser grup DUNIA turun 3 m; tokoh tetap di y 0 (kartu gerak lab dipakai utuh). Benda di DUNIA: posisi dunia -> DUNIA.worldToLocal.
- Tata letak: truk dia parkir (−7; 18,0) sisi sopir menghadap jalan; truk Darmin awal (0,6; 17,4), mulai baris 10 parkir (−7; 13,4); bengkel: truk dia (5; 16,2) yaw P; kali: Darmin amblas (3,5; 0), dia berhenti (3,5; −8).
- HAL BARU: panel terbelah atas/bawah (sh.belah di kerangka-adegan.js, dipakai baris 15) — vertikal 9:16 lebih pas dibelah atas/bawah daripada kiri/kanan.
- Diagram (25–26): dua truk menghadap kamera, tanda tapak merah/hijau + kartu HTML; catatan keamanan (26b).
- Sisa catatan kecil: 02b ada tiang di latar depan; 24b dia jongkok dari belakang (wajah tak perlu, shot aksi).
