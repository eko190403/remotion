// AUDIO "PANCI SAKTI" -> audio-panci.m4a (VO berjeda + SFX + BGM sintetis, 109,2 dtk). Jalankan: node buat-vo-jeda.js lalu node buat-audio-panci.js
// BGM kontinu ikut mood: hook tegang -> sore curiga -> Darto jemawa -> Ujang apes -> Wiryo hangat -> ide -> malam mengendap -> uji panci menegang
//   -> ejekan -> riser -> DENG -> penjelasan ringan -> maaf hangat -> punchline sendu -> penutup cerah.
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx");
fs.mkdirSync(DIR, { recursive: true });
const DUR = 109.2;
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
// SFX baru: detak jantung, riser, klik sakelar, DENG
eval1("jantung", "0.9*sin(2*PI*(52-20*t)*t)*exp(-14*t)+0.7*sin(2*PI*46*(t-0.26))*exp(-16*(t-0.26))*gt(t,0.26)", 0.8, "lowpass=f=160,volume=2.4");
eval1("riser", "0.28*sin(2*PI*(110*t+95*t*t))*pow(t/1.8,2)+0.16*(random(0)*2-1)*pow(t/1.8,3)", 1.8, "highpass=f=120,lowpass=f=5200");
eval1("klik", "0.8*(random(0)*2-1)*exp(-260*t)+0.7*sin(2*PI*1900*t)*exp(-120*t)+0.6*(random(1)*2-1)*exp(-300*(t-0.05))*gt(t,0.05)", 0.2, "highpass=f=500");
eval1("deng", "(0.5*sin(2*PI*98*t)+0.4*sin(2*PI*147*t)+0.3*sin(2*PI*196*t)+0.2*sin(2*PI*294*t)+0.18*sin(2*PI*415*t))*exp(-1.7*t)+0.4*(random(0)*2-1)*exp(-30*t)", 2.4);
eval1("plok", "0.9*(random(0)*2-1)*exp(-55*t)+0.5*sin(2*PI*180*t)*exp(-30*t)", 0.22, "bandpass=f=900:width_type=o:w=2.4,volume=2");
const SAMPEL = (n) => { for (const d of [DIR, path.join(TES, "Mangga Gratis", "_sfx"), path.join(TES, "Tawar Diam", "_sfx"), path.join(TES, "Ember Bocor", "_sfx"), path.join(TES, "Pura-Pura Sakit Biar Nggak Kerja Bakti", "_sfx_v2"), path.join(TES, "Pura-Pura Sakit Biar Nggak Kerja Bakti", "_sfx_pura")]) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };

// ---------------- BGM ----------------
const S = require("../synth-audio-ep3.js");
S.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { petik(mel[k % mel.length], t, v, 0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  const jinjit = (a, b, bpm, mel, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) pizz(mel[k % mel.length], t, v, k % 2 ? 0.3 : -0.3); };
  const MISTERI = [57, 60, 63, 62, 57, 60, 64, 63];
  pad(45, 0, 7.3, 0.03, 0); jinjit(0, 4.0, 96, [45, 45, 48, 47], 0.13); timpani(0.1, 0.5); timpani(4.15, 0.6);                              // hook
  jinjit(7.5, 13.9, 112, MISTERI, 0.12); pad(57, 7.5, 6.4, 0.012, 0);                                                                           // kas hilang
  { const B = 60 / 88; for (let t = 13.95, k = 0; t < 16.3; t += B, k++) pizz([41, 48][k % 2], t, 0.17, 0); timpani(13.95, 0.5); }              // Darto
  pola(16.5, 22.5, 84, [69, 72, 71, 68, 69, 64, 65, 64], [45, 41, 40, 45], 0.06); pad(57, 16.5, 6, 0.013, 0);                                   // Ujang apes
  { const B = 60 / 76, ar = [65, 69, 72, 69]; for (let t = 22.6, k = 0; t < 28.2; t += B / 2, k++) petik(ar[k % 4], t, 0.055, 0.2); pad(65, 22.6, 5.6, 0.015, 0); }   // Wiryo hangat
  jinjit(28.4, 32.5, 80, [57, 60, 62, 63], 0.08); [72, 76, 79, 84].forEach((m, i) => petik(m, 32.5 + i * 0.08, 0.09, 0.2));                    // ide
  jinjit(33.8, 41.4, 104, [45, 52, 57, 56, 45, 52, 58, 57], 0.13); pad(45, 33.8, 7.6, 0.018, 0);                                                // malam mengendap
  pola(41.6, 46.5, 108, [67, 65, 64, 62], [43, 38], 0.07);                                                                                      // ejekan
  pad(45, 46.75, 11.5, 0.026, 0); pad(52, 50.6, 7.6, 0.014, 0.2); pad(58, 52.7, 5.4, 0.012, -0.2); jinjit(46.8, 58.2, 60, [45, 45, 46, 45], 0.1);   // uji panci
  jinjit(58.4, 60.4, 100, [67, 65, 64, 62], 0.1); pad(45, 60.5, 3.9, 0.02, 0);                                                                  // Darto -> Joni
  timpani(64.45, 0.8); pad(48, 64.45, 7.6, 0.02, 0); { const B = 60 / 96; for (let t = 65.6, k = 0; t < 72; t += B, k++) petik([72, 76, 79, 76][k % 4], t, 0.06, 0.2); }   // lampu
  pad(44, 72.25, 2.6, 0.03, 0); timpani(74.05, 0.6);                                                                                            // Wiryo bersih
  pola(75.0, 91.9, 92, [65, 69, 72, 77, 72, 69, 70, 67], [41, 46, 48, 41], 0.06); pad(65, 75, 16.9, 0.011, 0);                                  // penjelasan
  { const B = 60 / 72, ar = [60, 64, 67, 72, 67, 64]; for (let t = 92.1, k = 0; t < 103.0; t += B / 2, k++) petik(ar[k % 6], t, 0.062, 0.18); pad(60, 92.1, 11, 0.016, 0); }   // maaf hangat
  [57, 64, 69].forEach((m, i) => petik(m, 103.25 + i * 0.5, 0.1, 0)); pad(45, 103.2, 2.7, 0.024, 0);                                            // sendu
  pola(105.9, 108.2, 112, [72, 76, 79, 76], [48, 55], 0.08); [72, 76, 79, 84].forEach((m, i) => petik(m, 108.2 + i * 0.1, 0.09, 0.2));          
// CTA
}, 97);

// ---------------- SFX ----------------
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
// hook
e(0.0, "whoosh", 0.4); e(0.1, "dum", 0.5); e(0.1, "swish", 0.35); e(1.44, "dum", 0.5); e(1.5, "whoosh", 0.3); e(2.1, "jantung", 0.6); [2.95, 3.3, 3.65, 4.0].forEach((t) => e(t, "tuk", 0.45)); e(4.45, "deng", 0.55); e(5.5, "whoosh", 0.35); e(5.7, "dum", 0.4); e(6.5, "jantung", 0.5);
// kas hilang, tersangka, tuduhan
e(7.95, "krek", 0.3, 0.6); e(8.9, "dundun", 0.4); e(11.3, "whoosh", 0.25); [11.5, 12.0, 12.5, 13.0, 13.5].forEach((t) => e(t, "pop", 0.22));
e(13.9, "dum", 0.5); e(16.45, "turun", 0.3); e(18.8, "scratch", 0.3); e(22.8, "kling", 0.25); e(25.7, "kilau", 0.18);
// ide + siasat
e(28.5, "wus", 0.15); e(31.65, "whoosh", 0.25); e(32.4, "kilau", 0.5); e(33.8, "krik", 0.25, 2.5); e(35.1, "buk", 0.4); e(38.0, "dundun", 0.3);
e(41.6, "tawaBesar", 0.2, 1.8); e(45.4, "wus", 0.2);
// uji panci
e(47.18, "klik", 0.7); e(47.25, "turun", 0.25); e(47.3, "langkah", 0.25, 1.8); e(47.2, "krik", 0.2, 3); [49.0, 49.8, 50.7, 51.6, 52.6, 53.3, 53.9, 54.5].forEach((t) => e(t, "jantung", 0.55)); e(49.75, "tuk", 0.3); e(51.4, "tuk", 0.3); e(53.95, "tuk", 0.3); e(55.1, "tuk", 0.3);
e(55.75, "whoosh", 0.2); e(55.9, "langkah", 0.3, 2.4); e(58.4, "scratch", 0.3); e(62.55, "riser", 0.5);
// twist
e(64.38, "klik", 0.7); e(64.45, "deng", 0.5); [65.9, 67.7, 69.35, 71.35].forEach((t) => e(t, "dum", 0.4)); e(72.3, "jantung", 0.6); e(73.1, "jantung", 0.6); e(74.0, "deng", 0.65);
// penjelasan
e(75.4, "kling", 0.35); e(76.8, "pop", 0.35); e(78.7, "tuk", 0.3); e(80.0, "pop", 0.35); e(81.6, "srut", 0.3); e(84.5, "whoosh", 0.3); e(85.7, "ding", 0.3); e(88.1, "pop", 0.3); e(90.0, "boing", 0.35);
// maaf
e(92.1, "sedih", 0.18, 1.2); e(95.5, "plok", 0.6); e(96.4, "plok", 0.65); e(97.2, "scratch", 0.35); e(98.3, "wahwah", 0.35); e(99.4, "kilau", 0.2);
// CTA
e(103.45, "srek", 0.3); e(103.75, "srek", 0.25); e(104.05, "tuk", 0.3); e(105.9, "pop", 0.45); e(106.05, "ding", 0.35);

const OUT_SFX = path.join(DIR, "sfx.wav"), inputs = [], filt = [];
EV.forEach(([t, n, v, d], i) => { inputs.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.3)}:d=0.3,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`);
ff([...inputs, "-filter_complex", filt.join(";"), "-map", "[out]", "-t", String(DUR), OUT_SFX]);
const VO = path.join(__dirname, "vo-panci-jeda.m4a"), OUT = path.join(__dirname, "audio-panci.m4a");
ff(["-i", VO, "-i", OUT_SFX, "-i", path.join(DIR, "musik.wav"), "-filter_complex",
  `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=300[md];` +
  `[vo][1:a][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${DUR - 0.5}:d=0.5,alimiter=limit=0.9[out]`, "-map", "[out]", "-c:a", "aac", "-b:a", "192k", OUT]);
console.log("Selesai:", OUT, `(${EV.length} isyarat SFX)`);
