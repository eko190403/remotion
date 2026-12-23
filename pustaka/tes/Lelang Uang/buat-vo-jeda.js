// VO "LELANG UANG" -> vo-lelang-jeda.m4a (jeda >0,22 dtk dirapatkan ke 0,18; jeda dramatis utuh; suara TIDAK dipercepat) + kata-lelang.js + amplop-lelang.js
const { execFileSync, spawnSync } = require("child_process"), path = require("path"), fs = require("fs");
const SRC = path.join(__dirname, fs.readdirSync(__dirname).find((f) => /^ElevenLabs.*\.mp3$/.test(f))), OUT = path.join(__dirname, "vo-lelang-jeda.m4a");
const DURASI = 133.72, SISA = 0.18, UTUH = [4.0, 60.0, 61.9, 105.7, 117.0];   // detik di dalam jeda yang dibiarkan utuh
const log = spawnSync("ffmpeg", ["-hide_banner", "-i", SRC, "-af", "silencedetect=noise=-36dB:d=0.22", "-f", "null", "-"]).stderr.toString();
const D = [], re = /silence_(start|end): ([0-9.]+)/g; let m, a = null;
while ((m = re.exec(log))) { if (m[1] === "start") a = +m[2]; else if (a != null) { D.push([a, +m[2]]); a = null; } }
const POTONG = D.filter(([x, y]) => y < DURASI - 0.3 && !UTUH.some((u) => u >= x - 0.05 && u <= y + 0.05)).map(([x, y]) => { const tg = SISA / 2; return [x + tg, y - tg]; }).filter(([x, y]) => y - x > 0.03);
const baru = (t) => { let g = 0; for (const [x, y] of POTONG) { if (t >= y) g += y - x; else if (t > x) g += t - x; } return t - g; };
const seg = []; let p = 0; for (const [x, y] of POTONG) { seg.push([p, x]); p = y; } seg.push([p, DURASI]);
const f = `[0:a]aresample=44100,aformat=channel_layouts=mono,asplit=${seg.length}${seg.map((_, i) => `[s${i}]`).join("")};` + seg.map(([x, y], i) => `[s${i}]atrim=${x.toFixed(4)}:${y.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st=${Math.max(0, y - x - 0.006).toFixed(4)}:d=0.006[o${i}];`).join("") + seg.map((_, i) => `[o${i}]`).join("") + `concat=n=${seg.length}:v=0:a=1[out]`;
const ff = path.join(__dirname, "_sfx", "filter.txt"); fs.writeFileSync(ff, f);
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", SRC, "-filter_complex_script", ff, "-map", "[out]", "-c:a", "aac", "-b:a", "160k", OUT]);
// kata: perbaiki baris angka duel (12-15) menurut batas hening, lalu geser
const K = JSON.parse(fs.readFileSync(path.join(__dirname, "vo", "kata.json"), "utf8"));
const rapi = (i0, n, t0, t1) => { const w = K.slice(i0, i0 + n), L = w.reduce((s, k) => s + k[0].length, 0); let x = t0; w.forEach((k) => { k[1] = x; x += (t1 - t0) * k[0].length / L; k[2] = x; }); };
let i = K.findIndex((k) => k[3] === 12); rapi(i, 3, 62.06, 63.5); rapi(i + 3, 3, 63.78, 64.71); [[65.04, 66.25], [66.55, 67.78], [68.07, 69.56]].forEach(([x, y], j) => rapi(i + 6 + j * 4, 4, x, y)); rapi(i + 18, 4, 69.83, 71.16);
K.forEach((k) => { k[1] = +baru(k[1]).toFixed(2); k[2] = +baru(k[2]).toFixed(2); });
fs.writeFileSync(path.join(__dirname, "kata-lelang.js"), "// kata naskah + waktu VO (faster-whisper) setelah jeda dirapatkan\nwindow.KATA_LELANG=" + JSON.stringify(K.map((k) => k.slice(0, 3))) + ";\n");
execFileSync("node", [path.join(__dirname, "..", "amplop-vo.js"), OUT, path.join(__dirname, "amplop-lelang.js"), "AMPLOP_LELANG"], { stdio: "inherit" });
console.log("durasi baru", baru(DURASI).toFixed(2)); const g = {}; K.forEach((k) => (g[k[3]] = g[k[3]] || []).push(k[0] + "@" + k[1])); for (const n in g) console.log(n, g[n].join(" "), "|", K.filter((k) => k[3] == n).pop()[2]);
