// MUSIK "SABUT KELAPA" (sintetis) -> _sfx/musik.wav. Alat (petik, kendang, pad) dari Mangga Muda; susunan nada & cue baru, dikunci ke kata VO W(i) = kata-sabut.js.
const SYN = require("../synth-audio-ep3.js"), path = require("path"), fs = require("fs"), P2 = 2 * Math.PI, s0 = fs.readFileSync(path.join(__dirname, "kata-sabut.js"), "utf8"), KT = JSON.parse(s0.slice(s0.indexOf("=") + 1).trim().replace(/;$/, ""));
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), W = (i) => KT[i][1], DUR = 117.5;
SYN.buatMusik(path.join(__dirname, "_sfx"), "musik.wav", DUR, (F) => {
  const pad = (m, a, d, v, pn) => F.pad(m, a, d, v, pn), petik = (m, t, v, pn) => F.petik(m, t, v, pn), pizz = (m, t, v, pn) => F.pizz(m, t, v, pn), timpani = (t, v) => F.timpani(t, v), tambah = (t, len, fn, pn, v) => F.tambah(t, len, fn, pn, v), rnd = F.rnd;
  const dung = (t, v) => tambah(t, 0.4, (x) => Math.exp(-11 * x) * Math.sin(P2 * (95 * x + 5.5 * (1 - Math.exp(-28 * x)))), -0.1, v), tak = (t, v) => tambah(t, 0.12, (x) => Math.exp(-42 * x) * (0.7 * Math.sin(P2 * 420 * x) + 0.5 * (rnd() * 2 - 1)), 0.2, v);
  const kilau = (t, ms, v, s = 0.07) => ms.forEach((m, j) => petik(m, t + j * s, v, j % 2 ? 0.3 : -0.3));
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) petik(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const kendang = (a, b, bpm, v, R) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.03; t += B, k++) { const c = R[k % R.length]; if (c === "D") dung(t, v); else if (c === "t") tak(t, v * 0.5); } };
  const lagu = (Q, v) => Q.forEach(([m, t], j) => petik(m, t, v, j % 2 ? 0.2 : -0.2)), bid = (a, d, ms, v) => ms.forEach((m, j) => pad(m, a, Math.max(0.3, d), v, (j - 1) * 0.2));
  // progresi A mayor: A – F#m – D – E
  const AK = [[45, 49, 52, 57], [42, 45, 49, 54], [38, 42, 45, 50], [40, 44, 47, 52]], BS = [33, 30, 38, 28];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const c = AK[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(c[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BS[k % 4], t, v * 2, -0.2); } };
  const jahil = (a, b, v) => { pola(a, b, 112, [69, 0, 72, 73, 0, 76, 73, 0], [33, 40], v); kendang(a, b, 112, v * 1.9, "D..tD.t."); };   // motif Pak Gimin
  const puncak = (t, v) => { timpani(t, 0.6); [[33, 0], [45, 0], [57, 0], [61, 0.03], [64, 0.06], [69, 0.09], [76, 0.14]].forEach(([m, d]) => petik(m, t + d, v, d * 3 - 0.2)); };
  const turun = (t, v) => [73, 72, 69, 65].forEach((m, j) => pizz(m, t + j * 0.13, v, 0));
  const riang = (a, b, v) => { pola(a, b, 116, [81, 0, 85, 88, 0, 85, 83, 0], [33, 38, 40, 33], v); kendang(a, b, 116, v * 1.9, "D.t.D.tt"); };

  // hook: jual sepeda demi sabut
  pola(0.05, W(12), 116, [69, 0, 73, 76, 0, 73, 71, 0], [33, 30], 0.032); kendang(0.05, W(12), 116, 0.06, "D.t.D.tt"); kilau(W(14), [76, 81, 85], 0.014);
  // Pak Gimin mengejek
  jahil(W(16), W(30), 0.04); turun(W(29), 0.045);
  // punya cara -> cara kerja: rendam, pukul, pisah
  lagu([[69, W(31)], [73, W(33)], [76, W(36)], [81, W(39)]], 0.034); arp(W(40), W(70) - 0.1, 104, 0.028); kendang(W(44), W(61), 104, 0.04, "D...t.t."); kilau(W(66), [81, 85, 88], 0.012); timpani(W(69), 0.4);
  // 2.000 sabut, bahu kaku: turun
  bid(W(70), W(85) - W(70), [42, 49, 54], 0.013); pola(W(70), W(83), 84, [66, 0, 64, 0, 61, 0, 64, 0], [30, 28], 0.024); turun(W(83), 0.045);
  // mesin drum paku: bangkit -> Gaskeun
  pola(W(85), W(99), 108, [69, 74, 78, 74], [38, 45], 0.028); kendang(W(92), W(104), 108, 0.05, "D.t.D.t."); puncak(W(103), 0.04); kilau(W(104), [81, 85, 88], 0.014);
  // siang kerja, malam menganyam
  arp(W(105), W(121) - 0.1, 96, 0.025); bid(W(114), W(121) - W(114), [45, 52, 57], 0.01); puncak(W(127), 0.044);
  // lapak: riang, lalu numpuk
  riang(W(128), W(136), 0.029); turun(W(138), 0.045); pizz(40, W(140), 0.045, 0); pizz(39, W(141), 0.045, 0);
  // hitung rugi
  bid(W(142), W(161) - W(142), [38, 45, 50], 0.012); [57, 61, 64, 61].forEach((m, j) => pizz(m, W(147) + j * 0.6, 0.028, 0)); timpani(W(158), 0.45); lagu([[64, W(157)], [61, W(158) + 0.3], [57, W(160)]], 0.024);
  // hujan, mau dibuang -> plot twist
  bid(W(161), W(172) - W(161), [42, 48], 0.012); pola(W(161), W(171), 82, [66, 0, 65, 0, 62, 0, 61, 0], [30, 29], 0.022); timpani(W(173), 0.5); kilau(W(173), [69, 73, 76, 81, 85, 88], 0.016, 0.05); arp(W(174), W(182), 108, 0.028);
  jahil(W(182), W(189), 0.03); arp(W(189), W(204), 104, 0.027); kilau(W(195), [76, 81, 85], 0.012);
  // dikantongi, dijual, diantre
  riang(W(204), W(217), 0.03); puncak(W(217), 0.048); riang(W(218), W(232), 0.029);
  // buka buku: 3 juta, 6 juta
  bid(W(232), W(240) - W(232), [45, 52], 0.011); pola(W(240), W(246), 108, [69, 73, 76, 73, 71, 74, 78, 74], [33, 38], 0.029); puncak(W(244), 0.042); [69, 68, 73, 71].forEach((m, j) => petik(m, W(248) + j * 0.22, 0.026, 0));
  pola(W(252), W(257), 112, [69, 73, 76, 81], [33, 40], 0.03); kendang(W(252), W(257), 112, 0.05, "D.t.D.tt"); puncak(W(258), 0.046);
  // potongan, lalu cuan bersih
  bid(W(262), W(272) - W(262), [40, 47, 52], 0.012); pizz(40, W(263), 0.045, 0); pizz(39, W(269), 0.045, 0); arp(W(272), W(276), 112, 0.028); puncak(W(277), 0.05);
  // penutup: sepeda kembali, Pak Gimin rajin pesan
  pola(W(278), W(292), 108, [81, 0, 85, 0, 88, 0, 85, 0], [33, 38, 40, 33], 0.029); kendang(W(278), W(292), 108, 0.045, "D.t.D.t."); jahil(W(292), W(299) - 0.05, 0.034);
  timpani(W(299), 0.5); [[33, 0], [45, 0], [57, 0.03], [61, 0.06], [64, 0.09], [69, 0.12], [81, 0.18]].forEach(([m, d]) => petik(m, W(299) + d, 0.042, 0));
}, 81.0);
