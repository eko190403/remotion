# Mangga Gratis — Pra-produksi v1 (shot list, menunggu VO)

Mengikuti NASKAH.md dan REFERENSI_VIRAL.md. **Detik masih perkiraan (±82 dtk)**; dikunci ke `vo/kata.json` begitu VO masuk.
Aturan tetap: garis 180°, penutur frontal/¾ (wajah terlihat), potong 1,5–3 dtk, push-in tiap shot, blur 0, aman-shorts, caption 1 kata + kata kunci kuning.
Sudut: default eye-level · low-angle hanya tokoh unggul (Darto sombong di awal, Joni di akhir) · high-angle tokoh kalah.

## Latar
| Kode | Latar | Aset |
|---|---|---|
| A | Halaman Joni: jalan kampung + pohon mangga Joni, pagar bambu (bisa dibuka) | `SetKampung.jalan` ✅ + **pohonMangga** 🆕 |
| B | Halaman Pak Darto: rumah besar, pagar besi tinggi, papan DILARANG MENCURI | `SetKampung.halamanPesta` ✅ (tanpa terop/tikar) + **papan** 🆕 |
| C | Teras Mbah Sumi + keranjang mangga | teras nenek di `SetKampung.jalan` ✅ + **keranjangMangga** 🆕 |
| D | "Isi kepala anak" — papan kapur + 3 tatakan (penjelasan berlabel) | `SetKampung.papanHitung` ✅ |
| E | Drone: A dan B dalam satu frame (bersebelahan di jalan yang sama) | gabungan A + B |

## Tokoh
| Tokoh | Aset | Catatan |
|---|---|---|
| Joni | `joni3d.js` ✅ | kostum harian |
| Pak Darto | `Rig3D.TOKOH.pak_darto` ✅ | |
| Mbah Sumi | `Rig3D.TOKOH.mbah_sumi` 🆕 | nenek tanpa jilbab: rambut putih bersanggul, kebaya krem, kain batik |
| Anak-anak ×4–5 | **🆕 `anak` (varian warga, skala ±0,6, kepala lebih besar)** | kaos warna cerah, celana pendek; 1 anak "ketua" punya ekspresi |

## Properti baru 🆕 (masuk `properti3d.js` / `set-kampung3d.js` agar bisa dipakai ulang)
- `pohonMangga({buah: 0..1})` — batang, tajuk rimbun, buah hijau-kuning menggantung; `buah` mengatur kepadatan (penuh → botak).
- `papanTulisan({teks, warna})` — papan kayu di tiang: "GRATIS, AMBIL SAJA" (hijau, ramah) / "DILARANG MENCURI!" (merah, galak).
- `lonceng()` — lonceng kecil bertali di dahan.
- `keranjangMangga()` — anyaman bambu berisi mangga.
- `kotakJanganDibuka()` — kardus bertuliskan "JANGAN DIBUKA" (fakta "oh gitu").
- `pagarBambu({buka})` — gerbang pagar yang bisa diayun terbuka (pakai ulang pagar bambu di `jalan` bila bisa dipisah).

## Suasana
| Bagian | Mood | Cahaya | Musik |
|---|---|---|---|
| Hook | misterius-cerah | siang terik | pizzicato penasaran, berhenti di "GRATIS" |
| Masalah ×3 | apes-lucu | siang | "tuing" turun tiap gagal |
| Darto sombong | jemawa | siang, kontras | tuba sombong |
| Pengamatan + ide | sunyi, fokus | siang lembut | musik turun → "TING!" |
| Anak-anak datang | iseng | sore keemasan | pizzicato jinjit |
| Bukti drone | wow | sore cerah | hentakan + naik |
| Darto kalah | murung-lucu | sore kebiruan | "wah-wah" |
| Penjelasan | rapi, cerdas | papan kapur terang | beat ringan |
| Epilog + punchline | hangat-lucu | senja oranye | melodi hangat |

## Daftar shot
| # | ±Detik | Latar | Shot / gerak | Isi (VO baris) | Teks / label / SFX |
|---|---|---|---|---|---|
| 1 | 0–1,5 | B | ECU tangan anak menyambar mangga, push-in cepat | (1) "Satu kampung, mangganya dicolong…" | **DICOLONG!** · "sret" |
| 2 | 1,5–3 | A | wide jalan kampung, pohon-pohon tetangga botak, anak-anak berlarian kecil | "…anak-anak." | tawa anak jauh |
| 3 | 3–4,5 | A | push-in ke satu pohon yang masih **penuh** | "Kecuali punya Joni…" | musik berhenti · "deng" |
| 4 | 4,5–7 | A | **insert papan memenuhi layar**, push-in (**TANAM**) | "…dikasih papan: GRATIS, AMBIL SAJA." | **GRATIS?!** |
| 5 | 7–7,5 | — | rewind | transisi waktu | **2 BULAN LALU** · kaset |
| 6 | 7,5–9,5 | A | medium, Joni memaku pagar bambu → anak melompatinya | (2) "Dipagari, dilompati." | **GAGAL 1** · "tuing" |
| 7 | 9,5–11,5 | A | Joni duduk jaga malam, kepala terkulai; anak lewat di belakang | "Dijaga, ketiduran." | **GAGAL 2** · dengkur |
| 8 | 11,5–14 | A | lonceng di dahan → anak sengaja membunyikannya sambil nyengir; Joni high-angle lesu | "Digantungi lonceng… malah dibunyikan." | **GAGAL 3** · "kling-kling" |
| 9 | 14–16,5 | B | **low-angle** Darto bersedekap di depan pagar besi tinggi | (3) "Pak Darto lain cerita. Pagarnya tinggi…" | tuba sombong |
| 10 | 16,5–18,5 | B | insert papan "DILARANG MENCURI!", push-in | "…papannya galak." | **DILARANG MENCURI!** merah |
| 11 | 18,5–21 | E | wide, dua pohon berdampingan, pagar Darto menjulang | "Kalau dilihat dari pagarnya, **jelas**…paling aman." | caption "JELAS" kuning |
| 12 | 21–23 | A | CU Joni berpikir, mata melirik | (4) "Tapi Joni sadar." | musik turun |
| 13 | 23–25,5 | C | insert keranjang mangga di teras Mbah Sumi, Mbah menyapu santai | "Mangga di teras Mbah Sumi nggak pernah diambil." | jangkrik |
| 14 | 25,5–27,5 | A | anak mengunyah mangga muda, wajah kecut-meringis | "Mangga muda yang masam malah dicolong." | "kecut!" |
| 15 | 27,5–30 | A | CU → ECU Joni frontal | (5) JONI: "Mereka bukan lapar… mereka cari seru." | **TING!** |
| 16 | 30–30,6 | — | dip | — | **BESOKNYA** |
| 17 | 30,6–32,5 | A | Joni membuka gerbang bambu lebar-lebar | (6) "Pagar Joni dibuka." | "kriet" |
| 18 | 32,5–34,5 | A | insert menancapkan papan GRATIS (**pakai ulang shot 4**) | "Papannya dipasang." | "tok" |
| 19 | 34,5–37 | B | **low-angle CU Darto tertawa** dari balik pagar | (7) DARTO: "Hahaha! Gratis? Besok pohonmu botak, Jon!" | tawa |
| 20 | 37–38,5 | A | CU Joni tenang, push-in | (8) JONI: "Kita lihat nanti, Pak." | "ting" kecil |
| 21 | 38,5–40,5 | A | wide sore, rombongan anak masuk frame | (9) "Sore itu anak-anak datang." | pizzicato jinjit |
| 22 | 40,5–42 | A | **OTS dari balik kepala anak** → papan GRATIS | "Baca papan…" | — |
| 23 | 42–43,5 | A | CU 2 anak saling pandang | "…saling pandang." | jeda |
| 24 | 43,5–45 | A | CU anak ketua, bosan, bahu turun | (10) ANAK: "Nggak seru." | "pfft" |
| 25 | 45–47 | A→B | tracking cepat, anak-anak lari ke pagar Darto, mata berbinar | (11) "Lalu mereka lari… ke pohon yang dilarang!" | whoosh |
| 26 | 47–47,6 | — | dip | — | **SEMINGGU KEMUDIAN** |
| 27 | 47,6–50,5 | E | **DRONE turun pelan**: pohon Darto botak, kulit mangga berserakan; pohon Joni penuh. Figuran kecil | (12) "Pohon Pak Darto botak. Pohon Joni…" | **SHOT WOW** |
| 28 | 50,5–52,5 | A | push-in ke pohon Joni lebat, cahaya keemasan | "…masih penuh." | "cling" |
| 29 | 52,5–55 | B | **high-angle CU Darto** + getar, memeluk pohon gundul | (13) DARTO: "Lho… kok pohon saya yang habis?!" | rekaman macet |
| 30 | 55–56 | B→D | zoom ke kepala anak | "Namanya…" | whoosh masuk |
| 31 | 56–58,5 | D | tatakan kiri: papan DILARANG + gembok, push-in | (14) "Reaktansi. Makin dilarang, makin pengin." | label **REAKTANSI** (merah) / *makin dilarang, makin pengin* |
| 32 | 58,5–61 | D | tatakan kanan: papan GRATIS, mangga tergeletak lesu | "Dan yang gratis? Tantangannya hilang." | label **TANTANGAN HILANG** (hijau) / *gratis = nggak seru* · chip `GRATIS → DILEWATI` |
| 33 | 61–64 | D | tatakan tengah: kotak "JANGAN DIBUKA", tutupnya bergetar | "Sama kayak tulisan 'jangan dibuka'… justru bikin pengin buka." | label **JANGAN DIBUKA** (kuning) / *malah penasaran* |
| 34 | 64–66 | B | Darto mencabut papan merah, pasang papan GRATIS | (15) "Pak Darto pun ganti papan jadi gratis." | "tok" |
| 35 | 66–68 | B | anak-anak tetap datang, mengintip dari pagar | "Tapi anak-anak tetap datang." | pizzicato |
| 36 | 68–71 | B | wide, Darto mengejar sambil mengacungkan sapu, anak-anak tertawa berlarian | "Ternyata yang mereka cari… dikejar Pak Darto." | tawa anak · "wah-wah" |
| 37 | 71–74 | A | **low-angle** Joni bersandar di pohon, makan mangga, senja | (16) "Yang dijaga ketat, bikin penasaran. Yang dibiarkan… malah aman." | caption **DIJAGA** / **DIBIARKAN** kuning |
| 38 | 74–76 | A | insert papan GRATIS, laba-laba kecil / daun jatuh (**BAYAR**) | — | melodi hangat |
| 39 | 76–79 | A | medium Joni ke kamera | (17) "Kamu dulu pernah nyolong mangga? Ngaku di komen!" | kartu CTA |

## Yang dikerjakan sambil menunggu VO
1. Bangun aset 🆕: `pohonMangga`, `papanTulisan`, `lonceng`, `keranjangMangga`, `kotakJanganDibuka`, tokoh `anak`.
2. Lab_Aset.html + Lab_Gerak.html Mangga Gratis untuk cek bentuk & gerak (anak memanjat/lari/bosan, Darto mengejar, Joni membuka pagar) → still via cuplik.js, minta persetujuan.
3. Setelah VO masuk: kunci detik ke `vo/kata.json`, susun `mangga.js` + audio (BGM & SFX sintetis).
