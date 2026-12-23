# VO & Ekspresi Pembaca — hasil ukur 10 Des 2026

Diukur dengan `ukur-vo.py` (faster-whisper GPU + Praat) pada 15 rekaman: 3 VO kita (Lampu Botol, Ban Kempes, Selimut Panci),
6 Jadi Gini (termasuk 2 yang jeblok), 6 Dasiman, Siasat *Air hujan*, Sembilan Belas, dan Milyty. Data per kalimat ada di `referensi/_analisis/vo/`.
Catatan: rekaman referensi sudah bercampur musik dan dikompres, jadi angka "naik-turun keras" mereka sedikit lebih rata dari aslinya.
Selisih tempo, jeda, dan arah nada tetap sahih.

## 1. Perbandingan

| | Kata/dtk | Jeda > 0,5 dtk | Jeda p90 | Naik-turun keras antarkalimat | Kalimat berakhir **turun** | Rentang nada |
|---|---|---|---|---|---|---|
| Jadi Gini (4 hit) | 2,30–2,42 | 0–1 | 0,30–0,38 dtk | 1,1–1,4 dB | 45–67% | 5,2–5,5 st |
| Dasiman (6 hit) | 2,7–3,15 | 0–1 | 0,24–0,33 dtk | 0,8–2,0 dB | 59–79% | 4,7–6,1 st |
| **Kita** (Lampu, Ban, Selimut) | **1,98–2,03** | **5–8** | **0,42–0,59 dtk** | **5,3–7,2 dB** | **32–52%** | 5,0–5,9 st |

**Kesimpulan:** suara narator kita tidak datar, karena rentang nadanya sama dengan mereka. Yang membuat VO kita terasa lambat dan "kurang hidup" ada 4 hal:
1. **Terlalu lambat:** ±2,0 kata/dtk, sedangkan mereka 2,3–3,1. Satu video kita jadi ±15 dtk lebih lama untuk isi yang sama.
2. **Terlalu banyak jeda panjang:** 5–8 jeda di atas 0,5 dtk. Mereka hampir tidak pernah berhenti, padahal tiap jeda adalah kesempatan penonton untuk menggeser.
3. **Keras-pelan melompat-lompat:** ada kalimat yang dibisikkan (−11 sampai −12 dB: "Suatu sore, Riko nggak tahan.", "Selimut itu dibuka.") lalu kalimat yang tiba-tiba keras (+10 dB). Mereka stabil ±1–2 dB, dan emosinya dibawa lewat **tempo dan nada**, bukan volume.
4. **Ujung kalimat sering naik** seperti bertanya ("Tabung dia, diangkat, masih berat↑" +13 st, "Jadi nasinya terus matang sendiri↑" +10 st).
   Narator mereka **menutup kalimat dengan turun** (tegas, seperti orang yang tahu ceritanya): "Itulah kenapa dia cuma nyiramin pohon tetangga↓" −15,6 st.
   Nada naik hanya untuk dialog tokoh dan pertanyaan sungguhan ("Pohon saya kok disiram orang?↑", ledekan "Pohonnya naksir tetangga, Pak↑").

## 2. Rahasia ekspresi mereka: **kontras tempo**
Narator Jadi Gini membaca narasi **cepat** (2,5–3,4 kata/dtk), lalu **melambat tepat di kalimat sengatan**:
- "Empat juta, semusim." 1,6 · "Modalnya, air sumur, gratis." 1,6 · "Penjualnya senyum." 1,8 · "Mau dilarang?" 1,85
- Kalimat biasa di sekitarnya: "Di ujung gang, buka lapak mangga baru." 3,3 · "Oh iya, lonceng di dahan itu." 3,75

VO kita justru rata di 1,8–2,3, jadi kalimat sengatan tidak terasa beda dari kalimat biasa.
**Aturan:** narasi ≥ 2,5 kata/dtk, sengatan (angka, jawaban, ejekan, punchline) ≤ 1,9 kata/dtk.

## 3. Cara menulis teks untuk ElevenLabs (naskah_elevenlabs.txt)
1. **Satu paragraf per beat (3–5 kalimat), bukan satu kalimat per baris.** Pindah baris membuat jeda dan nada "mulai ulang". Paragraf membuat bacaan mengalir.
2. **Tag emosi maks 4–5 per naskah**, dan hanya di titik emosi yang memang berubah (heran, kaget, ngakak, haru).
   **Dilarang untuk narator:** `[whispers]`, `[pause]`, `[suspenseful]`, `[mysterious]`. Inilah penyebab bisikan −12 dB dan jeda panjang.
   Untuk rasa tegang, cukup tulis kalimat yang pendek.
3. **Jeda pakai tanda baca**: koma = jeda kecil, titik = jeda normal. Elipsis (…) maks 1 kali, hanya sebelum jawaban besar.
4. **Sengatan ditulis pecah per titik** supaya otomatis melambat: "Empat juta. Semusim." · "Modalnya? Selimut bekas."
5. **Kalimat narasi diakhiri titik, bukan tanda tanya atau seru.** Tanda tanya hanya untuk dialog tokoh dan maks 3 pertanyaan retoris.
6. **Dialog tokoh**: satu kalimat pendek dengan 1 tag emosi tokoh (`[teasing]`, `[laughs]`, `[shocked]`). Ini satu-satunya tempat nada boleh melonjak.
7. **Kecepatan**: atur *Speed* di ElevenLabs ±1,10–1,15 agar mendekati 2,4 kata/dtk. Kalau suaranya jadi aneh, biarkan 1,0
   lalu percepat saat pascaproduksi (`ffmpeg -af atempo=1.12`, nada tidak berubah), **sebelum** membuat kata-*.js / amplop.
8. **Stability**: "Natural" (±0,5). "Creative" memicu bisikan dan teriakan yang tidak diminta.

## 4. Pascaproduksi VO (sebelum dicampur musik)
- Kompres ringan agar keras-pelan antarkalimat ≤ 2 dB: `acompressor=threshold=-20dB:ratio=3:attack=5:release=120`, lalu loudnorm seperti biasa.
- Potong jeda yang lebih dari 0,45 dtk menjadi 0,3 dtk, kecuali 1 jeda yang memang disengaja sebelum punchline (maks 0,6 dtk).
- Musik tetap jalan terus di bawah VO (aturan audio lama tetap berlaku).

## 5. Uji wajib setiap VO baru
```
python ukur-vo.py <nama> "<file VO>"
```
| Ukuran | Target pola A/B/E | Target pola C/D |
|---|---|---|
| kps (kata/dtk) | 2,3–2,6 | 2,8–3,1 |
| jeda_gt_0_5 | ≤ 1 | ≤ 1 |
| jeda_p90 | ≤ 0,38 | ≤ 0,33 |
| keras_kalimat_sd_dB (setelah kompres) | ≤ 2,0 | ≤ 2,0 |
| kalimat berakhir turun | ≥ 55% | ≥ 60% |
| kontras: kalimat sengatan vs narasi | ≤ 1,9 vs ≥ 2,5 | ≤ 2,2 vs ≥ 3,0 |

Kalau ada yang gagal: perbaiki teks sesuai bagian 3, lalu buat ulang (generate 2–3 take, pilih yang lolos).
