# Ember Bocor — Pra-produksi v2 (mengikuti VO final 86 dtk)

9:16 Shorts. VO: `ElevenLabs_2026-11-27T15_10_28_Senja_pvc_s50_sim75_v4.mp3` (86,0 dtk, satu suara).
Waktu kata dari `vo/kata.json`. Semua teks layar & SFX dipasang tepat di kata yang diucapkan.
Pesan: sebelum sibuk cari uang lebih banyak, tambal dulu "lubang" pengeluaran kecil.

## 1. Naskah final (VO, disetujui)

| Detik | Penutur | Teks |
|---|---|---|
| 0,0–6,4 | Narator | Joni sudah sepuluh kali bolak-balik ke sumur. Tapi gentongnya nggak pernah penuh. Kenapa? |
| 6,9–10,6 | Pak RT | Jon, kamu ngisi gentong apa nyiram jalan? |
| 11,0–13,5 | Joni | Saya kurang cepat, Pak. Harus lebih rajin. |
| 13,8–22,9 | Narator | Besoknya Joni berangkat subuh. Larinya lebih kencang. Capek, jelas. Hasilnya? Gentong masih setengah. |
| 23,2–25,6 | Joni | Ya sudah, saya ganti ember yang lebih besar. |
| 25,6–32,7 | Narator | Embernya gede, bahunya pegal, napasnya ngos-ngosan. Dan hasilnya… sama aja. |
| 33,2–37,9 | Nenek | Jon, kamu bukan kurang air. Embermu yang bocor. |
| 38,5–67,7 | Narator | Joni baru sadar. Selama ini dia sibuk menambah air, tanpa pernah melihat lubangnya. Dan banyak dari kita, persis kayak Joni. Gaji naik, kerja lembur, cari sampingan. Tapi uangnya tetap nggak tersisa. Soalnya, bocornya kecil-kecil. Kopi 25.000 tiap hari. Ongkir. Langganan yang lupa dibatalkan. Kelihatannya sepele. Tapi sebulan, kopi itu saja sudah 750.000. |
| 67,9–72,8 | Nenek | Tambal dulu lubangnya, Jon. Baru ember sebesar apa pun ada gunanya. |
| 73,3–85,6 | Narator | Joni menambal ember itu. Pelan-pelan. Dan untuk pertama kalinya, gentongnya penuh. Jadi, sebelum sibuk cari uang lebih banyak, cek dulu embermu. Bocornya di mana? |

## 2. Aturan visual
- Garis 180°: sumur di kiri layar, rumah dan gentong di kanan. Joni yang membawa air selalu bergerak kiri → kanan.
- Lensa: 24–28 mm untuk aksi/lari, 40–50 mm untuk dialog, 85 mm untuk detail lubang/tambalan.
- Penutur (Pak RT, Joni, Nenek) selalu frontal atau 3/4, medium ke close-up.
- Figuran (Pak Darto, ayam) hanya bereaksi.
- Potong setiap 1,5–3 dtk, kamera selalu bergerak (push-in dominan), `genggam` 0.2–0.4, dof/blur 0, pakai `aman-shorts.js`.
- Latar tidak boleh bertahan lebih dari 6 dtk.
- Teks layar maksimal 2 kata, hanya di momen hantaman.

## 3. Latar

| Kode | Latar | Cahaya |
|---|---|---|
| A | Sumur timba (`Properti.sumur`) | pagi cerah |
| B | Jalan kampung (`SetKampung.jalan`) | pagi cerah |
| C | Halaman rumah + gentong | pagi cerah |
| D | Studio close-up ember (latar polos hangat) | key lembut |
| E | Jalan kampung subuh | biru tua–jingga, lampu menyala |
| L | Samping rumah / gudang, ember jumbo tergantung | pagi |
| F | Meja kerja: ember berlabel GAJI | lampu meja |
| G | Kamar malam: laptop, jam dinding 23.00 | cahaya layar biru |
| H | Warung kopi: meja, gelas kopi | hangat |
| I | Teras: kardus paket, HP | siang |
| J | Kalender abstrak: 30 gelas kopi + angka | studio grafis |
| M | Teras sore (penutup) | senja keemasan |

## 4. Daftar shot (42 shot)

| # | Detik | Latar | Shot / gerak | Isi | Teks / SFX (di kata) |
|---|---|---|---|---|---|
| 1 | 0,0–1,4 | A | ECU low, dolly mundur cepat | **HOOK:** ember ditarik keluar sumur, air menyembur dari 6 lubang | splash · musik ceria masuk |
| 2 | 1,4–3,1 | B | tracking samping low, 28 mm | Joni lari bawa ember, air muncrat tertinggal | teks **10×** di "sepuluh" · langkah cepat |
| 3 | 3,1–4,8 | C | medium 3/4, push-in | Joni menuang ke gentong: cuma 3 tetes | tetes ×3 di "penuh" |
| 4 | 4,8–6,4 | C | top-down ke gentong, push-in | Gentong kosong, Joni melongok dari tepi | teks **KENAPA?** · "boing" |
| 5 | 6,4–8,6 | B | medium Pak RT frontal sedikit low, push-in | Pak RT berhenti, tangan di pinggang, meledek | — |
| 6 | 8,6–10,6 | B | wide, truck kanan | Pak RT menunjuk jalan basah; ayam minum dari genangan; Pak Darto kecil di pagar menahan tawa | "petok" |
| 7 | 10,6–12,2 | C | CU Joni 3/4 (reverse, rumah di belakang) | "Saya kurang cepat, Pak." | — |
| 8 | 12,2–13,8 | C | medium low, push-in lalu whip | Joni kepal tangan semangat, lari keluar frame, air menciprat Pak RT | swoosh · splash |
| 9 | 13,8–15,8 | E | wide low, crane turun | Subuh: ayam berkokok di pagar, lampu jalan menyala, Joni lari masuk frame | kukuruyuk di "subuh" |
| 10 | 15,8–17,9 | E | tracking samping, 24 mm | Joni lari lebih kencang, semburan air memanjang | langkah lebih cepat |
| 11 | 17,9–19,6 | E | drone top-down, naik | Jejak air zig-zag di jalan; Joni ngos-ngosan | napas berat di "capek" |
| 12 | 19,6–21,2 | C | medium, push-in | Joni menuang, sedikit air masuk | byur kecil |
| 13 | 21,2–23,0 | C | top-down gentong | Gentong terisi setengah | teks **SETENGAH** di "setengah" |
| 14 | 23,0–25,6 | L | medium Joni frontal, push-in | Joni menunjuk ember jumbo yang tergantung: "saya ganti ember yang lebih besar" | "ting" |
| 15 | 25,6–27,3 | B | low-angle hero, crane naik | Joni mengangkat ember **JUMBO**, lutut gemetar | "ta-da" kecil di "gede" |
| 16 | 27,3–28,8 | B | CU bahu → wajah, push-in | Joni memijat bahu, meringis | "krek" di "pegal" |
| 17 | 28,8–30,4 | A | wide samping, drift | Joni bersandar di sumur, ngos-ngosan | napas berat |
| 18 | 30,4–32,9 | C | over-shoulder ke gentong | Ember jumbo dituang, gentong tetap setengah; Joni lemas | musik berhenti · "wah-wah" di "sama aja" |
| 19 | 32,9–35,4 | C | medium Nenek frontal, push-in | Nenek datang dari pintu: "Jon, kamu bukan kurang air." | musik lembut masuk |
| 20 | 35,4–38,2 | D | ECU dasar ember, 85 mm, tilt | Jari Nenek menunjuk lubang-lubang | teks **BOCOR** di "bocor" · tetes |
| 21 | 38,2–40,5 | C | ECU wajah Joni, push-in cepat | Joni tersadar, mata membesar | "ding" di "sadar" |
| 22 | 40,5–42,6 | D | orbit pelan | Ember diangkat, air mengalir dari tiap lubang | gemericik |
| 23 | 42,6–44,7 | B | drone naik tinggi | Jejak air panjang dari sumur ke rumah: semua air terbuang di jalan | angin pelan |
| 24 | 44,7–48,3 | F | dolly maju melewati ember, match-cut | Ember berubah jadi ember berlabel **GAJI** di meja kerja; Joni duduk | whoosh transisi di "kita" |
| 25 | 48,3–49,5 | F | CU, push-in | Lembaran uang dituang ke ember GAJI | teks **GAJI NAIK** · kertas uang |
| 26 | 49,5–50,5 | G | medium, cahaya layar | Joni mengetik di laptop, jam dinding 23.00 | teks **LEMBUR** · ketik cepat |
| 27 | 50,5–51,9 | G | CU HP, push-in | Notifikasi pesanan jualan online | teks **SAMPINGAN** · "ting" |
| 28 | 51,9–53,6 | F | top-down ember GAJI | Uang di ember menyusut, lembar uang keluar dari lubang | gemerisik |
| 29 | 53,6–56,6 | D | ECU satu lubang, 85 mm | Satu lembar uang tersedot keluar lubang kecil | "srut" di "kecil-kecil" |
| 30 | 56,6–58,9 | H | medium low, push-in | Joni menyeruput kopi; label harga **25.000** pop | "pop" di "kopi" · seruput |
| 31 | 58,9–60,3 | I | medium | Kardus paket diantar, stiker **ONGKIR** | ketuk pintu di "ongkir" |
| 32 | 60,3–62,1 | I | CU HP | Notif "Langganan diperpanjang otomatis", saldo terpotong | "ting" + "srek" |
| 33 | 62,1–63,6 | F | medium frontal | Joni angkat bahu santai, senyum | — (teks **SEPELE?**) |
| 34 | 63,6–65,6 | J | zoom-out pelan | 30 gelas kopi muncul satu per satu di kalender | "tok-tok" cepat |
| 35 | 65,6–67,8 | J | push-in cepat + getar | Angka menghitung 25.000 → **750.000** | BOOM di "750.000" |
| 36 | 67,8–70,1 | C | medium Nenek frontal | Nenek menyodorkan gulungan selotip ke Joni | — |
| 37 | 70,1–73,2 | C | two-shot 3/4, push-in | Nenek bicara lembut; ember jumbo & ember kecil di samping | musik hangat |
| 38 | 73,2–75,4 | D | CU tangan Joni | Tambalan **KOPI · ONGKIR · LANGGANAN** pop satu per satu | *tuk-tuk-tuk* |
| 39 | 75,4–76,8 | D | ECU, push-in lambat | Tambalan terakhir ditekan pelan | ketuk pelan di "pelan-pelan" |
| 40 | 76,8–80,2 | C | wide low tracking → top-down | Joni jalan santai, sekali tuang, gentong penuh dan luber | byurrr + "ting" · teks **PENUH!** di "penuh" |
| 41 | 80,2–84,7 | M | medium → CU, push-in | Teras sore: Joni duduk tersenyum, lalu menatap kamera sambil mengangkat dompet | musik turun |
| 42 | 84,7–86,0 | M | CU statis kecil | Koin jatuh dari bawah dompet; Joni muka datar ke kamera | cring-cring · teks **BOCORNYA DI MANA?** |

Cek latar (maks 6 dtk): B 6,4–10,6 (4,2) · C 10,6–13,8 (3,2) · E 13,8–19,6 (5,8) · C 19,6–23,0 (3,4) · C 30,4–35,4 (5,0) · F 44,7–49,5 (4,8) · C 67,8–73,2 (5,4) · M 80,2–86,0 (5,8). Semuanya ≤ 6 dtk.

## 5. Status aset

**Sudah ada:**
- Tokoh: Joni, Pak RT, Pak Darto, Nenek
- Properti: ember, ember jumbo, gentong (isi bisa diatur), sumur, semburan air, tambalan berlabel
- Set: jalan kampung, rumah, halaman (A, B, C, D, L)
- Hewan: ayam

**Perlu dibuat:**
1. Suasana subuh (E) dan senja (M): varian cahaya set kampung.
2. Ember berlabel GAJI dan uang kertas (lembar jatuh, tersedot lubang).
3. Meja kerja, laptop, jam dinding, kamar malam (F, G).
4. HP dengan layar notifikasi (pesanan, langganan).
5. Gelas kopi dengan label harga, warung kopi sederhana (H).
6. Kardus paket berstiker ONGKIR (I).
7. Kalender + 30 gelas kopi + penghitung angka (J).
8. Dompet + koin jatuh.
9. Gulungan selotip (tambalan); label tambalan diganti **KOPI · ONGKIR · LANGGANAN**.

## 6. Gerak per tokoh

| Tokoh | Status | Gerak |
|---|---|---|
| Joni | sudah | lari bawa ember, menuang, melotot, angkat jumbo |
| Joni | perlu | kepal semangat, menunjuk, pijat bahu, bersandar ngos-ngosan, lemas, tersadar, mengetik, menyeruput kopi, angkat bahu, menambal, jalan santai, duduk + dompet |
| Pak RT | perlu | berhenti, tangan di pinggang, meledek, menunjuk jalan, kena cipratan |
| Pak Darto | perlu | menahan tawa di pagar |
| Nenek | perlu | jalan dari pintu, menunjuk lubang, menyodorkan selotip, bicara lembut |
