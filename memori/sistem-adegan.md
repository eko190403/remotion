---
name: sistem-adegan
description: Konten baru wajib pakai kerangka-adegan.js + cek-kamera.js sebelum cuplik; IK tangan punya kulit tak terlihat
metadata:
  node_type: memory
  type: project
  originSessionId: 90294bbb-1840-4975-b587-bf2fc4f4af89
  modified: 2026-12-02T07:13:29.080Z
---

Sejak 2 Des 2026 (disetujui user): adegan final ditulis di atas `tes/kerangka-adegan.js` (file konten hanya set + SHOT + K.mulai). Sebelum cek still dengan cuplik.js, jalankan `node cek-kamera.js "<Folder>/<file>.html" <Nama>` dan perbaiki semua temuannya. Tandai shot dengan `subjek`, `bicara`, `lebar`. Cara pakai lengkap di tes/README.txt.

**Why:** Gorengan Gratis butuh 4 putaran cuplik untuk kesalahan kamera yang bisa dicek otomatis; kerangka salinan per konten boros token dan perbaikan tak menyebar.
**How to apply:** jangan salin helm.js/gorengan.js lama sebagai kerangka; perbaikan overlay/kamera dilakukan di kerangka-adegan.js agar semua konten ikut. Tangan tembus badan/jilbab sudah dicegah di rig3d.js (k.st.tembus = true untuk mematikan).

Terkait [[kualitas-sinematik]], [[kamera-wajah-bicara]], [[irit-token]].
