---
name: cek-tangan-tembus
description: tangan menembus kepala harus dicek otomatis (cek-kamera.js kini menguji geometri tangan vs bola kepala) + teliti lembar cuplikan
metadata:
  type: feedback
---
17 Des: user menemukan tangan Kusno menembus kepala (lap keringat) yang sebenarnya sudah tampak di lembar cuplikan A05 tapi terlewat oleh Claude.

**Why:** lembar kecil (±300 px/frame, 1 frame/shot) dan pengecekan hanya fokus wajah/bingkai; tokoh berkepala besar berlengan pendek tak bisa menjangkau dahi, IK berhenti di dagu → tembus.
**How to apply:** kerangka-adegan.js cek() kini punya pemeriksaan #3 "tangan X menembus kepala" (lengan bawah, pergelangan, ujung jari vs bola kepala semua tokoh, ambang 10% jari-jari). Selalu jalankan `node cek-kamera.js <html> <Anim> 6` sebelum minta persetujuan. Gestur dekat kepala (lap dahi, garuk) untuk tokoh kepala besar: pakai target di depan kepala / ganti gestur yang terjangkau. Pemeriksaan belum mencakup tangan menembus badan/properti — tetap cek visual. Terkait [[logika-fisik-adegan]], [[pose-tangan-benar]].

**21 Des 2026:** cek-kamera.js saja TIDAK cukup (hanya tangan-kepala). Pakai juga `cek-tembus.js` (badan di dalam meja/benda) dan `cek-jangkau.js` (lengan tak sampai ke benda) dari folder Jangan Rush, lalu lihat tiap shot ukuran besar. **Why:** user dua kali menemukan tembusan setelah saya bilang beres. **How to apply:** jalankan sebelum render cek; jangan bilang beres dari gambar kecil.

**22 Des 2026 (Lebah Melon):** cek-tembus.js lama hanya menguji titik sendi → meja yang memotong pinggang, kaki terbenam lantai tebal, tangki menembus punggung lolos. Pakai `NODE_PATH=../node_modules node ../cek-tembus-rapat.js <html> <Anim> 4 2 i/4` (tes/, menguji verteks permukaan tubuh). Catatan: kedalaman mentok di setengah tebal benda (angka tak turun ≠ tak membaik); kotak membulat (jok motor) = positif palsu, cek visual; sisa ≤2,5 cm di tangan penggenggam wajar. Saat menaruh tokoh, cek dulu ukuran benda set (lantai tebal, bedengan, meja, kotak) — jangan berdiri di y 0 di atas lantai 12 cm.
