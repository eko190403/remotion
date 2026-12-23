# Kopi Jadi Motor — Pra-produksi v1 (31,5 dtk, sinkron VO)
Gaya Komik Kampung · tanpa blur · maks 4 efek komik · potongan 1,5–3 dtk · tak ada 2 shot berurutan dengan sudut & jarak sama · semua VO = narator (tokoh bisu, hanya akting) · low-angle hanya untuk motor/Joni saat menang · high-angle untuk Joni saat "kalah" oleh tumpukan.

**VO:** `ElevenLabs_2026-12-04T17_05_05_Roger…mp3` (30,93 dtk, lengkap). Ekor 0,6 dtk untuk loop, total 31,5 dtk.
**Set:** lapak Gorengan Gratis (`lapakGorengan`) didandani jadi kedai kopi, papan **KOPI SUSU 25RB** + jalan kampung (`set-kampung3d.js`).
**Tokoh:** Joni (pembeli) · Pak Darto (penjual kopi) · Mak Ijah (punchline).
**Properti:** `gelasKopi` (sudah ada, dipakai ratusan kali lewat instancing) · kalkulator (`hp` berlayar kalkulator) · `kalender` · `kalengKas` · **baru: `motorMatic()`** (yang ada baru `motorRongsok`; dibuat sebagai pustaka bersama).
**Tanam-bayar:** gelas pertama di shot 1 = gelas yang sama di tangan Joni di atas motor (shot 12).

| # | Detik | VO | Gambar & gerak | Kamera (alasan) | Suasana |
|---|---|---|---|---|---|
| 1 | 0,00–2,30 | "Kopi dua puluh lima ribu sehari…" | Joni menghentak gelas kopi ke meja kedai, es berguncang. Teks hantaman **Rp25.000 / HARI** | HOOK: push-in cepat ke gelas, Joni setengah badan di belakangnya, eye-level | cerah pagi, hangat |
| 2 | 2,30–4,30 | "…bisa jadi motor." | Joni menyeruput santai. Pada "motor" (3,38) kartu **= MOTOR?** muncul (pop) | Medium ¾ Joni di kedai | cerah, penasaran |
| 3 | 4,30–5,50 | "Coba hitung." | Pak Darto mengeluarkan kalkulator, jempol siap | Insert top-down kalkulator (`sisip`) | ceria |
| 4 | 5,50–8,70 | "Seminggu, 175 ribu." | Montase 7 hari: kalender SEN→MIN berganti, tiap hari Joni ambil gelas baru; 7 gelas berjejer di meja. Kartu angka **Rp175.000** | Wide eye-level depan kedai (statis, hari berganti lewat cahaya) | cerah, tempo santai |
| 5 | 8,70–11,10 | "Sebulan, 750 ribu." | 30 gelas jadi piramida di samping kedai; kaleng kas Darto penuh, Darto senyum lebar. Kartu **Rp750.000** | Medium samping, low-angle kecil ke Darto (dia yang untung) | ceria, Darto puas |
| 6 | 11,10–13,80 | "Setahun, sembilan juta lebih." | Tumpukan setinggi Joni, Joni melirik heran. Label **TAHUN 1** + kartu label **LATTE FACTOR**: "pengeluaran kecil rutin yang diam-diam jadi besar" | Tilt naik mengikuti tumpukan, eye-level | musik mulai naik |
| 7 | 13,80–16,90 | "Dua tahun, delapan belas juta lebih." | Tumpukan melewati atap kedai, Joni mendongak, keringat muncul. **TAHUN 2** · **Rp18.250.000** | High-angle Joni (kecil di bawah tumpukan) | tegang lucu |
| 8 | 16,90–20,30 | "Tiga tahun, dua puluh tujuh juta lebih." | Menara gelas menjulang di atas kampung, warga di bawah tampak kecil. **TAHUN 3** · **Rp27.375.000** | Wide, kamera mundur dan naik (skala menara) | puncak; musik turun ±12 dB di 20,0 (turun, bukan mati) |
| 9 | 20,30–22,40 | "Cukup buat satu motor matic." | TWIST: menara runtuh, gelas berputar lalu tersusun jadi bentuk motor, kilat, lalu jadi **motor matic asli** yang mengkilap + **efek 1: CLING!** | Close-up ditahan, lalu smash cut ke low-angle motor (wow shot) | cerah menyala, musik meledak |
| 10 | 22,40–24,60 | "Hitungnya gampang." | Joni melongo, lalu tersenyum, naik ke motor dengan bangga | Medium eye-level, push-in | riang |
| 11 | 24,60–25,90 | "Berhenti…" | Di atas motor, Joni menoleh: Darto mengangkat segelas kopi dari kedai, Joni tergoda | OTS dari belakang bahu Joni ke Darto (wajah Darto jelas) | jahil |
| 12 | 25,90–27,30 | "…ngopinya… yang susah." | CU Joni deadpan menyeruput kopi di atas motor; Mak Ijah masuk bingkai, tepuk jidat + **efek 2: PLAK!** | Two-shot eye-level, wajah keduanya jelas | lucu, musik punchline |
| 13 | 27,30–29,50 | "Kopi dua puluh lima ribu sehari…" | Kembali ke gelas di meja kedai (cocok dengan shot 1) | Sama dengan shot 1, push-in lebih pelan | cerah |
| 14 | 29,50–31,50 | "…kamu pilih yang mana?" | Layar dibelah: kiri ☕ **KOPI** · kanan 🛵 **MOTOR**, teks kecil "jawab di komentar" lalu kembali ke bingkai shot 1 (LOOP) | Belah layar, statis | cerah |

**Audio:** BGM ceria tanpa putus. Naik bertahap di 11–20 (tiap angka naik 1 nada), turun ±12 dB di 20,0–20,3, meledak di 20,3 (twist), musik jahil di 24,6–27,3. SFX: hentakan gelas 0,2 · "tok" tiap gelas ditumpuk · "kaching" tiap kartu angka · runtuh 20,3 · cling 20,9 · plak 26,6. Target −15 LUFS, musik 4–10 dB di bawah VO.
**Cek viral:** misteri dtk 0 (kopi = motor?) ✓ · peremeh (Joni santai ngopi) ✓ · twist 1 shot wow (menara jadi motor) ✓ · penjelasan berlabel (LATTE FACTOR + kartu angka) ✓ · punchline (tetap ngopi) ✓ · loop kalimat awal = akhir ✓.
**Hal baru:** menara gelas yang tumbuh lalu tersusun jadi motor (instancing ratusan benda). **Perbaikan:** durasi ±31 dtk (video pendek channel kita lebih banyak ditonton) + loop alami.

## Waktu final (dikunci ke VO, 5 Des 2026)
1 0–2,65 · 2 2,65–4,30 · 3 4,30–5,30 · 4 5,30–8,35 · 5 8,35–11,15 · 6 11,15–13,75 · 7 13,75–16,95 · 8 16,95–20,35 · 9a 20,35–21,38 (runtuh & berputar) · 9b 21,38–22,45 (motor) · 10 22,45–24,70 · 11 24,70–26,20 · 12 26,20–27,45 · 13 27,45–29,65 · 14 29,65–31,50.
Perubahan dari rencana: piramida 30 gelas di atas meja (bukan di tanah); menara tumbuh di belakang kanan kedai; shot 7 high-angle diambil dari arah menara supaya wajah Joni yang mendongak terlihat; shot 13 = gelas di meja (depan) vs Joni di motor (latar); shot 14 = kedai + gelas kiri, motor + Joni kanan.
Efek komik 3: TAK! (0,3) · CLING! (21,45) · PLAK! (26,55). Flash putih 21,38.
Render: `node rekam.js kopimotor` → `Kopi Jadi Motor/joni_kopi_jadi_motor_shorts.mp4`.
