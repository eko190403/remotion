---
name: tonton-video
description: Menilai MP4 (milik sendiri/referensi) wajib lewat tonton.js — Claude tak bisa menonton video langsung
metadata:
  node_type: memory
  type: feedback
  originSessionId: 23c8186c-af5e-4719-8111-a02166859376
  modified: 2026-12-14T07:38:00.429Z
---

Claude hanya bisa membaca teks & gambar diam, jadi tiap menilai MP4 jalankan `node tonton.js "<video>" --kata` (di pustaka/tes, dibuat 14 Des 2026). Hasil `_tonton/<nama>/`: lembar per 10 dtk (cuplikan 2/dtk + gelombang + spektrum), garis_waktu.png (gerak, LUFS, potongan, statis, hening, kata), laporan.md.

**Why:** user bertanya kenapa Claude tak bisa menonton langsung; disepakati alat ini sebagai pengganti terdekat. Rasa "bosan/lucu" tetap diputuskan user & data retensi.

**How to apply:** sebelum memberi nilai MP4 atau membandingkan dengan referensi, jalankan tonton.js dan baca lembar + garis waktu; sebut batasnya dengan jujur. Patokan: Lampu Botol (terlaris, lihat [[hasil-lampu-botol]]) = 42 shot/80 dtk, rata-rata 1,9 dtk/shot, 1,97 kata/dtk, −13,9 LUFS, tanpa momen statis.
