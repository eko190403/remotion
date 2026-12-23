# Cara membuat video baru dari template

Template ada di `D:\remotion\OpenMontage\remotion-composer\projects\_template`.

## Langkah

1. **Salin folder template** dan beri nama sesuai video, misalnya `projects/video-baru`. Ganti `scene.config.ts` isinya saja. Jangan edit `Template.tsx` untuk setiap video.
2. **Isi `scene.config.ts`:**
   - `durationSec`: panjang adegan dalam detik.
   - `shots`: titik kamera (zoom dan geser) pada detik tertentu. Kamera selalu bergerak walau ada titik yang sama.
   - `characters`: daftar karakter. `tipe` memilih bentuk badan (`utama` atau `kedua`). `expr` memilih ekspresi wajah. `from` dan `to` mengatur kapan karakter muncul.
   - `captions`: satu sampai dua kata per baris, dengan waktu mulai dan selesai.
3. **Render still** untuk cek cepat:
   ```bash
   npx remotion still projects/video-baru/index.tsx Template out.png --frame=150 --scale=0.5
   ```
4. **Render draf MP4:**
   ```bash
   npx remotion render projects/video-baru/index.tsx Template out.mp4 --concurrency=2
   ```
5. **Cek dengan `PEDOMAN.md`** (bagian 7) sebelum kirim ke pemilik.

## Yang sudah otomatis

- Kaki menapak di garis lantai `groundY`, dengan bayangan kontak.
- Caption tampil kata demi kata, tebal, bergaris tepi, di tengah-bawah.
- Kamera tidak pernah diam, ada gerak halus walaupun antar shot diam.

## Yang belum otomatis

- Latar: saat ini hanya ruangan datar. Latar foto atau 3D perlu dibuat terpisah.
- Ekspresi dan pose: hanya contoh dasar. Pustaka lengkap ada di folder `pustaka`.
- Audio: voice-over dan SFX ditambahkan setelah timing caption sudah jadi.

## Pengecek framing otomatis (karakter terpotong di pinggir layar)

Jalankan sebelum mengirim still atau render, dari folder `D:\remotion\OpenMontage\remotion-composer`:

```bash
python projects/_pustaka/periksa_framing.py projects/<nama-video>/index.tsx <IdKomposisi>
```

- Merender cepat dalam ukuran kecil (video 1 menit ≈ 1,5 menit), lalu mencetak daftar detik
  saat karakter terpotong separuh di pinggir kiri/kanan atau kepalanya terpotong di atas.
- Laporan juga disimpan ke `projects/<nama-video>/periksa-framing.txt`.
- Lebih teliti (menangkap gerakan kamera yang sangat singkat): tambahkan `--step 2 --min 0.2`.
- Hanya memeriksa karakter yang dipasang dengan komponen `<Karakter>` dari `projects/_pustaka/Karakter.tsx`.
  Template lama (`_template`) masih memakai figur lama, jadi perlu diganti ke `<Karakter>` dulu.
