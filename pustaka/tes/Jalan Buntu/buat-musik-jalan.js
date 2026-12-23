// MUSIK "JALAN BUNTU" (sintetis) -> _sfx/musik.wav. Dipanggil buat-audio-jalan.py. Jenaka di depan, menegang saat truk blong, KOSONG setelah truk berhenti, haru, lalu hangat.
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI;
SYN.buatMusik(path.join(__dirname, "_sfx"), "musik.wav", 114.64, ({ pad, petik, pizz, timpani, detak, tambah, rnd }) => {
  const dung = (t, v) => tambah(t, 0.4, (x) => Math.exp(-11 * x) * Math.sin(P2 * (95 * x + 5.5 * (1 - Math.exp(-28 * x)))), -0.1, v), tak = (t, v) => tambah(t, 0.12, (x) => Math.exp(-42 * x) * (0.7 * Math.sin(P2 * 420 * x) + 0.5 * (rnd() * 2 - 1)), 0.2, v);
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) petik(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const kendang = (a, b, bpm, v, R) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.03; t += B, k++) { const c = R[k % R.length]; if (c === "D") dung(t, v); else if (c === "t") tak(t, v * 0.5); } };
  const lagu = (Q, v) => Q.forEach(([m, t], j) => petik(m, t, v, j % 2 ? 0.2 : -0.2)), bid = (a, d, ms, v) => ms.forEach((m, j) => pad(m, a, d, v, (j - 1) * 0.2));
  const AK = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]], BS = [48, 45, 41, 43], arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const c = AK[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(c[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BS[k % 4], t, v * 2, -0.2); } };
  // 0–8,2 jenaka: jalan kok dibuntuin
  timpani(0.02, 0.35); bid(0, 8.0, [53], 0.009); pola(0.05, 4.7, 112, [65, 0, 69, 72, 70, 0, 67, 69], [41, 48], 0.046); kendang(0.05, 4.7, 112, 0.085, "D.tTD.tt"); pola(4.9, 8.0, 112, [72, 0, 69, 0, 67, 64, 65, 0], [41, 36], 0.034); kendang(4.9, 6.4, 112, 0.06, "D...t...");
  // 8,2–11,5 jawaban tenang: senar jarang, nada tanya yang nanti kembali di akhir
  bid(8.1, 3.5, [45, 52], 0.014); lagu([[69, 8.6], [72, 9.3], [71, 10.0], [67, 10.9]], 0.036);
  // 11,5–17,5 Kades marah, surat
  bid(11.4, 6.2, [41], 0.011); pola(11.6, 14.9, 100, [57, 0, 60, 0, 59, 0, 56, 0], [33, 36], 0.042); kendang(11.6, 14.9, 100, 0.085, "D..tD.t."); lagu([[65, 15.2], [67, 15.7], [69, 16.2], [64, 17.0]], 0.036);
  // 17,5–21,6 tanah terakhir
  bid(17.4, 4.4, [53, 57], 0.012); lagu([[72, 17.6], [69, 18.2], [65, 18.8], [67, 19.6], [69, 20.2], [60, 21.1]], 0.036);
  // 21,6–29,6 misteri kerikil & subuh
  bid(21.6, 8.2, [50], 0.012); pola(21.7, 25.4, 104, [62, 0, 65, 0, 64, 0, 61, 0], [38, 44], 0.04); bid(25.5, 4.2, [57], 0.008); lagu([[74, 25.7], [72, 26.5], [69, 27.3], [70, 28.2], [67, 29.0]], 0.032);
  // 29,6–41,2 sore: nekat -> amblas -> narik -> ngeratain
  pola(29.7, 31.9, 132, [69, 72, 74, 72, 69, 0, 76, 74], [45, 52], 0.04); kendang(29.7, 31.9, 132, 0.09, "DtttDtDt"); [67, 64, 61, 57, 53].forEach((m, j) => petik(m, 32.15 + j * 0.16, 0.046, 0)); timpani(32.1, 0.35);
  bid(33.3, 8.0, [53], 0.009); pola(33.5, 36.0, 112, [65, 0, 69, 0, 68, 0, 65, 0], [41, 47], 0.034); pola(36.1, 41.1, 108, [60, 65, 67, 69, 67, 65, 62, 65], [41, 46, 43, 48], 0.036); kendang(36.1, 41.1, 108, 0.07, "D.t.D.tt");
  // 41,2–45 habis sabar, truk dipanggil
  bid(41.2, 3.9, [38, 45], 0.014); timpani(41.3, 0.35); pola(41.4, 44.8, 92, [57, 0, 56, 0, 53, 0, 56, 0], [33, 32], 0.044); timpani(43.6, 0.3);
  // 45–49,3 sekolah: ceria ringan
  bid(45.0, 4.2, [60], 0.008); pola(46.5, 49.2, 126, [72, 76, 79, 76, 77, 74, 79, 0], [48, 55], 0.034);
  // 49,3–65 truk blong: dengung + ostinato makin rapat & naik
  bid(49.2, 16.0, [38], 0.02); bid(52.9, 12.2, [44], 0.012); bid(59.6, 5.5, [50], 0.012); for (let t = 49.6, k = 0; t < 64.9; k++) { const u = (t - 49.6) / 15.3; pizz([38, 45, 44, 41][k % 4] + (u > 0.62 ? 12 : 0), t, 0.034 + 0.034 * u, k % 2 ? 0.2 : -0.2); if (u > 0.22 && k % 2 === 0) dung(t, 0.05 + 0.09 * u); t += 0.42 - 0.2 * u; } timpani(53.0, 0.5); timpani(54.85, 0.5); timpani(56.25, 0.35); timpani(59.75, 0.45); timpani(62.9, 0.45);
  tambah(61.6, 3.45, (x, l) => Math.pow(x / l, 2.2) * (Math.sin(P2 * (98 * x + 22 * x * x)) + 0.4 * Math.sin(P2 * (147 * x + 33 * x * x)) + 0.12 * (rnd() * 2 - 1)), 0, 0.07);
  // 65–70,7 kerikil menangkap: hantam, lalu melambat sampai berhenti
  timpani(65.08, 0.9); bid(65.0, 5.4, [36, 43], 0.017); for (let t = 65.6, d = 0.3, k = 0; t < 70.3; t += d, d *= 1.17, k++) { pizz([48, 47, 45, 43, 41, 40, 38, 36, 36][Math.min(8, k)], t, 0.06 - k * 0.003, 0); dung(t, 0.13 - k * 0.009); }
  // 70,7–73,5 KOSONG. 73,6–77 truk itu... : dua nada
  bid(73.4, 3.6, [45, 52], 0.013); lagu([[64, 73.8], [69, 74.8], [68, 75.8]], 0.034);
  // 77–81,9 anak-anak tak tahu: kotak musik lembut
  bid(76.8, 5.2, [53, 60], 0.012); lagu([[84, 77.0], [81, 77.5], [77, 78.0], [79, 78.6], [81, 79.1], [84, 79.6], [82, 80.3], [81, 80.9], [77, 81.5]], 0.032);
  // 81,9–93,6 gemetar, pucat, surat
  bid(81.8, 8.6, [50, 57], 0.012); lagu([[69, 82.4], [65, 83.6], [64, 84.9], [62, 86.0], [65, 87.1], [61, 88.2]], 0.03); bid(90.2, 3.6, [46, 53], 0.013); lagu([[65, 90.4], [69, 91.2], [70, 91.9], [74, 92.7]], 0.034);
  // 93,6–99 akal terungkap
  bid(93.5, 5.6, [48], 0.011); arp(93.75, 98.8, 100, 0.034); timpani(93.7, 0.3);
  // 99–106,4 kaki pincang: nyaris kosong
  bid(98.9, 7.6, [45, 52], 0.013); lagu([[69, 99.3], [72, 100.4], [71, 101.6], [67, 102.7], [65, 103.9], [64, 105.4]], 0.033);
  // 106,4–akhir subuh hangat; akor tutup setelah "Pak"
  bid(106.3, 7.4, [53, 57, 60], 0.012); lagu([[77, 106.6], [76, 107.3], [72, 107.9], [74, 108.7], [77, 109.3], [79, 110.0], [81, 110.7], [77, 111.4], [69, 112.2], [72, 112.8], [71, 113.3]], 0.036); [[41, 106.6], [48, 107.9], [46, 109.3], [48, 110.7], [41, 112.1]].forEach(([m, t]) => pizz(m, t, 0.07, -0.2)); kendang(109.3, 111.8, 96, 0.06, "D...t.t.");
  timpani(113.74, 0.25); [[41, 0], [65, 0], [69, 0.04], [72, 0.08], [77, 0.12]].forEach(([m, d]) => petik(m, 113.74 + d, 0.05, d * 3 - 0.2));
}, 72.0);
