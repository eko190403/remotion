// AUDIO "KOPI JADI MOTOR" -> audio-kopi.m4a (VO Roger + SFX + BGM sintetis, 31,5 dtk). Jalankan: node buat-audio-kopi.js
// BGM ceria (C mayor) tanpa putus: hook jahil -> hitung santai -> NAIK tiap tahun (C -> D -> E, makin cepat) -> turun ±12 dB sesaat sebelum twist
//      -> MELEDAK saat motor muncul -> jahil (punchline) -> kembali ke motif hook (loop).
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR = 31.5; fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } })], SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const VO = path.join(__dirname, fs.readdirSync(__dirname).find((f) => /^ElevenLabs.*\.mp3$/.test(f)));

// --- musik ---
require("../synth-audio-ep3.js").buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  // pola: melodi petik + bas pizz tiap 2 ketukan; n = transposisi
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const HOOK = [72, 76, 79, 76, 77, 74, 71, 74], BHOOK = [48, 43, 41, 43];
  const HITUNG = [72, 74, 76, 79, 76, 74, 72, 67], BHITUNG = [48, 45, 41, 43];
  const NAIK = [72, 76, 79, 84, 79, 76], BNAIK = [48, 55];
  // 1–3 hook jahil
  timpani(0.3, 0.55); pola(0.05, 5.3, 116, HOOK, BHOOK, 0.06); pad(60, 0, 5.3, 0.012, 0);
  // 4–5 hitung santai
  pola(5.3, 11.15, 116, HITUNG, BHITUNG, 0.06); pad(60, 5.3, 2.9, 0.012, 0); pad(57, 8.2, 3.0, 0.012, 0);
  // 6–8 naik tiap tahun: C -> D -> E, makin cepat
  pola(11.15, 13.75, 124, NAIK, BNAIK, 0.065, 0); pad(60, 11.15, 2.6, 0.013, 0); timpani(11.15, 0.3);
  pola(13.75, 16.95, 132, NAIK, BNAIK, 0.07, 2); pad(62, 13.75, 3.2, 0.014, 0); timpani(13.75, 0.35);
  pola(16.95, 20.0, 140, NAIK, BNAIK, 0.075, 4); pad(64, 16.95, 3.1, 0.016, 0); timpani(16.95, 0.4);
  [0, 1, 2, 3, 4, 5].forEach((j) => pad(64 + j, 18.6 + j * 0.24, 0.35, 0.012 + j * 0.003, 0));
  // 9 runtuh (musik ditahan rendah) -> MELEDAK saat motor
  pad(52, 20.0, 1.4, 0.01, 0); timpani(20.35, 0.6);
  timpani(21.38, 0.9); pola(21.38, 22.45, 150, [84, 88, 91, 88], [48, 55], 0.085); pad(60, 21.38, 1.1, 0.02, 0); pad(64, 21.38, 1.1, 0.016, 0); pad(67, 21.38, 1.1, 0.016, 0);
  // 10–12 jahil (punchline)
  pola(22.45, 26.5, 120, [67, 71, 74, 71, 72, 69, 67, 69], [43, 50, 48, 43], 0.06); pad(55, 22.45, 4.0, 0.012, 0);
  timpani(26.55, 0.45); pola(26.6, 27.45, 120, [74, 71, 67], [43], 0.05);
  // 13–14 kembali ke motif hook (loop)
  pola(27.45, 31.5, 116, HOOK, BHOOK, 0.06); pad(60, 27.45, 4.05, 0.012, 0);
}, 32.5);

// --- daftar SFX [detik, nama, volume, durasi?] ---
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
// suasana kampung pagi tak putus
for (let t = 0; t < DUR; t += 7.5) e(t, "burung", 0.07, 7.8);
// 1–3 hook
e(0.0, "whoosh", 0.3); e(0.3, "hentak", 0.45); e(0.32, "tok", 0.3); e(0.35, "cipak", 0.12); e(2.9, "seruput", 0.3); e(3.45, "pop", 0.3);
e(4.3, "swish", 0.15); for (let i = 0; i < 6; i++) e(4.32 + i * 0.14, "klik", 0.22);
// 4 seminggu: tiap gelas "tok", sruput, kaching angka
e(5.35, "pop", 0.22); for (let i = 0; i < 7; i++) e(5.3 + i * 0.42, "tok", 0.25); e(5.6, "seruput", 0.14); e(7.3, "seruput", 0.14); e(6.5, "kaching", 0.32);
// 5 sebulan
e(8.35, "whoosh", 0.15); e(8.4, "pop", 0.22); e(8.4, "tokCepat", 0.2, 1.9); e(8.7, "cring", 0.22); e(9.45, "kaching", 0.32); e(10.2, "cring", 0.15);
// 6–8 tumpukan tumbuh
e(11.15, "whoosh", 0.18); e(11.2, "pop", 0.22); e(11.3, "kaching", 0.32); e(12.5, "pop", 0.25);
for (let t = 11.15; t < 20.3; t += 1.9) e(t, "tokCepat", 0.1 + (t - 11.15) * 0.01, 2.0);
e(13.75, "whoosh", 0.18); e(13.8, "pop", 0.22); e(14.05, "kaching", 0.32); e(14.3, "terkesiap", 0.2); e(15.2, "tegukLudah", 0.25);
e(16.95, "whoosh", 0.22); e(17.0, "pop", 0.22); e(17.25, "kaching", 0.32); e(17.6, "ramaiWarga", 0.14, 2.6); e(18.4, "riser", 0.22);
// 9 runtuh -> motor
e(20.35, "boom", 0.35); e(20.38, "tokCepat", 0.35, 1.0); e(20.4, "pecah", 0.18); e(20.65, "wus", 0.3); e(21.0, "swish", 0.25);
e(21.38, "tada", 0.35); e(21.4, "kilau", 0.35); e(21.45, "cring", 0.3); e(21.5, "pop", 0.2); e(21.8, "ting", 0.2);
// 10 naik motor
e(22.5, "whoa", 0.2); e(23.4, "lompat", 0.25); e(23.95, "boingA", 0.25); e(24.0, "buk", 0.2);
// 11 Darto menggoda
e(24.7, "whoosh", 0.15); e(24.95, "kilau", 0.2); e(25.3, "ting", 0.18);
// 12 punchline
e(26.25, "pop", 0.22); e(26.3, "seruput", 0.32); e(26.55, "plak", 0.45);
// 13–14 pilih (loop)
e(27.45, "whoosh", 0.15); e(29.75, "pop", 0.28); e(31.2, "whoosh", 0.25);

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = []; EV.forEach(([t, n, v, d], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.15)}:d=0.15,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); }); filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur ala Dasiman: musik tak putus (turun ±12 dB 20,0–20,35 sebelum twist), sidechain ke VO, master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]loudnorm=I=-26:TP=-6,volume=0.25:enable='between(t,20.0,20.35)'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[vo][1:a][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const I = +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", CAMPUR, "-af", "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-kopi.m4a")]);
console.log("Selesai", EV.length, "SFX · loudness awal", I, "LUFS");
