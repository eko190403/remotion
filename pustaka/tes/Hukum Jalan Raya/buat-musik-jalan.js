// MUSIK "HUKUM JALAN RAYA" (dipanggil buat-audio-jalan.py): jalanan jenaka, makin runyam tiap hari; senyap saat tatap-tatapan; hangat di penutup.
const path = require("path"), DUR = +process.argv[2];
require("../synth-audio-ep3.js").buatMusik(path.join(__dirname, "_sfx"), "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B / 2, k++) { const m = mel[k % mel.length]; if (m) petik(m + n, t, v, k % 2 ? 0.25 : -0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.8, -0.15); } };
  const blok = (a, b, akar, v) => { pad(akar, a, b - a + 0.2, v, 0); pad(akar + 7, a, b - a + 0.2, v * 0.7, 0.2); };
  const MEL = [67, 0, 71, 74, 0, 71, 67, 0, 65, 0, 69, 72, 0, 69, 65, 0], BAS = [43, 50, 43, 50, 41, 48, 41, 48];
  timpani(0.95, 0.16); blok(0, 7.2, 43, 0.012); pola(0.0, 7.2, 126, MEL, BAS, 0.036);                  // Senin (G)
  timpani(14.25, 0.16); blok(7.2, 14.9, 45, 0.012); pola(7.2, 9.6, 112, MEL, BAS, 0.034, 2); pola(10.5, 14.9, 130, MEL, BAS, 0.038, 2);   // Selasa, naik 1 nada
  blok(14.9, 17.65, 47, 0.011); pola(14.9, 17.65, 104, MEL, BAS, 0.03, 4);                              // Rabu: santai lalu rem
  timpani(17.85, 0.2); [60, 59, 58, 57].forEach((m, i) => pizz(m, 18.3 + i * 0.3, 0.06, 0)); pola(19.6, 23.7, 132, MEL, BAS, 0.038, 4);
  blok(19.6, 23.7, 47, 0.012); blok(23.7, 30, 48, 0.012); pola(23.7, 24.95, 108, MEL, BAS, 0.032, 5); pola(27.5, 30.0, 140, MEL, BAS, 0.042, 5); timpani(27.75, 0.2);   // Kamis
  { const B = 60 / 120; for (let t = 30.0, k = 0; t < 31.3; t += B / 2, k++) pizz([48, 0, 55, 0][k % 4] || 60, t, 0.05, k % 2 ? 0.2 : -0.2); } for (let i = 0; i < 4; i++) timpani(32.75 + i * 1.0, 0.08 + i * 0.025);   // twist: tegang lucu
  pad(43, 32.7, 4.0, 0.016, 0); pad(50, 32.7, 4.0, 0.012, 0.2); timpani(36.65, 0.24);
  blok(39.9, DUR, 41, 0.014); pola(39.9, 44.2, 100, [72, 0, 77, 81, 0, 77, 72, 0, 70, 0, 74, 77, 0, 74, 70, 0], [41, 48, 46, 53], 0.032); [72, 77, 81, 84, 89].forEach((m, i) => petik(m, 44.2 + i * 0.08, 0.034, i % 2 ? 0.3 : -0.3));
}, 61);
