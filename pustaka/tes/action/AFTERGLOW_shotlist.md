# AFTERGLOW — Shot List & Kamera (draf 1)
9 Desember 2026 · 9:16 · 90 detik · 30 fps · dasar: AFTERGLOW_revisi.md (Revisi 4)

Singkatan kamera: **WS** wide, **FS** full, **MS** medium, **MCU** medium close-up, **CU** close-up, **ECU** extreme close-up, **POV**.
Lensa dalam mm (bingkai potret, `Sinematik.lensa`). Gerak: *push* (maju pelan), *pull* (mundur), *track* (ikut tokoh), *orbit*, *crane*, *whip* (sapu cepat), *shake* (guncang benturan).
Sudut ikut emosi: low-angle hanya untuk tokoh yang sedang unggul, high-angle untuk yang kalah/terpojok, default eye-level.
Zona aman: hal penting di luar 1/5 bawah & tepi kanan (aman-shorts.js).

Status gerak: ✅ sudah ada (gerak-afterglow3d.js) · 🆕 perlu dibuat · 🎨 lukisan diam (kilas balik)
Status set: **KOTA** set-kota · **KANTOR** set-kantor · 🆕 **KLINIK** kamar kecil (perlu dibuat) · 🆕 **GARDU** lukisan kilas balik

---

## 1. Hook: kota padam mengejar (0:00–0:08)
| # | Waktu | Set / posisi | Kamera | Aksi tokoh | VFX & audio |
|---|---|---|---|---|---|
| 1 | 0:00.0–0:02.2 | KOTA, atap hook → ke arah kamera (z +) | FS frontal, eye-level, 28 mm, *pull* cepat seiring lari | Sena lari ✅ `lari`, kapsul di tangan kanan | Gelombang padam menelan blok di belakang (padam.r naik), jejak cahaya emas kapsul, teks hantaman **"Bisa meledak."** |
| 2 | 0:02.2–0:03.0 | sama, low tracking dari samping kaki | CU kaki & genangan, 35 mm, *track* | lari ✅ | Cipratan genangan, neon padam berurutan terpantul di genangan · teks **"Atau menyelamatkan adikku."** |
| 3 | 0:03.0–0:04.3 | tepi atap hook | FS samping, 32 mm, kamera berhenti mendadak | Sena meluncur berhenti ✅ `meluncur` | Gelombang ungu MELEWATI Sena: kota hitam total, hujan sesaat ungu |
| 4 | 0:04.3–0:05.3 | sama | MCU wajah dari bawah dagu (diterangi kapsul), 50 mm, *push* | terengah, `EKS.terengah` | Kapsul satu-satunya cahaya, denyut pelan; gelang **"Adik · 9%"** menyala |
| 5 | 0:05.3–0:06.4 | 🆕 KLINIK | CU tangan kecil berbenang merah di atas selimut, 65 mm, statis | (tangan Nala, statis + jari bergerak kecil) | Monitor 9% berkedip, cahaya hijau pucat |
| 6 | 0:06.4–0:07.2 | KOTA, tas Sena | ECU tas setengah terbuka, 60 mm, *push* | — | Ujung sarung tangan bersulam setengah lambang emas menyembul (ditanam) |
| 7 | 0:07.2–0:08.0 | KOTA, belakang bahu Sena → menara | WS over-shoulder, 35 mm, *push* | Sena berdiri, menatap menara | Lampu merah menara berkedip di kejauhan |

## 2. Pemburu dan luka lama (0:08–0:18)
| # | Waktu | Set / posisi | Kamera | Aksi tokoh | VFX & audio |
|---|---|---|---|---|---|
| 8 | 0:08.0–0:09.0 | KOTA, sisa riak ungu di jalan → reklame | *crane* menelusuri riak ke atas, 24 mm | — | Riak ungu memudar di aspal & fasad, mengarah ke reklame |
| 9 | 0:09.0–0:10.0 | KOTA, jalan servis reklame | FS **low-angle** (Garda unggul), 28 mm | Garda: pose akhir ✅ `hantamEMP` (kepalan masih menempel di papan) | Dial berpendar ungu, tetes hujan sekitar ungu lalu padam |
| 10 | 0:10.0–0:11.0 | POV topeng | POV 40 mm, bingkai celah visor (vignette V) | — | Kota hitam total, satu titik emas di kejauhan |
| 11 | 0:11.0–0:12.0 | reklame | MCU topeng, 50 mm, *whip* kecil ketika menoleh | Garda menoleh & mengunci 🆕 `menoleh` (kepala cepat + tubuh menyusul) | Kilat visor |
| 12 | 0:12.0–0:13.2 | 🎨 GARDU (lukisan 1) | MS pria tanpa topeng menangkup inti putih, *push* pelan | lukisan diam | Palet hangat pudar, partikel debu, inti tenang sesaat |
| 13 | 0:13.2–0:14.0 | 🎨 GARDU (lukisan 2) | CU tangan kecil lengan biru mencengkeram ujung jas | lukisan diam | — |
| 14 | 0:14.0–0:16.0 | 🎨 GARDU (lukisan 1, sisi lain) | *pan* dari soket emas kosong → wajah panik → anak | lukisan diam, lapisan parallax | Inti membengkak (lapisan cahaya berdenyut) |
| 15 | 0:16.0–0:17.0 | 🎨 | layar memutih menelan tangan kecil | — | Putih penuh + dengung tinggi, lalu hening |
| 16 | 0:17.0–0:17.6 | 🎨 GARDU (lukisan 3) | CU ujung jas hangus tanpa tangan, statis | — | Abu melayang |
| 17 | 0:17.6–0:18.0 | reklame | ECU celah mata topeng, *match cut* dari #16 | — | Bekas luka alis kiri terlihat di celah |

## 3. Kejar-kejaran dua warna (0:18–0:30)
| # | Waktu | Set / posisi | Kamera | Aksi tokoh | VFX & audio |
|---|---|---|---|---|---|
| 18 | 0:18.0–0:19.2 | atap hook | MS, 32 mm, *whip* ke arah lari | Sena berbalik lari 🆕 `balikLari` (putar badan → `lari`) | — |
| 19 | 0:19.2–0:20.0 | atap hook, belakang Sena | FS, 28 mm | Garda mendarat ✅ `lompatJauh` (fase mendarat) | Percikan ungu saat kaki menyentuh, genangan memercik |
| 20 | 0:20.0–0:21.5 | KOTA dari atas | **WS top-down tinggi**, 24 mm, *crane* maju | dua tokoh kecil berlari | **Gambar khas**: pita emas & pita ungu saling mengejar di kota gelap (jejak cahaya panjang) |
| 21 | 0:21.5–0:23.0 | atap pipa | FS samping rendah, 28 mm, *track* | Sena meluncur di bawah pipa ✅ `meluncur` | Hujan terbelah di atas tubuh |
| 22 | 0:23.0–0:24.0 | atap pipa | MS, 35 mm, *shake* | Garda meninju pipa ✅ `kombo` (pukulan 1) · jari nyaris menyambar tali tas | Semburan uap menyala ungu dari pipa |
| 23 | 0:24.0–0:25.0 | tepi atap jurang | FS dari depan, 24 mm | Sena tolakan ✅ `lompatJauh` (fase tolakan) | — |
| 24 | 0:25.0–0:26.6 | di atas jurang | kamera **menukik** ke jurang lalu naik ke Sena (**slow-mo 0.2×**), 20 mm | `lompatJauh` (puncak lompatan, waktu diperlambat) | Hujan menggantung, gelang **5%**, menara tepat di depan |
| 25 | 0:26.6–0:28.2 | jembatan kaca (sisi A) | FS dari dalam jembatan, 24 mm | Sena mendarat berguling 🆕 `mendaratGuling` | Kaca berderak di bawah, strip biru berkedip |
| 26 | 0:28.2–0:30.0 | jembatan kaca | WS **high-angle** di atas Sena (terpojok), 28 mm | Garda mendarat di ujung lain (B), berdiri menghadang ✅ `lompatJauh` → kuda-kuda | Lampu strip mati di bawah kaki Garda |

## 4. Duel pertama (0:30–0:42)
| # | Waktu | Set / posisi | Kamera | Aksi tokoh | VFX & audio |
|---|---|---|---|---|---|
| 27 | 0:30.0–0:31.5 | jembatan | MS dua tokoh profil, 40 mm | Saling mencengkeram kapsul 🆕 `rebutKapsul` (dua tokoh, satu benda) | Ungu merambat di lengan Garda menekan kaca kapsul |
| 28 | 0:31.5–0:33.0 | jembatan | CU tangan di kapsul, 65 mm, *push* | (lanjutan `rebutKapsul`, jari Sena gemetar) | Cahaya emas kapsul melawan, memantul di jari Sena |
| 29 | 0:33.0–0:35.0 | jembatan | **Orbit 180°** sekitar keduanya (alternatif *whip pan*), 28 mm | **Waktu membeku** (pose tahan) | Shockwave, hujan membeku di udara, separuh topeng retak & lepas ✅ `lepasTopeng`, bekas luka terlihat |
| 30 | 0:35.0–0:36.0 | jembatan | ECU tangan Garda di kapsul, 80 mm | beku | Sulaman **setengah lambang putih** |
| 31 | 0:36.0–0:36.2 | — | **Impact frame** (warna terbalik 2–3 frame) | — | efek-aksi3d.js |
| 32 | 0:36.2–0:37.6 | jembatan, kamera di samping jurang | WS, 26 mm, *shake* | Sena terlempar ke depan ✅ `terlempar` · Garda jatuh bersama potongan jembatan | Jembatan patah dua (`patah(u)`), pecahan kaca |
| 33 | 0:37.6–0:39.0 | fasad di bawah jembatan | MS **high-angle** ke bawah, 35 mm | Garda menyambar kabel, bergelantungan 🆕 `gantungKabel` | Kabel berayun, ungu meredup |

## 5. Titik terendah dan nyala emas (0:39–0:52)
| # | Waktu | Set / posisi | Kamera | Aksi tokoh | VFX & audio |
|---|---|---|---|---|---|
| 34 | 0:39.0–0:41.0 | KANTOR, jendela pecah | MS, 28 mm, **slow-mo** 0.25× | Sena menembus kaca (lanjutan `terlempar`) | Pecahan kaca berputar memantulkan cahaya kapsul; tas robek, sarung tangan tua terlempar |
| 35 | 0:41.0–0:42.0 | KANTOR lantai | CU rendah di lantai, 35 mm, *track* | — | Kapsul membentur lantai & meluncur, retak halus |
| 36 | 0:42.0–0:43.6 | KANTOR | WS dari sudut belakang, 22 mm, statis | Sena terbaring | **Jaring retakan emas** di plafon & dinding, bergetar tiap denyut tersendat; gelang **3%**; hanya detak |
| 37 | 0:43.6–0:45.0 | KANTOR | MS rendah, 35 mm | Sena menyeret diri, meraih kapsul, menyelipkan ke saku dada 🆕 `seretRaih` + `selipSaku` | Sumber cahaya pindah ke dada |
| 38 | 0:45.0–0:47.0 | KANTOR → jendela | MS dari belakang Sena ke jendela, 28 mm, *push* | Sena menoleh ke jendela | **Pendar ungu merayap naik** di fasad (Garda memanjat) |
| 39 | 0:47.0–0:48.0 | KANTOR lantai | ECU sarung tangan tua, 80 mm | tangan Sena meraih | Sulaman **setengah lambang emas** |
| 40 | 0:48.0–0:49.0 | KANTOR | MCU, 50 mm | Sena memakai sarung tangan 🆕 `pakaiSarung` | — |
| 41 | 0:49.0–0:50.6 | KANTOR | FS **low-angle** (Sena mulai unggul), 24 mm, *push* | Sena bangkit mengepal ✅ `bangkitKepal` | **Transformasi**: emas berlari di jahitan jaket, pecahan & kertas terangkat melayang (`angkat`) |
| 42 | 0:50.6–0:52.0 | KANTOR → jendela | FS dari belakang Sena, 22 mm, *shake* | Sena mengepal mendorong ✅ `bangkitKepal` (akhir) | Gelombang emas mendorong pecahan keluar jendela (`dorong`); siluet ungu Garda muncul di bingkai; musik naik |

## 6. Duel kedua: emas lawan ungu (0:52–1:02)
| # | Waktu | Set / posisi | Kamera | Aksi tokoh | VFX & audio |
|---|---|---|---|---|---|
| 43 | 0:52.0–0:53.5 | jendela → atap menara | WS, 24 mm, *crane* naik | Keduanya menghantam keluar ke atap 🆕 `tabrakNaik` | Ledakan kaca, percikan dua warna |
| 44 | 0:53.5–0:56.0 | atap menara | FS, 28 mm, *orbit* setengah + potongan cepat | Saling serang ✅ `kombo` (Sena) vs ✅ `terkam` (Garda) | Tiap pukulan meninggalkan **jejak cahaya** emas/ungu, percikan dua warna, hujan terbelah |
| 45 | 0:56.0–0:57.5 | atap menara | CU dial, 65 mm (pakai sudut close-up dial yang sudah ada) | Tiga pukulan Sena mengincar dial ✅ `kombo` | Dial bergeser setengah putih, **putih berkedip**, tersentak ke ungu |
| 46 | 0:57.5–0:57.7 | — | **Impact frame** | — | — |
| 47 | 0:57.7–0:59.0 | atap menara | FS **low-angle** Sena, 24 mm | Pukulan terakhir: Garda terhempas ✅ `terlempar` | Slow-mo singkat 0.4× |
| 48 | 0:59.0–1:02.0 | atap menara | MCU dada Sena, 50 mm, *push* | terengah | Kapsul berderak di saku, **emas bocor menembus jaket**, gelang **1%** |

## 7. Sambung berdua (1:02–1:17)
| # | Waktu | Set / posisi | Kamera | Aksi tokoh | VFX & audio |
|---|---|---|---|---|---|
| 49 | 1:02.0–1:03.5 | soket menara | MS, 35 mm | Sena menancapkan kapsul 🆕 `tancapKapsul` | Kubah soket terbuka (`soket` 0→1), inti telanjang |
| 50 | 1:03.5–1:05.0 | soket | CU inti, 50 mm, *shake* kecil | Sena menangkup dengan dua tangan 🆕 `tangkupInti` | Inti membengkak & berdenyut kacau (**gema kilas balik**) |
| 51 | 1:05.0–1:06.5 | atap menara | FS, 32 mm | Garda bangkit ✅ `bangkitKepal` (versi lambat) | — |
| 52 | 1:06.5–1:08.0 | atap menara | MS **low-angle** Garda, 40 mm | Garda mengangkat sarung tangan ungu ke arah inti 🆕 `angkatTangan` | Dial berpendar ungu |
| 53 | 1:08.0–1:09.6 | soket | CU tangan, 60 mm | **Hening total.** Tangan emas tetap di sisi emas, tangan satunya ditarik → sisi putih terbuka | Audio hilang total |
| 54 | 1:09.6–1:11.0 | menara → klinik | *pan* mengikuti kabel dari menara sampai jendela klinik meredup (sudut pandang Garda), 35 mm | (mata Garda: insert ECU 0,4 dtk) | `kabel` gelap, jendela klinik meredup (`klinik`↓) |
| 55 | 1:11.0–1:11.4 | 🎨 GARDU (lukisan 2 dipakai ulang) | kilatan | — | — |
| 56 | 1:11.4–1:13.0 | 🆕 KLINIK | CU tangan berbenang merah meremas selimut (*match cut* dari #55) | statis + jari bergerak | Kamar meredup |
| 57 | 1:13.0–1:14.6 | soket | ECU dial, 80 mm | Garda memutar dial sendiri ✅ `putarDial` | **Ungu → putih** |
| 58 | 1:14.6–1:17.0 | soket | MS dua tokoh dari depan inti, 35 mm, *push* | Garda menangkup sisi putih 🆕 `tangkupInti` (versi Garda) | Dua setengah sulaman menyatu jadi **lambang utuh** yang menyala; **DROP musik**; denyut inti tenang |

## 8. Kota menyala lagi (1:17–1:30)
| # | Waktu | Set / posisi | Kamera | Aksi tokoh | VFX & audio |
|---|---|---|---|---|---|
| 59 | 1:17.0–1:18.4 | kabel | *track* mengikuti cahaya emas-putih turun di kabel, 28 mm | — | `kabel` 0→1 |
| 60 | 1:18.4–1:20.0 | KOTA establishing | WS, 24 mm, *pull* | — | **Kota menyala bergelombang ke arah kamera** (`nyala.r` naik), hujan berkilau hangat |
| 61 | 1:20.0–1:22.0 | 🆕 KLINIK | MS monitor → CU jari kecil menggenggam selimut, *push* | statis + jari | Monitor berdetak seirama inti; gelang **"Adik · tersambung"** |
| 62 | 1:22.0–1:24.0 | soket | CU tangan melepas perlahan, 50 mm | Keduanya melepas tangan 🆕 `lepasTangan` | **Kaca soket menutup** (`soket` 1→0), denyut tenang |
| 63 | 1:24.0–1:28.0 | tepi atap menara | WS dari belakang keduanya duduk menghadap kota → MS profil, 35 mm, *push* sangat pelan | Duduk di tepi atap 🆕 `duduk`, Sena menyodorkan kepalan, jeda, Garda membalas 🆕 `tosKepal` | **Lambang menyala kecil** di antara dua kepalan; tahan |
| 64 | 1:28.0–1:30.0 | layar judul | statis | — | Title card **AFTERGLOW**; satu tetes hujan jatuh → loop ke detik 0 |

---

## Ringkasan kebutuhan produksi
**Total 64 shot** (rata-rata 1,4 dtk; tercepat 0,2 dtk impact frame, terpanjang 4 dtk penutup).

**Gerak baru yang perlu dibuat (🆕, 15):** menoleh, balikLari, mendaratGuling, rebutKapsul (2 tokoh), gantungKabel, seretRaih, selipSaku, pakaiSarung, tabrakNaik, tancapKapsul, tangkupInti (Sena & Garda), angkatTangan, lepasTangan, duduk, tosKepal.
Gerak yang dipakai ulang (✅): lari, meluncur, lompatJauh, kombo, terkam, terlempar, bangkitKepal, hantamEMP, putarDial, lepasTopeng.

**Set baru (🆕):** KLINIK, kamar kecil dengan ranjang, selimut, monitor, tangan Nala, dan jendela yang meredup/menyala. **Lukisan kilas balik (🎨):** 3 lukisan: gardu + pria + inti putih, tangan kecil lengan biru, jas hangus.

**VFX yang perlu dibuat:** jejak cahaya pita (lari & pukulan), cincin shockwave ungu, impact frame, pecahan kaca dari jendela, uap ungu pipa, percikan dua warna, emas di jahitan jaket, lambang menyatu, inti membengkak/kacau, teks hantaman hook.

**Lagu/audio:** satu lagu build bertahap, detak jantung di 0:42, hening 1:08–1:13, drop 1:14.6 (lambang menyatu).

## Urutan kerja yang diusulkan
1. Set KLINIK + 3 lukisan kilas balik.
2. 15 gerak baru (dicek di lab gerak).
3. VFX paket (efek-aksi3d.js + yang khusus AFTERGLOW).
4. **Animatic** 90 detik (kamera & gerak kasar, tanpa polish), lalu uji 3 pertanyaan.
5. Polish, audio, baru render (tunggu perintah).
