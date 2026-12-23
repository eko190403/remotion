// AUDIO "EMBER BOCOR" -> audio-ember.m4a (VO + SFX + BGM sintetis, 86 dtk, waktu = waktu VO). Jalankan: node "Ember Bocor/buat-audio-ember.js"
// BGM per babak: ceria (kampung) -> lebih cepat (subuh) -> berhenti di "sama aja" -> hangat (Nenek) -> groove kota (gaji/lembur/kopi)
//   -> tegang naik -> BOOM 750.000 -> hangat & harapan -> PENUH -> penutup jenaka. Musik di-duck otomatis di bawah VO.
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "_sfx"), PURA = path.join(__dirname, "..", "Pura-Pura Sakit Biar Nggak Kerja Bakti");
fs.mkdirSync(DIR, { recursive: true });
const DUR = 88.5;   // 86.0 VO + 2.5 kartu ajakan
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
const noise = (nama, warna, d, af) => ff(["-f", "lavfi", "-i", `anoisesrc=color=${warna}:d=${d}:a=0.6:r=44100`, "-af", af, path.join(DIR, nama + ".wav")]);

// ---------- SFX baru ----------
noise("gemericik", "pink", 4.5, "highpass=f=900,lowpass=f=6000,tremolo=f=17:d=0.6,volume=0.55");                                   // air menyembur dari lubang
eval1("splash", "0.8*(random(0)*2-1)*exp(-9*t)*(1-exp(-80*t))+0.35*sin(2*PI*(260-180*t)*t)*exp(-12*t)", 0.6, "lowpass=f=5000,highpass=f=150");
eval1("tik", "0.55*sin(2*PI*(1400-600*t/0.08)*t)*exp(-45*t)+0.25*sin(2*PI*420*t)*exp(-30*t)", 0.25);                          // tetes jatuh ke dasar gentong (bergema)
noise("byurKecil", "pink", 0.9, "lowpass=f=2400,highpass=f=200,afade=t=in:d=0.05,afade=t=out:st=0.4:d=0.5,volume=0.9");
noise("byurPanjang", "pink", 2.2, "lowpass=f=2200,highpass=f=150,tremolo=f=9:d=0.35,afade=t=in:d=0.15,afade=t=out:st=1.6:d=0.6,volume=1.0");
eval1("katrol", "0.35*sin(2*PI*(700+300*sin(2*PI*5*t))*t)*(0.5+0.5*sin(2*PI*11*t))*lt(t,0.9)", 0.9, "bandpass=f=1200:width_type=h:w=900");   // katrol berderit
eval1("kukuruyuk", "0.45*sin(2*PI*(520+340*sin(PI*min(t,1.2)/1.2)+40*sin(2*PI*28*t))*t)*(lt(t,0.18)+gt(t,0.25)*lt(t,0.42)+gt(t,0.5)*lt(t,1.25))*(1-0.5*t/1.3)", 1.3, "bandpass=f=1100:width_type=h:w=1600");
eval1("napas", "0.4*(random(0)*2-1)*pow(sin(PI*mod(t,0.55)/0.55),2)", 1.65, "bandpass=f=1100:width_type=h:w=1500");             // ngos-ngosan
eval1("krek", "0.6*(random(0)*2-1)*exp(-80*mod(t,0.05))*lt(t,0.16)", 0.2, "bandpass=f=1600:width_type=h:w=1800");                 // bahu pegal
eval1("tada", "0.25*sin(2*PI*523*t)*lt(t,0.12)+0.3*(sin(2*PI*659*t)+sin(2*PI*784*t)+sin(2*PI*1047*t))*gt(t,0.14)*exp(-2.2*(t-0.14))", 1.2);
eval1("tuk", "0.55*sin(2*PI*230*t)*exp(-38*t)+0.3*(random(0)*2-1)*exp(-70*t)", 0.2, "lowpass=f=2500");                            // menekan tambalan
noise("selotip", "white", 0.35, "bandpass=f=3200:width_type=h:w=2500,tremolo=f=40:d=0.9,afade=t=out:st=0.2:d=0.15,volume=0.6");   // selotip ditarik
eval1("ketik", "0.4*(random(0)*2-1)*exp(-90*mod(t,0.085))*(0.6+0.4*sin(t*37))", 1.0, "highpass=f=1800,lowpass=f=7000");
eval1("tingHP", "0.35*sin(2*PI*1760*t)*exp(-7*t)+0.3*sin(2*PI*2637*(t-0.1))*exp(-7*(t-0.1))*gt(t,0.1)", 0.8);
eval1("srut", "0.5*(random(0)*2-1)*sin(PI*t/0.35)", 0.35, "bandpass=f=2600:width_type=h:w=1800");                                // uang tersedot lubang
eval1("seruput", "0.4*(random(0)*2-1)*(0.6+0.4*sin(2*PI*30*t))*sin(PI*t/0.9)", 0.9, "bandpass=f=2200:width_type=h:w=1600");
eval1("cring", "0.35*sin(2*PI*3520*t)*exp(-12*t)+0.3*sin(2*PI*4698*t)*exp(-15*t)+0.2*sin(2*PI*2640*t)*exp(-9*t)", 0.5);
eval1("kaching", "0.5*(random(0)*2-1)*exp(-30*t)+0.35*sin(2*PI*2093*(t-0.08))*exp(-5*(t-0.08))*gt(t,0.08)+0.3*sin(2*PI*2637*(t-0.08))*exp(-5*(t-0.08))*gt(t,0.08)", 1.0, "highpass=f=400");
eval1("turun", "0.3*sin(2*PI*(900-500*t)*t)*exp(-1.5*t)", 0.9);                                                                  // saldo terpotong
eval1("tokCepat", "0.45*sin(2*PI*(900+300*mod(floor(t/0.053),3))*t)*exp(-60*mod(t,0.053))", 1.6);                                // 30 gelas kopi muncul
eval1("whoosh", "0.5*(random(0)*2-1)*pow(sin(PI*t/0.7),2)", 0.7, "bandpass=f=900:width_type=h:w=1500");
eval1("dum", "0.8*sin(2*PI*(60-15*t)*t)*exp(-3.5*t)", 1.0, "lowpass=f=400");
noise("angin", "brown", 2.4, "lowpass=f=700,highpass=f=60,tremolo=f=0.8:d=0.5,afade=t=in:d=0.4,afade=t=out:st=1.8:d=0.6,volume=0.7");

const SAMPEL = (n) => { for (const d of [DIR, path.join(PURA, "_sfx_v2"), path.join(PURA, "_sfx_pura")]) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };

// ---------- BGM ----------
const S = require("../synth-audio-ep3.js");
S.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, naik) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { petik(mel[k % mel.length] + (naik || 0), t, v, 0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length] + (naik || 0), t, v * 1.7, -0.2); } };
  // 1) ceria kampung (120 bpm, C mayor) — usaha Joni
  const MEL = [72, 76, 79, 76, 77, 74, 72, 67], BAS = [48, 53, 55, 52];
  pola(0.0, 13.8, 120, MEL, BAS, 0.15); pad(60, 0, 13.8, 0.012, 0);
  // 2) subuh: lebih kencang (144 bpm, naik 2 semitone)
  pola(13.8, 19.6, 144, MEL, BAS, 0.16, 2); pad(62, 13.8, 5.8, 0.012, 0);
  // 3) usaha makin besar: 132 bpm, makin ramai sampai berhenti mendadak di "sama aja"
  pola(19.6, 31.9, 132, [72, 76, 79, 84, 81, 79, 76, 74], BAS, 0.16); pad(65, 25.6, 6.3, 0.014, 0); timpani(25.62, 0.35);
  // 4) hangat: Nenek & kesadaran (76 bpm, A minor -> F)
  { const B = 60 / 76, ar = [57, 60, 64, 69, 64, 60]; for (let t = 32.9, k = 0; t < 44.6; t += B / 2, k++) petik(ar[k % 6] + (t > 38.2 ? -4 : 0), t, 0.09, 0.15); pad(57, 32.9, 5.3, 0.018, 0); pad(53, 38.2, 6.4, 0.018, 0); }
  // 5) groove kota: gaji, lembur, kopi (104 bpm, D minor, bas berjalan)
  { const B = 60 / 104, bas = [50, 50, 53, 55, 57, 55, 53, 48], mel = [74, 77, 81, 79, 77, 74, 72, 74]; for (let t = 44.7, k = 0; t < 63.5; t += B, k++) { pizz(bas[k % 8], t, 0.24, -0.2); if (k % 2) petik(mel[(k >> 1) % 8], t, 0.1, 0.3); } pad(62, 44.7, 18.9, 0.01, 0); }
  // 6) tegang naik (arpeggio makin cepat) -> BOOM di 750.000
  { let t = 63.6, dt = 0.2, k = 0; const ar = [62, 65, 69, 74, 77, 81]; while (t < 65.95) { petik(ar[k % 6] + 12 * Math.floor(k / 12), t, 0.12, 0.2); t += dt; dt = Math.max(0.07, dt * 0.93); k++; } timpani(66.0, 0.9); }
  // 7) hangat -> harapan (84 bpm, F mayor), naik saat menambal
  { const B = 60 / 84, ar = [65, 69, 72, 77, 72, 69]; for (let t = 67.8, k = 0; t < 79.2; t += B / 2, k++) petik(ar[k % 6] + (t > 73.2 ? 2 : 0), t, t > 73.2 ? 0.12 : 0.09, 0.15); pad(65, 67.8, 5.4, 0.018, 0); pad(67, 73.2, 6.0, 0.02, 0); }
  // 8) PENUH! akor mayor, lalu penutup jenaka (124 bpm) yang berhenti saat koin jatuh
  pad(72, 79.26, 1.0, 0.03, 0); timpani(79.26, 0.4);
  for (let t = 80.2, k = 0; t < 84.65; t += 60 / 124, k++) petik([72, 76, 79, 76, 74, 71, 72, 67][k % 8], t, 0.13, 0.2);
  // 9) kartu ajakan: riff ceria pendek + akor penutup
  for (let t = 85.95, k = 0; t < 87.9; t += 60 / 132, k++) petik([72, 76, 79, 84, 79, 76, 79, 84][k % 8], t, 0.15, 0.2); pad(72, 85.95, 2.4, 0.022, 0); timpani(87.95, 0.3);
}, 92);
S.buatKerumunan(DIR, "tawaDarto.wav", 1.6, 2, { f0: [150, 220], suku: [4, 6], marah: true, fade: 0.4 }, 93);

// ---------- isyarat SFX: [detik, sampel, volume, durasiMaks?] ----------
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
const langkah = (a, b, dt, v) => { for (let t = a; t < b; t += dt) e(t, "langkah1", v); };
// ambience
e(0, "burung", 0.2, 13.8); e(19.6, "burung", 0.18, 13.3); e(67.8, "burung", 0.15, 9.0); e(80.2, "krik", 0.35); e(82.0, "krik", 0.3); e(13.8, "krik", 0.25);
// 1-4 hook, lari, menuang, gentong kosong
e(0.0, "katrol", 0.45); e(0.25, "splash", 0.7); e(0.3, "gemericik", 0.5, 3.0); e(0.76, "pop", 0.55);
langkah(1.4, 3.05, 0.28, 0.45); e(3.25, "swish", 0.3);
for (const t of [4.2, 4.5, 4.8]) e(t, "tik", 0.6); e(6.06, "pop", 0.5); e(5.3, "boing", 0.35);
// 5-8 Pak RT
langkah(6.3, 6.95, 0.5, 0.3); e(8.65, "petok", 0.35); e(9.95, "tawaDarto", 0.35); e(12.94, "kilau", 0.4); e(13.3, "wus", 0.45); langkah(13.3, 13.8, 0.28, 0.45);
// 9-11 subuh
e(13.85, "kukuruyuk", 0.55); e(13.8, "gemericik", 0.4, 6.0); langkah(14.2, 17.9, 0.24, 0.45); e(15.8, "swish", 0.3); e(17.95, "napas", 0.55);
// 12-18 setengah, ember jumbo, pegal, sama aja
e(20.2, "byurKecil", 0.55); e(22.26, "pop", 0.5); e(24.36, "kling", 0.4); e(26.1, "tada", 0.45); e(26.2, "gemericik", 0.45, 1.1);
e(27.86, "krek", 0.6); e(28.9, "napas", 0.55); e(31.1, "byurKecil", 0.45); e(31.92, "scratch", 0.65); e(32.0, "wahwah", 0.5);
// 19-23 Nenek, bocor, sadar
langkah(32.9, 33.9, 0.6, 0.25); for (const t of [35.7, 36.4, 37.0]) e(t, "tik", 0.45); e(37.4, "dum", 0.6); e(39.18, "ding", 0.5); e(39.62, "plak", 0.55);
e(40.5, "gemericik", 0.55, 2.1); e(42.6, "angin", 0.5);
// 24-35 kehidupan nyata
e(44.6, "whoosh", 0.55); for (let i = 0; i < 6; i++) e(48.4 + i * 0.12, "srek", 0.35); e(48.36, "kaching", 0.4);
e(49.55, "ketik", 0.5); e(49.84, "pop", 0.4); e(50.82, "tingHP", 0.5); for (let i = 0; i < 4; i++) e(52.2 + i * 0.35, "srek", 0.25);
e(54.98, "srut", 0.55); e(56.74, "pop", 0.55); e(57.3, "seruput", 0.5); for (const t of [59.5, 59.85, 60.2]) { e(t - 0.08, "whoosh", 0.2); e(t, "buk", 0.55); }
e(60.45, "tingHP", 0.45); e(61.0, "turun", 0.45); e(62.7, "pop", 0.45); e(63.75, "tokCepat", 0.45); e(66.0, "boom", 0.8); e(66.05, "kaching", 0.5); for (const t of [66.8, 67.05, 67.3]) e(t, "pop", 0.45); e(67.55, "kaching", 0.55); e(67.56, "dum", 0.5);
// 36-42 tambal, penuh, penutup
e(69.5, "selotip", 0.45); for (const t of [73.8, 74.45]) { e(t - 0.2, "selotip", 0.35); e(t, "tuk", 0.6); } e(75.35, "selotip", 0.3); e(75.6, "tuk", 0.4); e(76.0, "tuk", 0.35);
e(77.5, "byurPanjang", 0.65); e(79.26, "ding", 0.55); e(79.3, "kling", 0.45);
e(82.68, "swish", 0.35); e(83.7, "srek", 0.5); for (const t of [84.75, 84.97, 85.19]) e(t, "cring", 0.6); e(86.05, "pop", 0.55); e(86.1, "kling", 0.4);

// ---------- campur ----------
const OUT_SFX = path.join(DIR, "sfx.wav"), inputs = [], filt = [];
EV.forEach(([t, n, v, d], i) => { inputs.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.3)}:d=0.3,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0,apad,atrim=0:${DUR}[out]`);
ff([...inputs, "-filter_complex", filt.join(";"), "-map", "[out]", OUT_SFX]);
const VO = path.join(__dirname, "ElevenLabs_2026-11-27T15_10_28_Senja_pvc_s50_sim75_v4.mp3"), OUT = path.join(__dirname, "audio-ember.m4a");
ff(["-i", VO, "-i", OUT_SFX, "-i", path.join(DIR, "musik.wav"), "-filter_complex",
  `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]volume=0.6[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=300[md];` +
  `[vo][1:a][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${DUR - 0.4}:d=0.4,alimiter=limit=0.9[out]`,
  "-map", "[out]", "-c:a", "aac", "-b:a", "192k", OUT]);
console.log("Selesai:", OUT, `(${EV.length} isyarat SFX)`);
