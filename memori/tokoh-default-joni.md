---
name: tokoh-default-joni
description: "DIGANTI 7 Des: tokoh WAJIB bervariasi (masukan penonton) — jangan Joni/Darto/Mak Ijah/Pak RT terus; naskah acuan tetap teks VO ElevenLabs"
metadata:
  type: feedback
---

User (7 Des 2026, meneruskan masukan penonton): "jangan Joni terus, jangan itu-itu terus, bosan". Kalaupun Joni tampil, lawannya jangan Mak Ijah/Darto/Pak RT lagi — harus bervariasi. (Aturan lama 4 Des "selalu aset lama Joni/Darto/Mak Ijah" DIBATALKAN.)

**Why:** penonton bosan dengan pemeran yang sama; channel harus berkembang mengikuti penonton.
**How to apply:** saat menyusun naskah baru, pilih/bangun pemeran baru per konten (tokoh-seri3d.js punya warga_* yang bisa dinaikkan jadi pemeran utama, atau buat tokoh baru), catat di naskah sebelum VO direkam. Acuan dialog & timing tetap teks ElevenLabs yang sudah jadi VO. Terkait [[aset-pakai-ulang]], [[channel-akal-si-joni]], [[formula-akal-kampung]].

Tambahan 2026-12-07: penutur di layar wajib cocok jenis kelaminnya dengan suara VO (suara cowok → tokoh pria). Warga wanita jangan berjilbab seperti Mak Ijah — pakai `warga_mbak_kuncir` / `warga_bu_sanggul` atau opsi `rambutW` + `gaya` (kuncir/sanggul/panjang) di `warga()` tokoh-seri3d.js.
Busana warga wanita juga harus bervariasi (jangan daster semua): opsi `bawah: "celana"` + `kaos: true` untuk tipe "ibu" di `warga()`.
Wanita bercelana: atasan DIKELUARKAN (bukan dimasukkan), tampil modis — mis. kaos bermotif garis (opsi otomatis di bawah:"celana").

Penegasan ulang user (2026-12-07, setelah Lampu Botol): konten selanjutnya JANGAN melulu Joni + Mak Ijah + Pak Darto. Boleh membuat tokoh baru, atau memakai tokoh lain yang sudah ada (warga_*, ujang, pak_wiryo, mbah_sumi, anak_*, warga_mbak_kuncir, warga_bu_sanggul, dll.); Joni pun tidak wajib tampil tiap konten. Saat merencanakan konten baru, usulkan susunan pemeran yang segar ke user sebelum naskah/VO dibuat.
