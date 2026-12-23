---
name: three-lama-localtoworld
description: three.min.js proyek versi lama — localToWorld tidak memperbarui matriks; panggil updateMatrixWorld(true) dulu
metadata:
  node_type: memory
  type: feedback
  originSessionId: 5e4884ed-6b41-4ce3-9cea-80a5a808ca51
  modified: 2026-12-16T03:30:10.906Z
---

three.min.js di tes/ versi lama: `obj.localToWorld(v)` hanya `v.applyMatrix4(this.matrixWorld)` tanpa memperbarui matriks. Grup baru yang langsung dipakai localToWorld (mis. posisi lampu, titik kursi) menghasilkan koordinat LOKAL, sehingga benda terpasang di dekat titik nol dunia.

**Why:** 16 Des, Lempar Koin: bohlam warung/teras/dapur ternyata berada di titik nol karena localToWorld dipanggil sebelum updateMatrixWorld. Pada saat yang sama ditemukan `G.add(pl)` di SuasanaWaktu.lampu tertelan komentar, jadi lampu tak pernah menyinari (sudah diperbaiki di suasana-waktu3d.js). Akibatnya penjual dan bohlam padam tidak terlihat di render pertama.

**How to apply:** set baru: `grup.position.set(...); scene.add(grup); grup.updateMatrixWorld(true);` SEBELUM localToWorld apa pun. Cek posisi lampu/halo di still. Adegan malam lama yang dirender ulang kini lebih terang (lampu benar-benar menyala), jadi cek ulang exposure. Terkait [[pose-tangan-benar]].
