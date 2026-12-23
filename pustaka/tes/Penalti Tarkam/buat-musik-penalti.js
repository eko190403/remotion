// MUSIK "PENALTI TARKAM" v13 (sintetis) -> _sfx/musik.wav. Dipanggil buat-audio-penalti.py. Cue dikunci ke awal adegan DAFTAR_ADEGAN_V13 (S(n)) + detik aksi bola (_cek/bola_waktu.json).
// Alur: jinjit usil -> Ronal jahil -> "punya cara" naik -> penjelas tekun + gerak lambat -> GOL kecil -> KIPER NEBAK gong -> aturan groove -> latihan sore hangat -> lemah/meleset lesu
// -> gantung ban naik -> TETAP GACOR -> FINAL mars -> PLOT TWIST -> kilas malam misterius -> kiper disuruh diem -> gol-gol kilat -> SIUUU -> tendangan ke-5 tegang + detak
// -> gerak lambat sunyi -> KETANGKEP hantam -> skill issue turun -> tinggal Lio: detak, nahan napas -> GOL puncak -> JUARA + hadiah riang -> big L sentil -> hening kagum -> jinjit mayor penutup.
//
//
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI, KT = require("./vo/kata_v13.json"), TS = require("./vo/waktu_adegan_v13.json"), S = (n) => TS[n - 1];
const W = (i) => KT[i][1], DUR = +(KT[KT.length - 1][2] + 0.4).toFixed(3);
const GOL1 = 23.6, BAN = 53.88, KR = 76.7, TANGKAP = 82.47, KL = 93.12, GOL = 95.3;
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

  // HOOK: jalan nenek, penonton ngakak (1-4)
  timpani(0.02, 0.3); jinjit(0.05, S(5) - 0.05, 0.05); tanya(S(4) + 0.1, false, 0.045);
  // Bang Ronal ngerekam & ngejek (5-7)
  timpani(S(5) - 0.15, 0.22); jahil(S(5) + 0.05, S(8) - 0.1, 0.04); turun(S(7) + 1.3, 0.05);
  // "Tapi Lio punya cara" naik (8)
  bid(S(8), S(9) - S(8), [43, 50, 55], 0.012); lagu([[62, S(8) + 0.4], [67, S(8) + 1.0], [71, S(8) + 1.65], [74, S(8) + 2.3]], 0.034);
  // penjelas: arpeggio tekun; gerak lambat (10 & 13) menahan; GOL kecil di 14
  arp(S(9), S(10), 96, 0.028); bid(S(10), S(11) - S(10), [43, 50], 0.014); tambah(S(10), S(11) - S(10), (x, l) => Math.pow(x / l, 2) * Math.sin(P2 * (98 * x + 20 * x * x)), 0, 0.05);
  arp(S(11), S(13), 96, 0.028); bid(S(13), S(14) - S(13), [45, 52], 0.014); tambah(S(13), S(14) - S(13), (x, l) => Math.pow(x / l, 2.2) * (Math.sin(P2 * (110 * x + 28 * x * x)) + 0.4 * Math.sin(P2 * (165 * x + 40 * x * x))), 0, 0.055);
  puncak(GOL1, 0.04); arp(GOL1 + 0.2, S(15) - 0.05, 104, 0.026);
  // KIPER NEBAK, LIO MILIH ARAH: gong (15) -> aturan: groove (16-18)
  puncak(S(15) - 0.14, 0.04); pola(S(15) + 0.3, S(19) - 0.05, 120, [74, 0, 78, 79, 0, 78, 76, 0], [43, 38], 0.032); kendang(S(16), S(19) - 0.05, 120, 0.06, "D.t.D.tt"); tanya(S(18) + 1.2, false, 0.04);
  // Masalahnya: latihan sore hangat santai -> "lemah, gampang ditangkap" turun (19-23)
  bid(S(19), S(24) - S(19), [48, 55, 60], 0.011); pola(S(20), S(23) - 0.05, 92, [72, 0, 76, 0, 74, 0, 71, 0], [36, 43], 0.028); turun(S(23) - 0.1, 0.045); tanya(S(23) + 0.5, false, 0.04);
  // tiap sore, jempol biru, meleset — lesu tekun (24-26)
  pola(S(24), S(27) - 0.05, 84, [64, 0, 67, 0, 66, 0, 62, 0], [40, 38], 0.027); kendang(S(24), S(27) - 0.05, 84, 0.04, "D...D..."); pizz(76, S(25) + 0.1, 0.04, 0.2); turun(S(26) + 0.1, 0.04);
  // gantung ban naik; "mau kiper loncat atau diam" menahan; TETAP GACOR (27-30)
  bid(S(27), S(29) - S(27), [43, 50, 55], 0.011); for (let t = S(27) + 0.1, k = 0; t < S(29) - 0.1; t += 0.3, k++) pizz([55, 62, 67, 62][k % 4] + Math.floor(k / 4) * 2, t, 0.03 + k * 0.001, k % 2 ? 0.2 : -0.2);
  bid(S(29), BAN - S(29), [50, 57], 0.012); tanya(S(29) + 0.3, true, 0.04); puncak(BAN, 0.044); pola(BAN + 0.3, S(31) - 0.05, 124, [74, 78, 81, 78], [43], 0.034);
  // FINAL lawan Al Nasi Padang: mars membangun, peluit adu penalti (31-32)
  timpani(S(31) - 0.12, 0.3); for (let t = S(31) + 0.5, k = 0; t < S(33) - 0.1; t += 0.5, k++) { timpani(t, 0.24 + k * 0.03); pizz(43 + k * 2, t, 0.05, 0); } bid(S(31), S(33) - S(31), [43, 50, 55], 0.013);
  // PLOT TWIST: hantaman + jahil minor (33)
  timpani(S(33) - 0.14, 0.4); [[62, 0], [65, 0.08], [69, 0.16], [74, 0.24]].forEach(([m, d]) => pizz(m, S(33) - 0.14 + d, 0.045, d * 4 - 0.4)); bid(S(33), S(34) - S(33), [38, 45, 50], 0.015);
  // kilas balik malam: misterius, detak jam pelan, arpeggio minor tipis (34-35)
  bid(S(34), S(36) - S(34), [38, 45, 53], 0.014); for (let t = S(34) + 0.2, k = 0; t < S(36) - 0.15; t += 0.42, k++) pizz([62, 65, 69, 65][k % 4], t, 0.026, k % 2 ? 0.25 : -0.25); for (let t = S(34) + 0.4; t < S(36) - 0.2; t += 0.84) detak(t, 0.1);
  turun(S(35) + 1.1, 0.04);
  // kiper disuruh diem: jahil tipis (36)
  pola(S(36), S(37) - 0.05, 116, [62, 0, 65, 66, 0, 69], [38], 0.03); kendang(S(36), S(37) - 0.05, 116, 0.05, "D..tD.t.");
  // dua tim gol terus: kendang rapat, aksen tiap gol (37)
  bid(S(37), S(38) - S(37), [43, 50], 0.014); kendang(S(37), S(38) - 0.02, 136, 0.08, "DtDtDtDt"); [65.85, 66.64].forEach((t) => { timpani(t, 0.3); petik(79, t, 0.04, 0); });
  // Bang Ronal teriak -> SIUUU (38-39)
  jahil(S(38), S(39) - 0.05, 0.042); timpani(S(39), 0.55); [[50, 0], [62, 0], [66, 0.04], [69, 0.08], [74, 0.12]].forEach(([m, d]) => petik(m, S(39) + d, 0.05, d * 3 - 0.2)); pola(S(39) + 0.3, S(40) - 0.05, 132, [74, 78, 74, 69], [38], 0.034);
  // TENDANGAN KE-5: dengung + detak makin rapat; ancang-ancang -> lari (40-42)
  bid(S(40), KR - S(40), [38, 45], 0.017); for (let t = S(40) + 0.3, d = 0.9; t < KR - 0.2; t += d, d = Math.max(0.34, d - 0.05)) detak(t, 0.16 + (t - S(40)) * 0.012);
  tambah(S(42), KR - S(42), (x, l) => Math.pow(x / l, 2.4) * (Math.sin(P2 * (98 * x + 26 * x * x)) + 0.4 * Math.sin(P2 * (147 * x + 39 * x * x))), 0, 0.06); timpani(KR, 0.5);
  // gerak lambat: Kurtowo nunggu — dengung rendah, sunyi sebelum KETANGKEP (43-44)
  bid(S(43), TANGKAP - 0.4 - S(43), [36, 43], 0.015); for (let t = S(43) + 0.4; t < TANGKAP - 0.5; t += 1.0) detak(t, 0.12);
  tambah(S(44) + 1.4, TANGKAP - S(44) - 1.45, (x, l) => Math.pow(x / l, 2.2) * Math.sin(P2 * (90 * x + 30 * x * x)), 0, 0.05);
  timpani(TANGKAP, 0.95); tambah(TANGKAP, 1.3, (x) => Math.exp(-3.4 * x) * Math.sin(P2 * (44 * x + 3 * (1 - Math.exp(-14 * x)))), 0, 0.4); puncak(TANGKAP + 0.02, 0.05);
  // skill issue: turun usil (46)
  turun(S(46) + 0.05, 0.05); pizz(50, S(46) + 0.6, 0.05, 0);
  // tinggal Lio: tegang, detak; sekampung nahan napas hampir sunyi (47-50)
  bid(S(47), S(50) - S(47), [38, 45], 0.016); timpani(S(47), 0.4); for (let t = S(47) + 0.4; t < S(50); t += 0.8) detak(t, 0.15); polaZ(S(48), S(49) - 0.05, 104, NENEK, null, 0.03);
  bid(S(50), S(51) - S(50), [38, 44], 0.01);
  // tendangan Lio: naik menanjak (51) -> kilas sekejap motif jinjit (52) -> GOL puncak (53)
  tambah(S(51), KL - S(51), (x, l) => Math.pow(x / l, 2.2) * (Math.sin(P2 * (110 * x + 28 * x * x)) + 0.4 * Math.sin(P2 * (165 * x + 40 * x * x))), 0, 0.06); timpani(KL, 0.4);
  bid(S(52), GOL - S(52), [43, 50, 55], 0.013); polaZ(S(52) + 0.05, GOL - 0.1, 120, NENEK_M, null, 0.032);
  puncak(GOL, 0.058);
  // INTER MIE AYAM JUARA + hadiah: riang puncak (54-55)
  bid(GOL + 0.3, S(56) - GOL - 0.3, [55, 59, 62], 0.012); pola(GOL + 0.4, S(56) - 0.05, 128, [79, 83, 86, 83, 81, 79, 83, 0], [43, 38, 36, 38], 0.038); kendang(GOL + 0.4, S(56) - 0.05, 128, 0.09, "DtttD.tt"); puncak(S(55), 0.045);
  // big L: sentilan jahil turun (56)
  pola(S(56), S(57) - 0.05, 116, [62, 0, 65, 66], [38], 0.034); turun(S(56) + 1.5, 0.045);
  // sekampung diam kagum: hening hangat (57)
  bid(S(57), S(58) - S(57), [43, 50, 55, 59], 0.012);
  // Bang Ronal ngerekam lagi, ikut jinjit: motif jinjit MAYOR pelan, akor tutup (58-59)
  bid(S(58), DUR - S(58), [43, 50, 55, 59], 0.012); polaZ(S(58) + 0.05, DUR - 0.6, 96, NENEK_M, [43, 38], 0.034); kendang(S(59), DUR - 0.6, 96, 0.04, "t...t...");
  timpani(DUR - 0.55, 0.3); [[43, 0], [55, 0], [67, 0.03], [71, 0.06], [74, 0.09]].forEach(([m, d]) => petik(m, DUR - 0.55 + d, 0.042, 0));
}, 72.0);
