# Kendi Kebun — Pra-produksi v1.3 (7 Des 2026) — waktu DIKUNCI ke VO (67,6 dtk setelah jeda disisip; video 69,4 dtk)
> Adegan final: `Kendi_Kebun.html` + `adegan_kendi.js` (40 shot, waktu = kata VO di `vo/kata.json`). Tabel di bawah = rencana awal; waktu & urutan final ada di daftar SHOT `adegan_kendi.js`. Jeda VO: +1,0 dtk di 36,5 (Mbah menyeruput teh tanpa VO) & +0,8 dtk di 59,5 (label hemat). Lembar cek: `_lembar_adegan_1..4.png`.
Gaya Komik Kampung · blur hanya bila perlu, ringan & per shot (1a: motion blur singkat saat cangkul menghantam; 1c & 9b: dof ringan agar kendi/akar menonjol dari latar; aberasi tetap 0) · nada kagum-bermanfaat, bukan komedi · potongan 1,5–3 dtk · kamera gaya siasat (eye-level frontal ±50 mm, medium/full, push-in pelan, K.potret/K.frontal) · **kamera dua ketukan**: tiap kalimat zoom ke orang, lalu ke barang yang disebut (dipotong tepat di kata barangnya).
Sudut: default eye-level · low-angle kecil hanya Mbah Darsih saat unggul ("Lewat kaki", penutup) & Ujang saat sok di awal · high-angle Ujang saat kalah (kebun layu).
**Shot kunci (tenaga dipusatkan):** HOOK cangkul (1a) · KONTRAS PAGAR layu vs hijau (8a) · AKAR MEMELUK KENDI (9b).
**Aturan bocor:** sebelum 9b, VO & layar tak menyebut pori/akar/rembes. Petunjuk hanya bisu: kendi kusam dipilih, mulut ditutup batu, "lewat kaki".
**Aturan cerita & ekspresi utuh:** reaksi tokoh selesai sebelum potong; ekspresi berubah bertahap dengan pemicu; mulut hanya bergerak pada penutur (lipsinkron3d + amplop VO); suara VO cocok jenis kelamin (Ujang pria muda, Mbah Darsih nenek).

## Set (pakai ulang set-kampung3d.js + properti-kendi3d.js)
- **A Kebun Mbah Darsih**: tanah retak, 2 bedeng cabai, kendi-kendi tertutup batu di antara tanaman, rumah kayu kecil + bale bambu di teras (teh, dua kendi di bale).
- **B Kebun Ujang** di seberang **pagar bambu rendah** (benda penghubung, tampak di hampir semua shot kebun): pompa merah di atas peti, papan SEWA POMPA, selang hijau melintas.
- **C Sumur kampung** (Properti.sumur) di ujung jalan setapak, tampak di latar wide kebun sejak awal (agar 7a tak muncul tiba-tiba).
- **D Diagram potongan** (studio polos bergaya komik): kendi dibelah dua, titik air merembes, akar.

## Properti baru (properti-kendi3d.js — sudah dibuat)
kendi kusam & glasir · batu · tanamanCabai (layu 0..1) · akarKendi · pompaAir + papan · peti · selang · tanahKering/gembur · gundukan · bongkah. + kendiPotong (diagram rembes), uap, nyamuk, papanHarga, set `SetKampung.kebunKendi` (dua kebun + pagar, rumah, bale, sumur dengan air surut tiruan, kios harga) — diuji di Uji_Set.html.

## Kartu gerak (Lab_Gerak.html)
| Kartu | Tokoh | Gerak | Status |
|---|---|---|---|
| 1 | Mbah Darsih | Mencangkul tanah retak, bongkah terlempar | dicek ✅ |
| 2 | Mbah Darsih | Membungkuk (kaki lurus, rok tak boleh kubah), kendi dipegang di leher → dilepas masuk lubang, tegak, tepuk-tepuk debu di tangan, puas | dicek ✅ |
| 3 | Mbah Darsih | Sentuh kendi glasir, geleng, angkat kendi kusam | dicek ✅ |
| 4 | Mbah Darsih | Tuang gayung ke kendi; batu di tangan kiri dijatuhkan pelan ke mulut kendi | dicek ✅ |
| 5 | Ujang | Tepuk pompa (di atas peti), mengejek, tertawa terbungkuk | dicek ✅ |
| 6 | Ujang | Menyiram selang, keringat, lap dahi, sok | dicek ✅ |
| 7 | Ujang | Murung bertahap → toleh → kaget → bingung + garuk | dicek ✅ |
| 8 | Ujang + Mbah | Cabut kendi berakar, celingukan, ketahuan, malu | dicek ✅ |
| 9 | Ujang | Melangkahi pagar bambu 0,72 m (kaki kanan lalu kiri), celingukan, lalu mengendap | dicek ✅ |
| 10 (perlu) | Mbah Darsih | Duduk di bale minum teh, melirik kebun | pakai Gerak.duduk (ada) |
| 11 | Mbah Darsih | Berjalan memeluk kendi kusam (jembatan 3→4) — kartu lab 10 | dicek ✅ |
| 12 | — | Diagram: kendi belah kusam (rembes + akar) vs glasir (tertahan), uap, nyamuk, papan harga — kartu lab 11 | dicek ✅ (dibesarkan di adegan) |

## Shot list (waktu perkiraan ±47 dtk, naskah v4)
| # | Detik | VO | Gambar & gerak | Kamera (alasan) | Ekspresi · mulut | Suasana |
|---|---|---|---|---|---|---|
| 1a | 0,0–1,5 | "Kemarau panjang," | Cangkul menghantam tanah retak, bongkah ke lensa [k1] + teks **KENDI DIKUBUR?!** | HOOK: low dekat tanah, push-in cepat | — · narator | terik kuning pucat, SFX "duk" tanah |
| 1b | 1,5–2,6 | "Mbah Darsih malah mengubur…" | Mbah membungkuk menurunkan kendi [k2]; cabai di sekitarnya sudah setinggi lutut (tanaman mapan) | K.potret sedang, eye-level ¾ | fokus tenang | terik |
| 1c | 2,6–3,6 | "…kendi di kebun cabainya." | Insert kendi meluncur masuk lubang (ketukan barang), cabai di latar | insert dekat | — | |
| 2a | 3,6–5,6 | Ujang: "Mbah, nanem kendi biar tumbuh guci?" | Ujang di balik pagar menepuk pompa [k5] | medium frontal, sedikit low (sok) | sok/licik · mulut Ujang | jenaka ringan |
| 2b | 5,6–7,6 | "Mending sewa pompa saya, sejam sepuluh ribu!" | Insert papan **SEWA POMPA 10 RIBU/JAM** → Ujang tertawa terbungkuk | insert papan → medium | sok → tertawa | |
| 3a | 7,6–9,0 | "Anehnya, kendi yang mengilap malah ditolak." | Mbah di bale: menyentuh kendi glasir, menggeleng [k3] | medium eye-level | menimbang → datar | petunjuk, "ting" |
| 3b | 9,0–10,4 | "Mbah pilih yang kasar dan kusam." | Insert dua kendi berdampingan, tangan mengangkat yang kusam | insert frontal | — | |
| 3c | 10,4–11,4 | (musik) | **Jembatan:** Mbah berjalan dari teras ke kebun memeluk kendi kusam [k11] | wide, tracking samping | tenang | |
| 4a | 11,4–12,9 | "Kendinya diisi air…" | Mbah menuang gayung ke mulut kendi [k4] | medium ¾ | kalem | |
| 4b | 12,9–14,3 | "…lalu mulutnya ditutup batu." | Macro batu menutup mulut kendi | macro | fokus | |
| 5a | 14,3–16,3 | Ujang: "Airnya diumpetin? Cabainya mau minum lewat mana?" | Ujang tertawa di pagar | medium frontal | tertawa → bingung sejenak · mulut Ujang | |
| 5b | 16,3–17,8 | Mbah: "Lewat kaki, Jang." | Mbah tanpa menoleh, senyum kecil, menepuk tanah di kaki tanaman | CU wajah, low kecil (unggul diam-diam) | senyum kecil · mulut Mbah | nada misterius |
| 6a | 17,8–19,3 | "Seminggu cuma diisi dua kali." | Mbah duduk di bale minum teh; matahari terbit-tenggelam cepat 2× [k10]; label **2× SEMINGGU** | wide eye-level | santai | |
| 6b | 19,3–20,8 | "Ujang? Nyiram tiap pagi." | Ujang menyiram selang, keringat [k6]; label **TIAP PAGI** | medium ¾ | lelah | tempo cepat |
| 6c | 20,8–22,8 | Ujang: "Nanti kalau layu, sewanya saya diskon, Mbah!" | Ujang menoleh ke bale, sok | medium frontal | lelah → sok · mulut Ujang | |
| 6d | 22,8–23,8 | (tanpa VO, musik) | Mbah di bale menyeruput teh, alis naik, melirik kalem ke pagar — diam yang percaya diri | K.potret dekat, low kecil (unggul) | kalem, alis naik · mulut DIAM | jenaka ringan |
| 7a | 24,6–26,4 | "Sebulan kemudian, sumur kampung surut." | Timba sumur turun ke dasar hampir kering; label **SEBULAN KEMUDIAN** | high ke dalam sumur | — | murung, pucat, musik turun |
| 7a2 | 25,6–27,2 | "Pompa Ujang cuma nyedot angin." | Pompa meraung, selang hanya menyembur udara + tetes terakhir; Ujang panik menepuk pompa (ironi) | medium, insert ujung selang | panik kecil | |
| 7a3 | 27,2–28,4 | (lanjut musik di bawah VO berikut) | **Mbah menimba ember dari sumur yang tinggal sedikit** (timba sampai, pompa tidak), membawa ember ke kebun — menjawab "airnya dari mana?" | wide eye-level, sumur & kebun satu bingkai | tenang | |
| 7c | 26,2–28,2 | "Kebun Ujang layu semua…" (take 1) | Ujang murung di antara cabai layu [k7] | high-angle (Ujang kalah) | lesu bertahap | dingin |
| 8a | 28,2–30,2 | (take 2) "…kebun Mbah Darsih hijau lebat, pas harga cabai melonjak." (papan harga naik tampil sekilas di latar kios) | Kamera melintas di atas pagar bambu: kiri cokelat layu, kanan hijau bercabai merah (1 bingkai) | crane/truck pelan menyeberangi pagar | — | terang, musik naik |
| 8b | 30,2–31,7 | Ujang: "Lho… kok bisa?" | Ujang menoleh, kaget lalu bingung, garuk kepala [k7] | CU frontal | kaget → bingung · mulut Ujang | |
| 9a | 31,7–33,7 | "Diam-diam Ujang mencabut satu kendi." | **Jembatan:** Ujang melangkahi pagar mengendap [k9], jongkok, celingukan [k8] | medium eye-level | curiga | misterius |
| 9b | 33,7–35,7 | "Akar cabai memeluknya rapat." | Kendi terangkat, akar putih menjuntai | macro low, push-in | terpana (sisip) | takjub, "wung" |
| 10a | 36,0–38,8 | Mbah (dari belakang): "Airnya rembes pelan, langsung ke kaki cabai, Jang." | Ujang menoleh kaget, Mbah sudah berdiri di belakangnya → cutaway diagram kendi belah: titik air menembus pori ke akar (callback "kaki"); label **TANAH LIAT BERPORI** lalu **BISA HEMAT ± 60–70%** + baris kecil "vs siram gembor · Univ. of Arizona Extension, 2021" | two-shot eye-level → diagram push-in | Ujang kaget → dengar · Mbah tenang · mulut Mbah | label "pop" |
| 10c | 38,8–40,6 | "Yang mengilap, porinya ketutup." | Diagram kendi glasir: air tertahan; label **PORI TERTUTUP**; catatan kecil "Mbah isi ± 2× seminggu · sesuaikan tanah & cuaca" | insert | — | |
| 11a | 42,8–45,0 | Mbah: "Mau sewa kendi Mbah? Sejam sepuluh ribu." | Kembali ke two-shot: Ujang memeluk kendi, nyengir malu; Mbah geli | two-shot, wajah Mbah frontal | Mbah geli · Ujang malu · mulut Mbah | cerah |
| 11b | 45,0–47,0 | (musik) | Ujang tertawa malu, Mbah terkekeh; bingkai akhir = kebun kendi berbatu (mirip hook, loop) + watermark | wide, diam | senang | cerah |

## Cek sebelum lanjut
- [ ] Lab gerak 1–11 disetujui user (semua sudah dicek Claude, lembar: _lembar_lab.png)
- [x] Set kebun dibangun & dicek (Uji_Set.html, lembar: _lembar_set.png)
- [x] VO direkam user (narator ±125 Hz, Ujang ±190 Hz, Mbah ±175–190 Hz; 15/15 baris selaras whisper) → waktu shot dikunci ke kata
- [x] `kerangka-adegan.js` + `cek-kamera.js` lolos (semua shot) · cuplik 44 titik dicek
- [x] Audio `audio-kendi.m4a` (buat-audio-kendi.js): musik tak putus ikut mood 11 bagian, 30 SFX pelan, master −15,1 LUFS, musik ±6–9 dB di bawah VO (sidechain)
- [x] Adegan disetujui user ("lakukan", 7 Des)
- [x] Render `kendi_kebun_shorts.mp4` (1080×1920, 30 fps, 69,4 dtk, ±7 Mbps, −15,1 LUFS; audio master dipasang ulang karena rekam.js menormalkan ke −14)
- [x] Jurnal: hal baru = diagram potongan kendi (air merembes) + tanaman layu bertahap · perbaikan = rok tak boleh jongkok (bungkuk kaki lurus)
