# Pedoman Pembuatan Video Animasi (2D karakter + latar 3D)

Dokumen ini dipakai setiap kali membuat video baru. Isinya aturan kerja, bukan hasil akhir. Contoh konkret ada di folder `contoh-still`, `contoh-clip`, dan `referensi`.

## Struktur folder

```
pedoman-video/
├── PEDOMAN.md          (dokumen ini)
├── contoh-still/       still yang sudah disetujui, sebagai acuan langsung
├── contoh-clip/        clip pendek yang sudah disetujui
├── pustaka/            katalog karakter dan katalog visual; isi koleksi serta status aset dicatat di katalog
├── latar/              gambar referensi latar dari pemilik (dibuat ulang oleh Claude)
├── musik/              musik latar dari YouTube Audio Library + CATATAN-MUSIK.txt
└── referensi/          frame dari video referensi (untuk dibandingkan)
```

Catatan: file di `contoh-still` dan `contoh-clip` yang berawalan `hantu-draft` masih draf. Ganti dengan yang sudah disetujui sebelum dijadikan acuan.

Katalog:
- `pustaka/katalog-karakter.html` — ekspresi, pose, kostum, dan gerak karakter.
- `pustaka/katalog-visual.html` — katalog lintas konten untuk latar/cuaca, alam, bangunan/jalan, kendaraan, properti, explainer, efek, shot, dan audio. Status membedakan referensi, aset/implementasi, prototype 3D, serta kebutuhan yang belum dibuat; prototype wajib dirender dan ditinjau sebelum dipakai pada video final.
- `pustaka/Pustaka Visual Ejooverse — Kendaraan, Bangunan, Cuaca & Efek.html` — pustaka adegan/efek SVG 2D; gunakan sebagai referensi, lalu pilih padanan 3D bila format proyek memerlukannya.
- `../OpenMontage/remotion-composer/projects/_pustaka/VisualWorld3D.tsx` — komponen dasar awan/petir/angin/hujan/asap/matahari, rumput, pagar, jalan aspal basah, lampu jalan, rumah, mobil, motor, gelombang suara, kolom udara panas, skala jarak petir, dan interior shelter. Komponen 3D berstatus prototype sampai still-nya ditinjau.

## 1. Gaya visual

- **Karakter 2D**: kepala bulat putih, mata, alis, dan mulut sederhana. Tangan dan kaki berupa garis hitam.
- **Latar 3D atau foto yang kaya tekstur**, bukan ruangan datar atau lorong sempit.
- **Cahaya masuk akal**: sumber cahaya jelas (misalnya jendela), arahnya konsisten, dan tepi sinarnya lembut.
- **Karakter menapak di lantai** dengan bayangan kontak di bawah kaki. Hanya karakter yang memang melayang, seperti hantu, yang tidak punya bayangan.
- **Identitas channel adalah "Ruang Pikir".** Jika nama channel muncul di properti (jam dinding, kartu, poster, papan, slogan), tulis "Ruang Pikir"; jangan gunakan nama lama "BobEjoo" atau merek karangan.

## 2. Struktur cerita (6 beat)

1. **Aksi aneh**: sesuatu yang tidak wajar langsung terjadi.
2. **Tertawaan**: karakter lain meremehkan atau menertawakan.
3. **Bukti awal**: hasil pertama yang membuat penonton penasaran.
4. **Petunjuk**: tanda bahaya atau keanehan kecil.
5. **Klimaks**: puncak dramatis atau komedi.
6. **Penjelasan**: alasan di balik kejadian, ditutup satu kalimat pesan.

Setiap beat diberi rentang detik di naskah.

Struktur ini untuk cerita orang ketiga (horor, komedi). Untuk format penonton jadi tokoh ("kamu") pakai struktur di bagian 11.

## 3. Kamera dan pemotongan

- Pergantian shot sekitar tiap **2 sampai 3 detik**. Angka ini panduan, bukan aturan keras.
- **Kamera tidak pernah diam**: selalu ada push-in, zoom, atau geser halus.
- Setiap adegan punya **daftar shot tertulis** (nomor shot, durasi, jenis shot, gerakan kamera).
- **Kamera tidak boleh menembus dinding** atau keluar dari ruangan. Kalau kamera mundur atau naik, posisinya tetap di dalam ruang; kalau tidak, yang terlihat malah sisi belakang dinding dan karakter tampak menempel di dinding (contoh: dinding kamar rebah di video gladiator).
- **Tokoh yang berbaring butuh lensa lebar** dan kamera tepat di samping (badan memanjang kiri-kanan di layar). Karakter kita berkepala besar, jadi saat dibaringkan panjangnya hampir sama dengan tinggi berdiri; pastikan kepala dan kaki masuk bingkai dan kepala ada di bantal.

## 4. Caption

- **Satu sampai dua kata** sekaligus, bukan satu kalimat penuh.
- Huruf **tebal, putih, bergaris tepi hitam**, di **tengah-bawah** layar.
- Ritme mengikuti ucapan narator. Timing diambil dari audio, bukan ditebak manual.
- **Tulisan di layar (label, papan, angka) dan efek suaranya muncul tepat di kata yang diucapkan narator.** Ambil waktu katanya dari `vo/kata.json` (hasil transkripsi), jangan dari perkiraan detik di storyboard (contoh: label MAHAL di kata "mahal", papan PENSIUN di kata "pensiun").

## 5. Audio

- **Voice-over** dari ElevenLabs (paket berbayar). **Nada tenang dan tidak lebay**: narator membaca lurus seperti bercerita, lucunya datang dari aksi karakter. Tag ekspresi ditulis dalam bahasa Inggris dan dipakai seperlunya (`[calm]`, `[curious]`, `[tense]` sedikit di bagian aksi).
- **SFX berlapis** untuk aksi penting (langkah, bunyi benda, dentuman).
- **Musik latar** yang naik tempo saat tegang dan turun saat komedi, berganti suasana sesuai cerita (lihat bagian 9 nomor 6).

## 6. Teknis dan proses

- **Setiap konten baru langsung dibuat sebagai folder proyek tersendiri** di folder `projects/`. Siapkan naskah, storyboard/daftar shot, sumber fakta bila ada, komposisi dan aset yang dibutuhkan di sana; jangan berhenti di ide atau naskah yang terpisah dari proyek.
- **Selesaikan dan koreksi materi sebelum render MP4.** Periksa naskah, fakta dan sumber, durasi, storyboard, kecocokan audio, gerak/ekspresi, framing, dan aset terhadap pedoman. Kirim still atau preview yang diperlukan untuk ditinjau, lalu revisi sampai disetujui. Render MP4 hanya dimulai setelah tahap persiapan dan pemeriksaan ini tuntas; jangan merender sebagai pengganti review naskah atau aset.
- **Jika karakter tampil sebagai penyampai/narator, animasikan ia seolah benar-benar menjelaskan isi naskah**: gunakan pose bicara dan gestur yang menunjuk atau memperagakan konsep, serta ubah ekspresi mengikuti rasa tiap kalimat. Hindari karakter diam atau berpose sama sepanjang VO; reaksi seperti kaget atau berpikir dipakai hanya pada momen yang memang membutuhkannya.
- **Jangan biarkan karakter pasif ketika narasi menjelaskan.** Setiap beat narasi harus memiliki aksi karakter yang sesuai—menunjuk angka/objek, memperagakan arah, membandingkan dua hal, berpindah fokus, atau bereaksi—beserta pose, lirikan, dan ekspresi yang tepat. Gerak halus berulang saja tidak cukup untuk menggantikan gestur penjelasan.
- **Jangan biarkan satu latar visual bertahan lebih dari 6 detik.** Rencanakan pergantian latar/lingkungan yang jelas dengan durasi sesuai ritme dan kebutuhan konten, tetapi selalu maksimal 6 detik; catat titik dan tujuan pergantiannya di daftar shot. Latar harus benar-benar berubah sesuai tempat, aksi, atau gagasan yang sedang dijelaskan—bukan hanya satu set yang sama dengan aksen, warna, atau dekorasi berbeda. Perubahan zoom atau sudut kamera saja tidak dihitung sebagai pergantian latar.
- **Pilih latar berdasarkan isi cerita, bukan rotasi template.** Untuk setiap beat, tentukan lokasi/lingkungan yang membantu menjelaskan fakta atau aksi (misalnya ruang observasi, permukaan planet, diagram orbit, atau horizon); variasikan latar sepanjang video dan hubungkan perpindahannya dengan gerak/aksi agar tidak terasa sebagai potongan template. Latar boleh bertahan kurang dari 6 detik bila cerita perlu bergerak lebih cepat; batas 6 detik adalah durasi maksimum, bukan target wajib.
- **Benda utama harus punya gerak yang terlihat, bukan hanya rotasi matematis.** Untuk planet, tampilkan detail permukaan/awan yang bergerak, perubahan cahaya atau bayangan, dan atmosfer yang hidup; gerak kamera mendekat/menjauh dan parallax mendukung fokus tanpa mengganggu framing.
- **Variasikan visual sepanjang video; jangan menahan satu ilustrasi atau komposisi sebagai satu-satunya cara menjelaskan.** Rencanakan pergantian visual sesuai beat—misalnya close-up objek, perbandingan ukuran/waktu, diagram yang benar-benar bergerak, perubahan sudut kamera, aksi karakter, dan metafora visual—agar penonton terus mendapat informasi baru. Pertahankan keterhubungan gerak dan palet supaya variasi terasa kreatif, bukan seperti pindah template. Setiap visual harus membantu narasi; variasi bukan alasan untuk menambah ornamen atau menumpuk fokus.
- **Transisi menghubungkan aksi, bukan hanya mengganti tulisan.** Gunakan gerak kamera, wipe/crossfade, dan objek/angka yang masuk, keluar, atau berlanjut ke shot berikutnya. Angka dan label penting dianimasikan saat muncul.
- **Jelaskan gerak atau arah dengan demonstrasi visual yang benar-benar bergerak.** Panah/label mendukung demonstrasi, bukan menggantikannya. Tambahkan aksen SFX halus pada transisi dan aksi utama; hindari mengulang efek keras untuk gerakan kecil.
- **Arah gerak kamera dan transisi harus menghubungkan aksi atau informasi.** Setiap transisi perlu membawa perhatian penonton ke lokasi/objek berikutnya melalui gerak yang termotivasi; mengganti teks, warna, atau latar secara mendadak saja tidak cukup.
- **Pastikan penutup selesai bersama audio.** Periksa durasi file VO dan waktu kata terakhir; jangan menyisakan dead air lebih dari 1 detik. Pangkas durasi komposisi mengikuti audio, atau isi sisa waktu dengan penutup bernarasi/aksi yang memang punya fungsi—bukan menahan kartu akhir tanpa tujuan.
- **Jaga kesinambungan gaya dan komposisi.** Pertahankan palet warna, arah cahaya, skala, dan posisi tokoh/objek utama antarscene; perubahan latar harus terasa bagian dari dunia cerita, bukan pindah template.
- **Batasi maksimal 2–3 aksen visual utama dalam satu adegan.** Hapus lingkaran, garis dekoratif, teks, atau efek yang tidak membantu menjelaskan fakta atau mengarahkan mata. Jangan menambah efek hanya untuk membuat adegan terasa ramai.
- **Gunakan easing alami dan gerak yang punya sebab.** Kamera mengikuti objek atau informasi yang sedang dibahas; objek masuk karena dipindah, ditunjuk, atau diungkap, bukan muncul tanpa hubungan visual.
- **Setelah ide disepakati, Claude memberi daftar latar yang dibutuhkan** (satu per lokasi/adegan: tempat, suasana, sudut kamera, syarat seperti lantai terlihat atau ada jendela). Pemilik mencari **gambar referensi** (Google, Pinterest, di mana saja), lalu mengirimnya di chat atau menaruhnya di folder `latar/`. Claude **membuat ulang** tempat itu sendiri dalam gaya channel (3D sederhana atau SVG), bukan memakai gambarnya langsung, lalu mengirim still untuk dicek.
- **Bersamaan dengan daftar latar, Claude memberi daftar musik yang dibutuhkan** (suasana per bagian cerita, misalnya spooky-komedi untuk awal, tegang untuk kejar-kejaran, sedih untuk curhat). Pemilik mengunduh dari **YouTube Audio Library** (filter "Attribution not required", instrumental) ke folder `musik/`, sesuai `musik/CATATAN-MUSIK.txt`. Claude yang memotong, mengganti suasana di titik cerita, dan mengecilkan musik saat ada dialog.
- Adegan 2D dan 3D dibuat di **Remotion** dengan `@remotion/three` untuk bagian 3D.
- **Aset 3D hanya dari sumber CC0** (Kenney, Quaternius). Untuk Poly Pizza, cek lisensi setiap model.
- **Still dikirim untuk review** sebelum render penuh.
- **Draf dirender dulu** (misalnya 30% skala) untuk dicek sebelum versi final.
- **Semua klaim faktual harus memiliki sumber yang dicatat di `sumber.md`** dan dicek agar narasi serta visualisasi tidak mengubah maknanya.
- **Setiap revisi setelah suatu versi disetujui disimpan sebagai versi baru (v1, v2, dst).** Jangan menimpa atau menghapus versi yang sudah disetujui; tandai versi kerja yang sedang ditinjau dengan jelas.

## 7. Daftar cek sebelum render

- [ ] Semua karakter menapak di lantai, kecuali yang memang melayang.
- [ ] Cahaya berasal dari sumber yang terlihat dan arahnya konsisten.
- [ ] Latar bukan lorong sempit yang membuat karakter terlihat melayang.
- [ ] Caption satu sampai dua kata, tebal, bergaris tepi, di tengah-bawah.
- [ ] Kamera bergerak di setiap adegan, tidak ada yang diam lebih dari beberapa detik.
- [ ] Durasi total maksimal 90 detik (1 menit 30 detik) termasuk penutup/CTA (ditetapkan pemilik 2026-12-01).
- [ ] Pergantian shot sesuai daftar shot.
- [ ] Karakter penyampai aktif menjelaskan dengan gestur dan ekspresi yang sesuai naskah, bukan diam selama VO.
- [ ] Latar yang nyata dan relevan dengan isi berubah setiap maksimal 6 detik; perubahan aksen/dekorasi, zoom, atau sudut kamera saja tidak dihitung sebagai latar baru.
- [ ] Setiap fakta memiliki sumber di `sumber.md`, dan diagram tidak menyesatkan atau memberi kesan skala yang tidak nyata.
- [ ] Tidak ada dead air tanpa narasi lebih dari 1 detik; audio, caption, durasi komposisi, dan kartu penutup sudah diperiksa bersama.
- [ ] Still/preview sudah ditinjau dan disetujui sebelum render MP4 final.
- [ ] Revisi terhadap versi yang sudah disetujui disimpan sebagai versi baru; versi disetujui tetap utuh.
- [ ] Benda utama memiliki detail gerak yang terlihat, dan pencahayaan/atmosfer mendukung volume serta gerak kamera.
- [ ] Visual bervariasi antarbeat dan tidak bergantung pada satu ilustrasi/komposisi statis; variasinya relevan dengan narasi dan tetap tersambung secara visual.
- [ ] Transisi menghubungkan gerak antarscene; angka dan teks penting muncul dengan animasi.
- [ ] Arah/konsep penting didemonstrasikan dengan gerakan objek, bukan hanya label atau garis statis.
- [ ] SFX kecil menegaskan aksi/transisi penting tanpa menutupi narasi atau memenuhi tiap gerakan kecil.
- [ ] Palet, arah cahaya, skala, dan letak objek utama terasa berkesinambungan antarscene.
- [ ] Maksimal 2–3 aksen visual utama per adegan; tidak ada ornamen yang mengalihkan fokus.
- [ ] Easing alami; setiap pergerakan kamera dan objek punya motivasi visual yang jelas.
- [ ] Lisensi setiap aset sudah dicek.
- [ ] Still sudah dibandingkan dengan `contoh-still`.
- [ ] Latar berupa ruang 3D dengan kedalaman, bukan gambar datar tampak depan.
- [ ] Tidak ada dinding/latar kosong yang tampil lama tanpa detail.
- [ ] Tidak ada karakter yang dimunculkan dengan transparansi seluruh badan.
- [ ] Tidak ada karakter yang terpotong separuh di pinggir layar: jalankan `periksa_framing.py` (lihat CARA-PAKAI-TEMPLATE.md) sampai hasilnya OK, lalu cek keempat pinggir di setiap still.
- [ ] Suara pertama mulai di detik 0, tidak ada jeda hening tanpa gerakan lebih dari ~0,7 detik, dan satu latar yang sama tidak lebih dari 6 detik.
- [ ] Ada musik latar yang berganti suasana sesuai cerita dan suara langkah kaki di setiap jalan/lari.
- [ ] VO bernada tenang, tidak lebay.
- [ ] Jika nama channel tertulis di properti, ejaannya "Ruang Pikir".
- [ ] Kamera tidak menembus dinding di shot mana pun (cek still saat kamera mundur/naik).
- [ ] Tokoh berbaring utuh di bingkai (lensa lebar, kamera di samping), kepala di bantal.
- [ ] Setiap tulisan di layar dan efek suaranya muncul tepat di kata narator (cek dengan `vo/kata.json`).
- [ ] `sumber.md` ada, setiap fakta di naskah punya link sumber, dan sudah dicek sebelum VO direkam.
- [ ] Tokoh "kamu" memakai karakter yang sama di seluruh video dan memakai identitas visual Ruang Pikir bila ada tulisan brand di pakaian.
- [ ] Gerak luwes (9.1): lengan/kaki lentur, peralihan pose ada ancang-ancang dan ikut-terbawa, benda menempel di tangan, tidak ada putar badan 90° atau lompat lurus kaku.
- [ ] Setiap benturan punya hit-stop, guncangan, reaksi badan terdorong, efek lingkungan, dan suara berlapis; kilat benturan tidak sama berulang.
- [ ] Mata melotot hanya saat kaget ekstrem (≤0,5 detik); selebihnya mata titik/sayu.
- [ ] Subtitle tebal (900) bergaris tepi 4–6 px, tidak tertimpa grafis atau batas hitam, kata bertanda hubung utuh.
- [ ] Larangan keras 10.1 dicek: pembuka tanpa "Bayangkan kamu/Tahukah kamu/Pernahkah kamu/Di zaman dahulu", tidak ada bagian tanpa narasi lebih dari 1 detik, tanpa basa-basi berulang, tanpa ceramah moral, bahasa tutur (bukan baku).
- [ ] Naskah memakai format output 10.2 (durasi + jumlah kata ≤145, beat dengan timestamp/[Visual]/[Audio SFX]/[Narasi VO], 3 opsi judul "Kenapa … justru …").
- [ ] Whoosh transisi **sedikit dan halus**: hanya di perpindahan adegan besar (maks. ±4 dalam video 1 menit: masuk ke layar, whip pan, kamera masuk ke benda, menembus pintu), jauh lebih pelan dari suara narator (16–19 dB di bawahnya), tidak menusuk telinga. Jangan pasang whoosh di setiap gerakan kamera kecil (koreksi pemilik 2026-11-10).

## 8. Batas realistis

Video berikutnya mungkin tidak sama persis dengan referensi. Pedoman ini menjaga konsistensi dan membantu mendekati kualitas referensi, tapi kualitas studio membutuhkan waktu dan beberapa putaran revisi.

## 9. Koreksi dari video sebelumnya

Dari review video Hantu Lawang Sewu (2026-11-09). Wajib dicek di video berikutnya.

1. **Latar harus ruang 3D yang kaya, bukan gambar 2D datar tampak depan.** Karakter boleh 2D, tapi ruangannya punya kedalaman: sudut tembok, bayangan di lantai, dan cahaya miring dari sumber yang terlihat (misalnya jendela). Dibuat dengan 3D sederhana (seperti ruangan 3D di template), bukan gambar datar seperti panggung wayang atau slide.
2. **Tidak boleh ada dinding kosong dalam waktu lama.** Contoh: adegan tangga 00:32–00:55 menampilkan tembok putih polos selama 24 detik, jadi terasa sepi dan pucat. Latar yang tampil lama harus diberi detail (jendela, poster, lampu, tekstur, bayangan pegangan tangga) dan sudut kamera atau lokasinya diganti-ganti.
3. **Jangan memunculkan karakter dengan efek transparan di seluruh badan.** Contoh: di 00:01 hantu muncul transparan, garis tepinya jadi abu-abu dan terlihat seperti gaya gambar lain sampai 00:02. Karakter dimunculkan dengan garis tepi tetap utuh (keluar dari kegelapan, disapu/masking, atau muncul dengan cahaya di belakangnya). Yang boleh transparan hanya efeknya, misalnya cahaya, bukan gambar karakternya.
4. **Tidak boleh ada karakter terpotong tanggung di pinggir layar ("framing bocor").** Contoh di video Hantu Lawang Sewu: kepala/badan @BobEjoo nyangkut di pinggir kanan (00:00–00:01, 00:04, 00:06), terpotong separuh di kiri saat adegan baru mulai (00:07, 00:17), wajah cewek terpotong di kiri (00:09–00:11), kepala hantu terpotong di kanan (00:12), bahu @BobEjoo masuk ke close-up hantu (00:23–00:27), badan hantu terpotong di kiri di tangga (00:48–00:50). Aturannya: setiap karakter di satu shot harus **utuh di dalam layar atau sepenuhnya di luar layar**. Saat close-up, karakter lain digeser atau disembunyikan (atau diburamkan di belakang kalau latarnya 3D). Karakter yang masuk adegan mulai dari luar layar dan melewati pinggir layar dengan cepat. Keempat pinggir layar dicek di setiap still sebelum render.
5. **Tidak boleh ada jeda kosong (dead air), 3 detik pertama harus cepat, dan satu lokasi jangan terlalu lama.**
   - **Suara pertama mulai di 00:00.** Di video Hantu Lawang Sewu, 3 detik pertama belum ada suara narator atau dialog (hanya derit pintu dan hantu muncul). Di video referensi, 00:00 langsung masuk kalimat pembuka. Kalimat pertama ditaruh di detik 0, lalu visual pembuka menyesuaikan.
   - **Tidak ada jeda hening tanpa gerakan.** Contoh: 00:38–00:40 dan 00:48–00:50, ketiga karakter hanya diam menatap kamera tanpa suara selama 2–3 detik. Jarak antar-kalimat VO dibuat singkat (sekitar 0,7 detik). Kalau butuh jeda lebih lama, isi dengan aksi yang jelas dan efek suara.
   - **Satu latar maksimal 6 detik**, lalu ganti lokasi/lingkungan sesuai isi; sudut kamera juga divariasikan, tetapi perubahan sudut saja tidak menggantikan kebutuhan pergantian latar.
6. **Sound design dan musik latar (BGM) masih sepi.** Suara VO dan akting batuk di 00:26 sudah bagus dan lucu, jadi pertahankan kualitas akting seperti itu. Yang wajib ditambah:
   - **Musik latar (BGM)** yang menjaga ritme dan ikut berubah suasana. Contoh: musik spooky-komedi pelan di awal, lalu berganti musik sedih/menyentuh saat hantu curhat kesepian (00:40). Volume musik di bawah suara VO dan mengecil saat ada dialog.
   - **Suara langkah kaki** setiap karakter berjalan atau berlari, terutama di tangga, sesuai irama langkah.
   - **Whoosh halus setiap kamera berpindah**, bukan hanya di whip pan.

### 9.1 Evaluasi video Gladiator (2026-11-11)

Video gladiator tidak diubah; poin ini berlaku untuk video berikutnya.

1. **Gerak karakter harus luwes, tidak kaku seperti papan atau bidak mainan.**
   - Lengan dan kaki berupa kurva lentur (rubber-hose): satu lengkungan Bezier dari bahu ke tangan / pinggul ke kaki, tekukan siku dan lutut ikut berubah mengikuti gerak.
   - Ganti pose selalu lewat peralihan (6–10 frame), bukan loncat langsung. Pakai pola **ancang-ancang → aksi → ikut-terbawa**: jongkok sebelum melompat, badan memipih saat mendarat, tangan tertinggal sedikit lalu menyusul.
   - Gerak besar dipecah jadi tahap. Contoh bangun dari kasur: duduk → kaki turun → membungkuk → berdiri. Dilarang memutar badan 90° utuh.
   - Lompat mengikuti lengkung parabola dengan lutut menekuk, bukan naik-turun lurus.
   - Benda yang dipegang (pedang, perisai, pikulan) menempel di **titik tangan** dan ikut berputar dengan pergelangan, bukan gambar yang ditempel di bahu.
2. **Aksi harus terasa ada benturan fisik (impact).** Setiap benturan punya lapisan:
   - berhenti sesaat 2–3 frame tepat saat kena (hit-stop);
   - guncangan kamera searah pukulan;
   - reaksi badan yang dipukul: terdorong mundur, kepala tersentak, kaki menyeret;
   - efek lingkungan: debu, retakan tanah/genteng, benda terlempar;
   - suara berlapis (benturan + gedebuk + desah).
   Kilat benturan dibuat beda bentuk dan ukuran setiap kali, jangan percikan kuning yang sama berulang. Satu pertarungan = rangkaian ketukan, dan setiap ketukan punya aksi dan reaksi yang berbeda.
3. **Mata default simpel, bukan melotot.** Ekspresi sehari-hari memakai mata titik hitam atau setengah sayu (santai, cool, smug). Mata putih bulat besar dengan pupil titik hanya untuk kaget ekstrem, **maksimal ±0,5 detik**, lalu kembali ke mata titik. Kalau melotot terus, karakter terlihat panik sepanjang video.
4. **Subtitle selalu terbaca utuh.**
   - Huruf Ultra Bold/Black (900) dengan garis tepi hitam pekat 4–6 px.
   - Di tengah bawah, di zona aman yang bebas grafis: tulisan papan, ikon, atau efek tidak boleh masuk zona caption, dan caption digambar paling atas (di atas vignette dan batas hitam).
   - Kata dengan tanda hubung ("sia-sia", "turun-temurun") tidak boleh terpotong atau kehilangan huruf. Penyebab di gladiator: tulisan caption diambil dari ejaan hasil transkripsi whisper (whisper memecah jadi "tewasia" + "-sia"). Mulai sekarang **tulisan caption diambil dari teks naskah** (`vo_narator_polos.txt`), dan whisper hanya dipakai untuk waktunya.

**Cara pakai di pustaka karakter v8** (`karakter-rig.js`, dicoba di `katalog-karakter.html`):
- Peralihan pose: `poseDari` (pose sebelumnya) + `tPose` (detik sejak ganti) → tangan dan benda beralih luwes ±0,24 detik (`durPose`).
- Gerak lutut: `jongkok`, `bangkit` (membungkuk → berdiri), `mendarat`, `lompat` (ancang-ancang + parabola), `siaga` (kuda-kuda), `menghindar`.
- Reaksi kena pukul: motion `kena` dengan `tAksi` = detik sejak kena (tertahan → terdorong → pulih).
- Efek benturan sekali jalan: `hantam`, `serpihan`, `retak`, `debu_hantam` dengan `tAksi` dan `seedEfek` berbeda tiap pukulan.
- Hit-stop, guncangan searah, dan kilat layar di tingkat adegan: `_pustaka/benturan.ts` (`waktuHitStop`, `guncangArah`, `kilatLayar`, `sejakBenturan`).
- Ekspresi dasar bermata titik: `santai`, `waspada`. `kaget`/`syok`/`takut` otomatis kembali ke mata titik setelah 0,5 detik (`tEkspresi`).
- Tokoh menghadap kiri (`dir: -1`): tangan, senjata, dan efek depan ikut menghadap kiri.
- Panah di tingkat adegan: `_pustaka/panah.tsx` (`PanahMelesat` dari titik A ke B, `HujanPanah` untuk hujan panah). Panah yang tertancap di lantai: efek `panah_menancap`.

## 10. Aturan menulis skrip

Dari kritik skrip Hantu Lawang Sewu (2026-11-09). Berlaku untuk setiap naskah sebelum VO direkam.

1. **Alur harus masuk akal dari awal, tanpa lompatan.** Setiap kalimat harus menjadi reaksi terhadap apa yang sedang tampil di layar saat itu. Contoh yang salah: hantu sudah berdiri di sebelah turis dan ngobrol di 00:03–00:08, tapi turis baru kaget di 00:18, sehingga penonton bingung. Contoh lain: turis berteriak dan lari 2 detik setelah hantu diam. Sebab dan akibat harus berdekatan. Hindari loncatan waktu ("paginya", "tiga malam kemudian") kalau tidak perlu: lebih baik satu malam, satu alur. Setiap tindakan karakter harus punya alasan dari kejadian tepat sebelumnya (dia mendekat karena mendengar mesin, menemukan kartu karena kartunya ada di mesin itu).
2. **Tidak ada dialog basa-basi atau pengulangan.** Dua baris yang berisi informasi yang sama (misalnya "Tunggu! Saya cuma mau ngobrol!" lalu "Dia cuma mau ngobrol?") membuang waktu. Setiap baris harus menambah informasi atau menggerakkan cerita.
3. **Hook di 3 detik pertama harus memancing rasa penasaran.** Kalimat pertama sudah harus berisi premis aneh dan spesifik, dan terdengar di detik 0. Contoh referensi: "Pada tahun 1979, seorang ilmuwan mengecat sel penjara dengan warna pink..." Jangan mulai dengan reaksi ("Lagi-lagi kamu.") yang belum memberi konteks.
4. **Ending harus lucu atau mengejutkan, bukan nasihat.** Kalimat seperti "Ternyata dia kesepian. Kalau datang ke tempat orang lain, sapa dulu." terdengar seperti dongeng anak. Akhiri dengan twist komedi atau fakta yang mengejutkan. Pesan moral boleh tetap ada, tapi tersirat, tidak dinyatakan.
5. **Jangan lebay. Cerita simpel, poinnya pas.** Satu latar, satu situasi, sedikit beat. Hindari lelucon bertumpuk, reaksi berlebihan, adegan sampingan, dan kalimat narator yang dramatis. Latar seperti penjara atau peperangan cocok (seperti video referensi Sel Pink: satu penjara, satu percobaan, satu hasil yang jelas).
6. **Lelucon ada di adegan karakter, bukan di narator.** Narator bercerita lurus dan apa adanya, tanpa punchline atau celetukan lucu. Yang lucu adalah apa yang dilakukan karakter di layar: reaksi, gerakan, dan kejadian visual (seperti video referensi: napi bertato tertawa meremehkan, lantai retak, kalah adu panco, lalu merajut). Setiap naskah punya kolom **"gag visual"** di tiap beat.
7. **Setiap naskah wajib punya CTA yang tertulis dan terdengar di penutup.** Ajak penonton melakukan satu tindakan yang relevan—misalnya menjawab pertanyaan di komentar atau mengikuti kanal. Buat singkat dan alami, sambungkan dengan fakta/twist cerita, dan jangan sampai terdengar seperti ceramah atau mengurangi dampak ending. Tulis kalimat persisnya di beat penutup; jangan mengandalkan CTA di deskripsi atau caption saja.

### 10.1 Larangan keras (jangan pernah dilakukan)

Ditetapkan pemilik 2026-11-11. Kalau bertentangan dengan aturan lain di dokumen ini, larangan ini yang menang.

1. **Dilarang membuka dengan kalimat dongeng klise**: "Bayangkan kamu…", "Tahukah kamu…", "Pernahkah kamu berpikir…", atau "Di zaman dahulu…". Kalimat pertama langsung masuk ke kejadian. Contoh: "Kamu bangun, dan kamarmu sudah jadi sel gladiator di Roma."
2. **Dilarang ada adegan hening/tanpa narasi lebih dari 1 detik di tengah video.** Perkelahian dan aksi panjang terjadi **di bawah narasi**, bukan sebagai sisipan bisu. Jeda antar-kalimat VO tetap singkat (sekitar 0,7 detik).
3. **Dilarang mengulang dialog/basa-basi yang tidak memberi fakta baru** (contoh: "Dia mau ngobrol?" → "Iya, mau ngobrol").
4. **Dilarang menutup dengan ceramah moral sok bijak** (contoh: "Maka dari itu kita harus saling menghargai…").
5. **Dilarang memakai kata baku kaku seperti skripsi.** Pakai bahasa tutur bercerita yang lincah: "nggak", "malah", "ternyata", "bikin", "kok", "pas". Hindari "tidak", "melainkan", "tersebut", "merupakan", "oleh karena itu". Nadanya tetap tenang, tidak lebay (aturan 6).

### 10.2 Format output naskah (wajib)

Ditetapkan pemilik 2026-11-11. Setiap naskah (file `naskah.md` di proyek dan saat dikirim ke pemilik) ditulis dalam urutan ini:

1. **Target durasi & jumlah kata.** Narasi maksimal **145 kata**. Tulis perkiraan durasi (patokan tempo narator gladiator: ±2 kata per detik).
2. **Naskah bersih per beat.** Setiap beat berisi:
   - timestamp detik (misalnya `00:00–00:04`);
   - **[Visual]**: apa yang tampil di layar, termasuk gag visual dan aksi karakter;
   - **[Audio SFX]**: efek suara dan suasana musik;
   - **[Narasi VO]**: kalimat narator persis seperti yang akan direkam.
   - Pastikan beat pertama memuat **hook yang langsung terdengar pada detik 0–3**, dan beat penutup memuat **CTA eksplisit yang menjadi bagian dari VO**.
3. **Pancingan judul (3 opsi)** dengan pola **"Kenapa [hal aneh] justru [hasil tak terduga]"**. Contoh: "Kenapa ninja berbaju hitam justru langsung ketahuan".

Contoh satu beat:

```
00:06–00:10 | Beat 2 — Ketahuan
[Visual] Pasar siang: semua orang berbaju cokelat dan biru, kamu satu-satunya yang hitam legam. Semua menoleh, penjaga menunjuk pakai tombak.
[Audio SFX] Keramaian pasar mendadak sepi, langkah mundur di kerikil.
[Narasi VO] Kamu datang pakai baju serba hitam, padahal orang lain bajunya biasa aja. Penjaga langsung curiga.
```

Daftar fakta + link tetap di `sumber.md` (11.2); kebutuhan produksi (latar, musik, pustaka) boleh ditulis di bawah ketiga bagian di atas.

## 11. Format penonton jadi tokoh, sumber fakta, dan tokoh "kamu"

Dari video Gladiator di Roma (2026-11-10). Aturan bagian 10, termasuk larangan keras 10.1, tetap berlaku. Format ini dulu disebut "Bayangkan kamu…", tapi kalimat itu sekarang **dilarang** sebagai pembuka (10.1 nomor 1).

### 11.1 Struktur skrip penonton jadi tokoh

Penonton menjadi tokoh utama ("kamu"), dilempar ke zaman atau situasi lain, lalu harus bertahan. Faktanya diajarkan lewat kejadian, bukan dijelaskan.

1. **Hook (0–3 detik)**: kalimat pertama langsung menaruh "kamu" di situasi mustahil dengan taruhan jelas. Langsung masuk kejadian, tanpa "Bayangkan kamu…". Contoh: "Kamu bangun, dan kamarmu sudah jadi sel gladiator di Roma."
2. **Rantai masalah dan solusi**: setiap masalah dijawab dengan satu fakta sejarah/ilmiah yang **diperlihatkan** di layar (benda, tempat, aksi), bukan dibacakan seperti buku. Satu fakta per beat.
3. **Gag waktu berjalan**: perpindahan waktu ditunjukkan dengan lelucon visual singkat (latihan berulang, hitungan menang 1×–4×), bukan narator berkata "beberapa bulan kemudian".
4. **Satu momen "luar nalar"**: satu visual yang membuat penonton "hah?" (dinding kamar runtuh jadi arena, kamera masuk ke benda). Cukup satu sampai dua, jangan setiap shot.
5. **Hasil "wow"**: puncak yang terasa mahal atau mengejutkan (kebebasan, kemenangan, fakta paling aneh).
6. **Ending lucu, twist, atau pertanyaan ke penonton**: misalnya pilihan "PENSIUN atau DUEL LAGI?". Kalau bisa, kalimat terakhir menyambung ke kalimat pertama (loop) supaya Shorts diputar ulang.

Narator tetap tenang dan lurus (aturan 10.6). Kata "kamu" dipakai konsisten, jangan ganti ke "kita" atau "dia".

### 11.2 Sumber fakta (`sumber.md`)

- Setiap proyek yang memuat fakta (sejarah, sains, angka) punya `sumber.md` di folder proyeknya. Salin dari `pedoman-video/templat-sumber.md`.
- Isinya tabel: fakta di naskah, detik kemunculan, link sumber (minimal satu yang kredibel: museum, ensiklopedia, jurnal, situs universitas), dan status cek.
- Dicek **sebelum VO direkam**. Fakta yang tidak ketemu sumbernya diubah jadi samar ("konon", "menurut catatan Romawi") atau dibuang.
- Deskripsi YouTube mengambil link referensinya dari `sumber.md`, jangan menulis link dari ingatan.
- Bagian yang sengaja dikarang untuk komedi (misalnya kamar berubah jadi arena) ditandai "fiksi" supaya tidak tercampur dengan fakta.

### 11.3 Tokoh "kamu"

- Avatar penonton memakai karakter **`biasa`** dari pustaka. Saat berganti peran, outfit-nya yang berubah (misalnya `gladiator` + `helm_gladiator`), wajah dan ukurannya tetap sama supaya penonton tahu itu tokoh yang sama.
- Baju/tunik tokoh "kamu" memakai identitas **Ruang Pikir** bila sesuai dengan desain adegan; tidak perlu watermark terpisah.
- Tokoh "kamu" tidak punya nama dan tidak berbicara dengan suara sendiri; ekspresi dan geraknya yang menunjukkan reaksi.

