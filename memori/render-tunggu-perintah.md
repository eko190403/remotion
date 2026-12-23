---
name: render-tunggu-perintah
description: jangan render MP4 (node rekam.js) sebelum user menyuruh; cukup siapkan HTML + snapshot pratinjau
metadata:
  node_type: memory
  type: feedback
  originSessionId: 79af0d87-695c-4f4f-b050-257f7f032508
  modified: 2026-11-18T22:41:52.564Z
---

Jangan menjalankan render MP4 (`node rekam.js <konten>`) atas inisiatif sendiri. Siapkan HTML, audio, dan snapshot pratinjau dulu, lalu tunggu user bilang "render".

**Why:** user ingin mengecek dan merevisi visual di HTML dulu (render ±30 menit dan sering harus diulang karena revisi). Diminta eksplisit: "jangan render dulu sebelum saya suruh mp4nya" (2026-11-19).

**How to apply:** setelah konten siap, laporkan path HTML + temuan snapshot, tawarkan render dalam satu kalimat; render hanya saat user meminta. Snapshot Playwright kecil untuk cek framing tetap boleh. Lihat juga [[bahasa-indonesia]].
