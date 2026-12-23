// MUSIK "JANGAN RUSH" (sintetis) -> _sfx/musik.wav. Warna "gamer kampung": petik + kendang + suara chip 8-bit tipis.
// Alur: hook riang -> ejekan Broto (jahil) -> penjelasan tekun -> busuk/retak gelap -> senter misterius -> malam sepi -> belah: riang
// -> pasar -> retak/rugi KOSONG -> plot twist meledak -> montase naik -> hitungan membangun -> cuan puncak -> hangat penutup.
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
SYN.buatMusik(path.join(__dirname, "_sfx"), "musik.wav", 113.55, ({ pad, petik, pizz, timpani, tambah, rnd }) => {
  const dung = (t, v) => tambah(t, 0.4, (x) => Math.exp(-11 * x) * Math.sin(P2 * (95 * x + 5.5 * (1 - Math.exp(-28 * x)))), -0.1, v), tak = (t, v) => tambah(t, 0.12, (x) => Math.exp(-42 * x) * (0.7 * Math.sin(P2 * 420 * x) + 0.5 * (rnd() * 2 - 1)), 0.2, v);
  // suara chip: gelombang kotak lembut (duty 25%) dengan luruh cepat
  const chip = (m, t, v, d = 0.16, pan = 0) => tambah(t, d + 0.05, (x) => { const f = hz(m), ph = (f * x) % 1; return (ph < 0.25 ? 1 : -0.33) * Math.min(1, x / 0.004) * Math.exp(-x * 9) * Math.min(1, (d + 0.05 - x) / 0.04); }, pan, v);
  const naikChip = (t, ms, v, s = 0.07) => ms.forEach((m, j) => chip(m, t + j * s, v, 0.12, j % 2 ? 0.2 : -0.2));
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) petik(m, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const kendang = (a, b, bpm, v, R) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.03; t += B, k++) { const c = R[k % R.length]; if (c === "D") dung(t, v); else if (c === "t") tak(t, v * 0.5); } };
  const lagu = (Q, v) => Q.forEach(([m, t], j) => petik(m, t, v, j % 2 ? 0.2 : -0.2)), bid = (a, d, ms, v) => ms.forEach((m, j) => pad(m, a, d, v, (j - 1) * 0.2));
  const AK = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]], BS = [50, 47, 43, 45];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const c = AK[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(c[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BS[k % 4], t, v * 2, -0.2); } };
  const chipPola = (a, b, bpm, mel, v) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const m = mel[k % mel.length]; if (m) chip(m, t, v, 0.1, k % 2 ? 0.15 : -0.15); } };
  const jahil = (a, b, v) => { pola(a, b, 116, [62, 0, 65, 66, 0, 69, 66, 0], [38, 45], v); kendang(a, b, 116, v * 1.9, "D..tD.t."); };   // motif Pak Broto

  // 0–4.7 HOOK: jual HP, krat, amplas — riang, ada chip
  timpani(0.02, 0.3); pola(0.05, 4.7, 120, [74, 0, 78, 81, 0, 78, 76, 0], [50, 45], 0.036); chipPola(0.05, 4.7, 120, [86, 0, 0, 81, 0, 0, 83, 0], 0.006); kendang(0.05, 4.7, 120, 0.07, "D.t.D.tt");
  // 4.8–10.1 Broto ketawa & mengejek
  timpani(4.81, 0.35); jahil(4.85, 9.9, 0.044); [74, 72, 69, 66].forEach((m, j) => pizz(m, 9.98 + j * 0.09, 0.05, 0));
  // 10.3–13.5 "Tapi Raka punya cara" — terangkat
  bid(10.3, 3.3, [50, 57, 62], 0.012); lagu([[62, 10.45], [66, 11.0], [69, 11.55], [74, 12.1], [78, 12.65]], 0.036);
  // 13.5–31.3 penjelasan tekun (arp), osmosis = denting, "farming dulu" = chip level-up
  bid(13.5, 17.8, [50, 57], 0.008); arp(13.6, 29.6, 100, 0.03); kendang(17.2, 29.6, 100, 0.05, "D...t...");
  lagu([[81, 26.55], [86, 26.8]], 0.03); naikChip(30.75, [74, 78, 81, 86, 90], 0.012);
  // 31.6–36.4 hari ketiga, bau busuk — turun gelap
  timpani(31.4, 0.3); bid(31.6, 5.0, [38, 44], 0.018); pola(31.8, 36.4, 84, [62, 0, 61, 0, 57, 0, 56, 0], [38, 37], 0.032);
  // 36.5 KREK (diam), 37.8 skill issue = chip "gagal" turun
  [71, 70, 69, 66].forEach((m, j) => chip(m, 38.0 + j * 0.22, 0.013, j === 3 ? 0.45 : 0.18));
  // 38.8–43.2 malam bongkar ember, perih — sepi, berat
  bid(38.8, 4.6, [45, 52], 0.014); pola(39.0, 43.2, 80, [57, 0, 0, 55, 0, 0, 53, 0], [33], 0.026);
  // 43.2–48.2 senter: misterius, lalu garis terang = kilau naik
  bid(43.2, 5.0, [50, 57, 64], 0.011); lagu([[81, 43.5], [76, 44.3], [79, 45.1], [76, 45.9]], 0.022); lagu([[86, 47.8], [90, 47.92], [93, 48.04]], 0.034);
  // 48.2–50.5 dibuang, dibalut lagi — lega
  pola(48.3, 50.6, 104, [69, 66, 69, 71], [50, 45], 0.03);
  // 50.8–56.7 jaga warung malam, uang habis — sepi hangat
  bid(50.8, 6.0, [45, 52, 57], 0.011); lagu([[64, 51.2], [62, 52.3], [60, 53.4], [57, 54.6], [62, 55.4], [64, 56.0]], 0.026);
  // 56.8–59.0 dibelah: bangun naik ; 59.1 ngumpul: riang
  bid(56.8, 2.3, [50, 57], 0.012); pola(56.9, 59.0, 120, [62, 66, 69, 74], 0, 0.028); timpani(59.05, 0.4);
  pola(59.1, 62.1, 120, [74, 78, 81, 78, 79, 76, 81, 0], [50, 43], 0.038); kendang(59.1, 62.1, 120, 0.075, "D.ttD.t."); lagu([[86, 61.55], [90, 61.7]], 0.036);
  // 62.1–67.3 dorong gerobak ke pasar — riang jalan
  arp(62.15, 67.3, 116, 0.032); kendang(62.15, 67.3, 116, 0.06, "D.t.D.tt");
  // 67.3 KREK -> 67.9–72.4 laku tapi... menurun ; 72.4–75.8 rugi: KOSONG
  pola(68.0, 72.3, 88, [62, 0, 61, 0, 57, 0, 56, 0], [38, 37], 0.03); bid(68.0, 4.5, [38, 45], 0.014);
  bid(72.5, 3.4, [38, 44], 0.013); timpani(74.76, 0.45);
  // 75.8–77.4 belah telur pecah: tahan napas ; 77.45 PLOT TWIST meledak
  bid(75.85, 1.6, [50], 0.01); [62, 64, 66, 69].forEach((m, j) => pizz(m, 76.0 + j * 0.34, 0.03, 0));
  timpani(77.45, 0.6); naikChip(77.45, [62, 66, 69, 74, 78, 81, 86], 0.016, 0.05);
  pola(77.6, 85.1, 124, [74, 78, 81, 83, 81, 78, 76, 78], [50, 47, 43, 45], 0.038); kendang(77.6, 85.1, 124, 0.085, "DtttD.tt"); bid(77.5, 7.6, [50, 57, 62], 0.008);
  chipPola(81.3, 85.0, 124, [86, 0, 81, 0, 83, 0, 78, 0], 0.006); timpani(84.63, 0.35);
  // 85.2–90 montase bulan berikutnya ; 90–91.9 Broto ikut antre (motif jahil, versi kalah)
  arp(85.25, 90.0, 112, 0.033); kendang(86.9, 90.0, 112, 0.06, "D.t.D.tt");
  jahil(90.0, 91.95, 0.04);
  // 92.0–106.6 hitungan: membangun, 96.6 & 103.5 hentakan, 104–106.6 dipotong biaya (menahan)
  bid(92.05, 4.4, [50, 57], 0.011); lagu([[69, 92.3], [71, 92.9], [73, 93.5]], 0.028); pola(94.3, 104.0, 108, [62, 66, 69, 66, 64, 67, 71, 67], [50, 43, 47, 45], 0.03); kendang(94.3, 104.0, 108, 0.055, "D...t.t.");
  timpani(96.56, 0.45); naikChip(96.6, [74, 78, 81], 0.012); timpani(103.47, 0.5); naikChip(103.5, [74, 78, 81, 86], 0.013);
  bid(104.0, 3.0, [45, 52, 57], 0.012); pizz(45, 105.3, 0.05, 0); pizz(44, 105.9, 0.05, 0);
  // 107.1 CUAN BERSIH — puncak
  timpani(107.09, 0.65); [[38, 0], [50, 0], [62, 0], [66, 0.03], [69, 0.06], [74, 0.09], [81, 0.14]].forEach(([m, d]) => petik(m, 107.09 + d, 0.05, d * 3 - 0.2)); naikChip(107.1, [74, 78, 81, 86, 90, 93], 0.014, 0.05);
  // 107.9–113.5 HP dibeli lagi: hangat, ringan, tutup dengan hentakan
  bid(107.95, 5.4, [50, 57, 62], 0.012); pola(108.0, 112.9, 112, [74, 0, 78, 0, 81, 0, 78, 0], [50, 43, 47, 45], 0.032); kendang(108.0, 112.9, 112, 0.05, "D.t.D.t.");
  timpani(113.0, 0.55); [[50, 0], [62, 0], [66, 0.03], [69, 0.06], [74, 0.09]].forEach(([m, d]) => petik(m, 113.0 + d, 0.045, 0)); chip(86, 113.02, 0.012, 0.3);
}, 77.0);
