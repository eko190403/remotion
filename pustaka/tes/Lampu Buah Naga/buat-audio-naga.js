// AUDIO "LAMPU BUAH NAGA" -> audio-naga.m4a (VO vo/final.wav + SFX + BGM sintetis, 112,2 dtk). Jalankan: node buat-audio-naga.js
// Gaya @jadi_gini_ya: musik tipis tak putus di bawah VO, ikut mood tiap ketukan (aturan suasana-ikut-naskah):
//   hook malam ajaib (lampu menyala berantai) -> musim hujan mendung, harga jatuh (turun) -> tengkulak sok (pizz G) -> senja hari pertama hangat (F)
//   -> ejekan pizz -> malam 30 lampu, jam berdetak (A minor) -> sore kurungan santai -> "cuma senyum" tahan akor -> boikot tegang-jenaka (D minor)
//   -> intip malam mengendap + jangkrik, lampu mati = musik berhenti sejenak, dengkur -> pagi ayam ceria (C) -> nyerah turun -> kemarau sepi
//   -> WOW bunga mekar (akor bertumpuk C mayor) -> pasar kosong bertanya -> Bu Sanggul datang kikuk (G pelan) -> menang hangat (C)
//   -> "Konon" arpeggio C–G–Am–F -> angka naik bertahap -> "Musimnya" motif hook versi mayor (menyambung ke awal).
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR = 112.2; fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }), path.join(TES, "_sfx_ep3")];
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const VO = path.join(__dirname, "vo", "final.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const HOOK = [62, 65, 69, 72, 69, 65, 64, 65], BHOOK = [38, 38, 41, 45];
  // 0–7,6 hook malam ajaib: lampu menyala berantai = petikan naik berderet
  timpani(0.12, 0.5); pad(50, 0, 7.8, 0.012, 0); pad(57, 0, 7.8, 0.008, 0.2);
  for (let j = 0; j < 9; j++) petik(74 + [0, 2, 3, 5, 7, 9, 10, 12, 14][j], 0.18 + j * 0.1, 0.03, j % 2 ? 0.3 : -0.3);
  pola(1.25, 7.55, 104, HOOK, BHOOK, 0.045);
  // 7,6–14,3 musim hujan, panen raya, harga jatuh (12,98: petikan turun)
  pad(48, 7.5, 6.9, 0.014, 0); pad(55, 7.5, 6.9, 0.009, 0.2); pola(7.62, 12.9, 96, [67, 0, 72, 0, 71, 0, 67, 0], [36, 43], 0.035);
  [79, 76, 72, 67, 64].forEach((m, j) => petik(m, 12.98 + j * 0.16, 0.04, j % 2 ? 0.2 : -0.2)); pad(45, 12.98, 1.4, 0.012, 0);
  // 14,3–18,2 tengkulak sok: pizz menggoda (G)
  pad(55, 14.2, 4.1, 0.009, 0); pola(14.3, 18.2, 120, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.045);
  // 18,2–22,9 senja hari pertama: hangat lembut (F), bohlam menyala 20,78
  pad(53, 18.1, 4.9, 0.013, 0); pad(57, 18.1, 4.9, 0.009, 0.2); pola(18.24, 22.9, 84, [65, 69, 72, 69], [41, 48], 0.036); [84, 88, 91].forEach((m, j) => petik(m, 20.8 + j * 0.12, 0.03, 0.3));
  // 22,9–25,2 ejekan "Kaktus kok dikasih lampu?"
  pad(55, 22.8, 2.5, 0.009, 0); pola(22.96, 25.15, 126, [67, 71, 74, 79, 74, 71], [43, 47, 50], 0.042);
  // 25,2–31,0 seminggu kemudian, malam: 30 lampu, jam berdetak (A minor)
  pad(45, 25.1, 6.0, 0.013, 0); pad(52, 25.1, 6.0, 0.008, 0.2); pola(25.18, 30.95, 100, [69, 0, 72, 0, 76, 0, 72, 0], [45, 40], 0.036);
  // 31,0–35,6 sore: kurungan dipindah (F santai)
  pad(53, 30.9, 4.8, 0.012, 0); pola(31.06, 35.55, 92, [65, 69, 72, 74, 72, 69], [41, 48], 0.036);
  // 35,6–38,2 ejekan kedua; 38,26 "cuma senyum": tahan satu akor hangat
  pad(55, 35.5, 2.8, 0.009, 0); pola(35.6, 38.2, 120, [67, 71, 74, 71], [43, 50], 0.04);
  pad(53, 38.2, 2.0, 0.016, 0); pad(57, 38.2, 2.0, 0.012, 0.2); pad(60, 38.2, 2.0, 0.01, -0.2); petik(77, 38.98, 0.04, 0.2);
  // 40,0–46,0 boikot sekampung: tegang-jenaka (D minor pizz)
  pad(50, 39.9, 6.2, 0.011, 0); pola(40.08, 45.98, 112, [62, 0, 65, 64, 62, 0, 69, 0], [38, 45], 0.04);
  // 46,0–51,35 malam mengintip: mengendap (A minor rendah)
  pad(45, 45.9, 5.5, 0.012, 0); pola(46.04, 51.3, 92, [0, 69, 0, 68], [33, 33, 36, 33], 0.035); [76, 81].forEach((m, j) => petik(m, 47.66 + j * 0.14, 0.03, 0.3));
  // 51,38 lampu mati: musik berhenti; 52,6–53,7 drone tipis saat tidur
  pad(33, 52.4, 1.4, 0.012, 0);
  // 53,7–58,4 pagi, ayam rebutan: ceria ringan (C)
  pad(48, 53.6, 4.8, 0.012, 0); pola(53.74, 57.0, 126, [72, 76, 79, 76, 74, 76, 72, 0], [48, 43], 0.04); pola(57.04, 58.35, 100, [72, 0, 71, 0], [48], 0.03);
  // 58,4–61,4 nyerah: turun lesu
  pad(45, 58.3, 3.2, 0.013, 0); [72, 69, 67, 64, 62, 60].forEach((m, j) => petik(m, 58.5 + j * 0.45, 0.032, j % 2 ? 0.2 : -0.2));
  // 61,4–64,7 kemarau, kebun sekampung kosong: sepi
  pad(38, 61.3, 3.5, 0.018, 0); pad(45, 61.3, 3.5, 0.01, 0.2); pola(61.48, 64.6, 56, [62, 0, 60, 0], null, 0.026);
  // 64,7–68,9 WOW: kebun bercahaya, bunga mekar (akor bertumpuk C mayor di 67,0)
  pad(48, 64.7, 4.3, 0.012, 0); pola(64.78, 66.95, 96, [67, 72, 76, 72], [36], 0.035);
  timpani(67.0, 0.45); [48, 55, 60, 64, 67, 72, 76].forEach((m, j) => pad(m, 67.0 + j * 0.09, 2.0 - j * 0.08, 0.012, j % 2 ? 0.2 : -0.2)); [84, 88, 91, 96].forEach((m, j) => petik(m, 67.4 + j * 0.12, 0.035, 0.3));
  // 68,9–72,7 pasar kosong: bertanya
  pad(45, 68.8, 3.9, 0.011, 0); [[69.0, [64, 67, 69]], [71.64, [69, 67, 64]]].forEach(([t, ns]) => ns.forEach((m, j) => pizz(m, t + j * 0.22, 0.055, j % 2 ? 0.2 : -0.2)));
  // 72,7–79,8 Bu Sanggul datang membawa timbangan: kikuk (G pelan)
  pad(55, 72.6, 7.2, 0.01, 0); pola(72.72, 79.8, 96, [67, 0, 71, 69, 67, 0, 64, 0], [43, 50], 0.034);
  // 79,88 "Dua puluh ribu": tahan, lalu 81,5–86,7 menang hangat (C)
  pad(48, 79.8, 1.8, 0.015, 0); pad(55, 79.8, 1.8, 0.011, 0.2);
  pad(48, 81.4, 5.4, 0.014, 0); pad(55, 81.4, 5.4, 0.01, 0.2); pad(64, 81.4, 5.4, 0.009, -0.2); pola(81.52, 86.7, 104, [72, 76, 79, 76, 77, 76, 74, 72], [48, 43], 0.04);
  // 86,7–112,2 "Konon": arpeggio C–G–Am–F, tempo naik bertahap; "Musimnya" motif hook mayor
  const AKOR = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], BAS = [48, 43, 45, 41];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const ak = AKOR[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(ak[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BAS[k % 4], t, v * 1.9, -0.2); pad(ak[0], t, B * 4 + 0.3, 0.011, 0); } };
  arp(86.76, 95.12, 96, 0.032); arp(95.12, 100.16, 108, 0.036); timpani(99.0, 0.3); arp(100.16, 107.2, 116, 0.038);
  timpani(107.24, 0.22); pad(50, 107.1, 5.1, 0.013, 0); pad(57, 107.1, 5.1, 0.01, 0.2); pola(107.24, 112.2, 104, [62, 66, 69, 74, 69, 66, 64, 66], [38, 38, 42, 45], 0.045);
  timpani(109.68, 0.35); [86, 90, 93].forEach((m, j) => petik(m, 109.7 + j * 0.12, 0.035, 0.3));
}, 71.0);

// ---------------- SFX [detik, nama, volume, durasi?] — HEMAT & PELAN: hanya aksi penting ----------------
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
e(0.0, "krik", 0.03, 7.5); e(25.3, "krik", 0.028, 5.7); e(46.04, "krik", 0.03, 7.6); e(64.78, "krik", 0.025, 4.1); e(86.76, "krik", 0.022, 8.3); e(100.16, "krik", 0.022, 7.0); e(107.24, "krik", 0.02, 4.9);   // jangkrik tiap malam (sangat pelan)
e(0.2, "wung", 0.14); e(0.5, "kilau", 0.06);                                        // hook: lampu menyala berantai
e(7.62, "hujan", 0.05, 6.6); e(11.08, "pasar", 0.035, 7.0);                        // musim hujan; panen raya ramai
e(13.0, "turun", 0.07);                                                            // harga jatuh
e(15.8, "tuk", 0.08);                                                              // buah ditaruh di timbangan
e(20.78, "klik", 0.12); e(20.82, "ting", 0.045);                                   // bohlam pertama menyala
e(21.5, "langkah", 0.045, 1.7);                                                    // Bu Sanggul lewat
e(26.55, "pop", 0.05);                                                             // 30 LAMPU
e(28.39, "klik", 0.12); e(30.2, "klik", 0.1);                                      // saklar jam 22.00 & 02.00
e(31.6, "srek", 0.06); e(33.1, "petok", 0.06);                                     // kurungan diangkat; ayam ikut
e(40.1, "ramaiWarga", 0.035, 2.8);                                                 // warga berkumpul di lapak
e(47.7, "pop", 0.05);                                                              // 40 LAMPU
e(51.45, "klik", 0.1); e(52.85, "dengkur", 0.08, 0.95);                            // lampu mati; ketiduran
e(53.8, "kukuruyuk", 0.07); e(55.4, "petok", 0.07);                               // pagi; ayam rebutan
e(57.35, "menguap", 0.07);                                                         // Bu Sanggul pulang menguap
e(60.1, "tik", 0.05);                                                              // meteran listrik
e(61.5, "angin", 0.05, 3.2);                                                       // kemarau
e(67.0, "wung", 0.12); e(67.4, "kilau", 0.07);                                    // WOW bunga mekar
e(69.9, "pasar", 0.03, 2.6);                                                       // pasar mencari buah naga
e(72.8, "burung", 0.02, 13.9); e(72.8, "langkah", 0.045, 2.4); e(75.72, "buk", 0.08);   // pagi; datang membawa timbangan; ditaruh di meja
e(80.95, "kaching", 0.08);                                                         // Rp20.000
e(83.85, "kertas", 0.08);                                                          // uang berpindah tangan
e(90.3, "klik", 0.1); e(93.2, "kilau", 0.05);                                     // lampu tengah malam; kuncup bermunculan
e(96.85, "pop", 0.05); e(99.0, "kaching", 0.08); e(101.0, "pop", 0.05);           // angka berderet
e(104.8, "petok", 0.06);                                                           // ayam kenyang
e(109.7, "wung", 0.1); e(110.0, "ting", 0.05);                                     // "Musimnya"

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = []; EV.forEach(([t, n, v, d], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.25)}:d=0.25,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); }); filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur ala Dasiman: musik tak putus, malam mengendap/kemarau sedikit lebih pelan, sidechain ke VO; master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]atrim=0:${DUR},loudnorm=I=-26:TP=-6,volume=0.75:enable='between(t,46.0,53.7)+between(t,58.4,64.7)'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f, af) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", af || "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-naga.m4a")]);
console.log("Selesai", EV.length, "SFX · loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-naga.m4a")), "LUFS");
