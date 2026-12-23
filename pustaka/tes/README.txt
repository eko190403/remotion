Render Kapal Bajak Laut 3D ke MP4 fullscreen 16:9 (1920x1080, 30fps).

Jalankan dari folder ini:
  npm install
  npx playwright install chromium
  node render.js 1
  node render.js 4
  node render.js 5

Hasil Episode 1:
  kapal_bajak_laut_episode1_fullscreen.mp4

Hasil Episode 4:
  kapal_bajak_laut_episode4_fullscreen.mp4

Hasil Episode 5:
  kapal_bajak_laut_episode5_fullscreen.mp4

Renderer memakai scene dan efek asli dari Kapal Bajak Laut 3D.html, episode4-visual.js,
episode5-visual.js, aset-3d.js, karakter-rig.js, logo Arsip Samudra, SFX Web Audio,
dan timeline episode yang dipilih. Subtitle karaoke maksimal dua kata dengan kata aktif di-highlight;
teks caption diambil dari timeline episode, bukan transkripsi verbatim.
Renderer memakai cache Chromium lokal di node_modules jika tersedia.

Episode 4 memakai vo_narator_ep4.mp3. Episode 5 memakai vo_story_pembuka.mp3,
disambung vo_story.mp3, dengan vo_karakter.mp3 mulai pada detik 30. Buka halaman
melalui ?episode=5; halaman tanpa parameter tetap memakai Episode 4.
Render Episode 5 berdurasi 74 detik agar seluruh VO terdengar; visual memakai
timeline 60 detik dan menahan shot penutup hingga audio selesai. Audio gabungan
dibuat sementara di _build agar file sumber tetap tidak berubah.

Episode 1 tetap memakai Kapal_Bajak_Laut_3D_Episode1.html sebagai halaman utama.
CSS dan blok JavaScript dipisah ke file episode1.css, episode1-engine.js,
episode1-karakter-rig.js, episode1-mode.js, dan episode1-player.js. Modul bersama
aset-3d.js, kapal-dagang-ep1.js, episode1-visual.js, dan animasi_ep1.js dimuat
berurutan oleh halaman HTML tersebut.

== SISTEM ADEGAN (sejak 2 Des 2026, wajib untuk konten baru) ==
1. kerangka-adegan.js  : kerangka bersama (renderer, kamera, subtitle, judul, label pil, kartu label, grade, efek, pemutar).
   File konten cukup: const K = Kerangka.buat(); bangun set & tokoh (K.tk), daftar SHOT, lalu K.mulai({...}). Contoh: Gorengan Gratis/gorengan.js.
   Pasang di HTML setelah efek-komik.js, sebelum file adegan.
2. cek-kamera.js       : node cek-kamera.js "<Folder>/<file>.html" <NamaAnimasi>
   Memeriksa tiap shot: kamera di dalam benda, wajah subjek/penutur tertutup, penutur membelakangi, tokoh di luar bingkai/terlalu dekat/terlalu kecil.
   Tandai di SHOT: subjek: () => tokoh, bicara: () => tokoh, lebar: true. Jalankan SEBELUM cuplik.js.
3. rig3d.js (IK)       : "kulit tak terlihat" — sasaran tangan otomatis didorong keluar dari badan, kepala, dan jilbab. Matikan per tokoh: k.st.tembus = true.
