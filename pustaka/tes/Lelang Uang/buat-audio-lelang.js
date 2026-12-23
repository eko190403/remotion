// AUDIO "LELANG UANG" -> audio-lelang.m4a (VO 90 dtk + SFX + BGM sintetis; waktu di bawah = waktu lama, dipetakan potong-lelang.js). Jalankan: node buat-vo-90.js lalu node buat-audio-lelang.js
// BGM kontinu ikut mood: hook heboh -> motor jenaka -> ide -> lelang riang -> duel naik setengah nada tiap tawaran -> lesu -> papan ringan -> murung -> hangat -> jenaka -> penutup.
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), { M, DI, DUR } = require("./potong-lelang.js");
fs.mkdirSync(DIR, { recursive: true });
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
eval1("palu", "0.9*sin(2*PI*(210-260*t)*t)*exp(-26*t)+0.7*sin(2*PI*620*t)*exp(-60*t)+0.8*(random(0)*2-1)*exp(-140*t)", 0.35, "volume=1.6");
eval1("bel", "0.5*sin(2*PI*1568*t)*exp(-7*t)+0.35*sin(2*PI*3136*t)*exp(-11*t)+0.2*sin(2*PI*4704*t)*exp(-16*t)", 0.7);
eval1("mesin", "(0.6*sin(2*PI*62*t)+0.4*sin(2*PI*93*t)+0.5*(random(0)*2-1))*(0.5+0.5*sin(2*PI*17*t))*exp(-2.4*t)*gt(sin(2*PI*4.2*t)+0.4,0)", 1.1, "lowpass=f=900,volume=1.8");
eval1("lari", "0.8*(random(0)*2-1)*exp(-30*mod(t,0.11))*(1-t/1.6)", 1.6, "bandpass=f=420:width_type=o:w=2,volume=2.2");
const CARI = [DIR, ...["Panci Sakti", "Mangga Gratis", "Sandal Masjid", "Tawar Diam", "Ember Bocor"].map((d) => path.join(TES, d, "_sfx")), path.join(TES, "Pura-Pura Sakit Biar Nggak Kerja Bakti", "_sfx_v2"), path.join(TES, "Pura-Pura Sakit Biar Nggak Kerja Bakti", "_sfx_pura"), ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } })];
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };

// ---------------- BGM ----------------
const DUEL = [[45.4, 47.45], [47.45, 49.55], [49.55, 51.0], [51.0, 54.95]], NAIK = [56.95, 58.6, 59.72, 61.1, 62.5, 64.25];
require("../synth-audio-ep3.js").buatMusik(DIR, "musik.wav", DUR, (alat) => {
  const W = (f) => (n, t, ...r) => { if (!DI(t)) f(n, M(t), ...r); }, petik = W(alat.petik), pizz = W(alat.pizz), timpani = (t, v) => { if (!DI(t)) alat.timpani(M(t), v); }, pad = (n, a, d, ...r) => { const x = M(a), y = M(a + d); if (y - x > 0.2) alat.pad(n, x, y - x, ...r); };
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { petik(mel[k % mel.length], t, v, 0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const jinjit = (a, b, bpm, mel, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) pizz(mel[k % mel.length], t, v, k % 2 ? 0.3 : -0.3); };
  timpani(0.25, 0.6); timpani(1.75, 0.8); pola(0.2, 4.1, 126, [72, 76, 79, 76, 74, 77, 81, 77], [48, 43], 0.07); pad(48, 0, 6.7, 0.016, 0); timpani(4.2, 0.8); pola(4.4, 6.6, 126, [79, 84, 79, 76], [48, 55], 0.08);                  // hook
  { const B = 60 / 104; for (let t = 6.75, k = 0; t < 16.8; t += B, k++) { pizz([41, 48, 43, 48][k % 4], t, 0.15, -0.1); if (k % 4 === 2) petik(65, t, 0.05, 0.3); } }                                           // motor jenaka
  jinjit(16.95, 20.9, 84, [57, 60, 62, 63], 0.09); pad(57, 16.95, 4, 0.012, 0); [72, 76, 79, 84].forEach((m, i) => petik(m, 19.3 + i * 0.08, 0.09, 0.2));                                                      // ide
  pola(21.05, 30.8, 108, [67, 71, 74, 71, 69, 72, 76, 72], [43, 50, 45, 50], 0.06); pad(67, 21, 9.8, 0.01, 0);                                                                                                // aturan
  pola(30.95, 37.6, 100, [67, 65, 64, 62], [43, 38], 0.07);                                                                                                                                                  // ejekan
  pola(37.75, 45.3, 148, [72, 76, 79, 84, 79, 76, 74, 77], [48, 43, 45, 43], 0.07);                                                                                                                          // rebutan
  DUEL.forEach(([a, b], i) => { jinjit(a, b, 112 + i * 6, [45 + i, 52 + i, 57 + i, 56 + i], 0.12); pad(45 + i, a, b - a, 0.02, 0); }); pad(48, 54.95, 2.0, 0.026, 0); pad(49, 55.6, 1.35, 0.02, 0.2);            // duel -> ditahan
  NAIK.forEach((a, i) => { const b = NAIK[i + 1] || 65.4; timpani(a, 0.55); jinjit(a + 0.05, b, 176 + i * 6, [50 + i, 57 + i, 62 + i, 61 + i], 0.15); pad(50 + i, a, b - a + 0.1, 0.028, 0); pad(57 + i, a, b - a, 0.016, 0.2); });   // naik setengah nada
  timpani(65.45, 0.9); pad(43, 65.45, 4.9, 0.026, 0); pola(66.4, 68.4, 72, [69, 68, 65, 64], [45, 41], 0.06); [57, 60, 64].forEach((m, i) => petik(m, 68.7 + i * 0.4, 0.07, 0));                               // menyerah
  pola(70.4, 89.0, 96, [65, 69, 72, 77, 72, 69, 70, 67], [41, 46, 48, 41], 0.055); pad(65, 70.4, 18.6, 0.01, 0);                                                                                             // papan
  { const ar = [57, 60, 64, 60, 56, 59, 64, 59]; for (let t = 89.2, k = 0; t < 98.6; t += 0.62, k++) petik(ar[k % 8], t, 0.06, 0.1); pad(45, 89.1, 9.7, 0.022, 0); }                                          // murung
  { const B = 60 / 72, ar = [60, 64, 67, 72, 67, 64]; for (let t = 98.9, k = 0; t < 108.5; t += B / 2, k++) petik(ar[k % 6], t, 0.06, 0.18); pad(60, 98.9, 9.8, 0.015, 0); }                                   // hangat
  { const B = 60 / 112; for (let t = 108.75, k = 0; t < 116.0; t += B, k++) { pizz([41, 48, 43, 48][k % 4], t, 0.15, -0.1); if (k % 2) petik([65, 69, 72, 69][(k >> 1) % 4], t, 0.05, 0.3); } }                 // jenaka
  jinjit(116.6, 118.3, 200, [57, 62, 65, 69], 0.13); pola(118.4, 121.2, 112, [72, 76, 79, 76], [48, 55], 0.08); [72, 76, 79, 84].forEach((m, i) => petik(m, 121.2 + i * 0.09, 0.09, 0.2));                        // kabur, CTA
}, 97);

// ---------------- SFX ----------------
const EV = [], e = (t, n, v, d) => { if (!DI(t)) EV.push([M(t), n, v, d]); };
e(0.0, "whoosh", 0.5); e(0.25, "palu", 0.35); e(0.1, "ramaiWarga", 0.18, 1.5); e(1.0, "swish", 0.35); e(1.75, "palu", 0.85); e(1.75, "dum", 0.5); e(2.1, "wus", 0.2); e(2.5, "swish", 0.25); e(2.9, "kling", 0.25); e(4.15, "whoosh", 0.4); e(4.22, "deng", 0.5); e(4.3, "terkesiap", 0.3);
[7.2, 7.9, 8.6].forEach((t) => { e(t, "buk", 0.5); e(t + 0.05, "mesin", 0.4); }); [9.3, 9.68, 10.06, 10.44, 10.82, 11.2].forEach((t) => e(t, "kertas", 0.35, 0.4)); e(9.35, "pop", 0.25); e(10.4, "pop", 0.25); e(12.9, "scratch", 0.22); e(14.7, "buk", 0.45); e(15.45, "dum", 0.45); e(16.3, "buk", 0.45);
e(17.7, "wus", 0.15); e(19.2, "kilau", 0.4); e(19.65, "pop", 0.3); e(23.1, "palu", 0.65); e(24.62, "ding", 0.3); e(26.5, "whoosh", 0.2); e(28.8, "dundun", 0.35); e(29.2, "pop", 0.3);
e(31.0, "tawaBesar", 0.16, 1.6); e(32.7, "wus", 0.18); e(36.05, "dum", 0.35);
e(37.8, "ramaiWarga", 0.22, 3.2); e(37.85, "swish", 0.3); [38.9, 39.5, 40.28, 42.6].forEach((t) => { e(t, "bel", 0.32); e(t, "swish", 0.2); }); [41.9, 42.3, 42.9, 43.4, 43.8].forEach((t) => e(t, "turun", 0.12));
e(46.35, "bel", 0.35); e(46.35, "swish", 0.25); e(48.45, "bel", 0.35); e(48.45, "swish", 0.25); e(49.6, "tuk", 0.3); e(51.0, "boing", 0.2); [53.0, 53.8, 54.6, 55.2, 55.7, 56.15, 56.5].forEach((t) => e(t, "jantung", 0.5)); e(55.15, "riser", 0.45);
e(56.95, "deng", 0.6); e(56.95, "swish", 0.4); e(58.1, "terkesiap", 0.4); [58.64, 59.76, 61.14, 62.55, 64.31].forEach((t, i) => { e(t, "bel", 0.4); e(t, "swish", 0.3); e(t, "dum", 0.35 + i * 0.05); });
e(65.42, "whoosh", 0.4); e(65.48, "boom", 0.5); e(66.4, "turun", 0.3); e(67.3, "sedih", 0.16, 1.2); e(68.52, "pop", 0.3); e(69.2, "kaching", 0.4); e(69.4, "palu", 0.8);
e(71.1, "ding", 0.3); e(73.2, "pop", 0.3); e(75.4, "buk", 0.6); e(75.45, "kling", 0.25); e(78.55, "tuk", 0.4); e(80.3, "boing", 0.2); e(81.9, "pop", 0.3); e(82.4, "pop", 0.3); e(84.2, "ding", 0.3); e(85.75, "jantung", 0.6); e(85.75, "dum", 0.35); e(87.5, "dundun", 0.4);
[89.3, 89.55, 89.8, 90.05, 90.25].forEach((t) => e(t, "tik", 0.3)); e(90.28, "wahwah", 0.3); e(92.3, "pecah", 0.22, 0.9); e(96.65, "mesin", 0.5); e(97.65, "dum", 0.35);
e(101.2, "kilau", 0.2); e(102.75, "srek", 0.3); e(106.65, "wus", 0.12); e(107.8, "kling", 0.25); e(108.7, "pop", 0.25); [109.3, 109.95, 110.5].forEach((t) => e(t, "tuk", 0.3)); e(112.45, "tada", 0.25); e(115.2, "dum", 0.35);
e(116.4, "scratch", 0.35); e(116.65, "lari", 0.6); e(116.7, "whoosh", 0.35); e(117.5, "krik", 0.3, 0.9); e(118.4, "pop", 0.4); e(118.75, "kertas", 0.3, 0.4); e(119.45, "bel", 0.35); e(119.45, "swish", 0.3); e(120.35, "scratch", 0.3);

const OUT_SFX = path.join(DIR, "sfx.wav"), inputs = [], filt = [];
EV.forEach(([t, n, v, d], i) => { inputs.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.3)}:d=0.3,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`);
const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inputs, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT_SFX]);
ff(["-i", path.join(__dirname, "vo-lelang-90.m4a"), "-i", OUT_SFX, "-i", path.join(DIR, "musik.wav"), "-filter_complex",
  `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=300[md];` +
  `[vo][1:a][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${DUR - 0.4}:d=0.4,alimiter=limit=0.9[out]`, "-map", "[out]", "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-lelang.m4a")]);
console.log("Selesai", EV.length, "isyarat SFX");
