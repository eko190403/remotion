# SUASANA (vibe) — bedah referensi vs video kita, 18 Des 2026

Keluhan user: "video kita kurang di suasana, vibes-nya kurang."
Alat: `python ukur-suasana.py <keluar> <video...>` (16 cuplikan merata + angka). Hasil & lembar banding: `_suasana/` (`banding_kecil.jpg`, `f_banding.jpg`, `suasana.json`).
Bahan: 4 Jadi Gini teratas, 4 Siasat teratas, 2 Dasiman teratas vs Telur Ngambang, Ketuk Ember, Lampu Botol.

## 1. Angka
| Ukuran | Referensi (10 video) | Telur | Ketuk Ember | Lampu Botol |
|---|---|---|---|---|
| Terang rata-rata (0–255) | **72–129, median ±93** | **141** | 118 | 106 |
| Saturasi | 0,25–0,61 (Dasiman 0,6) | 0,41 | 0,48 | 0,42 |
| Ragam terang antar-cuplikan | 9–46 (median ±21) | 15 | 20 | 47 |
| Vignet (tepi/tengah) | 0,67–1,08 | 0,96 | 1,04 | 0,79 |
| Lantai suara (LUFS p10) | −12 s/d −25 (median ±−20) | −20 | −20 | −23 |

Catatan: video kita yang paling laris (Lampu Botol) justru yang paling gelap & paling sering berganti suasana (ragam 47, setara Jadi Gini teratas 46). Telur = paling terang & paling seragam.

## 2. Yang membuat referensi "ber-vibe" (dilihat dari cuplikan)
1. **Paparan rendah, cahaya berkantong.** Bukan semua terang rata: ada genangan cahaya (sinar pintu kastil, matahari di rumput) dan bagian gelap di sekitarnya. Kita: semua sisi terang, bayangan pucat (high-key).
2. **Udara/kedalaman.** Latar jauh memudar (kabut tipis, bukit pucat), latar sedikit lembut. Kita: latar sama tajam & sama jenuh dengan tokoh → terasa seperti mainan/diorama.
3. **Lapisan depan.** Rumput, pagar, daun, tiang di depan kamera (Jadi Gini hampir tiap shot luar). Kita: jarang.
4. **Palet per lokasi & per beat.** Dasiman: interior merah-emas hangat, malam biru, senja oranye. Siasat: hujan. Kita (Telur): 48 shot = 20 pagi + 28 siang + 2 senja; palet pastel permen (pink/biru/hijau) di semua lokasi.
5. **Cuaca & partikel.** Hujan, debu, daun jatuh, uap, cahaya lampu malam. Kita: hampir tak ada.
6. **Material alami.** Rumput tebal berhelai, tanah, bata, kayu kusam. Kita: paving & dinding bersih rata, cat terlalu baru.
7. Suara: lantai suara kita setara (−20), tapi suasana pasar dipasang sangat tipis (linear 0,03). Bukan penyebab utama, tapi lapisan ambien boleh dinaikkan bila lokasi ramai.

## 3. Aturan untuk konten berikutnya (sasaran terukur)
| # | Aturan | Sasaran ukur-suasana |
|---|---|---|
| S1 | Turunkan paparan dasar, biarkan bayangan bekerja (bukan menambah isi lampu rata) | terang 85–110 |
| S2 | Tiap lokasi punya palet sendiri (hangat interior, dingin pagi, kusam gudang, dsb.), tak semua pastel | — |
| S3 | Suasana berubah di titik balik: minimal 3 suasana waktu/cuaca per video (mis. pagi → siang terik → senja/malam/hujan) | ragam terang ≥ 20 |
| S4 | Kabut udara tipis + latar memudar di shot luar (`kabut`, sinar/god rays bila ada matahari) | — |
| S5 | Lapisan depan di ≥ 1/3 shot luar (`depan: "rumput"/"daun"/"pagar"/"kusen"`) | — |
| S6 | Vignet tegas | vignet ≤ 0,9 |
| S7 | Partikel/cuaca minimal 1 beat (debu, uap, hujan, daun) | — |
| S8 | Latar boleh sedikit lembut (dof ringan per shot, sesuai memo tanpa-blur: ringan & hanya bila perlu) | — |
| S9 | Ambien lokasi terdengar (pasar, angin, jangkrik) ±−24 s/d −28 dB di bawah VO | lantai suara −18…−22 |

Cek sebelum render: `python ukur-suasana.py _suasana <mp4 uji atau rekaman cuplik>` lalu bandingkan dengan tabel di atas.

## 4. Alat yang sudah ada (tinggal dipakai)
- `sinematik.js`: bloom, dof, sinar (god rays), vignette, grain, suhu warna, kontras.
- `kerangka-adegan.js` per shot: `w` / `w2` (transisi suasana), `m` (grade), `kabut:[dekat,jauh]`, `depan`, `hujan`, `isi` (lampu isi; jangan dinaikkan untuk seluruh video, cukup untuk wajah yang gelap).
- `suasana-waktu3d.js`: pagi/siang/senja/malam/hujan + lampu jendela.
