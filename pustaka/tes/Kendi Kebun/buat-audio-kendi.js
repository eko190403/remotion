// AUDIO "KENDI KEBUN" v5 -> audio-kendi.m4a (VO vo/vo-kendi.wav + SFX + BGM sintetis, 115,9 dtk; waktu dipetakan vo/petakan-waktu.py). Jalankan: node buat-audio-kendi.js
// Gaya @jadi_gini_ya: narator bercerita santai, musik tipis tak putus di bawah VO, ikut mood tiap ketukan (aturan suasana-ikut-naskah):
//   hook misterius (D minor) -> kemarau kering -> ledekan Ujang pizz menggoda (G) -> petunjuk lembut + kilau kendi -> timba Senin-Kamis tenang (F)
//   -> Ujang sibuk tempo cepat -> dilema "Mau dibilang…?" pizz bertanya -> tukang sayur jenaka (G), tahan saat seruput
//   -> murung surut/layu (D minor drone) -> kontras hijau (C mayor) -> malam mengendap (A minor rendah + jangkrik) -> takjub akar
//   -> "Konon" arpeggio lembut -> angka berderet naik bertahap -> kesimpulan hangat -> "Oh iya" motif hook versi mayor.
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR = 115.91; fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }), path.join(TES, "_sfx_ep3")];
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const VO = path.join(__dirname, "vo", "vo-kendi.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const HOOK = [62, 65, 69, 65, 64, 65, 62, 57], BHOOK = [38, 38, 41, 45];
  // 0–8,2 hook misterius (senja)
  timpani(0.25, 0.55); pad(50, 0, 8.5, 0.012, 0); pola(0.05, 8.2, 108, HOOK, BHOOK, 0.05);
  // 8,2–13,3 kemarau kering: drone A + petikan jarang
  pad(45, 8.0, 5.6, 0.016, 0); pad(52, 8.0, 5.6, 0.009, 0.2); pola(8.3, 13.3, 60, [69, 0, 68, 0], null, 0.03);
  // 13,3–19,45 ledekan Ujang: pizz menggoda (G)
  pad(55, 13.1, 6.6, 0.009, 0); pola(13.3, 19.45, 120, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.045);
  // 19,45–23,6 pompa sok: G naik sedikit, tegas
  pad(55, 19.3, 4.5, 0.01, 0); pola(19.45, 23.6, 126, [67, 71, 74, 79, 74, 71], [43, 47, 50], 0.045);
  // 23,6–31,35 seminggu kemudian + petunjuk lembut (A minor), kilau di kendi mengilap 29,3
  pad(45, 23.4, 8.2, 0.013, 0); pad(52, 23.4, 8.2, 0.008, 0.2); pola(23.6, 31.35, 92, [69, 72, 76, 72, 74, 72], [45, 40], 0.04); [81, 84, 88].forEach((m, j) => petik(m, 29.45 + j * 0.13, 0.035, 0.3));
  // 31,35–37,0 Senin & Kamis menimba: tenang (F)
  pad(53, 31.2, 6.0, 0.013, 0); pad(57, 31.2, 6.0, 0.009, 0.2); pola(31.35, 37.0, 84, [65, 69, 72, 69], [41, 48], 0.038);
  // 37,0–40,45 Ujang sibuk: tempo cepat
  pad(53, 36.9, 3.58, 0.01, 0); pola(37.0, 39.44, 138, [65, 69, 72, 69, 70, 69, 67, 69], [41, 48], 0.042);
  // 40,45–46,15 dilema: pizz bertanya (naik) lalu menjawab (turun) per kalimat
  pad(50, 39.36, 7.7, 0.011, 0); [[39.54, [62, 64, 66]], [41.34, [69, 67, 65]], [43.33, [62, 64, 66]], [45.38, [69, 67, 65]]].forEach(([t, ns]) => ns.forEach((m, j) => pizz(m, t + j * 0.22, 0.06, j % 2 ? 0.2 : -0.2)));
  // 46,15–52,75 tukang sayur jenaka (G), 52,75–54,75 tahan satu akor saat seruput
  pad(55, 46.97, 3.31, 0.009, 0); pola(47.01, 49.99, 116, [67, 0, 71, 69, 67, 0, 74, 71], [43, 50], 0.042); pad(55, 49.99, 2.8, 0.015, 0); pad(59, 49.99, 2.8, 0.011, 0.2); petik(79, 50.41, 0.045, 0.2);
  // 54,75–65,3 murung: sumur surut, pompa nyedot angin, kebun layu (drone pucat, petikan jarang)
  pad(38, 52.24, 10.2, 0.02, 0); pad(41, 52.24, 10.2, 0.012, 0.2); pola(52.79, 62.06, 54, [62, 60, 57, 0], null, 0.03); timpani(58.68, 0.18);
  // 65,3–69,5 kontras hijau terang (C mayor), harga melonjak
  timpani(62.19, 0.6); pad(48, 62.19, 3.86, 0.02, 0); pad(60, 62.19, 3.86, 0.016, 0); pad(64, 62.19, 3.86, 0.014, 0.2); pad(67, 62.19, 3.86, 0.014, -0.2); pola(62.19, 65.86, 126, [72, 76, 79, 84], [48, 43], 0.055);
  // 69,5–76,3 malam mengendap (A minor rendah, langkah pizz)
  pad(45, 65.8, 6.52, 0.012, 0); pola(65.92, 72.04, 96, [0, 69, 0, 68], [33, 33, 36, 33], 0.04);
  // 76,3–78,4 takjub: akar membungkus kendi
  [57, 60, 64, 69, 72].forEach((m, j) => pad(m, 71.85 + j * 0.12, 2.5 - j * 0.12, 0.011, j % 2 ? 0.2 : -0.2));
  // 78,4–88,0 "Konon": arpeggio lembut C–G–Am–F
  const AKOR = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], BAS = [48, 43, 45, 41];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const ak = AKOR[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(ak[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BAS[k % 4], t, v * 1.9, -0.2); pad(ak[0], t, B * 4 + 0.3, 0.011, 0); } };
  arp(74.01, 82.76, 96, 0.032);
  // 82,8–95,45 angka berderet: arpeggio sama, tempo & isi naik bertahap
  arp(82.76, 88.6, 108, 0.036); arp(88.6, 95.45, 116, 0.04); timpani(90.02, 0.3);
  // 95,45–102,9 PAYOFF Ujang ganti papan: motif ledekan Ujang (G pizz) kembali, jenaka
  pad(55, 95.3, 7.7, 0.01, 0); pola(95.45, 102.9, 120, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.042); [79, 83, 86].forEach((m, j) => petik(m, 101.45 + j * 0.13, 0.035, 0.3));
  // 102,9–107,7 kesimpulan hangat
  pad(48, 102.7, 5.2, 0.016, 0); pad(55, 102.7, 5.2, 0.012, 0.2); pad(64, 102.7, 5.2, 0.01, -0.2); pola(102.9, 107.69, 80, [72, 0, 67, 0, 69, 0, 64, 0], [48, 43], 0.034);
  // 107,0–115,6 "Oh iya": motif hook versi mayor (loop ke awal)
  timpani(107.69, 0.25); pad(50, 107.51, 8.4, 0.014, 0); pad(57, 107.51, 8.4, 0.011, 0.2); pola(107.69, 115.91, 112, [62, 66, 69, 66, 64, 66, 62, 57], [38, 38, 42, 45], 0.046);
}, 71.0);

// ---------------- SFX [detik, nama, volume, durasi?] — HEMAT & PELAN: hanya aksi penting ----------------
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
e(8.2, "burung", 0.02, 44.63); e(62.19, "burung", 0.022, 3.73); e(82.76, "burung", 0.018, 33.15);   // suasana kampung (sangat pelan), hilang saat murung & malam
e(0.22, "cangkul", 0.26); e(3.2, "buk", 0.16); e(3.75, "plok", 0.07); e(4.1, "plok", 0.06);   // hook: cangkul, kendi jatuh, tepuk debu
e(5.65, "gemericik", 0.1, 1.1); e(7.37, "tuk", 0.14);                                      // air dituang; batu menutup mulut kendi
e(8.3, "angin", 0.06, 4.8);                                                                 // kemarau
e(19.5, "mesin", 0.05, 4.0);                                                                // pompa Ujang menyala
e(29.55, "kilau", 0.07);                                                                    // PETUNJUK: kendi mengilap dibelai
e(31.5, "katrol", 0.08, 2.4); e(34.3, "plip", 0.07); e(36.05, "pop", 0.06);                 // timba turun; ember penuh; "Cuma dua"
e(37.0, "mesin", 0.05, 3.38); e(37.0, "gemericik", 0.05, 1.55);                            // Ujang menyiram tiap pagi
e(47.03, "derit", 0.05, 1.25);                                                                // roda gerobak sayur
e(51.14, "seruput", 0.12);                                                                   // Mbah menyeruput teh
e(52.61, "angin", 0.06, 9.45); e(55.68, "katrol", 0.07, 1.12); e(56.85, "plip", 0.09);        // surut; timba sampai ke sisa air
e(57.61, "mesin", 0.1, 1.07); e(58.68, "brebet", 0.11); e(59.4, "tik", 0.08);                // pompa meraung lalu nyedot angin, tetes terakhir
e(62.19, "wung", 0.2); e(64.48, "kaching", 0.09);                                             // kebun hijau; harga melonjak
e(65.92, "krik", 0.035, 8.18);                                                                // jangkrik malam
e(66.66, "srek", 0.07); e(68.32, "srut", 0.09); e(72.09, "wung", 0.1);                       // melangkahi pagar; kendi dicabut; akar terlihat
e(75.62, "plip", 0.05); e(78.42, "plip", 0.05);                                               // air menembus pori
e(82.88, "pop", 0.06); e(85.82, "pop", 0.05); e(87.25, "pop", 0.05); e(88.76, "pop", 0.05); e(90.09, "kaching", 0.08); e(93.16, "pop", 0.06);   // angka berderet
e(98.85, "coret", 0.08); e(100.65, "srek", 0.06); e(101.45, "pop", 0.06);                  // payoff: SEWA POMPA dicoret, ditulis DICARI KENDI BEKAS
e(107.74, "kilau", 0.07); e(111.43, "gemericik", 0.08, 0.8); e(112.9, "seruput", 0.1); e(115.19, "ting", 0.06);   // "Oh iya": kendi mengilap, tuang, minum, senyum

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = []; EV.forEach(([t, n, v, d], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.25)}:d=0.25,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); }); filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur ala Dasiman: musik tak putus, murung & malam sedikit lebih pelan, sidechain ke VO; master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]atrim=0:${DUR},loudnorm=I=-26:TP=-6,volume=0.75:enable='between(t,52.55,62.19)+between(t,65.92,74.01)'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f, af) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", af || "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-kendi.m4a")]);
console.log("Selesai", EV.length, "SFX · loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-kendi.m4a")), "LUFS");
