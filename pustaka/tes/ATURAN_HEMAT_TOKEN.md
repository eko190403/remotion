# Aturan Hemat Token

## Gaya jawaban
- Keluarkan hasil saja. Tanpa pembuka, penutup, ringkasan ulang, atau penjelasan yang tidak diminta.
- Jangan mengulang isi permintaan.
- Bila instruksi kurang jelas, ambil asumsi paling masuk akal dan tulis dalam satu baris. Jangan bertanya panjang.

## Kerja dua tahap
1. **Ide**: satu baris per ide (`hook | pemicu | twist`). Jangan tulis naskah penuh.
2. **Naskah**: kembangkan hanya ide yang dipilih.

## Format output
- Naskah episode ditulis dalam format teks ringkas, bukan JSON. Parser lokal yang mengubahnya.
- Nama properti, kurung, dan nilai default tidak ditulis ulang.
- Metadata (judul, deskripsi, hashtag) satu blok pendek.

## Batch
- Bila diminta banyak episode, kerjakan dalam satu respons. Jangan dipecah per episode.
- Jangan mengulang aturan atau konteks di tiap episode.

## File dan kode
- Baca hanya file yang disebut. Jangan menelusuri seluruh proyek.
- Jangan membaca ulang file yang sudah dibaca dalam sesi yang sama.
- Edit bagian yang berubah saja. Jangan menulis ulang seluruh file.
- Jangan menulis kode animasi baru per episode. Pakai komponen yang sudah ada.
- Jangan menjalankan render. Render dilakukan lokal oleh pengguna.

## Validasi
- Validasi dilakukan skrip lokal, bukan oleh Claude.
- Bila diberi daftar error, perbaiki hanya baris yang salah dan tampilkan baris itu saja.

## Cek visual
- Hanya bila diminta, maksimal 3-4 frame kunci.
- Episode rutin tidak dicek visual.

## Hindari pengulangan
- Daftar twist yang sudah dipakai disimpan di `twist_terpakai.md`. Baca file itu saat membuat batch baru, bukan naskah lama.
- Catat twist baru ke file itu dalam satu baris per twist.

## Pembagian model (bila pakai API)
- Naskah dan twist: Sonnet.
- Judul, deskripsi, hashtag, dan format ulang: Haiku.
- Aktifkan prompt caching untuk file aturan agar tidak dihitung penuh tiap panggilan.
