---
name: vo-ekspresi
description: "10 Des — VO kita terlalu lambat (2,0 vs 2,3–3,1 kata/dtk), banyak jeda, bisikan, ujung naik; aturan teks ElevenLabs + uji ukur-vo.py di VO_EKSPRESI.md"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 7ef1fa44-862d-443c-85d9-0d60b8405516
  modified: 2026-12-10T11:40:12.639Z
---

User (10 Des 2026): "cara VO pembaca ekspresi itu juga penting, coba pelajari". Hasil ukur 15 rekaman (ukur-vo.py, GPU) ada di `pedoman-video/pustaka/tes/VO_EKSPRESI.md`.

**Why:** rentang nada VO kita sama dengan referensi, jadi suaranya tidak datar. Yang berbeda: tempo 2,0 vs 2,3–3,1 kata/dtk, 5–8 jeda di atas 0,5 dtk (referensi 0–1), keras-pelan melompat 5–7 dB karena tag [whispers]/[pause], dan ujung kalimat narator sering naik. Ekspresi referensi dibawa oleh kontras tempo: narasi cepat, sengatan lambat.

**How to apply:**
- naskah_elevenlabs ditulis per paragraf beat, maks 5 tag, tanpa whisper/pause untuk narator; Speed 1,10–1,15, Stability Natural.
- Setiap VO baru diuji `python ukur-vo.py <nama> <file>` di folder tes, lalu dicocokkan dengan targetnya.
- `ukur-vo.py` butuh pip nvidia-cublas-cu12 + nvidia-cudnn-cu12 (sudah terpasang di .venv-1).
- Terkait [[naskah-penasaran]], [[audio-acuan-dasiman]].
