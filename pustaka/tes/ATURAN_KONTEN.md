# ATURAN KONTEN — berlaku untuk semua konten setelah Alpukat Gundul (dari user, 19 Des 2026)
Bila bentrok dengan pedoman lama (tempo santai, kamera Siasat, batas angka dan dialog), file ini yang dipakai.
Pengecualian: naskah tulisan user sendiri dipakai apa adanya.

## 0. PATOKAN UTAMA (user, 23 Des 2026): dua format ini dipakai untuk SEMUA naskah dan konten
1. **FORMAT_NASKAH.md**: 10 bagian persis berurutan + aturannya (pola Durian Okulasi).
2. **FORMAT_DAFTAR_ADEGAN.md**: kepala 3 baris (judul, waktu, benang visual), 5 demo, kolom # (waktu) | VO | Gambar dan akting | Kamera, baris-baris templat dengan jenis kameranya, dan ATURAN KAMERA di akhir.
- Setiap naskah dan daftar adegan baru dicocokkan baris per baris dengan kedua file itu **sebelum** diserahkan ke user. Penyimpangan dari templat ditulis terang di pesan ke user, bukan disembunyikan.
- Catatan di luar templat (adegan andalan, lokasi, jembatan, suasana, aset) masuk CATATAN_PRODUKSI.md / PLAN_STILL.md, bukan kepala daftar adegan.
- Bila aturan lain di file ini atau pedoman lama bentrok dengan kedua format, **kedua format yang menang**.

## 1. Urutan kerja
1. Naskah, dibahas sampai user setuju.
2. Teks VO, user merekam.
3. Daftar adegan, lalu plan still.
4. Cek wajah tokoh dari dekat, lalu bangun adegan.
5. Lembar still, user setuju.
6. Render cek 720p setelah user menyuruh, user menonton, perbaiki.
7. Render final 1080p 60 fps setelah user menyuruh.

## 2. Naskah
- Format 10 bagian: FORMAT_NASKAH.md, WAJIB persis (ditegaskan user 21 Des). Variasi lewat isi, bukan bentuk. Narator hampir semua, tanpa "...", tanpa pertanyaan di akhir.
- Mudah dipahami sekali dengar, tidak berbelit. Tiap bagian ada sebab-akibat; asal dan tujuan uang harus disebut.
- Teknik diberi satu nama yang benar (contoh: grafting). Tiap angka = jumlah x harga.
- Kata viral Gen Z WAJIB ±4–6 per naskah (user 21 Des), di momen yang pas; bukan di mulut tokoh tua dan bukan di penjelasan sains. Rincian: FORMAT_NASKAH.md.
- Penutup harus hidup: mengikat balik ke hook lewat benda dan ejekan yang sama.
- Baris yang sudah dihapus user jangan dikembalikan.

## 3. Daftar adegan (templat WAJIB: FORMAT_DAFTAR_ADEGAN.md, dari user 21 Des)
- Tabel: # (waktu) | VO | gambar dan akting | kamera. Dibagi 5 demo: hook + ejekan + siasat / rintangan / lompat waktu + rugi / penemuan / naik + rekap + penutup.
- Sebutkan benang visual di kepala (benda hook yang kembali, objek utama sudut tetap, buku catatan, rival). Adegan andalan ditandai di barisnya.
- Tiap adegan 2-2,5 detik; yang panjang dipecah 2-3 potongan.
- Tidak ada karakter diam.
- Tulisan layar saat ada angka: "Simulasi, hasil bisa beda".

## 4. Kamera
- Gerak tiap adegan berbeda: rendah, melingkar, naik, drone, makro, maju, mundur.
- Saat VO menjelaskan, kamera tetap di visual sainsnya.
- Karakter 30-45% tinggi layar, kamera minimal 4,5 m. Kecuali makro dan wajah dekat.

## 5. Plan still
- Tabel: # | detik foto | komposisi | kamera | tinggi tokoh | ekspresi | teks. Dibuat sebelum adegan dibangun.

## 6. Tokoh
- Tokoh utama perempuan cantik dan wajahnya simetris (opsi `ayu` di gaya-tokoh3d.js). Tokoh lain jelas beda rambut, baju, perawakan.
- Kedua tangan harus terlihat wajar dari kamera; jangan sampai tampak buntung. Alat yang dipakai harus kelihatan dan mengenai sasarannya.

## 7. Benda dan gambar
- Sambungan benda harus menyatu (contoh: cabang baru dengan batang tua), tidak seperti ditancapkan.
- Tidak ada daun, tiang, atau pagar yang melintas di depan wajah atau menutupi kamera.
- Kertas atau benda putih jangan silau; subtitle harus tetap terbaca di atasnya.

## 8. Suara (pelajaran teknis)
- Efek keras jangan jatuh tepat di kata pendek atau kata lucu. Uji campuran dengan transkrip (contoh: Alpukat Gundul/vo/uji.py).

## Cek sebelum minta persetujuan
Selain cek-kamera, cek mulus, dan cek jari: lihat tiap adegan di minimal 4 titik waktu dengan foto lebar 400 px. Foto kecil 2 titik meloloskan tangan Pak Dul yang hilang, gunting yang tidak terlihat, dan tiang yang melintas.

Contoh jadi: Alpukat Gundul/NASKAH_BERSIH.md, DAFTAR_ADEGAN.md, PLAN_STILL.md.
