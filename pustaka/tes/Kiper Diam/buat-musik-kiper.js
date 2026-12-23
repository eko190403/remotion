// MUSIK "KIPER DIAM" (sintetis) -> _sfx/musik.wav. Dipanggil buat-audio-kiper.py. Mood mengikuti adegan:
//   hook jenaka-misterius -> bayangan pengkhianat: sedih -> dua tim: hentak mars -> lumpur & jemuran: jenaka kendang -> tendangan 2–3: tanya, senyap
//   -> kiper lain: ringan -> pelatih curiga: licik -> gol: turun -> nginjek lumpur: usil -> FINAL: dengung + detak, peluit senyap, gulungan kendang, gerak lambat
//   -> KETEPIS: hantam lalu kosong -> meledak: mayor ramai -> akal terungkap: arpeggio -> senja: hangat, akor tutup setelah "cukup".
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI;
SYN.buatMusik(path.join(__dirname, "_sfx"), "musik.wav", 103.6, ({ pad, petik, pizz, timpani, detak, tambah, rnd }) => {
  const dung = (t, v, p) => tambah(t, 0.4, (x) => Math.exp(-11 * x) * Math.sin(P2 * (95 * x + 5.5 * (1 - Math.exp(-28 * x)))), p || -0.1, v), tak = (t, v, p) => tambah(t, 0.12, (x) => Math.exp(-42 * x) * (0.7 * Math.sin(P2 * 420 * x) + 0.5 * (rnd() * 2 - 1)), p || 0.2, v);
  const tepuk = (t, v) => { for (const d of [0, 0.011, 0.024]) tambah(t + d, 0.1, (x) => Math.exp(-55 * x) * (rnd() * 2 - 1), d * 12 - 0.15, v); };
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) petik(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const kendang = (a, b, bpm, v, R) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.03; t += B, k++) { const c = R[k % R.length]; if (c === "D") dung(t, v); else if (c === "t") tak(t, v * 0.5); else if (c === "T") tepuk(t, v * 0.6); } };
  const tanya = (t, naik, v) => (naik ? [62, 64, 66] : [69, 67, 65]).forEach((m, j) => pizz(m, t + j * 0.2, v || 0.06, j % 2 ? 0.2 : -0.2));
  const HOOK = [62, 0, 65, 67, 69, 0, 67, 65];
  // 0–5,3 HOOK · 5,3–7,75 kapten teriak
  timpani(0.02, 0.35); pad(50, 0, 5.6, 0.011, 0); pola(0.05, 4.2, 116, HOOK, [38, 45], 0.048); kendang(0.05, 4.2, 116, 0.09, "D.t.D.tt"); [62, 60, 57].forEach((m, j) => petik(m, 4.45 + j * 0.22, 0.05, 0)); kendang(5.4, 7.7, 132, 0.1, "D.ttD.t."); pola(5.4, 7.7, 132, [69, 0, 72, 0, 74, 0, 72, 0], [38], 0.034);
  // 7,75–10,95 bayangan: sedih
  pad(45, 7.6, 3.6, 0.018, 0); pad(52, 7.6, 3.6, 0.01, 0.2); [[69, 8.0], [67, 8.75], [64, 9.5], [60, 10.3]].forEach(([m, t]) => petik(m, t, 0.042, 0)); timpani(9.75, 0.25);
  // 10,95–13,75 dua tim: hentak-hentak-tepuk
  pad(38, 10.9, 3.0, 0.016, 0); for (let t = 11.0; t < 13.5; t += 1.2) { timpani(t, 0.32); timpani(t + 0.3, 0.28); tepuk(t + 0.6, 0.09); }
  // 13,75–21,5 becek & jemuran: jenaka, kendang
  pad(53, 13.6, 8.0, 0.009, 0); pola(13.8, 21.3, 112, [65, 69, 72, 69, 67, 0, 72, 74], [41, 48, 43, 48], 0.036); kendang(13.8, 21.3, 112, 0.085, "D.tTD.tt");
  // 21,55–26,95 tendangan kedua: tanya, hantam dada, "hoki"
  pola(21.7, 23.9, 104, [62, 0, 0, 65, 0, 0, 64, 0], [38], 0.04); kendang(21.7, 23.1, 104, 0.07, "D...t..."); timpani(24.35, 0.4); tanya(24.95, false, 0.055); tanya(26.2, true, 0.045);
  // 26,95–30,8 ketiga: detik menegang, dipeluk; 30,8–32,95 senyap
  pad(50, 26.9, 4.2, 0.012, 0); for (let t = 27.1, k = 0; t < 29.9; t += 0.36, k++) pizz(50 + (k % 2) * 7, t, 0.04 + k * 0.003, 0); timpani(30.05, 0.45); petik(69, 30.12, 0.05, 0); pad(45, 30.8, 2.3, 0.011, 0); petik(64, 31.6, 0.03, 0.3);
  // 32,95–36,95 kiper lain: ringan
  pola(33.0, 35.0, 124, [72, 74, 76, 74, 72, 0, 69, 0], [48, 43], 0.038); kendang(33.0, 35.0, 124, 0.07, "D.t.D.t."); [67, 64, 60, 55].forEach((m, j) => petik(m, 35.1 + j * 0.2, 0.045, 0)); tanya(36.2, false, 0.04);
  // 36,95–41,5 pelatih: licik, naik saat teriak
  pad(45, 36.8, 4.9, 0.012, 0); pola(37.0, 38.8, 92, [57, 0, 60, 0, 59, 0, 56, 0], [33, 36], 0.042); kendang(38.9, 41.3, 120, 0.1, "D.D.ttT."); pola(38.9, 41.3, 120, [57, 60, 64, 60, 59, 62, 65, 62], [33, 40], 0.034);
  // 41,5–47,28 gol keempat: turun, kapten marah
  pad(44, 41.4, 3.9, 0.015, 0); pad(50, 41.4, 3.9, 0.009, 0.2); petik(68, 41.8, 0.035, 0.2); petik(65, 42.6, 0.035, -0.2); timpani(43.18, 0.42); [62, 61, 60, 59].forEach((m, j) => petik(m, 43.6 + j * 0.34, 0.042, 0)); kendang(45.15, 47.1, 132, 0.085, "D.ttD.t."); pad(38, 45.0, 2.4, 0.012, 0);
  // 47,28–52,75 nginjek lumpur & ejekan: usil (sela antar hentakan kaki)
  pad(50, 47.2, 5.6, 0.008, 0); pola(47.62, 52.6, 150, [62, 0, 65, 0, 64, 0, 61, 0], [38, 44], 0.036); tanya(52.15, true, 0.05);
  // 52,75–67,3 FINAL: dengung, detak makin rapat, permohonan kapten
  pad(38, 52.6, 15.2, 0.02, 0); pad(45, 53.4, 14.0, 0.011, 0.2); timpani(52.8, 0.4); for (let t = 53.4, d = 1.15; t < 64.3; t += d, d = Math.max(0.72, d - 0.04)) detak(t, 0.2); petik(74, 56.5, 0.035, 0.3); petik(77, 58.3, 0.035, -0.2); petik(81, 59.0, 0.035, 0.2); pola(60.0, 62.2, 92, [57, 0, 60, 0, 59, 0, 56, 0], null, 0.04); [66, 69, 74].forEach((m, j) => petik(m, 62.6 + j * 0.16, 0.04, 0.3));
  pad(57, 64.3, 3.2, 0.011, 0); pad(60, 64.3, 3.2, 0.009, -0.2); [[76, 64.8], [72, 65.5], [71, 66.1], [69, 66.8]].forEach(([m, t]) => petik(m, t, 0.034, 0));
  // 68,3–69,6 gulungan kendang -> tendang; 69,6–74,05 gerak lambat: detak + nada naik
  for (let t = 68.35, k = 0; t < 69.5; t += 0.105, k++) dung(t, 0.035 + k * 0.0075, 0); timpani(69.61, 0.6); pad(38, 69.6, 4.5, 0.022, 0); for (let t = 70.2; t < 73.4; t += 0.82) detak(t, 0.34);
  tambah(71.2, 2.84, (x, l) => Math.pow(x / l, 2.2) * (Math.sin(P2 * (110 * x + 28 * x * x)) + 0.5 * Math.sin(P2 * (165 * x + 42 * x * x)) + 0.16 * (rnd() * 2 - 1)), 0, 0.075);
  // 74,05 KETEPIS: hantam besar, lalu kosong
  timpani(74.05, 0.95); tambah(74.05, 1.3, (x) => Math.exp(-3.4 * x) * Math.sin(P2 * (46 * x + 3 * (1 - Math.exp(-14 * x)))), 0, 0.42);
  // 76,97–80,9 meledak: mayor ramai -> surut ke tanya Raka
  timpani(76.97, 0.5); pad(60, 76.9, 2.6, 0.013, 0); pad(64, 76.9, 2.6, 0.012, 0.2); pad(67, 76.9, 2.6, 0.011, -0.2); pola(76.97, 78.7, 138, [72, 76, 79, 84, 79, 76, 79, 84], [48, 55], 0.052); kendang(76.97, 78.7, 138, 0.13, "DtTtDDTt"); [67, 65, 64].forEach((m, j) => pizz(m, 79.2 + j * 0.2, 0.05, 0)); tanya(80.45, true, 0.05);
  // 80,95–91,95 akal terungkap: arpeggio lembut; bidang melebar 89,0
  const AK = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]], BS = [48, 45, 41, 43]; const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const c = AK[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(c[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BS[k % 4], t, v * 2, -0.2); } };
  pad(48, 80.8, 11.3, 0.01, 0); arp(81.0, 83.4, 96, 0.032); [79, 84, 88].forEach((m, j) => petik(m, 83.55 + j * 0.11, 0.036, 0.2)); arp(84.4, 91.8, 96, 0.032); timpani(86.6, 0.25); kendang(87.2, 91.8, 96, 0.06, "D...t.t.");
  // 91,95–95,95 kepancing -> terbang: naik
  pad(50, 91.9, 4.2, 0.013, 0); pad(57, 91.9, 4.2, 0.009, 0.2); for (let t = 92.0, k = 0; t < 95.3; t += 0.2, k++) pizz([50, 57, 62, 57][k % 4] + Math.floor(k / 4) * 2, t, 0.036 + k * 0.0015, k % 2 ? 0.2 : -0.2); timpani(95.4, 0.5); petik(81, 95.42, 0.05, 0);
  // 95,95–103,6 senja hangat; akor tutup setelah "cukup"
  pad(53, 95.8, 6.4, 0.015, 0); pad(57, 95.8, 6.4, 0.011, 0.2); pad(60, 95.8, 6.4, 0.01, -0.2); [[77, 96.1], [76, 96.7], [72, 97.05], [74, 98.6], [72, 99.2], [69, 99.8], [70, 100.5], [72, 101.1]].forEach(([m, t]) => petik(m, t, 0.036, m % 2 ? 0.2 : -0.2)); [[41, 96.1], [48, 97.05], [46, 98.5], [48, 100.5]].forEach(([m, t]) => pizz(m, t, 0.07, -0.2));
  timpani(102.32, 0.28); [[41, 0], [65, 0], [69, 0.04], [72, 0.08], [77, 0.12]].forEach(([m, d]) => petik(m, 102.32 + d, 0.055, d * 3 - 0.2));
}, 72.0);
