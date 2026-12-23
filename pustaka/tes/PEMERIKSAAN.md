# PEMERIKSAAN — sistem cek profesional dari ide sampai sesudah upload (17 Des 2026)

> **19 Des 2026:** baca dulu `ATURAN_KONTEN.md` (aturan terbaru dari user). Bila bentrok dengan isi file ini, ATURAN_KONTEN.md yang dipakai.

Satu pintu untuk semua aturan yang selama ini tersebar (FORMAT_CHANNEL, NASKAH_PENASARAN, HOOK, NASKAH_VIRAL, VO_EKSPRESI, memo).
Aturannya: **setiap tahap punya alat atau rubrik, hasilnya ditulis, dan tahap berikut baru boleh mulai kalau gerbangnya lolos.**
Yang bisa dihitung dihitung mesin. Yang tidak bisa (rasa, tebakan penonton, logika) dinilai dengan rubrik berbobot, bukan perasaan.

| Tahap | Alat / rubrik | Gerbang |
|---|---|---|
| A. Ide | Ujian ide FORMAT_CHANNEL §2 | semua centang |
| B. Naskah | `cek-naskah.py` + rubrik B2 + simulasi B3 | ≥ 90/100, semua butir WAJIB lolos |
| C. VO | `ukur-vo.py` + dengar | tempo, jeda, ujung kalimat lolos |
| D. Aset & gerak | Lab Aset, Lab Gerak, `cek-tembus.js` | user setuju |
| E. Adegan | `cek-kamera.js` (N=6), `cek-luncur.js`, `cek-kontinuitas.js`, `cek-shot.py`, lembar still | nol temuan nyata |
| F. Audio | `buat-audio-*.js` + ukur dB | VO −14 LUFS, SFX ±6 dB, musik ±9 dB di bawah VO |
| G. Render | `tonton.js`, `cek-hook.py` vs Lampu Botol & Truk Amblas | hook tak kalah, tak ada statis/bolong |
| H. Sesudah upload | data Studio 48 jam & 7 hari → JURNAL_BERKEMBANG.md | dibandingkan dengan tolok ukur |

---

## A. Ide (gagal 1 = ganti ide)
FORMAT_CHANNEL.md §2, termasuk **Akal, bukan licik**, variasi cerita (benda kunci dan mekanisme twist 5 video terakhir dilarang), dan cek belum dibuat channel sejenis.

## B. Naskah

### B1. Otomatis
```
python cek-naskah.py "<Folder>/NASKAH_BERSIH.md" [--kata "<Folder>/vo/kata.json"] [--banding "<Folder lain>" ...]
```
Mengukur (22 Des 2026, disesuaikan dengan FORMAT_NASKAH 10 bagian): 10 paragraf = 10 bagian · kalimat 1 ≤ 14 kata · kalimat ≤ 14 kata · durasi ≤ 120 dtk (perkiraan pakai tempo VO nyata terakhir, 2,79 kata/dtk) · kait ≤ 20 dtk · kata viral Gen Z 4–6 · frasa 3 kata yang sama dengan 2 naskah terakhir (frasa kerangka format tidak dihitung) · callback awal→akhir · retoris ≤ 3. Jumlah angka hanya info (hitungan uang wajib di format).
Setelah VO ada, pakai `--kata` untuk waktu nyata.

### B2. Rubrik berbobot (100). Gerbang: ≥ 90 **dan** semua butir WAJIB (★) lolos
> **22 Des 2026 (user): rubrik disesuaikan dengan aturan baru.** Dihapus karena bentrok dengan FORMAT_NASKAH: angka ≤ 2 (S6), penjelasan ≤ 15% dan jawaban ≥ 55% (U5), ≥ 2 keanehan masing-masing diejek (S1, format cuma 1 ejekan), pola A–E bergiliran (bentuk kini tetap), penutup wajib kalimat tokoh (format: narator), bukti wajib sebelum penjelasan (S2, format: sains di bagian 3). Ditambah: format 10 bagian, uang, nyambung, Gen Z, variasi frasa, durasi.

Nilai tiap butir: penuh / separuh / nol. Tulis alasan 1 kalimat per butir di NILAI_NASKAH.md folder konten.

| Kelompok | Butir | Bobot | Sumber |
|---|---|---|---|
| **Hook (15)** | H4 kalimat 1 = bagian 1 format (waktu lampau + tokoh + pengorbanan + tujuan), ≤ 14 kata, kata aneh < 2 dtk | 5 | FORMAT_NASKAH, HOOK.md |
| | ★ U1 Uji Tebak: tulis 3 tebakan umum untuk "gimana caranya pengorbanan itu jadi untung?", jawaban asli tak ada di situ | 7 | NASKAH_PENASARAN |
| | H1/H6 frame 0 terbaca tanpa suara + judul atas ≤ 4 kata | 3 | HOOK.md |
| **Format & alur (20)** | ★ 10 bagian persis berurutan, tiap bagian mengisi templatnya | 6 | FORMAT_NASKAH |
| | ★ Nyambung: tiap bagian sebab-akibat, tak ada beat ke-skip, tiap langkah ada alasannya, waktu cerita konsisten | 8 | ATURAN_KONTEN §2, memo naskah-tersampaikan |
| | Kait: tiap bagian punya belokan (tapi / rugi / plot twist / lompat waktu), tak ada celah > 20 dtk tanpa kait | 6 | U2 (dilonggarkan untuk bagian sains) |
| **Uang & taruhan (15)** | Pengorbanan = barang yang disayang, taruhan jelas < 15 dtk | 5 | U4, S4, H11 |
| | ★ Asal dan tujuan uang disebut, tiap angka = jumlah × harga, rekap cocok kalau dihitung | 6 | ATURAN_KONTEN §2 |
| | Sempat rugi dengan angka jelas (bagian 6) | 4 | FORMAT_NASKAH |
| **Sains & bukti (15)** | Satu nama teknik yang benar, dijelaskan bahasa awam, istilah asing langsung diartikan | 5 | ATURAN_KONTEN §2 |
| | U3 fakta "baru tahu!" | 4 | U3 |
| | ★ Bukti visual disaksikan orang (diantre, dibelah di depan orang, dsb.) | 6 | S2 |
| **Penutup (10)** | ★ Melingkar: benda yang dikorbankan di hook kembali + ejekan/rival terbayar | 6 | FORMAT_NASKAH bag. 10, S5 |
| | Selesai ≤ 2 kalimat setelah rekap, tanpa ceramah, tanpa pertanyaan | 4 | §5.7 |
| **Telinga & bahasa (15)** | Kalimat ≤ 14 kata, sekali dengar paham, tidak berbelit | 5 | ATURAN_KONTEN §2 |
| | Kata viral Gen Z 4–6 di momen pas, bukan di mulut tokoh tua / penjelasan sains | 4 | FORMAT_NASKAH |
| | Variasi isi: barang, teknik, rintangan, akibat ke badan, penemuan, dan frasa tidak sama dengan 2 naskah terakhir (frasa kerangka format boleh) | 4 | user 22 Des ("jangan lecet terus") |
| | Durasi ≤ 2 menit, sasaran ±1:30 | 2 | memo durasi-maksimal |
| **Logika & etika (10)** | ★ Akal bukan licik: korban tak merasa dicurangi | 5 | FORMAT_CHANNEL §2 |
| | ★ Fakta benar & logika fisik masuk akal (cek sumber, cek kebiasaan orang sungguhan) | 5 | memo logika-fisik |

### B3. Simulasi penonton per 10 dtk (wajib ditulis)
Tabel: detik · yang dilihat · yang didengar · pertanyaan di kepala penonton · risiko geser (rendah/sedang/tinggi) · perbaikan.
Dua baris berturut-turut berisiko "tinggi" = naskah belum boleh lanjut.

**★ Gerbang 30 detik (H11 di HOOK.md):** tulis "taruhan jelas di detik __, bentuknya __" dan "tekanan muncul di detik __, bentuknya __". Lewat dari 15/20 dtk = perbaiki dulu. (22 Des: kombinasi uang + ejekan rival boleh berulang karena format mewajibkannya; variasi lewat isi.)

### B4. Penilai luar
Bila memungkinkan, minta penilaian luar (model lain / orang). Selisih > 1 poin dari nilai sendiri = bahas butir yang berbeda.

## C. VO
`python ukur-vo.py <nama> <file>`: tempo ≥ 2,3 kata/dtk, tak ada jeda > 0,6 dtk kecuali sengaja, ujung kalimat turun, tak ada kata salah dengar (cek transkrip). Lihat VO_EKSPRESI.md.

## D. Aset & gerak
Lab Aset (tiap aset dilihat dari banyak sudut, tak ada yang bolong, rumah `rapi:true`) → Lab Gerak (pose tangan pakai genggam/telapak, `cek-tembus.js`) → persetujuan user.

## E. Adegan (jalankan semua, berurutan)
```
node cek-kamera.js       "<Folder>/<file>.html" <Anim> 6   # bingkai, wajah tertutup, tangan tembus kepala
node cek-luncur.js       "<Folder>/<file>.html" <Anim>     # transisi luncur & muncul mendadak di dalam shot
node cek-kontinuitas.js  "<Folder>/<file>.html" <Anim>     # potong keras: benda/tokoh muncul-hilang antar shot
python cek-shot.py       "<Folder>/adegan_*.js"            # tempo shot (3–6 dtk), shot terlalu cepat/lama
```
Setiap temuan wajib dilihat lewat still sebelum/sesudah. Temuan yang dianggap positif palsu ditulis alasannya.
Aturan tambahan yang dicek mata di lembar still: wajah penutur terlihat · sudut kamera ikut emosi · benda sama maks 1 shot per kalimat · kepala tak tertutup set/VFX · pukulan kena / kaca pecah.

## F. Audio
VO −14 LUFS terintegrasi, SFX hanya aksi penting (±20–30 per 80 dtk) dan ±6 dB di bawah VO (atur per sampel, bukan pengali rata), musik ±9 dB di bawah VO, suasana musik ikut mood beat.

## G. Render
1080p 60 fps, satu file. `tonton.js` (cuplikan rapat, gerak, suara, kata) + `cek-hook.py` strip 0–3 dtk vs Lampu Botol & Truk Amblas.

## H. Sesudah upload
Catat di JURNAL_BERKEMBANG.md: views 48 jam & 7 hari, tetap menonton %, **masih menonton di detik 30 (kartu "Pengantar")**, rata-rata ditonton %, suka %, subscriber, komentar penting.
Tolok ukur: Truk Amblas (84,1% tetap nonton, 93,4% masih nonton di dtk 30, 87% ditonton, 130,5 rb), Lampu Botol (87,4%).
Setiap 3–4 video: butir rubrik mana yang paling berkaitan dengan retensi → ubah bobotnya.
