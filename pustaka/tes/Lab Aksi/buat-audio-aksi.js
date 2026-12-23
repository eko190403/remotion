// AUDIO "LAB AKSI" -> audio-aksi.m4a (musik + SFX sintetis, tanpa VO). Jalankan: node buat-audio-aksi.js
// Alur bunyi: mesin meraung + ostinato cepat -> riser -> BOOM benturan -> SLOW-MO (suara dilambatkan & berat, detak jantung, dengung rendah)
//   -> whoosh terbalik kembali normal -> lumpur berjatuhan (plok) + ostinato panik -> sting jenaka "wah-wah" saat AMBLAS.
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"); fs.mkdirSync(DIR, { recursive: true });
const DUR = 9.8, TBEN = 2.4;
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } }).concat([path.join(TES, "_sfx_ep3")]);
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f) && !f.startsWith(DIR)) return f; } throw new Error("sampel tidak ada: " + n); };
const PANJANG = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
SYN.buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani, detak }) => {
  const osti = (a, b, bpm, not, v) => { const B = 60 / bpm / 2; for (let t = a, k = 0; t < b - 0.02; t += B, k++) pizz(not[k % not.length], t, v * (k % 4 === 0 ? 1.4 : 1), k % 2 ? 0.2 : -0.2); };
  // 0–2,4 kejar: ostinato A minor makin rapat, timpani tiap ketukan, dengung naik
  osti(0, 2.35, 150, [45, 45, 57, 45, 48, 45, 57, 52], 0.07); for (let t = 0; t < 2.3; t += 0.4) timpani(t, 0.22 + t * 0.08);
  pad(33, 0, 2.5, 0.05, 0); pad(45, 0.8, 1.7, 0.03, 0.2); pad(52, 1.5, 1.0, 0.025, -0.2);
  for (let j = 0; j < 10; j++) petik(64 + j, 1.9 + j * 0.05, 0.03 + j * 0.004, j % 2 ? 0.3 : -0.3);   // riser
  // 2,4 BENTURAN -> slow-mo: dengung sangat rendah + detak jantung + kilau tipis
  timpani(TBEN, 0.9); timpani(TBEN + 0.02, 0.6); pad(28, TBEN, 3.4, 0.07, 0); pad(35, TBEN + 0.2, 3.2, 0.035, 0.2); pad(76, TBEN + 0.4, 2.8, 0.006, -0.3);
  [2.75, 3.55, 4.35, 5.15].forEach((t) => detak(t, 0.55));
  for (let j = 0; j < 10; j++) petik(62 + j * 1.5, 5.45 + j * 0.05, 0.03 + j * 0.004, j % 2 ? 0.3 : -0.3);   // riser kembali normal
  // 6,0 normal lagi: ostinato panik D minor
  timpani(6.0, 0.55); osti(6.0, 7.95, 170, [50, 50, 62, 50, 53, 50, 61, 57], 0.065); pad(38, 6.0, 2.1, 0.04, 0); for (let t = 6.0; t < 7.9; t += 0.353) timpani(t, 0.18);
  // 8,0 AMBLAS: sting jenaka turun "wah-wah-wah-waaah"
  timpani(8.0, 0.5); [62, 61, 60, 59].forEach((m, j) => { petik(m, 8.05 + j * 0.32, 0.06, 0); pizz(m - 24, 8.05 + j * 0.32, 0.09, 0); }); pad(35, 9.05, 0.8, 0.03, 0);
}, 411);

// ---------------- SFX [detik, nama, volume, durasi?, ulang?, laju (pitch/kecepatan), balik] ----------------
const EV = [], e = (t, n, v, d, u, r, b) => EV.push([t, n, v, d, u, r, b]);
e(0.0, "mesin", 0.14, 1.2, true, 1.15); e(1.2, "mesin", 0.22, 1.18, true, 1.25);   // truk meraung mendekat
e(1.72, "swish", 0.16, null, false, 0.8);                                             // speed ramp
e(TBEN, "boom", 0.42); e(TBEN + 0.02, "blub", 0.32, 2.6, false, 0.55);                // BENTURAN + gloop
e(TBEN + 0.08, "boom", 0.26, 3.0, false, 0.45);                                       // gemuruh slow-mo (dilambatkan)
e(5.32, "swish", 0.2, null, false, 0.9, true);                                        // whoosh terbalik: kembali normal
e(5.95, "blub", 0.12, 0.8); [6.05, 6.2, 6.38, 6.55, 6.8].forEach((t, j) => e(t, "plok", 0.09 - j * 0.01));   // lumpur berjatuhan
e(6.5, "mesin", 0.08, 1.4, true, 0.7);                                                // mesin tersendat, roda selip
e(8.02, "plok", 0.1);

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = [];
EV.forEach(([t, n, v, d, u, r, b], i) => { const f = SAMPEL(n); inp.push("-i", f); const ms = Math.round(t * 1000), lp = u ? `aloop=loop=-1:size=${Math.round(PANJANG(f) * 44100)},` : "";
  const laju = r && r !== 1 ? `asetrate=${Math.round(44100 * r)},aresample=44100,` : "", balik = b ? "areverse," : "";
  filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${balik}${laju}${lp}${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.3)}:d=0.3,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur: konten aksi tanpa VO -> musik di depan, SFX menonjol; saat slow-mo musik & SFX diredam frekuensi tingginya (terdengar "di bawah air")
const CAMPUR = path.join(DIR, "campur.wav"), lam = `between(t,${TBEN + 0.15},5.4)`;
ff(["-i", path.join(DIR, "musik.wav"), "-i", OUT, "-filter_complex",
  `[0:a]atrim=0:${DUR},loudnorm=I=-20:TP=-6[m];[1:a]atrim=0:${DUR}[s];[m][s]amix=inputs=2:duration=longest:normalize=0,lowpass=f=900:enable='${lam}',volume=1.25:enable='${lam}'[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.85:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-aksi.m4a")]);
console.log("Selesai", EV.length, "SFX · loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-aksi.m4a")), "LUFS");
