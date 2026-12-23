---
name: pose-tangan-benar
description: "Tangan memegang benda wajib pakai genggamBatang/TanganX.telapak (orientasi telapak), bukan IK polos; kaki tokoh berrok duduk diletakkan di bibir rok"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 036b2278-0845-4092-8c03-1f7b39ed851c
  modified: 2026-12-09T01:04:04.199Z
---

User (7 Des 2026, Lab Lampu Botol) mengeluh "tangan selalu salah pose megang" dan sepatu Mak Ijah menembus rok.

**Why:** IK polos (`k.ik` + bentuk "genggam") hanya memindah pergelangan; telapak & jari tak menghadap benda → terlihat mengepal di samping benda, telapak terbalik.
**How to apply:**
- Batang/gagang/botol/HP: `k.genggamBatang(s, pusatBatang, sumbuBatang, arahTelapakKeBatang, pole)` lalu benda ditaruh di titik itu (benda ikut tangan, bukan tangan mengejar benda).
- Jumput (jarum, benang, tuas), telapak rata (kain, atap, menepuk bahu), menyangga dari bawah: `TanganX.telapak(k, s, pergelangan, normalTelapak, arahJari, pole)` dengan pergelangan = ujungJari − arahJari×0,07.
- Offset dalam ruang tokoh: jangan pakai vektor yang dinormalisasi untuk posisi.
- Mak Ijah (rok) duduk: kubah rok menyentuh lantai di (rAtas+0,25)×1,35 depan pinggul; kaki/pedal ditaruh di sana agar hanya ujung sepatu tampak.
- 9 Des (Ban Kempes): arah jari harus kira-kira segaris lengan bawah, kalau tidak pergelangan "bengkok". Tangan di pinggang = kepalan di sisi pinggul searah lengan bawah (bukan jari lurus ke bawah); garuk kepala = telapak di sisi kepala; pencet pentil = jari ke ban, telapak ke bawah. Setelah memperbaiki satu pose, cek SEMUA shot tokoh itu (lembar still), jangan cuma satu.
- 16 Des (Lempar Koin, keluhan user: sendok ke hidung, tangan tembus nasi, kaki tembus kursi, HP aneh):
  - Alat makan diarahkan lewat UJUNG benda (cekungan sendok `sendok.localToWorld(0,-0.105,0)`), bukan pergelangan; koreksi target tangan berulang sampai ujungnya tepat.
  - Cek offset titik yang dikirim ke fungsi gerak (piringP sudah +0,03).
  - Piring jangan terlalu dekat perut, karena `dorongKeluar` rig mendorong tangan keluar dari badan.
  - Tokoh chibi (lutut ±0,35 m) duduk di kursi tinggi 0,31 (bukan 0,45) dengan meja 0,55; kalau tidak, paha miring dan menembus dudukan.
  - HP: tegak miring ±45° (antara menghadap wajah dan tegak), dipegang di telapak dengan jari di belakang dan pergelangan di bawah HP. Jangan arahkan layar lurus ke wajah, karena HP jadi rebah datar.
- Selalu cuplik close-up tangan sebelum minta persetujuan. Contoh kode: `pustaka/tes/Lampu Botol/gerak-lampu.js` (telapak, genggam, jepitJarum, jumputBenang, kakiPedal). Terkait [[alur-matang]].

22 Des (Lebah Melon): benda lebar (buku terbuka 36 cm) jangan dipeluk dengan tangan di depan — lengan bawah menembus; pegang di tepinya. Pena: mata di kertas, batang miring atas-belakang, dijepit jari; cek jarak genggam→pena (GH.tulis jarak 0,6 terlalu jauh utk tokoh lengan pendek).
