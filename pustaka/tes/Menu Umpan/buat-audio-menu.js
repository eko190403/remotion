// AUDIO "MENU UMPAN" v3 -> audio-menu.m4a (VO Denas vo/vo_final.wav + SFX + BGM sintetis). Jalankan: node buat-audio-menu.js
// Musik tipis tak putus, ikut mood naskah v3 (14 paragraf): hook misteri-jenaka (F) -> gerobak peninggalan Ibu sendu (D minor pelan)
//   -> malam kotak musik (A minor -> F) -> Ucok ngakak nakal (G) -> "Habis." petik kecil -> jumbo laris riang (C) -> dihapus murung, ditulis lagi riang
//   -> Ucok mengendap menyalin (pizz G minor) -> gerobak Ucok diserbu riuh (C cepat) -> "jumbonya nggak ada yang nyentuh" melorot -> sore kaleng ringan sepi
//   -> penjelas penasaran (D minor) -> "untung" terang (C) -> efek umpan hangat (F) -> umpan Ucok dimakan (G nakal turun) -> akhir bulan lega (F) -> senja: hook jenaka kembali.
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"); fs.mkdirSync(DIR, { recursive: true });
global.window = {}; eval(fs.readFileSync(path.join(__dirname, "kata-menu.js"), "utf8"));
const KATA = window.KATA_MENU, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
const T = (b, k) => BRS[b][Math.min(k || 0, BRS[b].length - 1)][1], TA = (b) => BRS[b][BRS[b].length - 1][2];
const DUR = +(TA(14) + 2.6).toFixed(2);
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }).filter((d) => d !== DIR);
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const PANJANG = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const VO = path.join(__dirname, "vo", "vo_final.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
const JEDA0 = T(9, 10) - 0.05, JEDA1 = T(9, 10) + 0.55;   // "Jumbonya…" musik riuh berhenti sesaat (melorot)
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani, detak }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const blok = (a, b, akar, v) => { pad(akar, a, b - a + 0.2, v || 0.012, 0); pad(akar + 7, a, b - a + 0.2, (v || 0.012) * 0.7, 0.2); };
  const HOOK = [72, 0, 69, 72, 74, 72, 69, 0], BHOOK = [41, 48, 46, 48];
  for (let t = 0; t < JEDA0; t += 8) pad(41, t, Math.min(8.6, JEDA0 - t), 0.004, 0);
  for (let t = JEDA1; t < DUR; t += 8) pad(41, t, Math.min(8.6, DUR - t), 0.004, 0);
  // 1 hook misteri-jenaka (F); "sepi" timpani
  [84, 81, 77, 72].forEach((m, j) => petik(m, 0.08 + j * 0.08, 0.03, j % 2 ? 0.3 : -0.3)); blok(0, T(2, 0), 41, 0.012);
  pola(0.45, T(1, 12), 108, HOOK, BHOOK, 0.042); pola(T(1, 12), T(2, 0), 92, [77, 0, 74, 0, 72, 0, 69, 0], [41, 36], 0.03); timpani(T(1, 16), 0.18);
  // 2 gerobak peninggalan Ibu: sendu pelan (D minor); "dijual" timpani lembut
  blok(T(2, 0), T(3, 0), 38, 0.013); pola(T(2, 0), T(3, 0), 72, [69, 0, 65, 0, 62, 0, 64, 0], [38, 34], 0.026); timpani(T(2, 13), 0.14);
  // 3 malam: kotak musik (A minor -> F)
  blok(T(3, 0), T(3, 7), 45, 0.011); pola(T(3, 0), T(3, 7), 84, [81, 0, 76, 0, 79, 0, 76, 0], null, 0.024);
  blok(T(3, 7), T(4, 0), 41, 0.011); pola(T(3, 7), T(4, 0), 84, [84, 81, 77, 81, 86, 81, 77, 81], [41], 0.024);
  // 4 Ucok ngakak & meledek: nakal (G)
  blok(T(4, 0), T(5, 0), 43, 0.012); pola(T(4, 0), T(5, 0), 124, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.038);
  // 5 anak menunjuk -> "Habis." petik kecil -> Ucok nyeletuk (G)
  blok(T(5, 0), T(5, 10), 41, 0.012); pola(T(5, 0), T(5, 9), 100, [77, 0, 81, 0, 79, 0, 77, 0], [41, 48], 0.03); [84, 88, 91].forEach((m, j) => petik(m, T(5, 9) + 0.1 + j * 0.08, 0.03, 0.3));
  blok(T(5, 10), T(6, 0), 43, 0.012); pola(T(5, 10), T(6, 0), 124, [67, 71, 74, 0], [43], 0.034);
  // 6 jumbo laris (C) riang
  blok(T(6, 0), T(7, 0), 48, 0.013); pola(T(6, 0), T(7, 0), 116, [72, 76, 79, 84, 79, 76], [36, 43], 0.038); [84, 88, 91].forEach((m, j) => petik(m, T(6, 5) + j * 0.09, 0.03, 0.3));
  // 7 Bapak menghapus: pizz turun (D minor) -> sepi -> ditulis lagi, laris (C)
  blok(T(7, 0), T(7, 11), 38, 0.012); pola(T(7, 0), T(7, 11), 92, [62, 0, 65, 0, 60, 0, 0, 0], [38, 33], 0.028); [69, 65, 62].forEach((m, i) => pizz(m, T(7, 3) + i * 0.12, 0.055, i % 2 ? 0.2 : -0.2));
  blok(T(7, 11), T(8, 0), 48, 0.012); pola(T(7, 11), T(8, 0), 116, [72, 76, 79, 76], [36, 43], 0.036);
  // 8 Ucok penasaran, menyalin malam-malam: mengendap (pizz G minor)
  blok(T(8, 0), T(9, 0), 43, 0.010); { const B = 60 / 100; for (let t = T(8, 0), k = 0; t < T(9, 0) - 0.05; t += B / 2, k++) { const n = [43, 0, 46, 0, 50, 0, 46, 0][k % 8]; if (n) pizz(n, t, 0.05, k % 4 ? 0.2 : -0.2); if (k % 4 === 2) petik([70, 74, 67, 70][(k / 4 | 0) % 4], t, 0.022, 0.3); } }
  // 9 gerobak Ucok diserbu: riuh (C cepat) -> "Jumbonya…" berhenti, melorot -> sore kaleng ringan: sepi (D minor)
  blok(T(9, 0), JEDA0, 48, 0.014); pola(T(9, 0), JEDA0, 132, [72, 76, 79, 84, 79, 76, 79, 84], [36, 43], 0.04);
  [67, 62, 58, 55].forEach((m, i) => pizz(m, JEDA0 + 0.05 + i * 0.13, 0.06, i % 2 ? 0.2 : -0.2));
  blok(JEDA1, T(10, 0), 38, 0.011); pola(T(9, 15), T(10, 0), 76, [62, 0, 0, 60, 0, 0, 57, 0], [38], 0.026);
  // 10 penjelas penasaran (D minor), "mahal" timpani -> "untung" terang (C)
  blok(T(10, 0), T(10, 18), 38, 0.012); pola(T(10, 0), T(10, 18), 100, [62, 0, 65, 64, 62, 0, 69, 0], [38, 45], 0.034); timpani(T(10, 8), 0.2);
  for (let j = 0; j < 6; j++) petik(72 + [0, 4, 7, 12, 16, 19][j], T(10, 18) + 0.02 + j * 0.06, 0.03, j % 2 ? 0.3 : -0.3); blok(T(10, 18), T(11, 0), 48, 0.014);
  // 11 jawaban & nama: hangat (F), "efek umpan" petik
  blok(T(11, 0), T(12, 0), 41, 0.013); pola(T(11, 0), T(12, 0), 96, [72, 77, 81, 77], [41, 48], 0.032); petik(89, T(11, 13), 0.03, 0.2);
  // 12 makanya…: hangat lanjut -> "Umpan Ucok habis dimakan": nakal turun (G)
  blok(T(12, 0), T(12, 14), 41, 0.013); pola(T(12, 0), T(12, 14), 100, [77, 81, 84, 81], [41, 48], 0.032);
  blok(T(12, 14), T(13, 0), 43, 0.012); [74, 71, 67, 62, 55].forEach((m, i) => pizz(m, T(12, 14) + 0.1 + i * 0.14, 0.055, i % 2 ? 0.2 : -0.2));
  // 13 akhir bulan, lega (F) terang
  blok(T(13, 0), T(14, 0), 41, 0.014); pola(T(13, 0), T(14, 0), 112, [77, 81, 84, 81, 77, 0, 81, 0], [41, 48], 0.036); [84, 88, 91].forEach((m, j) => petik(m, T(13, 2) + j * 0.1, 0.03, 0.3));
  // 14 senja: hook jenaka kembali (menyambung ke awal); "diisi" petik penutup
  blok(T(14, 0), DUR, 41, 0.013); pola(T(14, 0), DUR, 108, HOOK, BHOOK, 0.044); [84, 89, 96].forEach((m, j) => petik(m, TA(14) + 0.15 + j * 0.09, 0.03, 0.3));
}, 73.0);

// ---------------- SFX [detik, nama, volume, durasi?, ulang?, rate?] — HEMAT & PELAN ----------------
const EV = [], e = (t, n, v, d, u, r) => EV.push([t, n, v, d, u, r]);
e(0.25, "ting", 0.035);                                              // baris rahasia disorot
e(0.75, "tok", 0.04);                                                // jari anak mengetuk baris kabur
e(T(1, 12) + 0.2, "srek", 0.04, 0.8);                                // lap menghapus
e(T(1, 14) + 0.45, "langkah", 0.035, 1.4);                           // antrean bubar
e(T(1, 15) + 0.2, "krik", 0.025, 1.0);                               // gerobak sepi
e(T(2, 13), "deng", 0.03);                                           // gerobak dijual
e(T(3, 0), "krik", 0.025, 1.6);                                      // jangkrik malam
e(T(3, 1) + 0.3, "srek", 0.03, 1.0, false, 1.4);                     // kapur menulis
e(T(3, 7) + 0.9, "tok", 0.035);                                      // gelas pajangan ditaruh
e(T(4, 3) + 0.1, "tawaBesar", 0.03, 1.4);                            // Ucok ngakak
e(T(5, 9) - 0.1, "tok", 0.03);                                       // gelas digeser: "Habis."
e(T(6, 3), "kaching", 0.04);                                         // jumbo laris
e(T(7, 3) + 0.3, "srek", 0.04, 0.8);                                 // Bapak menghapus
e(T(7, 6) + 0.3, "krik", 0.025, 0.9);                                // sepi
e(T(7, 11) + 0.2, "srek", 0.03, 0.6, false, 1.4);                    // ditulis lagi
e(T(7, 13) + 0.2, "kaching", 0.035);                                 // laris lagi
e(T(8, 0), "krik", 0.022, 1.2);                                      // malam, Ucok mengintip
e(T(8, 3) + 0.6, "srek", 0.03, 1.2, false, 1.4);                     // kapur Ucok menyalin
e(T(8, 10) + 0.5, "tok", 0.03); e(T(8, 10) + 1.3, "tok", 0.03);      // gelas sedang dijajar
e(T(9, 0) + 0.2, "langkah", 0.035, 1.8);                             // satu sekolah menyerbu
e(T(9, 4), "cring", 0.03, 0.5);                                      // receh Ucok
e(T(9, 10) + 0.4, "wahwah", 0.03);                                   // jumbo nggak ada yang nyentuh
e(T(9, 15) + 1.0, "cring", 0.035, 0.6);                              // kaleng digoyang: ringan
e(T(10, 8), "buk", 0.045);                                           // piring jumbo turun berat
e(T(10, 10) + 0.4, "swish", 0.03);                                   // gelas sedang masuk
e(T(10, 18), "kilau", 0.04);                                         // kok untung
e(T(11, 12) + 0.08, "ding", 0.035);                                  // label efek umpan
e(T(12, 14) + 0.3, "wahwah", 0.028);                                 // umpan Ucok dimakan
e(T(13, 0) + 0.25, "kaching", 0.045);                                // kaleng penuh
e(T(13, 5) + 1.0, "kertas", 0.045, 0.6);                             // lembar kalender dirobek
e(T(14, 0) + 0.2, "langkah", 0.03, 1.6);                             // Ucok menyeberang bawa papan
e(TA(14) + 0.7, "ting", 0.035);                                      // gelas pajangan kosong disorot

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = [];
EV.forEach(([t, n, v, d, u, r], i) => { const f = SAMPEL(n); inp.push("-i", f); const ms = Math.round(t * 1000), lp = (u ? `aloop=loop=-1:size=${Math.round(PANJANG(f) * 44100)},` : "") + (r && r !== 1 ? `asetrate=${Math.round(44100 * r)},aresample=44100,` : "");
  filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${lp}${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.25)}:d=0.25,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur: musik ±9 dB di bawah VO, sidechain ke VO; master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]atrim=0:${DUR},loudnorm=I=-28.5:TP=-8[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${(DUR - 0.3).toFixed(2)}:d=0.3[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f, af) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", af || "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-menu.m4a")]);
console.log("Selesai", EV.length, "SFX · DUR", DUR, "· loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-menu.m4a")), "LUFS");
