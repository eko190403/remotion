---
name: satu-file-render
description: Render = 1 file MP4 siap upload, standar 1080p 60 fps (jangan 2K/supersampling); tanpa versi ganda/file sementara
metadata:
  node_type: memory
  type: feedback
  originSessionId: bd05f644-fe9f-4cd4-9dd7-2ae4bcb19661
  modified: 2026-12-16T16:56:11.552Z
---

Setiap render menghasilkan satu file MP4 final saja, langsung siap upload. Jangan membuat salinan lain (mis. versi _7mbps terpisah) dan jangan meninggalkan file sementara seperti `_ln.mp4`.

**Why:** User bingung melihat 3 file berbeda nama untuk video yang sama (2026-11-28, Ember Bocor) dan minta "lain kali buat 1 aja".

**How to apply:** rekam.js encode langsung lalu menghapus file `_ln`. Bitrate bukan angka mati (dilonggarkan 16 Des 2026): ±7 Mbps untuk 30 fps, ±12 Mbps bila 60 fps (saran YouTube 1080p60). Lihat [[render-tunggu-perintah]].

**Standar render (17 Des 2026, keputusan user): 1080p 60 fps — "60fps 1080 aja udah bagus".** Jangan render 1440p/2K atau supersampling 4× lagi: terlalu lama (±2 jam per 2 menit) dan tidak perlu. Entri rekam.js: `hd: { fps: 60, skala: 2, keluar: [1080, 1920], crf: 17, maxrate: "12M", jpeg: 95 }`. rekam.js kini menulis ke `<nama>_proses.mp4` lalu mengganti nama di akhir, jadi render yang dibatalkan tidak merusak MP4 final lama.
