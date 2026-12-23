# Tawar Diam — Pra-produksi v2 (tempo santai)

Kritik v1: tempo terlalu cepat, pesan tidak sampai.
Penyebab: 18 baris di 57 dtk, alur maju-mundur (hook → kilas balik), pesan utama cuma muncul sebagai teks layar, dan penjelasan Pak Darto terburu-buru.

Prinsip v2:
- Alur **lurus** (tidak ada kilas balik), jadi penonton tidak perlu menebak urutan kejadian.
- Setiap baris penting diberi **jeda reaksi** 0,8–1,5 dtk (wajah pendengar).
- Hening benar-benar dibiarkan hening, karena itu inti ceritanya.
- Pesan **diucapkan**, tidak cuma ditulis, lalu teksnya ditahan ±4 dtk.
- Ada satu tips praktis agar penonton bisa langsung mencoba: diam **sambil senyum**.
- Durasi ±85–90 dtk (Shorts maks 3 menit). Kamera tetap pindah angle tiap 1,5–3 dtk, tapi cerita bergerak pelan.

## 1. Naskah v2 (VO)

Penutur: Narator, Joni, Pak Darto, Penjual, Penjual 2. Waktu masih perkiraan; setelah VO direkam, waktu diambil dari `vo/kata.json`.

| # | ±Detik | Penutur | Teks (tag ElevenLabs) |
|---|---|---|---|
| **HOOK** |||
| 1 | 0–3 | Narator | [intrigued] Panci yang sama. Joni bayar sembilan puluh lima ribu. |
| 2 | 3–6 | Narator | [dry] Pak Darto? Enam puluh ribu. |
| 3 | 6–9 | Narator | [playful] Bedanya cuma satu: Pak Darto nggak ngomong apa-apa. |
| **JONI MENAWAR** |||
| 4 | 10–16 | Joni | [pleading, cheerful] Bang, kurangin dong… Saya langganan, lho. Saya ganteng. Nanti saya promosiin ke satu RT! |
| 5 | 17–20 | Penjual | [smiling, patient] Sembilan puluh lima, Mas. Itu udah mentok. |
| 6 | 21–24 | Narator | [calm] Lima menit ngomong… turun lima ribu. |
| **WARUNG** |||
| 7 | 25–29 | Joni | [proud] Pak, saya dapet diskon! Lima ribu! |
| 8 | 30–34 | Pak Darto | [amused, relaxed] Besok ikut saya ke pasar. Tapi janji… kamu diam aja. |
| 9 | 35–37 | Joni | [confused] Nawar… kok diam? |
| **SIASAT** |||
| 10 | 39–40 | Pak Darto | [calm] Panci ini berapa, Bang? |
| 11 | 41–42 | Penjual | [confident] Seratus ribu. |
| — | 42–45 | (hening 3 dtk) | Pak Darto cuma senyum, menatap panci |
| 12 | 45–47 | Penjual | [nervous] …ya udah, delapan puluh lima. |
| — | 47–49 | (hening 2 dtk) | |
| 13 | 49–51 | Penjual | [more nervous] …tujuh puluh lima, deh. |
| — | 51–53,5 | (hening 2,5 dtk) | |
| 14 | 53,5–56 | Penjual | [desperate, laughing] Aduh… enam puluh! Ambil, Pak, ambil! |
| 15 | 56,5–57 | Pak Darto | [calm] Oke. |
| 16 | 58–60 | Joni | [whisper, amazed] Dia… nggak ngomong apa-apa?! |
| **PENJELASAN** (paling pelan, hangat) |||
| 17 | 62–67 | Pak Darto | [warm, slow] Jon… kebanyakan orang itu nggak betah sama hening. |
| 18 | 68–73 | Pak Darto | [warm, slow] Kalau kamu diam, dia yang gelisah. Terus heningnya dia isi… pakai turunin harga. |
| 19 | 74–77 | Pak Darto | [gentle, smiling] Tapi diamnya sambil senyum, ya. Jangan sambil cemberut. |
| 20 | 78–82 | Narator | [warm, slow] Yang paling banyak bicara… biasanya yang paling banyak memberi. |
| **TWIST** |||
| 21 | 84–85 | Penjual 2 | [confident] Seratus. |
| — | 85–87 | (hening 2 dtk) | Joni melotot, gemetar, menahan diri |
| 22 | 87–89 | Joni | [panicked, fast] Ya udah, saya bayar seratus! |
| 23 | 89–90 | Penjual 2 | [surprised] …siap. |
| **PENUTUP** |||
| 24 | 91–95 | Narator | [dry, warm] Kedengarannya gampang. Tapi ternyata… dua detik itu lama sekali. |
| 25 | 96–99 | Narator | [warm] Kamu kuat diam berapa detik? Tulis di komen. |

Catatan rekaman:
- Rekam dengan jeda ±1 dtk antar-baris; hening (—) akan disisipkan saat penyuntingan.
- Narator bicara pelan dan santai, terutama baris 17–20 dan 24.
- Penjual dan Penjual 2 sebaiknya suara berbeda dari Joni dan Pak Darto.
- Kontinuitas harga: Joni 100 → 95 ribu; Pak Darto 100 → 85 → 75 → 60 ribu.

Teks layar:
- Hook: label **Rp95.000** (Joni) dan **Rp60.000** (Pak Darto) berdampingan.
- Hitungan hening **1… 2… 3…**, harga dicoret 100 → 85 → 75 → 60.
- Pesan (ditahan ±4 dtk): **"Yang paling banyak bicara, biasanya yang paling banyak memberi."**
- CTA: **"KOMEN: KAMU KUAT DIAM BERAPA DETIK?"**

## 2. Mood per beat

| Beat | ±Detik | Mood | Suasana |
|---|---|---|---|
| Hook | 0–9 | penasaran-lucu | pasar pagi cerah, dua panci berdampingan |
| Joni menawar | 10–24 | komedi ringan | pasar cerah, ramai |
| Warung | 25–37 | santai, jenaka | warung sore hangat |
| Siasat | 39–60 | tegang pelan-pelan | kontras naik, tepi gelap, detak jam; cerah lagi di "Oke." |
| Penjelasan | 62–82 | hangat, tenang | warung sore keemasan, musik lembut, kamera push-in pelan |
| Twist | 84–90 | tegang, lalu komedi pecah | musik berhenti di "bayar seratus" |
| Penutup | 91–99 | hangat, cerah | close-up Joni malu-malu tersenyum |

## 3. Daftar shot (waktu asli dari `vo-tawar-jeda.wav`, 101,2 dtk)

VO: `ElevenLabs_2026-11-28T15_39_03_Senja…mp3` diolah oleh `buat-vo-jeda.js`, menghasilkan `vo-tawar-jeda.wav` dan `vo/baris.json`.
Latar: **B** lapak panci (terpal oranye) · **C** warung kopi sore · **F** lapak ember (terpal biru) · **E** insert grafis/ECU.
Tempo: shot 1,5–3,5 dtk. Shot terpanjang ada di bagian penjelasan, tapi kamera tetap bergerak pelan. Dip to black hanya saat pindah hari atau tempat.

| # | Detik | Latar | Shot / gerak | Isi | Teks / SFX |
|---|---|---|---|---|---|
| **HOOK** ||||||
| 1 | 0,0–1,9 | B | CRANE: dari atas atap terpal pasar, turun melengkung cepat, berhenti low-angle di dua panci kembar | "Panci yang sama." | "ting" kilau |
| 2 | 1,9–4,4 | B | medium Joni frontal memeluk panci, bangga | "Joni bayar 95 ribu." | label **Rp95.000** pop |
| 3 | 4,4–6,6 | B | medium Pak Darto frontal, santai, mengangkat panci | "Pak Darto? 60 ribu." | label **Rp60.000** pop; Joni menoleh kaget (sisipan 0,5 dtk) |
| 4 | 6,6–8,4 | B | two-shot, Joni melongo ke panci Pak Darto | "Bedanya cuma satu…" | — |
| 5 | 8,4–10,9 | B | CU Pak Darto, bibir terkatup rapat, alis naik, push-in | "…Pak Darto nggak ngomong apa-apa." | teks **DIAM.** |
| **JONI MENAWAR** (hari pertama) ||||||
| 6 | 10,9–13,6 | B | medium Joni 3/4, tangan ke mana-mana, tracking pelan | "Bang, kurangin dong… saya langganan, lho." | ramai pasar |
| 7 | 13,6–15,5 | B | CU Joni menyibak rambut, kedip | "Saya ganteng." | "ting" |
| 8 | 15,5–18,9 | B | OTS dari belakang penjual (wajah Joni terlihat), Joni menunjuk ke kampung | "Nanti saya promosiin ke satu RT!" | — |
| 9 | 18,9–22,6 | B | CU penjual tersenyum sabar, menggeleng pelan | "Sembilan puluh lima, Mas. Udah mentok." | — |
| 10 | 22,6–26,1 | E | insert label harga, push-in lambat | "Lima menit ngomong… turun lima ribu." | **100.000** dicoret jadi **95.000**, "srek", "wah-wah" |
| — | 26,1–26,4 | | dip to black | | |
| **WARUNG** (sore) ||||||
| 11 | 26,4–29,6 | C | medium Joni frontal, mengangkat panci tinggi-tinggi | "Pak, saya dapet diskon! Lima ribu!" | — |
| 12 | 29,6–32,3 | C | CU Pak Darto menyeruput kopi, senyum kecil | "Besok ikut saya ke pasar…" | — |
| 13 | 32,3–34,5 | C | CU Pak Darto meletakkan gelas, menatap Joni, push-in | "Tapi janji… kamu diam aja." | — |
| 14 | 34,5–37,4 | C | CU Joni bingung, kepala miring | "Nawar… kok diam?" | "krik" |
| — | 37,4–37,7 | | dip to black | | |
| **SIASAT** (besok pagi) ||||||
| 15 | 37,7–39,3 | B | medium Pak Darto low-angle, mengangkat panci; Joni kecil di belakang | "Panci ini berapa, Bang?" | — |
| 16 | 39,3–40,8 | B | CU penjual percaya diri, push-in | "Seratus ribu." | label **100.000** |
| 17 | 40,8–42,3 | B | CU Pak Darto senyum tipis, menatap panci (diam) | hening | detak jam, hitung **1… 2…** |
| 18 | 42,3–43,6 | B | Joni berdiri di belakang Pak Darto, tangan mengepal di dada menahan diri, mata melirik kiri-kanan | hening | **3…** |
| 19 | 43,6–46,2 | B | CU penjual mulai gelisah, garuk tengkuk | "…ya udah, delapan puluh lima." | **100 → 85**, "srek" |
| 20 | 46,2–48,1 | B | ECU Pak Darto memutar panci pelan (diam, senyum) | hening | detak |
| 21 | 48,1–49,6 | B | CU penjual lebih dekat, berkeringat | "…tujuh puluh lima, deh." | **85 → 75**, "srek" |
| 22 | 49,6–51,0 | B | CU penjual gelisah: mata melirik, tangan resah di dada, bulir keringat kecil | hening | detak makin keras |
| 23 | 51,0–52,0 | B | CU Joni melotot gugup, mulut setengah terbuka | hening | — |
| 24 | 52,0–55,3 | B | CU penjual pasrah sambil tertawa, angkat tangan | "Aduh… enam puluh! Ambil, Pak, ambil!" | **75 → 60**, BOOM kecil |
| 25 | 55,3–57,0 | B | medium Pak Darto mengangguk, menyerahkan uang | "Oke." | "kaching", cahaya kembali cerah |
| 26 | 57,0–60,4 | B | CU Joni ternganga, berbisik ke kamera | "Dia… nggak ngomong apa-apa?!" | — |
| — | 61,0–61,3 | | dip to black | | |
| **PENJELASAN** (warung, keemasan, musik lembut) ||||||
| 27 | 61,3–65,8 | C | medium Pak Darto frontal sambil ngopi, push-in sangat pelan | "Jon… kebanyakan orang nggak betah sama hening." | — |
| 28 | 65,8–69,2 | C | CU Joni mendengarkan serius, mengangguk | "Kalau kamu diam, dia yang gelisah." | — |
| 29 | 69,2–73,4 | C | CU Pak Darto, gerakan tangan pelan "mengisi" | "Terus heningnya dia isi… pakai turunin harga." | — |
| 30 | 73,4–77,6 | C | CU Pak Darto tersenyum lebar, lalu pura-pura cemberut | "Tapi diamnya sambil senyum, ya. Jangan cemberut." | Joni tertawa kecil (sisipan) |
| 31 | 77,6–84,6 | C | two-shot hangat dari luar warung, dolly mundur pelan | "Yang paling banyak bicara… biasanya yang paling banyak memberi." | teks pesan ditahan ±5 dtk |
| — | 83,55–83,75 | | dip to black (pindah hari) | | whoosh |
| 31b | 83,75–84,9 | F | wide dari balik lapak biru: Joni berjalan pede mendekat, Pak Darto di sampingnya | teks **BESOKNYA…** | ramai pasar |
| **TWIST** (lapak lain) ||||||
| 32 | 84,9–86,0 | F | CU penjual 2 percaya diri | "Seratus." | label **100.000** |
| 33 | 86,0–87,7 | F | ECU Joni push-in: melotot, keringat, bibir gemetar | hening | detak cepat, hitung **1… 2…** |
| 34 | 87,7–89,5 | F | medium Joni meledak, kamera getar | "Ya udah, saya bayar seratus!" | musik scratch berhenti |
| 35 | 89,5–91,3 | F | wide: penjual 2 bengong; Pak Darto di belakang menepuk jidat | "…siap." | "plak" |
| **PENUTUP** ||||||
| 36 | 91,3–96,9 | F | CU Joni lemas memeluk ember, lalu senyum malu, push-in pelan | "Kedengarannya gampang… dua detik itu lama sekali." | "wah-wah" pelan, musik penutup |
| 37 | 96,9–101,2 | F | MCU Joni menatap kamera, malu-malu melambai | "Kamu kuat diam berapa detik? Tulis di komen." | CTA **KOMEN: KAMU KUAT DIAM BERAPA DETIK?** |

## 4. Gerak per tokoh

| Tokoh | Gerak (pakai ulang dari v1 bila ada) |
|---|---|
| Joni | bangga memeluk panci, melongo/menoleh kaget, menawar cerewet, menyibak rambut + kedip, menunjuk jauh, mengangkat panci, bingung kepala miring, berdiri diam di belakang Pak Darto (gugup, melirik), ternganga berbisik ke kamera, mendengarkan + mengangguk, tertawa kecil, menahan diam (melotot, gemetar), meledak, lemas memeluk ember, senyum malu + melambai |
| Pak Darto | mengangkat panci santai, bibir terkatup alis naik, menyeruput kopi, meletakkan gelas, senyum tipis diam, memutar panci, mengangguk + bayar, tangan "mengisi" pelan, senyum lebar lalu pura-pura cemberut, menepuk jidat |
| Penjual | senyum sabar + geleng, percaya diri, garuk tengkuk gelisah, berkeringat, pasrah tertawa angkat tangan |
| Penjual 2 | percaya diri, bengong |
