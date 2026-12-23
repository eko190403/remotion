---
name: jangan-rush
description: "21 Des 2026: konten baru modifikasi Bos Tepung Siasat (3,18 jt) jadi gamer kampung + telur asin; naskah v2 (format 10 bagian, HP gaming dijual → dibeli lagi buat toko online) diterima user 21 Des ("nah ... kita gunakan ini")"
metadata:
  type: project
---
User memilih usulan "telur asin gamer" dari 3 modifikasi video viral Siasat ([[siasat-desember]]). Folder: tes/Jangan Rush/ (NASKAH_BERSIH.md, NILAI_NASKAH.md 93,5/100).
Raka (gamer) mengamplas 1.000 telur bebek, prinsip game "jangan rush, farming dulu"; Pak Broto (juragan) rendam 3 hari lalu gagal di uji belah publik; osmosis; kontrak 1.000/minggu, 1,5 jt → 5 jt; penutup Raka rush di game dan mati, Broto "Rush, Ka?".

**Why:** jembatan penonton YT (cowok muda bola/game) dan IG/TikTok (cerita kampung); lihat [[alpukat-gundul]].
**How to apply:** tunggu persetujuan naskah, lalu teks VO dan usulan pemeran ([[ragam-tokoh]]), ikuti urutan ATURAN_KONTEN.md.
**21 Des:** teks VO = `Jangan Rush/VO_JANGAN_RUSH_elevenlabs.txt` (narator + 1 baris Pak Broto, "hape" ditulis begitu agar dibaca benar); usulan pemeran = `Jangan Rush/PEMERAN.md` (Raka & Pak Broto tokoh BARU, figuran bu_yayuk/wati/mang_ujo/pak_haji/pak_basuki/mbah_giman), menunggu persetujuan + rekaman VO user.
**21 Des:** user minta cek "loncat-loncat" → naskah v3 (v2 di NASKAH_v2_arsip.md): 7 sambungan diperbaiki (dua bulan lalu, tujuan telur asin, ember, retak dibuang, alasan jaga warung, direbus + retak karena cangkang tipis, telur ditambah 3.000). 288 kata; teks VO ikut diperbarui. Menunggu persetujuan v3.
**21 Des:** cek "mudah dipahami semua orang" → v4 (v3 di NASKAH_v3_arsip.md): istilah game diterjemahkan ("jangan buru-buru"), masir = "kayak pasir halus", "Kenapa? Biar pori-porinya kebuka", "telur retak gampang busuk", senter di bawah gelas, angka pakai "butir/sebutir/seporsi", Broto "antre beli ayamnya". 303 kata (±112 dtk pada tempo VO user). Teks VO ikut diperbarui.
**21 Des:** cek logika → v5 (v4 di NASKAH_v4_arsip.md): telur dibalut harus dikerok dulu sebelum diterawang lalu dibalut lagi; kuning dilihat dengan merebus & membelah satu (bukan saat ember dibuka); telur retak dihancurkan utuh jadi saus (biar "nggak ada yang kebuang" benar); telur ditambah "pelan-pelan" sampai 3.000 (modal).
**21 Des:** dua kalimat dibuang atas perintah user ("Kayak di game… Jangan buru-buru." → "Jangan rush, farming dulu!"; "Yang mulus cepat laku." dihapus).
**21 Des:** user minta kata viral Gen Z → v6 (v5 di NASKAH_v5_arsip.md): "Skill issue" (retak), "Plot twist" (penemuan), "auto diantre", "no debat", "Cuan bersih!"; ejekan Pak Broto tetap bahasa bapak-bapak. Terkait [[gaya-naskah-jadi-gini]].
**21 Des:** nilai jujur v6 = 8,5/10 (91 untuk v2 terlalu murah hati); 3 perbaikan hook disetujui user → v7 (amplas masuk hook, ejekan "Jual HP buat ngamplas telur?", "Kenapa diamplas?") = 9/10, 311 kata.
**21 Des:** cek "jangan berbelit" → v8 (v7 di NASKAH_v7_arsip.md): "retak" (sebelum diperam, busuk, dibuang) dan "pecah" (saat direbus, jadi saus) dibedakan; urutan rintangan dirapikan (busuk → retak → sebab → cek senter → buang/balut lagi).
**21 Des:** v9 (v8 di NASKAH_v8_arsip.md): telur pertama dibelah di depan warung disaksikan orang; "dua ribu lebih" di VO; daftar adegan penutup nanti: Broto melongo lihat Raka memotret telur asin dengan HP baru. Nilai ±9,2/10, rubrik 87.
**21 Des:** pemeran disetujui; tokoh dibuat di `Jangan Rush/tokoh-rush.js` (raka, pak_broto), lembar `Jangan Rush/LEMBAR_TOKOH.jpg` menunggu persetujuan. Pustaka gaya-tokoh3d.js ditambah topi "pet", pernik "headset" & "kalungLuar". Bug pustaka: kancing pada baju luar buka:0 tergambar di punggung (belum diperbaiki di pustaka, dihindari dengan tanpa kancing).
**21 Des:** user minta VO full narator (ejekan Pak Broto ikut dibacakan narator); VO_JANGAN_RUSH_elevenlabs.txt kini satu bagian.
**21 Des:** VO masuk (mentah 128,4 dtk) → vo/susun.py tempo 1,12 → vo_susun.wav 113,55 dtk, kata.json, kata-rush.js. DAFTAR_ADEGAN.md v1 (50 adegan/57 potongan, templat baru) menunggu persetujuan. Whisper: "Kak", "dana garam", "oranya" perlu didengar user.
**21 Des:** PLAN_STILL.md v1 (57 potongan + daftar aset) menunggu persetujuan.
**21 Des:** aset & set dibuat: `Jangan Rush/properti-rush.js` (PropRush: telur bebek 6 varian, ember peram, senter+gelas, buku biru, HP case hijau, tulisan game, penjelas osmosis), `set-rush.js` (SetRush: teras, konter HP x-11, warung kopi seberang, warung jaga x11, pasar x34), lab `Lab.html`+`lab.js`; lembar `LEMBAR_ASET_SET.jpg` menunggu persetujuan. Catatan: geometri telur PropTelur tak punya UV (pakaiUV di properti-rush.js); di Gerak.diam arah 0 = hadap +Z, P = hadap -Z.
**21 Des:** adegan dibuat: `Jangan Rush/Jangan_Rush.html` + `adegan_rush.js` (64 potongan, waktu dikunci kata VO, audio-rush.m4a = VO saja, amplop-rush.js lip-sync Broto 5a–5b). cek-kamera lolos semua. Lembar `LEMBAR_STILL_1..4.jpg` menunggu persetujuan. Catatan teknis: J.arahL (gerak-jalan) MENORMALKAN vektor, jadi offset kecil jadi 1 m; pakai aL lokal. Rumah pustaka punya teras sendiri (dibuang di set-rush.js). Musik/SFX belum.

21 Des: perbaikan 5 titik lemah (13/41/42/46/34b) selesai, LEMBAR_STILL_1–4 dirender ulang, cek-kamera lolos. Musik+SFX jadi: buat-musik-rush.js (petik+kendang+chip 8-bit) & buat-audio-rush.py -> audio-rush.m4a (39 SFX, -15 LUFS, LRA 4,7, puncak -2,9 dBFS). VO saja dicadangkan di vo/audio-vo-saja.m4a. Berikutnya: render cek 720p (rekam-cek.js) hanya bila diperintah; rekam.js belum punya entri "rush".
21 Des: render cek 720p jadi (Jangan Rush/jangan_rush_cek.mp4, 118 dtk). Diperbaiki sesudah tonton: shot malam diberi filter kanvas brightness .7 di reset (exposure kerangka tak berpengaruh: tone mapping mati), lutut Raka tembus meja di 24 (Raka z -0.26), buah lapak tetangga disembunyikan di 42 (buahLapak). Nomor lembar: 42 = #54, 47 = #59. Menunggu perintah render final.

**21 Des (malam, render cek ke-4):** user mengeluh masih ada yang tembus & salah pegang HP. Akar: fungsi `tg()` menaruh PERGELANGAN di titik benda. Diganti cekam/cekamHP/cekamTelur/cekamGagang di adegan_rush.js. Menunggu tanggapan user atas jangan_rush_cek.mp4; final belum disuruh.

**21 Des: FINAL SELESAI** — jangan_rush_final.mp4 (1080p60, 113,55 dtk, −14 LUFS). Adegan senter 20–21 dibuat ulang (senter terbalik diperbaiki). Belum ada thumbnail, judul, deskripsi; belum ada kabar upload.

**22 Des:** thumbnail jadi: `Jangan Rush/thumbnail_jangan_rush_1080x1920.png` (pola Alpukat Gundul: "JUAL HP GAMING / BUAT NGAMPLAS TELUR?!", Raka amplas telur diperbesar 2,9x, Broto ngakak menunjuk, latar halaman cerah). Alat: `_thumb/pose.js` + `render-thumb.js <nama> pose-final.json` + `buat_thumb.py`. Judul/deskripsi belum.
