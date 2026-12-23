// VO "GORENGAN GRATIS" -> vo-gorengan.m4a (jeda >0,22 dtk jadi 0,18; jeda dramatis utuh; suara TIDAK dipercepat) + kata-gorengan.js + amplop-gorengan.js
const { execFileSync, spawnSync } = require("child_process"), path = require("path"), fs = require("fs"), p = (f) => path.join(__dirname, f);
const SRC = p(fs.readdirSync(__dirname).find((f) => /^ElevenLabs.*\.mp3$/.test(f))), OUT = p("vo-gorengan.m4a");
const DURASI = 73.87, SISA = 0.3, UTUH = [18.9, 50.4, 51.7, 59.2, 71.2];   // jeda dramatis dibiarkan utuh (nada pahit, jangan terlalu rapat)
const log = spawnSync("ffmpeg", ["-hide_banner", "-i", SRC, "-af", "silencedetect=noise=-36dB:d=0.22", "-f", "null", "-"]).stderr.toString();
const D = [], re = /silence_(start|end): ([0-9.]+)/g; let m, a = null;
while ((m = re.exec(log))) { if (m[1] === "start") a = +m[2]; else if (a != null) { D.push([a, +m[2]]); a = null; } }
const POTONG = D.filter(([x, y]) => y < DURASI - 0.3 && !UTUH.some((u) => u >= x - 0.05 && u <= y + 0.05)).map(([x, y]) => [x + SISA / 2, y - SISA / 2]).filter(([x, y]) => y - x > 0.03);
const baru = (t) => { let g = 0; for (const [x, y] of POTONG) { if (t >= y) g += y - x; else if (t > x) g += t - x; } return t - g; };
const seg = []; let q = 0; for (const [x, y] of POTONG) { seg.push([q, x]); q = y; } seg.push([q, DURASI]);
const f = `[0:a]aresample=44100,aformat=channel_layouts=mono,asplit=${seg.length}${seg.map((_, i) => `[s${i}]`).join("")};` + seg.map(([x, y], i) => `[s${i}]atrim=${x.toFixed(4)}:${y.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st=${Math.max(0, y - x - 0.006).toFixed(4)}:d=0.006[o${i}];`).join("") + seg.map((_, i) => `[o${i}]`).join("") + `concat=n=${seg.length}:v=0:a=1[out]`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", SRC, "-filter_complex", f, "-map", "[out]", "-c:a", "aac", "-b:a", "160k", OUT]);
const K = JSON.parse(fs.readFileSync(p("vo/kata.json"), "utf8")); K.forEach((k) => { k[1] = +baru(k[1]).toFixed(2); k[2] = +baru(k[2]).toFixed(2); });
fs.writeFileSync(p("kata-gorengan.js"), "// kata naskah + waktu VO (faster-whisper) setelah jeda dirapatkan: [kata, mulai, akhir, baris]\nwindow.KATA_GORENGAN=" + JSON.stringify(K) + ";\n");
execFileSync("node", [p("../amplop-vo.js"), OUT, p("amplop-gorengan.js"), "AMPLOP_GORENGAN"], { stdio: "inherit" });
const g = {}; K.forEach((k) => (g[k[3]] = g[k[3]] || []).push(k)); console.log("durasi", baru(DURASI).toFixed(2)); for (const n in g) console.log(n, g[n][0][1], "-", g[n][g[n].length - 1][2], g[n].map((k) => k[0]).join(" "));
