// AUDIO "MANGGA GRATIS" -> audio-mangga.m4a (VO berjeda + SFX + BGM sintetis, 94,4 dtk). Jalankan: node buat-audio-mangga.js
// Butuh vo-mangga-jeda.m4a (node buat-vo-jeda.js). Waktu = linimasa akhir (sama dengan VO_T di mangga.js).
// BGM ikut mood: hook jenaka cerah -> DULU: minor apes -> Darto: mars sombong -> pengamatan sunyi + "ting" ide -> siasat cerah
//      -> sore iseng mengendap -> bukti: wow -> Darto murung -> penjelasan hangat pelan -> epilog jenaka (kejar-kejaran cepat) -> penutup.
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx");
fs.mkdirSync(DIR, { recursive: true });
const DUR = 94.36;
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
// SFX baru khusus konten ini
eval1("dengkur", "0.5*(random(0)*2-1)*pow(sin(PI*t/1.6),4)*lt(t,1.6)+0.5*(random(1)*2-1)*pow(sin(PI*(t-1.9)/1.2),4)*gt(t,1.9)*lt(t,3.1)", 3.2, "lowpass=f=320,volume=2.2");
eval1("lonceng", "0.35*(sin(2*PI*1240*mod(t,0.32))+0.6*sin(2*PI*1870*mod(t,0.32))+0.3*sin(2*PI*3100*mod(t,0.32)))*exp(-9*mod(t,0.32))", 1.3);
const SAMPEL = (n) => { for (const d of [DIR, path.join(TES, "Tawar Diam", "_sfx"), path.join(TES, "Ember Bocor", "_sfx"), path.join(TES, "Pura-Pura Sakit Biar Nggak Kerja Bakti", "_sfx_v2"), path.join(TES, "Pura-Pura Sakit Biar Nggak Kerja Bakti", "_sfx_pura")]) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };

// ---------------- BGM ----------------
const S = require("../synth-audio-ep3.js");
S.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { petik(mel[k % mel.length], t, v, 0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const CERAH = [72, 76, 79, 76, 74, 71, 72, 67], BC = [48, 55, 53, 55];
  pola(0, 10.2, 108, CERAH, BC, 0.08);                                                              // hook jenaka
  pola(10.25, 20.0, 92, [69, 72, 76, 72, 71, 68, 69, 64], [45, 52, 40, 52], 0.065); pad(57, 10.25, 9.7, 0.012, 0);   // DULU: minor apes
  { const B = 60 / 84; for (let t = 20.05, k = 0; t < 30.2; t += B, k++) { pizz([41, 48][k % 2], t, 0.16, 0); if (k % 2) petik([65, 69, 72, 69][(k >> 1) % 4], t, 0.06, 0.3); } timpani(20.05, 0.5); timpani(23.2, 0.4); }   // Darto: mars sombong
  { for (let t = 30.3, k = 0; t < 36.9; t += 1.25, k++) petik([69, 72, 76, 72][k % 4], t, 0.045, 0.2); pad(57, 30.3, 6.7, 0.016, 0); }   // pengamatan: sunyi
  [72, 76, 79, 84].forEach((m, i) => petik(m, 37.0 + i * 0.08, 0.09, 0.2)); pad(60, 37.0, 3.2, 0.014, 0);                           // "ting" ide
  pola(40.4, 50.4, 112, CERAH, BC, 0.08);                                                           // siasat cerah
  { const B = 60 / 120; for (let t = 50.6, k = 0; t < 58.7; t += B, k++) pizz([57, 60, 62, 63, 64, 62, 60, 57][k % 8], t, 0.12, (k % 2) ? 0.3 : -0.3); }   // sore iseng mengendap
  { const B = 60 / 100; for (let t = 59.7, k = 0; t < 65.2; t += B, k++) petik([72, 76, 79, 84, 79, 76][k % 6], t, 0.075, 0.2); pad(60, 59.7, 5.5, 0.015, 0); }  // bukti: wow
  timpani(65.3, 0.55); pad(45, 65.3, 2.0, 0.03, 0);                                                 // Darto murung
  { const B = 60 / 72, ar = [65, 69, 72, 77, 72, 69]; for (let t = 67.95, k = 0; t < 77.5; t += B / 2, k++) petik(ar[k % 6], t, 0.065, 0.18); pad(65, 67.95, 9.6, 0.016, 0); }   // penjelasan hangat
  pola(77.6, 83.4, 116, CERAH, BC, 0.08);                                                           // epilog jenaka
  pola(83.4, 86.4, 150, [79, 76, 79, 76, 74, 76, 72, 71], [48, 43], 0.085);                         // kejar-kejaran
  pola(86.4, 91.5, 100, CERAH, BC, 0.075);                                                          // punchline santai
  [72, 76, 79, 84].forEach((m, i) => petik(m, 91.6 + i * 0.12, 0.1, 0.2)); pad(60, 91.6, 2.7, 0.018, 0);   // penutup
}, 97);

// ---------------- SFX ----------------
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
// hook
e(0.0, "whoosh", 0.4); e(0.1, "srek", 0.35); e(0.15, "dum", 0.45); e(0.6, "swish", 0.35); e(0.95, "tuk", 0.45); e(1.05, "tawa", 0.35, 1.2);
e(2.35, "langkah", 0.3, 1.2); e(3.6, "whoosh", 0.2); e(4.1, "kilau", 0.4); e(7.0, "pop", 0.35); e(8.5, "dundun", 0.5);
// DULU (rewind) + 3 gagal
e(10.15, "scratch", 0.45); e(10.3, "turun", 0.3);
e(11.3, "boing", 0.3); e(12.1, "wus", 0.35); e(12.1, "langkah", 0.35, 1.5); e(12.8, "coret", 0.5); e(13.95, "lompat", 0.45); e(14.7, "buk", 0.45);   // gagal 1: dipergoki, dikejar, lompat
e(14.8, "krik", 0.3, 1.9); e(14.9, "coret", 0.5); e(15.3, "dengkur", 0.5, 1.5);                                                                      // gagal 2: ketiduran
e(16.8, "coret", 0.5); e(17.95, "lonceng", 0.45); e(19.3, "wahwah", 0.45);                                                                           // gagal 3: lonceng
// Pak Darto
e(20.05, "dum", 0.4); e(23.2, "dundun", 0.45);
// pengamatan
e(32.3, "srek", 0.25); e(33.1, "srek", 0.22); e(33.9, "srek", 0.25); e(35.3, "kunyah", 0.4, 0.6); e(35.9, "boing", 0.3); e(37.0, "kilau", 0.5);
// siasat
e(40.05, "whoosh", 0.3); e(41.3, "krek", 0.4, 1.1); e(43.35, "buk", 0.4);
// sore: anak-anak datang (beat bisu) -> nggak seru -> lari
e(50.6, "burung", 0.15, 4); e(50.7, "langkah", 0.25, 1.5); e(53.6, "krik", 0.35, 0.9); e(55.7, "wus", 0.35); e(55.7, "langkah", 0.3, 2.5); e(55.9, "tawa", 0.3, 1.5);
// bukti
e(58.65, "whoosh", 0.3); e(59.8, "tawaBesar", 0.18, 2.0); e(62.3, "kilau", 0.4); e(65.3, "scratch", 0.5); e(66.2, "sedih", 0.3, 1.0);
// penjelasan berlabel
e(67.4, "whoosh", 0.35); e(67.95, "kling", 0.45); e(68.5, "cring", 0.35); e(71.0, "pop", 0.35); e(72.2, "krik", 0.3, 0.8); e(73.7, "pop", 0.3); e(74.3, "tokCepat", 0.35, 2.8);
// epilog
e(77.9, "srut", 0.35); e(80.6, "langkah", 0.25, 1.5); e(83.4, "wus", 0.35); e(83.4, "langkah", 0.3, 3.0); e(83.6, "tawa", 0.3, 2.5);
e(84.0, "swish", 0.3); e(84.7, "swish", 0.3); e(85.4, "swish", 0.3); e(87.35, "kunyah", 0.45, 1.0); e(89.3, "wus", 0.15);
// CTA
e(91.6, "pop", 0.45); e(91.75, "ding", 0.35);

const OUT_SFX = path.join(DIR, "sfx.wav"), inputs = [], filt = [];
EV.forEach(([t, n, v, d], i) => { inputs.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.3)}:d=0.3,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`);
ff([...inputs, "-filter_complex", filt.join(";"), "-map", "[out]", "-t", String(DUR), OUT_SFX]);
const VO = path.join(__dirname, "vo-mangga-jeda.m4a"), OUT = path.join(__dirname, "audio-mangga.m4a");
ff(["-i", VO, "-i", OUT_SFX, "-i", path.join(DIR, "musik.wav"), "-filter_complex",
  `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=300[md];` +
  `[vo][1:a][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${DUR - 0.5}:d=0.5,alimiter=limit=0.9[out]`, "-map", "[out]", "-c:a", "aac", "-b:a", "192k", OUT]);
console.log("Selesai:", OUT, `(${EV.length} isyarat SFX)`);
