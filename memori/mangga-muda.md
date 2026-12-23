---
name: mangga-muda
description: "23 Des 2026: jenis Alpukat Gundul, Sekar buang 15.000 mangga muda; PLAN_STILL disetujui, 62 adegan dibangun (Mangga_Muda.html + adegan_mangga.js), render cek 1 jadi; user minta 10 perbaikan gerak -> diperbaiki (LEMBAR_PERBAIKAN_GERAK_1/2), menunggu tinjauan sebelum render cek ulang"
metadata:
  type: project
---
User pilih ide "Buah Muda Dibuang" (23 Des), Claude ganti buahnya ke mangga (mangga muda laku buat asinan/ngidam = lapis kedua nyata). Folder: tes/Mangga Muda/ (NASKAH_BERSIH.md v1, ANALISIS.md, NILAI_NASKAH.md 91,5/100).

**Why:** jenis "merusak tanaman sendiri" sedang naik: Asal Mula 19–22 Des 4 video 1,7–5,9 jt (jagung, pepaya, nanas asap, melon digunting), plus [[alpukat-gundul]] 6,2 jt IG. Melon Asal Mula = teknik sama (penjarangan); user bilang boleh asal ori ([[analisis-penuh-dulu]]).
**How to apply:** tunggu persetujuan naskah → teks VO → daftar adegan ([[aturan-konten-baru]]). Pemeran usulan tokoh baru: Sekar (ayu), Pak Bandi (tengkulak). Ide nanas karbit gugur (Asal Mula pakai asap etilen).
23 Des: naskah v2.3 disetujui user ("lanjut buat teks VO"). Teks VO: tes/Mangga Muda/VO_MANGGA_MUDA_elevenlabs.txt; rekaman ditunggu di "Mangga Muda/vo/vo_mangga_muda_v2.mp3". Sambil menunggu: pemeran + lab aset.

23 Des (lanjutan): pemeran (LEMBAR_TOKOH.jpg) + aset properti (LEMBAR_ASET_PROPERTI.jpg, properti-mangga.js, pohon mangga baru gaya alpukat) + set (LEMBAR_ASET_SET.jpg, set-mangga.js, minimarket di x 300) jadi; menunggu persetujuan user & rekaman VO. Ringkasan di PEMERAN.md.

23 Des (lanjut): pemeran+aset+set DISETUJUI ("setuju"). VO masuk: vo/vo_mangga_muda_v2.mp3 (162,4 dtk) → vo/susun.py tempo 1,25 → vo/vo_susun.wav 129,7 dtk, kata.json, kata-mangga.js. DAFTAR_ADEGAN v1 (62 adegan, templat persis) DISETUJUI ("ya"). PLAN_STILL v1 (vo/buat-plan-still.py) menunggu persetujuan; berikutnya cek wajah dekat lalu bangun adegan.

23 Des (lanjut): PLAN_STILL DISETUJUI ("ya"). Adegan dibangun: Mangga_Muda.html, adegan_mangga.js (62 shot, 5 demo), gerak-mangga.js (+naik). cek-kamera N=6 & cek-tembus-rapat dijalankan; sisa temuan hanya yang disengaja (drone kecil, makro tangan/buku, tangan genggam tangga/pisau). LEMBAR_STILL_1..5.jpg menunggu persetujuan user; audio (musik+SFX) & render belum.
Pelajaran: tangga bambu sendiri dgn anak tangga 0,366 m (RUNG0 0,343) agar kaki di anak tangga & wajah di sela; tangga di BAWAH tajuk, tokoh menghadap keluar (wajah terlihat). Benda yang selalu ada (meja teras, muka toko) jangan masuk BENDA (disembunyikan tiap frame).

23 Des (lanjut): LEMBAR_STILL DISETUJUI ("setuju lanjut musik dan sfx"). Audio jadi: buat-musik-mangga.js + buat-audio-mangga.py → audio-mangga.m4a (−14,1 LUFS, LRA 2,2, TP −1,8, 44 SFX, selisih VO-latar median 10 dB, musik 9,5 dB di bawah VO); Mangga_Muda.html audio sudah diarahkan ke m4a. Berikutnya: render cek 720p HANYA setelah user perintah.

23 Des (lanjut): render cek mangga_muda_cek.mp4 jadi. Label teks digeser (LEMBAR_PERBAIKAN_LABEL.jpg). User lalu menandai 10 masalah gerak (tumpah keranjang, jangkau petik/bungkus, manjat kaku, botol, pena, keranjang, kupas tembus, toples) -> semua diperbaiki; LEMBAR_PERBAIKAN_GERAK_1/2.jpg menunggu tinjauan; render cek ulang hanya atas perintah.
Pelajaran: lengan chibi Sekar cuma 0,42 m — ukur jangkau dulu (_cek/ukur.js: bahu/siku/tangan, dPena ±0,07 = pas). Tangga: buah 0,15 di BELAKANG bidang tangga & 0,15 di atas bahu (yf = d.y−1,15); kamera setinggi mata ±20° ke sisi buah (anak tangga jatuh di dahi, bukan mata); daun di sekitar kepala disembunyikan (pohon.userData.potong). Benda dipegang (pisau/pena): taruh benda di pose benar dulu, tangan meraih (GM.pisauDi). Titik asal buah() = pangkal tangkai, bukan pusat badan. Kamera buku POV: sembunyikan kepala tokoh (sk.J.kepala.visible).
23 Des (lanjut 2): render cek ulang jadi; user menandai 4 lagi (15 tangan tembus kepala, 16 tangan tak pegang kantong, 42 mangga tak terambil, 45 toples kurang jelas) -> diperbaiki, LEMBAR_PERBAIKAN_GERAK_3.jpg; menunggu tinjauan/perintah render cek.
Pelajaran: tunjuk ke benda di belakang-atas tokoh = tangan tembus kepala -> tunjuk serong samping-atas (tunjukSisi). Tokoh ibu chibi pendek: tinggi dada < bibir keranjang di meja, angkat benda ke tBahu+0.15.
23 Des: FINAL mangga_muda_final.mp4 SELESAI (1080p60, 130,3 dtk, −14 LUFS); judul/thumbnail belum.
23 Des: thumbnail_mangga_muda_1080x1920.png ("15.000 MANGGA / DIBUANG SEBELUM MATENG?!") + JUDUL_UPLOAD.md jadi; menunggu kabar upload. Papan KEBUN MANGGA (set-mangga.js) diperbaiki dua sisi setelah final dirender (di video cuma kecil di shot 02).
