// MUSIK "NOL KILL" (sintetis, lagu sendiri) -> _sfx/musik.wav. Arena: gempuran A minor; panggung: kendang jenaka; semak: mengendap; peta: sadar; backdoor: menanjak; 88,1-89,4: kosong; menang: D mayor.
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI;
SYN.buatMusik(path.join(__dirname, "_sfx"), "musik.wav", 107.3, ({ pad, petik, pizz, timpani, tambah, rnd }) => {
  const f = (m) => 440 * 2 ** ((m - 69) / 12), dung = (t, v) => tambah(t, 0.4, (x) => Math.exp(-11 * x) * Math.sin(P2 * (95 * x + 5.5 * (1 - Math.exp(-28 * x)))), -0.1, v), tak = (t, v) => tambah(t, 0.12, (x) => Math.exp(-42 * x) * (0.7 * Math.sin(P2 * 420 * x) + 0.5 * (rnd() * 2 - 1)), 0.2, v);
  const tom = (t, v, h) => tambah(t, 0.5, (x) => Math.exp(-8 * x) * Math.sin(P2 * ((h || 60) * x + 3.4 * (1 - Math.exp(-22 * x)))), 0, v), snar = (t, v) => tambah(t, 0.2, (x) => Math.exp(-19 * x) * (0.75 * (rnd() * 2 - 1) + 0.45 * Math.sin(P2 * 190 * x)), 0.05, v), hat = (t, v) => tambah(t, 0.05, (x) => Math.exp(-95 * x) * (rnd() * 2 - 1), 0.3, v);
  const gergaji = (m, t, d, v, p) => { const h = f(m); tambah(t, d, (x) => { const e = Math.min(1, x / 0.012) * Math.min(1, (d - x) / 0.04) * Math.exp(-1.4 * x); let y = 0; for (let k = 1; k < 8; k++) y += Math.sin(P2 * h * k * x * 1.002) / k + Math.sin(P2 * h * k * x * 0.998 + k) / k; return y * 0.4 * e; }, p || 0, v); };   // string/brass kasar
  const bass = (m, t, d, v) => { const h = f(m); tambah(t, d, (x) => Math.exp(-5 * x) * Math.min(1, x / 0.006) * (Math.sin(P2 * h * x) + 0.5 * Math.sin(P2 * 2 * h * x) + 0.28 * Math.sin(P2 * 3 * h * x)), 0, v); };
  const bid = (a, d, ms, v) => ms.forEach((m, j) => pad(m, a, d, v, (j - 1) * 0.2)), lagu = (Q, v) => Q.forEach(([m, t], j) => petik(m, t, v, j % 2 ? 0.2 : -0.2));
  const kendang = (a, b, bpm, v, R) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.03; t += B, k++) { const c = R[k % R.length]; if (c === "D") dung(t, v); else if (c === "t") tak(t, v * 0.5); } };
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) petik(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  // gempuran arena: bas 1/8, tom + snare, riff string. AK = akar per 2 ketukan
  const perang = (a, b, bpm, v, AK, riff) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.04; t += B, k++) { const r = AK[Math.floor(k / 4) % AK.length]; bass(r, t, B * 1.1, v * (k % 4 ? 1.2 : 1.8)); if (k % 8 === 0 || k % 8 === 3) tom(t, v * 2.6, 58); if (k % 4 === 2) snar(t, v * 1.5); hat(t, v * 0.45); const m = riff && riff[k % riff.length]; if (m) gergaji(r + 24 + m, t, B * 1.7, v * 0.62, k % 2 ? 0.25 : -0.25); } };
  const AM = [33, 33, 29, 31], RF = [12, 0, 15, 0, 14, 12, 0, 7], jenaka = (a, b, v) => { pola(a, b, 116, [57, 0, 60, 61, 0, 64, 61, 0], [33, 40], v); kendang(a, b, 116, v * 1.9, "D..tD.t."); };
  // demo 1
  tom(0.02, 0.3, 50); perang(0.02, 2.95, 152, 0.075, AM, RF);
  jenaka(3.95, 7.7, 0.044);
  timpani(7.82, 0.5); bid(7.8, 3.1, [45, 52, 57], 0.014); [[57, 7.85], [60, 8.2], [64, 8.55], [69, 8.9]].forEach(([m, t]) => gergaji(m, t, 0.5, 0.045, 0)); kendang(9.5, 11.0, 120, 0.08, "DttDtttt"); lagu([[81, 11.95], [85, 12.03], [88, 12.11]], 0.042);
  perang(12.5, 14.95, 152, 0.066, AM, RF);
  jenaka(15.05, 17.55, 0.044); lagu([[64, 17.65], [63, 17.85], [62, 18.02], [61, 18.2]], 0.042); timpani(18.02, 0.42);
  kendang(18.7, 22.1, 112, 0.085, "D.tDD.t.");
  // demo 2
  jenaka(22.25, 24.1, 0.044); perang(24.2, 27.1, 144, 0.064, [33, 36, 31, 29], [0, 0, 12, 0, 7, 0, 0, 0]);
  [[68, 27.15], [69, 27.35], [68, 27.55]].forEach(([m, t]) => gergaji(m, t, 0.22, 0.05, 0)); timpani(27.72, 0.45); perang(28.3, 29.3, 168, 0.075, [33], [12, 13, 12, 13]);
  jenaka(29.95, 32.9, 0.04); lagu([[69, 33.05], [73, 33.2], [76, 33.35], [81, 33.5]], 0.04);
  pola(34.15, 37.7, 96, [57, 0, 0, 58, 0, 0, 57, 0], [33, 0], 0.038); for (let t = 34.15, k = 0; t < 36.2; t += 0.3125, k++) pizz(k % 2 ? 52 : 45, t, 0.07, k % 2 ? 0.2 : -0.2);
  jenaka(37.85, 39.0, 0.04);
  // demo 3
  kendang(39.1, 43.1, 100, 0.08, "D.t.D.tt"); pola(39.1, 43.1, 100, [45, 0, 48, 0, 46, 0, 45, 0], [33, 34], 0.04);
  perang(43.2, 46.65, 160, 0.074, [33, 33, 34, 34], [0, 12, 0, 13, 0, 12, 0, 10]); bid(46.7, 1.9, [33, 40, 45], 0.022); timpani(46.75, 0.5); perang(48.6, 52.2, 160, 0.07, AM, RF);
  bid(52.2, 3.3, [45, 51], 0.016); lagu([[69, 54.1], [72, 54.35], [75, 54.6], [81, 54.95]], 0.034);
  bid(55.5, 4.1, [41, 48, 53], 0.013); pola(55.55, 57.4, 112, [57, 60, 64, 60], [29], 0.032); lagu([[76, 58.15], [81, 58.3], [84, 58.45]], 0.04);
  bid(59.7, 2.9, [43, 50, 55], 0.013); pola(59.75, 61.2, 112, [59, 62, 67, 62], [31], 0.032); timpani(61.25, 0.4); bid(62.6, 1.95, [45, 52, 57, 61], 0.02); [[69, 62.65], [73, 63.0], [76, 63.35], [81, 63.75]].forEach(([m, t]) => gergaji(m, t, 0.7, 0.05, 0)); timpani(63.75, 0.6);
  // demo 4: menanjak
  for (let k = 0; k < 8; k++) tak(64.55 + k * 0.17, 0.03 + k * 0.006); perang(65.95, 69.0, 156, 0.08, [33, 29, 36, 31], [12, 0, 16, 0, 14, 0, 12, 7]);
  bid(69.0, 2.8, [45, 52, 57], 0.014); pola(69.05, 71.7, 124, [69, 72, 76, 81, 79, 76, 72, 76], [33, 29], 0.038); kendang(69.05, 71.7, 124, 0.075, "D.tt");
  timpani(72.35, 0.55); for (let t = 72.4; t < 74.1; t += 0.21) gergaji(57 + (Math.round((t - 72.4) / 0.21) % 2), t, 0.17, 0.04, 0.2);
  perang(74.2, 77.8, 160, 0.072, [34, 33, 34, 31], [0, 12, 0, 12, 13, 0, 12, 0]);
  bid(77.8, 2.0, [41, 48, 57], 0.018); lagu([[69, 77.95], [67, 78.4], [65, 78.85], [64, 79.3]], 0.036); perang(80.0, 83.95, 164, 0.082, [29, 31, 33, 36], [12, 0, 14, 16, 0, 14, 12, 0]);
  bid(84.0, 1.7, [45, 50, 57], 0.02); lagu([[76, 84.15], [74, 84.6], [72, 85.1], [69, 85.4]], 0.038);
  perang(85.75, 88.02, 172, 0.08, [33, 34, 35, 36], [12, 13, 12, 13, 12, 13, 12, 13]);
  // 88,1-89,4 kosong; 89,4 ledakan
  timpani(89.42, 0.8); bid(89.4, 1.5, [38, 45, 50, 57], 0.026);
  const MENANG = (a, b, v) => { const AK = [[50, 57, 62, 66], [55, 59, 62, 67], [57, 61, 64, 69], [50, 57, 62, 66]], B = 60 / 132; for (let t = a, k = 0; t < b - 0.1; t += B * 2, k++) { const c = AK[k % 4]; c.forEach((m, j) => gergaji(m, t, B * 1.8, v * 0.55, (j - 1.5) * 0.2)); bass(c[0] - 12, t, 0.4, v * 1.6); for (let j = 0; j < 4 && t + j * B / 2 < b; j++) petik(c[[1, 2, 3, 2][j]] + 12, t + j * B / 2, v * 0.75, j % 2 ? 0.3 : -0.3); } kendang(a, b, 132, v * 1.5, "DtttD.tt"); };
  [[74, 90.82], [78, 90.95], [81, 91.08], [86, 91.22]].forEach(([m, t]) => gergaji(m, t, 0.3, 0.055, 0)); MENANG(91.25, 93.8, 0.06); kendang(93.85, 96.9, 124, 0.1, "D.tDD.tt"); MENANG(96.95, 99.7, 0.055);
  bid(99.7, 2.4, [50, 57, 62], 0.013); bid(102.1, 3.4, [47, 54, 59], 0.012); lagu([[66, 102.3], [69, 102.6], [71, 102.9]], 0.034); pola(103.35, 105.5, 100, [62, 0, 66, 0, 69, 0], [38], 0.03);
  timpani(105.66, 0.6); [[38, 0], [50, 0], [62, 0], [66, 0.03], [69, 0.06], [74, 0.09], [81, 0.14]].forEach(([m, d]) => petik(m, 105.66 + d, 0.06, d * 3 - 0.2)); MENANG(105.95, 107.2, 0.05);
}, 76.0);
