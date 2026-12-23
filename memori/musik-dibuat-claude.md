---
name: musik-dibuat-claude
description: Musik latar dibuat Claude secara sintetis; SFX boleh diunduh (CC0) lewat pustaka/sfx-unduhan/bank-sfx.js; user hanya menyiapkan VO
metadata:
  node_type: memory
  type: feedback
  originSessionId: 1562f774-18f4-4a2d-84b5-d8601e972e8e
  modified: 2026-12-09T09:59:02.965Z
---

User (2026-11-24): "buat kamu aja deh, saya hanya menyiapkan vonya." Jangan minta user mengunduh musik dari YouTube Audio Library.
User (2026-12-09, AFTERGLOW): "lanjut sfx kalo bisa download aja" — SFX sebaiknya sampel asli unduhan, bukan sintetis.

**Why:** user ingin alur produksi ringkas; bagiannya hanya VO. SFX sintetis kurang meyakinkan.

**How to apply:** musik tetap disintesis Claude (`synth-audio-ep3.js` / skrip audio konten). SFX & ambience pakai `pustaka/sfx-unduhan/bank-sfx.js` (`taruh(bus, nama, t, v, {varian, rate, mulai, durasi, pan})`), sampel CC0 OpenGameArt di `_mentah/`. Butuh bunyi baru → unduh paket CC0 dari OpenGameArt (tanpa user-agent palsu; kenney.nl menolak curl), tambah ke katalog & LISENSI.md. Setelah ganti SFX, bandingkan RMS per detik dengan versi lama agar keseimbangan tetap (lihat [[sfx-hemat]]).
