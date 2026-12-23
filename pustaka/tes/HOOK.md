# HOOK — 3 detik yang menentukan (16 Des 2026)

**Pemicu:** Mirip Mantan cuma ditonton 25% (75% langsung digeser). Lampu Botol ditonton 87%.

**Bahan riset:**
- 26 Shorts kita.
- 34 video referensi: 6 terlaris + 6 terendah @jadi_gini_ya, 5 + 5 @siasat3d, 6 + 6 @dasiman3d.
- Views ditarik 16 Des.

**Data riset** di folder `referensi/hook/`:
- `h_kita1/2.jpg` dan `h_reftop/bot*.jpg`: frame 0; 0,5; …; 3 dtk tiap video.
- `awal.json`: kata yang diucapkan di 0–3 dtk.
- `m_*.txt`: views, like, durasi.

**Alat:** `python cek-hook.py out.jpg "label|video.mp4" ...`. Wajib dipakai untuk membandingkan hook video baru dengan Lampu Botol sebelum render final.

## 0. Yang sebenarnya diukur
- Angka "Tetap menonton vs geser" di Studio diputuskan dalam **±1 detik**, sebelum penonton tahu ceritanya.
- Video teratas umumnya 70–90%. Di bawah 60%, distribusi biasanya mandek. Ini angka komunitas kreator (analisis 3,3 M views Shorts), bukan angka resmi YouTube.
- **Target kita: ≥ 75%.**
- Kalau hook bagus tapi isinya tidak menepati janji, penonton tetap pergi di detik 5–10. Hook harus jujur pada cerita.

## 1. Temuan dari data kita sendiri (paling kuat, karena gaya dan penontonnya sama)
| Detik 0–1 | Video | Views |
|---|---|---|
| **Gelap/malam** | Kas RT (siluet hitam), Warung Gaib, Pak Wiryo, Pesan Kakek | 4,1 · 4,0 · 1,2 · 1,2 rb → **4 dari 4 gagal** |
| **Shot lebar/udara, aksi belum terbaca** | Mak Ijah pelit, Ayam Pink, Mangga, Tawar Diam | 1,2 · 1,9 · 0,05 · 6,2 rb → **4 dari 4 gagal** |
| **Benda/close-up tanpa tokoh jelas** | Sandal Masjid (rak sandal), Mirip Mantan (kepala buram + kopi ke pot) | 0,3 · 2,4 rb |
| **Tokoh utuh, siang, sedang melakukan hal aneh + judul menyebut paradoksnya** | Lampu Botol (gergaji atap sendiri), Truk (kempesin ban sendiri), Helm Maling, Perahu Bocor, Gas Riko | **94 · 80 · 35 · 33 · 26 rb** |
| Angka uang besar di layar + wajah | Mancing 50 jt, Lelang 100 rb → 300 rb, Ikan miliaran | 36 · 25 · 24 rb |

## 2. Temuan dari referensi jutaan
1. **Gaya visual tidak membedakan.** Jadi Gini 126 rb tampak sama persis dengan Jadi Gini 18 jt. Yang membedakan adalah **janji kalimat pertama**.
2. **Rumus kalimat pertama yang meledak:**
   **[Kapan, berulang] + [dia] + [perbuatan aneh yang konkret] + [benda spesifik]**
   - "Tiap pagi, dia nyiram pohon mangga **tetangga** pakai ember hijau." (18 jt)
   - "Setiap hujan, dia nyebur ke kali. Udah gede." (11,6 jt)
   - "Tiap Minggu pagi, dia ngecat tembok **tetangga**." (11,6 jt)
   - "Ada penjual yang cuma ngurangin **100 perak**." (7,8 jt)
   - "Dia datang tiap pagi, cuma pesan es teh tawar, duduk 5 jam." (7,1 jt)
   - Punya kita: "Siang bolong, Joni melubangi atap rumahnya **sendiri**." (94 rb) dan "Tiap mau turun ke kali, dia **ngempesin** ban truknya." (80 rb)
3. **Kenapa rumus ini bekerja:** perbuatannya **merugikan diri sendiri atau menguntungkan orang lain tanpa alasan**. Otak penonton langsung bertanya "apa untungnya buat dia?". Jawabannya tidak bisa ditebak, jadi penonton tetap menonton.
4. **Yang jeblok** (di semua channel), beserta alasannya:
   - **Perbuatan baik yang wajar** (ibu memberi makan kucing, 3 rb): tidak ada misteri.
   - **Fakta/sejarah/sains** ("Tahun 1883…", "Bayangin kamu nggak bisa ngerasain sakit"; 29–56 rb): tidak ada tokoh yang melakukan sesuatu.
   - **Horor, janji almarhum, nasihat, romansa** (Siasat 10–17 rb; kita: Pesan Kakek, Mirip Mantan): tidak cocok dengan penonton kita (cowok 13–17).
   - **Pertanyaan abstrak / ekonomi / "gimana kalau…"** (Dasiman 3–6 rb): tidak ada gambar aksi di detik 0.
   - **"Bayangkan kamu terbangun sebagai…"** (11 rb): pengandaian lemah dibanding perbuatan nyata.
5. **Ucapan dimulai di 0,0 dtk** pada semua video (34/34). Dalam 3 dtk pertama ada **7–11 kata**.
6. **Subtitle 1–2 kata** muncul dari kata pertama. Judul atas (bila ada) mengulang paradoksnya, bukan tema.

## 3. ATURAN HOOK (wajib, berlaku untuk naskah user maupun naskah Claude)
**H1. Frame pertama = tokoh melakukan perbuatan aneh, terbaca tanpa suara.**
- Tokoh terlihat sedang/penuh: kepala + tangan + benda. Jangan close-up buram, jangan wajah saja tanpa aksi.
- Perbuatannya sudah berlangsung di frame 0, bukan baru mau dimulai.
- Uji bisu: matikan suara, lihat frame 0 selama 1 dtk. Penonton harus bisa bilang "dia lagi ngapain? kok aneh?".

**H2. Terang.**
- Detik 0–3 siang dan cerah, saturasi normal.
- Adegan malam/gelap boleh di tengah cerita, **tidak boleh di hook**.
- Siluet atau hitam-putih tidak boleh dipakai di detik 0.

**H3. Tanpa establishing.**
- Tidak boleh dibuka dengan shot udara, jalan, kampung, atau rak benda.
- Shot lebar baru boleh setelah detik 3, untuk menunjukkan akibat.

**H4. Kalimat pertama mengikuti rumus §2.2** dan mengandung salah satu:
- (a) merugikan diri sendiri ("melubangi atap rumahnya sendiri")
- (b) menguntungkan orang lain tanpa alasan ("nyiram pohon tetangga")
- (c) hasil mustahil ("gasnya nggak pernah habis")
- (d) angka janggal ("cuma ngurangin 100 perak", "100 ribu laku 300 ribu")

Kalimat pertama juga **tidak boleh bisa dijawab sendiri** oleh penonton. Cek dengan Uji Tebak di NASKAH_PENASARAN.md.

**H5. Bicara di 0,0 dtk,** 7–11 kata dalam 3 dtk.
- Tanpa intro musik, logo, atau "Hari pertama kerja…" yang hanya berupa setting.
- Kata kunci aneh harus terucap **sebelum 2 dtk**.

**H6. Judul atas = paradoks yang terlihat di layar,** maks 4 kata, ada ?! bila cocok.
- Bagus: "ATAP DIBOLONGIN?!", "MALINGNYA DIKASIH HELM?!"
- Buruk: "DIBENCI TANPA SALAH" (abstrak, tidak tampak di gambar).

**H7. Tema dekat dengan penonton (cowok 13–17):** akal, uang, barang, kendaraan, kampung, sekolah.
- Romansa, kantor, horor, duka: jangan jadi topik hook.
- Kalau ceritanya memang romansa, hook-nya harus tetap perbuatan aneh yang konkret (lihat §5).

**H8. Bergerak sejak frame 0** (43 dari 46 video animasi teratas sudah bergerak di detik pertama). Pilih salah satu:
- tokoh beraksi
- kamera meluncur
- benda terlempar

Zoom pelan pada gambar diam tidak cukup.

**H9. Satu fokus per frame.**
- Benda di latar depan tidak boleh menutupi tokoh atau aksinya (masalah Mirip Mantan: kepala buram menutupi separuh frame).
- Aksi utama berada di tengah atas, karena sepertiga bawah tertutup UI Shorts.

**H10. Wajib cek sebelum render final:**
1. Buat strip `cek-hook.py` berisi video baru, Lampu Botol, dan Truk.
2. Bandingkan frame 0 / 1 / 2 / 3 dtk.
3. Jika frame 0 video baru kalah jelas, ulangi hook-nya.

**H11. 30 detik pertama: penonton harus cepat PEDULI** (19 Des 2026).
Dasar: "masih menonton di detik 30" Ban Kempes 93,4% vs Telur Ngambang 65,3%. Baru 2 video, jadi ini dugaan kuat, bukan hukum.
- Benda/aksi kunci besar dan jelas di layar; shot kedua berisi **kejadian**, bukan benda diam.
- **Taruhan jelas sebelum ±15 dtk**: penonton tahu apa yang bisa hilang atau didapat.
- **Ada tekanan sebelum ±20 dtk** yang membuat penonton menunggu kelanjutannya.
- Keanehan kedua baru masuk **setelah** taruhan jelas. Jangan mendaftar prosedur/benda di 30 dtk awal.

**Yang wajib fungsinya, BUKAN bentuknya** (user: "jangan semua cerita sama terus, bosan orang"). Pilih bentuk berbeda tiap video:
- Taruhan: uang · nyawa/keselamatan · harga diri · pertandingan · dituduh · diusir/dipecat · waktu hampir habis · orang yang disayang.
- Tekanan: orang yang meremehkan · alam/cuaca · tenggat · tuduhan warga · aturan · teka-teki yang tak terjawab · kesalahan tokoh sendiri.
- Kombinasi taruhan + tekanan 2 video terakhir **tidak boleh** dipakai lagi. "Uang + saingan sombong" (Ban Kempes, Telur Ngambang) istirahat dulu.

## 4. Daftar periksa cepat (semua harus "ya")
- [ ] Tanpa suara: frame 0 menunjukkan tokoh melakukan hal aneh?
- [ ] Terang/siang di 0–3 dtk?
- [ ] Bukan establishing / benda / wajah tanpa aksi?
- [ ] Kalimat 1 = kapan + dia + perbuatan aneh + benda, dan merugikan diri / menguntungkan orang lain / mustahil / angka janggal?
- [ ] Kata aneh terucap sebelum 2 dtk, ucapan mulai di 0,0?
- [ ] Judul atas = paradoks yang terlihat, ≤ 4 kata?
- [ ] Tema dekat dengan cowok 13–17?
- [ ] Bergerak di detik 0?
- [ ] H11: taruhan jelas < 15 dtk, tekanan < 20 dtk, dan bentuknya beda dari 2 video terakhir?
- [ ] Strip cek-hook tidak kalah jelas dari Lampu Botol?

## 5. Penerapan: Lempar Koin
Hook lama ("YES!" dibekukan + "Kenapa aku seneng mau putus?") lolos H8 (bergerak) dan H2 (terang). Tapi ada dua masalah:
- **H7:** temanya romansa.
- **H4:** "seneng mau putus" belum berupa perbuatan aneh yang konkret.

Usulan kalimat dan gambar pembuka:
- **A (saran):** "Mau mutusin pacar, dia nyuruh temennya **lempar koin**."
  - Frame 0: koin terlempar ke arah kamera, wajah Joni tegang di belakangnya, siang.
  - Judul: "PUTUS PAKAI KOIN?!"
- **B:** "Kalah lempar koin tiga kali, dia malah **lompat kegirangan**."
  - Frame 0: Joni melompat "YES!", koin masih di udara.
  - Judul: "KALAH KOK SENENG?!"
- **C:** gabungan, yaitu A sebagai kalimat 1, lalu B di detik 3–5 untuk menahan penonton.

## 6. Yang harus diukur ke depan
Catat di JURNAL_BERKEMBANG.md untuk tiap video: **% tetap menonton (Studio → Analitik → Konten → Shorts)**, views 48 jam, dan tipe hook (H4 a/b/c/d).

Minta user mengirim angka "tetap menonton" untuk video lama. Data ini paling penting untuk menguji aturan di atas, karena views juga dipengaruhi umur channel: video November 30–44 dtk mendapat 33–47 rb saat channel masih baru.
