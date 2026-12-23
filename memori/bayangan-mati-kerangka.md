---
name: bayangan-mati-kerangka
description: Bayangan matahari mati di semua konten kerangka-adegan.js (baris tertelan komentar); nyalakan per konten + matikan AO
metadata:
  type: project
---
19 Des 2026 (terbukti lewat still Lab Aset Kiper Diam): di kerangka-adegan.js baris penyala shadowMap tertelan komentar, jadi semua konten lama tanpa bayangan di tanah. Kiper Diam menyalakannya sendiri: `K.R.shadowMap.enabled = true` di set-lapangan.js, plus sinematik `ao: 0` (AO membuat garis-garis halus di tanah datar saat kamera dekat).
**Why:** bayangan membuat tokoh menapak tanah; kerangka bersama sengaja belum diubah agar konten lama tak berubah tampilan.
**How to apply:** konten baru salin dua setelan itu; jangan ubah kerangka bersama tanpa persetujuan user. Lihat [[aset-sempurna]].
