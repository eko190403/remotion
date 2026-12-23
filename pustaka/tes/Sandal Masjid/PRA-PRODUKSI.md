# Sandal Masjid — Pra-produksi v1 (shot list)

Format 9:16 Shorts, satu suara (lihat `VO-ELEVENLABS.txt`). **Semua detik di bawah masih perkiraan.** Setelah VO masuk, waktunya dikunci ke `vo/kata.json`, lalu teks dan SFX dipasang tepat di kata yang diucapkan.
Pesan: maling butuh sepasang, jadi sandal yang cuma sebelah aman. Toko sepatu memakai trik yang sama.

## 1. Aturan visual
- **Garis 180°:** rak depan selalu di kiri layar, tangga di tengah, tempat wudu dan rak belakang di kanan. Joni yang membawa sandal kanan bergerak kiri → kanan.
- **Lensa:** 24–28 mm untuk lebar dan aksi, 35–45 mm untuk dialog, 50–60 mm untuk insert sandal atau tangan.
- **Penutur** (Joni, Pak Darto) selalu frontal atau 3/4, medium sampai close-up. Maling tidak bicara, jadi cukup reaksi wajah.
- **Potongan dan kamera:** potong tiap 1,5–3 dtk, kamera selalu bergerak (push-in dominan), `genggam` 0.2–0.4, dof/blur 0, pakai `aman-shorts.js`.
- **Teks layar** maksimal 2–3 kata, hanya di momen hantaman.
- **Jongkok Joni:** cukup membungkuk. Detail tangan meraih sandal diambil lewat insert close-up yang tidak memperlihatkan sarung.
- **Montase tiga Jumat:** pakai *match cut*, yaitu komposisi yang sama tiga kali dengan warna sandal berbeda. Pengulangannya sendiri yang jadi lelucon.
- **Jeda VO:** beat yang tanpa narasi (siasat dan maling datang) butuh jeda. Seperti di Pura-Pura Sakit, VO dipotong per kalimat lalu diberi jeda, jadi tidak perlu rekam ulang.

## 2. Suasana per beat (ikut naskah)
| Beat | Cahaya / warna | Musik |
|---|---|---|
| Hook | pagi cerah, kontras tinggi | hantaman + diam sejenak |
| Montase hilang | makin pucat dan biru tiap Jumat | ceria lalu melambat dan sumbang |
| Pengamatan → TING | redup, lalu cerah mendadak | sunyi, lalu "TING" + musik naik |
| Siasat | pagi cerah | ceria, pizzicato licik |
| Maling | teras sepi, sedikit lebih gelap | mengendap (bass jinjit), lalu tersandung lucu |
| Hasil / fakta | cerah, hangat | ceria |
| Penutup | Jumat cerah, kacau dan lucu | ceria, ditutup "wah-wah" |

## 3. Latar
| Kode | Latar | Aset |
|---|---|---|
| A | Teras dan rak depan masjid | `SetKampung.masjid` → `rakDepan` |
| B | Tangga dan halaman depan | `titik.terasDuduk`, `titik.tangga` |
| C | Rak belakang dan tempat wudu | `rakBelakang`, `titik.wudu` |
| D | Jalan aspal depan masjid (panas, siang) | jalan di set masjid |
| E | Toko sepatu | `SetKampung.tokoSepatu` |
| F | Pos ronda, senja | `posRonda` di set masjid |

## 4. Daftar shot (37 shot, ±63 dtk perkiraan)

| # | Detik | Latar | Shot / gerak | Isi | Teks / SFX |
|---|---|---|---|---|---|
| 1 | 0,0–1,5 | A | ECU low, push-in cepat | **HOOK:** tangan maling meraih sandal biru mengilap, lalu berhenti di udara | teks **KOK CUMA SEBELAH?!** · gesek rem |
| 2 | 1,5–2,6 | A | snap zoom ke CU wajah, 45 mm | Maling bingung memandangi sandal di tangannya | "boing" kecil |
| 3 | 2,6–3,6 | B | CU Joni low-angle, push-in | "Kecuali punya Joni": Joni tersenyum licik ke kamera | ting |
| 4 | 3,6–4,2 | — | rewind (gambar ditarik mundur) | Transisi waktu | teks **3 MINGGU LALU** · suara kaset rewind |
| 5 | 4,2–6,0 | B | medium 3/4 low, push-in | Joni bangga mengangkat sandal baru di depan wajah | kilau "cling" |
| 6 | 6,0–7,4 | A | wide statis (komposisi kunci) | Jumat pertama: Joni keluar pintu, rak kosong, senyumnya hilang | teks **HILANG** · "tuing" |
| 7 | 7,4–9,2 | A | wide yang sama (match cut) | Jumat kedua: sandal hijau, kejadian sama, lebih pucat | **HILANG** · "tuing" lebih rendah |
| 8 | 9,2–11,5 | A | wide yang sama → push-in ke wajah | Jumat ketiga: Joni lemas, warna paling pucat | **HILANG LAGI** · "tuing" sumbang |
| 9 | 11,5–13,0 | D | tracking samping low, 28 mm | Joni dan Pak Darto berjinjit nyeker di aspal panas | desis panas · "aw aw" |
| 10 | 13,0–14,2 | D | CU Pak Darto frontal, push-in | "Hilang lagi! Baru juga dibeli kemarin!" | — |
| 11 | 14,2–16,5 | B | medium lebar, push-in pelan | Joni duduk lesu di tangga, lalu kepalanya menoleh | musik melambat |
| 12 | 16,5–18,5 | A | insert POV 60 mm, push-in sangat pelan | Sandal putus sebelah, berdebu, ada sarang laba-laba | musik **berhenti** |
| 13 | 18,5–20,5 | A | 2 kilas cepat dengan komposisi sama | Sandal itu masih di situ minggu lalu dan minggu sebelumnya | teks **MINGGU LALU…** · jangkrik |
| 14 | 20,5–22,0 | B | CU Joni 3/4 | Mata Joni bolak-balik melihat sandal putus dan sandal barunya | — |
| 15 | 22,0–23,0 | B | ECU mata, snap | Mata berbinar | **TING!** · musik naik |
| 16 | 23,0–25,0 | B | medium low frontal, push-in | "Kalau cuma sebelah… nggak ada yang mau." | — |
| 17 | 25,0–25,8 | — | dip to black | Transisi waktu | teks **JUMAT BERIKUTNYA** |
| 18 | 25,8–27,6 | A | medium 3/4, lalu insert tangan | Joni menaruh sandal kiri di rak depan | "tuk" |
| 19 | 27,6–29,3 | C | tracking kiri → kanan, lalu insert | Joni menenteng sandal kanan ke rak belakang dan menyelipkannya | pizzicato licik |
| 20 | 29,3–31,0 | C | medium Pak Darto frontal | "Jon, kok sandalnya dipisah?" | — |
| 21 | 31,0–32,5 | C | CU Joni low, push-in | Joni mengetuk pelipis: "Biar aman, Pak." | "ting" kecil |
| 22 | 32,5–34,0 | A | medium, Joni masuk pintu di latar | Pak Darto geleng-geleng, menaruh sandal butut sepasang di rak depan (petunjuk untuk penonton jeli) | — |
| 23 | 34,0–35,5 | A | high-angle wide, drift | Teras sepi, ada suara samar dari dalam. Maling masuk frame dari kiri, kecil | bass jinjit |
| 24 | 35,5–37,5 | A | tracking samping low | Maling mengendap sambil menengok kiri-kanan | jinjit |
| 25 | 37,5–39,5 | A | medium 3/4, push-in | Maling mengangkat sandal Joni, sadar cuma satu, kaget ("Maling butuh sepasang…") | "deng!" |
| 26 | 39,5–41,5 | A | medium dari depan rak | Membongkar rak mencari pasangan, garuk kepala pakai sandal | gedebuk kecil |
| 27 | 41,5–43,5 | A | CU, lalu wide saat kabur | Menaruh sandal Joni dengan kesal, menyambar sandal butut, lalu kabur | whoosh |
| 28 | 43,5–45,0 | A | low 3/4, push-in | Jamaah keluar. Joni mengambil sandal kiri di rak depan | ceria |
| 29 | 45,0–46,5 | C | tracking | Joni mengambil sandal kanan, memakainya, berjalan santai | langkah sandal "plak" |
| 30 | 46,5–48,5 | A | CU Pak Darto frontal, push-in + getar | Melongo ke rak: "Lho… punya saya yang diambil?!" | rekaman macet |
| 31 | 48,5–51,0 | E | dolly samping sepanjang rak | "Trik ini bukan karangan Joni…": deretan sepatu yang semuanya sebelah | — |
| 32 | 51,0–53,5 | E | insert 60 mm, push-in | Sepatu sebelah dengan label harga ("Pasangannya di gudang…") | teks **TRIK YANG SAMA!** |
| 33 | 53,5–55,0 | E | medium, Joni di ujung etalase | Joni mengangguk ke kamera | "ting" |
| 34 | 55,0–57,0 | F | medium, senja hangat | Pak Darto heboh bercerita di pos ronda sambil memperagakan sandal dipisah | ramai |
| 35 | 57,0–59,0 | A | top-down → push-in | Jumat berikutnya: rak penuh sandal sebelah-sebelah, kacau ("Masalahnya…") | musik tersendat |
| 36 | 59,0–60,5 | A | medium | Joni membungkuk, bingung mencari pasangannya | — |
| 37 | 60,5–63,0 | D | low tracking, berhenti, push-in | Joni pulang memakai sandal hijau-merah, angkat bahu: "Ya sudah… yang penting sepasang." | "wah-wah" · musik penutup |

## 5. Status aset
Semua sudah ada (lihat `Lab_Aset.html`). Tambahan kecil saat produksi: tiga warna sandal Joni untuk montase, jamaah figuran (`Rig3D.WARGA` + peci), dan warga di pos ronda.

## 6. Gerak per tokoh
Semua sudah ada (lihat `Lab_Gerak.html` dan `../gerak-tambahan3d.js`). Saat produksi tinggal dirangkai: Joni masuk/keluar pintu (`Gerak.jalanBerhenti`), Pak Darto geleng-geleng dan bicara (pakai pola bicara dari Pura-Pura Sakit), maling kabur (`Gerak.jalan` gaya lari).
