# Lampu Buah Naga — Pra-produksi v0.1 (7 Des 2026)
Naskah: naskah.md v4 FINAL (nilai user 9/10, 231 kata). Pemeran: Pak Wiryo (`pak_wiryo`), Bu Sanggul (`warga_bu_sanggul`, suara WANITA).

## Pustaka baru (bersama): ../properti-naga3d.js
tiangNaga (tiang beton + ban bekas + kaktus sayap-tiga bergerigi; set mekar/kuncup/buah/rimbun) · bungaNaga (mekar 0..1, 70 benang sari + kepala putik) · buahNaga · lampuBohlam (tudung, halo, genangan cahaya di tanah, nyala 0..1) · serangga · kurungan · timbanganDuduk (jarum kg) · keranjangBuah · SetKampung.kebunNaga (40 tiang + 40 lampu berkabel, tiang PLN + meteran, pagar jalan, kurungan di bawah lampu, kebun tetangga tanpa lampu, gubuk, lapak "TERIMA BUAH NAGA"; setMalam/setLampu/setTanaman/setTetangga/setSerangga/setLapak)
Uji: Uji_Set.html (#0–9), lembar `_lembar_set.png`.

## Kartu gerak (Lab_Gerak.html, gerak-naga.js) — lembar `_lembar_lab.png`
| # | Tokoh | Gerak | Untuk baris | Status |
|---|---|---|---|---|
| 1 | Wiryo | tekan saklar (telunjuk kiri) → lampu menyala berurutan → menatap lampu, senyum | 01 | dicek Claude |
| 2 | Wiryo | naik tangga lipat 0,8 m (lengan Wiryo pendek: bahu 1,07 m, jangkauan ±0,57 m), pasang/putar bohlam di depan wajah → menyala, senyum | 08, 15 | diperbaiki (masukan user) |
| 3 | Wiryo | bungkuk angkat kurungan → jalan → taruh; ayam mengikuti | 10 | dicek Claude |
| 4 | Wiryo | diejek: menoleh, senyum, angguk (pegang bohlam) | 12 | dicek Claude |
| 5 | Sanggul | lewat, berhenti, menunjuk lampu, nyinyir + bicara | 06–07, 11 | dicek Claude |
| 6 | Sanggul | tangan di pinggang, telunjuk mengibas, menyapu pandang, ketus | 13–14 | dicek Claude |
| 7 | Sanggul | bersandar di pagar, intip → terantuk 2× → tidur (tanpa duduk: rok aman) | 16 | dicek Claude |
| 8 | Sanggul | bawa timbangan → taruh di meja → tangan bertaut, kikuk, bicara | 22–23 | dicek Claude |
| 9 | Wiryo | petik buah (putar lepas) → masukkan keranjang | 20–21 | dicek Claude |
| 10 | Wiryo | angkat buah, bicara kalem "Dua puluh ribu, Bu." | 24 | dicek Claude |
| 11 | Berdua | Sanggul menjepit uang terbentang (miring ke kamera), Wiryo menadah lalu menggenggam; Sanggul menarik tangan ke depan perut | 25 | diperbaiki (masukan user) |
| 12 | Sanggul | di lapak musim panen: taruh buah di timbangan, kibas "murah", sok | 04–05 | dicek Claude |

## Cek sebelum lanjut
- [ ] Set & kartu gerak disetujui user
- [ ] Shot list + kamera (kerangka-adegan.js + cek-kamera.js)
- [ ] VO direkam user

## Perbaikan masukan user (7 Des)
- Bohlam: tangan dulu tak sampai (lampu 2,32 m di atas kepala besar) → tangga lipat 0,8 m, bohlam di depan-samping wajah agar wajah tetap terlihat.
- Buah naga: sisik dulu duri kuning mencuat → sisik daun pipih rebah ke kulit, gradasi magenta → hijau (4 baris × 5). Keranjang: buah rebah tersusun (cincin 6 + atas 3), tak tembus dinding. Lembar: `_lembar_buah.png`.
- Uang: dulu kepalan beradu & uang tak terbaca → dijepit (cubit), terbentang miring ke kamera, diterima telapak terbuka.

## Produksi (7 Des)
- [x] VO user → `vo/final.wav` (111,6 dtk, dipercepat 1,2× + jeda), `kata-naga.js`, `amplop-naga.js`
- [x] `adegan_naga.js` + `Lampu_Buah_Naga.html`: 61 shot dikunci ke kata VO, DUR 112,2 dtk, loop ke hook. `cek-kamera.js`: 0 masalah. Lembar still: `_lembar_adegan_1..4.png` (+ `_lembar_ulang_*`).
- [x] `buat-audio-naga.js` → `audio-naga.m4a` (−15 LUFS)
- [x] Entri `naga` di `rekam.js` → render: `node rekam.js naga` (menunggu perintah user)
