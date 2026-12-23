---
name: nol-kill
description: "20 Des 2026: konten Mobile Legends plesetan (backdoor, Ucup nol kill); naskah, VO, daftar adegan disetujui; plan still + aset arena disetujui; aset panggung disetujui; uji gerak disetujui; 51 adegan tersusun, still menunggu persetujuan"
metadata:
  type: project
---
Naskah: tes/Nol Kill/NASKAH_BERSIH.md. User memilih ide ini dan menyetujui perubahan Jaka (pengejek yang akhirnya berkorban); v2 ditolak (putus-putus, lompat); v6 disambung sebab-akibat + perbaikan hook, taruhan, dan lubang logika, menunggu persetujuan.

**Why:** user ingin memanfaatkan fans besar dan rivalitas setelah [[kiper-diam]] meledak.
**How to apply:** wajib plesetan (Mobil Lejen, RRKuy vs EVOSS), aturan game harus dipahami orang awam. Usulan Claude yang belum dijawab user: ide bola "Tiduran" tayang lebih dulu.
Hadiah kambing ditolak user ("yang masuk akal aja"), diganti uang dua juta; penutup: "Cup, nol lu ternyata ada enam!"
Ide user: Ucup cosplay hero Sun (tukang push) → dibuat "Raja Kera" versi sendiri dari Sun Wukong, bukan desain Moonton; puncak pakai jurus kembaran.
Role (usulan Claude 20 Des): Ucup fighter, Jaka MM, 3 teman tank/mage/assassin, kapten RRKuy assassin; hanya lewat gambar.
**20 Des:** user mengunci naskah v6; teks VO = VO_NOL_KILL_elevenlabs.txt, urutan = URUTAN_RAKIT_NOL_KILL.md. Langkah berikut: daftar adegan setelah VO masuk. Fakta "recall batal kalau kena serang" belum bersumber, user diminta cek di game.
**20 Des (koreksi):** user minta NARATOR SEMUA (termasuk dialog); teks VO sekarang VO_NOL_KILL_narator_elevenlabs.txt, versi 4 suara diarsipkan.
**20 Des (durasi):** user bilang maksimal 2 menit, penonton biasanya bertahan sampai ±1:30; v7 dipadatkan, VO = VO_NOL_KILL_v7_elevenlabs.txt.
**v8:** aturan "menang = hancurkan markas" ditahan sampai Jaka sadar (v7 membocorkannya di ±dtk 20); VO = VO_NOL_KILL_v8_elevenlabs.txt.
**20 Des:** user mengirim ulang template daftar adegan; DAFTAR_ADEGAN.md v1 dibuat dari naskah v8 (buat-daftar-adegan.py, waktu perkiraan), menunggu persetujuan + rekaman VO.
**20 Des 16:48:** VO user masuk (satu narator, lengkap); disusun vo/susun.py tempo 1,12 → vo/vo_susun.wav 106,3 dtk, kata-nol.js. Daftar adegan v2 terkunci ke VO (51 adegan), menunggu persetujuan; lalu plan still + aset arena.
**20 Des 17:00:** user MENYETUJUI VO + daftar adegan v2, dan setuju arena/hero terasa seperti ML asal desain sendiri (bukan menara gaya kampung). Dibuat: aset-arena.js, set-arena.js, hero-nol.js, PLAN_STILL.md, LEMBAR_ARENA/HERO_EVOSS/HERO_RRKUY.jpg; menunggu persetujuan user. Berikutnya aset panggung, lalu adegan.
**20 Des 17:15:** user MENYETUJUI plan still + aset arena/hero. Aset panggung dibuat: aset-panggung.js, set-panggung.js, layar-hp.js (foto-layar.js), LabPanggung.html, LEMBAR_PANGGUNG.jpg; menunggu persetujuan. Perubahan usulan Claude: nol dari jari tak terbaca → karton nol. Berikutnya: cek gerak, lalu adegan.
**20 Des 17:25:** user MENYETUJUI aset panggung + karton nol. Uji gerak dibuat: gerak-nol.js (GN.*), LabGerak.html (arena + panggung satu halaman), LEMBAR_GERAK_ARENA.jpg & LEMBAR_GERAK_PANGGUNG.jpg; menunggu persetujuan. Berikutnya: susun 51 adegan.
**20 Des 17:45:** user MENYETUJUI uji gerak dan MEMASTIKAN recall batal kalau kena serangan. 51 adegan disusun jadi 69 potongan: Nol_Kill.html (window.NolKill), bantu-nol.js, adegan_nol_1..3.js, amplop-nol.js; LEMBAR_STILL_1..5.jpg menunggu persetujuan. Berikutnya musik + SFX, lalu render cek hanya bila disuruh.

**Status 20 Des (malam):** 51 adegan DISETUJUI. Atas permintaan user: ditambah minion (menara hanya bisa di-push bila ada minion), tembakan menara, spanduk + suara penyiar gaya "Double Kill" (buatan sendiri dari TTS Windows David, BUKAN rekaman ML karena hak cipta; lisensi suara untuk video publik belum dicek, bisa diganti rekaman user). Audio: `buat-audio-nol.py` + `buat-musik-nol.js` → `audio-nol.m4a` sudah terpasang, menunggu persetujuan user. Belum render.

**Audio disetujui 20 Des; render cek 720p jadi** (`nol_kill_cek_v2.mp4`), menunggu tinjauan user. rekam-cek.js menaikkan ke -14 LUFS + limiter 0,7 (meredam ledakan) → setelah render (juga `--final`) pasang ulang `audio-nol.m4a` dengan `ffmpeg -c copy`.

**V3 20 Des:** user minta penyiar (double/triple kill, turret, victory) benar-benar terdengar + pembuka loading "Welcome to Mobil Lejen" sebagai hook. Dibuat: `pembuka-nol.js` (2,6 dtk), `waktu-nol.json`+`waktu-nol.js` (jeda; ubah dua-duanya), `jeda-nol.js` → **render pakai `NolFinal`, durasi 118.15**, bukan `NolKill`. Penyiar kini Kokoro TTS (Apache 2.0; `_sfx/buat-penyiar.py`), bukan suara Windows. Hasil: `nol_kill_cek_v4.mp4` (v3 bisu 11 dtk di akhir, sudah diperbaiki).
**Why:** penyiar yang menumpuk VO tak terdengar; harus diberi jeda sendiri (narasi berhenti, gerak melambat).

**RENDER FINAL SELESAI 20 Des:** `nol_kill_final.mp4` 1080p60, 118 dtk, disetujui user (v4). Belum ada kabar upload; judul/deskripsi/thumbnail belum dibuat.

**21 Des:** thumbnail dibuat: `Nol Kill/thumbnail_nol_kill_1080x1920.jpg` (still bersih NolKill t=6 lewat ../cuplik-bersih.js, skrip `_thumb/buat_thumb.py`): Jaka marah + Ucup santai, label "9 KILL"/"0 KILL", judul "KILL-NYA NOL / TAPI MENANG?!". Menunggu tanggapan user; judul/deskripsi belum.
**21 Des:** judul/deskripsi/tag di `Nol Kill/JUDUL_UPLOAD.md` (usulan: "Nol Kill di Final, Malah Menang Rp2 Juta"), menunggu pilihan user.

**22 Des:** sudah diupload, 105 rb YT (terlaris ke-3 channel).
