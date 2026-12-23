// AUDIO "GORENGAN GRATIS" -> audio-gorengan.m4a (VO + SFX + BGM sintetis, 69,6 dtk). Jalankan: node buat-vo-jeda.js lalu node buat-audio-gorengan.js
// BGM: hook redup -> gitar petik hangat (Am-F-C-G) -> makin tipis tiap tahun -> sunyi (teh tawar) -> tegang -> PUTUS saat bentakan -> dingin
//      -> senja murung -> riang hambar (ironi Pak RT) -> dingin -> HENING -> detak -> piano sedih -> reflektif -> lega pahit (F-G-C naik).
const { execFileSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR = 69.6; fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } })], SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };

// --- musik ---
require("../synth-audio-ep3.js").buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const AKOR = { Am: [57, 60, 64], F: [53, 57, 60], C: [48, 52, 55], G: [55, 59, 62], E: [52, 56, 59], Dm: [50, 53, 57] };
  const arp = (a, b, bpm, prog, v, oktaf) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const c = AKOR[prog[Math.floor(k / 4) % prog.length]], o = oktaf || 12; petik([c[0], c[1], c[2], c[1]][k % 4] + o, t, v, k % 2 ? 0.25 : -0.25); if (k % 4 === 0) pizz(c[0] - 12, t, v * 1.2, 0); } };
  const padA = (prog, a, b, v) => { v *= 2.6; const L = (b - a) / prog.length; prog.forEach((p, i) => AKOR[p].forEach((m) => pad(m, a + i * L, L + 0.6, v, 0))); };
  padA(["Am"], 0, 2.9, 0.016); timpani(0.05, 0.35); arp(0.4, 2.85, 84, ["Am"], 0.04);
  arp(2.85, 10.9, 76, ["Am", "F", "C", "G"], 0.06); padA(["Am", "F", "C", "G"], 2.85, 10.9, 0.008);
  arp(10.9, 15.75, 70, ["Am", "F", "C"], 0.05); arp(15.75, 19.05, 54, ["Dm"], 0.035);
  padA(["Am"], 19.05, 23.3, 0.012);
  padA(["Dm"], 23.3, 26.2, 0.016); for (let t = 23.4; t < 26.1; t += 0.42) pizz(38, t, 0.1, 0);
  padA(["Dm"], 26.1, 27.0, 0.012); padA(["E"], 26.85, 31.5, 0.012);
  arp(31.5, 35.8, 66, ["Am", "E"], 0.045); padA(["Am", "E"], 31.5, 35.8, 0.01);
  arp(35.8, 42.8, 112, ["C", "G", "C", "F"], 0.04, 24);
  padA(["Am"], 42.85, 45.9, 0.012);
  padA(["Am"], 45.8, 46.5, 0.01); padA(["Am"], 46.4, 50.1, 0.02);
  arp(50.15, 56.0, 60, ["Am", "F", "C", "E"], 0.055); padA(["Am", "F", "C", "E"], 50.15, 56.0, 0.01);
  arp(56.0, 62.0, 64, ["F", "Dm", "Am", "E"], 0.045); padA(["F", "Dm", "Am", "E"], 56.0, 62.0, 0.01);
  arp(62.0, 68.6, 70, ["F", "G", "Am", "F", "G", "C"], 0.06); padA(["F", "G", "C"], 62.0, 69.4, 0.012); timpani(67.8, 0.25);
}, 71);

// --- daftar SFX [detik, nama, volume, durasi?] ---
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
e(0.0, "whoosh", 0.35); e(0.1, "ramaiWarga", 0.12, 2.7); e(2.85, "desis", 0.2, 3.4); e(6.9, "kling", 0.14); e(7.9, "kling", 0.12); e(9.2, "srek", 0.15);
e(12.4, "ting", 0.08); e(17.3, "srek", 0.15); e(16.0, "tingHP", 0.1); e(19.1, "angin", 0.1, 4); e(22.5, "seruput", 0.18, 0.8);
e(23.4, "langkah", 0.18, 2.4); e(26.2, "hentak", 0.4); e(28.1, "terkesiap", 0.2); e(31.5, "ramaiWarga", 0.1, 4.2); e(31.6, "krik", 0.06, 3);
e(36.6, "kresek", 0.18); e(39.8, "klik", 0.4); e(39.84, "kilau", 0.2); e(40.9, "sorak", 0.14, 1.9);
e(46.3, "jantung", 0.35); e(47.4, "jantung", 0.35); e(48.5, "jantung", 0.32); e(47.7, "tak", 0.25); e(49.1, "duk", 0.3); e(49.6, "jantung", 0.28);
e(50.15, "rewind", 0.15, 0.5); e(54.82, "sedih", 0.1, 1.2); e(56.0, "tok", 0.3); e(58.55, "srek", 0.16); e(59.6, "kunyah", 0.22, 1.4); e(59.2, "tingHP", 0.06);
e(64.5, "burung", 0.14, 4); e(64.5, "desis", 0.12, 4); e(67.0, "kunyah", 0.3, 1.2);

// SFX tambahan (kepadatan ala Dasiman): aksi kecil + "pop" tiap label pil muncul
e(3.4, "srek", 0.1); e(4.7, "srek", 0.1); e(5.9, "cipak", 0.08); e(10.0, "kling", 0.1); e(13.9, "langkah", 0.12, 1.6); e(15.9, "langkah", 0.13, 3.0); e(21.1, "tuk", 0.1); e(23.0, "tuk", 0.12);
e(28.0, "whoosh", 0.12); e(31.5, "whoosh", 0.14); e(35.8, "whoosh", 0.15); e(37.6, "kertas", 0.12); e(42.85, "swish", 0.1); e(44.8, "swish", 0.1); e(50.2, "kilau", 0.16); e(52.4, "napas", 0.12, 1.2);
e(56.6, "langkah", 0.12, 2.4); e(59.0, "langkah", 0.13, 2.9); e(62.0, "whoosh", 0.12); e(64.5, "whoosh", 0.13);
const PILS = [...fs.readFileSync(path.join(__dirname, "gorengan.js"), "utf8").matchAll(/\[([0-9.]+), [0-9.]+, "[^"]+", [HMKP]_\]/g)].map((m) => +m[1]); PILS.forEach((t) => e(t, "pop", 0.09));
const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = []; EV.forEach(([t, n, v, d], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.15)}:d=0.15,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); }); filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur ala Dasiman: musik TAK PERNAH putus (turun ±12 dB saat bentakan & sebelum twist), master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", path.join(__dirname, "vo-gorengan.m4a"), "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]loudnorm=I=-26:TP=-6,volume=0.25:enable='between(t,26.2,26.75)+between(t,45.95,46.35)'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[vo][1:a][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
// master −15 LUFS: ukur dulu, lalu naikkan dengan gain tetap + limiter (tanpa loudnorm dinamis)
const I = +/I:\s+(-?[0-9.]+) LUFS/.exec(require("child_process").spawnSync("ffmpeg", ["-hide_banner", "-i", CAMPUR, "-af", "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-gorengan.m4a")]);
console.log("Selesai", EV.length, "SFX");
