---
name: aset-pakai-ulang
description: User minta aset yang sudah dibuat dipakai ulang untuk konten berikutnya — jangan bangun dari nol kecuali butuh aset baru; daftar lokasi aset & alat
metadata:
  node_type: memory
  type: feedback
  originSessionId: 79af0d87-695c-4f4f-b050-257f7f032508
  modified: 2026-11-21T06:41:17.480Z
---

User (2026-11-21): "ingat ini aset-aset kita ya buat konten selanjutnya, jadi ga buat dari awal kecuali memang butuh aset baru".

**Why:** hemat waktu produksi harian & konsistensi seri (terutama seri Joni).

**How to apply:** saat membuat konten baru, mulai dengan menyalin/merujuk file yang sudah ada di `remotion/pedoman-video/pustaka/tes/`, hanya tambah yang benar-benar baru. Aset utama:
- Tokoh & pose & ekspresi (seri Joni): `joni-kostum.js` — Joni, Pak Darto, Mak Ijah (jilbab pink), MC, peserta_a/b/c; pose `mendayung`, `tarik_tali`, `mancing`; ekspresi `mata_rp`, `tidur`, `endus`; prop hp, mikrofon, dompet_kosong, ikan_kecil, sumbat, spidol, sendok_sayur, piring_kosong, sendok_makan, dayung.
- Tokoh horor laut: `horor-kostum.js` (Raka, Wak Darman, dst.).
- Lingkungan/objek 3D (salin fungsinya): `pindang.js` = perahu berongga SI KUNING, tuna sirip biru + kepala tuna, rumah+teras, bale-bale bambu, meja panjang bertaplak, panci pindang, potongan ikan + hiasan cabai/kemangi, pohon kelapa/rindang/semak, pagar bambu, rumput & tanah bertekstur, jalan kampung, bayangan kontak (blob). `menang.js` = dermaga kampung, cek raksasa, timbangan gantung, karang + kapal Pak Darto, layar terbelah. `balap.js` = lintasan lomba 17-an (gerbang START/FINIS, bendera merah-putih), panggung hadiah, papan pendaftaran.
- Template halaman: salin HTML konten terakhir (mis. `Ikan_Miliaran_Jadi_Pindang.html`) — sudah memuat `aman-shorts.js`.
- Alat: `rekam.js` (GPU default, loudnorm -14 LUFS), lip-sync dari amplitudo VO (`amp-*.js` + `c.set({talk, mulut})` di `karakter3d.js`), rapatkan jeda VO + PETA_WAKTU/keBaru, skrip SFX `buat-sfx-*.js` + `synth-audio-ep3.js`.
Lihat juga [[gaya-konten-shorts]], [[hook-kuat]], [[render-tunggu-perintah]].
