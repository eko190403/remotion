---
name: jalan-buntu
description: "19 Des: V1 final selesai; V2 dibuat ulang dengan tokoh baru, still diajukan, menunggu izin render cek"
metadata:
  type: project
---
User memilih ide "Jalan Buntu" 19 Des 2026 (Pak Gimin eks sopir pincang, Pak Kades, sopir truk). Naskah aktif: tes/Jalan Buntu/NASKAH_BERSIH.md (v5). Riwayat di bawah.

**Why:** dunia truk dekat dengan [[hasil-truk-amblas]], tapi taruhannya nyawa, bukan uang.
**How to apply:** render final (`rekam-cek.js ... --final`) hanya setelah user menyuruh. Jangan perlihatkan truk sebelum truk pengangkut datang (bocor jawaban).

19 Des (analisis matang atas permintaan user): NASKAH_v3_usulan.md = hook "nggak ada yang boleh lewat", surat tak dibaca (menutup lubang "kenapa nggak bilang?"), nasib anak-anak diselesaikan, kades membongkar karena ada motor amblas. Menunggu pilihan user v2/v3.

19 Des: ulasan luar memberi v3 8,5/10 (ekor melar, klue parkir yatim, pembuka kabur). NASKAH_v4_usulan.md menjawabnya: narator penjelas dibuang, istilah masuk isi surat, "rem blong" diucapkan Pak Gimin, parkir dilebur ke "Ada yang lewat? Diusir". Menunggu persetujuan user.

19 Des: ulasan luar v4 = 9/10; dua catatan penutur diterapkan di v5 (NASKAH_BERSIH.md). Teks VO: VO_JALAN_BUNTU_elevenlabs.txt; urutan rakit: URUTAN_RAKIT_JALAN_BUNTU.md. Hati Pak Kades berubah lewat gambar (surat di tangan -> di saku saat nyangkul).

19 Des: ulasan luar atas teks VO diterapkan: klip truk berhenti dipecah (32 klip), surat "Isinya cuma tiga kalimat", tag sad/warmly dibuang, kolom jeda di URUTAN_RAKIT (sumber: JEDA di buat-urutan.py; jeda 1,0 dtk sebelum "Truk itu" disengaja, jangan dipangkas saat susun).

19 Des: hook dipendekkan jadi "Bapak ini bikin jalan, tapi sengaja dibuntuin." ("nanjak" pindah ke beat kerikil); tag [excited] jadi [urgent]; jeda penutup 0,9. Jeda di tabel = jeda bersih: pangkas hening tiap klip dulu. Cold open "Mudah-mudahan..." ditolak (merusak jawaban & callback).

19 Des: teks VO DIKUNCI. Hook final: "Bapak ini bikin jalan, ujungnya sengaja dibuntuin." (ulasan luar versi sebelumnya 8,5/10). Berikut: rekaman user.

19 Des: ulasan luar bagian tengah 8/10. Klip surat/tanah & truk/anak sekolah dipecah (34 klip, kata tetap). Saat susun & audio: "Tebal." beri ketukan sendiri; SFX cangkul + kerikil di bawah beat kerikil; bel sekolah di jeda 0,5 dtk sebelum "Siang itu". Titik rawan geser: ±dtk 10-22 (narator terus), gambar wajib ganti kejadian di sana.

19 Des malam: VO user disusun, adegan + audio + render cek selesai (tes/Jalan Buntu/jalan_buntu_cek.mp4, 114,64 dtk). User diminta mendengar klip warga "Mau nanem batu, Pak?" (dtk 28) karena Whisper ragu.

19 Des: atas permintaan user, shot digabung 50 → 41 (rata-rata 2,8 dtk), terang 117 → 110, wajah sopir terlihat, efek aksi ditambah di dtk 49–74. Render cek baru jadi; menunggu tinjauan & perintah "render final".
**Pelajaran:** user ingin efek aksi (efek-aksi3d.js, debu, gerak lambat) dipakai di adegan tegang supaya makin seru.

19 Des: user minta tokoh yang gemetar/takut diberi garis getar di sisi badan + keringat dingin (efek-komik.js jenis "getar" & "dingin"); pakai juga di konten berikutnya saat tokoh ketakutan. Render cek diperbarui, masih menunggu "render final".

19 Des: user menyuruh render final; selesai: tes/Jalan Buntu/jalan_buntu_final.mp4 (1080p60, 114,64 dtk).

19 Des malam: user minta Jalan Buntu DIBUAT ULANG dengan ATURAN_KONTEN.md. Usulan: usulan awal (jual 2 sapi, uji drum, truk pembongkar selamat, "ikut nanem batu"); menunggu persetujuan. Video lama disimpan.

19 Des malam: naskah baru DISETUJUI, folder `tes/Jalan Buntu V2/` (NASKAH_BERSIH.md, VO_JALAN_BUNTU_V2_elevenlabs.txt): hook drum, kandang ayam, penutup papan "Jalan ini buntu. Sengaja." Menunggu rekaman VO user.

19 Des malam: naskah V2 direvisi beberapa kali (user: "kurang nyambung"): alur lurus dulu→sekarang, bos truk & tanah desa dibuang, lumpur bikin kerikil padat, FULL NARATOR tanpa dialog. Pelajaran: satu garis cerita, jangan bolak-balik waktu, jangan masukkan tokoh baru di akhir. Menunggu VO.

19 Des malam: user pilih istilah "escape ramp. Jalur penyelamat!", penjelasan pasir pantai, kata Gen Z (skip, plot twist, aura minus seribu). Teks VO final siap direkam.

19 Des malam: VO V2 masuk & tersusun (vo/vo_susun.wav 105,8 dtk, tempo 1,04, N1–N14). DAFTAR_ADEGAN.md v1 diajukan, menunggu persetujuan. "dia cangkul" terdengar mirip "biar cangkul" (dtk 60,7), user diminta mendengar.

19 Des malam: daftar adegan disetujui; 56 potongan V2 + audio (audio-jalan2.m4a) selesai dengan tokoh baru (gimin2, gimin_muda, kades2 di tokoh-jalan2.js; sopir bang_togar). PLAN_STILL.md & LEMBAR_STILL_1–3.jpg diajukan, menunggu izin render cek. Penyaring `saring(sh)` di adegan_jalan2.js otomatis menyembunyikan pohon/ban yang menghalangi kamera; layak dipakai ulang.

19 Des malam: still V2 disetujui, render cek selesai (tes/Jalan Buntu V2/jalan_buntu_v2_cek.mp4, 107,2 dtk); menunggu tinjauan & perintah render final.
