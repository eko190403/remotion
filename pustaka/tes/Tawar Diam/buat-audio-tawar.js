// AUDIO "TAWAR DIAM" v2 -> audio-tawar.m4a (VO berjeda + SFX + BGM sintetis, 101,2 dtk). Jalankan: node buat-audio-tawar.js
// BGM: hook penasaran -> jenaka pasar -> warung santai -> SIASAT: musik hilang, tinggal detak & dengung (hening = inti cerita) -> sting "Aduh"
//      -> deal jenaka -> PENJELASAN: hangat, pelan, lembut -> twist: detak cepat -> scratch saat Joni meledak -> wah-wah -> penutup hangat-jenaka.
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "_sfx"), EMBER = path.join(__dirname, "..", "Ember Bocor", "_sfx"), PURA = path.join(__dirname, "..", "Pura-Pura Sakit Biar Nggak Kerja Bakti");
fs.mkdirSync(DIR, { recursive: true });
const DUR = 101.2;
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
eval1("detak", "0.5*sin(2*PI*2200*t)*exp(-90*mod(t,1))*lt(mod(t,1),0.05)+0.35*sin(2*PI*1600*(t-0.5))*exp(-90*mod(t-0.5,1))*lt(mod(t-0.5,1),0.05)*gt(t,0.5)", 3.2, "highpass=f=800");
eval1("detakCepat", "0.5*sin(2*PI*2300*t)*exp(-90*mod(t,0.5))*lt(mod(t,0.5),0.04)", 2.4, "highpass=f=800");
eval1("dengung", "0.12*sin(2*PI*55*t)+0.08*sin(2*PI*82.5*t)*(0.6+0.4*sin(2*PI*0.5*t))", 18, "lowpass=f=400,afade=t=in:d=2,afade=t=out:st=16.5:d=1.5");
eval1("coret", "0.5*(random(0)*2-1)*sin(PI*t/0.22)", 0.22, "bandpass=f=3000:width_type=h:w=2500");
eval1("dundun", "0.6*sin(2*PI*110*t)*exp(-6*t)*lt(t,0.3)+0.6*sin(2*PI*82*(t-0.35))*exp(-4*(t-0.35))*gt(t,0.35)", 1.2, "lowpass=f=600");
eval1("kilau", "0.4*sin(2*PI*2637*t)*exp(-6*t)+0.3*sin(2*PI*3951*(t-0.06))*exp(-8*(t-0.06))*gt(t,0.06)", 0.7);
eval1("tegukLudah", "0.5*sin(2*PI*(300-200*t/0.15)*t)*exp(-25*t)", 0.2, "lowpass=f=1200");
const SAMPEL = (n) => { for (const d of [DIR, EMBER, path.join(PURA, "_sfx_v2"), path.join(PURA, "_sfx_pura")]) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const S = require("../synth-audio-ep3.js");
S.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { petik(mel[k % mel.length], t, v, 0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length], t, v * 1.7, -0.2); } };
  pola(0, 10.9, 104, [72, 76, 79, 76, 74, 71, 72, 67], [48, 55, 53, 55], 0.08);                                  // hook: penasaran-jenaka
  pola(10.9, 26.1, 112, [72, 76, 79, 76, 74, 71, 72, 67], [48, 55, 53, 55], 0.09);                               // Joni menawar
  pola(26.4, 37.3, 92, [69, 72, 76, 72, 74, 71, 69, 67], [45, 52, 50, 52], 0.08); pad(57, 26.4, 10.9, 0.012, 0);   // warung santai
  timpani(52.2, 0.6); pad(48, 52.2, 1.4, 0.03, 0);                                                                // sting "Aduh… enam puluh"
  for (let t = 55.5, k = 0; t < 60.3; t += 60 / 120, k++) petik([72, 76, 79, 84][k % 4], t, 0.12, 0.2);           // deal jenaka
  { const B = 60 / 72, ar = [65, 69, 72, 77, 72, 69]; for (let t = 60.8, k = 0; t < 84.4; t += B / 2, k++) petik(ar[k % 6], t, 0.075, 0.18); pad(65, 60.8, 23.6, 0.018, 0); }   // penjelasan hangat
  { const B = 60 / 96; for (let t = 91.4, k = 0; t < 101; t += B, k++) petik([72, 76, 79, 76, 74, 71, 72, 67][k % 8], t, 0.1, 0.22); pad(60, 91.4, 9.6, 0.012, 0); }      // penutup hangat-jenaka
}, 95);
if (!fs.existsSync(path.join(DIR, "pasar.wav"))) S.buatKerumunan(DIR, "pasar.wav", 6, 10, { f0: [160, 320], suku: [2, 4], marah: false, fade: 0.5 }, 96);
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
for (const [a, b, v] of [[0, 26.1, 0.08], [37.7, 55.3, 0.03], [55.3, 60.4, 0.07], [83.7, 101.2, 0.06]]) for (let t = a; t < b; t += 5.5) e(t, "pasar", v, Math.min(6, b - t));
// hook
e(0.0, "whoosh", 0.4); e(1.45, "kilau", 0.5); e(2.78, "pop", 0.35); e(5.24, "pop", 0.35); e(9.0, "dundun", 0.5);
// Joni menawar
e(14.95, "kilau", 0.3); e(24.42, "coret", 0.55); e(24.5, "wahwah", 0.35);
// transisi (dip to black)
for (const b of [26.25, 37.55, 60.55, 83.65]) e(b - 0.25, "whoosh", 0.3);
// warung
e(28.5, "seruput", 0.4); e(35.9, "krik", 0.4);
// siasat: dengung + detak di tiap hening
e(37.7, "dengung", 0.4); e(40.6, "detak", 0.55); e(46.1, "detak", 0.5); e(49.46, "detak", 0.6); e(50.4, "tegukLudah", 0.5);
e(45.2, "coret", 0.5); e(48.6, "coret", 0.5); e(52.94, "coret", 0.55); e(55.8, "kaching", 0.5); 
// penjelasan
e(76.75, "tawaDarto", 0.45, 1.5); e(76.9, "tawa", 0.4, 1.4); e(80.4, "seruput", 0.3);   // tawa kecil Pak Darto & Joni setelah "jangan cemberut", selesai sebelum kalimat pesan
// twist
e(85.72, "detakCepat", 0.6); e(87.0, "tegukLudah", 0.5); e(87.72, "scratch", 0.6); e(89.75, "plak", 0.5); e(90.4, "wahwah", 0.45);
// penutup
e(97.05, "pop", 0.5);
const OUT_SFX = path.join(DIR, "sfx.wav"), inputs = [], filt = [];
EV.forEach(([t, n, v, d], i) => { inputs.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.3)}:d=0.3,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`);
ff([...inputs, "-filter_complex", filt.join(";"), "-map", "[out]", "-t", String(DUR), OUT_SFX]);
const VO = path.join(__dirname, "vo-tawar-jeda.wav"), OUT = path.join(__dirname, "audio-tawar.m4a");
ff(["-i", VO, "-i", OUT_SFX, "-i", path.join(DIR, "musik.wav"), "-filter_complex",
  `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=300[md];` +
  `[vo][1:a][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${DUR - 0.5}:d=0.5,alimiter=limit=0.9[out]`, "-map", "[out]", "-c:a", "aac", "-b:a", "192k", OUT]);
console.log("Selesai:", OUT, `(${EV.length} isyarat SFX)`);
