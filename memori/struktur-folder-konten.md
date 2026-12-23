---
name: struktur-folder-konten
description: "Tata letak file per konten di pustaka/tes — semua file khusus konten masuk folder kontennya, pustaka bersama tetap di folder utama"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 79af0d87-695c-4f4f-b050-257f7f032508
  modified: 2026-11-21T13:20:51.045Z
---

Setiap konten punya folder sendiri di `pustaka/tes/<Judul Konten>/` berisi: VO + docx, HTML pemutar, adegan `<nama>.js`, `amp-<nama>.js`, `buat-sfx-<nama>.js`, `sfx-<nama>.m4a`, `_sfx_<nama>/`, pratinjau audio, dan MP4 hasil render. Folder utama hanya untuk pustaka bersama: three.min.js, aman-shorts.js, episode1-karakter-rig.js, karakter3d.js, semua `*-kostum.js`, synth-audio-ep3.js, rekam.js.

**Why:** User minta (2026-11-21) "html juga masukkan ke per folder beserta efek-efek... rapihkan semua biar ringkas dan enak nyarinya".

**How to apply:** Konten baru langsung dibuat di foldernya: HTML memakai `../` untuk pustaka bersama, `buat-sfx` memakai `require("../synth-audio-ep3.js")` dan output ke `__dirname`, entri rekam.js memakai path `"<Folder>/<file>"` untuk html/audio/sfx. Kostum/ekspresi baru yang bisa dipakai ulang tetap di folder utama sebagai `*-kostum.js` (lihat [[aset-pakai-ulang]]). Seri lama Kapal Bajak Laut ada di folder `Kapal Bajak Laut/`.
