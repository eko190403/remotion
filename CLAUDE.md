# Channel @AkalSiJoni — mode cloud (user sedang liburan, tanpa laptop)

User mengendalikan sesi ini dari aplikasi Claude di HP. PC rumah mati. **Selalu balas dalam Bahasa Indonesia**, singkat, karena dibaca di layar HP.

## 1. Baca dulu
1. `memori/MEMORY.md` adalah salinan memori lengkap dari PC. Semua aturan di sana tetap berlaku (format naskah, daftar adegan, nilai naskah ≥9, render tunggu perintah, dll). Buka file memori yang relevan sebelum bekerja.
2. `pustaka/tes/ATURAN_KONTEN.md` wajib dibaca sebelum konten apa pun.
3. Ada keputusan atau aturan baru dari user? Tulis di `memori/` (format sama, perbarui `memori/MEMORY.md`), lalu commit. Nanti disalin balik ke PC.

## 2. Bedanya dengan PC
- **Tidak ada GPU.** `pustaka/tes/awan-gl.js` otomatis menukar setelan RTX/Direct3D di semua skrip (rekam-cek, cuplik, cek-kamera, tonton, …) ke SwiftShader + headless. Adaptor itu dipasang oleh hook SessionStart → `siapkan-awan.sh` (NODE_OPTIONS). Kalau `echo $NODE_OPTIONS` kosong atau ffmpeg/Chromium belum ada: `bash siapkan-awan.sh --paksa` lalu `source ~/.bashrc`.
- **Render ±10–20x lebih lambat.** Uji 23 Des di 12 inti CPU: 4 dtk video 720p30 = ±4,7 menit. Sebelum render panjang, render 3 dtk dulu, ukur, lalu laporkan perkiraan waktunya ke user.
  - Render panjang dijalankan di latar (`nohup … &`) dan **dipecah per ±20 dtk** (`--dari X --keluar bagian_N.mp4`), supaya bagian yang sudah jadi tidak hilang kalau sesi terputus. Gabungkan dengan ffmpeg concat di akhir.
  - Standar PC 1080p60 (`--final`) kemungkinan terlalu lama di sini. Usulkan 720p30 atau 1080p30 dan biarkan user yang memilih.
- **Hasil render, cuplikan cek, gambar, dan audio lama tidak ada di repo** (lihat `.gitignore`). Semua bisa dibuat ulang dari kode. Bank SFX (`pustaka/sfx-unduhan`) dan tekstur VFX (`pustaka/tes/tekstur-vfx.js`) ada.
- Font Windows (`C:/Windows/Fonts/arialbd.ttf` di `cek-hook.py`) tidak ada. Pakai Liberation Sans Bold (`/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf`).

## 3. Tukar file dengan user (lewat GitHub)
- **VO dari user**: user mengunggah ke folder `kirim/vo/` lewat aplikasi atau situs GitHub. `git pull` dulu, lalu salin ke folder konten.
- **Yang perlu dilihat user** (lembar still untuk persetujuan, MP4 final, thumbnail): taruh di `kirim/<nama konten>/`, commit, lalu push. Beri tahu user nama branch dan path lengkapnya. Folder `kirim/` tidak diblokir `.gitignore`.
- **Batas GitHub 100 MB per file.** MP4 lebih besar dari ±95 MB dipecah (`ffmpeg -f segment`) atau bitratenya diturunkan.
- Lembar still untuk HP: gabungkan jadi 1 JPG (kualitas 85, lebar ≤1600 px), supaya cepat dibuka.
