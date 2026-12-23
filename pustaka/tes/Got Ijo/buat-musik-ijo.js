// MUSIK "GOT IJO" (sintetis) -> _sfx/musik.wav. Warna "kampung kolam": petik + kendang + pad + motif GELEMBUNG (denting naik dari air).
// Semua cue dikunci ke kata VO (vo/kata.json, indeks kata = W(i)), jadi ikut bergeser saat penutup direkam ulang.
// Alur: hook godam tegas -> Darmo mengejek (jahil) -> modal & pelet mahal tegang -> "punya cara" terangkat -> penjelas tekun berkilau -> AZOLLA gong
// -> pagi serok riang -> kemarau panas lesu, mati JATUH -> ganti air tertatih -> spanduk naik -> GACOR puncak -> hujan, tabungan habis SEPI -> kuli berat
// -> panen pertama riang -> pengepul, ditolak turun -> malam rugi KOSONG -> goreng tahan napas -> PLOT TWIST meledak -> crispy ludes puncak riang
// -> naik groove -> rekap membangun (11 jt, cuan) -> dikurangi menahan -> BERSIH puncak -> garasi baru hangat -> Pak Darmo datang: sentilan jahil penutup.
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI, KT = require("./vo/kata.json");
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), W = (i) => KT[i][1], DUR = KT[KT.length - 1][2] + 0.6;
SYN.buatMusik(path.join(__dirname, "_sfx"), "musik.wav", DUR, (F) => {
  const pad = (m, a, d, v, pn) => F.pad(m, a, d, v, pn), petik = (m, t, v, pn) => F.petik(m, t, v, pn), pizz = (m, t, v, pn) => F.pizz(m, t, v, pn), timpani = (t, v) => F.timpani(t, v), tambah = (t, len, fn, pn, v) => F.tambah(t, len, fn, pn, v), rnd = F.rnd;
  const dung = (t, v) => tambah(t, 0.4, (x) => Math.exp(-11 * x) * Math.sin(P2 * (95 * x + 5.5 * (1 - Math.exp(-28 * x)))), -0.1, v), tak = (t, v) => tambah(t, 0.12, (x) => Math.exp(-42 * x) * (0.7 * Math.sin(P2 * 420 * x) + 0.5 * (rnd() * 2 - 1)), 0.2, v);
  // GELEMBUNG: sinus dengan nada meluncur NAIK cepat (blup) — ciri khas kolam
  const blup = (m, t, v, pan = 0) => tambah(t, 0.5, (x) => { const f = hz(m) * (1 - 0.35 * Math.exp(-x * 55)); return Math.exp(-x * 9) * Math.min(1, x / 0.002) * Math.sin(P2 * f * x); }, pan, v);
  const blupT = (t, ms, v, s = 0.1) => ms.forEach((m, j) => blup(m, t + j * s, v, j % 2 ? 0.3 : -0.3));
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) petik(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const kendang = (a, b, bpm, v, R) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.03; t += B, k++) { const c = R[k % R.length]; if (c === "D") dung(t, v); else if (c === "t") tak(t, v * 0.5); } };
  const lagu = (Q, v) => Q.forEach(([m, t], j) => petik(m, t, v, j % 2 ? 0.2 : -0.2)), bid = (a, d, ms, v) => ms.forEach((m, j) => pad(m, a, Math.max(0.3, d), v, (j - 1) * 0.2));
  // progresi D mayor: D – Bm – G – A
  const AK = [[50, 54, 57, 62], [47, 50, 54, 59], [43, 47, 50, 55], [45, 49, 52, 57]], BS = [38, 35, 31, 33];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const c = AK[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(c[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BS[k % 4], t, v * 2, -0.2); } };
  const jahil = (a, b, v) => { pola(a, b, 112, [62, 0, 65, 66, 0, 69, 66, 0], [38, 45], v); kendang(a, b, 112, v * 1.9, "D..tD.t."); };   // motif Pak Darmo
  const puncak = (t, v) => { timpani(t, 0.6); [[38, 0], [50, 0], [62, 0], [66, 0.03], [69, 0.06], [74, 0.09], [81, 0.14]].forEach(([m, d]) => petik(m, t + d, v, d * 3 - 0.2)); blupT(t + 0.02, [74, 78, 81, 86], 0.014, 0.05); };
  const turun = (t, v) => [66, 65, 62, 58].forEach((m, j) => pizz(m, t + j * 0.13, v, 0));

  // HOOK (0 – Pak Darmo): godam tegas, kendang, BRAK di 0,83
  pola(0.05, W(13), 120, [74, 0, 69, 0, 71, 0, 66, 0], [38, 35], 0.034); kendang(0.05, W(13), 120, 0.07, "D.t.D.tt"); timpani(0.83, 0.5); blupT(W(8) + 0.4, [74, 78, 81], 0.012);
  // Pak Darmo ketawa & mengejek
  timpani(W(13) - 0.02, 0.3); jahil(W(13) + 0.05, W(27) - 0.05, 0.042); turun(W(26), 0.05);
  // modal habis, pelet mahal — tegang menghitung (minor)
  bid(W(27), W(44) - W(27), [47, 54], 0.011); pola(W(27) + 0.1, W(44) - 0.1, 92, [59, 0, 0, 62, 0, 0, 61, 0], [35, 33], 0.026); timpani(W(41), 0.3);
  // "Tapi Bimo punya cara" — terangkat
  bid(W(44), W(52) - W(44), [50, 57, 62], 0.012); lagu([[62, W(44) + 0.05], [66, W(45)], [69, W(47)], [74, W(49)]], 0.036);
  // penjelas: tekun, gelembung di "pupuk dari udara", "protein", "dua kali lipat"
  arp(W(52), W(96) - 0.1, 98, 0.028); kendang(W(62), W(96) - 0.1, 98, 0.045, "D...t.t."); blupT(W(72) - 0.1, [74, 78, 81], 0.012); blupT(W(79), [78, 81, 86], 0.013); blupT(W(89), [74, 78, 81, 86], 0.012, 0.08);
  // "Ini namanya azolla" = gong terang
  puncak(W(98), 0.042); bid(W(98) + 0.05, 1.5, [50, 57, 62], 0.01);
  // pagi serok — riang jalan
  pola(W(99), W(111) - 0.05, 112, [74, 0, 78, 0, 76, 0, 74, 0], [38, 31, 33, 38], 0.032); kendang(W(99), W(111) - 0.05, 112, 0.05, "D.t.D.t.");
  // KEMARAU — panas, lesu; "mati" jatuh
  timpani(W(111), 0.35); bid(W(111), W(122) - W(111), [47, 53], 0.013); pola(W(111) + 0.1, W(121), 80, [59, 0, 58, 0, 55, 0, 54, 0], [35, 34], 0.028); timpani(W(121), 0.5); turun(W(121) + 0.05, 0.045);
  // ganti air tiap siang — tertatih
  pola(W(122), W(132) - 0.05, 96, [59, 0, 61, 0, 62, 61, 59, 0], [35, 42], 0.028); kendang(W(122), W(132) - 0.05, 96, 0.045, "D.t..tD.");
  // spanduk dibentang — naik, lega; ijo lagi
  bid(W(132), W(145) - W(132), [43, 50, 55], 0.011); pola(W(132), W(140), 100, [62, 67, 71, 67], [31, 38], 0.028); blupT(W(143) - 0.05, [74, 78, 81], 0.013);
  // GACOR! puncak
  puncak(W(147), 0.048); pola(W(147) + 0.3, W(148) - 0.05, 124, [74, 78, 81, 78], [38], 0.034);
  // hujan, motor kehujanan, tabungan habis — SEPI
  bid(W(148), W(162) - W(148), [47, 54], 0.013); lagu([[66, W(148) + 0.3], [62, W(153)], [59, W(158)], [57, W(160)]], 0.022);
  // kuli angkut — berat, langkah pelan
  pola(W(162), W(174) - 0.05, 84, [54, 0, 57, 0, 59, 0, 57, 0], [35, 31], 0.027); kendang(W(162), W(174) - 0.05, 84, 0.05, "D...D...");
  // tiga bulan berlalu → PANEN PERTAMA riang
  timpani(W(174), 0.3); arp(W(174), W(177), 108, 0.028); puncak(W(178), 0.044); pola(W(178) + 0.3, W(192) - 0.05, 116, [74, 0, 78, 81, 0, 78, 76, 0], [38, 33], 0.034); kendang(W(178) + 0.3, W(192) - 0.05, 116, 0.06, "D.t.D.tt");
  // yang kecil ditolak — turun
  turun(W(195), 0.045); bid(W(195), W(202) - W(195), [35, 41], 0.013);
  // malam hitung — sepi; RUGI kosong
  bid(W(202), W(213) - W(202), [40, 47], 0.011); lagu([[59, W(202) + 0.2], [62, W(206)], [64, W(210)], [66, W(212)]], 0.024); bid(W(213), W(220) - W(213), [35, 41], 0.012); timpani(W(218), 0.45);
  // goreng buat makan sendiri — tahan napas
  bid(W(220), W(230) - W(220), [47], 0.009); [59, 61, 62, 66].forEach((m, j) => pizz(m, W(220) + 0.3 + j * 0.6, 0.03, 0));
  // PLOT TWIST meledak; kriuk; crispy → sekolah → AUTO LUDES puncak riang
  timpani(W(230), 0.6); blupT(W(230) + 0.02, [62, 66, 69, 74, 78, 81, 86], 0.016, 0.05); pola(W(232), W(253), 120, [74, 78, 81, 83, 81, 78, 76, 78], [38, 35, 31, 33], 0.034); kendang(W(237), W(253), 120, 0.065, "D.t.D.tt"); bid(W(232), W(253) - W(232), [50, 57, 62], 0.008);
  puncak(W(253), 0.05); pola(W(254) + 0.2, W(263), 124, [74, 78, 81, 78, 79, 76, 81, 0], [38, 35, 31, 33], 0.036); kendang(W(254) + 0.2, W(263), 124, 0.08, "DtttD.tt");
  // naik: 8 kolam, teman ikut kerja — groove
  arp(W(263), W(274) - 0.05, 112, 0.03); kendang(W(263), W(274) - 0.05, 112, 0.06, "D.ttD.t.");
  // rekap: membangun; 11 juta & cuan hentakan
  bid(W(274), W(284) - W(274), [50, 57], 0.011); pola(W(274), W(284), 108, [62, 66, 69, 66, 64, 67, 71, 67], [38, 31, 35, 33], 0.03); puncak(W(284), 0.04);
  pola(W(286), W(296), 112, [62, 66, 69, 74], [38, 33], 0.032); kendang(W(286), W(296), 112, 0.06, "D.t.D.tt"); puncak(W(299), 0.044);
  // dikurangi biaya & rugi — menahan
  bid(W(300), W(312) - W(300), [45, 52, 57], 0.012); pizz(45, W(304), 0.05, 0); pizz(44, W(307), 0.05, 0);
  // BERSIH — puncak
  puncak(W(312), 0.052); pola(W(312) + 0.3, W(315) - 0.05, 124, [74, 78, 81, 78], [38], 0.034);
  // garasi baru, atap lebar — hangat
  bid(W(315), W(330) - W(315), [50, 57, 62], 0.012); pola(W(315), W(330) - 0.05, 104, [74, 0, 78, 0, 81, 0, 78, 0], [38, 31, 33, 38], 0.03); kendang(W(315), W(330) - 0.05, 104, 0.045, "D.t.D.t.");
  // Pak Darmo datang bawa ember — sentilan motif jahil, tutup gelembung
  pola(W(330), W(340), 112, [62, 0, 65, 66, 0, 69], [38], 0.036); tak(W(334), 0.05); tak(W(336), 0.05);
  timpani(W(338), 0.5); [[38, 0], [50, 0], [62, 0.03], [66, 0.06], [69, 0.09]].forEach(([m, d]) => petik(m, W(338) + d, 0.045, 0)); blup(86, W(339), 0.014);
}, 79.0);
