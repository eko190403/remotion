---
name: kualitas-sinematik
description: "User menilai seri Joni \"kurang, sekadar animasi\" — konten baru wajib tampilan 3D sinematik (efek, visual, kamera) memakai sinematik.js"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 1562f774-18f4-4a2d-84b5-d8601e972e8e
  modified: 2026-11-24T23:25:01.320Z
---

User (2026-11-24): kualitas seri Joni dianggap kurang ("ya udah animasi"). Mau visual yang benar-benar bagus: 3D sinematik, efek, kamera, semuanya. Render tetap pakai GPU.

**Why:** standar kualitas channel dinaikkan; tampilan kartun polos tanpa pasca-proses tidak lagi cukup.

**How to apply:** konten baru memuat `pustaka/tes/sinematik.js` (HDR, AO, motion blur, DOF bokeh, bloom, god rays, grading ACES, grain) dan menggambar lewat `S.render(t)`, bukan `R.render`. Kamera ala film lewat `Sinematik.pasangShot` (lensa mm, rack focus, whip pan, crane, genggam). Cek still dengan `node cuplik.js "<Folder>/<html>" <Anim> <detik...>` (GPU). Contoh acuan: `Uji Sinematik/`. Jaga bloom & debu tetap halus: versi pertama terlalu silau. Koreksi user 2026-11-25: JANGAN pakai blur (set `dof: 0, mblur: 0`, `ghost: 0`), tempo jangan terlalu cepat (VO ±1.05×, beri napas ±0,7 dtk setelah momen besar), dan momen aksi besar (mis. sambaran) harus terasa: efek lebih lama + hit-stop ±0,35 dtk + teks onomatope. Lihat juga [[gaya-konten-shorts]], [[aset-pakai-ulang]], [[render-tunggu-perintah]].
