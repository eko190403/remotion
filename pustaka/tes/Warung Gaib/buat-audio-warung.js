// AUDIO "WARUNG GAIB" -> audio-warung.m4a (VO + SFX + BGM sintetis, 70 dtk). Jalankan: node "Warung Gaib/buat-audio-warung.js"
// BGM: drone horor D minor + "gamolan" bambu jarang (malam) -> tegang (menoleh) -> pagi waswas -> lo-fi ceria (Joni menjelaskan)
//      -> pad ganjil (halusinasi) -> lega hangat -> TURUN ±12 dB (dasbor) -> drone dingin + stinger (Kok buru-buru, Bang?).
const { execFileSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR = 70.0; fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } })], SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };

// --- musik ---
require("../synth-audio-ep3.js").buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani, detak, tambah, nada, rnd }) => {
  const AKOR = { Dm: [50, 53, 57], Bb: [46, 50, 53], Gm: [43, 46, 50], A: [45, 49, 52], C: [48, 52, 55], G: [43, 47, 50], Am: [45, 48, 52], F: [41, 45, 48], Em: [40, 43, 47] };
  const padA = (prog, a, b, v, o) => { v *= 2.6; const L = (b - a) / prog.length; prog.forEach((p, i) => AKOR[p].forEach((m) => pad(m + (o || 0), a + i * L, L + 0.6, v, 0))); };
  const drone = (a, b, v) => { pad(38, a, b - a + 0.8, v * 2.6, 0); pad(45, a, b - a + 0.8, v * 1.6, 0); pad(39, a, b - a + 0.8, v * 0.5, 0.4); };   // D + A + Eb ganjil
  const GAM = [62, 65, 67, 69, 72, 74, 77];   // pentatonik minor: "gamolan" bambu
  const gamolan = (a, b, v, jarak) => { for (let t = a; t < b - 0.2; t += jarak * (0.7 + rnd() * 0.6)) { const m = GAM[Math.floor(rnd() * GAM.length)]; petik(m + 12, t, v, rnd() - 0.5); petik(m + 24, t + 0.01, v * 0.25, rnd() - 0.5); } };
  const arp = (a, b, bpm, prog, v, oktaf) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B / 2, k++) { const c = AKOR[prog[Math.floor(k / 8) % prog.length]], o = oktaf || 12; petik([c[0], c[1], c[2], c[1] + 12][k % 4] + o, t, v * (k % 2 ? 0.7 : 1), k % 2 ? 0.25 : -0.25); if (k % 4 === 0) pizz(c[0] - 12, t, v * 1.6, 0); if (k % 4 === 2) pizz(c[0] - 5, t, v * 0.8, 0); } };
  // 0–15.5 malam: drone + gamolan jarang
  timpani(0.02, 0.4); drone(0, 15.6, 0.012); gamolan(0.4, 15.4, 0.045, 1.6);
  // 15.5–24.9 diam, menatap, kopi: drone naik, detak jantung mulai di "menatap"
  drone(15.5, 25.0, 0.016); padA(["Bb"], 17.8, 24.9, 0.006, 12); for (let t = 17.85; t < 24.8; t += 0.85) detak(t, 0.32); gamolan(20.1, 24.6, 0.03, 2.2);
  // 24.9–33.6 pagi waswas
  padA(["Dm", "Bb", "Gm", "A"], 24.9, 33.6, 0.009); for (let t = 25.0; t < 33.5; t += 0.75) pizz(50, t, 0.05, 0);
  // 33.6–49.6 lo-fi ceria (Joni)
  arp(33.6, 49.6, 96, ["C", "G", "Am", "F"], 0.05); padA(["C", "G", "Am", "F", "C", "G", "Am", "F"], 33.6, 49.6, 0.006);
  // 49.6–52.2 halusinasi: pad ganjil + gamolan kembali sebentar
  padA(["Bb"], 49.6, 52.3, 0.01); pad(52, 49.6, 2.7, 0.012, -0.4); gamolan(49.7, 52.1, 0.035, 0.6);
  // 52.2–61.4 ceria lagi -> lega hangat
  arp(52.2, 57.9, 96, ["Am", "F", "C", "G"], 0.05); padA(["F", "C"], 57.9, 61.5, 0.01); for (let t = 57.9, k = 0; t < 61.3; t += 0.625, k++) petik([65, 69, 72, 69][k % 4], t, 0.04, 0);
  // 61.4–70 dasbor: drone dingin rendah (diturunkan di campuran), detak lambat, stinger di 67.5
  drone(61.4, 70, 0.014); for (let t = 63.9; t < 67.4; t += 1.1) detak(t, 0.25);
  timpani(67.5, 0.9); [38, 39, 45, 51, 62, 63].forEach((m) => pad(m, 67.5, 2.6, 0.03, 0)); petik(86, 67.5, 0.08, 0); petik(87, 67.52, 0.06, 0.3);
}, 77);

// --- daftar SFX [detik, nama, volume, durasi?] ---
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
// malam di warung (hook)
e(0.0, "whoosh", 0.35); e(0.0, "krik", 0.08, 5.4); e(0.0, "angin", 0.08, 5.4); e(1.0, "desis", 0.06, 4.4); e(3.0, "srek", 0.1); e(3.8, "seruput", 0.2, 0.8); e(4.9, "tuk", 0.1);
// truk & kantuk
e(5.4, "whoosh", 0.16); e(5.4, "mesin", 0.22, 2.1); e(7.5, "tik", 0.14); e(7.5, "mesin", 0.08, 1.7); e(9.2, "mesin", 0.1, 3.2); e(10.4, "menguap", 0.14); e(11.6, "krek", 0.06);
e(12.45, "terkesiap", 0.25); e(12.4, "whoosh", 0.12); e(13.9, "skid", 0.12); e(13.9, "mesin", 0.08, 1.6); e(14.9, "krik", 0.06, 10.0);
// warung: diam, menoleh serentak, kopi
e(15.5, "desis", 0.07, 9.3); e(15.6, "langkah", 0.1, 1.2); e(17.82, "derit", 0.25); e(17.82, "dengung", 0.14, 2.2); e(20.4, "srek", 0.12); e(21.6, "tuk", 0.12); e(22.85, "napas", 0.1, 1.0);
// pagi
e(24.9, "whoosh", 0.16); e(24.9, "burung", 0.14, 8.7); e(25.1, "langkah", 0.12, 2.6); e(27.7, "angin", 0.06, 2.6); e(28.6, "swish", 0.08); e(30.35, "terkesiap", 0.2); e(30.6, "srek", 0.1);
// Joni menjelaskan
e(33.6, "boing", 0.08); e(35.9, "swish", 0.1); e(37.6, "tuk", 0.08); e(38.9, "whoosh", 0.15); e(38.9, "mesin", 0.1, 2.4); e(41.3, "swish", 0.1); e(42.2, "kilau", 0.16); e(42.4, "pop", 0.14);
e(43.7, "rewind", 0.12, 0.5); for (let t = 44.0; t < 46.4; t += 0.5) e(t, "tik", 0.07); e(46.5, "dengung", 0.06, 2.0); e(48.5, "kilau", 0.14); e(48.6, "pop", 0.14);
e(49.6, "riser", 0.12, 2.5); e(49.6, "kilau", 0.12); e(51.4, "desis", 0.06, 0.8); e(52.7, "kilau", 0.14); e(52.85, "pop", 0.14); e(54.8, "plok", 0.15); e(55.2, "plok", 0.12); e(56.5, "swish", 0.08);
// lega -> pintu -> gelas
e(57.9, "burung", 0.1, 3.4); e(58.2, "napas", 0.14, 1.2); e(59.3, "langkah1", 0.1); e(59.9, "pintu", 0.3); e(61.4, "whoosh", 0.1); e(62.9, "deng", 0.18); e(62.9, "dengung", 0.14, 2.6);
e(64.0, "desis", 0.06, 3.5); e(65.8, "derit", 0.12); e(67.5, "boom", 0.35); e(67.5, "dentang", 0.18); e(67.6, "terkesiap", 0.25); e(67.5, "krik", 0.05, 2.5);
const PILS = [...fs.readFileSync(path.join(__dirname, "warung.js"), "utf8").matchAll(/\[([0-9.]+), [0-9.]+, "[^"]+", [HMKP]_\]/g)].map((m) => +m[1]); PILS.forEach((t) => e(t, "pop", 0.09));

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = []; EV.forEach(([t, n, v, d], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.15)}:d=0.15,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";\n"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur ala Dasiman: musik TAK PERNAH putus (turun ±12 dB saat dasbor sebelum gelas), master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", path.join(__dirname, "vo", "vo-warung.mp3"), "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]loudnorm=I=-26:TP=-6,volume=0.25:enable='between(t,61.4,62.9)'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[vo][1:a][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const I = +/I:\s+(-?[0-9.]+) LUFS/.exec(require("child_process").spawnSync("ffmpeg", ["-hide_banner", "-i", CAMPUR, "-af", "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-warung.m4a")]);
console.log("Selesai", EV.length, "SFX, LUFS awal", I);
