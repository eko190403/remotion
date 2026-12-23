// AUDIO KUDIS -> sfx-kudis.m4a (70.69 dtk, sinkron dengan VO "ElevenLabs_...Senandika...mp3")
// SFX disintesis ffmpeg + musik (nada misterius, drone suram, cello sedih, detektif pizzicato, ceria, ironis) dari synth-audio-ep3.js. Dipakai: node rekam.js kudis
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "_sfx_kudis"); fs.mkdirSync(DIR, { recursive: true });
const DUR = 70.69;
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
const noise = (nama, warna, d, af) => ff(["-f", "lavfi", "-i", `anoisesrc=color=${warna}:d=${d}:a=0.6:r=44100`, "-af", af, path.join(DIR, nama + ".wav")]);

eval1("kulkas", "0.18*sin(2*PI*58*t)+0.08*sin(2*PI*116*t)+0.03*sin(2*PI*174*t)", 5.0, "afade=t=in:d=0.4,afade=t=out:st=4.4:d=0.6");
eval1("derit", "0.35*exp(-0.9*t)*sin(2*PI*(160+70*sin(2*PI*2.6*t))*t)*(0.6+0.4*sin(2*PI*21*t))", 2.0, "highpass=f=110,lowpass=f=1700");
eval1("batuk", "0.5*(random(0)*2-1)*(exp(-14*t)+0.7*exp(-14*abs(t-0.32))*gt(t,0.3))*(0.6+0.4*sin(2*PI*140*t))", 0.8, "bandpass=f=700:width_type=h:w=900");
eval1("napas", "0.3*(random(0)*2-1)*pow(sin(PI*mod(t,1.8)/1.8),2)", 3.6, "bandpass=f=900:width_type=h:w=1200");
eval1("lonceng", "0.35*exp(-1.2*t)*(sin(2*PI*880*t)+0.5*sin(2*PI*2210*t)+0.3*sin(2*PI*3300*t))", 3.0);
eval1("pintu", "0.4*sin(2*PI*(70+50*t)*t)*(0.55+0.45*sin(2*PI*11*t))*(1-exp(-5*t))*exp(-0.6*t)", 1.6, "lowpass=f=1600");
eval1("tak", "0.6*exp(-60*t)*sin(2*PI*1900*t)+0.4*exp(-40*t)*sin(2*PI*3100*t)+0.2*exp(-90*t)*(random(0)*2-1)", 0.25);
eval1("tik", "0.5*exp(-80*mod(t,0.5))*sin(2*PI*2400*t)*(0.6+0.4*lt(mod(t,1),0.5))", 1.4);
eval1("ting", "0.35*exp(-2.5*t)*(sin(2*PI*1568*t)+0.6*sin(2*PI*2349*t)+0.4*sin(2*PI*3136*t))", 2.2);
eval1("pop", "0.35*exp(-38*t)*sin(2*PI*(900-500*t)*t)", 0.2);
eval1("plak", "0.6*exp(-40*t)*(random(0)*2-1)+0.4*exp(-25*t)*sin(2*PI*160*t)", 0.4, "lowpass=f=3000");
eval1("menguap", "0.35*sin(2*PI*(180-60*t+20*sin(2*PI*3*t))*t)*sin(PI*t/1.6)", 1.6, "lowpass=f=1500");
eval1("flip", "0.35*exp(-60*mod(t,0.09))*(random(0)*2-1)", 1.9, "highpass=f=1500");
eval1("duk", "1.0*exp(-12*t)*sin(2*PI*72*t)+0.5*exp(-45*t)*(random(0)*2-1)", 0.8, "lowpass=f=1500");
noise("ombak", "brown", 15, "lowpass=f=500,tremolo=f=0.2:d=0.6,volume=1.0");
noise("angin", "pink", 11, "lowpass=f=1100,tremolo=f=0.4:d=0.5,afade=t=in:d=1,afade=t=out:st=9.5:d=1.5,volume=0.9");
noise("whoosh", "pink", 0.9, "highpass=f=300,lowpass=f=3000,afade=t=in:d=0.5,afade=t=out:st=0.5:d=0.4,volume=1.4");
noise("kertas", "white", 0.7, "highpass=f=2500,tremolo=f=16:d=0.7,afade=t=in:d=0.1,afade=t=out:st=0.4:d=0.3,volume=0.5");
const S = require("../synth-audio-ep3.js");
S.buatKerumunan(DIR, "sorak.wav", 1.4, 4, { f0: [140, 240], suku: [3, 4], marah: true, fade: 0.3 }, 61);
S.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani, detak }) => {
  const misteri = (t0) => { petik(74, t0, 0.12, 0); petik(73, t0 + 0.5, 0.1, 0.2); petik(70, t0 + 1.1, 0.1, -0.2); pad(50, t0, 4.2, 0.07, 0); pad(57, t0 + 0.4, 3.8, 0.04, 0.3); };
  misteri(0.1);
  pad(38, 4.95, 14.4, 0.11, 0); pad(45, 5.4, 13.9, 0.06, 0.3); pad(41, 9, 10.3, 0.05, -0.3);              // 2-3 drone suram
  [62, 60, 58, 57, 55, 57, 58, 53].forEach((m, k) => pad(m - 12, 19.5 + k * 1.35, 1.6, 0.075, 0));           // 4 "cello" sedih
  pad(38, 19.5, 11, 0.06, 0);
  for (let t = 30.8, k = 0; t < 46.9; t += 0.5, k++) { pizz([57, 60, 64, 62, 60, 64, 65, 64][k % 8], t, 0.07, k % 2 ? 0.3 : -0.3); if (k % 2 === 0) pizz(45, t, 0.07, 0); }   // 5 detektif pizzicato
  // 6 musik berhenti saat menebak (46.96-48.37), lalu meledak ceria
  [72, 76, 79, 84].forEach((m, k) => petik(m, 48.37 + k * 0.07, 0.11, 0)); pad(60, 48.37, 4, 0.08, 0); pad(64, 48.4, 4, 0.06, 0.3); pad(67, 48.45, 4, 0.05, -0.3);
  for (let t = 48.9, k = 0; t < 52.5; t += 0.25, k++) petik([72, 76, 79, 76, 74, 77, 81, 77][k % 8], t, 0.06, k % 2 ? 0.3 : -0.3);
  for (let t = 48.6; t < 52.5; t += 0.5) timpani(t, 0.08);
  for (let t = 52.8, k = 0; t < 64.2; t += 0.36, k++) { pizz([67, 71, 74, 71, 69, 72, 76, 72][k % 8], t, 0.065, k % 2 ? 0.3 : -0.3); if (k % 2 === 0) pizz(43 + (k % 4 ? 0 : 5), t, 0.07, 0); }   // 7 ironis
  misteri(64.3); misteri(68.0);                                                                            // 8 nada misterius (loop)
}, 1795);
const EV = [
  [0, "musik", 0.95], [0, "kulkas", 0.6], [2.85, "whoosh", 0.7], [4.85, "whoosh", 0.6],
  [5.0, "ombak", 0.35], [5.4, "derit", 0.5], [7.4, "batuk", 0.35], [9.6, "derit", 0.45], [11.2, "batuk", 0.3], [13.0, "derit", 0.4],
  [15.4, "napas", 0.6], [17.0, "derit", 0.4],
  [19.3, "angin", 0.7], [19.3, "ombak", 0.4], [21.6, "lonceng", 0.35], ...Array.from({ length: 11 }, (_, k) => [26.14 + k * 0.17, "pop", 0.35]), [28.6, "lonceng", 0.3],
  [30.6, "pintu", 0.6], [33.4, "kertas", 0.5], [34.6, "kertas", 0.45], ...Array.from({ length: 6 }, (_, k) => [38.3 + k * 0.29, "tak", 0.7]),
  ...[40.51, 41.76, 42.58, 43.52, 44.37, 45.55].map((t) => [t, "pop", 0.55]), [46.96, "tik", 0.8], [48.37, "ting", 0.9], [48.5, "sorak", 0.45], [50.0, "sorak", 0.35],
  [52.6, "whoosh", 0.5], [54.0, "ombak", 0.25], [58.05, "whoosh", 0.45], [59.2, "menguap", 0.6], ...[59.6, 60.6, 61.5, 62.4, 63.1].map((t) => [t, "plak", 0.5]), [62.0, "flip", 0.6], [63.5, "duk", 0.8],
  [64.2, "whoosh", 0.5], [64.3, "kulkas", 0.55], [64.6, "ting", 0.35], [68.0, "kulkas", 0.4],
];
const inputs = [], filt = [];
EV.forEach(([t, nama, vol], i) => { inputs.push("-i", path.join(DIR, nama + ".wav")); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${vol},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0,apad,atrim=0:${DUR},alimiter=limit=0.85[out]`);
const OUT = path.join(__dirname, "sfx-kudis.m4a");
ff([...inputs, "-filter_complex", filt.join(";"), "-map", "[out]", "-c:a", "aac", "-b:a", "160k", OUT]);
console.log("Selesai:", OUT, `(${EV.length} event)`);
