// MUSIK "LEMPAR KOIN" (dipanggil buat-audio-koin.py). Suasana ikut naskah:
// hook tegang-cerah -> dapur hambar (datar, jarang) -> teras jenaka ringan, makin cepat tiap lemparan -> lemparan terakhir tegang
// -> SENYAP total ("Angka", YES, "Itu jawabanmu") -> jalan malam lembut -> warung hangat, ramai saat tawa -> meredup saat lampu mati
// -> salaman lembut -> chat ramai ceria.
const path = require("path"), DUR = +process.argv[2];
require("../synth-audio-ep3.js").buatMusik(path.join(__dirname, "_sfx"), "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B / 2, k++) { const m = mel[k % mel.length]; if (m) petik(m + n, t, v, k % 2 ? 0.25 : -0.25); if (k % 2 === 0 && bas) { const bb = bas[(k / 2) % bas.length]; if (bb) pizz(bb + n, t, v * 1.8, -0.15); } } };
  const blok = (a, b, akar, v, minor) => { pad(akar, a, b - a + 0.2, v, 0); pad(akar + (minor ? 3 : 4), a, b - a + 0.2, v * 0.6, 0.25); pad(akar + 7, a, b - a + 0.2, v * 0.7, -0.2); };
  // 0) HOOK 0-3: denyut tegang tapi terang (D mayor menggantung)
  blok(0, 3.1, 50, 0.012); [0, 0.5, 1.0, 1.5, 2.0, 2.5].forEach((t, i) => pizz(i % 2 ? 57 : 50, t, 0.05, 0)); [74, 0, 76, 0, 78, 0].forEach((m, i) => m && petik(m, 0.05 + i * 0.5, 0.03, 0.2));
  // 1) DAPUR 3.1-20.6: hambar. Satu akor datar, nada jarang & sama (tanpa melodi)
  pad(48, 3.1, 17.6, 0.011, 0); pad(55, 3.1, 17.6, 0.007, 0.2);
  for (let t = 3.4; t < 20.2; t += 1.6) petik(t % 3.2 < 1.6 ? 67 : 64, t, 0.018, t % 3.2 < 1.6 ? 0.2 : -0.2);
  // 2) TERAS 20.6-46.7: jenaka ringan (G mayor pizzicato), tempo naik tiap lemparan
  const MEL = [67, 0, 71, 74, 0, 71, 69, 0, 67, 0, 66, 69, 0, 74, 72, 0], BAS = [43, 50, 43, 50, 48, 55, 50, 45];
  blok(20.6, 46.7, 43, 0.009);
  pola(20.6, 31.2, 100, MEL, BAS, 0.028); pola(31.2, 35.1, 108, MEL, BAS, 0.03); pola(35.1, 38.8, 116, MEL, BAS, 0.031, 2); pola(38.8, 42.6, 124, MEL, BAS, 0.032, 2);
  pola(42.6, 46.7, 124, [67, 0, 0, 0, 69, 0, 0, 0], [43, 0, 45, 0], 0.024, 2);   // menipis: "skor tiga-nol", "babak penyisihan"
  [[33.4, 79], [37.3, 81], [41.0, 83]].forEach(([t, m]) => { petik(m, t, 0.045, 0.3); petik(m + 4, t + 0.07, 0.035, -0.3); });   // denting skor 1-0, 2-0, 3-0
  // 3) LEMPARAN TERAKHIR 46.7-48.45: tegang (gulungan timpani naik), lalu senyap total 48.45-57.0
  pad(40, 46.7, 1.8, 0.016, 0); pad(46, 46.7, 1.8, 0.011, 0.2); for (let i = 0; i < 6; i++) timpani(46.75 + i * 0.27, 0.05 + i * 0.02);
  // 4) JALAN MALAM 57.0-61.9: lembut, A minor ke F, petik pelan
  blok(57.0, 59.5, 45, 0.011, true); blok(59.5, 62.0, 41, 0.011); [69, 0, 72, 0, 76, 0, 74, 0, 72, 0, 69, 0].forEach((m, i) => m && petik(m, 57.2 + i * 0.4, 0.022, i % 4 ? 0.2 : -0.2));
  // 5) WARUNG 61.9-73.0: hangat (C mayor); setelah tawa bareng (65.6) lebih hidup
  blok(61.9, 73.0, 48, 0.011);
  pola(61.9, 65.6, 84, [72, 0, 0, 76, 0, 0, 74, 0], [48, 0, 43, 0], 0.02);
  pola(65.6, 73.0, 112, [72, 0, 76, 79, 0, 76, 74, 0, 72, 0, 74, 76, 0, 79, 81, 0], [48, 55, 45, 52, 41, 48, 43, 50], 0.03);
  // 6) "kami mau tutup" 73.0-77.6: menipis & meredup seperti bohlam yang dimatikan
  blok(73.0, 77.6, 41, 0.009); [77, 0, 76, 0, 74, 0, 72, 0, 0, 0].forEach((m, i) => m && petik(m, 73.2 + i * 0.45, 0.022 * (1 - i / 12), 0));
  // 7) SALAMAN & PULANG 77.6-85.3: lembut, sedikit haru (F - C - G - Am)
  [[77.6, 41], [79.5, 48], [81.4, 43], [83.3, 45, 1]].forEach(([t, a, mi]) => blok(t, t + 1.95, a, 0.011, mi));
  [72, 0, 74, 76, 0, 79, 0, 76, 74, 0, 72, 0, 71, 72, 0, 0].forEach((m, i) => m && petik(m, 77.8 + i * 0.47, 0.022, i % 2 ? 0.25 : -0.25));
  // 8) CHAT RAMAI & PENUTUP 85.3-akhir: ceria
  timpani(85.3, 0.08); blok(85.3, DUR, 48, 0.012); [72, 76, 79, 84].forEach((m, i) => petik(m, 85.32 + i * 0.08, 0.034, i % 2 ? 0.3 : -0.3));
  pola(85.6, DUR - 0.3, 124, [72, 0, 76, 79, 0, 76, 84, 0, 79, 0, 76, 79, 0, 84, 83, 0], [48, 55, 45, 52, 41, 48, 43, 50], 0.03);
}, 77);
