// AUDIO "LAMPU BOTOL" -> audio-lampu.m4a (VO Senja + SFX + BGM sintetis, 80,0 dtk). Jalankan: node buat-audio-lampu.js
// Nada: kagum-hangat, BUKAN komedi. Musik tak putus & ikut mood tiap beat:
//   hook penasaran (D minor) -> ejekan Darto (pizz ringan) -> Mak Ijah lembut (F) -> proses misterius (A minor, denyut naik)
//   -> lampu mati: drone sedih -> tuduhan warga tegang -> HENING (turun ±15 dB) + riser -> TWIST meledak terang (C mayor)
//   -> penjelasan kagum (arpeggio C–G–Am–F) -> benang: haru (F) -> malam: mengendap pelan -> pagi: hangat, kembali ke motif hook (loop).
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR = 80.0; fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } })];
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const VO = path.join(__dirname, fs.readdirSync(__dirname).find((f) => /^ElevenLabs.*\.mp3$/.test(f)));
const SYN = require("../synth-audio-ep3.js");

// ---------------- SFX baru (sintetis) ----------------
const lpF = () => { let y = 0; return (x, k) => (y += (x - y) * k); };
// gergaji: tiap tarikan = desis berpita + derak bergerigi, 3,6 tarikan/dtk
SYN.buatMusik(DIR, "gergaji.wav", 1.2, ({ tambah, rnd }) => { const f1 = lpF(), f2 = lpF(); tambah(0, 1.2, (t) => { const ph = (t * 3.6) % 1, env = Math.sin(Math.PI * ph) ** 0.7, gigi = Math.sin(2 * Math.PI * (380 + 260 * ph) * t) > 0.6 ? 1 : 0, n = rnd() * 2 - 1; const hi = n - f1(n, 0.25); return env * (0.55 * hi + 0.35 * f2(gigi * n, 0.5)); }, 0, 0.9); }, 31);
// klak: klik tajam + dentum kotak logam
SYN.buatMusik(DIR, "klak.wav", 0.6, ({ tambah, rnd }) => { tambah(0, 0.04, (t) => Math.exp(-160 * t) * (rnd() * 2 - 1), 0, 1); tambah(0.012, 0.4, (t) => Math.exp(-22 * t) * (Math.sin(2 * Math.PI * 190 * t) + 0.5 * Math.sin(2 * Math.PI * 523 * t)), 0, 0.7); }, 32);
// mesin jahit kaki: tik-tak roda + derit pedal; laju melambat (ditentukan panjang pemotongan)
SYN.buatMusik(DIR, "mesinJahit.wav", 4.0, ({ tambah, rnd }) => { let t = 0, k = 0; while (t < 3.8) { const v = 1 - t / 4.2; tambah(t, 0.05, (u) => Math.exp(-90 * u) * (rnd() * 2 - 1), k % 2 ? 0.2 : -0.2, 0.5 * v); tambah(t, 0.12, (u) => Math.exp(-35 * u) * Math.sin(2 * Math.PI * 900 * u), 0, 0.12 * v); t += 0.09 + 0.07 * (t / 3.8) ** 2; k++; } tambah(0, 4.0, (u) => 0.05 * Math.sin(2 * Math.PI * 1.1 * u) ** 8 * Math.sin(2 * Math.PI * 330 * u), 0, 1); }, 33);
// wung: cahaya menyala — sapuan naik + kilau oktaf tinggi
SYN.buatMusik(DIR, "wung.wav", 2.6, ({ tambah }) => { tambah(0, 2.6, (t, l) => Math.min(1, t / 0.05) * Math.exp(-1.4 * t) * (Math.sin(2 * Math.PI * (110 + 160 * Math.min(1, t / 0.35)) * t) + 0.5 * Math.sin(2 * Math.PI * (220 + 320 * Math.min(1, t / 0.35)) * t)), 0, 0.7); [1046, 1318, 1568, 2093].forEach((f, j) => tambah(0.12 + j * 0.07, 1.8, (t) => Math.exp(-2.5 * t) * Math.sin(2 * Math.PI * f * t), j % 2 ? 0.4 : -0.4, 0.12)); }, 34);
// hujan: desis lembut + tetes acak di seng
SYN.buatMusik(DIR, "hujan.wav", 3.8, ({ tambah, rnd }) => { const f = lpF(); tambah(0, 3.8, (t, l) => Math.min(1, t / 0.4, (l - t) / 0.4) * f(rnd() * 2 - 1, 0.18) * 0.6, 0, 1); for (let i = 0; i < 70; i++) { const t0 = rnd() * 3.6, fq = 1800 + rnd() * 2500; tambah(t0, 0.06, (t) => Math.exp(-70 * t) * Math.sin(2 * Math.PI * fq * t), rnd() * 1.6 - 0.8, 0.12); } }, 35);

// ---------------- musik ----------------
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const HOOK = [62, 65, 69, 65, 64, 65, 62, 57], BHOOK = [38, 38, 41, 45];
  // 0–4,2 hook penasaran (D minor)
  timpani(0.15, 0.5); pola(0.05, 4.2, 112, HOOK, BHOOK, 0.055); pad(50, 0, 4.4, 0.012, 0);
  // 4,2–9,3 ejekan Darto: pizz ringan (G)
  pola(4.2, 9.3, 120, [67, 71, 74, 71], [43, 50], 0.045); pad(55, 4.2, 5.1, 0.01, 0);
  // 9,3–13,4 Mak Ijah: lembut (F mayor)
  pad(53, 9.3, 4.4, 0.016, 0); pad(57, 9.3, 4.4, 0.012, 0.2); pola(9.4, 13.4, 72, [72, 69, 65, 69], null, 0.04);
  // 13,4–28,6 proses misterius (A minor), denyut makin rapat
  pad(45, 13.4, 7.8, 0.013, 0); pola(13.4, 21.1, 100, [69, 72, 76, 72], [45, 40], 0.04);
  pad(45, 21.1, 7.6, 0.014, 0); pad(52, 21.1, 7.6, 0.009, 0.2); pola(21.1, 28.6, 112, [69, 72, 76, 81, 76, 72], [45, 40], 0.045); timpani(21.1, 0.25); timpani(26.95, 0.35);
  // 28,6–33,3 lampu mati: drone sedih
  pad(38, 29.5, 4.0, 0.02, 0); pad(41, 29.5, 4.0, 0.012, 0.2); pola(30.0, 33.3, 60, [62, 60, 57], null, 0.03);
  // 33,3–40,4 tuduhan warga: tegang
  pad(40, 33.3, 7.3, 0.016, 0); pola(33.3, 40.4, 126, null, [40, 40, 43, 40], 0.05); timpani(33.3, 0.3); timpani(37.9, 0.3);
  // 40,4–45,6 hening (diredam di campuran) + nada tahan naik
  pad(45, 40.4, 5.2, 0.012, 0); [0, 1, 2, 3, 4, 5, 6].forEach((j) => pad(57 + j, 43.9 + j * 0.24, 0.4, 0.008 + j * 0.002, 0));
  // 45,6 TWIST: meledak terang (C mayor)
  timpani(45.6, 0.9); pad(48, 45.6, 3.4, 0.022, 0); pad(60, 45.6, 3.4, 0.018, 0); pad(64, 45.6, 3.4, 0.016, 0.2); pad(67, 45.6, 3.4, 0.016, -0.2);
  pola(45.6, 49.0, 132, [72, 76, 79, 84], [48, 43], 0.06);
  // 49–61,4 penjelasan kagum: arpeggio C–G–Am–F
  const AKOR = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], BAS = [48, 43, 45, 41], B = 60 / 104;
  for (let t = 49.0, k = 0; t < 61.4; t += B * 4, k++) { const a = AKOR[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < 61.4; j++) petik(a[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, 0.04, j % 2 ? 0.25 : -0.25); pizz(BAS[k % 4], t, 0.08, -0.2); pad(a[0], t, B * 4 + 0.3, 0.012, 0); }
  // 61,4–67,7 benang: haru (F mayor), petikan pelan
  pad(53, 61.4, 6.4, 0.018, 0); pad(57, 61.4, 6.4, 0.014, 0.2); pad(60, 64.6, 3.2, 0.012, -0.2); pola(61.5, 67.7, 66, [72, 74, 77, 76, 72, 69], null, 0.045); timpani(64.9, 0.2);
  // 67,7–73,8 malam: mengendap pelan
  pad(41, 67.7, 6.1, 0.01, 0); pola(67.7, 73.8, 92, null, [41, 44, 41, 39], 0.04); pola(67.9, 73.8, 92, [65, 0, 68, 0], null, 0.02);
  // 73,8–80 pagi hangat -> motif hook versi mayor (loop)
  timpani(73.8, 0.3); pad(48, 73.8, 6.2, 0.016, 0); pad(55, 73.8, 6.2, 0.012, 0.2); pola(73.8, 80.0, 112, [62, 66, 69, 66, 64, 66, 62, 57], [38, 38, 42, 45], 0.05);
}, 81.0);

// ---------------- daftar SFX [detik, nama, volume, durasi?] — HEMAT (masukan 7 Des: terlalu keras & banyak): hanya aksi penting ----------------
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
// suasana (sangat pelan)
e(0.0, "burung", 0.025, 13.4); e(44.0, "burung", 0.02, 17.4); e(73.8, "burung", 0.03, 6.2);
// hook: gergaji + krek
e(0.0, "gergaji", 0.3, 1.15); e(1.1, "gergaji", 0.22, 1.15); e(2.2, "gergaji", 0.18, 1.15); e(0.15, "krek", 0.22);
// air & pemutih
e(13.75, "gemericik", 0.12, 2.6); e(16.85, "tik", 0.14);
// botol masuk, sekring, lampu mati, mesin melambat
e(22.75, "srut", 0.12); e(27.88, "klak", 0.3); e(28.7, "mesinJahit", 0.16, 4.0); e(29.56, "dum", 0.12);
// sebelum twist: angin + riser; twist: wung
e(44.0, "angin", 0.1, 1.6); e(44.2, "riser", 0.14); e(45.62, "wung", 0.26); e(47.5, "terkesiap", 0.1);
// penjelasan: hanya hujan
e(57.8, "hujan", 0.16, 3.6);
// benang masuk
e(64.9, "kling", 0.1);
// malam
e(67.7, "krik", 0.06, 6.1); e(69.7, "kresek", 0.1); e(71.05, "hentak", 0.12); e(71.2, "denting", 0.08);
// pagi
e(73.85, "kukuruyuk", 0.08);

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = []; EV.forEach(([t, n, v, d], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.15)}:d=0.15,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); }); filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur ala Dasiman: musik tak putus; HENING sebelum twist (−9 dB 40,4–42,7, −15 dB 42,7–45,6); sidechain ke VO; master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]loudnorm=I=-26:TP=-6,volume=0.35:enable='between(t,40.4,42.7)',volume=0.18:enable='between(t,42.7,45.6)'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const I = +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", CAMPUR, "-af", "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-lampu.m4a")]);
console.log("Selesai", EV.length, "SFX · loudness awal", I, "LUFS");
