---
name: dinamika-suara
description: "22 Des DIGANTI: ikut Siasat — −14 LUFS, LRA 2–4 LU, VO penuh; aturan lama LRA ≥4 & sepi-sebelum-puncak dibuang"
metadata:
  node_type: memory
  type: feedback
  originSessionId: d3191872-a8e2-497d-96b4-a4b5463a647e
  modified: 2026-12-22T16:27:06.039Z
---

User (22 Des 2026): "ikuti aturan siasat". Aturan 19 Des (LRA ≥4, sepi sebelum puncak, `dinamika: true`) dibuang. Semua hit Siasat −14 LUFS dengan LRA 2,1–3,9 LU, dan referensi jutaan lain (Asal Mula, Katanya) 1,6–2,5.

Patokan baru:
- Keras suara −14 LUFS, LRA 2–4 LU, puncak ≤ −1,5 dBTP.
- VO dominan dan rata; musik/SFX di bawah VO ([[sfx-hemat]]). Puncak cukup diberi aksen SFX/musik singkat, tanpa menurunkan VO di bagian tegang.
- Konten baru jangan memakai `dinamika: true` di rekam.js; loudnorm standar (−14) boleh. Kurva gain besar di buat-audio-*.py tak perlu lagi.

**Why:** dinamika lebar tidak terbukti membantu; video Siasat yang tembus jutaan semuanya rata.
**How to apply:** ukur pakai tonton.js / ebur128. Got Ijo (LRA 4,5), Lebah Melon (4,7), Penalti Tarkam (4,0) dibuat dengan aturan lama di −15 LUFS; mengubahnya menunggu perintah user. Terkait [[tempo-santai-siasat]], [[render-cek-cepat]].
