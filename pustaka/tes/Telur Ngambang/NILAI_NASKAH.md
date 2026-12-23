# Nilai naskah Telur Ngambang — v2.4 (terekam) vs v2.5 (usulan), 17 Des 2026
Sistem: PEMERIKSAAN.md bagian B. Otomatis: `python cek-naskah.py` (v2.4 dengan VO asli, v2.5 perkiraan 2,31 kata/dtk).

## B1. Otomatis
| Ukuran | v2.4 | v2.5 |
|---|---|---|
| Kalimat 1 ≤ 14 kata | ✓ 8 | ✓ 8 |
| Angka ≤ 2 (S6) | ✗ 3 (seribu, seribu, setengah) | ✓ 1 (seribu) |
| Kalimat ≤ 14 kata | ✓ | ✓ |
| Retoris ≤ 3 | ✓ 2 | ✓ 2 |
| Kait tiap ≤ 15 dtk (U2) | ✓ | ✓ |
| Penjelasan ≤ 15% (U5) | ✗ 22,9 dtk = 18% | ✓ 14,7 dtk = 12% |
| Jawaban dibuka ≥ 55% | ✓ 69% | ✓ 71% |
| Kalimat terakhir | aksi ("Bagas nyodorin akuarium.") | kalimat tokoh ("Cemplungin dulu, Pak.") |
| **Lolos** | **6/8** | **8/8** |

## B2. Rubrik (100)
| Butir | Bobot | v2.4 | v2.5 | Alasan |
|---|---|---|---|---|
| H4 kalimat 1 aneh, kata kunci < 2 dtk | 5 | 5 | 5 | "buang telur dagangannya sendiri", "buang" di 1,1 dtk |
| ★ U1 Uji Tebak | 7 | 3,5 | 6 | Tebakan umum: (1) busuk di dalam, (2) retak, (3) gimik. v2.4: tebakan 1 hampir benar. v2.5: "Belum busuk" mematahkan tebakan 1; jawaban asli (umur → rongga) tak tertebak. Sisa: uji air sudah umum, jadi sebagian penonton menebak saat akuarium muncul |
| H1/H6 frame 0 + judul | 3 | 3 | 3 | lempar telur ke tong; "TELUR MULUS DIBUANG?!" |
| U2 tangga | 8 | 7 | 8 | v2.5: tiap rahasia awal (buang, terpal, rak kanan, terbalik, tolak Kusno) dibayar satu-satu |
| S1 keanehan diejek | 7 | 7 | 7 | terpal → "telur palsu", rak → "Ribet amat", akuarium → "Gitu aja?" |
| Pola beda | 5 | 4 | 4 | pola B (dituduh palsu) + A; video sebelumnya pola A |
| U4/S4 taruhan | 10 | 10 | 10 | ibu sakit, lapak mau dijual ke Kusno |
| ★ S2 bukti visual disaksikan | 7 | 7 | 7 | uji akuarium di depan Bu Ratmi & sepasar, sebelum dijelaskan |
| U5 jawaban 1 kalimat, ≤ 15% | 5 | 2,5 | 5 | 18% → 12% |
| S3 semua keanehan dijawab | 4 | 3 | 4 | v2.4 tak menjawab kenapa Bagas menolak Kusno; v2.5 "bukan buat Kusno" + penutup |
| U3 "baru tahu!" | 4 | 4 | 4 | telur tenggelam tapi BERDIRI = sudah tua, tak awet |
| ★ S5 callback | 5 | 5 | 5 | "buat saya aja" ↔ "buat kamu aja"; akuarium |
| Sengatan tokoh | 5 | 2,5 | 5 | "Cemplungin dulu, Pak." membalik ejekan "Gitu aja? Telur saya juga pasti tenggelam!" |
| S6 telinga | 6 | 3 | 6 | 1 angka, istilah "berpori" saja |
| Jumlah tokoh | 4 | 2 | 2 | Bagas, Kusno, Bu Ratmi, ibu (+ pembeli): lebih dari 3 |
| ★ Akal bukan licik | 5 | 5 | 5 | Bagas jujur; Kusno kalah karena menimbun & memfitnah |
| ★ Fakta & logika | 5 | 4 | 5 | v2.4: "nimbun nunggu harga naik" tapi "bawa harga paling murah" bertentangan. v2.5: "banting harga, gudangnya kepenuhan" sekaligus menanam petunjuk telur gudang |
| ★ Cerita utuh | 5 | 5 | 5 | jembatan lokasi ada di visual |
| **Total** | **100** | **82,5** | **96** | v2.4 gagal gerbang (U1 separuh). v2.5 lolos |

## B3. Simulasi penonton v2.5 (perkiraan detik)
| Detik | Yang terjadi | Pertanyaan di kepala | Risiko geser |
|---|---|---|---|
| 0–10 | buang telur mulus, belum busuk; Kusno nyamber; Bagas geleng | kenapa dibuang? kenapa nggak dikasih? | rendah |
| 10–20 | terpal, rak kiri-kanan, disusun terbalik | ngapain di balik terpal? | **sedang**: 3 rahasia dalam 8 dtk, visual harus jelas |
| 20–30 | "Ribet amat", Kusno memfitnah "telur palsu" | benarkah palsu? | rendah |
| 30–40 | pembeli pindah, ibu sakit, lapak mau dijual ke Kusno | Bagas bakal kehilangan lapak? | rendah |
| 40–50 | gudang Kusno ditimbun; Bu Ratmi cari seribu butir | siapa yang dapat pesanan? | **sedang**: tokoh baru |
| 50–60 | tahun lalu busuk, ada uji, Kusno banting harga, Bagas bawa akuarium kosong | buat apa akuarium? | rendah |
| 60–70 | diisi air, telur Bagas tidur, Kusno ketawa | telur Kusno gimana? | rendah |
| 70–80 | borongan, sebagian ngambang, diketuk, bau, sepasar mundur | — (puncak) | rendah |
| 80–90 | sisanya berdiri, Kusno dicoret, "Lho, kan tenggelam!", Bagas menjawab | kenapa berdiri = kalah? | rendah |
| 90–100 | pori, rongga, tidur/berdiri/ngambang, yang dibuang tiap pagi | (rahasia dibayar satu-satu) | **sedang**: penjelasan, tapi tiap kalimat membayar rahasia |
| 100–110 | terbalik, palsu jadi paling segar, lapak selamat, terpal = pesan ibu | — | rendah |
| 110–124 | Kusno menawarkan telur gudang, "Cemplungin dulu, Pak." | — (sengatan) | rendah |
Tidak ada dua baris "sedang/tinggi" berturut-turut.

## Sisa kelemahan (jujur)
1. Uji telur di air sudah umum. Kejutan sebenarnya ada di lapis "berdiri", jadi visual shot 26b (telur berdiri pelan) harus sangat jelas.
2. Lebih dari 3 tokoh. Bisa diterima karena ibu tak bicara dan pembeli figuran.
3. Detik 10–20 padat (3 rahasia). Ditolong visual: terpal, papan "KANAN: HARI INI", tangan menyusun lancip di bawah.
4. Penilai luar (B4) belum dilakukan.
5. **Masalah adegan, bukan naskah:** rata-rata shot 2,5 dtk (`cek-shot.py`), sedangkan memo tempo santai menargetkan 3–6 dtk. Akan dirapikan saat menyusun ulang waktu shot setelah VO baru.

## Rekam ulang VO (17 kalimat, ±60 kata; sisanya memakai VO lama)
Padahal mulus. · Belum busuk. · Kusno datang banting harga. · Gudangnya kepenuhan. · BAGAS: "Tenggelam. Tapi berdiri, Pak. Kelamaan di gudang." ·
Kulit telur berpori. · Makin lama, isi nguap, rongga membesar. · Segar, tidur. · Agak lama, berdiri: rak kanan. · Itu yang dia buang tiap pagi, bukan buat Kusno. ·
Disusun terbalik: rongga di atas, lebih awet. · Pesanannya jatuh ke Bagas. · Terpalnya? · KUSNO: "… Harga teman." · BAGAS: "Cemplungin dulu, Pak."
