// AUDIO VASA -> sfx-vasa.m4a (63.48 dtk, sinkron dengan VO ElevenLabs_...Senja...mp3)
// SFX disintesis ffmpeg + musik & kerumunan disintesis (synth-audio-ep3.js) + whoosh rekaman asli. Dipakai: node rekam.js vasa
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "_sfx_vasa"); fs.mkdirSync(DIR, { recursive: true });
const DUR = 63.48;
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
const noise = (nama, warna, d, af) => ff(["-f", "lavfi", "-i", `anoisesrc=color=${warna}:d=${d}:a=0.6:r=44100`, "-af", af, path.join(DIR, nama + ".wav")]);

eval1("derit", "0.35*exp(-0.9*t)*sin(2*PI*(160+70*sin(2*PI*2.6*t))*t)*(0.6+0.4*sin(2*PI*21*t))", 2.0, "highpass=f=110,lowpass=f=1700");
eval1("dentang", "0.4*exp(-4*t)*(sin(2*PI*620*t)+0.6*sin(2*PI*1470*t)+0.3*sin(2*PI*2310*t))+0.3*exp(-40*t)*(random(0)*2-1)", 1.0);
eval1("ting", "0.3*exp(-4*t)*(sin(2*PI*2637*t)+0.5*sin(2*PI*3951*t))", 1.0);
eval1("langkah", "0.6*exp(-30*mod(t,0.16))*sin(2*PI*90*t)*(0.7+0.3*sin(2*PI*1.7*t))", 4.0, "lowpass=f=900");
eval1("plip", "0.4*exp(-30*t)*sin(2*PI*(1600-900*t)*t)", 0.25);
eval1("segel", "0.6*exp(-35*t)*(random(0)*2-1)+0.3*exp(-12*t)*sin(2*PI*240*t)", 0.5, "highpass=f=300");
eval1("duk", "0.9*exp(-14*t)*sin(2*PI*85*t)+0.4*exp(-40*t)*(random(0)*2-1)", 0.6, "lowpass=f=1500");
eval1("meriam", "0.95*exp(-3.5*t)*sin(2*PI*(55-25*t)*t)+0.55*exp(-6*t)*(random(0)*2-1)", 1.8, "lowpass=f=1400");
eval1("patah", "0.7*exp(-30*t)*(random(0)*2-1)+0.35*exp(-9*t)*(random(0)*2-1)*gt(t,0.05)", 0.8, "highpass=f=400");
eval1("blub", "0.3*exp(-12*mod(t,0.33))*sin(2*PI*(300+400*mod(t,0.33))*t)", 2.0, "lowpass=f=1200");
eval1("flip", "0.35*exp(-60*mod(t,0.09))*(random(0)*2-1)", 2.0, "highpass=f=1500");
eval1("derek", "0.25*sin(2*PI*70*t)*(0.7+0.3*sin(2*PI*9*t))+0.15*exp(-25*mod(t,0.4))*sin(2*PI*1800*t)", 2.0, "lowpass=f=2500");
noise("kibar", "pink", 2.4, "bandpass=f=1100:width_type=h:w=1500,tremolo=f=9:d=0.6,afade=t=in:d=0.3,afade=t=out:st=1.8:d=0.6,volume=0.8");
noise("angin", "pink", 2.0, "lowpass=f=1500,afade=t=in:d=0.6,afade=t=out:st=1.2:d=0.8,volume=1.6");
noise("sembur", "white", 3.0, "highpass=f=500,lowpass=f=5000,tremolo=f=7:d=0.4,afade=t=in:d=0.1,afade=t=out:st=2.2:d=0.8,volume=1.1");
noise("gema", "pink", 5.0, "lowpass=f=500,afade=t=in:d=1,afade=t=out:st=3.5:d=1.5,volume=0.35");
noise("ombak", "brown", 12, "lowpass=f=600,tremolo=f=0.2:d=0.6,volume=1.2");
const S = require("../synth-audio-ep3.js");
S.buatKerumunan(DIR, "sorak.wav", 3.0, 18, { f0: [170, 340], suku: [2, 3], marah: true, fade: 0.4 }, 31);
S.buatKerumunan(DIR, "whoa.wav", 1.2, 6, { f0: [110, 200], suku: [1.5, 2], marah: true, fade: 0.2 }, 32);
S.buatKerumunan(DIR, "terkesiap.wav", 1.6, 16, { f0: [180, 320], suku: [1.5, 2.2], marah: false, fade: 0.25 }, 33);
S.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const fanfarePatah = (t0) => { [60, 64, 67].forEach((m, i) => petik(m, t0 + i * 0.18, 0.12, 0)); pad(60, t0, 1.6, 0.1, 0); petik(66, t0 + 0.75, 0.13, 0); petik(61, t0 + 1.05, 0.12, 0.3); pad(61, t0 + 1.0, 1.6, 0.08, 0.2); };   // nada sumbang
  fanfarePatah(0.1);
  pad(48, 5.3, 11.3, 0.12, 0); pad(55, 5.3, 11.3, 0.08, 0.3); pad(64, 6.5, 10, 0.05, -0.3);              // 2 fanfare megah
  for (let t = 5.4, k = 0; t < 16.4; t += 0.5, k++) petik([60, 64, 67, 72, 67, 64, 65, 69][k % 8], t, 0.08, k % 2 ? 0.3 : -0.3);
  [5.4, 7.4, 9.4, 11.4, 13.4, 15.4].forEach((t) => timpani(t, 0.18));
  for (let t = 16.8, k = 0; t < 27.6; t += 0.25, k++) pizz([67, 71, 74, 71, 69, 72, 76, 72][k % 8], t, 0.08, k % 2 ? 0.3 : -0.3);   // 3 pizzicato lucu
  pad(43, 27.8, 6.5, 0.12, 0); pad(46, 28.6, 5.7, 0.07, 0.3);                                             // 4 menegang pelan
  for (let t = 28, k = 0; t < 34; t += 0.75, k++) pizz([55, 58][k % 2], t, 0.07, 0);
  for (let t = 34.3, k = 0; t < 44.6; t += Math.max(0.2, 0.5 - (t - 34.3) * 0.025), k++) timpani(t, 0.15 + (t - 34.3) * 0.01);   // 5 drum makin cepat
  pad(45, 34.3, 10.3, 0.12, 0); pad(52, 38.9, 5.7, 0.08, 0.3);
  // 6: musik berhenti, sunyi bawah air (44.7-51)
  pad(53, 51.2, 9, 0.1, 0); pad(57, 52, 8.2, 0.07, 0.3); pad(60, 53.4, 6.8, 0.05, -0.3);                 // 7 penuh harapan
  for (let t = 53.4, k = 0; t < 60.2; t += 0.6, k++) petik([72, 76, 79, 77, 76, 72][k % 6], t, 0.07, k % 2 ? 0.3 : -0.3);
  fanfarePatah(60.4);                                                                                      // sting Scene 1 (loop)
}, 5151);
const whoosh = path.join(__dirname, "..", "..", "musik", "sfx-whoosh-kamera-pendek.mp3");
const EV = [
  [0, "musik", 0.9], [0, "ombak", 0.35],
  [0.3, "derit", 0.55], [2.5, "WHOOSH", 0.45], [2.7, "derit", 0.65],                                     // 1
  [6.4, "dentang", 0.5], [7.4, "dentang", 0.45], [8.3, "dentang", 0.4], [9.4, "ting", 0.5], [12.7, "kibar", 0.6],   // 2
  [21.6, "langkah", 0.7], [22.6, "derit", 0.45], [23.9, "derit", 0.5], [25.0, "derit", 0.6], [25.5, "whoa", 0.7],   // 3
  [28.3, "plip", 0.6], [29.1, "plip", 0.5], [30.6, "segel", 0.6], [33.0, "duk", 0.95],                   // 4
  [34.3, "sorak", 0.8], [35.2, "meriam", 0.8], [35.7, "meriam", 0.7], [36.2, "meriam", 0.7],             // 5
  [38.9, "angin", 0.8], [41.3, "angin", 0.95], [42.0, "sembur", 0.8], [40.0, "derit", 0.5], [42.4, "derit", 0.7],
  [44.9, "terkesiap", 0.8], [45.2, "patah", 0.5], [46.5, "blub", 0.6],                                     // 6
  [51.2, "flip", 0.6], [53.4, "derek", 0.6], [55.4, "gema", 0.8], [60.4, "derit", 0.55], [60.2, "WHOOSH", 0.3],   // 7
];
const inputs = [], filt = [];
EV.forEach(([t, nama, vol], i) => { inputs.push("-i", nama === "WHOOSH" ? whoosh : path.join(DIR, nama + ".wav")); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${vol},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0,apad,atrim=0:${DUR},alimiter=limit=0.85[out]`);
const OUT = path.join(__dirname, "sfx-vasa.m4a");
ff([...inputs, "-filter_complex", filt.join(";"), "-map", "[out]", "-c:a", "aac", "-b:a", "160k", OUT]);
console.log("Selesai:", OUT, `(${EV.length} event)`);
