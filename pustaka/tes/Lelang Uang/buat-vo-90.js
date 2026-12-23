// vo-lelang-jeda.m4a -> vo-lelang-90.m4a (dipotong menurut potong-lelang.js, suara TIDAK dipercepat) + kata-lelang-90.js + amplop-lelang-90.js
const { execFileSync } = require("child_process"), path = require("path"), fs = require("fs");
const { POTONG, M, DI } = require("./potong-lelang.js"), p = (f) => path.join(__dirname, f);
const seg = []; let a = 0; for (const [x, y] of POTONG) { seg.push([a, x]); a = y; } seg.push([a, 121.67]);
const f = `[0:a]asplit=${seg.length}${seg.map((_, i) => `[s${i}]`).join("")};` + seg.map(([x, y], i) => `[s${i}]atrim=${x}:${y},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st=${(y - x - 0.01).toFixed(3)}:d=0.01[o${i}];`).join("") + seg.map((_, i) => `[o${i}]`).join("") + `concat=n=${seg.length}:v=0:a=1[out]`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", p("vo-lelang-jeda.m4a"), "-filter_complex", f, "-map", "[out]", "-c:a", "aac", "-b:a", "160k", p("vo-lelang-90.m4a")]);
global.window = {}; require("./kata-lelang.js");
const K = window.KATA_LELANG.filter((k) => !DI((k[1] + k[2]) / 2 - 0.05)).map(([w, x, y]) => [w, +M(x).toFixed(2), +M(y).toFixed(2)]);
fs.writeFileSync(p("kata-lelang-90.js"), "// kata + waktu versi 90 dtk (buat-vo-90.js)\nwindow.KATA_LELANG=" + JSON.stringify(K) + ";\n");
execFileSync("node", [path.join(__dirname, "..", "amplop-vo.js"), p("vo-lelang-90.m4a"), p("amplop-lelang-90.js"), "AMPLOP_LELANG"], { stdio: "inherit" });
console.log("kata", K.length, "|", K.map((k) => k[0]).join(" "));
