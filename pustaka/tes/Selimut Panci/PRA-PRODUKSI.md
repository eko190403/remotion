# Selimut Panci — Pra-produksi v0.1 (9 Des 2026)
Naskah: naskah.md v3 (disetujui user 9 Des, 220 kata, ±97–101 dtk). VO menyusul dari user.

## Pemeran baru (tokoh-seri3d.js, helper `remaja()` = bentuk Pak RT skala 0,93, kepala 0,29)
- `anak_kos` ("dia"): kaos biru muda polos, training abu, rambut rapi. Tidak bicara.
- `riko`: kaos merah bergaris putih, celana pendek hitam, rambut jabrik (9 kerucut).
- `bu_kos`: daster ungu bermotif bunga, rambut kuncir + 6 rol rambut warna-warni.
- `agen_gas`: kaos & topi hijau tua, kumis, celana kerja coklat.

## Pustaka baru (bersama): ../properti-kos3d.js
- `Properti.tabungMelon({label})`, `komporGas()` (api biru + pijar, `setApi`), `panciNasi()` (`setIsi` berair→pulen, `setTutup`), `selimutPanci()` (lembaran grid menutup benda bulat/kotak, `set(s, pusat, bentuk)`), `kardusTerbuka()` (`setLipat`), `handukBungkus()`, `uapSembur()` (semburan WOW lalu mengepul).
- `SetKampung.kos`: kos putra 4 kamar menghadap +Z, kamar 2 = interior "dia" (kasur lantai, poster fiktif, gitar, kipas, lemari plastik, baju di lantai; dinding depan bisa dipotong `setPotong`), kamar 3 Riko berantakan, dapur bersama (3 kompor, 4 tabung berlabel UDIN/RIKO/KMR 2/AGUS, kalender + coretan `setCoret`, jam), jalan, lapak "AGEN GAS LPG" di seberang (`setJualSelimut` papan "SELIMUT PANCI Rp25.000"), panci berselimut di lorong (`setLorongPanci`).
- Uji: Uji_Set.html (#0–13), lembar `_lembar_set_a.jpg`, `_lembar_set_b.jpg`.

## Catatan uji set
- Tabung sempat tersembunyi di balik panel meja → meja dapur dibuat terbuka, tabung di depan bawah meja.
- Selimut motif garis kuning terbaca "jaring" → flanel kotak merah-biru tua.
- Tutup kardus menembus selimut → `setLipat(1)` saat diselimuti.
- Tokoh diarahkan menghadap kamera lewat `hadap()` (arah 0 = menghadap +Z).
- Sisa (dikerjakan di tahap adegan): uap kurang terlihat dari kamera tinggi; panci berselimut di lorong terlalu runcing dari jauh.

## Kartu gerak (Lab_Gerak.html, gerak-selimut.js) — lembar `_lab_a.jpg` (1–5), `_lab_b.jpg` (6–10), `_lab_c.jpg` (11–15)
| # | Tokoh | Gerak | Baris | Status |
|---|---|---|---|---|
| 1 | Dia | jongkok di kasur di belakang panci, tarik selimut dari kiri menutup panci, tepuk 2× dengan sayang | 01–02 | dicek Claude |
| 2 | Dia | jongkok di samping panci berselimut, menoleh ke Riko, senyum tipis, berdiri | 06 | dicek Claude |
| 3 | Dia | di depan kompor, melirik jam dinding, memutar tombol, api padam | 08 | dicek Claude |
| 4 | Dia | pegang 2 kuping panci, angkat dari kompor, mundur membawa panci | 09 | dicek Claude |
| 5 | Dia | jongkok: handuk membungkus panci di kardus, tutup kardus rebah, selimut ditarik menutup | 09 | dicek Claude |
| 6 | Dia | jongkok angkat tabung: berat (badan condong, tangan kiri mengimbangi), turunkan, senyum | 15 | dicek Claude |
| 7 | Riko | di kompor api besar, HP di tangan kanan, mata ke HP, nyengir | 04 | dicek Claude |
| 8 | Riko | berpegangan kusen pintu, condong melongok, bicara ngejek | 05–06 | dicek Claude |
| 9 | Riko | angkat tabungnya: enteng sampai ke telinga, digoyang, heran → kesal | 14 | dicek Claude |
| 10 | Riko | mengendap ke panci, jongkok, menyibak selimut | 17–18 | dicek Claude |
| 11 | Riko | tutup panci terangkat, tersentak mundur, tangan terbuka, melongo | 19 | dicek Claude |
| 12 | Bu Kos | jalan lewat, tangan menutup mulut menahan tawa, berhenti, menoleh, bicara | 10–11 | dicek Claude |
| 13 | Agen gas | melirik tabung, mengusap dagu, curiga | 16 | dicek Claude |
| 14 | Agen gas | menepuk tumpukan selimut 2×, menoleh ke kamera, nyengir | 30 | dicek Claude |
| 15 | Riko | menyelimuti pancinya sendiri, menepuk, senang | 27 | dicek Claude |

Pelajaran lab: tokoh menghadap −z (arah P) → tangan KIRI ada di sisi −x dunia (kartu 8 sempat menyilang). Panci dibawa tokoh harus di atas tinggi meja (0,8) saat masih dekat meja, baru turun setelah tokoh mundur. HP lebih terbaca bila ditaruh langsung di depan wajah lalu tangan menyusul (GX.pegang membuat HP tenggelam di telapak).
Disempurnakan (9 Des, permintaan user): Riko (8) berdiri lebih dekat kusen, siku menekuk, bersandar; Bu Kos (12) ekspresi khusus bermata terbuka + ledekan ramah (alis tidak galak), mata "terpejam" di still sebelumnya ternyata kedipan otomatis; tumpukan selimut (14) warna linear.

## Berikutnya
- [x] Set & 4 tokoh disetujui user (9 Des, "udah bagus sih")
- [ ] Kartu gerak disetujui user
- [ ] VO user → kunci waktu shot ke kata VO

## v5b (11 Des 2026) — set, VO, shot list, kartu gerak baru
- Set v5 dibenahi (properti-kos3d.js `o.warung`): jendela loket ber-teralis dapur↔warung, kompor mawar + dandang di baliknya, selang cabang tabung RIKO → lemari → lubang → kompor warung. Uji: Uji_Set_v5.html, `_lembar_set_v5.jpg`.
- VO v5b: buat-vo-v5.js (jeda 0,26, atempo 1,1, perata per kalimat vo/ratakan.py) → 83,75 dtk, 2,34 kata/dtk. Arsip v4 di vo/arsip_v4/.
- Shot list: SHOTLIST_V5B.md (46 shot, disetujui user 11 Des).
- Aset baru (pustaka): `Properti.sendokSayur()`, `Properti.celemek(k)` (menempel ke badan lewat raycast), `Properti.stopkontak()`, `Properti.kertas7Hari()` (`setCoret`).
- Kartu gerak v5 (Lab_Gerak_v5.html, gerak-v5.js) — lembar `_lab_v5_a.jpg` (G1–G8), `_lab_v5_b.jpg` (G9–G13): dicek Claude, menunggu persetujuan user.
  Pelajaran: tokoh yang menggeledah/menelusuri benda di sampingnya → letakkan benda di samping-depan & badan diputar 3/4 ke kamera; dua tokoh menghadap arah berlawanan tak bisa sama-sama terbaca wajahnya.
