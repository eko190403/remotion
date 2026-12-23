---
name: mulut-ikut-vo
description: Mulut & ekspresi wajib cocok VO — pakai lipsinkron3d.js + amplop VO, ekspresi sesuai isi kalimat
metadata:
  type: feedback
---

User (7 Des 2026): "ekspresi muka mulut ga sesuai sama VO atau cerita".

**Why:** mulut asal buka-tutup (st.bicara) tidak cocok suara; st.bicara juga tak di-reset kerangka sehingga mulut bisa terus bergerak di shot lain.
**How to apply:** tiap konten: `node amplop-vo.js` → amplop, baris dialog dari kata.json, `Lipsinkron.buat` → `k.st.visem` per frame untuk penutur saja; tokoh lain mulut diam. Ekspresi dipilih sesuai emosi kalimat (mengejek = licik, haru = senang lembut, dll.). Terkait [[kamera-wajah-bicara]].
