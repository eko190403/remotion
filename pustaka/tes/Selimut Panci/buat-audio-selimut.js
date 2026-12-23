// AUDIO "SELIMUT PANCI" v5b -> audio-selimut.m4a (VO vo/final.wav + SFX + BGM sintetis). Jalankan: node buat-audio-selimut.js   (v4 diarsip: vo/arsip_v4/)
// Musik tipis tak putus, ikut mood tiap ketukan: hook misteri-jenaka senja (F) -> tuduhan Bu Kos (D minor, hentak) -> "Salah" (G ringan)
//   -> "anehnya" penasaran (D minor) -> sejam kemudian hangat -> geledah (pizz bertanya) -> ultimatum 7 hari (timpani)
//   -> hari keenam ngendap tegang -> selimut dibuka WOW (C terang) -> penjelasan hangat -> kilas Inggris (kotak musik) -> "nggak nyolong" lega (F)
//   -> "TAPI TUNGGU": musik berhenti setengah ketukan -> ungu curiga (A minor) -> malam telusur selang (denyut rendah) -> warung Bu Kos (sengat)
//   -> "Itu… selang lama" canggung (sepi, pizz) -> pagi hari ketujuh riang (F) -> Bu Kos beliin, hook kembali (loop).
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"); fs.mkdirSync(DIR, { recursive: true });
global.window = {}; eval(fs.readFileSync(path.join(__dirname, "kata-selimut.js"), "utf8"));
const KATA = window.KATA_SELIMUT, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
const T = (b, k) => BRS[b][Math.min(k || 0, BRS[b].length - 1)][1], TA = (b) => BRS[b][BRS[b].length - 1][2];
const DUR = +(TA(23) + 0.4).toFixed(2);
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }), path.join(TES, "_sfx_ep3")];
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f) && !f.startsWith(DIR + path.sep + "sfx")) return f; } throw new Error("sampel tidak ada: " + n); };
const PANJANG = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const VO = path.join(__dirname, "vo", "final.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
const TT = T(16, 0) - 0.12, TT1 = T(16, 2) - 0.05;   // "Tapi tunggu": jeda musik setengah ketukan
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani, detak }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const blok = (a, b, akar, v) => { pad(akar, a, b - a + 0.2, v || 0.012, 0); pad(akar + 7, a, b - a + 0.2, (v || 0.012) * 0.7, 0.2); };
  const HOOK = [72, 0, 69, 72, 74, 72, 69, 0], BHOOK = [41, 48, 46, 48];
  for (let t = 0; t < TT; t += 8) pad(41, t, Math.min(8.6, TT - t), 0.004, 0);           // dasar tak putus: drone F tipis (putus hanya di "Tapi tunggu")
  for (let t = TT1; t < DUR; t += 8) pad(45, t, Math.min(8.6, DUR - t), 0.004, 0);
  // 01–02 hook: misteri-jenaka senja (F), tabung dia berat / tabung Riko enteng
  [84, 81, 77, 72].forEach((m, j) => petik(m, 0.1 + j * 0.08, 0.03, j % 2 ? 0.3 : -0.3)); blok(0, T(3, 0), 41, 0.012);
  pola(0.5, T(2, 0), 108, HOOK, BHOOK, 0.042); pola(T(2, 0), T(3, 0), 92, [77, 0, 74, 0, 72, 0, 69, 0], [41, 36], 0.032);
  // 03 Bu Kos menuduh: D minor menghentak
  timpani(T(3, 0), 0.22); blok(T(3, 0), T(4, 0), 38, 0.012); pola(T(3, 0) + 0.1, T(4, 0), 120, [62, 65, 69, 65], [38, 45], 0.036);
  // 04 tuduhan pertama -> "Salah": G ringan
  blok(T(4, 0), T(5, 0), 43, 0.01); pola(T(4, 0), T(4, 5), 104, [67, 0, 70, 0], [43, 50], 0.032); petik(79, T(4, 5), 0.04, 0.2); pola(T(4, 5) + 0.3, T(5, 0), 116, [71, 74, 79, 74], [43, 47], 0.036);
  // 05 "anehnya": penasaran (D minor), kompor mati = pizz bertanya, pintu dikunci
  blok(T(5, 0), T(6, 0), 38, 0.012); pola(T(5, 0), T(6, 0), 100, [62, 0, 65, 64, 62, 0, 69, 0], [38, 45], 0.036); [T(5, 4), T(5, 4) + 0.22].forEach((t, j) => pizz(69 + j * 3, t, 0.06, 0.2)); pizz(50, T(5, 12), 0.08, -0.2);
  // 06 sejam kemudian: mateng, ngebul (F hangat)
  blok(T(6, 0), T(7, 0), 41, 0.013); pola(T(6, 0), T(7, 0), 92, [72, 77, 81, 77], [41, 48], 0.032);
  // 07–09 Riko curiga, geledah, selang dicek: pizz bertanya (D minor)
  blok(T(7, 0), T(10, 0), 38, 0.011); pola(T(7, 0), T(10, 0), 112, [62, 0, 65, 0, 69, 0, 68, 0], [38, 45], 0.034); [T(8, 2), T(9, 3)].forEach((t) => [69, 72].forEach((m, i) => pizz(m, t + i * 0.14, 0.05, i ? 0.2 : -0.2)));
  // 10 ultimatum 7 hari: timpani berat
  blok(T(10, 0), T(11, 0), 38, 0.013); timpani(T(10, 4), 0.26); pola(T(10, 0), T(11, 0), 96, [62, 0, 61, 0], [38, 37], 0.03);
  // 11 hari keenam, ngendap: denyut pelan makin dekat
  blok(T(11, 0), T(12, 0), 45, 0.013); pola(T(11, 0), T(11, 7), 80, [0, 69, 0, 68], [33, 33], 0.028); pola(T(11, 7), T(12, 0), 112, [69, 68, 69, 71], [33, 36], 0.032); detak(T(11, 5), 0.25);
  // 12 selimut dibuka: WOW (petik naik + pad terang C)
  for (let j = 0; j < 6; j++) petik(72 + [0, 4, 7, 12, 16, 19][j], T(12, 2) + 0.02 + j * 0.07, 0.03, j % 2 ? 0.3 : -0.3);
  blok(T(12, 0), T(13, 0), 48, 0.015); pad(64, T(12, 2), T(13, 0) - T(12, 2), 0.008, -0.2); pola(T(12, 3), T(13, 0), 80, [79, 76, 72, 76], [36, 43], 0.03);
  // 13 penjelasan: hangat (C -> F)
  blok(T(13, 0), T(13, 9), 48, 0.013); pola(T(13, 0), T(13, 9), 92, [72, 76, 79, 76], [36, 43], 0.032);
  blok(T(13, 9), T(14, 0), 41, 0.013); pola(T(13, 9), T(14, 0), 92, [69, 72, 77, 72], [41, 48], 0.032);
  // 14 kilas Inggris (sepia): kotak musik tinggi pelan
  blok(T(14, 0), T(15, 0), 46, 0.012); pola(T(14, 0), T(15, 0), 88, [86, 82, 77, 82, 84, 81, 77, 81], null, 0.024);
  // 15 "Dia nggak nyolong": lega (F), naik di "nggak nyolong"
  blok(T(15, 0), TT, 41, 0.014); pola(T(15, 0), TT - 0.1, 104, [72, 77, 81, 84, 81, 77], [41, 48], 0.034); [84, 88, 91].forEach((m, j) => petik(m, T(15, 4) + j * 0.1, 0.03, 0.3));
  // 16 "TAPI TUNGGU" — semua berhenti (TT..TT1), lalu ungu curiga (A minor)
  pizz(45, TT1, 0.08, 0); blok(TT1, T(17, 0), 45, 0.012); pola(TT1 + 0.2, T(17, 0), 96, [69, 0, 72, 0, 71, 0, 76, 0], [33, 40], 0.03);
  // 17 seminggu, kosong lagi: pizz turun
  blok(T(17, 0), T(18, 0), 45, 0.012); [72, 69, 64].forEach((m, i) => pizz(m, T(17, 2) + i * 0.1, 0.055, i % 2 ? 0.2 : -0.2));
  // 18 malam: selang ditelusuri, denyut rendah tegang; "Nembus tembok" timpani
  blok(T(18, 0), T(19, 0), 40, 0.014); pola(T(18, 0), T(19, 0), 88, [0, 64, 0, 63], [28, 28], 0.03); detak(T(18, 0), 0.22); timpani(T(18, 8), 0.24);
  // 19 ujungnya di kompor warung Bu Kos: sengat
  timpani(T(19, 2), 0.3); [76, 75, 74].forEach((m, i) => pizz(m, T(19, 5) + i * 0.13, 0.06, i % 2 ? 0.2 : -0.2)); blok(T(19, 0), T(20, 0), 40, 0.013);
  // 20–21 "Itu… selang lama" canggung: sepi tipis, pizz satu-satu; "Pantes…" nakal (G)
  pad(43, T(20, 0) - 0.3, T(21, 0) - T(20, 0) + 0.3, 0.008, 0); pizz(55, T(20, 1), 0.05, -0.2); pizz(54, T(20, 2) + 0.1, 0.05, 0.2);
  blok(T(21, 0), T(22, 0), 43, 0.011); pola(T(21, 0), T(22, 0), 124, [67, 71, 74, 71, 0, 74, 71, 67], [43, 50], 0.038);
  // 22 pagi hari ketujuh: riang (F)
  blok(T(22, 0), T(23, 0), 41, 0.013); pola(T(22, 0), T(23, 0), 116, [77, 81, 84, 81, 77, 0, 81, 0], [41, 48], 0.038);
  // 23 Bu Kos beliin: hook jenaka kembali (menyambung ke awal)
  blok(T(23, 0), DUR, 41, 0.013); pola(T(23, 0), DUR, 108, HOOK, BHOOK, 0.044);
}, 73.0);

// ---------------- SFX [detik, nama, volume, durasi?, ulang?, rate?, balik?] — HEMAT & PELAN: hanya aksi penting ----------------
const EV = [], e = (t, n, v, d, u, r, b) => EV.push([t, n, v, d, u, r, b]);
e(T(1, 5) + 0.35, "buk", 0.055);                                     // tabung dia berat, nggak bergeming
e(0.55, "tuing1", 0.04);                                             // tabung Riko enteng (hook)
e(T(3, 2), "hentak", 0.05);                                          // Bu Kos menunjuk: "nyolong"
e(T(4, 5), "scratch", 0.045, 0.5);                                   // "Salah."
e(T(4, 9), "klik", 0.06); e(T(4, 9) + 0.1, "desis", 0.035, T(5, 0) - T(4, 9) - 0.1);   // kompor menyala
e(T(5, 5), "tik", 0.035); e(T(5, 5) + 0.5, "tik", 0.03);             // lima menit
e(T(5, 4) + 0.9, "klik", 0.055);                                     // api dimatiin
e(T(5, 11) + 0.4, "pintu", 0.05, 0.8); e(T(5, 12) + 0.15, "klak", 0.06);   // pintu ditutup, dikunci
e(T(6, 0) + 0.15, "derit", 0.035, 0.8);                              // pintu dibuka sejam kemudian
e(T(6, 4) + 0.1, "desis", 0.04, 1.2);                                // ngebul
e(T(8, 0) + 0.6, "kresek", 0.04, 0.7);                               // laci ditarik
e(T(8, 0) + 0.62, "terkesiap", 0.04);                                 // Bu Kos menarik kaos kaki bau dari kolong
e(T(8, 6) + 0.3, "tok", 0.04);                                       // colokan cuma satu
e(T(10, 0) + 0.52, "hentak", 0.045);                                 // irus menghentak kertas
e(T(10, 0) + 0.6, "kertas", 0.045, 0.6);                             // kertas 7 hari berayun
e(T(11, 3), "langkah", 0.03, 1.4);                                   // Riko nyelonong
e(T(12, 0) + 0.3, "kainTarik", 0.08); e(T(12, 2), "sembur", 0.05, 1.2);   // selimut dibuka, uap menyembur
e(T(12, 4), "terkesiap", 0.04);                                      // Riko melongo
e(T(13, 10), "kilau", 0.04);                                         // nasinya mateng sendiri
e(T(14, 0), "flip", 0.04);                                           // kilas sepia
e(T(14, 10) + 0.95, "tok", 0.035);                                    // tutup peti jerami
e(T(15, 0) + 0.8, "buk", 0.05);                                      // tabung dia masih berat
e(T(16, 2) + 0.9, "kainTarik", 0.06);                                // Riko ikut nyelimutin
e(T(17, 2), "tuing1", 0.04);                                         // kosong lagi
e(T(18, 5) + 0.2, "derek", 0.045, 1.0);                              // lemari digeser
e(T(19, 2) + 0.2, "desis", 0.035, 1.2);                              // api kompor mawar
e(T(20, 0) + 0.3, "tegukLudah", 0.045);                              // Bu Kos ketahuan
e(T(22, 7) + 0.3, "srut", 0.045, 0.7); e(T(22, 8) + 0.3, "swish", 0.04); e(T(22, 9) + 0.2, "kresek", 0.04, 0.5);   // selang dicabut, dilempar ke kardus
e(T(23, 0) + 0.2, "napas", 0.035, 1.2);                              // Bu Kos ngos-ngosan manggul tabung
e(T(23, 4), "buk", 0.045);                                           // tabung ditaruh

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = [];
EV.forEach(([t, n, v, d, u, r, b], i) => { const f = SAMPEL(n); inp.push("-i", f); const ms = Math.round(t * 1000), lp = (u ? `aloop=loop=-1:size=${Math.round(PANJANG(f) * 44100)},` : "") + (b ? "areverse," : "") + (r && r !== 1 ? `asetrate=${Math.round(44100 * r)},aresample=44100,` : "");
  filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${lp}${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.25)}:d=0.25,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur: musik ±9 dB di bawah VO, sidechain ke VO; jeda hanya di "Tapi tunggu" (dari partitur); master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]atrim=0:${DUR},loudnorm=I=-28.5:TP=-8[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0,afade=t=out:st=${(DUR - 0.3).toFixed(2)}:d=0.3[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f, af) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", af || "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-selimut.m4a")]);
console.log("Selesai", EV.length, "SFX · DUR", DUR, "· loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-selimut.m4a")), "LUFS");
