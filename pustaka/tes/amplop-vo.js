// AMPLOP VO — energi suara 100 Hz untuk lip-sync (pustaka bersama, Node + ffmpeg).
//   node amplop-vo.js "<folder>/<vo>.m4a" "<folder>/<keluaran>.js" NAMA_VAR
// Hasil: window.NAMA_VAR = { hz: 100, durasi, data: [0..1, ...] }  (RMS per 10 ms, dinormalisasi persentil 97)
const { execFileSync } = require("child_process"), fs = require("fs");
const [masuk, keluar, nama] = process.argv.slice(2);
const raw = execFileSync("ffmpeg", ["-v", "error", "-i", masuk, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
const s = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), blok = 160, n = Math.floor(s.length / blok), d = new Float32Array(n);
for (let i = 0; i < n; i++) { let e = 0; for (let j = 0; j < blok; j++) { const v = s[i * blok + j]; e += v * v; } d[i] = Math.sqrt(e / blok); }
const urut = Array.from(d).sort((a, b) => a - b), ref = urut[Math.floor(n * 0.97)] || 1;
const out = Array.from(d, (v) => Math.min(1, v / ref)).map((v) => +v.toFixed(3));
fs.writeFileSync(keluar, `// amplop VO dari ${masuk.split(/[\/]/).pop()} — dibuat amplop-vo.js\nwindow.${nama} = { hz: 100, durasi: ${(s.length / 16000).toFixed(3)}, data: [${out.join(",")}] };\n`);
console.log("ok", keluar, n, "sampel");
