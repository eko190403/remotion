// VO "SELIMUT PANCI" v5b -> vo/final.wav + kata-selimut.js + amplop-selimut.js
// Alur (VO_EKSPRESI.md bagian 4): jeda >0,3 dtk dirapatkan jadi SISA, kecuali 1 jeda dramatis sebelum "Tapi tunggu" (baris 16),
// lalu atempo TEMPO (nada tetap) + kompres ringan agar keras-pelan antarkalimat rata.
// Prasyarat: python vo/selaras.py "<VO ElevenLabs>"  -> vo/kata.json (waktu VO mentah). Jalankan: node buat-vo-v5.js
const { execFileSync, spawnSync } = require("child_process"), path = require("path"), fs = require("fs"), p = (f) => path.join(__dirname, f);
const SRC = p("vo/mentah_v5d.wav")   /* v5d: hook baru (ElevenLabs 12 Des) + VO 11 Des mulai baris 3, tanpa "Bahan bakarnya dijatah." */, OUT = p("vo/final.wav");
const SISA = 0.26, TEMPO = 1.1, JEDA_DRAMATIS = 0.5;
const K = JSON.parse(fs.readFileSync(p("vo/kata.json"), "utf8"));
const DURASI = +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", SRC]).stdout.toString();
const awalBaris = (n) => K.find((k) => k[3] === n)[1];
const UTUH = [awalBaris(16)];   // jeda sebelum "Tapi tunggu" disisakan JEDA_DRAMATIS
const log = spawnSync("ffmpeg", ["-hide_banner", "-i", SRC, "-af", "silencedetect=noise=-36dB:d=0.3", "-f", "null", "-"]).stderr.toString();
const D = [], re = /silence_(start|end): ([0-9.]+)/g; let m, a = null;
while ((m = re.exec(log))) { if (m[1] === "start") a = +m[2]; else if (a != null) { D.push([a, +m[2]]); a = null; } }
const POTONG = D.filter(([x, y]) => x > 0.05 && y < DURASI - 0.2).map(([x, y]) => { const s = UTUH.some((u) => u >= x - 0.15 && u <= y + 0.15) ? JEDA_DRAMATIS : SISA; return [x + s / 2, y - s / 2]; }).filter(([x, y]) => y - x > 0.03);
const baru = (t) => { let g = 0; for (const [x, y] of POTONG) { if (t >= y) g += y - x; else if (t > x) g += t - x; } return (t - g) / TEMPO; };
const seg = []; let q = 0; for (const [x, y] of POTONG) { seg.push([q, x]); q = y; } seg.push([q, DURASI]);
const f = `[0:a]aresample=44100,aformat=channel_layouts=mono,asplit=${seg.length}${seg.map((_, i) => `[s${i}]`).join("")};` +
  seg.map(([x, y], i) => `[s${i}]atrim=${x.toFixed(4)}:${y.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st=${Math.max(0, y - x - 0.006).toFixed(4)}:d=0.006[o${i}];`).join("") +
  seg.map((_, i) => `[o${i}]`).join("") + `concat=n=${seg.length}:v=0:a=1,atempo=${TEMPO},dynaudnorm=f=250:g=15:p=0.9:m=8,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2[out]`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", SRC, "-filter_complex", f, "-map", "[out]", "-c:a", "pcm_s16le", OUT]);
const NAMA = { N: "Narator", "BU KOS": "Bu Kos", RIKO: "Riko" };
const KB = K.map((k) => [k[0], +baru(k[1]).toFixed(2), +baru(k[2]).toFixed(2), k[3], NAMA[k[4]] || k[4]]);
fs.writeFileSync(p("kata-selimut.js"), `/* KATA SELIMUT PANCI v5b — waktu dari VO asli (vo/final.wav, ElevenLabs 11 Des): jeda >0,3 dtk dirapatkan jadi ${SISA}
   (kecuali sebelum "Tapi tunggu" = ${JEDA_DRAMATIS}), lalu dipercepat ${TEMPO}×. Dibuat buat-vo-v5.js dari vo/kata.json. [kata, t0, t1, baris, penutur] */
window.KATA_SELIMUT_PERKIRAAN = false;
window.KATA_SELIMUT = [\n${KB.map((k) => "  " + JSON.stringify(k).replace(/,/g, ", ")).join(",\n")}\n];\n`);
fs.writeFileSync(p("vo/kata_v5b.json"), JSON.stringify(KB));   // waktu di final.wav
execFileSync("python", [p("vo/ratakan.py"), OUT, p("vo/kata_v5b.json")], { stdio: "inherit" });   // keras-pelan antarkalimat <= 2 dB
execFileSync("node", [p("../amplop-vo.js"), OUT, p("amplop-selimut.js"), "AMPLOP_SELIMUT"], { stdio: "inherit" });
console.log("durasi baru", baru(DURASI).toFixed(2), "dtk; jeda dipotong", POTONG.length);
const g = {}; KB.forEach((k) => (g[k[3]] = g[k[3]] || []).push(k)); for (const n in g) console.log(n, g[n][0][1], "-", g[n][g[n].length - 1][2], g[n].map((k) => k[0]).join(" ").slice(0, 60));
