// AUDIO "KUNCI DARI KAKEK" -> audio-kunci.m4a (vo-kunci.m4a + SFX + BGM sintetis, 57,4 dtk). Jalankan: node buat-audio-kunci.js
// BGM: hook tegang (timpani + pizz Dm) -> misteri (Dm-Bb-Gm-A) -> dingin di tangga -> tegang naik -> GENTING saat lampu pecah
//      -> harapan naik (lensa) -> PUNCAK penyelamatan -> hangat (F-C-Am-G) -> haru pelan (Am-F-C-G) -> tegang lagi (loop ke hook).
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR = 57.4; fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } })], SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };

// --- musik ---
require("../synth-audio-ep3.js").buatMusik(DIR, "musik.wav", DUR, ({ pad, petik, pizz, timpani }) => {
  const AKOR = { Dm: [50, 53, 57], Bb: [46, 50, 53], Gm: [43, 46, 50], A: [45, 49, 52], C: [48, 52, 55], F: [53, 57, 60], Am: [57, 60, 64], G: [55, 59, 62] };
  const arp = (a, b, bpm, prog, v, oktaf) => { const B = 60 / bpm; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { const c = AKOR[prog[Math.floor(k / 4) % prog.length]], o = oktaf || 12; petik([c[0], c[1], c[2], c[1]][k % 4] + o, t, v, k % 2 ? 0.25 : -0.25); if (k % 4 === 0) pizz(c[0] - 12, t, v * 1.2, 0); } };
  const padA = (prog, a, b, v) => { v *= 2.6; const L = (b - a) / prog.length; prog.forEach((p, i) => AKOR[p].forEach((m) => pad(m, a + i * L, L + 0.6, v, 0))); };
  const ostinato = (a, b, nada, jeda, v) => { for (let t = a; t < b - 0.02; t += jeda) pizz(nada, t, v, 0); };
  // 1–2 hook
  timpani(0.05, 0.45); padA(["Dm"], 0, 4.95, 0.016); ostinato(0.3, 4.9, 38, 0.21, 0.09); timpani(2.4, 0.25);
  // 3–5 warisan: misteri
  padA(["Dm", "Bb", "Gm", "A"], 4.95, 12.6, 0.012); arp(4.95, 12.6, 60, ["Dm", "Bb", "Gm", "A"], 0.035, 24);
  // 6–7 tangga: dingin, stinger di bunyi aneh 14,8
  padA(["Am"], 12.6, 14.8, 0.01); ostinato(12.7, 14.75, 45, 0.42, 0.06); timpani(14.8, 0.4); padA(["Gm"], 14.9, 18.2, 0.012);
  // 8–9 buku: tegang naik
  padA(["Dm", "Bb", "Gm", "A"], 18.2, 26.1, 0.013); arp(18.2, 26.1, 66, ["Dm", "Bb", "Gm", "A"], 0.04, 24); ostinato(23.6, 26.1, 38, 0.21, 0.07);
  // 10–12 lampu pecah -> HP: genting
  timpani(26.2, 0.5); padA(["Dm", "A"], 26.2, 34.9, 0.014); ostinato(26.4, 34.9, 38, 0.115, 0.08); timpani(30.1, 0.2); timpani(32.95, 0.2);
  // 13–14 lensa: harapan naik
  arp(34.9, 40.55, 96, ["Dm", "Bb", "C", "F"], 0.05, 24); padA(["Dm", "Bb", "C", "F"], 34.9, 40.55, 0.013); for (let t = 38.5; t < 40.5; t += 0.25) timpani(t, 0.08 + (t - 38.5) * 0.05);
  // 15 penyelamatan: puncak
  timpani(40.55, 0.55); padA(["Gm", "A"], 40.55, 43.0, 0.02); arp(40.55, 43.0, 132, ["Gm", "A"], 0.06, 24); timpani(42.2, 0.35);
  // 16–18 lega & hangat
  padA(["F", "C", "Am", "G"], 43.0, 46.75, 0.014); arp(43.0, 46.75, 72, ["F", "C", "Am", "G"], 0.045, 12);
  // 19–22 haru
  padA(["Am", "F", "C", "G"], 46.75, 56.0, 0.012); arp(47.0, 56.0, 58, ["Am", "F", "C", "G"], 0.04, 12);
  // 23 loop: kembali tegang
  timpani(56.0, 0.45); padA(["Dm"], 56.0, 57.4, 0.016); ostinato(56.2, 57.4, 38, 0.21, 0.09);
}, 58.5);

// --- daftar SFX [detik, nama, volume, durasi?] ---
const EV = [], e = (t, n, v, d) => EV.push([t, n, v, d]);
// badai: hujan & ombak tak putus (lebih pelan saat di dalam: kamar 4,95–12,6 & 18,2–26,1, tangga 12,6–18,2)
const dalam = (t) => (t >= 4.95 && t < 26.1);
for (let t = 0; t < DUR; t += 4.2) e(t, "gemericik", dalam(t) ? 0.05 : 0.13, 4.4);
for (let t = 0; t < DUR; t += 14.5) e(t, "ombak", dalam(t) ? 0.06 : 0.16, 14.8);
e(12.6, "dengung", 0.05, 5.6);
// petir (sinkron kilat di adegan)
for (const [t, v] of [[0.9, 0.5], [1.8, 0.25], [14.8, 0.3], [26.2, 0.45], [37.7, 0.3], [41.2, 0.35], [56.0, 0.5]]) e(t, "boom", v);
// aksi
e(0.0, "whoosh", 0.35); e(2.4, "angin", 0.12, 2.4);
e(5.35, "derit", 0.22, 1.4); e(7.0, "kilau", 0.1); e(9.0, "kertas", 0.2); e(10.5, "srek", 0.1); e(11.3, "tok", 0.22); e(11.75, "tok", 0.22);
e(12.6, "langkah", 0.15); e(14.0, "langkah", 0.13); e(14.8, "derit", 0.35, 1.2); e(14.85, "terkesiap", 0.18);
e(18.5, "kertas", 0.22); e(19.4, "kertas", 0.18); e(21.2, "kilau", 0.08); e(23.6, "terkesiap", 0.15);
e(25.5, "riser", 0.14); e(26.2, "pecah", 0.5); e(28.4, "whoosh", 0.12); e(30.4, "swish", 0.12); e(32.95, "tingHP", 0.12); e(34.25, "srek", 0.12);
e(35.6, "klik", 0.35); e(35.6, "kilau", 0.25); e(36.0, "riser", 0.2); e(37.6, "whoosh", 0.25);
e(40.55, "whoosh", 0.3); e(42.0, "whoosh", 0.3); e(43.0, "napas", 0.15);
for (let t = 44.3; t < 56.0; t += 0.5) e(t, "detak", t < 49.0 ? 0.3 : 0.16); e(44.55, "turun", 0.25); e(44.4, "tik", 0.3);
e(45.3, "kilau", 0.12); e(47.9, "kilau", 0.1); e(49.0, "kilau", 0.15); e(49.35, "tok", 0.18); e(49.75, "tok", 0.18); e(51.7, "kilau", 0.18); e(53.6, "sedih", 0.08, 1.5); e(55.9, "whoosh", 0.25);

const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = []; EV.forEach(([t, n, v, d], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000); filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${d ? `atrim=0:${d},afade=t=out:st=${Math.max(0, d - 0.15)}:d=0.15,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); }); filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur ala Dasiman: musik tak putus (turun saat bisikan "…Nenek?"), sidechain ke VO, master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", path.join(__dirname, "vo-kunci.m4a"), "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]loudnorm=I=-26:TP=-6,volume=0.4:enable='between(t,46.6,47.4)'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[vo][1:a][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const I = +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", CAMPUR, "-af", "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-kunci.m4a")]);
console.log("Selesai", EV.length, "SFX · loudness awal", I, "LUFS");
