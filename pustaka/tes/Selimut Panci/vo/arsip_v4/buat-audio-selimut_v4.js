// AUDIO "SELIMUT PANCI" -> audio-selimut.m4a (VO vo/final.wav + SFX + BGM sintetis). Jalankan: node buat-audio-selimut.js
// Musik tipis tak putus, ikut mood tiap ketukan: hook jenaka-hangat senja (F) -> aturan gas lugas (C) -> ejekan Riko nakal (G)
//   -> "makin aneh" penasaran (D minor) -> rutinitas bundel ringan (F) -> Bu Kos nahan tawa (G jenaka) -> dilema (pizz tanya-jawab)
//   -> "panci tidur" nina-bobo (F lembut) -> tabung habis (pizz turun, A minor) -> agen curiga -> Riko ngendap tegang
//   -> selimut dibuka: wow (pad naik) -> penjelasan hangat (C) -> kilas Inggris (kotak musik) -> hitungan uang arpeggio naik + kaching
//   -> satu kos hangat -> "Masalahnya" kacau (D minor cepat) -> swap boing -> bunga riang -> BERAS: musik tersentak -> Bu Kos malu, hook (loop).
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"); fs.mkdirSync(DIR, { recursive: true });
global.window = {}; eval(fs.readFileSync(path.join(__dirname, "kata-selimut.js"), "utf8"));
const KATA = window.KATA_SELIMUT, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
const T = (b, k) => BRS[b][Math.min(k || 0, BRS[b].length - 1)][1], TA = (b) => BRS[b][BRS[b].length - 1][2];
const DUR = +(TA(32) + 0.95).toFixed(2), TS = T(29, 6);   // TS = mulai panci bertukar (lorong(): putaran 0–0,6 & 0,75–1,35 dtk)
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }), path.join(TES, "_sfx_ep3")];
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f) && !f.startsWith(DIR + path.sep + "sfx")) return f; } throw new Error("sampel tidak ada: " + n); };
const PANJANG = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const VO = path.join(__dirname, "vo", "final.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
const TB = T(31, 2);   // "beras": musik tersentak
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani, detak }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const blok = (a, b, akar, v) => { pad(akar, a, b - a + 0.2, v || 0.012, 0); pad(akar + 7, a, b - a + 0.2, (v || 0.012) * 0.7, 0.2); };
  const HOOK = [72, 0, 69, 72, 74, 72, 69, 0], BHOOK = [41, 48, 46, 48];
  for (let t = 0; t < DUR; t += 8) pad(41, t, Math.min(8.6, DUR - t), 0.004, 0);   // dasar tak putus: drone F sangat tipis
  // 01–02 hook jenaka-hangat senja (F): selimut ditarik = petik menurun, "Kayak nidurin bayi" nina-bobo
  [84, 81, 77, 72].forEach((m, j) => petik(m, 0.1 + j * 0.08, 0.03, j % 2 ? 0.3 : -0.3)); blok(0, T(3, 0), 41, 0.012);
  pola(0.5, T(2, 0), 108, HOOK, BHOOK, 0.042); pola(T(2, 0), T(3, 0), 84, [77, 76, 74, 72], [41, 36], 0.034);
  // 03–04 aturan gas: lugas (C); kaching di "dua puluh dua ribu"
  blok(T(3, 0), T(5, 0), 48, 0.011); pola(T(3, 0), T(5, 0), 100, [72, 0, 76, 0, 79, 0, 76, 0], [36, 43], 0.034);
  // 05–06 Riko ngintip & ejekan: nakal (G)
  blok(T(5, 0), T(7, 0), 43, 0.01); pola(T(5, 0), T(7, 0), 124, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.04); petik(79, TA(6) + 0.15, 0.035, 0.2);
  // 07–08 "makin aneh": penasaran (D minor), kompor mati = pizz bertanya
  blok(T(7, 0), T(9, 0), 38, 0.012); pola(T(7, 0), T(9, 0), 104, [62, 0, 65, 64, 62, 0, 69, 0], [38, 45], 0.038); [T(8, 6), T(8, 6) + 0.22].forEach((t, j) => pizz(69 + j * 3, t, 0.06, 0.2));
  // 09 rutinitas bundel: ringan cepat (F), tiap aksi satu ketukan
  blok(T(9, 0), T(10, 0), 41, 0.011); pola(T(9, 0), T(10, 0), 132, [72, 77, 81, 77, 72, 77, 81, 84], [41, 48], 0.036);
  // 10–11 Bu Kos nahan tawa (G jenaka)
  blok(T(10, 0), T(12, 0), 43, 0.009); pola(T(10, 0), T(12, 0), 120, [67, 71, 74, 79, 74, 71, 0, 71], [43, 47], 0.038); petik(83, TA(11), 0.032, 0.3);
  // 12 dilema: "Mau dilarang?" pizz naik, "Mau dibiarin?" pizz turun; "panci tidur" nina-bobo F lembut
  blok(T(12, 0), T(12, 6), 46, 0.011); [T(12, 1), T(12, 4)].forEach((t, j) => [0, 1, 2].forEach((i) => pizz((j ? 74 : 67) + (j ? -i : i) * 3, t + i * 0.12, 0.05, i % 2 ? 0.2 : -0.2)));
  blok(T(12, 6), T(13, 0), 41, 0.014); pola(T(12, 6), T(13, 0) + 0.1, 72, [81, 77, 72, 77], [41], 0.028);
  // 13–14 Riko merhatiin tabung, habis-beli-habis: A minor, pizz turun tiap "habis"
  blok(T(13, 0), T(15, 0), 45, 0.012); pola(T(13, 0), T(14, 0), 92, [69, 0, 72, 0, 71, 0, 69, 0], [33, 40], 0.032);
  [T(14, 2), T(14, 5)].forEach((t, j) => [72, 69, 64].forEach((m, i) => pizz(m - j * 2, t + i * 0.1, 0.055, i % 2 ? 0.2 : -0.2)));
  // 15–16 tabung dia masih berat; agen curiga: tegang-jenaka (D minor)
  blok(T(15, 0), T(17, 0), 38, 0.012); pola(T(15, 0), T(17, 0), 100, [62, 0, 65, 0, 69, 0, 68, 0], [38, 45], 0.034); timpani(T(15, 4), 0.18);
  // 17–18 Riko nggak tahan, ngendap: denyut pelan, makin dekat
  blok(T(17, 0), T(18, 2), 45, 0.013); pola(T(17, 0), T(18, 0), 78, [0, 69, 0, 68], [33, 33], 0.028); pola(T(18, 0), T(18, 2), 112, [69, 68, 69, 71], [33, 36], 0.032); detak(T(18, 0), 0.25);
  // 19 reveal: nasi pulen, masih panas -> wow (pad naik terang, C)
  for (let j = 0; j < 6; j++) petik(72 + [0, 4, 7, 12, 16, 19][j], T(18, 2) + 0.05 + j * 0.07, 0.03, j % 2 ? 0.3 : -0.3);
  blok(T(19, 0), T(20, 0), 48, 0.015); pad(64, T(19, 0), T(20, 0) - T(19, 0), 0.008, -0.2); pola(T(19, 0), T(20, 0), 80, [79, 76, 72, 76], [36, 43], 0.03);
  // 20–21 penjelasan: hangat (C–F)
  blok(T(20, 0), T(21, 0), 48, 0.013); pola(T(20, 0), T(21, 0), 92, [72, 76, 79, 76], [36, 43], 0.032);
  blok(T(21, 0), T(22, 0), 41, 0.013); pola(T(21, 0), T(22, 0), 92, [69, 72, 77, 72], [41, 48], 0.032);
  // 22 kilas Inggris PD II (sepia): kotak musik tinggi pelan
  blok(T(22, 0), T(23, 0), 46, 0.012); pola(T(22, 0), T(23, 0), 88, [86, 82, 77, 82, 84, 81, 77, 81], null, 0.024);
  // 23–25 hitungan: arpeggio C–G–Am–F, tempo naik; kaching di "Dua ratus ribu"
  const AKOR = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], BAS = [48, 43, 45, 41];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const ak = AKOR[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(ak[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BAS[k % 4], t, v * 1.9, -0.2); pad(ak[0], t, B * 4 + 0.3, 0.011, 0); } };
  arp(T(23, 0), T(25, 0), 96, 0.03); arp(T(25, 0), T(26, 0), 112, 0.034); timpani(T(25, 4), 0.28); [84, 88, 91].forEach((m, j) => petik(m, T(25, 4) + j * 0.1, 0.034, 0.3));
  // 26–28 modalnya selimut bekas; satu kos ikut: hangat lebar (F), tutup "Itulah kenapa"
  blok(T(26, 0), T(29, 0), 41, 0.014); pad(57, T(27, 5), T(29, 0) - T(27, 5), 0.009, -0.2); pola(T(26, 0), T(29, 0) - 0.1, 96, [72, 77, 81, 84, 81, 77], [41, 48], 0.034);
  // 29 "Masalahnya": kacau (D minor cepat) + boing panci tukar
  blok(T(29, 0), T(30, 0), 38, 0.012); timpani(T(29, 0), 0.25); pola(T(29, 0) + 0.15, T(30, 0), 140, [62, 65, 69, 65, 62, 65, 70, 69], [38, 45], 0.036);
  [TS + 0.3, TS + 1.05].forEach((t, j) => [74, 69].forEach((m, i) => pizz(m + j * 2, t + i * 0.12, 0.06, i ? 0.25 : -0.25)));
  // 30 Riko kebagian motif bunga: riang polos (F)
  blok(T(30, 0), T(31, 0), 41, 0.011); pola(T(30, 0), T(31, 0), 116, [77, 81, 84, 81, 77, 0, 81, 0], [41, 48], 0.038);
  // 31 "Dibuka" tahan -> "beras" musik tersentak (pizz rendah + timpani), lalu sepi tipis
  pad(48, T(31, 0), TB - T(31, 0), 0.012, 0); petik(72, T(31, 0), 0.03, 0); timpani(TB, 0.35); pizz(50, TB, 0.09, -0.2); pizz(49, TB + 0.25, 0.08, 0.2);
  pad(38, TB, T(32, 0) - TB, 0.014, 0); pad(44, TB + 0.3, T(32, 0) - TB - 0.3, 0.007, 0.2);
  // 32 Bu Kos malu, ngeloyor: hook jenaka kembali (menyambung ke awal)
  blok(T(32, 0), DUR, 41, 0.013); pola(T(32, 0), DUR, 108, HOOK, BHOOK, 0.044);
}, 73.0);

// ---------------- SFX [detik, nama, volume, durasi?, ulang?, rate?, balik?] — HEMAT & PELAN: hanya aksi penting ----------------
const EV = [], e = (t, n, v, d, u, r, b) => EV.push([t, n, v, d, u, r, b]);
e(0.08, "kainTarik", 0.09);                                          // HOOK selimut ditarik menutup panci
e(T(1, 3) + 0.3, "tuk", 0.05); e(T(1, 3) + 0.6, "tuk", 0.045);       // menepuk panci berselimut
e(T(4, 4), "kaching", 0.05);                                         // dua puluh dua ribu
e(T(5, 0) + 0.2, "derit", 0.035, 0.8);                               // Riko ngintip: pintu berderit
e(T(8, 0), "klik", 0.06); e(T(8, 0) + 0.1, "desis", 0.035, T(8, 5) - T(8, 0));   // kompor menyala
e(T(8, 6), "klik", 0.06);                                            // dimatiin
e(T(9, 2) + 0.1, "kresek", 0.04, 0.6);                               // masuk kardus
e(T(9, 6) + 0.1, "kainTarik", 0.07);                                 // diselimutin lagi
e(T(10, 0) + 0.1, "langkah", 0.035, 1.2); e(T(10, 3), "tawa", 0.03, 1.1);   // Bu Kos lewat, nahan ketawa
e(T(12, 8), "dengkur", 0.025, 1.6);                                  // "panci tidur" (Zzz)
e(T(14, 2), "tuing1", 0.04); e(T(14, 5), "tuing1", 0.035);           // tabung Riko enteng, habis lagi
e(T(15, 4), "buk", 0.06);                                            // tabung dia masih berat
e(T(17, 2), "langkah", 0.03, 1.4);                                   // Riko ngendap
e(T(18, 2), "kainTarik", 0.08); e(T(18, 2) + 0.2, "desis", 0.05, 1.4);   // selimut dibuka, uap keluar
e(T(19, 0) + 0.2, "kilau", 0.04);                                    // nasinya pulen
e(T(19, 6), "tik", 0.035); e(T(19, 6) + 0.5, "tik", 0.03);           // "mati dari sejam lalu": jam berputar
e(T(22, 0), "flip", 0.04);                                           // kilas sepia
e(T(23, 0), "klik", 0.05); e(T(23, 0) + 0.1, "desis", 0.03, 1.1); e(T(23, 4) + 0.1, "klik", 0.05);   // lima menit di api, sisanya
e(T(25, 4), "kaching", 0.075);                                       // dua ratus ribu
e(T(26, 2), "srek", 0.04);                                           // selimut bekas
e(T(28, 3) + 0.3, "tuk", 0.045);                                     // tepuk bundel
e(TS + 0.05, "boing", 0.05, 0.6); e(TS + 0.8, "boing", 0.045, 0.6, false, 1.15);   // panci melompat bertukar ("plung")
e(T(31, 0) + 0.15, "kainTarik", 0.07);                               // dibuka
e(TB, "srut", 0.04, 0.6);                                            // beras kering
e(T(32, 1), "tegukLudah", 0.04);                                     // Bu Kos sadar, malu
e(T(32, 5), "lari", 0.035, 1.0);                                     // ngeloyor
e(TA(32) + 0.3, "kainTarik", 0.05);                                  // loop ke hook

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = [];
EV.forEach(([t, n, v, d, u, r, b], i) => { const f = SAMPEL(n); inp.push("-i", f); const ms = Math.round(t * 1000), lp = (u ? `aloop=loop=-1:size=${Math.round(PANJANG(f) * 44100)},` : "") + (b ? "areverse," : "") + (r && r !== 1 ? `asetrate=${Math.round(44100 * r)},aresample=44100,` : "");
  filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${lp}${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.25)}:d=0.25,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur: musik tak pernah hening, ±9 dB di bawah VO, sidechain ke VO; "beras" musik turun 30% sejenak; master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]atrim=0:${DUR},loudnorm=I=-28.5:TP=-8,volume=0.7:enable='between(t,${(TB + 0.4).toFixed(2)},${T(32, 0).toFixed(2)})'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f, af) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", af || "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-selimut.m4a")]);
console.log("Selesai", EV.length, "SFX · DUR", DUR, "· loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-selimut.m4a")), "LUFS");
