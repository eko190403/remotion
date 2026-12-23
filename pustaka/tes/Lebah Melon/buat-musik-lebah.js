// MUSIK "LEBAH MELON" (sintetis) -> _sfx/musik.wav. Warna "kebun melon": petik + kendang + pad + motif DENGUNG (trill cepat ala lebah terbang).
// Semua cue dikunci ke kata VO (vo/kata.json, indeks kata = W(i)).
// Alur: keluar pabrik nekat -> Harjo ketawa (jahil) -> "punya cara" terangkat -> penjelas penyerbukan tekun, "mak comblang" berkilau -> kelaparan cemas
// -> kenikir & 20 kotak riang -> HUJAN semut murung, bentol sedih -> kaleng air bangkit -> GACOR puncak -> tabungan ludes, kue subuh sedih
// -> gede-gede puncak -> bengkok dicuekin turun -> tekor dua juta KOSONG -> anehnya misteri -> busuk, tahan napas -> PLOT TWIST meledak
// -> puding diantre riang -> investigasi angin tegang -> skill issue sentilan -> musim baru hangat -> panen kedua membangun -> 13 jt, 10 jt, CUAN -> pabrik pemasok, "Dijagain Tawon" tutup.
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI, KT = require("./vo/kata.json");
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), W = (i) => KT[i][1], DUR = KT[KT.length - 1][2] + 0.6;
SYN.buatMusik(path.join(__dirname, "_sfx"), "musik.wav", DUR, (F) => {
  const pad = (m, a, d, v, pn) => F.pad(m, a, d, v, pn), petik = (m, t, v, pn) => F.petik(m, t, v, pn), pizz = (m, t, v, pn) => F.pizz(m, t, v, pn), timpani = (t, v) => F.timpani(t, v), tambah = (t, len, fn, pn, v) => F.tambah(t, len, fn, pn, v), rnd = F.rnd;
  const dung = (t, v) => tambah(t, 0.4, (x) => Math.exp(-11 * x) * Math.sin(P2 * (95 * x + 5.5 * (1 - Math.exp(-28 * x)))), -0.1, v), tak = (t, v) => tambah(t, 0.12, (x) => Math.exp(-42 * x) * (0.7 * Math.sin(P2 * 420 * x) + 0.5 * (rnd() * 2 - 1)), 0.2, v);
  // DENGUNG: trill dua nada cepat, nada sedikit bergoyang — ciri khas lebah
  const dengung = (m, t, d, v, pan = 0) => tambah(t, d, (x) => { const f = hz(m + (Math.floor(x * 22) % 2 ? 2 : 0)) * (1 + 0.006 * Math.sin(P2 * 7 * x)); return Math.min(1, x / 0.04) * Math.min(1, (d - x) / 0.08) * (0.7 * Math.sin(P2 * f * x) + 0.18 * Math.sin(P2 * 2 * f * x)); }, pan, v);
  const kilau = (t, ms, v, s = 0.07) => ms.forEach((m, j) => petik(m, t + j * s, v, j % 2 ? 0.3 : -0.3));
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) petik(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const kendang = (a, b, bpm, v, R) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.03; t += B, k++) { const c = R[k % R.length]; if (c === "D") dung(t, v); else if (c === "t") tak(t, v * 0.5); } };
  const lagu = (Q, v) => Q.forEach(([m, t], j) => petik(m, t, v, j % 2 ? 0.2 : -0.2)), bid = (a, d, ms, v) => ms.forEach((m, j) => pad(m, a, Math.max(0.3, d), v, (j - 1) * 0.2));
  // progresi G mayor: G – Em – C – D
  const AK = [[43, 47, 50, 55], [40, 43, 47, 52], [36, 40, 43, 48], [38, 42, 45, 50]], BS = [31, 28, 36, 26];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const c = AK[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(c[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BS[k % 4], t, v * 2, -0.2); } };
  const jahil = (a, b, v) => { pola(a, b, 112, [67, 0, 70, 71, 0, 74, 71, 0], [31, 38], v); kendang(a, b, 112, v * 1.9, "D..tD.t."); };   // motif Pak Harjo
  const puncak = (t, v) => { timpani(t, 0.6); [[31, 0], [43, 0], [55, 0], [59, 0.03], [62, 0.06], [67, 0.09], [74, 0.14]].forEach(([m, d]) => petik(m, t + d, v, d * 3 - 0.2)); dengung(79, t + 0.05, 0.7, 0.008, 0.3); };
  const turun = (t, v) => [71, 70, 67, 63].forEach((m, j) => pizz(m, t + j * 0.13, v, 0));

  // HOOK: keluar pabrik, tabungan 9 juta buat lebah — nekat, kendang tegas, dengung lewat
  pola(0.05, W(14), 118, [67, 0, 71, 0, 74, 0, 71, 0], [31, 28], 0.032); kendang(0.05, W(14), 118, 0.065, "D.t.D.tt"); dengung(79, W(10), 0.9, 0.01, -0.4); timpani(W(5), 0.3);
  // Pak Harjo ketawa & mengejek
  timpani(W(20) - 0.02, 0.3); jahil(W(20) + 0.05, W(34) - 0.05, 0.042); turun(W(33), 0.05);
  // "Tapi Wulan punya cara" — terangkat
  bid(W(34), W(44) - W(34), [43, 50, 55], 0.012); lagu([[67, W(34) + 0.05], [71, W(36)], [74, W(39)], [79, W(42)]], 0.036);
  // penjelas penyerbukan: tekun; dengung di "lebah klanceng", kilau di "mak comblang", gong "penyerbukan"
  arp(W(44), W(74) - 0.1, 98, 0.027); kendang(W(56), W(74) - 0.1, 98, 0.04, "D...t.t."); dengung(76, W(60), 1.2, 0.011, 0.3); kilau(W(68), [74, 79, 83, 86], 0.016); puncak(W(73), 0.036);
  // masalah: lebah kelaparan — cemas minor
  bid(W(74), W(82) - W(74), [40, 47], 0.012); pola(W(74) + 0.1, W(82) - 0.05, 92, [64, 0, 0, 67, 0, 0, 66, 0], [28, 26], 0.025); turun(W(80), 0.04);
  // kenikir, 20 kotak, pindah ke tengah — riang jalan
  pola(W(82), W(105) - 0.05, 112, [79, 0, 83, 0, 81, 0, 79, 0], [31, 36, 38, 31], 0.031); kendang(W(82), W(105) - 0.05, 112, 0.05, "D.t.D.t."); dengung(81, W(94), 0.8, 0.009, -0.3);
  // MUSIM HUJAN: semut nyerbu — murung; bentol — sedih
  timpani(W(105), 0.35); bid(W(105), W(126) - W(105), [40, 46], 0.013); pola(W(106), W(120), 80, [64, 0, 63, 0, 60, 0, 59, 0], [28, 27], 0.024); lagu([[62, W(120)], [60, W(122)], [57, W(124)], [55, W(125)]], 0.022);
  // kaleng air — akal muncul, bangkit; GACOR puncak
  bid(W(126), W(143) - W(126), [36, 43, 48], 0.011); pola(W(127), W(143) - 0.05, 100, [67, 72, 76, 72], [36, 43], 0.027); kilau(W(136), [72, 76, 79], 0.012);
  puncak(W(143), 0.048); dengung(83, W(143) + 0.2, 0.6, 0.01, -0.3);
  // tabungan ludes, jualan kue tiap subuh — sedih pelan
  bid(W(144), W(154) - W(144), [40, 47, 52], 0.012); lagu([[71, W(144) + 0.1], [67, W(147)], [64, W(150)], [62, W(152)]], 0.022);
  // sebulan kemudian: GEDE-GEDE puncak, tengkulak borong riang
  timpani(W(154), 0.3); arp(W(154), W(157), 108, 0.026); puncak(W(157), 0.044); pola(W(157) + 0.3, W(165), 116, [79, 0, 83, 86, 0, 83, 81, 0], [31, 26], 0.032);
  // yang bengkok dicuekin — turun; hitung: tekor dua juta — KOSONG
  turun(W(166), 0.045); bid(W(166), W(183) - W(166), [43, 47], 0.011); pizz(43, W(169), 0.035, 0); pizz(42, W(173), 0.035, 0); pizz(40, W(177), 0.035, 0);
  timpani(W(183), 0.45); bid(W(183), W(186) - W(183), [28, 35], 0.012);
  // "Anehnya…" — misteri, petik jarang
  bid(W(186), W(197) - W(186), [40, 46], 0.01); [64, 63, 67, 66].forEach((m, j) => petik(m, W(186) + 0.2 + j * 0.8, 0.026, 0));
  // numpuk & busuk, belah yang bagus — tahan napas
  bid(W(197), W(209) - W(197), [40], 0.009); [59, 62, 64, 67].forEach((m, j) => pizz(m, W(203) + j * 0.45, 0.03, 0));
  // PLOT TWIST meledak → puding → gerbang pabrik → AUTO DIANTRE puncak riang
  timpani(W(209), 0.6); kilau(W(209) + 0.02, [67, 71, 74, 79, 83, 86], 0.016, 0.05); pola(W(211), W(226), 120, [79, 83, 86, 88, 86, 83, 81, 83], [31, 28, 36, 38], 0.033); kendang(W(214), W(226), 120, 0.065, "D.t.D.tt"); bid(W(211), W(226) - W(211), [43, 50, 55], 0.008);
  puncak(W(226), 0.05); pola(W(227) + 0.1, W(230) - 0.05, 124, [79, 83, 86, 83], [31, 38], 0.035); kendang(W(227) + 0.1, W(230) - 0.05, 124, 0.075, "DtttD.tt");
  // investigasi sisi bengkok: obat kebawa angin, lebah mati — tegang
  bid(W(230), W(263) - W(230), [40, 46, 52], 0.011); pola(W(230), W(242), 96, [64, 0, 67, 0, 66, 0, 63, 0], [28, 27], 0.025); timpani(W(245), 0.35); turun(W(245) + 0.05, 0.04);
  pola(W(246), W(263) - 0.05, 90, [64, 0, 0, 62, 0, 0, 59, 0], [28, 24], 0.023); timpani(W(259), 0.3);
  // "Skill issue." — sentilan jahil
  pola(W(263), W(265) - 0.05, 112, [67, 0, 70, 71], [31], 0.038); tak(W(264), 0.05);
  // musim berikutnya — hangat, groove; Harjo nyemprot sentil; bengkok jadi puding; motor
  arp(W(265), W(296) - 0.05, 104, 0.028); kendang(W(265), W(296) - 0.05, 104, 0.05, "D.t.D.t."); tak(W(276), 0.04); kilau(W(284), [74, 79, 83], 0.012); dengung(81, W(288), 0.7, 0.008, 0.3);
  // panen kedua: rekap membangun → 13 juta puncak
  bid(W(296), W(312) - W(296), [43, 50], 0.011); pola(W(296), W(312), 108, [67, 71, 74, 71, 69, 72, 76, 72], [31, 36, 40, 38], 0.03); puncak(W(312), 0.042);
  // bengkok jadi 2.000 cup → nambah 10 juta puncak
  pola(W(313), W(330), 112, [67, 71, 74, 79], [31, 38], 0.031); kendang(W(319), W(330), 112, 0.06, "D.t.D.tt"); puncak(W(330), 0.044);
  // dipotong biaya & rugi — menahan; CUAN no debat — puncak
  bid(W(331), W(342) - W(331), [38, 45, 50], 0.012); pizz(38, W(334), 0.05, 0); pizz(37, W(337), 0.05, 0);
  puncak(W(342), 0.052); pola(W(342) + 0.3, W(345) - 0.05, 124, [79, 83, 86, 83], [31], 0.034);
  // balik ke pabrik sebagai pemasok — hangat; stiker "Dijagain Tawon" = motif Harjo dibalik, tutup dengung
  bid(W(345), W(360) - W(345), [43, 50, 55], 0.012); pola(W(345), W(359), 104, [79, 0, 83, 0, 86, 0, 83, 0], [31, 36, 38, 31], 0.03); kendang(W(345), W(359), 104, 0.045, "D.t.D.t.");
  pola(W(359), W(361), 112, [67, 0, 70, 71], [31], 0.036);
  timpani(W(360), 0.5); [[31, 0], [43, 0], [55, 0.03], [59, 0.06], [62, 0.09], [67, 0.12]].forEach(([m, d]) => petik(m, W(360) + d, 0.045, 0)); dengung(83, W(361), 0.9, 0.012, 0.4);
}, 79.0);
