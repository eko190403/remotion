---
name: ketuk-ember
description: "17 Des: Ketuk Ember diupload 08:38; 32 rb/13,5 jam, tetap nonton 80,7%, suka 2,3%, tapi melandai sejak jam ke-6"
metadata:
  node_type: memory
  type: project
  originSessionId: cb9e667d-d727-4c77-ab57-dfac7c602bba
  modified: 2026-12-16T12:16:52.041Z
---

16 Des 2026: user minta bedah 1 referensi terbaik (Pohon Mangga @jadi_gini_ya 18,1 jt, bedah di tes/BEDAH_POHON_MANGGA.md) lalu modifikasi → "Ketuk Ember" (lele tetangga dilatih bunyi, banjir memindahkan). Naskah v3 9/10, PRA-PRODUKSI.md selesai. Target user: konten ini paling sempurna dari semua konten sebelumnya ([[aset-sempurna]]).

Lab Aset selesai 16 Des (Ketuk Ember/Lab_Aset.html, 24 kartu, lembar akhir _cuplik/LAB_ASET_A.jpg & _B.jpg): kolam 3 wujud, banjir+busa, kali, lele (lele3d.js, juga ikan laut), rumah rapi (SetKampung.rapi), alam latar rapi, gubuk bambu Dia, karung pelet/ember pelet/serok/galon (properti-lele.js), bebek (Hewan.bebek di hewan3d.js), motor galon, set teluk (set-teluk.js), 3 tokoh baru.

Lab Gerak 16 Des (Ketuk Ember/Lab_Gerak.html + lab-gerak.js, gerak di gerak-ember.js, lembar _cuplik/LAB_GERAK_A/B.jpg). Pelajaran: Gerak.diam/gestur tak menyalakan root.visible; bebek wajib tAwal; pass tinta sinematik.js kini menghormati clippingPlanes (intip jendela); tempat jongkok Dia = tanah gundul T.tempatDia tanpa rumput; air kolam tak menerima bayangan. Lele dirombak (ramping, gelap, sirip punggung, mulut menganga, kepala mendongak); kolam kasar (roughness 0.3, ckasar 0.34) agar tak ada kotak kilau, banjir/kali tetap ckasar 0.1.

VO 16 Des: user beri 1 file ElevenLabs v3 berurutan per karakter (narator → Sarmin → galon, 1 suara). Disusun ke urutan cerita oleh Ketuk Ember/vo/susun.py → vo_susun.wav 116,9 dtk (−17 LUFS), kata.json, potongan.json; nada Sarmin −1,5 st, galon +1 st (rubberband). Daftar shot PRA-PRODUKSI.md sudah diwaktu ulang ke VO.

**Why:** user ingin meniru struktur video jutaan ketukan demi ketukan, dengan kualitas visual tanpa cacat.
**How to apply:** berikut Lab Gerak (13 gerak di PRA-PRODUKSI.md), minta persetujuan tiap tahap ([[alur-matang]]); VO direkam user dari naskah_elevenlabs.txt; jangan render MP4 tanpa perintah ([[render-tunggu-perintah]]).

16 Des (adegan): Ketuk_Ember.html + adegan_ketuk.js disusun (48 shot, DUR 117,5, VO vo/vo_susun.wav), lolos cek-kamera. Lembar still _cuplik/ADEGAN_1..4.jpg menunggu persetujuan user. Pelajaran: shot malam berurutan butuh luncur:false (luncur lewat jauh = tokoh keluar bingkai); banjir mendung terbaca air hanya dengan gerimis (hujan 0.35) + material banjir lebih terang; tanah gundul tambahan di T.tempatDia2/3; berikut setelah setuju: musik + SFX.
16 Des (audio): user setuju adegan. buat-audio-ketuk.js -> audio-ketuk.m4a (−15 LUFS, musik ±9 dB di bawah VO, 78 SFX, ketukan ember disintesis _sfx/ember.wav). Ketuk_Ember.html memutar audio-ketuk.m4a. Sisa: render MP4 hanya bila user menyuruh (cek-hook.py & tonton.js setelah render).
16 Des (bug tembus, laporan user): diperbaiki pot teras menembus sarung (pot dipindah di adegan), garuk tembus kepala (gerak-tambahan3d lok 1,08R), kaki tembus motor matic (duduk x −0,2, kakiMaju .34, kakiY .43, kakiZ .21, lututZ .7: kaki tokoh pendek, lutut harus di depan bodi x>−0,08), lengan tembus badan saat tabur (ember di depan perut, kutub siku depan), ember biru tembus paha (berdiriEmber pv bahuX+0,17). Kamera shot 09 & 29b diubah. Pelajaran: cek-tembus berbasis kotak — tiap temuan wajib dilihat dari sudut lain; satu sudut kamera bisa menyembunyikan tembus.
16 Des (upgrade, disetujui user "ya lakukan"): lele3d.js dirombak — susunan bunga matahari (slot per ikan, kepala ke pelet, tak tumpuk), skala 1,05 (gendut ×1,22), warna zaitun + perut terang, kumis pendek tebal menjuntai, sirip dada kecil; shot 02 & 08 n 26. Pose diam ALAMI jadi default di pustaka gerak3d.js (contrapposto, siku menekuk, telapak setengah buka; o.alami=false = lama; o.tumpu "R"). Cadangan lama di Ketuk Ember/arsip_v2.1/. Usulan berikut (belum dikerjakan): tangan lebih berjari, betis/lutut kaki, wajah tokoh lebih khas.
16 Des (upgrade tokoh, perintah user): rig3d.js — jari default lebih panjang & ramping; kaki alami default (lutut menyempit, betis menggembung, pergelangan ramping, tempurung lutut bila betis kulit; U.kakiAlami=false = lama). tokoh-seri3d.js warga() opsi baru wajah {pipi, gelambir, dagu, tulangPipi, hidung[]}: tonjolan gauss halus pada bola kepala + tempelan mulut (bola tempel terlihat benjolan — jangan dipakai). Sarmin pipi+gelambir+hidung besar, Dia dagu 1.5, galon tulangPipi 1.5+hidung mancung. Lembar: _cuplik/LAB_TOKOH_UPGRADE.jpg. Cadangan di arsip_v2.1/.
17 Des: render super-HD 1440p60 sempat jadi lalu tertimpa render ulang yang dibatalkan user (kali sudah diperbaiki: rumah ke-4 digeser, kali diperpanjang ke z −170, S.bersihKali). File MP4 belum ada — render ulang 1080p60 menunggu perintah user. Thumbnail: thumbnail_ketuk_ember_1080x1920.jpg (buat-thumbnail.py).

17 Des 08:31: render ulang 1080p60 jadi → Ketuk Ember/ketuk_ember_shorts.mp4 (117,5 dtk, −14 LUFS, 48 shot rata 2,45 dtk, VO 2,34 kata/dtk). Strip hook Ketuk Ember/_cuplik/HOOK_STRIP.jpg vs Lampu Botol & Truk: setara; tonton di _tonton/ketuk_ember_final. Berikut: upload & catat views/retensi.

**Hasil upload (17 Des 08:38, dilaporkan user 17 Des ±22:08, ±13,5 jam):** judul "Kenapa Ada Orang yang Rajin Nga…", thumbnail "LELE TETANGGA DIKASIH MAKAN?!". 32,0 rb tayangan (biasanya 1,1–5,4 rb; 21,8 rb pada jam ke-5), tak dilewati 17,1 rb, tetap menonton 80,7%, rata-rata tonton 1:36 dari 1:58 (±81%), suka 721 (±2,3%, rasio terbaik channel), berbagi 3, subscriber +50, Feed Shorts 98%. Grafik melandai sejak ±jam ke-6: tayangan 60 menit hanya 717 (Lampu Botol jam ke-21 masih ±4,8 rb/jam). Grafik retensi belum siap (±2 hari) — minta screenshot "Momen penting retensi" untuk cari titik geser.
