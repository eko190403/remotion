# Jangan Rush — usulan pemeran (21 Des 2026). DISETUJUI user 21 Des; tokoh dibuat di tokoh-rush.js, lembar LEMBAR_TOKOH.jpg menunggu persetujuan

Sudah tampil sebagai pemeran: Alpukat Gundul (lastri, bu_retno, pak_dul, kang_asep, mbak_sinta, jaka) dan Nol Kill (ucup, jaka, rizal, tegar, galih, dion, bagas, nia). Semua cowok muda di warga-baru3d.js sudah dipakai di Nol Kill, jadi pemeran utama dibuat baru.

| Peran | Sumber | Ciri (harus beda rambut, baju, perawakan) |
|---|---|---|
| **Raka** (gamer, ±20 th, utama) | BARU, `GayaTokoh.buat("raka")` | Kurus tinggi, rambut belah tengah agak gondrong, hoodie hitam dengan list hijau neon, headset di leher, celana jogger abu, sandal jepit. Ekspresi dasar santai, mata agak sayu (begadang). |
| **Pak Broto** (juragan telur, rival) | BARU, `GayaTokoh.buat("pak_broto")` | Gempal dan buncit, kumis tebal melengkung, botak atas, kaos polo kuning telur, topi pet, kalung emas dan jam emas, celana bahan coklat. Beda jelas dari Pak Dul (Alpukat: hawai hijau, rambut). |
| Pembeli pertama di lapak | `bu_yayuk` | Ibu warung, belum pernah jadi pemeran |
| Pembeli / pejalan pasar | `wati`, `mang_ujo`, `pak_haji` | Belum pernah jadi pemeran |
| Antrean ayam telur asin | `pak_basuki`, `mbah_giman`, `wati`, `bu_yayuk` + warga latar | Pak Broto ikut antre di sini (bagian 8) |

## Catatan
- Pemeran utama laki-laki, jadi aturan wajah "ayu" tidak berlaku. Wajah Raka tetap dicek dari dekat di LabMuka sebelum adegan.
- Suara: NARATOR SEMUA, termasuk ejekan Pak Broto (user 21 Des).
- Setelah disetujui: lembar foto Raka + Pak Broto (depan, samping, dekat wajah) untuk dicek sebelum lanjut.

## Hasil pembuatan (21 Des)
- `tokoh-rush.js`: `Rig3D.buat("raka")`, `Rig3D.buat("pak_broto")`. Lab: `LabTokoh.html`, foto: `node potret.js <out.jpg> <w> <h> '<json>'`.
- Raka: rambut `ombak` (gondrong terlalu feminin; catatan: Tegar figuran Nol Kill juga ombak), hoodie hitam rib hijau neon, headset di leher, jogger abu, sandal hitam-hijau.
- Pak Broto: polo kuning (luar kerah lipat, tanpa kancing: kancing pada baju tertutup jatuh di punggung), topi pet biru tua, kalung emas di luar baju, jam emas, kumis tebal.
- Tambahan pustaka bersama `gaya-tokoh3d.js` (cadangan: `_cadangan_gaya-tokoh3d.js`): topi `pet`, pernik `headset`, pernik `kalungLuar`.
