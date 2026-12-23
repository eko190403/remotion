// AUDIO "KETUK EMBER" -> audio-ketuk.m4a (VO vo/vo_susun.wav + SFX + BGM sintetis, 117,5 dtk). Jalankan: node buat-audio-ketuk.js
// Musik tipis tak putus di bawah VO, ikut mood tiap beat (suasana-ikut-naskah):
//   hook jenaka-misterius (D dorian pizz, sinkron tok-tok-tok) -> "Jadi gini" ringan (F) -> heran: pizz bertanya -> sebulan gendut riang (G)
//   -> kolam dikuras: turun sepi -> dilema tanya-jawab -> tukang galon jenaka -> tabur menantang -> sore ketuk: tahan -> ngekor langkah pizz
//   -> malam mengintip (A minor rendah + jangkrik) -> pagi galian misterius -> nyerah "wah-wah" lalu sombong -> badai (drone D minor + guntur)
//   -> banjir tegang -> ketukan Dia: naik -> BUKTI terang (C mayor) -> "Konon" arpeggio -> angka naik -> kesimpulan hangat, hening sebelum "lelenya" -> "Oh iya" motif hook versi mayor.
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR = 117.5; fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }), path.join(TES, "_sfx_ep3")];
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const VO = path.join(__dirname, "vo", "vo_susun.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const tanya = (t, naik, v) => (naik ? [62, 64, 66] : [69, 67, 65]).forEach((m, j) => pizz(m, t + j * 0.2, v || 0.06, j % 2 ? 0.2 : -0.2));
  const HOOK = [62, 0, 65, 67, 69, 0, 67, 65], BHOOK = [38, 45];
  // 0–6,07 HOOK: pizz jenaka-misterius, berhenti sesaat tepat di tok-tok-tok (2,0–2,6)
  timpani(0.05, 0.35); pad(50, 0, 6.3, 0.012, 0); pola(0.05, 1.95, 112, HOOK, BHOOK, 0.05); pola(2.75, 6.07, 112, HOOK, BHOOK, 0.05);
  // 6,07–12,12 "Jadi gini": ringan menjelaskan (F)
  pad(53, 5.9, 6.4, 0.012, 0); pad(57, 5.9, 6.4, 0.008, 0.2); pola(6.07, 12.12, 96, [65, 69, 72, 69, 67, 69], [41, 48], 0.038);
  // 12,12–17,3 heran: pizz bertanya
  pad(50, 12.0, 5.5, 0.011, 0); tanya(12.3, true); tanya(13.9, false); tanya(14.6, true, 0.045); tanya(16.6, true, 0.05);
  // 17,3–23,1 sebulan kemudian, gendut-gendut: riang memantul (G)
  timpani(17.3, 0.2); pad(55, 17.2, 6.0, 0.01, 0); pola(17.3, 23.1, 120, [67, 71, 74, 71, 72, 71, 69, 67], [43, 50, 47, 50], 0.045);
  // 23,1–26,67 dikuras, kosong: turun sepi
  pad(45, 23.0, 3.8, 0.016, 0); pad(52, 23.0, 3.8, 0.008, 0.2); [69, 0, 65, 0, 62].forEach((m, j) => m && petik(m, 23.2 + j * 0.55, 0.04, 0.2)); petik(57, 26.0, 0.05, 0);
  // 26,67–33,09 dilema tanya-jawab per kalimat
  pad(50, 26.5, 6.8, 0.011, 0); tanya(27.0, true); tanya(29.4, false); tanya(30.3, true); tanya(32.4, false);
  // 33,09–39,13 tukang galon jenaka (G), tahan saat nahan ketawa
  pad(55, 33.0, 6.2, 0.009, 0); pola(33.1, 35.4, 116, [67, 0, 71, 69, 67, 0, 74, 71], [43, 50], 0.042); pad(59, 35.4, 3.7, 0.01, 0.2); pola(36.8, 39.0, 116, [74, 0, 71, 0, 79, 0, 74, 0], [43], 0.036);
  // 39,13–42,8 tabur menantang: G tegas
  pad(55, 39.0, 3.9, 0.012, 0); pola(39.13, 42.8, 128, [67, 71, 74, 79, 74, 71], [43, 47, 50], 0.046);
  // 42,8–47,45 sore: tahan akor lembut saat ketukan (44,1–44,8), lalu "tetap dateng" jenaka
  pad(50, 42.7, 4.9, 0.014, 0); pad(57, 42.7, 4.9, 0.009, 0.2); petik(74, 42.9, 0.04, 0.2); petik(69, 43.4, 0.035, -0.2); pola(45.3, 47.45, 104, [62, 0, 66, 0, 69, 0, 66, 0], [38, 45], 0.038);
  // 47,45–50,65 lele mengekor: langkah pizz
  pad(55, 47.3, 3.4, 0.009, 0); pola(47.45, 50.65, 100, [67, 69, 71, 69], [43, 43, 50, 50], 0.04);
  // 50,65–54,89 galon tertawa lagi
  pad(55, 50.5, 4.4, 0.009, 0); pola(50.65, 54.89, 116, [67, 0, 71, 69, 67, 0, 74, 71], [43, 50], 0.04);
  // 54,89–59,5 malam mengintip: A minor rendah, langkah pelan, berhenti saat tertidur
  pad(45, 54.8, 4.8, 0.013, 0); pad(52, 54.8, 4.8, 0.007, 0.2); pola(54.9, 58.6, 84, [0, 69, 0, 68], [33, 33, 36, 33], 0.035);
  // 59,5–64,5 pagi: galian misterius, bebek tidur
  pad(48, 59.4, 5.2, 0.012, 0); pad(55, 59.4, 5.2, 0.008, 0.2); pola(59.6, 64.4, 88, [72, 0, 76, 74, 0, 72, 0, 67], [48, 43], 0.034);
  // 64,5–70,3 nyerah "wah-wah" lalu sombong
  [64, 63, 62, 61].forEach((m, j) => petik(m, 64.6 + j * 0.32, 0.05, 0)); pad(43, 66.1, 4.3, 0.011, 0); pola(66.2, 70.2, 92, [67, 0, 71, 0, 74, 72, 71, 0], [43, 50], 0.036);
  // 70,3–73,9 badai: drone D minor + timpani
  timpani(70.3, 0.7); pad(38, 70.3, 3.8, 0.022, 0); pad(41, 70.3, 3.8, 0.014, 0.2); pad(45, 70.9, 3.2, 0.01, -0.2); timpani(72.4, 0.35);
  // 73,9–78,2 banjir rata: tegang, sepi, pulsa rendah; ketuk Pak Sarmin sia-sia
  pad(38, 73.8, 4.6, 0.016, 0); pad(44, 73.8, 4.6, 0.009, 0.2); for (let t = 74.0; t < 78.1; t += 0.7) pizz(38, t, 0.05, -0.2); petik(57, 77.7, 0.05, 0);
  // 78,2–81,28 ketukan Dia: senyap, lalu naik ke bergolak
  pad(50, 78.2, 3.1, 0.012, 0); [62, 65, 69, 72, 74].forEach((m, j) => pad(m, 79.0 + j * 0.15, 2.2 - j * 0.15, 0.009, j % 2 ? 0.2 : -0.2)); timpani(79.8, 0.55);
  // 81,28–87,88 BUKTI: terang (C mayor), galon jenaka di akhir
  pad(48, 81.2, 6.7, 0.016, 0); pad(60, 81.2, 6.7, 0.012, 0); pad(64, 81.2, 6.7, 0.011, 0.2); pola(81.3, 85.7, 108, [72, 76, 79, 76, 72, 79, 84, 79], [48, 43], 0.045); pola(85.8, 87.8, 116, [79, 0, 76, 74, 72, 0, 74, 76], [43, 48], 0.04);
  // 87,88–90,62 Dia senyum: akor hangat
  pad(53, 87.8, 2.9, 0.014, 0); pad(57, 87.8, 2.9, 0.01, 0.2); pad(60, 87.8, 2.9, 0.009, -0.2); petik(77, 88.3, 0.04, 0.2); petik(81, 90.1, 0.035, -0.2);
  // 90,62–101,77 "Konon": arpeggio lembut, teluk berkilau, kilas
  const AKOR = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], BAS = [48, 43, 45, 41];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const ak = AKOR[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(ak[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BAS[k % 4], t, v * 1.9, -0.2); } };
  pad(48, 90.5, 11.3, 0.01, 0); arp(90.62, 101.77, 96, 0.032); [84, 88, 91].forEach((m, j) => petik(m, 96.15 + j * 0.13, 0.03, 0.3));
  // 101,77–107,68 angka: tempo & isi naik
  arp(101.77, 105.3, 108, 0.036); timpani(103.6, 0.25); arp(105.3, 107.68, 100, 0.032);
  // 107,68–112,64 kesimpulan hangat, hening sebelum "lelenya" (111,5), lalu satu akor
  pad(48, 107.5, 4.0, 0.015, 0); pad(55, 107.5, 4.0, 0.011, 0.2); pad(64, 107.5, 4.0, 0.009, -0.2); pola(107.7, 111.2, 80, [72, 0, 67, 0, 69, 0, 64, 0], [48, 43], 0.034);
  pad(53, 111.7, 1.1, 0.012, 0); pad(57, 111.7, 1.1, 0.009, 0.2); petik(81, 111.75, 0.04, 0);
  // 112,64–117,5 "Oh iya": motif hook versi mayor (loop ke awal)
  timpani(112.64, 0.25); pad(50, 112.5, 5.0, 0.013, 0); pad(57, 112.5, 5.0, 0.01, 0.2); pola(112.7, 117.5, 112, [62, 0, 66, 67, 69, 0, 67, 66], [38, 45], 0.046);
}, 72.0);

// ---------------- SFX [detik, nama, volume, durasi?, rate?] — HEMAT & PELAN: hanya aksi penting ----------------
const EV = [], e = (t, n, v, d, r) => EV.push([t, n, v, d, r]);
const tok3 = (ts, v) => ts.forEach((t) => e(t, "ember", v * 1.2));   // ember plastik: sampel sintetis _sfx/ember.wav (dinding plastik bergema)
e(6.07, "burung", 0.016, 17.0); e(26.67, "burung", 0.016, 28.0); e(59.5, "burung", 0.02, 5.0); e(81.28, "burung", 0.018, 15.3); e(101.77, "burung", 0.014, 5.9);   // suasana kampung siang/pagi
tok3([2.02, 2.32, 2.62], 0.24); e(1.55, "cipak", 0.08); e(2.85, "splash", 0.07); e(3.75, "cipak", 0.06);      // HOOK: tabur, tok-tok-tok, lele berebut
tok3([13.14, 13.49, 13.84], 0.09);                                                                              // ketukan di latar (hari pertama)
e(9.55, "byurKecil", 0.08);                                                                                     // serok diangkat dari air
e(15.5, "pop", 0.05); e(17.9, "cipak", 0.06);                                                                   // ikon "?"; lele gendut berebut
e(20.47, "plok", 0.09); e(21.17, "plok", 0.08);                                                                 // tepuk karung pelet
e(33.1, "mesin", 0.05, 2.2); e(35.55, "pop", 0.05);                                                             // motor galon berhenti; HEHE
e(40.05, "cipak", 0.08); e(41.45, "cipak", 0.08);                                                               // tabur menantang
tok3([44.1, 44.45, 44.8], 0.2); e(45.2, "cipak", 0.05);                                                         // sorenya, tok-tok-tok
[54.89, 56.4, 57.9].forEach((t) => e(t, "krik", 0.035)); e(55.7, "ding", 0.045); e(57.22, "cangkul", 0.1); e(58.3, "dengkur", 0.06); e(59.14, "duk", 0.2);   // malam: lihat (!), cangkul, ketiduran, terantuk
e(64.75, "tuing1", 0.05);                                                                                       // keringat nyerah
e(70.3, "boom", 0.22); e(70.3, "hujan", 0.16, 3.6); e(73.9, "hujan", 0.06, 7.4); e(73.9, "gemericik", 0.05, 4.2);   // guntur & hujan; banjir
e(76.2, "emberPanik", 0.1, 3.5);                                                                                  // ketuk panik Pak Sarmin (diem)
tok3([78.82, 79.17, 79.52], 0.22); e(79.8, "byurPanjang", 0.13, 1.5); e(79.85, "splash", 0.1); e(80.15, "ding", 0.04);   // Dia mengetuk: air bergolak, Pak Sarmin kaget
e(82.3, "gemericik", 0.04, 3.0); e(84.2, "splash", 0.05);                                                       // surut: sepi | penuh lele
tok3([91.44, 91.79, 92.14], 0.16); e(92.4, "cipak", 0.05);                                                      // Konon: ketukan, lele menyembul
tok3([93.17, 93.47, 93.77], 0.14); e(95.9, "cipak", 0.06);                                                      // ketuk lalu dikasih makan
e(96.1, "ombak", 0.06, 2.5); e(96.15, "ding", 0.035);                                                           // teluk Jepang: bunyi pelampung
e(98.6, "whoosh", 0.06); e(100.47, "cangkul", 0.07);                                                            // kilas dikuras & digali
e(101.95, "pop", 0.05); e(103.6, "kaching", 0.08);                                                              // 2.000 ekor; Rp5 juta
e(106.9, "cipak", 0.06);                                                                                        // segenggam pelet
tok3([109.65, 110.0, 110.35], 0.2);                                                                             // tok-tok-tok di kolamnya sendiri
tok3([113.41, 113.71, 114.01], 0.16); tok3([116.26, 116.56, 116.86], 0.18);                                    // Oh iya: bebek hafal tiga ketukan
[113.86, 114.51, 115.15, 115.79, 116.44, 117.08].forEach((t) => e(t, "byurKecil", 0.05));                       // bebek masuk air satu per satu

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = [];
EV.forEach(([t, n, v, d, r], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000);
  filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${r ? `asetrate=${Math.round(44100 * r)},aresample=44100,` : ""}${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.25)}:d=0.25,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur: musik tak putus (malam & banjir sedikit lebih pelan), sidechain ke VO; master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]atrim=0:${DUR},loudnorm=I=-22.5:TP=-6,volume=0.8:enable='between(t,54.89,59.5)+between(t,73.9,78.2)'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f, af) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", af || "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-ketuk.m4a")]);
console.log("Selesai", EV.length, "SFX · loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-ketuk.m4a")), "LUFS");
