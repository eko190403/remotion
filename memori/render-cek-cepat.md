---
name: render-cek-cepat
description: "19 Des: render untuk cek = 30 fps resolusi rendah secepat mungkin (rekam-cek.js); 1080p 60 fps hanya saat final"
metadata:
  type: feedback
---
Render untuk dicek/dianalisis cukup 30 fps 720p, secepat mungkin; 1080p 60 fps hanya kalau user bilang sudah final.
**Why:** user menilai render HD untuk sekadar cek membuang waktu.
**How to apply:** `node rekam-cek.js "<Folder>/<file>.html" <Anim> "<Folder>/<audio>" <durasi>` dari folder tes, ±2 menit untuk 104 dtk. Chromium memakai Intel UHD kecuali diberi `--force_high_performance_gpu` (RTX, GPU ±70 → 5 ms/frame); Final: tambah `--final --p 4` (`--keluar` relatif ke folder konten: tulis nama file saja) (1080x1920 60 fps, crf 17), dipakai untuk Kiper Diam 19 Des; rekam.js jalur lama, belum diuji dengan RTX. NVENC gagal (driver terlalu lama). Tetap [[render-tunggu-perintah]]; final ikut [[satu-file-render]].

Selalu cek lembar seluruh video SESUDAH render final: 19 Des jendela browser berubah ukuran di tengah render, gambar melar sejak dtk 94. rekam-cek.js kini memulihkan otomatis.
