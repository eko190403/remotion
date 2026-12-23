// AUDIO "SANDAL MASJID" v4 -> audio-sandal.m4a (VO v4 tempo asli + SFX + BGM sintetis, 99,8 dtk, waktu = waktu vo-sandal.m4a). Jalankan: node "Sandal Masjid/buat-audio-sandal.js"
// BGM per babak (ikut mood naskah v3): hook tegang-lucu -> sedih (Joni) -> tegang (maling menaruh lagi) -> ceria (beli baru) -> 3 Jumat makin minor
//   -> panas kocak (Darto meremehkan) -> muram -> SUNYI (sandal putus) -> TING! -> licik (siasat + tawa Darto) -> mengendap (maling) -> kabur
//   -> naik ceria (drone, punya Joni) -> BERHENTI (Lho…) -> berpikir hangat (kepala maling, label) -> hangat (toko/gudang) -> ramai -> tersendat
//   -> licik (maling paham pola) -> penutup jenaka (sandal belang) -> ajakan.
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "_sfx"), EMBER = path.join(__dirname, "..", "Ember Bocor", "_sfx"), PURA = path.join(__dirname, "..", "Pura-Pura Sakit Biar Nggak Kerja Bakti");
fs.mkdirSync(DIR, { recursive: true });
const DUR = 99.8;
// v4: semua waktu di bawah ditulis dalam waktu v3, lalu dipetakan ke VO v4 (tempo asli) lewat jangkar awal shot [v3, v4]
const JK = [[0, 0], [1.4, 1.4], [2.8, 3.3], [8.5, 3.3], [10.7, 5.4], [13.7, 9.0], [14.3, 9.6], [15.8, 12.2], [17.2, 14.2], [18.4, 15.9], [21.3, 19.3], [23, 20.7], [25.5, 22.8], [27.3, 24.5], [29.3, 26.8], [31.7, 28.4], [32.2, 28.9], [34.5, 31.7], [35.3, 32.4],
  [37.8, 35.5], [39.3, 36.7], [41.1, 38.3], [43.7, 41.6], [46.4, 43.5], [47.7, 45.1], [50.0, 47.9], [52.1, 49.0], [53.9, 50.9], [55.8, 52.4], [57.5, 54.2], [60.4, 57.3], [62.8, 60.9], [65.0, 63.5], [65.9, 64.6], [69.5, 67.9], [70.8, 69.6], [72.2, 71.3], [74.1, 73.6], [75.5, 73.6],
  [80.0, 76.9], [82.8, 78.3], [85.0, 79.6], [88.2, 81.3], [91.1, 82.8], [93.9, 84.3], [94.8, 85.5], [96.5, 89.2], [100.0, 93.9], [101.9, 95.3], [103.1, 96.3], [107.2, 99.8]];
const M = (t) => { for (let i = 1; i < JK.length; i++) { const [a0, b0] = JK[i - 1], [a1, b1] = JK[i]; if (t <= a1) return a1 === a0 ? b1 : b0 + (t - a0) * (b1 - b0) / (a1 - a0); } return t - 107.2 + 99.8; };
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
const noise = (nama, warna, d, af) => ff(["-f", "lavfi", "-i", `anoisesrc=color=${warna}:d=${d}:a=0.6:r=44100`, "-af", af, path.join(DIR, nama + ".wav")]);

// ---------- SFX sintetis ----------
eval1("rewind", "0.35*sin(2*PI*(2400-1800*t/0.7)*t)*(0.6+0.4*sin(2*PI*38*t))+0.15*(random(0)*2-1)", 0.7, "bandpass=f=1800:width_type=h:w=2400,afade=t=out:st=0.5:d=0.2");
eval1("tuing1", "0.4*sin(2*PI*(820-380*t)*t)*exp(-2.2*t)", 0.9);
eval1("tuing2", "0.4*sin(2*PI*(700-360*t)*t)*exp(-2.0*t)", 1.0);
eval1("tuing3", "0.35*(sin(2*PI*(600-330*t)*t)+0.6*sin(2*PI*(636-350*t)*t))*exp(-1.6*t)", 1.3);
noise("kresek", "white", 0.8, "bandpass=f=3800:width_type=h:w=3000,tremolo=f=23:d=0.85,afade=t=in:d=0.05,afade=t=out:st=0.5:d=0.3,volume=0.45");
eval1("deng", "0.5*sin(2*PI*196*t)*exp(-3*t)+0.35*sin(2*PI*233*t)*exp(-3*t)+0.25*sin(2*PI*277*t)*exp(-3*t)", 1.2);
eval1("ting", "0.4*sin(2*PI*2093*t)*exp(-4*t)+0.25*sin(2*PI*3136*t)*exp(-5*t)+0.15*sin(2*PI*4186*t)*exp(-6*t)", 1.0);
// baru v3: koin "cring", koin pecah, detak stopwatch, whoosh masuk kepala, hentak kaki
eval1("cring", "0.35*sin(2*PI*2637*t)*exp(-5*t)+0.3*sin(2*PI*3520*t)*exp(-6*t)+0.2*sin(2*PI*5274*t)*exp(-8*t)+0.25*sin(2*PI*2637*(t-0.09))*exp(-5*(t-0.09))*gte(t,0.09)", 1.0);
eval1("pecah", "(0.5*(random(0)*2-1)*exp(-14*t)+0.3*sin(2*PI*1500*t)*exp(-9*t)+0.25*sin(2*PI*900*(t-0.12))*exp(-8*(t-0.12))*gte(t,0.12))", 0.8, "highpass=f=400");
eval1("detak", "0.5*sin(2*PI*1800*t)*exp(-120*t)+0.3*(random(0)*2-1)*exp(-200*t)", 0.08);
noise("masukKepala", "pink", 0.9, "bandpass=f=900:width_type=h:w=1200,vibrato=f=6:d=0.4,afade=t=in:d=0.5,afade=t=out:st=0.7:d=0.2,volume=0.9");
eval1("hentak", "0.6*sin(2*PI*70*t)*exp(-14*t)+0.3*(random(0)*2-1)*exp(-40*t)", 0.4, "lowpass=f=900");

const SAMPEL = (n) => { for (const d of [DIR, EMBER, path.join(PURA, "_sfx_v2"), path.join(PURA, "_sfx_pura")]) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };

// ---------- BGM ----------
const S = require("../synth-audio-ep3.js");
S.buatMusik(DIR, "musik.wav", DUR, (alat) => {
  const pad = (n, t, d, v, p) => alat.pad(n, M(t), Math.max(0.2, M(t + d) - M(t)), v, p), petik = (m, t, v, p) => alat.petik(m, M(t), v, p), pizz = (m, t, v, p) => alat.pizz(m, M(t), v, p), timpani = (t, v) => alat.timpani(M(t), v);
  const pola = (a, b, bpm, mel, bas, v, naik, lewati) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (lewati && lewati(k)) continue; petik(mel[k % mel.length] + (naik || 0), t, v, 0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length] + (naik || 0), t, v * 1.7, -0.2); } };
  const endap = (a, b, v) => { const B = 60 / 96, bas = [40, 43, 45, 46, 45, 43]; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { pizz(bas[k % 6], t, v, -0.1); if (k % 4 === 3) petik(83, t + B / 2, v * 0.22, 0.4); } pad(40, a, b - a, 0.012, 0); };
  const licik = (a, b, v) => { const B = 60 / 112, mel = [74, 0, 78, 81, 0, 79, 76, 0], bas = [50, 57, 50, 55]; for (let t = a, k = 0; t < b - 0.05; t += B / 2, k++) { if (mel[k % 8]) pizz(mel[k % 8], t, v, 0.25); if (k % 2 === 0) pizz(bas[(k / 2) % 4], t, v * 1.7, -0.25); } pad(62, a, b - a, 0.008, 0); };
  const MEL = [72, 76, 79, 76, 77, 74, 72, 67], BAS = [48, 53, 55, 52];
  // alas kontinu (referensi: musik latar tidak pernah putus) — kecuali jeda dramatis "Lho…" (v3 62.8–63.5)
  [[0, 62.7], [63.6, 107.2]].forEach(([a, b]) => { pad(48, a, b - a, 0.016, -0.3); pad(55, a, b - a, 0.012, 0.3); });
  // HOOK: tegang-lucu (0-2.8) -> ceria ringan Pak Darto (2.8-6.4) -> sedih Joni (6.4-8.5) -> tegang maling (8.5-13.7)
  endap(0.0, 2.8, 0.22);
  endap(8.5, 13.6, 0.26); timpani(13.2, 0.4);
  // ceria beli sandal baru -> tiga Jumat makin minor
  pola(14.3, 15.8, 120, MEL, BAS, 0.14);
  pola(15.8, 17.2, 112, [72, 75, 79, 75, 77, 74, 72, 67], [48, 53, 55, 51], 0.12, -1);
  pola(17.2, 18.4, 104, [72, 75, 78, 75, 74, 71, 70, 67], [48, 51, 54, 51], 0.12, -2);
  { const B = 60 / 66, ar = [55, 58, 62, 58]; for (let t = 18.4, k = 0; t < 21.2; t += B / 2, k++) petik(ar[k % 4], t, 0.08, 0.1); pad(55, 18.4, 2.9, 0.018, 0); }
  // jalan panas + Darto meremehkan: pizz cepat kocak
  { const B = 60 / 150; for (let t = 21.3, k = 0; t < 25.4; t += B, k++) pizz([55, 59, 62, 59][k % 4], t, 0.17, k % 2 ? 0.3 : -0.3); }
  // muram -> SUNYI (sandal putus, kilas)
  { const B = 60 / 70, ar = [57, 60, 64, 60]; for (let t = 25.5, k = 0; t < 27.2; t += B / 2, k++) petik(ar[k % 4], t, 0.08, 0.1); pad(57, 25.5, 1.8, 0.016, 0); pad(45, 27.3, 4.4, 0.006, 0); }
  // TING! -> licik (siasat, tawa Darto, "kita lihat nanti")
  timpani(31.7, 0.25); { let t = 31.72; for (const m of [74, 78, 81, 86]) { petik(m, t, 0.13, 0.2); t += 0.07; } }
  licik(32.3, 47.6, 0.13);
  // mengendap (maling) -> deng "kok cuma sebelah" -> kabur
  endap(47.7, 55.7, 0.28); timpani(53.0, 0.45);
  pola(55.8, 57.4, 150, [76, 79, 83, 79, 81, 78, 76, 71], [52, 55, 57, 54], 0.13);
  // drone: ceria naik -> "punya Joni" -> BERHENTI (Lho…)
  pola(57.5, 61.7, 116, MEL, BAS, 0.12); pad(60, 57.5, 4.3, 0.014, 0); { let t = 61.8; for (const m of [72, 76, 79, 84]) { petik(m, t, 0.14, 0.2); t += 0.08; } } pad(72, 61.8, 1.0, 0.02, 0);
  // kepala maling: berpikir (marimba lembut D mayor 92) -> hangat toko & gudang (F mayor 84)
  { const B = 60 / 92, ar = [62, 66, 69, 74, 69, 66]; for (let t = 65.9, k = 0; t < 75.4; t += B / 2, k++) petik(ar[k % 6], t, 0.09, 0.15); pad(62, 65.9, 9.5, 0.014, 0); }
  { const B = 60 / 84, ar = [65, 69, 72, 77, 72, 69]; for (let t = 75.5, k = 0; t < 82.7; t += B / 2, k++) petik(ar[k % 6] + (t > 80.0 ? 2 : 0), t, 0.1, 0.15); pad(65, 75.5, 4.5, 0.018, 0); pad(67, 80.0, 2.8, 0.02, 0); timpani(81.7, 0.25); }
  // ramai sekampung -> tersendat (semua ikut) -> licik (maling paham pola)
  pola(82.8, 85.0, 124, MEL, BAS, 0.13); pad(60, 82.8, 2.2, 0.012, 0);
  pola(85.0, 88.1, 112, MEL, BAS, 0.12, 0, (k) => k % 3 === 2 || k % 5 === 4);
  licik(88.2, 96.4, 0.13); timpani(91.6, 0.3);
  // penutup jenaka (sandal belang) -> ajakan
  pola(96.5, 101.8, 108, [72, 74, 76, 74, 72, 71, 72, 67], BAS, 0.12);
  for (let t = 103.1, k = 0; t < 106.7; t += 60 / 132, k++) petik([72, 76, 79, 84, 79, 76, 79, 84][k % 8], t, 0.13, 0.2); pad(72, 103.1, 4.0, 0.02, 0); timpani(106.8, 0.3);
}, 211);
S.buatKerumunan(DIR, "ramaiWarga.wav", 3.0, 4, { f0: [130, 240], suku: [4, 7], fade: 0.5 }, 212);

// ---------- isyarat SFX: [detik, sampel, volume, durasiMaks?] ----------
const EV = [], e = (t, n, v, d) => EV.push([+M(t).toFixed(3), n, v, d && Math.max(0.3, M(t + d) - M(t))]);
const langkah = (a, b, dt, v, n) => { for (let t = a; t < b; t += dt) e(t, n || "langkah1", v); };
// ambience
e(0, "burung", 0.15, 8.5); e(14.3, "burung", 0.15, 7.0); e(21.3, "burung", 0.12, 4.2); e(32.2, "burung", 0.14, 15.4); e(57.5, "burung", 0.14, 5.3); e(85.0, "burung", 0.12, 3.2); e(96.5, "burung", 0.14, 6.6);
// hook
e(0.1, "skid", 0.45); e(0.95, "pop", 0.4); e(1.6, "boing", 0.32); e(11.1, "srek", 0.3); e(13.2, "deng", 0.55); e(13.0, "tuk", 0.45);
// montase
e(13.7, "rewind", 0.55); e(14.6, "kilau", 0.45); e(16.1, "pop", 0.5); e(16.15, "tuing1", 0.45); e(17.5, "tuing2", 0.5); e(17.6, "hentak", 0.7); e(17.85, "hentak", 0.6); e(19.25, "tuing3", 0.5);
// jalan panas, Darto meremehkan
e(21.3, "desis", 0.35); langkah(21.35, 23.0, 0.21, 0.35); e(24.6, "tawa", 0.3, 0.9);
// pengamatan
e(27.3, "angin", 0.3); e(29.4, "krik", 0.35); e(30.6, "krik", 0.3); e(31.7, "ting", 0.6); e(31.75, "kling", 0.35);
// siasat
e(34.5, "wus", 0.4); e(36.55, "tuk", 0.5); langkah(37.9, 39.3, 0.5, 0.25); e(40.0, "tuk", 0.45);
e(41.1, "tawa", 0.45, 1.8); e(46.9, "kling", 0.35);
// maling
langkah(47.8, 50.0, 0.75, 0.18); e(51.4, "kilau", 0.35); e(52.6, "srek", 0.3); e(53.0, "deng", 0.55); e(53.05, "boing", 0.25);
for (let i = 0; i < 5; i++) e(53.95 + i * 0.22, "srek", 0.3); e(55.85, "tuk", 0.5); e(56.4, "swish", 0.4); e(56.8, "whoosh", 0.45); langkah(56.85, 57.5, 0.18, 0.4);
// bukti (drone) -> Lho
e(57.5, "wus", 0.4); e(61.8, "kling", 0.5); e(62.8, "scratch", 0.6); e(62.9, "dum", 0.45);
// kepala maling (label)
e(65.0, "masukKepala", 0.6); e(65.85, "pop", 0.35); e(66.1, "kling", 0.3);
e(69.5, "cring", 0.55); e(70.9, "pecah", 0.55);
for (let t = 72.2; t < 74.0; t += 0.25) e(t, "detak", 0.5);
// toko & gudang
e(75.5, "wus", 0.35); e(78.9, "srek", 0.3); e(80.05, "srek", 0.35); e(81.7, "kling", 0.45); e(81.75, "ting", 0.35);
// penutup
e(82.8, "ramaiWarga", 0.4); e(84.0, "tawa", 0.25, 1.0); for (let i = 0; i < 6; i++) e(85.6 + i * 0.35, "srek", 0.28);
langkah(88.3, 90.5, 0.75, 0.18); e(91.6, "kilau", 0.4); e(94.2, "tuk", 0.5); e(95.3, "tuk", 0.5);
langkah(96.6, 99.9, 0.42, 0.35, "plak"); e(100.6, "boing", 0.25); e(101.3, "wahwah", 0.45); e(102.0, "krik", 0.35);
e(103.1, "pop", 0.5); e(103.15, "kling", 0.4); e(106.8, "ding", 0.4);

// ---------- campur ----------
const OUT_SFX = path.join(DIR, "sfx.wav"), inputs = [], filt = [];
EV.forEach(([t, n, v, d], i) => { inputs.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.3)}:d=0.3,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0,apad,atrim=0:${DUR}[out]`);
ff([...inputs, "-filter_complex", filt.join(";"), "-map", "[out]", OUT_SFX]);
const VO = path.join(__dirname, "vo-sandal.m4a"), OUT = path.join(__dirname, "audio-sandal.m4a");
ff(["-i", VO, "-i", OUT_SFX, "-i", path.join(DIR, "musik.wav"), "-filter_complex",
  `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]volume=1.15[m];[m][sc]sidechaincompress=threshold=0.05:ratio=2.5:attack=20:release=400[md];` +
  `[vo][1:a][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${DUR - 0.4}:d=0.4,alimiter=limit=0.9[out]`,
  "-map", "[out]", "-c:a", "aac", "-b:a", "192k", OUT]);
console.log("Selesai:", OUT, `(${EV.length} isyarat SFX)`);
