// AUDIO "MENU UMPAN" -> audio-menu.m4a (VO vo/vo_final.wav + SFX + BGM sintetis). Jalankan: node buat-audio-menu.js
// Musik tipis tak putus, ikut mood: hook misteri-jenaka (F) -> depan sekolah riang (G) -> gula naik, gerobak dijual murung (D minor)
//   -> malam menulis kotak musik pelan (A minor -> F) -> Ucok ngakak nakal (G) -> jumbo laris riang (C) -> "Sedang? Nol." jeda setengah ketukan
//   -> panas malas (F) -> dihapus pizz turun -> montase ritme ketat -> Ucok mencoba (G nakal + riff dangdut dari radio) -> melongo
//   -> sore emas masuk kepala (A minor, naik) -> penjelas penasaran (D minor) -> "Murah" terang (C) -> efek umpan hangat (F)
//   -> kelas denyut (C) -> pagi lega (F) -> senja: hook jenaka kembali.
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"); fs.mkdirSync(DIR, { recursive: true });
global.window = {}; eval(fs.readFileSync(path.join(__dirname, "kata-menu.js"), "utf8"));
const KATA = window.KATA_MENU, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
const T = (b, k) => BRS[b][Math.min(k || 0, BRS[b].length - 1)][1], TA = (b) => BRS[b][BRS[b].length - 1][2];
const DUR = +(TA(29) + 1.0).toFixed(2);
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }).filter((d) => d !== DIR);
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const PANJANG = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const VO = path.join(__dirname, "vo", "vo_final.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
const JEDA0 = T(11, 4) - 0.1, JEDA1 = T(12, 0) - 0.05;   // "Sedang? Nol." musik berhenti setengah ketukan
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani, detak }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const blok = (a, b, akar, v) => { pad(akar, a, b - a + 0.2, v || 0.012, 0); pad(akar + 7, a, b - a + 0.2, (v || 0.012) * 0.7, 0.2); };
  const HOOK = [72, 0, 69, 72, 74, 72, 69, 0], BHOOK = [41, 48, 46, 48];
  for (let t = 0; t < JEDA0; t += 8) pad(41, t, Math.min(8.6, JEDA0 - t), 0.004, 0);
  for (let t = JEDA1; t < DUR; t += 8) pad(41, t, Math.min(8.6, DUR - t), 0.004, 0);
  // 1–2 hook misteri-jenaka (F); "sepi" timpani
  [84, 81, 77, 72].forEach((m, j) => petik(m, 0.08 + j * 0.08, 0.03, j % 2 ? 0.3 : -0.3)); blok(0, T(3, 0), 41, 0.012);
  pola(0.45, T(2, 0), 108, HOOK, BHOOK, 0.042); pola(T(2, 0), T(3, 0), 92, [77, 0, 74, 0, 72, 0, 69, 0], [41, 36], 0.032); timpani(T(2, 4), 0.2);
  // 3–4 depan sekolah riang (G); "hampir semua pilih kecil" melandai
  blok(T(3, 0), T(5, 0), 43, 0.012); pola(T(3, 0), T(4, 6), 116, [74, 79, 83, 79, 74, 0, 79, 0], [43, 50], 0.036); pola(T(4, 6), T(5, 0), 104, [74, 0, 71, 0, 67, 0], [43], 0.03);
  // 5–6 gula naik, gerobak dijual: murung (D minor)
  blok(T(5, 0), T(7, 0), 38, 0.012); pola(T(5, 0), T(7, 0), 88, [62, 0, 65, 0, 64, 0, 60, 0], [38, 33], 0.03); timpani(T(6, 8), 0.18);
  // 7–8 malam: kotak musik pelan (A minor -> F)
  blok(T(7, 0), T(7, 5), 45, 0.011); pola(T(7, 0), T(7, 5), 84, [81, 0, 76, 0, 79, 0, 76, 0], null, 0.024);
  blok(T(7, 5), T(9, 0), 41, 0.011); pola(T(7, 5), T(9, 0), 84, [84, 81, 77, 81, 86, 81, 77, 81], [41], 0.024);
  // 9–10 Ucok ngakak & meremehkan: nakal (G)
  blok(T(9, 0), T(11, 0), 43, 0.012); pola(T(9, 0), T(11, 0), 124, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.038);
  // 11 jumbo laris (C) -> "Nol." jeda
  blok(T(11, 0), JEDA0, 48, 0.013); pola(T(11, 0), JEDA0, 116, [72, 76, 79, 84, 79, 76], [36, 43], 0.038); [84, 88, 91].forEach((m, j) => petik(m, T(11, 1) + j * 0.09, 0.03, 0.3)); pizz(55, T(11, 4), 0.07, 0);
  // 12 kebetulan lagi panas: malas (F)
  blok(JEDA1, T(13, 0), 41, 0.012); pola(JEDA1, T(13, 0), 92, [77, 0, 0, 74, 0, 0, 72, 0], [41, 36], 0.03);
  // 13 dihapus: pizz turun (D minor)
  blok(T(13, 0), T(14, 0), 38, 0.012); pola(T(13, 0), T(14, 0), 96, [62, 0, 65, 0], [38, 33], 0.03); [69, 65, 62].forEach((m, i) => pizz(m, T(13, 3) + i * 0.12, 0.055, i % 2 ? 0.2 : -0.2));
  // 14 ditulis lagi, laris (C) · "tiga hari, panasnya sama" detak
  blok(T(14, 0), T(14, 5), 48, 0.012); pola(T(14, 0), T(14, 5), 116, [72, 76, 79, 76], [36, 43], 0.036);
  blok(T(14, 5), T(15, 0), 41, 0.012); detak(T(14, 5), 0.2); pola(T(14, 5), T(15, 0), 104, [77, 0, 77, 0], [41], 0.028);
  // 15–16 Ucok mencoba: nakal (G) + riff dangdut dari radio
  blok(T(15, 0), T(16, 4), 43, 0.012); pola(T(15, 0), T(16, 4) + 0.6, 124, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.036);
  { const a = T(16, 4) + 0.65, b = T(17, 0), B = 60 / 132; for (let t = a, k = 0; t < b; t += B / 2, k++) { const kd = [38, 0, 38, 45, 0, 38, 41, 0][k % 8]; if (kd) pizz(kd, t, 0.08, -0.2); if (k % 2 === 0) petik([74, 75, 74, 72, 70, 72, 74, 0][(k / 2) % 8] || 74, t, 0.034, 0.25); } }
  // 17 tetap aja nyebrang: melongo
  [71, 67, 62, 55].forEach((m, i) => pizz(m, T(17, 0) + i * 0.14, 0.06, i % 2 ? 0.2 : -0.2)); pad(43, T(17, 0), T(18, 0) - T(17, 0) + 0.2, 0.008, 0);
  // 18 "Bayangin kamu yang beli": misteri naik (A minor) -> timbangan penasaran (D minor), "mahal" timpani
  blok(T(18, 0), T(18, 4), 45, 0.013); pola(T(18, 0), T(18, 4), 96, [69, 72, 76, 81], [33, 40], 0.03);
  blok(T(18, 4), T(19, 12), 38, 0.012); pola(T(18, 4), T(19, 12), 100, [62, 0, 65, 64, 62, 0, 69, 0], [38, 45], 0.034); timpani(T(18, 12), 0.2);
  // 19 "Kok kayak untung?" terang (C)
  for (let j = 0; j < 6; j++) petik(72 + [0, 4, 7, 12, 16, 19][j], T(19, 12) + 0.02 + j * 0.06, 0.03, j % 2 ? 0.3 : -0.3); blok(T(19, 12), T(20, 0), 48, 0.014);
  // 20–21 jawaban & nama: hangat (F)
  blok(T(20, 0), T(22, 0), 41, 0.013); pola(T(20, 0), T(22, 0), 96, [72, 77, 81, 77], [41, 48], 0.032); petik(89, T(21, 1), 0.03, 0.2);
  // 22–24 penelitian: denyut (C), naik di 84
  blok(T(22, 0), T(25, 0), 36, 0.012); pola(T(22, 0), T(24, 0), 104, [72, 0, 76, 0, 79, 0, 76, 0], [36, 43], 0.032); pola(T(24, 0), T(25, 0), 112, [79, 84, 88, 84], [36, 43], 0.036);
  // 25–27 pagi lega (F); "Habis" petik kecil
  blok(T(25, 0), T(28, 0), 41, 0.014); pola(T(25, 0), T(28, 0), 112, [77, 81, 84, 81, 77, 0, 81, 0], [41, 48], 0.036); [84, 88, 91].forEach((m, j) => petik(m, T(25, 4) + j * 0.1, 0.03, 0.3)); petik(91, T(27, 2) + 0.1, 0.03, 0.2);
  // 28–29 senja: hook jenaka kembali (menyambung ke awal)
  blok(T(28, 0), DUR, 41, 0.013); pola(T(28, 0), DUR, 108, HOOK, BHOOK, 0.044);
}, 73.0);

// ---------------- SFX [detik, nama, volume, durasi?, ulang?, rate?] — HEMAT & PELAN ----------------
const EV = [], e = (t, n, v, d, u, r) => EV.push([t, n, v, d, u, r]);
e(0.25, "ting", 0.035);                                              // baris tengah disorot
e(T(2, 0) + 0.45, "srek", 0.04, 0.8);                                // lap menghapus
e(T(2, 3) + 0.2, "krik", 0.025, 1.0);                                // gerobak sepi
e(T(4, 6) + 0.9, "cring", 0.03, 0.4);                                // receh gelas kecil
e(T(5, 0) + 0.2, "coret", 0.04);                                     // harga gula dicoret
e(T(5, 2) + 0.75, "cring", 0.04, 1.0);                               // kaleng digoyang
e(T(6, 8), "deng", 0.035);                                           // gerobak dijual
e(T(7, 0), "krik", 0.025, 1.6);                                      // jangkrik malam
e(T(7, 1) + 0.5, "srek", 0.03, 1.0, false, 1.4);                     // kapur menulis
e(T(8, 0) + 1.2, "tok", 0.035);                                      // gelas pajangan ditaruh
e(T(9, 4) + 0.1, "tawaBesar", 0.03, 1.6);                            // Ucok ngakak
e(T(11, 1), "kaching", 0.04);                                        // jumbo laris
e(T(11, 4) + 0.2, "krik", 0.025, 0.9);                               // "Nol."
e(T(13, 0) + 0.35, "srek", 0.04, 0.8);                               // hapus
e(T(14, 0) + 0.3, "srek", 0.03, 0.7, false, 1.4);                    // tulis
e(T(14, 3), "kaching", 0.035);                                       // laris lagi
e(T(14, 5) + 0.35, "kertas", 0.04, 0.5);                             // lembar kalender
e(T(15, 0) + 0.1, "langkah", 0.03, 1.4);                             // anak-anak menyeberang
e(T(16, 2) + 0.55, "kling", 0.035);                                  // es batu masuk gelas
e(T(16, 4) + 0.55, "klik", 0.045);                                   // radio ditekan
e(T(17, 0) + 0.25, "wahwah", 0.03);                                  // tetap aja nyebrang
e(T(18, 4) - 0.35, "masukKepala", 0.04);                             // masuk kepala pembeli
e(T(18, 10) + 0.05, "buk", 0.045);                                   // piring jumbo turun berat
e(T(19, 0) + 0.35, "swish", 0.03);                                   // sedang menggantikan kecil
e(T(19, 12), "kilau", 0.04);                                         // kok kayak untung
e(T(21, 0) + 0.08, "ding", 0.035);                                   // label efek umpan
e(T(23, 0) + 0.9, "kilau", 0.03);                                    // 32 kursi menyala
e(T(24, 0) + 0.5, "kilau", 0.035);                                   // naik ke 84
e(T(25, 0) + 0.25, "kaching", 0.045);                                // kaleng penuh
e(T(25, 4) + 1.2, "kertas", 0.045, 0.6);                             // lembar kalender dirobek
e(T(28, 0) + 0.2, "langkah", 0.03, 1.6);                             // Ucok menyeberang bawa papan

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
