semua# Bahasa Kamera — referensi "Payung Gratis" (WhatsApp Video 2026-11-27 20.20.45, 64 dtk, 9:16)

## Pola umum
- Potong tiap **1,5–3 dtk** (±25 shot / 64 dtk). Tak ada shot > 4 dtk.
- Hampir semua shot **bergerak pelan**: push-in (dolly maju) paling dominan, lalu tracking samping.
- Tinggi kamera default **setinggi pinggang / sedikit low-angle** (tokoh tampak gagah, langit/gedung terlihat).
- Penutur selalu **menghadap kamera** (frontal / 3/4), medium → close-up saat punchline/emosi.
- Lompatan waktu = **dip to black ±0,3 dtk** (di 20, 28.5, 47.5 dtk).
- Klimaks pakai **high-angle / drone / top-down**, lalu kembali close-up reaksi.
- Caption 1 kata di tengah layar (sudah ada di komponen Caption).

## Shot list per detik
| dtk | shot | angle | gerak |
|---|---|---|---|
| 0–2 | establishing jalan kota hujan | eye-level, lorong perspektif | dolly maju cepat + pan kanan ke kios (HOOK) |
| 2–4.5 | deretan toko + antrean | 3/4 samping | truck kanan pelan |
| 4.5–5 | CU tokoh utama | low-angle | potong keras |
| 5–6 | toko saingan, tokoh kecil | wide, eye-level | statis |
| 6–10 | tokoh utama di kios | medium, sedikit low | push-in pelan → medium-close |
| 10–12 | warga berpayung lewat | 3/4 samping | tracking ikut jalan |
| 12–13.5 | saingan tertawa | medium → CU | push-in |
| 13.5–16.5 | gang, tokoh jalan ke kamera | low-angle | kamera mundur (tokoh mendekat) |
| 16.5–20 | kerumunan menyeberang | low wide | push-in sangat pelan |
| 20 | dip to black | — | — |
| 20–25 | saingan di toko | medium → ECU wajah | push-in terus (tawa = ECU) |
| 25.5–28 | papan nama toko saingan | low-angle 3/4 | statis/drift |
| 28.5 | dip to black | — | — |
| 29–32.5 | trio anak berpayung | medium → CU | push-in |
| 32.5–35 | pekerja kantor di halte | samping | tracking |
| 35–37 | stasiun / mal, tokoh kecil | wide low-angle | statis |
| 37–40 | saingan sedih, toko sepi | wide → medium | push-in pelan |
| 40–43 | jalan kota sore | high eye-level | drift maju |
| 43–45 | tokoh utama di bawah atap | low 3/4 | statis |
| 45–47.5 | saingan jalan menghampiri | medium | tracking mundur di depan tokoh |
| 47.5 | dip to black | — | — |
| 48–50.5 | dua tokoh di atap gedung | wide samping | statis |
| 50.5–53.5 | kota penuh payung kuning | high-angle / drone | crane turun + tilt |
| 53.5–56 | logo di atas payung | top-down | push-in ke logo (REVEAL) |
| 56–58 | saingan syok | CU frontal | push-in + getar |
| 58–60.5 | two-shot, tepuk bahu | medium | statis |
| 60.5–61.5 | tokoh utama punchline | CU low-angle | push-in kecil |
| 61.5–63 | toko tokoh utama ramai | wide | statis |
| 63–64 | two-shot + benda lelucon | medium | statis (penutup) |

## Resep `pasangShot` (sinematik.js)
- **push-in**: `dari` jauh → `ke` dekat sumbu sama, `mm:[28,35]`, ease inOut.
- **CU low-angle**: kamera y ≈ dada tokoh − 0.3, lihat ke wajah, `mm:[40,45]`.
- **tracking**: `dari`/`ke` digeser sejajar arah jalan tokoh, `lihat` ikut tokoh.
- **drone**: `orbit` atau crane `dari` y tinggi → y lebih rendah, `mm:[20,24]`.
- **top-down**: posisi tepat di atas, `lihat` lurus ke bawah, `roll` kecil.
- `genggam` kecil (0.2–0.4) di semua shot; getar besar hanya saat syok.
- dof / motion blur tetap 0 (aturan tanpa blur).

---

# Acuan grafik & kamera: Dasiman 3d (1,6 jt views, 1 Des 2026)
File: `referensi/zKpbF4gd6Pc.mp4` (68 dtk) dan `referensi/H7RplgNUTDc.mp4` (74 dtk).

## Grafik
- **Bayangan tajam 2 tingkat**, jatuh jelas di lantai, dinding, dan wajah. Warna bayangan biru-ungu, bukan abu-abu.
- **Garis tinta hitam** pada tokoh (tebal) DAN benda/bangunan (tipis). Hampir tanpa kilap plastik.
- **Satu palet per lokasi**: bengkel biru muda, arena senja oranye, kantor biru, meja malam oranye, kilas balik hitam-putih.
- Langit berawan seperti lukisan. Set padat: kabel, papan nama, rak, rumput depan, retak dinding, pola lantai.
- Cahaya bercerita: berkas pintu di lantai, setengah wajah terang saat ragu, hitam-putih saat tokoh tak melihat warna.

## Kamera
- **Hook = satu tarikan terbang ±2–4 dtk**: drone kota → menembus dedaunan/pintu → tokoh → CU wajah. Tanpa potongan.
- Ada lapisan depan (rumput, tiang, monitor, garis polisi), jadi kedalaman terasa saat kamera bergerak.
- **Push-in terus** di hampir semua shot: medium → CU dalam 2–3 dtk, sering melewati benda.
- OTS dua tokoh, lalu potong ke CU penutur; insert benda bukti diorbit pelan.
- Low-angle hanya untuk raksasa/lawan (gedung GAJAH MOTOR). High-angle/drone untuk arena.
- Whip antar lokasi (referensi pakai motion blur; kita TANPA blur: whip cepat 4–6 frame lalu potong).
- Tempelan kecil: speedometer, "+1", "Rp???", papan hitung turus, centang hijau.

## Cara memakai di proyek kita
Pasang `gaya-komik.js` setelah `sinematik.js` dan `suasana3d.js`, sebelum file adegan. Angka diatur lewat `window.KOMIK`. Contoh: `Lelang Uang/` (set dipadatkan dengan `rincian3d.js`). Wajah penutur jangan sampai seluruhnya jatuh di sisi bayangan: putar matahari atau tambah lampu isi.

## Ciri channel: "Komik Kampung" (disetujui 1 Des 2026, wajib konten baru)
1. **Warna**: langit biru, tanah/paving hangat, bayangan ungu, kuning #ffd21a hanya untuk angka & kata kunci (`EfekKomik.WARNA`).
2. **Detail Indonesia**: `rincian3d.js` — warung, gerobak, jemuran, umbul-umbul, paving, rumput, pot, kabel; ayam (`hewan3d.js`). Sembunyikan ayam di adegan haru.
3. **Efek komik** (`efek-komik.js`): ledakan teks, garis kecepatan, garis kaget. Maks 4 per video, hanya momen puncak.
4. **Titik cetak** di bayangan: otomatis di `gaya-komik.js` (`raster`, `rasterKuat`; 0 = mati).
5. **Penjelasan = gambar kapur** di papan (`EfekKomik.kapur`): tergambar bertahap, garis bergetar 7 fps, angka penting dilingkari kuning.
6. **Terang**: rata-rata ±0,49, silau < 3%; cerah di pembuka, pekat saat duel (±0,42), redup saat kalah, hangat di penutup.

---

# Dasiman 3d — SFX, backsound & efek (dianalisis 2 Des 2026, 6 video terpopuler)
File: `referensi/` q4XNMu7jukw (5,7 jt, koin emas), x0tcuvgOI6Q (4,6 jt, napi), TJ7HEQ7OhiI (3,3 jt, Einstein), EibfwFlRnto (2,2 jt, raja diracun), zKpbF4gd6Pc, H7RplgNUTDc. Data mentah: `referensi/_analisis/*.json`.

## Backsound (diukur)
| Ukuran | Dasiman | Kita (Gorengan / Helm) |
|---|---|---|
| Loudness total | **−14 s/d −17 LUFS** | −19,8 / −18,6 (terlalu pelan) |
| Musik di sela kalimat vs suara | **4–10 dB di bawah VO** | 18 dB di bawah (nyaris tak terdengar) |
| Hening total di tengah video | **tidak pernah** (hanya 0,2–0,3 dtk di detik terakhir) | ±12 dtk di bawah −45 dB |
| Tempo | cerita misteri/penjelasan **68–71 bpm**; aksi/tegang **140–150 bpm** | 109–115 |
| Kecepatan narasi | **±3 kata/dtk** | ±2,4 kata/dtk |
- **Aturan baru:** musik jalan terus dari detik 0 sampai akhir. "Hening sebelum twist" diganti **musik turun ke ±−12 dB selama 0,3–0,5 dtk** (bukan mati), lalu masuk lagi bersama twist.
- Target campuran: VO ±−14 dB, musik di sela kalimat ±−20 dB, master **−15 LUFS**, puncak ≤ −1 dB.
- Pilih tempo dari jenis cerita, bukan dari mood per beat: lambat (±70) untuk misteri/haru, cepat (±145) untuk kejar/aksi. Mood beat diatur lewat akor & instrumen, bukan tempo.

## SFX (diukur)
- Kepadatan **1–2 kejadian bunyi per detik** (napi: ±2/dtk). SFX bukan hanya di momen puncak, tapi menempel pada hampir setiap aksi kecil (langkah, pintu, koin, kertas, gembok).
- Video tempo cepat: **±2/3 potongan kamera jatuh tepat di SFX** (whoosh/hit menandai potongan). Video lambat: potongan halus tanpa SFX.
- Onomatope teks 3D melayang di sekitar tokoh ("hehe", "AHAHAH" saat ditertawakan), tanda **"?" yang membesar** tiap kali tokoh makin bingung, kilau ✦ saat ide/rahasia muncul, tanda marah anime.

## Kamera & tampilan (dari lembar kontak)
- Video cepat potong tiap **2,2–2,7 dtk**; video Einstein **satu tarikan kamera tanpa potong** sepanjang 59 dtk (kamera melayang dari tokoh ke papan ke murid di satu ruangan). Dua gaya ini sama-sama tembus jutaan.
- **Label pil kecil di atas** (bukan kartu besar): nama tokoh saat muncul ("ALBERT EINSTEIN"), sikap ("DIAM SAJA"), hitungan ("9 BENAR" hijau, "1 SALAH" merah, "BENAR 9 KALI / YANG DIINGAT: 1 SALAH"). Label berganti tiap beat, jadi penonton tanpa suara tetap paham.
- Insert benda bukti yang **bisa dibaca** (surat "Terima kasih banyak...", poster MALING, papan 9×10=91), sering dengan coretan/lingkar merah atau centang hijau.
- Establishing drone di awal tiap lokasi, push-in pelan ke tokoh, CU wajah besar saat punchline. Penutup: kamera mundur ke wide lalu gelap.
- Cahaya: berkas sinar/sorot (god rays) di ruangan gelap, satu warna per lokasi (malam biru, toko oranye, sidang coklat).
- Subtitle 1 kata, **kecil & putih** di tengah, tidak berlomba dengan label di atas.
