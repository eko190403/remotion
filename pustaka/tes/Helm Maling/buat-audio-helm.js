// AUDIO "HELM MALING" -> audio-helm.m4a (VO + SFX + BGM sintetis, 59,55 dtk). Jalankan: node buat-vo-jeda.js lalu node buat-audio-helm.js
// BGM: kejar-kejaran jenaka -> Darto jemawa -> kejar lagi -> tiap polisi tidur naik 2 semitone (penumpang makin banyak) -> tegang -> riser + HENING 34,9-35,42 -> "OJEK GRATIS" (kentongan khas)
//      -> kilas balik hangat -> brebet mogok, musik putus saat rem -> lucu ringan -> santai, nyaris tanpa musik saat punchline -> motor lewat (loop).
const { execFileSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR = 59.55; fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]), eval1 = (n, x, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${x}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, n + ".wav")]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } })], SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
// --- SFX baru ---
eval1("mbek", "0.55*sin(2*PI*430*t+2.5*sin(2*PI*5*t))*(0.55+0.45*sin(2*PI*23*t))*min(1,t*25)*exp(-2.2*t)+0.25*sin(2*PI*860*t+5*sin(2*PI*5*t))*(0.55+0.45*sin(2*PI*23*t))*min(1,t*25)*exp(-2.6*t)", 0.75, "bandpass=f=1000:width_type=o:w=2.2,volume=2.2");
eval1("brebet", "0.8*(random(0)*2-1)*gt(sin(2*PI*11*t+2.2*sin(2*PI*1.4*t)),0.25)*(1-0.35*t/1.9)+0.3*sin(2*PI*48*t)*gt(sin(2*PI*11*t+2.2*sin(2*PI*1.4*t)),0.25)", 1.9, "lowpass=f=900,volume=1.6");
[["boingA", 1.0], ["boingB", 1.12], ["boingC", 1.26], ["boingD", 1.41]].forEach(([n, k]) => ff(["-i", SAMPEL("boing"), "-af", `asetrate=44100*${k},aresample=44100`, path.join(DIR, n + ".wav")]));

// --- musik ---
require("../synth-audio-ep3.js").buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { petik(mel[k % mel.length] + n, t, v, 0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } }, jin = (a, b, bpm, mel, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) pizz(mel[k % mel.length], t, v, k % 2 ? 0.3 : -0.3); };
  const KEJAR = [72, 74, 76, 79, 76, 74, 72, 67], BKEJAR = [48, 43, 45, 43];
  pola(0, 6.25, 144, KEJAR, BKEJAR, 0.075); timpani(0.3, 0.7); timpani(5.25, 0.8);
  pola(6.3, 12.7, 112, [67, 71, 74, 71, 72, 76, 74, 71], [43, 50, 48, 43], 0.065); pad(55, 6.3, 6.3, 0.012, 0);
  pola(12.75, 15.0, 144, KEJAR, BKEJAR, 0.07); jin(15.05, 18.35, 120, [57, 60, 64, 62, 57, 59, 56, 57], 0.1); pad(57, 15.05, 3.3, 0.014, 0);
  pola(18.4, 23.0, 132, [72, 76, 79, 76], [48, 55], 0.065, 0); pola(23.05, 26.15, 136, [72, 76, 79, 76], [48, 55], 0.07, 2); pola(26.2, 29.55, 140, [72, 76, 79, 76], [48, 55], 0.075, 4); timpani(29.0, 0.5);
  jin(29.6, 32.35, 92, [45, 48, 51, 50, 45, 47, 44, 45], 0.12); pad(45, 29.6, 2.8, 0.02, 0);
  [0, 1, 2, 3, 4, 5].forEach((j) => pad(50 + j, 32.4 + j * 0.42, 0.5, 0.012 + j * 0.003, 0));   // naik pelan menuju hening
  timpani(35.42, 1.0); pola(35.45, 36.8, 150, [79, 84, 88, 84], [55, 48], 0.085);
  pad(60, 36.85, 6.3, 0.02, 0); pola(36.9, 43.2, 92, [76, 79, 81, 79, 76, 74, 72, 74], [48, 53, 55, 48], 0.05);
  jin(43.25, 45.2, 150, [45, 44, 45, 43, 45, 42], 0.1);
  pola(46.0, 48.55, 104, [67, 70, 72, 70], [43, 46], 0.05); pad(45, 48.6, 2.5, 0.022, 0); jin(48.6, 51.1, 84, [45, 44, 43, 42], 0.1);
  pola(51.2, 53.45, 100, [67, 65, 64, 62], [43, 38], 0.05); pad(48, 51.2, 2.3, 0.012, 0);
  pola(53.5, 57.7, 96, [72, 76, 79, 77, 76, 74, 72, 74], [48, 53, 55, 48], 0.055); pad(60, 53.5, 4.2, 0.015, 0);
}, 61);

// --- daftar SFX [detik, nama, volume, durasi?] ---
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
e(0.0, "whoosh", 0.45); e(0.05, "mesin", 0.3, 1.6); e(1.75, "lari", 0.22, 1.5); e(3.3, "lari", 0.2, 1.9); e(5.25, "plok", 0.5); e(5.3, "tuing2", 0.22);
e(7.95, "swish", 0.2); e(10.95, "ding", 0.15); e(12.75, "whoosh", 0.25); e(12.8, "mesin", 0.18, 2.2); e(17.25, "tuing1", 0.15);
e(19.5, "buk", 0.32); e(20.8, "lompat", 0.28); e(21.3, "boingA", 0.26);
e(23.83, "buk", 0.32); e(24.95, "lompat", 0.26); e(25.12, "lompat", 0.24); e(25.45, "boingB", 0.25); e(25.62, "boingB", 0.22);
e(26.95, "buk", 0.3); e(27.7, "lompat", 0.28); e(28.25, "lompat", 0.24); e(28.3, "boingC", 0.26); e(28.8, "boingD", 0.26); e(29.0, "mbek", 0.5);
e(30.75, "krik", 0.18, 0.8); e(31.95, "tegukLudah", 0.4);
e(32.4, "riser", 0.3, 2.45); e(35.36, "kentongKhas", 0.28); e(35.4, "boom", 0.14);
e(36.85, "rewind", 0.22, 0.6); e(39.9, "kling", 0.18); e(41.6, "lompat", 0.24); e(42.1, "boingA", 0.2);
e(43.3, "brebet", 0.4); e(45.2, "skid", 0.42); e(45.25, "buk", 0.35); e(45.3, "scratch", 0.25); e(45.65, "mbek", 0.45);
e(47.15, "swish", 0.2); e(47.95, "tegukLudah", 0.32); e(48.65, "jantung", 0.4); e(49.35, "jantung", 0.4);
e(51.6, "plok", 0.32); e(52.3, "wahwah", 0.3);
e(54.15, "seruput", 0.45, 1.0); e(56.6, "desis", 0.22, 1.2); e(56.75, "tuing3", 0.2);
e(58.75, "whoosh", 0.45); e(58.8, "mesin", 0.25, 0.8); e(59.0, "mbek", 0.3, 0.5);

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = []; EV.forEach(([t, n, v, d], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.15)}:d=0.15,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); }); filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur: musik mati saat hening sebelum twist & saat rem; musik turun saat punchline akhir
ff(["-i", path.join(__dirname, "vo-helm.m4a"), "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]volume=0.45,volume=0:enable='between(t,34.9,35.4)+between(t,45.25,45.95)',volume=0.35:enable='between(t,57.7,58.75)'[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=300[md];[vo][1:a][md]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.9[out]`, "-map", "[out]", "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-helm.m4a")]);
console.log("Selesai", EV.length, "SFX");
