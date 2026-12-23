// AUDIO "PURA-PURA SAKIT" v3 -> audio-v3.m4a (VO + SFX + musik; waktu cerita 34.2 dtk -> keluaran ~29.2 dtk). Jalankan: node buat-audio-v2.js
// Mengikuti aksi versi 3D baru (pura2.js). SFX lama (_sfx_pura) dipakai ulang + SFX baru (_sfx_v2).
// Langkah kaki = irama gait asli (jalan semangat 0.38 dtk/langkah, santai 0.5, lari 0.28). Musik di-duck otomatis di bawah dialog.
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const LAMA = path.join(__dirname, "_sfx_pura"), DIR = path.join(__dirname, "_sfx_v2"); fs.mkdirSync(DIR, { recursive: true });
const DUR = 35.1;   // waktu cerita (VO 32.8 + penutup loop); keluaran audio-v3 dipetakan: potong [0,1.3] & [20.3,21.1], tempo x1.1 (sama dengan pura2.js)
const KEC = 1.1, POTONG = [[0, 1.3], [20.3, 21.1]];
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const eval1 = (nama, expr, d, af) => ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${d}`, ...(af ? ["-af", af] : []), path.join(DIR, nama + ".wav")]);
const noise = (nama, warna, d, af) => ff(["-f", "lavfi", "-i", `anoisesrc=color=${warna}:d=${d}:a=0.6:r=44100`, "-af", af, path.join(DIR, nama + ".wav")]);

// ---------- SFX baru ----------
eval1("pop", "0.6*sin(2*PI*(1100-800*t/0.1)*t)*exp(-35*t)", 0.14);                                                      // mata terbelalak
eval1("plak", "0.9*(random(0)*2-1)*exp(-60*t)+0.45*sin(2*PI*230*t)*exp(-30*t)", 0.25, "lowpass=f=4200");               // tamparan ikan asin
eval1("buk", "0.8*sin(2*PI*(95-45*t)*t)*exp(-11*t)+0.3*(random(0)*2-1)*exp(-26*t)", 0.4, "lowpass=f=650");             // terkapar di kasur
noise("srek", "white", 0.35, "highpass=f=2200,lowpass=f=7000,tremolo=f=22:d=0.8,afade=t=in:d=0.03,afade=t=out:st=0.22:d=0.13,volume=0.5");   // buku dibuka
eval1("sedih", "0.32*sin(2*PI*(540-170*t)*t)*(0.7+0.3*sin(2*PI*6*t))*exp(-0.7*t)", 1.5, "lowpass=f=2600");               // melodrama Mak Ijah
eval1("kilau", "0.4*sin(2*PI*2637*t)*exp(-6*t)+0.3*sin(2*PI*3951*t)*exp(-8*t)", 0.6);                                   // lirikan / kilau
eval1("kling", "0.3*sin(2*PI*2093*t)*exp(-8*t)+0.3*sin(2*PI*2637*(t-0.07))*exp(-8*(t-0.07))*gt(t,0.07)+0.3*sin(2*PI*3136*(t-0.14))*exp(-8*(t-0.14))*gt(t,0.14)", 0.8);   // mata berbinar
eval1("meong", "0.45*sin(2*PI*(480+380*sin(PI*t/0.55))*t)*sin(PI*t/0.55)", 0.55, "bandpass=f=900:width_type=h:w=1400");   // kucing kaget
eval1("petok", "0.5*sin(2*PI*(650+500*exp(-30*mod(t,0.14)))*t)*exp(-22*mod(t,0.14))*lt(t,0.42)", 0.5, "bandpass=f=1300:width_type=h:w=1600");   // ayam panik
noise("desis", "white", 11.8, "highpass=f=2800,lowpass=f=9000,tremolo=f=13:d=0.5,volume=0.22");                          // panggangan ikan
eval1("swish", "0.4*(random(0)*2-1)*sin(PI*t/0.25)", 0.25, "bandpass=f=1800:width_type=h:w=2400");                         // menoleh cepat
eval1("kunyah", "0.45*(random(0)*2-1)*exp(-28*mod(t,0.17))", 1.7, "lowpass=f=900");                                       // mengunyah
eval1("langkah1", "0.6*(random(0)*2-1)*exp(-48*t)+0.35*sin(2*PI*120*t)*exp(-40*t)", 0.13, "bandpass=f=650:width_type=h:w=900");   // satu langkah
noise("skid", "pink", 0.45, "bandpass=f=900:width_type=h:w=1200,afade=t=out:st=0.15:d=0.3,volume=0.8");                    // rem mendadak
const SAMPEL = (n) => (fs.existsSync(path.join(DIR, n + ".wav")) ? path.join(DIR, n + ".wav") : path.join(LAMA, n + ".wav"));

// ---------- MUSIK per beat ----------
const S = require("../synth-audio-ep3.js");
S.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  // 2.7-14.3 rencana licik: pizzicato mengendap (100 bpm, minor), pelan
  { const B = 0.6, bas = [45, 48, 50, 52, 50, 48, 47, 45], mel = [69, 72, 71, 68]; for (let t = 2.7, k = 0; t < 14.2; t += B, k++) { pizz(bas[k % 8], t, 0.2, -0.2); if (k % 2) petik(mel[(k >> 1) % 4], t + B / 2, 0.09, 0.3); } }
  pad(57, 6.4, 2.9, 0.02, 0); pad(53, 7.8, 1.6, 0.018, 0);                                                    // melodrama Mak Ijah (kunci minor)
  // 15.6-18.5 antisipasi: arpeggio naik makin cepat
  { let t = 15.6, dt = 0.22, k = 0; const ar = [60, 64, 67, 72, 76, 79]; while (t < 18.45) { petik(ar[k % 6] + 12 * Math.floor(k / 12), t, 0.12, 0.2); t += dt; dt = Math.max(0.09, dt * 0.95); k++; } timpani(18.48, 0.5); }
  // 18.5-26.86 riang: lari & pesta (150 bpm, F mayor)
  { const B = 0.4, mel = [72, 77, 76, 72, 74, 70, 72, 69], bas = [53, 58, 60, 57]; for (let t = 18.5, k = 0; t < 26.8; t += B, k++) { petik(mel[k % 8], t, 0.17, 0.25); if (k % 2 === 0) pizz(bas[(k / 2) % 4], t, 0.3, -0.2); } pad(65, 18.5, 8.3, 0.012, 0); }
  // 26.86 berhenti (scratch) — hening tegang — 29.3 penutup jenaka
  for (let t = 29.45, k = 0; t < 33.9; t += 60 / 124, k++) petik([72, 76, 79, 76, 74, 71, 72, 67][k % 8], t, 0.15, 0.2);
  timpani(34.0, 0.6);                                                                                         // teriakan penutup "Kerja bakti!" (loop)
}, 88);

// ---------- daftar isyarat: [detik, sampel, volume, durasiMaks?] ----------
const EV = [];
const e = (t, n, v, d) => EV.push([t, n, v, d]);
// ambience
e(0, "kipas", 0.3, 19.65); e(0, "burung", 0.22, 12); e(12, "burung", 0.2, 7.7); e(19.7, "burung", 0.28, 1.4);
e(21.1, "burung", 0.18, 14.0); e(21.1, "desis", 0.5, 14.0); for (let t = 21.1; t < 34.8; t += 2.35) e(t, "ramai", t < 29.3 ? 0.16 : 0.1);
for (const t of [21.4, 23.8, 26.0, 31.4]) e(t, "denting", 0.22);
// adegan A
for (const t of [0.02, 0.36, 1.3, 1.66]) e(t, "kentong", 0.55);
e(0.12, "pop", 0.55); e(1.74, "plak", 0.85); e(1.9, "buk", 0.6); e(4.42, "tok", 0.75); e(5.28, "srek", 0.6); e(6.47, "srek", 0.4);
e(6.5, "sedih", 0.35); e(7.95, "kilau", 0.3); e(8.6, "swish", 0.3); e(11.25, "krik", 0.4); e(12.02, "kilau", 0.55);
e(14.86, "wus", 0.4); e(15.12, "ding", 0.6); e(15.65, "kling", 0.5);
e(18.5, "boing", 0.6); e(18.62, "wus", 0.4); e(18.66, "meong", 0.45); e(18.78, "tawa", 0.4); e(19.07, "buk", 0.55);
for (let t = 4.45; t < 6.95; t += 0.38) e(t, "langkah1", 0.32);            // Mak Ijah bergegas ke pintu (semangat)
for (let t = 9.35; t < 11.4; t += 0.5) e(t, "langkah1", 0.25);             // Mak Ijah minggir (santai)
e(18.97, "kling", 0.45); for (let t = 19.62; t < 19.7; t += 0.28) e(t, "langkah1", 0.5);            // Joni lari keluar
// adegan B (jalan kampung)
for (let t = 19.7; t < 21.1; t += 0.28) e(t, "langkah1", 0.55);
e(20.25, "wus", 0.45); e(20.15, "petok", 0.5); e(20.32, "petok", 0.4);
// adegan C (pesta)
for (let t = 21.1; t < 22.15; t += 0.28) e(t, "langkah1", 0.5);
e(22.2, "skid", 0.5);
for (let t = 21.2; t < 24.2; t += 0.38) e(t, "langkah1", 0.22);            // Pak RT masuk
e(26.86, "scratch", 0.7); e(27.6, "boom", 0.75); e(27.88, "cangkul", 0.6);
e(29.3, "wahwah", 0.55); e(29.5, "tawaBesar", 0.6); e(30.55, "swish", 0.35); e(30.62, "kunyah", 0.35);
e(31.42, "srek", 0.65); e(31.5, "kilau", 0.45); e(33.0, "krik", 0.45); for (const t of [34.02, 34.36]) e(t, "kentong", 0.55);   // penutup: bukti buku, Joni pasrah, teriakan loop

// ---------- campur ----------
const OUT_SFX = path.join(DIR, "sfx-v2.wav"), inputs = [], filt = [];
EV.forEach(([t, n, v, d], i) => { inputs.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.3)}:d=0.3,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0,apad,atrim=0:${DUR}[out]`);
ff([...inputs, "-filter_complex", filt.join(";"), "-map", "[out]", OUT_SFX]);
// VO + SFX + musik (musik di-duck oleh VO lewat sidechain)
const OUT_C = path.join(DIR, "audio-cerita.wav"), OUT = path.join(__dirname, "audio-v3.m4a");
ff(["-i", path.join(__dirname, "vo-pura-jeda.m4a"), "-i", OUT_SFX, "-i", path.join(DIR, "musik.wav"), "-filter_complex",
  "[0:a]aresample=44100,aformat=channel_layouts=stereo,asplit=2[v0][v1];[v1]atrim=0:0.98,adelay=34000|34000[ulang];[v0]apad[v0p];[v0p][ulang]amix=inputs=2:duration=first:normalize=0,atrim=0:" + DUR + ",asplit=2[vo][sc];[2:a]volume=0.55[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=350[md];" +
  `[vo][1:a][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${DUR - 0.3}:d=0.3,alimiter=limit=0.9[out]`,
  "-map", "[out]", OUT_C]);
// peta waktu cerita -> keluaran: buang POTONG (fade 15 ms di tiap sambungan), lalu atempo
const seg = []; let a0 = 0; for (const [a, b] of POTONG) { if (a > a0) seg.push([a0, a]); a0 = b; } seg.push([a0, DUR]);
const fp = seg.map(([a, b], i) => `[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=${(b - a - 0.015).toFixed(3)}:d=0.015[s${i}]`).join(";") + ";" + seg.map((_, i) => `[s${i}]`).join("") + `concat=n=${seg.length}:v=0:a=1,atempo=${KEC}[out]`;
ff(["-i", OUT_C, "-filter_complex", fp, "-map", "[out]", "-c:a", "aac", "-b:a", "192k", OUT]);
console.log("Selesai:", OUT, `(${EV.length} isyarat SFX)`);
