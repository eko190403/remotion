# Lampu Botol — Pra-produksi v2 (waktu FINAL mengikuti VO Senja 77,7 dtk → video 80,0 dtk)
> Daftar shot final (34 shot, waktu terkunci ke kata VO) ada di `adegan_lampu_botol.js` (array SHOT). Tabel di bawah = rancangan awal; waktu final: 1a 0,0 · 1b 1,4 · 2a 4,2 · 2b 6,4 · 3a 9,3 · 3b 11,6 · 4a 13,4 · 4b 15,4 · 5 18,0 · 6a 21,1 · 6b 23,6 · 7 25,9 · 8a 28,6 (lampu mati 29,56) · 8b 30,5 · 9 33,3 · 10a 34,9 · 10b 37,9 · 11 40,4 · 12a 42,7 · 12b 44,0 · 13a TWIST 45,6 · 13b 47,5 · 14a 49,0 · 14b 51,0 · 15 54,0 · 16 56,0 · 17 57,8 · 18a 61,4 · 18b 63,5 · 18c 65,8 · 19 67,7 · 20 71,0 · 21 73,8 · 22 77,9.
Gaya Komik Kampung · tanpa blur · nada kagum-hangat, bukan komedi · potongan 2–3 dtk · tak ada 2 shot berurutan dengan sudut & jarak sama · wajah penutur terlihat · low-angle hanya Joni (bertekad) & Darto (merasa unggul) · high-angle Darto saat kalah.
**Prinsip dari bedah Siasat:** cerita yang menang, visual cukup rapi. Tenaga dipusatkan di 3 shot kunci: **HOOK (1)**, **TWIST (13)**, **BENANG (18)**.
**Aturan bocor:** sebelum shot 13 VO tak menyebut gelap/cahaya; petunjuk hanya visual bisu (Mak Ijah memicingkan mata, ruangan remang, lampu menyala siang hari).

## Set (pakai ulang `set-kampung3d.js`)
- **A** Rumah Joni luar: atap **seng** (ganti dari genteng supaya lubang & botol jelas; dialog "genteng" tetap wajar untuk toko), teras, kotak sekring di dinding.
- **B** Rumah Joni dalam: ruang depan sempit tanpa jendela besar, mesin jahit kaki, tumpukan seragam pesanan, bohlam gantung.
- **C** Toko Darto di seberang jalan: papan "TOKO BANGUNAN & LISTRIK", rak genteng, bohlam, token.
- **D** Malam: samping rumah Joni, tong sampah.

## Properti baru (pustaka bersama `properti-botol3d.js`)
botol 1,5 L (bening, air bisa "menyala") · jeriken/botol pemutih · gergaji · dempul/lem · kotak sekring + tuas · mesin jahit kaki (pedal bergerak) · jarum & benang · tong sampah · papan toko · sinar cahaya volumetrik palsu (kerucut aditif, BUKAN blur).

## Kartu gerak (tahap 1 — dibangun di Lab dulu, minta persetujuan)
| Kartu | Tokoh | Gerak | Status |
|---|---|---|---|
| 1 | Joni | Jongkok di atap, menggergaji seng maju-mundur, serpihan | **baru** |
| 2 | Joni | Mengisi botol dari gayung, menuang pemutih (tetes) | **baru** (dari `pegang`/`jongkokRaih`) |
| 3 | Joni | Menekan botol ke lubang, meratakan dempul dengan jempol | **baru** |
| 4 | Joni | Meraih kotak sekring, mencabut tuas | **baru kecil** |
| 5 | Mak Ijah | Menjahit di mesin kaki: kaki mengayuh, tangan mendorong kain; melambat saat listrik padam lalu menoleh | **baru** |
| 6 | Mak Ijah | Memicingkan mata, gagal memasukkan benang 2×, menyodorkan jarum ke Joni (TANAM) | **baru** (+`sodor`) |
| 7 | Mak Ijah | Benang masuk sekali coba, tersenyum (BAYAR) | **baru** (variasi kartu 6) |
| 8 | Darto | Menunjuk ke atas sambil mengejek, tertawa, bersedekap yakin | ada (`tunjuk`, `bicara`, `bersedekap`) |
| 9 | Warga | Berkumpul, ibu-ibu marah, berjejal mengintip di pintu | ada (`warga`, `gestur`, `endap`) |
| 10 | Darto | Melongo diterangi cahaya | ada (`kaget`) |
| 11 | Darto | Membungkuk mengorek tong sampah, tertangkap, memeluk botol, malu | **baru** (dari `terbungkuk`/`jongkokRaih`) |

## Shot list (waktu perkiraan)
| # | Detik | VO / Audio | Gambar & gerak | Kamera (alasan) | Suasana |
|---|---|---|---|---|---|
| 1a | 0,0–1,3 | "Siang bolong," | Mata gergaji menggigit seng, serpihan memercik ke lensa [k1] + teks hantaman **ATAP DIBOLONGIN?!** | HOOK: macro gergaji, push-in cepat | terik putih-kuning, SFX gergaji keras |
| 1b | 1,3–2,6 | "Joni melubangi atap rumahnya sendiri." | Joni di atap seng, matahari di belakang [k1] | Low-angle (Joni bertekad), crane naik sedikit | terik |
| 2 | 2,6–6,0 | Darto: "Atap bagus kok dibolongin, Jon? Entar bocor, beli gentengnya di toko gue ya!" | Darto di depan tokonya menunjuk ke atas, tertawa; warga mulai menoleh [k8] | Low-angle kecil ke Darto (merasa unggul), papan toko terbaca | cerah, musik jenaka-ringan |
| 3 | 6,0–8,6 | "Lalu botol bekas diisi air…" | Dalam rumah **remang** (bohlam kuning kecil ±5 W menyala redup di siang hari): Joni mengisi botol di depan; di latar Mak Ijah memicingkan mata, gagal memasukkan benang, menyodorkan jarum (dialog "Mata Mak udah lamur"); Joni memasukkan benangnya, menepuk bahu ibunya, mengangguk tanpa bicara [k2, k6] (TANAM) | Wide eye-level, kedalaman: Joni depan, Mak Ijah belakang | remang hangat |
| 4 | 8,6–9,8 | "…dan dituangi pemutih." | Tetes pemutih jatuh ke botol, label **PEMUTIH** | Insert top-down | remang |
| 5 | 9,8–12,0 | Darto: "Air dikasih pemutih? Mau nyuci botol?" | Darto + 2 warga tertawa di jendela/pintu | Medium eye-level, wajah Darto jelas | cerah |
| 6a | 12,0–13,6 | "Botol itu ditancapkan ke lubang atap," | Joni menekan botol ke lubang [k3] | High-angle dari atas atap (melihat hasil kerja) | terik |
| 6b | 13,6–15,0 | "celahnya ditambal rapat." | Jempol meratakan dempul melingkar | Macro | terik |
| 7 | 15,0–17,0 | "Terakhir, Joni mencabut sekring listrik…" | Tangan mencabut tuas, *klak*, lampu teras padam [k4] | CU kotak sekring, sisi samping | musik berhenti sesaat |
| 8 | 17,0–19,6 | "…padahal Mak Ijah lagi ngejar jahitan pesanan." | Bohlam di atas mesin jahit padam, mesin melambat, Mak Ijah duduk dalam gelap, menoleh ke pintu; tumpukan seragam [k5] | Medium ¾ eye-level dari sisi tumpukan seragam | gelap, iba |
| 9 | 19,6–21,2 | Warga: "Tega bener tuh anak!" | Ibu-ibu berkacak pinggang, menggeleng [k9] | Medium eye-level, wajah jelas | tegang |
| 10 | 21,2–24,6 | Darto: "Kalau dilihat dari botol sama lubangnya, jelas dia mau nampung air hujan." | Darto bersedekap, mengangguk sok tahu, warga mengangguk [k8] | Low-angle kecil Darto, push-in pelan | cerah, sedikit sombong |
| 11 | 24,6–26,4 | "Warga mengintip ke dalam." | Dari dalam rumah gelap: kepala-kepala warga berjejal di ambang pintu, siluet [k9] | Kamera di dalam, menatap pintu (reveal terbalik) | gelap, musik turun ±15 dB |
| 12 | 26,4–28,6 | "Gelap gulita… sampai awan bergeser." | Awan bergeser membuka matahari, bayangan awan menyapu atap-atap kampung | Wide tinggi, kamera diam | hening, satu nada |
| 13a | 28,6–30,0 | "Rumah tanpa listrik itu…" | Botol di plafon **menyala**, kerucut cahaya menyebar, ruangan terang seketika | Low dari lantai ke plafon, kamera tahan | putih hangat, SFX "wung" |
| 13b | 30,0–31,6 | "…tiba-tiba terang benderang." | Wajah Darto melongo diterangi dari dalam [k10] → smash cut | CU frontal Darto, ditahan lalu smash | musik kembali penuh |
| 14 | 31,6–34,4 | "Namanya pembiasan. Air membelokkan sinar matahari ke seluruh ruangan." | Diagram potongan botol: garis sinar masuk lalu membelok ke segala arah; label **PEMBIASAN** | Macro diagram, push-in | biru-kuning bersih |
| 15 | 34,4–36,4 | "Satu botol seterang lampu lima puluh watt." | Botol & bohlam berdampingan, kartu angka **≈ 50 WATT** | Insert frontal | cerah |
| 16 | 36,4–39,0 | "Pemutihnya? Biar air nggak berlumut bertahun-tahun." | Dua botol: kiri hijau berlumut, kanan bening; label **ANTI LUMUT** (bayar insert 4) | Insert, kamera geser kiri→kanan | cerah |
| 17 | 39,0–41,6 | "Tapi celahnya wajib ditambal rapat, biar nggak bocor." | Hujan di atap: tetes menggelinding melewati dempul, dalam tetap kering; label **TAMBAL RAPAT** | CU atap luar, sedikit high | hujan ringan, aman |
| 18a | 41,6–44,6 | "Dan untuk pertama kalinya, Mak Ijah memasukkan benang ke jarum…" | Tangan Mak Ijah di bawah cahaya botol, benang masuk sekali coba [k7] (BAYAR) | Macro jarum, fokus tajam | hangat keemasan, musik lembut |
| 18b | 44,6–46,6 | "…tanpa minta tolong." | Mak Ijah tersenyum, menoleh ke Joni di pintu yang ikut tersenyum | Medium eye-level dua tokoh | haru |
| 19 | 46,6–49,0 | "Malamnya, Darto ketahuan ngorek tong sampah Joni." | Malam, Darto membungkuk mengorek tong dengan senter HP; botol di atap Joni TIDAK menyala (hanya siang) [k11] | High-angle (Darto kalah) | biru malam, musik jenaka pelan |
| 20 | 49,0–51,4 | Darto: "Sst… gue cuma nyari botol, Jon." | Darto tertangkap, memeluk 3 botol, nyengir malu; Joni di pintu | Medium eye-level, wajah Darto jelas | jenaka-hangat |
| 21 | 51,4–56,0 | "Joni tidak menambah cahaya. Ia hanya memberinya jalan masuk." | Pagi berikutnya: crane naik dari atap Joni yang botolnya berkilau, lalu terlihat atap toko Darto kini juga ada satu botol | Crane naik lambat, high wide | cerah penuh |
| 22 | 56,0–58,0 | (musik) | Bingkai akhir = atap seng siang hari, mirip shot 1b (loop) + watermark | Diam | cerah |

## Cek sebelum lanjut
- [x] Kartu gerak baru (1–7, 11) disetujui di Lab
- [x] VO jadi → sinkron waktu ulang
- [x] `kerangka-adegan.js` + `cek-kamera.js` lolos sebelum cuplik (2 positif palsu ruangan tertutup)
- [x] Audio `audio-lampu.m4a` (buat-audio-lampu.js): −15,2 LUFS
- [ ] Render MP4 — tunggu perintah
- [ ] Hal baru konten ini: kerucut cahaya botol + set dalam-rumah gelap→terang · Perbaikan: pelajaran Siasat (peremeh berkepentingan, penjelasan + catatan keamanan)
