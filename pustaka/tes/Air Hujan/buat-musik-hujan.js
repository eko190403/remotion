// MUSIK "AIR HUJAN" (sintetis) -> _sfx/musik.wav. Warna "kampung pesisir": petik + kendang + pad + motif TETES (denting air turun-naik).
// Alur: hook penasaran -> Darsih mengejek (jahil) -> rencana terangkat -> kemarau asin lesu -> rencana & beli harapan -> hujan + first flush tekun
// -> airnya hijau gelap -> nyikat lumut kocak -> karung hitam lega -> teman kuliah SEPI -> pagi kerja hangat -> kemarau, es nggak asin cerah
// -> ditolak turun -> malam hitung, rugi KOSONG -> pecahin tahan napas -> PLOT TWIST meledak -> serut/kepal naik -> SD ludes puncak riang
// -> hitungan membangun -> dikurangi menahan -> BERSIH puncak -> balik kuliah hangat -> Bu Darsih pesan: sentilan jahil penutup.
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const GS = require("./geser-hujan.json"), G = (t) => (t >= GS.c0 ? t + GS.delta : t);   // VO tambahan disisip: waktu lama >= c0 bergeser delta
SYN.buatMusik(path.join(__dirname, "_sfx"), "musik.wav", GS.dur, (F) => {
  const pad = (m, a, d, v, pn) => F.pad(m, G(a), G(a + d) - G(a), v, pn), petik = (m, t, v, pn) => F.petik(m, G(t), v, pn), pizz = (m, t, v, pn) => F.pizz(m, G(t), v, pn),
    timpani = (t, v) => F.timpani(G(t), v), tambah = (t, len, fn, pn, v) => F.tambah(G(t), len, fn, pn, v), rnd = F.rnd;
  const dung = (t, v) => tambah(t, 0.4, (x) => Math.exp(-11 * x) * Math.sin(P2 * (95 * x + 5.5 * (1 - Math.exp(-28 * x)))), -0.1, v), tak = (t, v) => tambah(t, 0.12, (x) => Math.exp(-42 * x) * (0.7 * Math.sin(P2 * 420 * x) + 0.5 * (rnd() * 2 - 1)), 0.2, v);
  // TETES: denting air — sinus dengan nada meluncur turun cepat lalu bergaung (ciri khas video ini)
  const tetes = (m, t, v, pan = 0) => tambah(t, 0.7, (x) => { const f = hz(m) * (1 + 0.5 * Math.exp(-x * 60)); return Math.exp(-x * 7) * Math.min(1, x / 0.002) * Math.sin(P2 * f * x) * (1 + 0.3 * Math.sin(P2 * 5 * x)); }, pan, v);
  const hujanT = (t, ms, v, s = 0.11) => ms.forEach((m, j) => tetes(m, t + j * s, v, j % 2 ? 0.3 : -0.3));
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) petik(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const kendang = (a, b, bpm, v, R) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.03; t += B, k++) { const c = R[k % R.length]; if (c === "D") dung(t, v); else if (c === "t") tak(t, v * 0.5); } };
  const lagu = (Q, v) => Q.forEach(([m, t], j) => petik(m, t, v, j % 2 ? 0.2 : -0.2)), bid = (a, d, ms, v) => ms.forEach((m, j) => pad(m, a, d, v, (j - 1) * 0.2));
  // progresi G mayor pesisir: G – Em – C – D
  const AK = [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]], BS = [43, 40, 36, 38];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const c = AK[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(c[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BS[k % 4], t, v * 2, -0.2); } };
  const tetesPola = (a, b, bpm, mel, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) tetes(m, t, v, k % 2 ? 0.25 : -0.25); } };
  const jahil = (a, b, v) => { pola(a, b, 112, [67, 0, 70, 71, 0, 74, 71, 0], [43, 50], v); kendang(a, b, 112, v * 1.9, "D..tD.t."); };   // motif Bu Darsih

  // 0–3.1 HOOK: jaket digantung, air cokelat menyembur — penasaran, ada tetes
  timpani(0.02, 0.3); pola(0.05, 3.1, 118, [79, 0, 74, 0, 76, 0, 71, 0], [43, 40], 0.034); hujanT(0.08, [86, 83, 79], 0.012); kendang(0.05, 3.1, 118, 0.06, "D.t.D.t.");
  // 3.2–9.0 Bu Darsih ketawa & mengejek
  timpani(3.18, 0.3); jahil(3.25, 8.95, 0.042); [74, 72, 70, 67].forEach((m, j) => pizz(m, 8.6 + j * 0.09, 0.05, 0));
  // 9.1–10.6 "Tapi Nala punya rencana" — terangkat
  bid(9.1, 1.6, [55, 62, 67], 0.012); lagu([[67, 9.2], [71, 9.55], [74, 9.9], [79, 10.25]], 0.036);
  // 10.7–17.3 kampung pinggir laut, kemarau, sumur asin — panas, lesu (minor)
  bid(10.7, 6.6, [52, 59], 0.011); pola(10.8, 17.2, 84, [64, 0, 0, 67, 0, 0, 66, 0, 64, 0, 0, 62, 0, 0, 59, 0], [40, 38], 0.028);
  // 17.3–24.0 rencana es dari air hujan, uang semester, beli drum — harapan
  hujanT(17.4, [79, 83, 86], 0.014); bid(17.4, 6.6, [55, 62], 0.009); arp(17.5, 24.0, 104, 0.03); kendang(19.6, 24.0, 104, 0.05, "D...t...");
  // 24.0–38.9 hujan turun + penjelasan first flush — tekun, tetes di "bola naik" & "disimpan"
  bid(24.1, 1.4, [52, 59, 64], 0.012); tetesPola(24.2, 25.4, 90, [83, 0, 79, 0], 0.011);
  arp(25.4, 37.3, 96, 0.028); kendang(27.7, 37.3, 96, 0.045, "D...t.t."); hujanT(32.1, [79, 83, 86], 0.012); hujanT(36.9, [83, 86, 91], 0.013);
  // 37.4 "first flush" = gong kecil terang
  timpani(37.38, 0.35); [[55, 0], [67, 0.03], [71, 0.06], [74, 0.09], [79, 0.13]].forEach(([m, d]) => petik(m, 37.4 + d, 0.04, d * 3 - 0.2)); bid(37.45, 1.5, [55, 62, 67], 0.01);
  // 38.9–42.5 sepuluh hari, hijau — turun; 41.6 RED FLAG hentakan
  bid(39.0, 3.5, [40, 46], 0.016); pola(39.1, 41.5, 84, [64, 0, 63, 0, 59, 0, 58, 0], [40, 39], 0.03); timpani(41.58, 0.5); [70, 69, 67, 63].forEach((m, j) => pizz(m, 41.65 + j * 0.12, 0.045, 0));
  // 42.5–48.8 lumut tumbuh, nyikat satu-satu, baju ijo — kocak tertatih
  bid(42.6, 2.5, [40, 47], 0.012); pola(45.1, 48.7, 108, [64, 0, 66, 0, 67, 66, 64, 0], [40, 47], 0.03); kendang(45.1, 48.7, 108, 0.05, "D.t..tD.");
  [76, 74, 72, 71].forEach((m, j) => pizz(m, 48.2 + j * 0.1, 0.04, 0));
  // 48.8–55.1 karung + cat hitam, lumut mati, hujan lagi, BENING — naik, lega
  bid(48.9, 3.9, [48, 55, 60], 0.011); pola(49.0, 52.7, 100, [67, 72, 76, 72], [36, 43], 0.028);
  bid(52.8, 2.3, [55, 62, 67], 0.012); tetesPola(52.8, 54.7, 100, [79, 0, 83, 0, 86, 0], 0.012); timpani(54.78, 0.35); hujanT(54.8, [86, 91, 95], 0.015, 0.07);
  // 55.1–56.8 teman seangkatan lanjut kuliah — SEPI (pad saja + dua nada)
  bid(55.15, 1.8, [52, 59], 0.013); lagu([[71, 55.4], [67, 56.1]], 0.022);
  // 56.8–60.1 tiap pagi bantu jualan ikan, beli kantong — hangat jalan
  pola(56.85, 60.1, 108, [74, 0, 71, 0, 72, 0, 74, 0], [43, 36, 38, 43], 0.03); kendang(56.85, 60.1, 108, 0.045, "D.t.D.t.");
  // 60.1–64.4 tiga bulan, kemarau, rebus & bekukan — panas, menunggu
  timpani(60.12, 0.3); bid(60.2, 4.2, [52, 59], 0.012); pola(60.3, 64.3, 92, [64, 0, 67, 0, 71, 0, 67, 0], [40, 36], 0.027);
  // 64.5 "es batu nggak asin!" cerah ; 65.8–68.6 dijual, bening laku — riang
  timpani(64.48, 0.4); hujanT(64.5, [79, 83, 86, 91], 0.014, 0.06); pola(65.0, 68.6, 116, [79, 0, 83, 86, 0, 83, 81, 0], [43, 38], 0.036); kendang(65.0, 68.6, 116, 0.065, "D.t.D.tt");
  // 68.7 "tapi yang keruh ditolak" — turun
  [71, 70, 67, 63].forEach((m, j) => pizz(m, 68.75 + j * 0.15, 0.045, 0)); bid(69.0, 1.9, [40, 46], 0.013);
  // 70.9–75.5 malam, hitung, laku seribu — sepi menghitung
  bid(70.95, 4.6, [45, 52], 0.011); lagu([[64, 71.2], [67, 72.4], [69, 73.5], [71, 74.6]], 0.024); pizz(57, 75.1, 0.04, 0);
  // 75.7–78.4 modal empat juta, MASIH RUGI — kosong
  bid(75.7, 2.7, [40, 46], 0.012); timpani(77.68, 0.45);
  // 78.4–81.0 es keruh dipecahin — tahan napas
  bid(78.45, 2.6, [52], 0.009); [64, 66, 67, 71].forEach((m, j) => pizz(m, 78.7 + j * 0.5, 0.03, 0));
  // 81.1 PLOT TWIST meledak ; 81.2–84.9 gelembung udara — kilau
  timpani(81.08, 0.6); hujanT(81.1, [67, 71, 74, 79, 83, 86, 91], 0.016, 0.05);
  pola(81.3, 84.9, 120, [79, 83, 86, 88, 86, 83, 81, 83], [43, 40, 36, 38], 0.034); bid(81.2, 3.7, [55, 62, 67], 0.008); kendang(82.9, 84.9, 120, 0.06, "D.t.D.tt");
  // 85.0 "semua es juga putih!" — 87.1–89.8 serut, kepal, susu cokelat: groove membangun
  hujanT(86.5, [83, 86, 91], 0.013); arp(85.05, 89.85, 116, 0.032); kendang(85.05, 89.85, 116, 0.065, "D.ttD.t.");
  // 89.9 "JADI ES KEPAL!" + 90.8–98.0 SD ludes, gaskeun, pembeli: paling riang
  timpani(90.3, 0.55); [[43, 0], [55, 0], [67, 0], [71, 0.03], [74, 0.06], [79, 0.09], [86, 0.14]].forEach(([m, d]) => petik(m, 90.3 + d, 0.048, d * 3 - 0.2));
  pola(90.85, 98.0, 124, [79, 83, 86, 83, 84, 81, 86, 0], [43, 40, 36, 38], 0.038); kendang(90.85, 98.0, 124, 0.085, "DtttD.tt"); bid(90.8, 7.2, [55, 62, 67], 0.008);
  tetesPola(92.8, 98.0, 124, [91, 0, 86, 0, 88, 0, 83, 0], 0.006); timpani(92.78, 0.35); timpani(94.3, 0.35);
  // 98.1–106.7 hitungan: buka buku, enam juta (102.8), es keruh ditolak? (103.2 tanya), lima ribu
  bid(98.1, 4.6, [55, 62], 0.011); lagu([[74, 98.3], [76, 98.9], [78, 99.5]], 0.028); pola(100.3, 103.1, 108, [67, 71, 74, 71, 69, 72, 76, 72], [43, 36, 40, 38], 0.03); kendang(100.3, 103.1, 108, 0.055, "D...t.t.");
  timpani(102.78, 0.45); hujanT(102.8, [79, 83, 86], 0.012);
  bid(103.2, 1.7, [52, 59], 0.011); [71, 74].forEach((m, j) => pizz(m, 104.4 + j * 0.2, 0.04, 0));
  pola(104.95, 106.7, 112, [67, 71, 74, 79], [43, 38], 0.032); kendang(104.95, 106.7, 112, 0.06, "D.t.D.tt");
  // 106.8 "nambah lima juta, worth it!" hentakan
  timpani(107.38, 0.5); hujanT(107.4, [79, 83, 86, 91], 0.014, 0.05); pola(107.5, 108.6, 120, [79, 83, 86, 83], [43], 0.034);
  // 108.7–111.3 dikurangi biaya & rugi — menahan
  bid(108.7, 2.7, [50, 57, 62], 0.012); pizz(50, 109.8, 0.05, 0); pizz(49, 110.5, 0.05, 0);
  // 111.4 BERSIH! — puncak
  timpani(111.38, 0.65); [[43, 0], [55, 0], [67, 0], [71, 0.03], [74, 0.06], [79, 0.09], [86, 0.14]].forEach(([m, d]) => petik(m, 111.4 + d, 0.05, d * 3 - 0.2)); hujanT(111.42, [79, 83, 86, 91, 95], 0.015, 0.05);
  // 112.0–115.2 balik kuliah, bayar semester — hangat
  bid(112.0, 5.9, [55, 62, 67], 0.012); pola(112.1, 115.25, 108, [79, 0, 83, 0, 86, 0, 83, 0], [43, 36, 38, 43], 0.03); kendang(112.1, 115.25, 108, 0.045, "D.t.D.t.");
  // 115.3–117.9 "yang paling rajin pesan… Bu Darsih" — sentilan motif jahil, tutup tetes
  pola(115.35, 117.1, 112, [67, 0, 70, 71, 0, 74], [43], 0.036); tak(116.0, 0.05); tak(116.55, 0.05);
  timpani(117.3, 0.5); [[43, 0], [55, 0], [67, 0.03], [71, 0.06], [74, 0.09]].forEach(([m, d]) => petik(m, 117.3 + d, 0.045, 0)); tetes(91, 117.35, 0.014);
}, 79.0);
