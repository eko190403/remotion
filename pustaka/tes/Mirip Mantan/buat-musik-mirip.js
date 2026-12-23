// MUSIK "MIRIP MANTAN" (dipanggil buat-audio-mirip.py): kantor jenaka -> hening saat tatapan tajam -> murung saat Joni lemas
// -> tegang saat bingkai diangkat (lalu senyap, jangkrik) -> santai pasrah -> cerah saat Pak Bos -> senyap total -> sengat hangat penutup.
const path = require("path"), DUR = +process.argv[2];
require("../synth-audio-ep3.js").buatMusik(path.join(__dirname, "_sfx"), "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B / 2, k++) { const m = mel[k % mel.length]; if (m) petik(m + n, t, v, k % 2 ? 0.25 : -0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.8, -0.15); } };
  const blok = (a, b, akar, v, minor) => { pad(akar, a, b - a + 0.2, v, 0); pad(akar + (minor ? 3 : 4), a, b - a + 0.2, v * 0.6, 0.25); pad(akar + 7, a, b - a + 0.2, v * 0.7, -0.2); };
  const MEL = [72, 0, 76, 79, 0, 76, 74, 0, 72, 0, 71, 74, 0, 79, 77, 0], BAS = [48, 55, 48, 55, 53, 60, 55, 50];
  // 1) jenaka: Joni berusaha (C mayor, pizzicato ringan)
  blok(0, 23.0, 48, 0.010); pola(0.0, 10.3, 112, MEL, BAS, 0.032); pola(10.3, 23.0, 118, MEL, BAS, 0.034, 2);
  [[14.0, 79], [17.8, 81], [26.0, 83]].forEach(([t, m]) => { petik(m, t, 0.05, 0.3); petik(m + 5, t + 0.07, 0.04, -0.3); });   // denting skor 0-1, 0-2, 0-3
  // 2) tatapan tajam 23.0-24.0: senyap. 3) Joni lemas: A minor pelan
  pad(45, 24.0, 5.4, 0.012, 0); pad(48, 24.0, 5.4, 0.009, 0.2); [69, 0, 67, 0, 64, 0, 62, 0, 64, 0, 0, 0].forEach((m, i) => m && petik(m, 24.2 + i * 0.42, 0.024, i % 2 ? 0.2 : -0.2));
  // 4) bingkai diangkat: tegang lalu hantaman di foto, senyap (jangkrik) 33.8-35.6
  pad(40, 29.2, 4.6, 0.015, 0); pad(46, 29.2, 4.6, 0.01, 0.2); for (let i = 0; i < 4; i++) timpani(29.6 + i * 0.6, 0.06 + i * 0.02); timpani(32.0, 0.26); pizz(41, 32.0, 0.08, 0);
  // 5) pasrah ngemil: groove santai pelan
  blok(35.6, 38.4, 43, 0.009); pola(35.6, 38.4, 96, [67, 0, 0, 71, 0, 0, 69, 0], [43, 50, 41, 48], 0.026);
  // 6) Pak Bos: F mayor cerah
  blok(38.4, 46.1, 41, 0.012); pola(38.6, 43.0, 108, [72, 0, 77, 81, 0, 77, 72, 0, 70, 0, 74, 77, 0, 74, 70, 0], [41, 48, 46, 53], 0.032);
  pola(43.0, 46.0, 108, [72, 0, 0, 0, 69, 0, 0, 0], [41, 0, 46, 0], 0.022);   // menipis saat Rina menjawab
  // 7) senyap total 46.1-48.6; 8) penutup: sengat hangat + kedip
  timpani(48.6, 0.12); blok(48.6, DUR, 48, 0.012); [72, 76, 79, 84].forEach((m, i) => petik(m, 48.65 + i * 0.09, 0.034, i % 2 ? 0.3 : -0.3));
  pola(49.3, DUR - 0.3, 112, MEL, BAS, 0.026);
}, 73);
