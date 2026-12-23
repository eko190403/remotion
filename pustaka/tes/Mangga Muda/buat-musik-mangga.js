// MUSIK "MANGGA MUDA" (sintetis) -> _sfx/musik.wav. Warna "kebun mangga": petik + kendang + pad, A mayor (A–F#m–D–E), motif JAHIL untuk Pak Bandi.
// Semua cue dikunci ke kata VO (vo/kata.json, indeks kata = W(i)). Aturan 22 Des: rata (−14 LUFS, LRA 2–4), puncak cukup aksen singkat.
// Alur: hook buang nekat -> Bandi ejek (jahil) -> kilas kecil murah (pudar) -> "punya cara" terangkat -> penjelas penjarangan tekun, RAKSASA kilau
// -> hujan lalat murung, ulat tegang, gemeteran sedih -> perangkap bangkit, PENUH LALAT puncak -> tabungan habis, kasir malam sedih
// -> 4 bulan, panen, MENYALA puncak -> Bandi gengsi sentil -> lapak riang -> berulat turun -> hitung, RUGI kosong -> nggak kapok bangkit
// -> ibu hamil, NGIDAM, PLOT TWIST meledak -> asinan, AUTO DIANTRE riang -> tengkulak rebutan, NO DEBAT -> buku: 45 juta, 15 juta, CUAN -> Bandi ikut, "udah laku!" tutup.
const SYN = require("../synth-audio-ep3.js"), path = require("path"), P2 = 2 * Math.PI, KT = require("./vo/kata.json");
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), W = (i) => KT[i][1], DUR = KT[KT.length - 1][2] + 0.6;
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
  const jahil = (a, b, v) => { pola(a, b, 112, [69, 0, 72, 73, 0, 76, 73, 0], [33, 40], v); kendang(a, b, 112, v * 1.9, "D..tD.t."); };   // motif Pak Bandi
  const puncak = (t, v) => { timpani(t, 0.6); [[33, 0], [45, 0], [57, 0], [61, 0.03], [64, 0.06], [69, 0.09], [76, 0.14]].forEach(([m, d]) => petik(m, t + d, v, d * 3 - 0.2)); };
  const turun = (t, v) => [73, 72, 69, 65].forEach((m, j) => pizz(m, t + j * 0.13, v, 0));
  const riang = (a, b, v) => { pola(a, b, 116, [81, 0, 85, 88, 0, 85, 83, 0], [33, 38, 40, 33], v); kendang(a, b, 116, v * 1.9, "D.t.D.tt"); };

  // HOOK: Sekar buang 15.000 mangga muda — nekat, kendang tegas
  pola(0.05, W(14), 120, [69, 0, 73, 0, 76, 0, 73, 0], [33, 30], 0.032); kendang(0.05, W(14), 120, 0.065, "D.t.D.tt"); timpani(W(4), 0.35); kilau(W(12), [76, 81, 85], 0.012);
  // Pak Bandi ketawa & mengejek
  timpani(W(18) - 0.02, 0.3); jahil(W(18) + 0.05, W(27) - 0.05, 0.042); turun(W(26), 0.05);
  // masalah: warisan kecil-kecil, cuma 5 ribu — kilas pudar, minor
  bid(W(27), W(39) - W(27), [42, 49, 54], 0.013); pola(W(27) + 0.1, W(39) - 0.05, 88, [66, 0, 0, 69, 0, 0, 68, 0], [30, 28], 0.024); turun(W(36), 0.04);
  // "Tapi Sekar punya cara" — terangkat
  bid(W(39), W(46) - W(39), [45, 52, 57], 0.012); lagu([[69, W(39) + 0.05], [73, W(41)], [76, W(43)], [81, W(45)]], 0.036);
  // penjelas penjarangan: tekun; sepiring nasi kilau, RAKSASA puncak, PENJARANGAN gong
  arp(W(46), W(93) - 0.1, 100, 0.027); kendang(W(57), W(81), 100, 0.04, "D...t.t."); kilau(W(61), [76, 81, 85], 0.012); puncak(W(81), 0.044); timpani(W(84), 0.35); kilau(W(88), [81, 85, 88], 0.01);
  // HUJAN: lalat datang — murung; disuntik telur, ulat — tegang; manjat sampai gemeteran — sedih
  timpani(W(93), 0.35); bid(W(93), W(125) - W(93), [42, 48], 0.013); pola(W(94), W(107), 82, [66, 0, 65, 0, 62, 0, 61, 0], [30, 29], 0.024);
  [64, 63, 61, 60].forEach((m, j) => pizz(m, W(107) + j * 0.45, 0.032, 0)); timpani(W(114), 0.3);
  lagu([[64, W(115)], [62, W(118)], [61, W(121)], [57, W(124)]], 0.022);
  // perangkap botol — akal muncul, bangkit; PENUH LALAT puncak
  bid(W(125), W(143) - W(125), [38, 45, 50], 0.011); pola(W(126), W(143) - 0.05, 104, [69, 74, 78, 74], [38, 45], 0.027); kilau(W(136), [74, 78, 81], 0.012);
  puncak(W(145), 0.046);
  // tabungan habis, jaga kasir tiap malam — sedih pelan
  bid(W(147), W(162) - W(147), [42, 49, 54], 0.012); lagu([[73, W(147) + 0.1], [69, W(151)], [66, W(153)], [64, W(156)], [66, W(160)]], 0.022);
  // 4 bulan kemudian: membangun -> PANEN, setengah kilo, MENYALA puncak
  arp(W(162), W(167), 104, 0.026); puncak(W(167), 0.042); pola(W(167) + 0.3, W(174), 116, [81, 0, 85, 88, 0, 85, 83, 0], [33, 28], 0.03); puncak(W(174), 0.046);
  // Pak Bandi gengsi beli — sentil jahil; lapak pinggir jalan riang
  jahil(W(175), W(179) - 0.05, 0.036); riang(W(179), W(189) - 0.05, 0.03);
  // dua pertiga berulat dibuang — turun
  turun(W(189), 0.045); bid(W(189), W(195) - W(189), [45, 49], 0.011); pizz(45, W(192), 0.035, 0); pizz(44, W(194), 0.035, 0);
  // dicatat: 800 kilo, 12 juta — menahan; modal 15 juta; RUGI 3 juta — kosong
  bid(W(195), W(214) - W(195), [38, 45, 50], 0.012); [57, 61, 64].forEach((m, j) => pizz(m, W(198) + j * 0.6, 0.03, 0)); pizz(40, W(209), 0.04, 0); pizz(39, W(211), 0.04, 0);
  timpani(W(215), 0.45); bid(W(214), W(218) - W(214), [30, 37], 0.012);
  // musim berikutnya, nggak kapok — hangat bangkit; ibu-ibu hamil merubung
  arp(W(218), W(234) - 0.05, 104, 0.027); kendang(W(227), W(234) - 0.05, 104, 0.045, "D.t.D.t.");
  // NGIDAM -> PLOT TWIST meledak
  kilau(W(234), [81, 85, 88], 0.014); timpani(W(235), 0.6); kilau(W(235) + 0.02, [69, 73, 76, 81, 85, 88], 0.016, 0.05);
  // kupas, iris, rendam, asinan pakai cup — riang; AUTO DIANTRE puncak
  riang(W(241), W(257), 0.031); bid(W(241), W(257) - W(241), [45, 52, 57], 0.008); puncak(W(257), 0.05);
  // perangkap dari awal, panen berlipat, tengkulak kota rebutan — groove; NO DEBAT puncak
  arp(W(259), W(281), 108, 0.028); kendang(W(259), W(281), 108, 0.05, "D.t.D.tt"); puncak(W(281), 0.048);
  // buka buku: 2,5 ton -> 45 JUTA puncak
  bid(W(283), W(301) - W(283), [45, 52], 0.011); pola(W(283), W(301), 108, [69, 73, 76, 73, 71, 74, 78, 74], [33, 38, 42, 40], 0.03); puncak(W(304), 0.044);
  // mangga muda yang dulu dibuang? — sentuh misteri -> 3.000 cup -> NAMBAH 15 JUTA puncak
  [69, 68, 73, 71].forEach((m, j) => petik(m, W(305) + 0.15 + j * 0.3, 0.026, 0)); pola(W(311), W(320), 112, [69, 73, 76, 81], [33, 40], 0.031); kendang(W(311), W(320), 112, 0.05, "D.t.D.tt"); puncak(W(323), 0.044);
  // dikurangi biaya & rugi — menahan; 37 juta, CUAN BERSIH puncak
  bid(W(324), W(333) - W(324), [40, 47, 52], 0.012); pizz(40, W(325), 0.05, 0); pizz(39, W(330), 0.05, 0);
  arp(W(333), W(340), 112, 0.03); puncak(W(340), 0.052); pola(W(340) + 0.3, W(342) - 0.05, 124, [81, 85, 88, 85], [33], 0.034);
  // musim depannya Pak Bandi ikut ngejarangin — motif jahil dibalik jadi hangat; "Belum mateng, udah laku!" tutup
  bid(W(342), W(354) - W(342), [45, 52, 57], 0.012); pola(W(342), W(354) - 0.05, 104, [81, 0, 85, 0, 88, 0, 85, 0], [33, 38, 40, 33], 0.03); kendang(W(342), W(354) - 0.05, 104, 0.045, "D.t.D.t.");
  pola(W(354), W(356), 112, [69, 0, 72, 73], [33], 0.036);
  timpani(W(356), 0.5); [[33, 0], [45, 0], [57, 0.03], [61, 0.06], [64, 0.09], [69, 0.12], [81, 0.18]].forEach(([m, d]) => petik(m, W(356) + d, 0.045, 0));
}, 81.0);
