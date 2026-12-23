// MUSIK "PENALTI TARKAM" (sintetis) -> _sfx/musik.wav. Dipanggil buat-audio-penalti.py. Cue dikunci ke kata VO (vo/kata.json, W(i)) + detik aksi bola (_cek/bola_waktu.json).
// Alur: jalan nenek (jinjit usil) -> Bang Ronal ngejek (jahil) -> "punya cara" naik -> penjelas teknik (tekun, gerak lambat menahan) -> GOL kecil -> teknik nunggu kiper (gong)
// -> latihan sore hangat -> lemah/meleset lesu -> gantung ban naik -> TETAP GACOR -> bokek & parkiran jenaka -> tiga bulan mars -> adu penalti tegang + detak
// -> Lio gol -> teman gemetar, sunyi -> KETANGKEP hantam lalu kosong -> juara dua sedih -> Ronal ngakak -> viral naik -> PLOT TWIST -> kelas penalti groove
// -> 40 bocah membangun -> final lagi tegang -> latihan pojok atas naik, sunyi -> 5 GOL berjenjang -> JUARA puncak -> Ronal mingkem sentil -> buku: tanya
// -> 500 ribu turun -> kilas haru -> rekap membangun -> 6 JUTA -> dikurangi menahan -> lega -> WORTH IT puncak -> U-12: motif jinjit versi mayor, hening -> serius, akor tutup.
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI, KT = require("./vo/kata.json");
const W = (i) => KT[i][1], DUR = +(KT[KT.length - 1][2] + 0.4).toFixed(3);
const NET59 = 96.36, NET37 = 58.12, NET39 = 61.12, TANGKAP = 63.58;
SYN.buatMusik(path.join(__dirname, "_sfx"), "musik.wav", DUR, (F) => {
  const { pad, petik, pizz, timpani, detak, tambah, rnd } = F;
  const dung = (t, v) => tambah(t, 0.4, (x) => Math.exp(-11 * x) * Math.sin(P2 * (95 * x + 5.5 * (1 - Math.exp(-28 * x)))), -0.1, v), tak = (t, v) => tambah(t, 0.12, (x) => Math.exp(-42 * x) * (0.7 * Math.sin(P2 * 420 * x) + 0.5 * (rnd() * 2 - 1)), 0.2, v);
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) petik(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const polaZ = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) pizz(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 4 === 0) pizz(bas[(k / 4) % bas.length], t, v * 1.6, -0.2); } };
  const kendang = (a, b, bpm, v, R) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.03; t += B, k++) { const c = R[k % R.length]; if (c === "D") dung(t, v); else if (c === "t") tak(t, v * 0.5); } };
  const lagu = (Q, v) => Q.forEach(([m, t], j) => petik(m, t, v, j % 2 ? 0.2 : -0.2)), bid = (a, d, ms, v) => ms.forEach((m, j) => pad(m, a, Math.max(0.3, d), v, (j - 1) * 0.2));
  // G mayor: G – Em – C – D
  const AK = [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]], BS = [43, 40, 36, 38];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const c = AK[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(c[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BS[k % 4], t, v * 2, -0.2); } };
  const NENEK = [67, 0, 0, 70, 0, 0, 69, 0, 67, 0, 65, 0, 62, 0, 0, 0], NENEK_M = [67, 0, 0, 71, 0, 0, 69, 0, 67, 0, 66, 0, 62, 0, 0, 0];   // motif jinjit: minor-usil, lalu mayor di penutup
  const jinjit = (a, b, v, mel) => { polaZ(a, b, 104, mel || NENEK, [43, 38], v); kendang(a, b, 104, v * 1.2, "t...t...") };
  const jahil = (a, b, v) => { pola(a, b, 116, [62, 0, 65, 66, 0, 69, 66, 0], [38, 45], v); kendang(a, b, 116, v * 1.9, "D..tD.t."); };   // motif Bang Ronal
  const puncak = (t, v) => { timpani(t, 0.6); [[43, 0], [55, 0], [67, 0], [71, 0.03], [74, 0.06], [79, 0.09], [83, 0.14]].forEach(([m, d]) => petik(m, t + d, v, d * 3 - 0.2)); };
  const turun = (t, v) => [69, 68, 65, 62].forEach((m, j) => pizz(m, t + j * 0.13, v, 0));
  const tanya = (t, naik, v) => (naik ? [62, 64, 66] : [69, 67, 65]).forEach((m, j) => pizz(m, t + j * 0.2, v || 0.05, j % 2 ? 0.2 : -0.2));

  // HOOK: jalan nenek, penonton ngakak
  timpani(0.02, 0.3); jinjit(0.05, W(18) - 0.05, 0.05); tanya(W(9) + 0.1, false, 0.045);
  // Bang Ronal ngejek
  timpani(W(18) - 0.02, 0.28); jahil(W(18) + 0.05, W(31) - 0.1, 0.04); turun(W(30), 0.05);
  // "Tapi Lio punya cara" naik
  bid(W(31), W(39) - W(31), [43, 50, 55], 0.012); lagu([[62, W(31) + 0.05], [67, W(33)], [71, W(35)], [74, W(37)]], 0.036);
  // penjelas: arpeggio tekun; gerak lambat (15,2–16,3 & 19,4–20,7) menahan; GOL 20,72
  arp(W(39), 15.15, 96, 0.028); bid(15.2, 1.1, [43, 50], 0.014); tambah(15.2, 1.1, (x, l) => Math.pow(x / l, 2) * Math.sin(P2 * (98 * x + 20 * x * x)), 0, 0.05);
  arp(16.3, 19.35, 96, 0.028); bid(19.4, 1.3, [45, 52], 0.014); tambah(19.4, 1.3, (x, l) => Math.pow(x / l, 2.2) * (Math.sin(P2 * (110 * x + 28 * x * x)) + 0.4 * Math.sin(P2 * (165 * x + 40 * x * x))), 0, 0.06);
  puncak(20.72, 0.04); arp(21.0, W(69) - 0.1, 104, 0.028); kendang(21.0, W(69) - 0.1, 104, 0.045, "D...t.t.");
  // "Ini namanya teknik nunggu kiper" gong -> wasit gak bisa nyemprit -> AL GOJO intermi ayam
  puncak(W(69), 0.042); pola(W(74), W(90) - 0.05, 120, [74, 0, 78, 79, 0, 78, 76, 0], [43, 38], 0.032); kendang(W(74), W(90) - 0.05, 120, 0.06, "D.t.D.tt"); puncak(W(86), 0.044);
  // latihan sore: hangat santai -> "lemah, gampang ditangkap" turun
  bid(W(90), W(103) - W(90), [48, 55, 60], 0.011); pola(W(90), W(103) - 0.05, 92, [72, 0, 76, 0, 74, 0, 71, 0], [36, 43], 0.028); turun(W(103), 0.045); tanya(W(105) + 0.2, false, 0.04);
  // tiap sore, jempol biru, meleset — lesu tekun
  pola(W(107), W(120) - 0.05, 84, [64, 0, 67, 0, 66, 0, 62, 0], [40, 38], 0.027); kendang(W(107), W(120) - 0.05, 84, 0.04, "D...D..."); pizz(76, W(115) + 0.1, 0.04, 0.2); turun(W(117) + 0.1, 0.04);
  // gantung ban: terangkat; "mau kiper loncat atau diam" menahan; TETAP GACOR (bola lewat ban 47,22)
  bid(W(120), W(131) - W(120), [43, 50, 55], 0.011); for (let t = W(120) + 0.1, k = 0; t < W(131) - 0.1; t += 0.3, k++) pizz([55, 62, 67, 62][k % 4] + Math.floor(k / 4) * 2, t, 0.03 + k * 0.001, k % 2 ? 0.2 : -0.2);
  bid(W(131), W(136) - W(131), [50, 57], 0.012); tanya(W(133), true, 0.04); puncak(Math.min(W(136), 47.22), 0.048); pola(W(136) + 0.3, W(138) - 0.05, 124, [74, 78, 81, 78], [43], 0.034);
  // bokek, jaga parkiran pagi — jenaka ringan
  pola(W(138), W(150) - 0.05, 120, [71, 0, 74, 72, 0, 71, 67, 0], [43, 36], 0.03); kendang(W(138), W(150) - 0.05, 120, 0.05, "D.t..tD.");
  // tiga bulan kemudian: mars membangun (tiap tim tercoret), FINAL lawan Al Nasi Padang, sepanjang turnamen riang
  for (let t = W(150), k = 0; t < W(153) - 0.1; t += 0.5, k++) { timpani(t, 0.22 + k * 0.03); pizz(43 + k * 2, t, 0.05, 0); }
  timpani(W(153), 0.45); bid(W(153), W(157) - W(153), [43, 50, 55], 0.013); pola(W(157), W(164) - 0.05, 120, [74, 0, 71, 74, 0, 79, 78, 0], [43, 38], 0.03); kendang(W(157), W(164) - 0.05, 120, 0.06, "D.t.D.tt"); timpani(NET37, 0.4); [79, 83].forEach((m, j) => petik(m, NET37 + j * 0.05, 0.04, 0));
  // ADU PENALTI: dengung + detak; Lio gol 60,78; teman gemeteran — detak rapat lalu sunyi sebelum KETANGKEP
  bid(W(164), 60.75 - W(164), [38, 45], 0.016); for (let t = W(164) + 0.3; t < 60.5; t += 0.95) detak(t, 0.16); puncak(NET39, 0.036);
  bid(61.2, 2.0, [38, 44], 0.017); for (let t = 61.25, d = 0.8; t < 63.0; t += d, d = Math.max(0.42, d - 0.08)) detak(t, 0.2 + (t - 61.2) * 0.05);
  tambah(61.6, 1.75, (x, l) => Math.pow(x / l, 2.4) * (Math.sin(P2 * (98 * x + 26 * x * x)) + 0.4 * Math.sin(P2 * (147 * x + 39 * x * x))), 0, 0.06);
  timpani(TANGKAP, 0.95); tambah(TANGKAP, 1.3, (x) => Math.exp(-3.4 * x) * Math.sin(P2 * (44 * x + 3 * (1 - Math.exp(-14 * x)))), 0, 0.4);
  // juara dua, piala plastik, rugi sejuta: sedih
  bid(W(176), W(189) - W(176), [40, 47, 52], 0.014); lagu([[71, W(176) + 0.1], [67, W(178)], [64, W(180)], [62, W(182)], [64, W(184)], [59, W(186) + 0.2]], 0.028); timpani(W(187), 0.25);
  // Bang Ronal ngakak puas — jahil di minor
  jahil(W(189), W(193) - 0.05, 0.036); turun(W(192), 0.04);
  // video ejekan rame lagi: naik; PLOT TWIST; emak-emak minta diajarin — riang
  for (let t = W(193) + 0.1, k = 0; t < W(203) - 0.15; t += 0.26, k++) pizz([62, 66, 69, 66][k % 4] + Math.floor(k / 4), t, 0.03 + k * 0.0012, k % 2 ? 0.2 : -0.2);
  timpani(W(203), 0.55); [[67, 0], [71, 0.05], [74, 0.1], [79, 0.15], [83, 0.2]].forEach(([m, d]) => petik(m, W(203) + d, 0.045, d * 4 - 0.4));
  pola(W(205), W(214) - 0.05, 116, [79, 0, 78, 76, 0, 74, 76, 0], [43, 36, 38, 43], 0.03); kendang(W(205), W(214) - 0.05, 116, 0.05, "D.t.D.t.");
  // kelas penalti, bocah FOMO antri, gawang besi: groove
  arp(W(214), W(232) - 0.05, 112, 0.03); kendang(W(214), W(232) - 0.05, 112, 0.065, "D.ttD.t."); puncak(W(224), 0.036); pizz(79, W(229), 0.04, 0.2); pizz(83, W(230) + 0.1, 0.04, -0.2);
  // musim berikutnya: 40 bocah — membangun; teman setim ikut gratis
  bid(W(232), W(243) - W(232), [43, 50, 55], 0.012); pola(W(232), W(243) - 0.05, 112, [67, 71, 74, 71, 69, 72, 76, 72], [43, 36, 40, 38], 0.03); puncak(W(235), 0.04); kendang(W(237), W(243) - 0.05, 112, 0.05, "D.t.D.tt");
  // FINAL lagi: tegang; Bang Ronal nyuruh kiper diem (jahil tipis)
  bid(W(243), W(256) - W(243), [38, 45], 0.016); timpani(W(243), 0.45); for (let t = W(243) + 0.4; t < W(256); t += 0.9) detak(t, 0.15); pola(W(251), W(256) - 0.05, 116, [62, 0, 65, 66, 0, 69], null, 0.028);
  // "Tapi timnya Lio udah latihan pojok atas": naik, sunyi sesaat sebelum 5 tendangan
  for (let t = W(256), k = 0; t < 95.95; t += 0.2, k++) pizz([55, 62, 67, 62][k % 4] + Math.floor(k / 4) * 2, t, 0.032 + k * 0.0015, k % 2 ? 0.2 : -0.2);
  puncak(NET59, 0.046);
  // skill issue -> INTERMI AYAM JUARA puncak terbesar
  tanya(W(266), true, 0.04); puncak(97.5, 0.056); bid(97.5, W(273) - 97.5, [55, 59, 62], 0.012); pola(97.8, W(273) - 0.05, 128, [79, 83, 86, 83, 81, 79, 83, 0], [43, 38, 36, 38], 0.038); kendang(97.8, W(273) - 0.05, 128, 0.09, "DtttD.tt");
  // Bang Ronal mingkem — sentilan jahil turun
  pola(W(273), W(276) - 0.05, 116, [62, 0, 65, 66], [38], 0.034); turun(W(275), 0.045);
  // musim selesai, buku catatan: tenang bertanya; "cuma dapat 500 ribu" turun
  bid(W(276), W(295) - W(276), [48, 55], 0.011); pola(W(276), W(291) - 0.05, 88, [72, 0, 0, 71, 0, 0, 67, 0], [36, 43], 0.024); tanya(W(288), true, 0.035); turun(W(292), 0.04); bid(W(291), W(295) - W(291), [40, 47], 0.012);
  // kilas: jalan pelan yang dulu diketawain — haru, motif jinjit pelan
  bid(W(295), W(301) - W(295), [43, 50, 55], 0.013); polaZ(W(295) + 0.1, W(301) - 0.1, 78, NENEK_M, null, 0.036);
  // rekap: membangun; NAMBAH 6 JUTA
  pola(W(301), W(311) - 0.05, 108, [67, 71, 74, 71, 72, 76, 79, 76], [43, 40, 36, 38], 0.03); kendang(W(301), W(311) - 0.05, 108, 0.05, "D.t.D.t."); puncak(W(311), 0.044);
  // dikurangi daftar & gawang besi — menahan
  bid(W(314), W(323) - W(314), [45, 52, 57], 0.012); pizz(57, W(315), 0.05, 0); pizz(56, W(319), 0.05, 0); pizz(55, W(321), 0.05, 0);
  // nutup rugi, masih megang 4 juta — lega naik; WORTH IT PARAH puncak
  bid(W(323), W(332) - W(323), [43, 50, 55, 59], 0.012); lagu([[67, W(323) + 0.05], [71, W(325)], [74, W(327)], [79, W(330)]], 0.036);
  puncak(W(332), 0.052); pola(W(332) + 0.3, W(335) - 0.05, 128, [79, 83, 86, 83], [43], 0.036); kendang(W(332) + 0.3, W(335) - 0.05, 128, 0.08, "DtttD.tt");
  // Piala Kades U-12: bocah jalan pelan — motif jinjit MAYOR pelan; gak ada yang ketawa — hening tegang
  bid(W(335), W(349) - W(335), [43, 50], 0.011); jinjit(W(335) + 0.05, W(345) - 0.05, 0.04, NENEK_M); bid(W(345), W(349) - W(345), [38, 45], 0.013); detak(W(346), 0.14); detak(W(347) + 0.4, 0.16);
  // Bang Ronal ngerekam, kali ini serius — akor hangat-serius, tutup di tendangan bocah
  bid(W(349), DUR - W(349), [43, 50, 55, 59], 0.013); [[67, W(349) + 0.1], [71, W(351)], [74, W(352)], [72, W(353)], [71, W(354)]].forEach(([m, t]) => petik(m, t, 0.034, 0));
  timpani(128.72, 0.35); [[43, 0], [55, 0], [67, 0.03], [71, 0.06], [74, 0.09]].forEach(([m, d]) => petik(m, 128.72 + d, 0.045, 0));
}, 72.0);
