// AUDIO "LAYANGAN SAWAH" -> audio-layang.m4a (VO Denas vo/vo_jeda.wav + SFX + BGM sintetis). Jalankan: node buat-audio-layang.js
// Musik tipis tak putus, ikut mood naskah v5 (14 paragraf):
//   hook misteri-jenaka (F) -> Mbah hangat (C pelan) -> Juki sombong (G nakal) -> pindah ke sawah mantap, anak ngakak (G) -> tiap sore penasaran (D minor pizz)
//   -> galah dibawa, Juki ngakak (G nakal) -> berhari-hari sepi: musik turun (A minor pelan) -> Sabtu riuh (C) -> putus: tegang tipis, meluncur terangkat
//   -> "satu lagi" menanjak (C terang) -> yang kalah datang, Raka unggul (F riang) -> penjelas penasaran (D minor) -> bandara ringan -> "Galahnya?" diam setengah ketukan, "Umpan." petik
//   -> sore habis hangat (F) -> malam kotak musik lembut -> minggu depan nakal (G) -> musik berhenti sebelum "Dari halamannya." -> petik penutup.
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"); fs.mkdirSync(DIR, { recursive: true });
global.window = {}; eval(fs.readFileSync(path.join(__dirname, "kata-layang.js"), "utf8"));
const KATA = window.KATA_LAYANG, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
const T = (b, k) => BRS[b][Math.min(k || 0, BRS[b].length - 1)][1], TA = (b) => BRS[b][BRS[b].length - 1][2];
const DUR = +(TA(14) + 2.4).toFixed(2);
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }).filter((d) => d !== DIR);
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const PANJANG = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const VO = path.join(__dirname, "vo", "vo_jeda.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
const DIAM0 = T(11, 0) - 0.05, DIAM1 = T(11, 1) - 0.05;   // "Galahnya?" musik diam -> "Umpan." masuk lagi
const HENTI = TA(13) + 0.1;                                // berhenti setengah ketukan sebelum "Dari halamannya."
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const blok = (a, b, akar, v) => { pad(akar, a, b - a + 0.2, v || 0.012, 0); pad(akar + 7, a, b - a + 0.2, (v || 0.012) * 0.7, 0.2); };
  const naik = (t, nada, v) => nada.forEach((m, j) => petik(m, t + j * 0.07, v || 0.03, j % 2 ? 0.3 : -0.3));
  const HOOK = [72, 0, 69, 72, 74, 72, 69, 0], BHOOK = [41, 48, 46, 48];
  for (let t = 0; t < DIAM0; t += 8) pad(41, t, Math.min(8.6, DIAM0 - t), 0.004, 0);   // dasar tak putus
  for (let t = DIAM1; t < HENTI; t += 8) pad(41, t, Math.min(8.6, HENTI - t), 0.004, 0);
  // 1 hook misteri-jenaka (F); "habis" petik naik
  naik(0.08, [84, 81, 77, 72]); blok(0, T(2, 0), 41, 0.012); pola(0.45, T(1, 11), 104, HOOK, BHOOK, 0.04); pola(T(1, 11), T(2, 0), 112, [77, 81, 84, 81], [41, 48], 0.036); naik(T(1, 15), [84, 88, 91]);
  // 2 Mbah meraut: hangat pelan (C) -> toko Juki sombong (G nakal)
  blok(T(2, 0), T(2, 7), 48, 0.012); pola(T(2, 0), T(2, 7), 80, [72, 0, 76, 0, 79, 0, 76, 0], [36], 0.026);
  blok(T(2, 7), T(3, 0), 43, 0.012); pola(T(2, 7), T(3, 0), 120, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.036); timpani(T(2, 21), 0.12);
  // 3 pindah ke sawah mantap -> anak ngakak (G)
  blok(T(3, 0), T(4, 0), 43, 0.012); pola(T(3, 0), T(3, 5), 108, [67, 0, 71, 0, 74, 0, 79, 0], [43], 0.032); pola(T(3, 5), T(4, 0), 128, [74, 71, 74, 79, 74, 71, 67, 0], [43, 50], 0.036);
  // 4 tiap sore: penasaran (D minor pizz mengendap)
  blok(T(4, 0), T(5, 0), 38, 0.010); { const B = 60 / 96; for (let t = T(4, 0), k = 0; t < T(5, 0) - 0.05; t += B / 2, k++) { const n = [38, 0, 41, 0, 45, 0, 41, 0][k % 8]; if (n) pizz(n, t, 0.05, k % 4 ? 0.2 : -0.2); if (k % 4 === 2) petik([69, 72, 65, 69][(k / 4 | 0) % 4], t, 0.022, 0.3); } }
  // 5 galah dibawa (naik pelan) -> Juki ngakak (G nakal)
  blok(T(5, 0), T(5, 9), 45, 0.012); pola(T(5, 0), T(5, 9), 100, [69, 72, 76, 81], [45], 0.03); timpani(T(5, 7), 0.12);
  blok(T(5, 9), T(6, 0), 43, 0.012); pola(T(5, 9), T(6, 0), 124, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.036);
  // 6 berhari-hari: sepi, musik turun (A minor pelan)
  blok(T(6, 0), T(7, 0), 45, 0.010); pola(T(6, 0), T(7, 0), 66, [69, 0, 0, 64, 0, 0, 60, 0], [45, 41], 0.022);
  // 7 Sabtu: riuh (C) naik
  [55, 60, 64, 67, 72].forEach((m, j) => pizz(m, T(7, 0) - 0.35 + j * 0.07, 0.05, j % 2 ? 0.2 : -0.2)); blok(T(7, 0), T(8, 0), 48, 0.014); pola(T(7, 0), T(8, 0), 132, [72, 76, 79, 84, 79, 76, 79, 84], [36, 43], 0.04);
  // 8 "Satu putus" tegang tipis (timpani) -> meluncur terangkat (F) -> "satu lagi" menanjak (C terang)
  timpani(T(8, 1) + 0.05, 0.16); blok(T(8, 0), T(8, 4), 41, 0.010);
  blok(T(8, 4), T(8, 12), 41, 0.013); pola(T(8, 4), T(8, 12), 112, [77, 81, 84, 89, 84, 81], [41, 48], 0.034);
  blok(T(8, 12), T(9, 0), 48, 0.014); pola(T(8, 12), T(9, 0), 126, [72, 76, 79, 84, 88, 84, 79, 76], [36, 43], 0.04); naik(T(8, 12), [84, 88]); naik(T(8, 14), [86, 89]); naik(T(8, 16), [88, 91, 96]);
  // 9 yang kalah datang; Raka unggul (F riang)
  blok(T(9, 0), T(10, 0), 41, 0.013); pola(T(9, 0), T(10, 0), 116, [77, 81, 84, 81, 77, 0, 81, 0], [41, 48], 0.036);
  // 10 "Bang Juki salah" melorot -> penjelas penasaran (D minor) -> bandara ringan (F) -> "angin geser, lapak geser" (D)
  [67, 62, 58, 55].forEach((m, i) => pizz(m, T(10, 0) + 0.05 + i * 0.13, 0.055, i % 2 ? 0.2 : -0.2));
  blok(T(10, 3), T(10, 14), 38, 0.012); pola(T(10, 3), T(10, 14), 100, [62, 0, 65, 64, 62, 0, 69, 0], [38, 45], 0.032); timpani(T(10, 12), 0.14);
  blok(T(10, 14), T(10, 22), 41, 0.012); pola(T(10, 14), T(10, 22), 104, [72, 77, 81, 77], [41, 48], 0.032);
  blok(T(10, 22), DIAM0, 38, 0.012); pola(T(10, 22), DIAM0, 104, [62, 65, 69, 65], [38, 45], 0.03);
  // 11 "Galahnya?" diam -> "Umpan." petik naik
  naik(DIAM1 + 0.02, [77, 81, 84, 89], 0.034);
  // 12 sore habis: hangat (F) -> malam: kotak musik lembut (C), "duit" petik
  blok(DIAM1, T(12, 9), 41, 0.013); pola(T(12, 0), T(12, 9), 96, [72, 77, 81, 77], [41, 48], 0.032); naik(T(12, 5), [84, 88, 91]);
  blok(T(12, 9), T(13, 0), 48, 0.011); pola(T(12, 9), T(13, 0), 84, [84, 79, 76, 79, 88, 79, 76, 79], [36], 0.022); naik(T(12, 17), [88, 91, 96], 0.026);
  // 13 minggu depan: nakal (G) -> berhenti sebelum punchline
  blok(T(13, 0), HENTI, 43, 0.012); pola(T(13, 0), HENTI, 120, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.036);
  // 14 "Dari halamannya." -> petik penutup jenaka
  naik(TA(14) + 0.15, [72, 77, 81, 84], 0.032); pad(41, TA(14) + 0.1, DUR - TA(14), 0.03, 0); pad(48, TA(14) + 0.5, DUR - TA(14) - 0.4, 0.02, 0.2); pola(TA(14) + 0.75, DUR - 0.3, 104, [84, 0, 81, 0, 77, 0], null, 0.026); petik(89, DUR - 1.1, 0.026, 0.2);
}, 73.0);

// ---------------- SFX [detik, nama, volume, durasi?, ulang?, rate?] — HEMAT & PELAN ----------------
const EV = [], e = (t, n, v, d, u, r) => EV.push([t, n, v, d, u, r]);
e(0.15, "angin", 0.022, 3.0);                                        // angin sore di sawah
e(T(1, 15) + 0.1, "kaching", 0.035);                                 // paling cepat habis
e(T(2, 0) + 0.3, "srek", 0.022, 1.4, false, 1.3);                    // meraut bambu
e(T(2, 9) + 0.2, "kresek", 0.03, 0.6);                               // layangan plastik
e(T(3, 0) + 0.15, "langkah", 0.03, 1.5);                             // memikul ke sawah
e(T(3, 5) + 0.1, "tawa", 0.03, 1.4);                                 // anak-anak ketawa
e(T(3, 10) + 0.45, "kunyah", 0.035, 1.0);                            // kerbau mengunyah
e(T(4, 9) + 0.6, "srek", 0.025, 0.7);                                // lapak digeser
e(T(5, 0) + 0.55, "duk", 0.04); e(T(5, 0) + 1.25, "duk", 0.04);      // galah ditancap 2x
e(T(5, 11), "tawaBesar", 0.03, 1.3);                                 // Juki ngakak
e(T(6, 0) + 0.2, "krik", 0.022, 1.8);                                // sepi
e(T(7, 1), "ramai", 0.028, 2.8);                                     // lapangan penuh
e(T(8, 1) + 0.05, "tik", 0.05);                                      // benang putus
e(T(8, 5), "wung", 0.035);                                           // meluncur
e(T(8, 10) + 0.15, "tuk", 0.035);                                    // nyangkut di galah
e(T(8, 12) + 0.1, "swish", 0.022); e(T(8, 14) + 0.1, "swish", 0.022); // satu lagi, satu lagi
e(T(9, 2), "lari", 0.03, 1.7);                                       // yang kalah lari
e(T(9, 13) + 0.1, "kertas", 0.03, 0.5);                              // layangan disodorkan
e(T(10, 2) + 0.1, "wahwah", 0.028);                                  // Juki salah
e(T(10, 5) + 0.1, "plak", 0.03);                                     // silang merah di peta
e(T(10, 10), "whoosh", 0.022);                                       // lintasan ikut angin
e(T(10, 14) + 0.1, "kibar", 0.03, 1.2);                              // kain merah berkibar
e(T(10, 22) + 0.2, "swish", 0.022);                                  // angin geser
e(T(11, 1) + 0.05, "ding", 0.035);                                   // Umpan.
e(T(12, 4) + 0.3, "kaching", 0.04);                                  // seratus layangan habis
e(T(12, 9) + 0.1, "krik", 0.02, 1.5);                                // malam
e(T(12, 17), "cring", 0.03, 0.6);                                    // ngitung duit
e(T(13, 4) + 0.1, "kibar", 0.03, 1.3);                               // kain berbalik
e(T(13, 15) + 0.1, "tuk", 0.03);                                     // nyangkut di galah toko
e(TA(14) + 0.45, "ting", 0.035);                                     // punchline

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = [];
EV.forEach(([t, n, v, d, u, r], i) => { const f = SAMPEL(n); inp.push("-i", f); const ms = Math.round(t * 1000), lp = (u ? `aloop=loop=-1:size=${Math.round(PANJANG(f) * 44100)},` : "") + (r && r !== 1 ? `asetrate=${Math.round(44100 * r)},aresample=44100,` : "");
  filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${lp}${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.25)}:d=0.25,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur: musik ±9 dB di bawah VO, sidechain ke VO; master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]apad=pad_dur=3,loudnorm=I=-28.5:TP=-8,atrim=0:${DUR}[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${(DUR - 0.3).toFixed(2)}:d=0.3[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f, af) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", af || "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-layang.m4a")]);
console.log("Selesai", EV.length, "SFX · DUR", DUR, "· loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-layang.m4a")), "LUFS");
