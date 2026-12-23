---
name: aset-unduhan-cc0
description: "User mau SFX & VFX diunduh (CC0) bila ada yang bagus — bank-sfx.js dan tekstur-vfx.js di pustaka; efek prosedural saja dinilai \"masih kurang\""
metadata:
  node_type: memory
  type: feedback
  originSessionId: a295e679-216e-47f2-b3f5-e7595c0ae0ac
  modified: 2026-12-09T10:21:55.936Z
---

User (9 Des 2026, AFTERGLOW): "efek efeknya juga kalo ada yg bagus download ya download aja soalnya menurut ku masih kurang" (setelah SFX diganti unduhan).

**Why:** efek buatan kode (bulatan lembut, segitiga kaca, garis) terasa polos; tekstur asli jauh lebih hidup.

**How to apply:** sebelum membangun efek dari nol, cek dulu `pustaka/tes/tekstur-vfx.js` (70 tekstur: asap, petir, cincin, bintang, tebas, flipbook ledakan ungu/emas; dibuat oleh `pustaka/vfx-unduhan/buat-tekstur-vfx.py`, muat sebelum skrip VFX) dan `pustaka/sfx-unduhan/bank-sfx.js`. Butuh aset baru → unduh paket CC0 dari OpenGameArt (filter lisensi CC0, tanpa user-agent palsu), catat di LISENSI.md. Gambar harus disematkan base64 (halaman dibuka via file://). Setelah memasang, cek still (cuplik.js) — efek besar mudah menutupi tokoh. Lihat [[musik-dibuat-claude]], [[momen-aksi-wajib]].
