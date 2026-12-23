// AUDIO "PURA-PURA SAKIT BIAR NGGAK KERJA BAKTI" -> sfx-pura.m4a (32.8 dtk, sinkron VO berjeda). Dipakai: node rekam.js pura
// Musik komedi santai di rumah, makin riang saat Joni lari, BERHENTI mendadak (SCRATCH) saat Pak RT muncul dengan cangkul.
// Maks 1 TAWA di tengah (Joni "sembuh") + 1 TAWA-BESAR di akhir. Semua PELAN di bawah dialog.
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "_sfx_pura"); fs.mkdirSync(DIR, { recursive: true });
const DUR = 32.8;
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
const noise = (nama, warna, d, af) => ff(["-f", "lavfi", "-i", `anoisesrc=color=${warna}:d=${d}:a=0.6:r=44100`, "-af", af, path.join(DIR, nama + ".wav")]);

eval1("kentong", "0.6*sin(2*PI*520*t)*exp(-26*t)+0.35*sin(2*PI*790*t)*exp(-34*t)+0.2*(random(0)*2-1)*exp(-60*t)", 0.35, "lowpass=f=3000");
eval1("tok", "0.6*sin(2*PI*180*t)*exp(-40*t)+0.4*(random(0)*2-1)*exp(-70*t)+0.6*sin(2*PI*180*(t-0.16))*exp(-40*(t-0.16))*gt(t,0.16)+0.4*(random(0)*2-1)*exp(-70*(t-0.16))*gt(t,0.16)", 0.5, "lowpass=f=1800");
eval1("krik", "0.2*sin(2*PI*4300*t)*gt(sin(2*PI*28*t),0)*lt(mod(t,0.7),0.25)", 1.6, "highpass=f=2500");
eval1("ding", "0.5*sin(2*PI*1568*t)*exp(-3*t)+0.3*sin(2*PI*2349*t)*exp(-4*t)+0.2*sin(2*PI*3136*t)*exp(-5*t)", 1.3);
eval1("boing", "0.5*sin(2*PI*(180+260*exp(-4*t)*sin(2*PI*9*t))*t)*exp(-2.5*t)", 0.9, "lowpass=f=1800");
eval1("wus", "0.45*(random(0)*2-1)*sin(PI*t/0.45)*lt(t,0.45)", 0.45, "bandpass=f=1500:width_type=h:w=2200");
eval1("langkah", "0.5*(random(0)*2-1)*exp(-30*mod(t,0.11))", 1.45, "bandpass=f=700:width_type=h:w=900");
eval1("denting", "0.25*sin(2*PI*2900*mod(t,0.37))*exp(-18*mod(t,0.37))+0.2*sin(2*PI*3700*mod(t+0.17,0.53))*exp(-20*mod(t+0.17,0.53))", 2.6, "highpass=f=1500");
eval1("scratch", "0.6*sin(2*PI*(500+900*sin(2*PI*3*t))*t)*exp(-2*t)+0.3*(random(0)*2-1)*exp(-4*t)", 0.6, "bandpass=f=1200:width_type=h:w=1800");
eval1("boom", "0.9*sin(2*PI*(70-30*t)*t)*exp(-4*t)+0.5*(random(0)*2-1)*exp(-9*t)", 1.2, "lowpass=f=900");
eval1("wahwah", "0.5*sin(2*PI*(330-120*t)*t)*(0.6+0.4*sin(2*PI*6*t))*exp(-0.5*t)*lt(t,1.4)", 1.5, "lowpass=f=1600");
eval1("kipas", "0.1*(random(0)*2-1)*(0.7+0.3*sin(2*PI*18*t))", 19.6, "lowpass=f=600,highpass=f=80,afade=t=out:st=19.2:d=0.4");
eval1("cangkul", "0.7*(random(0)*2-1)*exp(-22*t)+0.5*sin(2*PI*140*t)*exp(-18*t)", 0.4, "lowpass=f=1500");
eval1("lompat", "0.5*(random(0)*2-1)*exp(-14*t)", 0.4, "lowpass=f=1200");
noise("burung", "white", 12, "bandpass=f=3800:width_type=h:w=600,tremolo=f=9:d=0.9,volume=0.25");
const S = require("../synth-audio-ep3.js");
S.buatKerumunan(DIR, "tawa.wav", 1.8, 10, { f0: [180, 360], suku: [3, 5], marah: true, fade: 0.4 }, 81);
S.buatKerumunan(DIR, "tawaBesar.wav", 2.6, 20, { f0: [170, 380], suku: [4, 6], marah: true, fade: 0.6 }, 82);
S.buatKerumunan(DIR, "ramai.wav", 2.5, 12, { f0: [180, 340], suku: [2, 3], marah: false, fade: 0.4 }, 83);
S.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz }) => {
  const mel = [67, 72, 71, 67, 69, 65, 67, 64];
  // santai di rumah (96 bpm) -> riang saat lari & pesta (150 bpm) -> berhenti 23.65 -> riff penutup
  [[0.0, 19.6, 96, 0.16], [19.7, 23.6, 150, 0.22]].forEach(([a, b, bpm, v]) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B, k++) { petik(mel[k % 8] + (a > 19 ? 5 : 0), t, v, 0.25); if (k % 2 === 0) pizz([48, 53, 55, 52][(k / 2) % 4] + (a > 19 ? 5 : 0), t, v * 1.6, -0.2); } });
  pad(60, 0, 19.6, 0.014, 0); pad(65, 19.7, 3.9, 0.016, 0.3);
  for (let t = 29.35, k = 0; t < 32.5; t += 60 / 124, k++) petik([72, 76, 79, 76][k % 4], t, 0.18, 0.2);
}, 87);
const EV = [
  [0, "musik", 0.45], [0, "kipas", 0.35], [0.02, "kentong", 0.55], [0.36, "kentong", 0.5], [1.3, "kentong", 0.55], [1.66, "kentong", 0.5], [1.25, "burung", 0.3],
  [4.42, "tok", 0.75], [10.55, "krik", 0.4], [14.85, "ding", 0.6], [18.5, "boing", 0.6], [18.7, "tawa", 0.4], [19.08, "lompat", 0.5],
  [19.68, "wus", 0.5], [19.7, "langkah", 0.55], [21.1, "denting", 0.45], [21.1, "ramai", 0.35], [21.1, "burung", 0.25],
  [23.65, "scratch", 0.7], [27.45, "boom", 0.75], [29.3, "wahwah", 0.55], [29.5, "tawaBesar", 0.6], [29.5, "denting", 0.35], [18.62, "wus", 0.35], [31.81, "cangkul", 0.6], [32.48, "cangkul", 0.6],
];
const inputs = [], filt = [];
EV.forEach(([t, nama, vol], i) => { inputs.push("-i", path.join(DIR, nama + ".wav")); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${vol},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0,apad,atrim=0:${DUR},afade=t=out:st=${DUR - 0.3}:d=0.3,alimiter=limit=0.85[out]`);
const OUT = path.join(__dirname, "sfx-pura.m4a");
ff([...inputs, "-filter_complex", filt.join(";"), "-map", "[out]", "-c:a", "aac", "-b:a", "160k", OUT]);
console.log("Selesai:", OUT, `(${EV.length} event)`);
