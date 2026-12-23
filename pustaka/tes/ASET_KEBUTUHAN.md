# Aset yang Dibutuhkan — katalog dari 44 video referensi vs pustaka kita (10 Des 2026)

Sumber: lembar kontak `referensi/semua/_bedah/*_kontak.jpg` (Jadi Gini, Siasat, Dasiman) + inventaris pustaka `tes/*.js`.
Tujuan: membangun "suasana" (lingkungan, cahaya, cuaca, properti, dunia penjelas) agar cerita bisa beragam tanpa mengulang set yang sama.
Status: ✅ sudah ada · 🟡 ada tapi perlu ditingkatkan atau dijadikan umum · ❌ belum ada.

---

## A. Lingkungan (set)
| Set | Dipakai di referensi | Status kita | Catatan |
|---|---|---|---|
| Kampung siang: rumah, pagar bambu, rumput lebat, pohon mangga/pisang, jalan | Mangga, Tembok, Bunga matahari | ✅ `set-kampung3d.js`, `rincian3d.js`, `kebunMangga` | Tambah **lapisan depan** (daun/rumput dekat lensa) sebagai preset |
| Gang sempit + rumah rapat + kabel listrik | Motor gang, Berisik jam 2 | 🟡 rumahKampung | Perlu varian gang 2–3 m + tiang & kabel |
| Kali/sungai + pintu air + saringan + tembok beton | Nyebur kali (8,9 jt) | ❌ | Air mengalir, sampah, garis merah batas |
| Pasar: lapak berderet, daster/baju gantung, terpal | 100 perak (7 jt), Ibu tak nawar | 🟡 `pasar`, `lapak`, `gerobak` | Perlu barang gantung & tumpukan dagangan |
| Warung interior: etalase, toples, kipas, meja panjang | Es teh, Warung utang, Nukerin koin | 🟡 `warung`, `lapakGorengan` | Interior duduk + etalase kaca |
| Minimarket/ruko + parkiran | Tukang parkir | ❌ | Fasad kaca, papan nama, garis parkir |
| Lapangan voli/bola malam + tiang lampu sorot | Lampu lapangan (2,85 jt) | 🟡 `lampuTiang` | Lapangan + jaring + cahaya sorot malam |
| Kolam pancing + saung + loket | Mancing (2,9 jt) | ❌ | |
| Sekolah (gerbang, buku telat, zebra cross) | Murid telat | ❌ | Dekat dengan penonton 13–17 → **prioritas** |
| Terminal/angkot + jalan raya | Angkot | 🟡 jalan, `trukSawit` | Kendaraan angkot |
| Halte + puskesmas + kursi roda | Parkir puskesmas | ❌ | |
| Stasiun + pangkalan ojek | Ojek | ❌ | |
| Kos (kamar, lorong, dapur bersama) | (kita: Selimut) | ✅ `properti-kos3d.js` | Interior terlalu putih rata → tambah tekstur dinding, jendela bercahaya, benda berantakan |
| Kota tua malam (jalan batu, toko, rumah besar) | Dasiman koin (5,8 jt) | ❌ | Di luar dunia kampung, untuk pola C/D |
| Ruang sidang, sel penjara, bank & brankas | Dasiman napi (5 jt) | ❌ | Untuk cerita "dunia lain" |
| Rumah seng/atap, kebun kendi, kebun naga, truk & jalan berlumpur, kedai kopi, ruang lelang | (kita) | ✅ | Bisa dipakai ulang dengan suasana baru |

## B. Suasana cahaya & cuaca (penentu mood; referensi selalu mengubahnya di titik balik)
| Preset | Contoh | Status | Kebutuhan |
|---|---|---|---|
| Siang lembut + bayangan tegas | Mangga, Tembok | 🟡 GRADE cerah | Jadikan preset `suasana3d` bernama |
| Senja ungu-oranye (langit gradasi) | Lampu lapangan 74–78 dtk | ✅ preset `senjaUngu` (suasana3d.js) + transisi `w2`/`m2` | — |
| Malam biru + lampu rumah hangat | Tembok (nobar), Koin, Kali | ✅ `w:"malam"`: awan redup, jendela bawaan rumah kampung menyala, `SuasanaWaktu.lampu/jendela` | Set lain (kos, sekolah) belum mendaftarkan jendelanya |
| Hujan + genangan memantul | Kali, Air hujan | 🟡 `hujan: 1` di SHOT (garis hujan ikut kamera) + preset `hujan` | Genangan/pantulan lantai basah belum |
| Banjir (air naik) | Air hujan, Kali | ❌ | Bidang air naik + benda mengapung |
| Lampu sorot / proyektor / senter | Tembok, Lampu lapangan | ❌ | SpotLight + kerucut cahaya (volumetrik palsu) |
| Gelap total → satu sumber cahaya | Ngintip malam | 🟡 | |
| Kilas balik sepia | (kita: haybox) | ✅ Selimut | Jadikan efek pustaka |
| Warna per lokasi (palet berbeda tiap tempat) | Dasiman | ❌ | Preset grade per set |

**Usulan pustaka baru:** `suasana-waktu3d.js` → `Suasana.pakai(scene, "siang"|"senja"|"malam"|"hujan"|"banjir"|"sepia", {transisi})`, supaya titik balik cukup satu baris.

## C. Properti cerita (benda kunci/bukti)
| Properti | Contoh | Status |
|---|---|---|
| Ember, gayung, panci, kardus, kasur, bantal, selimut, kursi, meja, kalender, jam dinding, HP, uang, koin, toples, papan tulisan, label harga, lonceng, CCTV, buku catatan | banyak | ✅ `properti3d.js` |
| **Layar HP penuh layar** (chat grup WA, notifikasi, riwayat telepon) | Lampu lapangan, Grup WA | 🟡 `hp`, `setLayar` → perlu templat UI chat yang bisa diisi teks |
| **Kertas/surat yang bisa dibaca** (surat kelurahan, catatan, struk) | Kali, Koin, Lampu lapangan | 🟡 `teksKanvas`, `papanTulisan` → perlu "kertas" dengan tulisan tangan + tumpukan struk |
| Buku bon / buku telat / buku pinjam (halaman terbaca) | Kondangan, Murid, Puskesmas | 🟡 `bukuCatatan` → perlu halaman isi |
| Meteran listrik kWh + angka | Lampu lapangan | ❌ |
| Proyektor + layar di tembok (video bergerak di tekstur) | Tembok (10,8 jt) | ❌ |
| Papan harga besar yang angkanya bisa berganti | 100 perak, Air hujan | 🟡 `labelHarga`, `papanHarga` |
| Gembok, kunci, brankas, emas | Koin, Napi | 🟡 |
| Pipa, toren, galon, panel surya, filter | Air hujan (2,6 jt) | 🟡 `selang`, `pompaAir` |
| Kendaraan: motor ✅ (`motorMatic`), truk ✅, mobil ✅ & bus kota ✅ (`properti-jalanraya3d.js`, gerak: `gerak-kendara3d.js`), angkot ❌, sepeda ❌ | | 🟡 |
| Hewan: ayam, kambing, kucing ✅ · ikan, burung, serangga 🟡 | | 🟡 |
| Kursi roda, bendera penyeberang, rompi parkir, helm ✅, terpal | | ❌/🟡 |

## D. Dunia penjelas (satu per video, bergiliran)
| Dunia | Contoh | Status |
|---|---|---|
| **Penampang** (tanah, pipa, dinding, terowongan dipotong) | Napi (terowongan), Kendi (kita) | 🟡 Kendi punya studio penampang → jadikan pustaka |
| **Makro gelap berlabel** (partikel, kuman, serat) | Air hujan (SEDIMEN, KARBON, UV-C) | ❌ |
| **Udara/peta** (letak tempat sebagai kunci twist) | Napi (penjara di sebelah bank) | 🟡 `latarJauh` → perlu kamera udara + peta kampung |
| **X-ray / panas** | (kita: Selimut) | ✅ Selimut |
| **Kilas balik sepia** | (kita: haybox) | ✅ |
| **Tembok/tally/buku penuh coretan** (sudah usang sebagai twist, boleh sebagai latar) | Kali, Kondangan | 🟡 |
| **Diagram kartu katalog** (riset, perbandingan harga) | 100 perak ($44/$49/$54) | 🟡 kartu label kerangka |

## E. Efek & ekspresi
| Efek | Status |
|---|---|
| Ikon "?", "!", keringat, "HEHE", "AHA", kilau ✨, mata spiral/></^^ | ✅ `efek-komik.js`, rig3d simbol → tambah "AHA" & kilau |
| Blur gerak saat meluncur cepat (gaya Dasiman) | 🟡 `sh.blur` per shot |
| Kerumunan (warga berkumpul, kerumunan memakai barang) | ✅ `keramaian3d.js` |
| Uap, asap, percikan air, partikel daun | ✅ sebagian (`uapSembur`, `semburan`, `tekstur-vfx.js`) |

## F. Urutan pembuatan yang disarankan (dampak terbesar dulu)
1. ✅ (10 Des, diuji di `Lab Suasana/`) **`suasana-waktu3d.js`** (siang/senja/malam/hujan + transisi; sepia belum). Semua cerita butuh perubahan suasana di titik balik.
2. ✅ (10 Des) **Lapisan depan otomatis** — kunci SHOT `depan: "rumput"|"daun"|"pagar"|"kusen"`. (rumput/daun/kusen dekat lensa) di kerangka-adegan, karena "kedalaman" adalah beda grafik terbesar kita.
3. **Layar HP penuh + kertas/struk terbaca**: bukti tertulis di dunia cerita, murah dibuat, dan dipakai berulang.
4. **Set Sekolah** dan **set Gang + kali/pintu air**: dunia yang dekat dengan penonton 13–17 tahun.
5. **Proyektor/lampu sorot + kamera udara + makro gelap**: dunia penjelas baru.
6. Set "dunia lain" (kota tua, penjara/bank) hanya bila cerita pola C/D membutuhkannya.

Aset dibuat **saat cerita membutuhkannya** (aturan aset-pakai-ulang), bukan sekaligus. Daftar ini menjadi peta supaya tiap konten menambah 1–2 aset baru yang bisa dipakai ulang.

## G. Ragam tokoh (19 Des 2026)
`gaya-tokoh3d.js` (pembuat: rambut, baju berlapis, celana, alas kaki, topi, jenggot, perawakan) + `warga-baru3d.js` (20 pemeran siap pakai, daftar `WARGA_BARU`). Pasang setelah `tokoh-seri3d.js`. Lihat semua: `Lab Gaya Tokoh/Lab_Gaya.html`; lembar foto: `LEMBAR_TOKOH_BARU_depan.jpg`. Potret cepat: `node potret.js`.
Pilihan kepala `bentuk` (bulat/lonjong/lebar/lancip/kotak/pir/telur) dan `mata` (besar/sayu/jarak). Sarung/rok tokoh baru jatuh di pangkuan saat duduk (`U.rok.pangku`); bersila masih kubah. Pegang batang: arahkan `hadap` sebagian ke atas supaya pergelangan tidak patah. Lembar aksi: `LEMBAR_TOKOH_BARU_aksi.jpg`.
