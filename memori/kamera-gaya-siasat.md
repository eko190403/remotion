---
name: kamera-gaya-siasat
description: Kamera wajib meniru gaya shot @siasat3d — eye-level frontal, lensa ±50mm, medium/full shot, push-in pelan
metadata:
  type: feedback
---
User (7 Des 2026): "kamera jelek, ikutin aja seperti shot teman saya" (@siasat3d). Tata bahasa yang dipelajari:
- Eye-level & frontal: tokoh menghadap kamera, di tengah, latar sejajar frame; garis vertikal tetap tegak.
- Lensa ±45–55mm (tanpa distorsi lebar); medium/full shot dengan ruang atas kepala; dua tokoh berdampingan.
- Master angle dipakai berulang; kamera diam atau push-in pelan; potongan 2–6 dtk.
- Insert benda frontal; penjelasan pakai diagram berlabel di atas.

**Why:** shot sudut miring/lebar/terlalu dekat terasa jelek bagi user; gaya siasat rapi & mudah dibaca.
**How to apply:** pakai `K.potret(tokoh, "sedang"|"penuh", {sudut, naik, skala, dengan})` dan `K.frontal(target, {tinggi, yaw, naik, mm})` dari kerangka-adegan.js. Tokoh berkepala besar (Darto) jangan "dekat" — pakai "sedang". Jika benda (mesin dll.) menutupi wajah, naikkan `naik` 0.2–0.25 dan putar `sudut` ±0.5. Tetap patuhi [[kamera-wajah-bicara]], [[sudut-kamera-emosi]].
