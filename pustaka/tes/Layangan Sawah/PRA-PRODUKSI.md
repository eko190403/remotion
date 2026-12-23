# Layangan Sawah — Pra-produksi v1 (14 Des 2026)
Naskah v5 (207 kata, ±90 dtk). Waktu di bawah hanya perkiraan dan dikunci ke kata VO setelah VO direkam.
Gaya Komik Kampung · tanpa blur (boleh ringan per shot bila perlu) · **tempo santai ala Siasat: 24 shot, rata ±3,8 dtk**, luncur pelan antar-shot yang bersambung, potong keras untuk shot pendek · kamera eye-level frontal ±45–55 mm (K.potret / K.frontal), push-in pelan · subtitle 2 kata tanpa kotak.
**Sudut emosi:** low-angle kecil hanya untuk Juki saat sok (awal) dan Raka saat unggul (P9, penutup) · high-angle untuk lapak sepi (P6) dan Juki saat kalah (P9).
**Shot kunci (tenaga dipusatkan):** HOOK lapak sendirian di sawah luas (S1) · **LANGIT: layangan putus meluncur ke satu kain merah (S13–S14)** · PENUTUP kain berbalik ke toko Juki (S23–S24).

## Aturan bocor (wajib)
- Sebelum S12 (kata "Satu putus"), **tidak ada layangan meluncur**. Langit kampung boleh berisi layangan yang masih terikat benang (musim layangan), dan galah selalu kosong.
- Arti kain merah tidak dijelaskan sebelum P10. Kain hanya terlihat berkibar dan ditatap Raka.
- Peta (sawah di timur, lapangan di tengah, toko Juki di barat) baru tampil utuh di S17. Sebelumnya cukup "lapangan jauh di belakang".
- **Syarat "Galahnya? Umpan." (catatan naskah v5):** di S13 layangan yang nyangkut di pucuk galah harus terbaca dari jauh, lalu di S15 anak-anak di pematang menunjuk ke galah sebelum berlari.

## Peta set (satu dunia, timur → barat)
```
 BARAT                                                          TIMUR
 [toko Juki]──jalan kampung──[rumah-rumah]──[LAPANGAN]──[rumah]──[SAWAH habis panen: lapak Raka, kain merah, galah]
   ±150 m                                       0                        +250 m
 Angin sore (P1–P13): dari barat → layangan putus meluncur ke TIMUR (sawah).
 Penutup (P14): angin berbalik dari timur → layangan meluncur ke BARAT (halaman toko Juki).
```
- **A. Sawah habis panen:** tunggul jerami keemasan, pematang, gubuk kecil di kejauhan, tiang listrik di pinggir jalan sawah (pembanding galah), kerbau. Lapak Raka = meja bambu kecil + rak tempat layangan digantung, bisa dipikul.
- **B. Lapangan kampung:** rumput gundul, gawang bambu, puluhan anak bermain layangan. Layangan promosi raksasa "TOKO JUKI".
- **C. Toko Juki:** toko mainan berkaca, layangan plastik bergambar tergantung di depan, papan "TOKO JUKI".
- **D. Rumah Mbah:** teras kayu, tikar, tumpukan bilah bambu, kertas minyak warna-warni. Malam: lampu teplok.
- **E. Dunia penjelas:** peta kampung dari atas bergaya kapur. Panah angin, lintasan layangan putus (garis putus-putus), kantong angin oranye bandara (kilas).
- Pakai ulang: `SetKampung.rumahKampung`, `latarJauh`, `kelapa`/`pisang`/`semak`, `rincian3d` (kabel, tiang, rumput), `keramaian3d` (kerumunan), `suasana-waktu3d` (sore emas, senja, malam), `Properti.uang`.

## Aset baru
**Properti (`properti-layang3d.js`, pustaka bersama):**
- `layangan` (bambu + kertas minyak, motif) dan `layanganPlastik` (mengilap, bergambar)
- `layanganPromo` ("TOKO JUKI", ±2 m)
- `benang` (kurva dari tangan ke layangan, bisa putus)
- `galah` (±10 m, pucuk bercabang ranting)
- `benderaAngin` (bambu ±3 m + kain merah, berkibar dengan arah dan kuat angin)
- `lapakLayang` (meja + rak, layangan tergantung)
- `pisauRaut`, `bilahBambu`, `kaleng benang`, `lampuTeplok`
- `kerbau` (masuk ke hewan3d.js)

**Set:** `SetKampung.sawahPanen` (tunggul, pematang, tiang listrik) dan `SetKampung.lapangan`.
**Tokoh baru (tokoh-seri3d.js):**
- **Raka:** remaja, kaos toska, celana pendek. Toska kontras dengan sawah keemasan, dan sengaja tidak merah supaya tidak tertukar dengan kain merah.
- **Mbah:** kakek, rambut dan kumis putih, kemeja lurik cokelat, sarung.
- **Bang Juki:** bapak, kemeja kotak oranye, kumis tebal, rambut klimis, kalung.
- **Anak-anak:** pakai ulang anak_*.

## Kartu gerak (Lab_Gerak.html, 4 dtk per kartu)
| Kartu | Tokoh | Gerak | Dipakai di |
|---|---|---|---|
| G1 | Raka | Memikul lapak (bambu di bahu, rak di belakang) berjalan di pematang | S4 (jembatan rumah → sawah) |
| G2 | Raka | Mendongak ke kain merah, menimbang, lalu mengangkat meja lapak dan menggesernya beberapa langkah | S6 |
| G3 | Raka | Menancapkan galah tinggi dengan dua tangan, lalu mendongak ke pucuknya | S7 |
| G4 | Mbah | Duduk bersila meraut bilah bambu dengan pisau; gemetar bisa diatur (0..1) | S2, S9 |
| G5 | Mbah | Malam: menghitung uang di bawah lampu teplok, tangan gemetar, senyum | S22 |
| G6 | Juki | Di depan toko: tangan di pinggang, lalu menunjuk Raka ("Udah kuno, Rak") | S3 |
| G7 | Juki | Ngakak terbungkuk, lalu menunjuk jauh ke arah lapangan ("Jatuhnya di lapangan!") | S5, S8 |
| G8 | Juki | Memegang kaleng benang promosi, benang mengendur (layangannya putus), lalu melongo | S16, S23 |
| G9 | Anak | Adu layangan: tarik-ulur benang, benang putus, kaget, lalu lari | S12 |
| G10 | Anak | Berlari di pematang, berhenti, menunjuk ke pucuk galah | S15 |
| G11 | Raka + anak | Raka menyodorkan layangan bambu ("Nih, rautan Mbah"), anak menerima dengan dua tangan | S16 |
| G12 | Anak-anak | Tertawa mengejek dan menunjuk ("Mau jualan ke kerbau?", "Cari sinyal?") | S5, S6 |
| L1 | Layangan | Terbang terikat (bergoyang), putus, meluncur turun searah angin sambil berayun, lalu nyangkut di ranting galah | S12–S14 |
| L2 | Kain merah | Berkibar, lalu berbalik arah pelan | S1, S6, S23 |

## Shot list (24 shot, perkiraan ±91 dtk)
| # | Detik | VO | Gambar & gerak | Kamera (alasan) | Ekspresi · mulut | Suasana |
|---|---|---|---|---|---|---|
| S1 | 0–7 | "Ada anak yang jualan layangan di tengah sawah, jauh dari lapangan. Tapi dagangannya paling cepat habis." | HOOK: lapak sendirian di tengah sawah keemasan, kain merah berkibar, Raka duduk menunggu. Lapangan jauh di belakang dengan layangan-layangan kecil di langit (masih terikat) | Wide eye-level, lalu push-in pelan ke lapak dan kain merah (tanam S5 callback) | Raka tenang · narator | sore emas, angin, musik riang pelan |
| S2 | 7–10 | "Layangan bambu buatan Mbah…" | Teras rumah Mbah: Mbah bersila meraut bambu [G4, gemetar 0,4], kertas minyak warna-warni | Medium frontal | fokus | hangat |
| S3 | 10–17 | "…kalah laku sama layangan plastik Bang Juki. 'Udah kuno, Rak,' ejek Bang Juki. 'Seminggu nggak habis, kamu jaga tokoku sebulan.'" | Toko Juki penuh layangan plastik mengilap, ramai anak. Juki di depan toko, tangan di pinggang lalu menunjuk Raka [G6]; Raka memeluk rak layangan bambu yang masih penuh | Medium, sedikit low (Juki sok) | Juki pamer · mulut Juki | ceria, sedikit sinis |
| S4 | 17–19 | "Raka malah pindah ke sawah." | **Jembatan:** Raka memikul lapak lewat pematang [G1]: rak di ujung belakang, gulungan kain merah di ujung depan. Galah 10 m dibawa terpisah dan baru didirikan di S7 | Wide, tracking samping | mantap | |
| S5 | 19–21 | "Anak-anak ketawa. 'Mau jualan ke kerbau?'" | Anak-anak di jalan sawah tertawa dan menunjuk [G12]; kerbau di sawah menoleh | Medium frontal ke anak-anak, lalu insert kerbau menoleh | ngakak · mulut anak | lucu |
| S6 | 21–27 | "Tiap sore dia ngeliatin kain merah di ujung bambu, terus lapaknya digeser. 'Cari sinyal, Rak?'" | Raka mendongak ke kain, lalu menggeser lapak beberapa langkah [G2]; anak lewat bersepeda nyeletuk | Medium ¾ (wajah Raka terlihat), tilt ke kain merah | menimbang · mulut anak | |
| S7 | 27–31 | "Dia juga bawa galah, lebih tinggi dari tiang listrik." | Raka menancapkan galah [G3]. Tilt-up mengikuti galah sampai pucuknya melewati tiang listrik di pinggir sawah | Low-angle tilt-up (skala) | fokus | |
| S8 | 31–35 | "Bang Juki ngakak. 'Nunggu layangan putus? Jatuhnya di lapangan, Rak!'" | Juki di jalan sawah ngakak terbungkuk, lalu menunjuk jauh ke lapangan [G7] | Medium frontal, eye-level | ngakak · mulut Juki | |
| S9 | 35–40 | "Berhari-hari nggak ada yang beli. Tangan Mbah makin gemetar." | Lapak sepi, matahari terbenam cepat 2× (waktu berlalu) → CU tangan Mbah meraut, gemetar 1,0 | High-angle lapak sepi → CU tangan | Raka lesu, Mbah cemas | senja kebiruan, musik turun |
| S10 | 40–43 | "Sabtu. Lapangan penuh, adu layangan." | Lapangan dari atas: puluhan anak, layangan di langit, layangan promosi raksasa TOKO JUKI | Crane tinggi, turun pelan | — | cerah, musik naik, riuh |
| S11 | 43–45 | (riuh) | Dua layangan beradu di langit, benang bergesekan | Insert langit, eye-level | — | tegang kecil |
| S12 | 45–48 | "Satu putus." | Anak menarik benang [G9], benang putus, anak kaget | Medium | kaget | SFX "tes!" |
| S13 | 48–53 | "Bukannya jatuh, malah meluncur lewat atap, nyangkut di galah Raka." | Kamera mengikuti layangan putus [L1] meluncur di atas genteng ke timur, lalu menyangkut di pucuk galah. **Layangan di pucuk galah terbaca jelas dari jauh** | Ikut layangan (luncur panjang), berakhir wide sawah + galah | — | musik terangkat |
| S14 | 53–57 | "Satu lagi. Satu lagi. Semua ke arah kain merah." | **SHOT BUKTI:** udara tinggi, belasan layangan putus meluncur sejajar menuju satu kain merah kecil di sawah, galah mulai penuh layangan | Udara tinggi, diam lalu push-in ke kain | — | takjub, "wung" |
| S15 | 57–60 | "Yang kalah lari nyusul ke sawah." | Arus anak di pematang. Anak terdepan berhenti dan **menunjuk ke galah** [G10] | Wide eye-level, lalu medium anak menunjuk | ngos-ngosan | ramai |
| S16 | 60–65 | "Di sana Raka udah nunggu. 'Mau balas? Nih, rautan Mbah. Enteng, nurut kalau diadu.'" | Raka menyodorkan layangan bambu, anak menerima [G11]. Antrean di lapak. Sisipan: Juki di lapangan melongo, kaleng benang promosi di tangan [G8 awal] | Medium frontal Raka (unggul: sedikit low) · sisipan Juki high-angle | Raka senyum yakin · mulut Raka | hangat |
| S17 | 65–70 | "Bang Juki salah. Layangan putus nggak jatuh di bawahnya, tapi ikut angin, ratusan meter." | Dunia penjelas: peta kampung dari atas. Panah angin dari barat, garis putus-putus lintasan layangan dari lapangan ke sawah. Label kecil "± ratusan meter" | Top-down, push-in pelan | — | gaya kapur, musik ringan |
| S18 | 70–74 | "Kain merah itu penunjuk angin, kayak di bandara." | Kilas: kantong angin oranye di landasan bandara (sederhana) → kain merah Raka berkibar searah | Eye-level, potong padan bentuk (kantong → kain) | — | |
| S19 | 74–76 | "Angin geser, lapak geser." | Di peta: kain condong ke arah lain, bidang jatuh bergeser, ikon lapak ikut pindah | Top-down | — | |
| S20 | 76–78 | "Galahnya? Umpan." | Galah penuh layangan berwarna-warni terlihat dari lapangan (POV anak dari jauh), anak-anak menunjuk | POV jauh, lalu tele ke pucuk galah | — | jenaka |
| S21 | 78–81 | "Sore itu, seratus layangan Mbah habis. Belum genap seminggu." | Rak lapak kosong melompong; Raka menggulung terpal | Medium, lalu insert rak kosong | puas | emas senja |
| S22 | 81–86 | "Malamnya, tangan Mbah masih gemetar. Kali ini gara-gara ngitung duit." | Malam, lampu teplok: tangan Mbah gemetar menghitung lembaran uang [G5], Mbah terkekeh | CU tangan, lalu medium wajah | senyum lebar | malam hangat, musik lembut |
| S23 | 86–90 | "Minggu depannya, kain merah itu berbalik. Nunjuk ke toko Bang Juki. Raka jadi juga jaga toko Bang Juki." | Kain merah berbalik pelan [L2], lalu kamera meluncur mengikuti arahnya melintasi kampung ke toko Juki. Raka menancapkan galah dan lapak **di halaman toko**; satu layangan putus melayang turun ke galahnya | Luncur panjang, lalu wide toko | Juki melongo di balik etalase | musik berhenti setengah ketukan |
| S24 | 90–91,5 | *(jeda ±0,6 dtk)* "Dari halamannya." | Raka duduk santai di lapak, Juki di belakang kaca. Kamera diam | Wide frontal diam (punchline) | Raka senyum tipis, Juki pasrah | musik penutup |

## Cek sebelum adegan
- Tiap kartu gerak dicek still awal/tengah/akhir (tangan memegang benda pakai genggamBatang/telapak, wajah penutur terlihat).
- Ukuran galah vs tiang listrik terbaca di S7; layangan di pucuk galah terbaca di S13/S20 (ukuran layangan di layar ≥ 3% lebar).
- Pakai cek-kamera.js untuk semua shot (kepala terpotong, wajah tertutup tiang atau galah).

## Status lab gerak (14 Des, v1) — `Lab_Gerak.html` + `gerak-layang.js`, lembar `_lembar_lab.jpg`
Semua 14 kartu jalan. Sudah diperbaiki dari lembar pertama: kain di pikulan berdiri menutupi wajah, rak/galah menutupi wajah (dipindah ke sisi kanan Raka), bilah raut terlalu tinggi, tikar tegak, benang tak terlihat (kini tabung tipis), anak tidak menunjuk (helper `tunjukKe` + tangan sisi kamera).
Catatan untuk adegan: (1) L1 di lab sengaja jauh untuk cek lintasan; di S13 kamera mengikuti layangan dari dekat. (2) G5 uang kurang terbaca, perlu kamera lebih dekat ke tangan. (3) Rambut putih Mbah terbaca seperti peci; bisa diganti rambut tipis + botak tengah bila user mau.
