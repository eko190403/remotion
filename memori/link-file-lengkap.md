---
name: link-file-lengkap
description: link file ke user wajib path lengkap dari root workspace + nama file unik per konten; 17 Des link salah bikin user merekam VO naskah Ketuk Ember
metadata:
  type: feedback
---

17 Des 2026: Claude memberi link relatif `naskah_elevenlabs_per_karakter.txt` untuk Telur Ngambang. Link terbuka ke file bernama sama di Ketuk Ember, dan user merekam VO yang salah sehingga kuota ElevenLabs terbuang.

**Why:** kuota VO user berbayar, dan nama file yang sama di banyak folder konten membuat link relatif menyesatkan.
**How to apply:** setiap link file untuk user ditulis dengan path lengkap dari root workspace (remotion/pedoman-video/pustaka/tes/<Konten>/...). File naskah VO diberi nama unik per konten, misalnya VO_TELUR_NGAMBANG_elevenlabs.txt, dan baris pertamanya menyebut judul konten.
