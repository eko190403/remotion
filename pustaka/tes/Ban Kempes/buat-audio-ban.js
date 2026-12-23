// AUDIO "BAN KEMPES" -> audio-ban.m4a (VO vo/final.wav + SFX + BGM sintetis). Jalankan: node buat-audio-ban.js
// Gaya @jadi_gini_ya: musik tipis tak putus di bawah VO, ikut mood tiap ketukan (suasana-ikut-naskah):
//   hook penasaran-jenaka (D minor pizz) -> aturan galian lugas (G) -> Pak Darmin bangga (mars C) -> ejekan (G nakal)
//   -> seminggu kemudian pagi/sore ringan (F) -> Darmin terganggu tegang-jenaka (D minor), psss = musik tersentak -> tukang tambal ketawa
//   -> gerah ngebut (A minor cepat) + panel terbelah (pad tenang di atasnya) -> malam hujan murung -> pagi lembek tegang -> "Dua meter" musik berhenti, BLOP
//   -> amblas berderet (pizz turun tiap "amblas") -> truk kempes lewat tenang-heroik (C) -> Darmin kecut (A minor lambat)
//   -> "Ternyata" arpeggio C–G–Am–F naik -> hitungan uang -> hangat -> "Oh iya" nakal -> JEDA HENING -> "Truk Pak Darmin." hentak + motif hook (loop).
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"); fs.mkdirSync(DIR, { recursive: true });
global.window = {}; eval(fs.readFileSync(path.join(__dirname, "kata-ban.js"), "utf8"));
const KATA = window.KATA_BAN, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
const T = (b, k) => BRS[b][Math.min(k || 0, BRS[b].length - 1)][1], TA = (b) => BRS[b][BRS[b].length - 1][2];
const DUR = +(TA(30) + 0.95).toFixed(2), TB = TA(18) + 0.05;   // TB = benturan momen aksi (slow-mo di jeda VO 2,0 dtk)
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }), path.join(TES, "_sfx_ep3")];
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f) && !f.startsWith(DIR + path.sep + "sfx") ) return f; } throw new Error("sampel tidak ada: " + n); };
const PANJANG = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const VO = path.join(__dirname, "vo", "final.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
const HENING = [TA(30) - 2.6 + 0.0, T(30, 12) - 0.02];   // jeda sebelum punchline (diisi di bawah: dari akhir "pertama." s/d "Truk")
HENING[0] = T(30, 11) + 0.5;
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani, detak }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const HOOK = [62, 0, 65, 64, 62, 0, 69, 67], BHOOK = [38, 38, 45, 43];
  // dasar tak putus ala referensi: drone D sangat tipis sepanjang video + pengisi jeda "Dua meter" & jeda punchline
  for (let t = 0; t < DUR; t += 8) pad(38, t, Math.min(8.6, DUR - t), 0.004, 0);
  pad(45, T(18, 0) - 0.1, TB - T(18, 0) + 0.2, 0.02, 0); pad(52, T(18, 0) - 0.1, TB - T(18, 0) + 0.2, 0.006, 0.2);
  pad(55, T(30, 11) + 0.3, T(30, 12) - T(30, 11), 0.02, 0); pad(62, T(30, 11) + 0.3, T(30, 12) - T(30, 11), 0.006, -0.2);
  // 01–02 hook: psss = petikan menurun, lalu pizz penasaran
  timpani(0.12, 0.45); pad(50, 0, 4.9, 0.012, 0); [81, 77, 74, 69].forEach((m, j) => petik(m, 0.15 + j * 0.09, 0.03, j % 2 ? 0.3 : -0.3));
  pola(0.75, 4.9, 112, HOOK, BHOOK, 0.045); [3.3, 3.62, 3.94].forEach((t, j) => pizz(74 - j * 3, t, 0.07, 0.2));
  // 03–04 aturan galian: lugas (G)
  pad(55, 4.9, 8.2, 0.012, 0); pad(62, 4.9, 8.2, 0.008, 0.2); pola(T(3, 0), T(5, 0), 100, [67, 0, 71, 0, 74, 0, 71, 0], [43, 50], 0.035); timpani(T(4, 7), 0.22);
  // 05 Pak Darmin bangga: mars (C)
  pad(48, T(5, 0) - 0.1, TA(5) - T(5, 0) + 0.4, 0.013, 0); pola(T(5, 0), TA(5) + 0.2, 116, [72, 72, 76, 79, 76, 72, 74, 76], [36, 43], 0.044); timpani(T(5, 10), 0.25);
  // 06 ejekan "Ban baru kok dibuang anginnya, Bang?" (G nakal), dia senyum
  pad(55, T(6, 0) - 0.1, 2.7, 0.009, 0); pola(T(6, 0), T(7, 0), 126, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.042); petik(79, TA(6) + 0.2, 0.035, 0.2);
  // 07–09 seminggu kemudian: pagi ringan (F), sore hangat (8,2 "Sore"), tali tambang (petunjuk) tahan akor
  pad(53, T(7, 0), T(8, 2) - T(7, 0), 0.012, 0); pola(T(7, 0), T(8, 2), 104, [65, 69, 72, 69, 70, 69, 67, 69], [41, 48], 0.038);
  pad(53, T(8, 2), T(9, 5) - T(8, 2), 0.013, 0); pad(57, T(8, 2), T(9, 5) - T(8, 2), 0.009, 0.2); pola(T(8, 2), T(9, 5), 88, [72, 69, 65, 69], [41, 48], 0.034);
  pad(50, T(9, 5), T(10, 0) - T(9, 5) + 0.2, 0.014, 0); pad(57, T(9, 5), T(10, 0) - T(9, 5) + 0.2, 0.01, 0.2); petik(74, T(9, 5), 0.035, 0.2); petik(81, T(9, 7), 0.03, -0.2);
  // 10–11 Darmin parkir di sebelah, terganggu: tegang-jenaka (D minor); "psss" musik tersentak (diam 0,35 dtk)
  pad(50, T(10, 0), T(11, 9) - T(10, 0), 0.011, 0); pola(T(10, 0), T(11, 9) - 0.05, 108, [62, 0, 65, 64, 62, 0, 69, 0], [38, 45], 0.04);
  pizz(74, T(11, 9) + 0.02, 0.08, 0.2); pizz(62, T(11, 9) + 0.02, 0.08, -0.2);
  // 12–13 tukang tambal menahan tawa (G jenaka), jempol
  pad(55, T(12, 0), T(14, 0) - T(12, 0), 0.009, 0); pola(T(12, 0) + 0.1, T(14, 0), 120, [67, 71, 74, 79, 74, 71, 0, 71], [43, 47], 0.04); petik(83, TA(13), 0.035, 0.3);
  // 14 gerah -> ngebut subuh -> rit demi rit: A minor makin cepat
  pad(45, T(14, 0), T(15, 0) - T(14, 0), 0.012, 0); pola(T(14, 0), T(14, 4), 104, [69, 0, 72, 0], [45, 40], 0.036); pola(T(14, 4), T(15, 0), 132, [69, 72, 76, 72, 69, 72, 76, 81], [45, 40], 0.042);
  // 15 panel terbelah: pizz cepat (Darmin) + pad tenang panjang (dia); "Pelan-pelan" pizz berhenti
  pola(T(15, 0), T(15, 6), 132, [69, 0, 72, 0, 76, 0, 72, 0], [45, 40], 0.034); pad(57, T(15, 0), T(16, 0) - T(15, 0), 0.014, 0); pad(64, T(15, 0), T(16, 0) - T(15, 0), 0.01, 0.2); petik(76, T(15, 6), 0.03, 0); petik(72, T(15, 6) + 0.5, 0.028, 0);
  // 16 malam hujan: murung (D minor rendah, pelan)
  pad(38, T(16, 0), T(17, 0) - T(16, 0) + 0.2, 0.018, 0); pad(45, T(16, 0), T(17, 0) - T(16, 0) + 0.2, 0.011, 0.2); pad(53, T(16, 2), 1.6, 0.007, -0.2); petik(62, T(16, 0) + 0.1, 0.03, 0); petik(57, T(16, 2), 0.028, 0);
  // 17 pagi lembek, Darmin yakin turun: tegang pelan (A minor), denyut makin dekat
  pad(45, T(17, 0), T(18, 0) - T(17, 0), 0.013, 0); pola(T(17, 0), T(17, 5), 80, [0, 69, 0, 68], [33, 33], 0.03); pola(T(17, 5), T(18, 0) - 0.15, 116, [69, 68, 69, 71], [33, 36], 0.036);
  // 18 "Dua meter." -> musik berhenti, BLOP = timpani
  // MOMEN AKSI: riser -> hentak benturan -> slow-mo (dengung sangat rendah + detak jantung) -> riser kembali normal
  for (let j = 0; j < 8; j++) petik(64 + j, TB - 0.42 + j * 0.05, 0.022 + j * 0.003, j % 2 ? 0.3 : -0.3);
  timpani(TB, 0.9); timpani(TB + 0.02, 0.6); pad(28, TB, 2.0, 0.05, 0); pad(35, TB + 0.15, 1.85, 0.025, 0.2); [TB + 0.4, TB + 1.05].forEach((t) => detak(t, 0.45));
  for (let j = 0; j < 8; j++) petik(62 + j * 1.5, TB + 1.32 + j * 0.05, 0.022 + j * 0.003, j % 2 ? 0.3 : -0.3); timpani(TB + 1.75, 0.4);
  // 19 amblas berderet: pizz turun tiap "amblas"
  pad(40, T(19, 0), T(20, 0) - T(19, 0), 0.012, 0); [T(19, 2), T(19, 4), T(19, 5), T(19, 6)].forEach((t, j) => [64, 60, 57].forEach((m, i) => pizz(m - j * 2, t + i * 0.1, 0.06, i % 2 ? 0.2 : -0.2)));
  // 20 truk kempes lewat: tenang-heroik (C), petik lambat
  pad(48, T(20, 0), T(21, 0) - T(20, 0) + 0.2, 0.014, 0); pad(55, T(20, 0), T(21, 0) - T(20, 0) + 0.2, 0.01, 0.2); pad(64, T(20, 6), 1.8, 0.008, -0.2); pola(T(20, 0), T(21, 0), 76, [72, 76, 79, 76], [36, 43], 0.034);
  // 21 berhenti, turun, ambil tali: lanjut C santai
  pad(48, T(21, 0), T(22, 0) - T(21, 0), 0.012, 0); pola(T(21, 0), T(22, 0), 96, [72, 0, 74, 76, 79, 0, 76, 0], [36, 43], 0.035);
  // 22–24 Darmin kecut: A minor lambat (sedih-lucu), dialog jarang
  pad(45, T(22, 0), T(25, 0) - T(22, 0), 0.014, 0); pad(52, T(22, 0), T(25, 0) - T(22, 0), 0.009, 0.2); pola(T(22, 0), T(23, 0), 66, [69, 0, 67, 0, 64, 0, 62, 0], [33], 0.03);
  petik(64, T(23, 0), 0.028, 0); petik(72, T(24, 0), 0.032, 0.2); timpani(TA(24) + 0.2, 0.2);
  // 25–26 "Ternyata": arpeggio C–G–Am–F; 27 hitungan uang tempo naik; kaching di "Sejuta"
  const AKOR = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], BAS = [48, 43, 45, 41];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const ak = AKOR[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(ak[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BAS[k % 4], t, v * 1.9, -0.2); pad(ak[0], t, B * 4 + 0.3, 0.011, 0); } };
  arp(T(25, 0), T(27, 0), 96, 0.032); arp(T(27, 0), T(28, 0), 112, 0.036); timpani(T(27, 10), 0.3); [84, 88, 91].forEach((m, j) => petik(m, T(27, 10) + j * 0.1, 0.035, 0.3));
  // 28–29 modalnya angin, dompetnya: hangat (C), tahan
  pad(48, T(28, 0), T(30, 0) - T(28, 0), 0.014, 0); pad(55, T(28, 0), T(30, 0) - T(28, 0), 0.01, 0.2); pad(64, T(29, 4), T(30, 0) - T(29, 4), 0.009, -0.2); pola(T(28, 0), T(30, 0), 92, [72, 76, 79, 84, 79, 76], [36, 43], 0.034);
  // 30 "Oh iya" nakal (G) -> HENING -> "Truk Pak Darmin." hentak + motif hook (menyambung ke awal)
  pad(55, T(30, 0), HENING[0] - T(30, 0), 0.01, 0); pola(T(30, 0), HENING[0], 120, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.04);
  timpani(T(30, 12), 0.5); pizz(62, T(30, 12), 0.09, -0.2); pizz(74, T(30, 12), 0.08, 0.2); pad(50, T(30, 12), DUR - T(30, 12), 0.013, 0); pola(T(30, 13), DUR, 112, HOOK, BHOOK, 0.045);
}, 73.0);

// ---------------- SFX [detik, nama, volume, durasi?, ulang?] — HEMAT & PELAN: hanya aksi penting ----------------
const EV = [], e = (t, n, v, d, u, r, b) => EV.push([t, n, v, d, u, r, b]);
e(0.15, "desis", 0.11, 1.3);                                         // HOOK psss ban baru
e(T(2, 0) + 0.02, "desis", 0.07, 0.45); e(T(2, 0) + 0.4, "desis", 0.06, 0.45);   // enam-enamnya
e(T(4, 9), "kaching", 0.06);                                         // dua ratus ribu
e(T(6, 0) - 0.4, "langkah", 0.04, 1.0);                              // Darmin menghampiri
e(T(8, 0) + 0.1, "desis", 0.06, 0.9);                                // pagi dikempesin
e(T(8, 2), "mesin", 0.05, 1.0);                                      // sore: truk masuk bengkel
e(T(8, 3), "desis", 0.045, 1.6);                                     // kompresor mengisi
e(T(10, 0), "mesin", 0.06, 1.8, true);                               // Darmin parkir di sebelah
e(T(11, 9), "desis", 0.09, 0.55); e(T(11, 9) + 0.02, "boom", 0.045, 0.6, false, 1.6);   // psss! + hentakan impact frame
e(T(12, 0) + 0.1, "langkah", 0.04, 1.4); e(T(12, 4), "tawa", 0.035, 1.2);   // tukang tambal lewat, nahan ketawa
e(T(14, 4), "mesin", 0.07, 2.0, true); e(T(14, 9), "mesin", 0.05, 1.2, true);   // ngebut subuh; rit demi rit
e(T(15, 0), "mesin", 0.035, 2.2, true); e(T(15, 0) + 0.3, "desis", 0.035, 2.2);  // panel terbelah
e(T(16, 0), "hujan", 0.07, 2.4); e(T(16, 2), "hujan", 0.06, 1.5); e(T(16, 1), "boom", 0.035);   // malam hujan deras, guntur jauh
e(T(17, 0), "gemericik", 0.03, 3.0);                                 // dasar kali basah
e(T(17, 7), "mesin", 0.06, 1.5, true);                               // Darmin turun
e(T(18, 0), "mesin", 0.1, TB - T(18, 0), true, 1.2); e(T(18, 0) + 0.05, "swish", 0.08, null, false, 0.8);   // "Dua meter": meraung + speed ramp
e(TB, "boom", 0.24); e(TB + 0.02, "blub", 0.16, 2.0, false, 0.55); e(TB + 0.08, "boom", 0.13, 1.8, false, 0.45);   // BENTURAN + gloop & gemuruh dilambatkan
e(TB + 1.3, "swish", 0.1, null, false, 0.9, true); [TB + 1.6, TB + 1.75, TB + 1.9, TB + 2.1].forEach((t, j) => e(t, "plok", 0.07 - j * 0.01));   // whoosh terbalik, lumpur jatuh
e(T(19, 2), "blub", 0.06, 0.8); e(T(19, 4), "blub", 0.06, 0.8); e(T(19, 6), "plok", 0.06);   // amblas berderet
e(T(20, 0), "mesin", 0.04, 2.6, true); e(T(20, 6) + 0.1, "blub", 0.04, 0.9, false, 0.8);   // truk kempes lewat pelan; riak lumpur
e(T(21, 6), "pintu", 0.05, 1.0); e(T(21, 7) + 0.4, "srek", 0.05);   // turun; ambil tali
e(TA(24) + 0.1, "katrol", 0.06); e(TA(24) + 0.9, "mesin", 0.05, 1.0, true); e(TA(24) + 1.3, "blub", 0.05, 0.7);   // pasang tali; ditarik keluar
e(T(25, 1), "swish", 0.04);                                          // diagram muncul
e(T(27, 0) + 0.2, "katrol", 0.045); e(T(27, 8), "katrol", 0.045); e(T(27, 10), "kaching", 0.08); e(T(27, 10) + 0.15, "srek", 0.04, 1.2);   // tarikan; sejuta
e(T(28, 1), "desis", 0.05, 0.9);                                     // modalnya, angin
e(T(29, 0) + 0.45, "tuk", 0.06); e(T(29, 0) + 0.85, "tuk", 0.06);   // menepuk ban
e(T(30, 8), "katrol", 0.04);                                         // kilas tarikan pertama
e(TA(30) + 0.38, "desis", 0.05, 0.5);                                // loop ke hook

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = [];
EV.forEach(([t, n, v, d, u, r, b], i) => { const f = SAMPEL(n); inp.push("-i", f); const ms = Math.round(t * 1000), lp = (u ? `aloop=loop=-1:size=${Math.round(PANJANG(f) * 44100)},` : "") + (b ? "areverse," : "") + (r && r !== 1 ? `asetrate=${Math.round(44100 * r)},aresample=44100,` : "");
  filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${lp}${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.25)}:d=0.25,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur ala @jadi_gini_ya (diukur 6 video 4,7–16 jt): musik tak pernah hening, ±9 dB di bawah VO; jeda punchline & "Dua meter" musik hanya turun ke 30%, malam sedikit pelan, sidechain ke VO; master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]atrim=0:${DUR},loudnorm=I=-28.5:TP=-8,volume=0.8:enable='between(t,${T(16, 0)},${T(17, 0)})',volume=0.7:enable='between(t,${HENING[0].toFixed(2)},${(T(30, 12) - 0.02).toFixed(2)})+between(t,${T(18, 0).toFixed(2)},${TB.toFixed(2)})',lowpass=f=900:enable='between(t,${(TB + 0.15).toFixed(2)},${(TB + 1.4).toFixed(2)})'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7,lowpass=f=900:enable='between(t,${(TB + 0.15).toFixed(2)},${(TB + 1.4).toFixed(2)})'[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f, af) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", af || "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-ban.m4a")]);
console.log("Selesai", EV.length, "SFX · DUR", DUR, "· loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-ban.m4a")), "LUFS");
