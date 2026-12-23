// TONTON.JS — "menonton" MP4 untuk Claude: video dibedah jadi gambar & angka (pustaka bersama, Node + ffmpeg + ImageMagick; whisper opsional).
//   node tonton.js "<video.mp4>" [--fps 2] [--kata] [--nama X]
// Hasil di _tonton/<nama>/ :
//   lembar_XX.jpg  per 10 dtk: cuplikan rapat (default 2/dtk, berlabel detik) + gelombang suara + spektrum di bawahnya (waktu sejajar)
//   garis_waktu.png  satu gambar seluruh video: grafik GERAK (selisih antar-frame), KERAS SUARA (LUFS momentary), potongan (garis merah),
//                    bagian diam/statis (pita biru), hening (pita abu), kata VO (titik kuning, bila --kata)
//   laporan.md + data.json  ringkasan angka: teknis, potongan & panjang shot, momen statis, hening, LUFS, tempo kata per 10 dtk, jeda VO panjang
// --kata: transkrip per kata pakai faster-whisper (GPU, sama seperti ukur-vo.py) -> kata/dtk per segmen & jeda > 0,7 dtk.
"use strict";
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const arg = process.argv.slice(2), VID = arg.find((a) => !a.startsWith("--") && !/^\d/.test(a));
if (!VID || !fs.existsSync(VID)) { console.log('pakai: node tonton.js "<video.mp4>" [--fps 2] [--kata] [--nama X]'); process.exit(1); }
const opsi = (n, d) => { const i = arg.indexOf("--" + n); return i < 0 ? d : arg[i + 1] && !arg[i + 1].startsWith("--") ? arg[i + 1] : true; };
const FPS = +opsi("fps", 2), KATA = !!opsi("kata", false), NAMA = opsi("nama", path.basename(VID, path.extname(VID))).toString().replace(/[^\w\-]+/g, "_");
const OUT = path.join(__dirname, "_tonton", NAMA), TMP = path.join(OUT, "_frame"); fs.mkdirSync(TMP, { recursive: true });
const ff = (a, o) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a], Object.assign({ maxBuffer: 1 << 30 }, o || {}));
const ffErr = (a) => spawnSync("ffmpeg", ["-hide_banner", ...a], { maxBuffer: 1 << 28 }).stderr.toString();
const mg = (a) => execFileSync("magick", a, { maxBuffer: 1 << 28 });
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1), f2 = (x) => x.toFixed(2);

// ---------------- 1. TEKNIS ----------------
const pr = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", VID]).toString());
const vs = pr.streams.find((s) => s.codec_type === "video"), as = pr.streams.find((s) => s.codec_type === "audio");
const DUR = +pr.format.duration, W = vs.width, H = vs.height, [fa, fb] = (vs.r_frame_rate || "30/1").split("/").map(Number);
const tek = { durasi: +DUR.toFixed(2), resolusi: `${W}x${H}`, rasio: W < H ? "vertikal" : "horizontal", fps: +(fa / fb).toFixed(2), bitrate_mbps: +(pr.format.bit_rate / 1e6).toFixed(2), audio: as ? `${as.codec_name} ${as.sample_rate} Hz ${as.channels} ch` : "tidak ada" };

// ---------------- 2. GERAK (selisih antar-frame, 10/dtk, abu-abu kecil) ----------------
const GF = 10, GW = W < H ? 36 : 64, GH = W < H ? 64 : 36, raw = ff(["-i", VID, "-vf", `fps=${GF},scale=${GW}:${GH},format=gray`, "-f", "rawvideo", "-"]), N = Math.floor(raw.length / (GW * GH));
const gerak = [0]; for (let i = 1; i < N; i++) { let s = 0; const a = (i - 1) * GW * GH, b = i * GW * GH; for (let j = 0; j < GW * GH; j++) s += Math.abs(raw[b + j] - raw[a + j]); gerak.push(s / (GW * GH) / 255); }
const med = (A) => { const s = [...A].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] || 0; };
const potong = []; for (let i = 1; i < N - 1; i++) { const lok = med(gerak.slice(Math.max(1, i - 15), i + 15)); if (gerak[i] > Math.max(0.09, lok * 4) && gerak[i] >= gerak[i - 1] && gerak[i] >= gerak[i + 1] && (!potong.length || i / GF - potong[potong.length - 1] > 0.4)) potong.push(+(i / GF).toFixed(2)); }
const batas = [0, ...potong, DUR], shot = batas.slice(1).map((b, i) => +(b - batas[i]).toFixed(2));
const STATIS = 0.0035, statis = []; { let a = -1; for (let i = 1; i <= N; i++) { const d = i < N ? gerak[i] < STATIS : false; if (d && a < 0) a = i; if (!d && a >= 0) { if ((i - a) / GF >= 1.5) statis.push([+(a / GF).toFixed(1), +(i / GF).toFixed(1)]); a = -1; } } }

// ---------------- 3. SUARA: LUFS momentary + hening ----------------
let lufs = null, M = [], I = null, LRA = null, TP = null, hening = [];
if (as) {
  const log = ffErr(["-i", VID, "-af", "ebur128=peak=true", "-f", "null", "-"]);
  for (const m of log.matchAll(/t:\s*([\d.]+)\s+TARGET:[^M]*M:\s*(-?[\d.]+|-inf)/g)) M.push([+m[1], m[2] === "-inf" ? -70 : Math.max(-70, +m[2])]);
  const ring = log.split("Summary:")[1] || ""; I = +(/I:\s+(-?[\d.]+) LUFS/.exec(ring) || [])[1]; LRA = +(/LRA:\s+([\d.]+) LU/.exec(ring) || [])[1]; TP = +(/Peak:\s+(-?[\d.]+) dBFS/.exec(ring) || [])[1];
  const sl = ffErr(["-i", VID, "-af", "silencedetect=n=-45dB:d=0.4", "-f", "null", "-"]); let s0 = null;
  for (const l of sl.split("\n")) { const a = /silence_start: ([\d.]+)/.exec(l), b = /silence_end: ([\d.]+)/.exec(l); if (a) s0 = +a[1]; if (b && s0 != null) { hening.push([+s0.toFixed(2), +(+b[1]).toFixed(2)]); s0 = null; } }
  if (s0 != null) hening.push([+s0.toFixed(2), +DUR.toFixed(2)]);
  lufs = { terpadu: I, rentang_LRA: LRA, puncak_dBTP: TP };
}

// ---------------- 4. KATA (opsional, whisper) ----------------
let kata = null;
if (KATA && as) {
  const wav = path.join(OUT, "_vo16k.wav"), js = path.join(OUT, "kata.json"), py = path.join(OUT, "_kata.py");
  ff(["-i", VID, "-vn", "-ac", "1", "-ar", "16000", wav]);
  fs.writeFileSync(py, `import os, json, sys, nvidia
for sub in ("cublas", "cudnn"):
    d = os.path.join(nvidia.__path__[0], sub, "bin"); os.add_dll_directory(d); os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
from faster_whisper import WhisperModel
m = WhisperModel("medium", device="cuda", compute_type="float16")
segs, _ = m.transcribe(sys.argv[1], language="id", word_timestamps=True, vad_filter=False)
json.dump([[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words], open(sys.argv[2], "w", encoding="utf8"), ensure_ascii=False)
`);
  const r = spawnSync("python", [py, wav, js], { stdio: "inherit" });
  if (r.status === 0 && fs.existsSync(js)) kata = JSON.parse(fs.readFileSync(js, "utf8")); else console.log("! transkrip gagal, lanjut tanpa kata");
}

// ---------------- 5. LEMBAR PER 10 DETIK: cuplikan + gelombang + spektrum ----------------
const SEG = 10, TW = W < H ? 135 : 240, TH = W < H ? 240 : 135, PER = SEG * FPS, KOL = Math.min(PER, W < H ? 10 : 5), LEBAR = KOL * (TW + 4);
ff(["-i", VID, "-vf", `fps=${FPS},scale=${TW}:${TH}`, path.join(TMP, "f_%05d.png")]);
const FR = fs.readdirSync(TMP).filter((x) => /^f_\d+\.png$/.test(x)).sort(), lembar = [];
for (let s = 0, k = 0; s < DUR - 0.05; s += SEG, k++) {
  const isi = FR.slice(k * PER, (k + 1) * PER); if (!isi.length) break;
  const lab = []; isi.forEach((f, j) => { const t = s + (j + 0.5) / FPS; lab.push("-label", f1(t)); lab.push(path.join(TMP, f)); });
  const mt = path.join(TMP, `m_${k}.png`); mg(["montage", ...lab, "-tile", `${KOL}x`, "-geometry", `${TW}x${TH}+2+2`, "-background", "#1a1a1a", "-fill", "#ffd21a", "-pointsize", "14", mt]);
  const bag = [mt], d = Math.min(SEG, DUR - s);
  if (as) { const wv = path.join(TMP, `w_${k}.png`), sp = path.join(TMP, `s_${k}.png`), ww = Math.round(LEBAR * d / SEG);
    ff(["-ss", String(s), "-t", String(d), "-i", VID, "-filter_complex", `[0:a]aformat=channel_layouts=mono,showwavespic=s=${ww}x90:colors=#ffd21a:scale=sqrt`, "-frames:v", "1", wv]);
    ff(["-ss", String(s), "-t", String(d), "-i", VID, "-filter_complex", `[0:a]showspectrumpic=s=${ww}x110:legend=0:scale=log:color=intensity:fscale=log`, "-frames:v", "1", sp]); bag.push(wv, sp); }
  const nm = path.join(OUT, `lembar_${String(k + 1).padStart(2, "0")}.jpg`);
  const ket = `${f1(s)}–${f1(s + d)} dtk · potongan: ${potong.filter((x) => x >= s && x < s + SEG).map(f1).join(", ") || "-"}` + (kata ? ` · kata: ${kata.filter((w) => w[0] >= s && w[0] < s + SEG).length}` : "");
  mg([...bag, "-background", "#111", "-gravity", "west", "-append", "-gravity", "north", "-background", "#000", "-splice", "0x34", "-fill", "#ffffff", "-pointsize", "20", "-annotate", "+0+6", ket, "-quality", "86", nm]); lembar.push(nm);
}

// ---------------- 6. GARIS WAKTU (SVG -> PNG) ----------------
{ const GW2 = 1800, PX = (t) => 60 + (t / DUR) * (GW2 - 80), Y0 = 40, HG = 150, Y1 = Y0 + HG + 40, HL = 130, Y2 = Y1 + HL + 30;
  const gmax = Math.max(0.05, ...gerak) , gp = gerak.map((g, i) => `${PX(i / GF).toFixed(1)},${(Y0 + HG - (g / gmax) * HG).toFixed(1)}`).join(" ");
  const lp = M.map(([t, l]) => `${PX(t).toFixed(1)},${(Y1 + HL - ((l + 60) / 60) * HL).toFixed(1)}`).join(" ");
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${GW2}" height="${Y2 + 50}" font-family="Arial" font-size="13"><rect width="100%" height="100%" fill="#14161a"/>`;
  statis.forEach(([a, b]) => (s += `<rect x="${PX(a)}" y="${Y0}" width="${PX(b) - PX(a)}" height="${HG}" fill="#2a6ad8" opacity=".35"/>`));
  hening.forEach(([a, b]) => (s += `<rect x="${PX(a)}" y="${Y1}" width="${PX(b) - PX(a)}" height="${HL}" fill="#888" opacity=".35"/>`));
  for (let t = 0; t <= DUR; t += 5) s += `<line x1="${PX(t)}" y1="${Y0}" x2="${PX(t)}" y2="${Y2}" stroke="#333"/><text x="${PX(t) - 6}" y="${Y2 + 18}" fill="#aaa">${t}</text>`;
  potong.forEach((t) => (s += `<line x1="${PX(t)}" y1="${Y0}" x2="${PX(t)}" y2="${Y0 + HG}" stroke="#ff3a2a" stroke-width="1.5"/>`));
  s += `<polyline points="${gp}" fill="none" stroke="#7ad83a" stroke-width="1.4"/>`;
  if (M.length) { s += `<polyline points="${lp}" fill="none" stroke="#ffd21a" stroke-width="1.2"/>`; for (const l of [-15, -30, -45]) { const y = Y1 + HL - ((l + 60) / 60) * HL; s += `<line x1="60" y1="${y}" x2="${GW2 - 20}" y2="${y}" stroke="#444" stroke-dasharray="4 4"/><text x="8" y="${y + 4}" fill="#888">${l}</text>`; } }
  if (kata) kata.forEach((w) => (s += `<circle cx="${PX(w[0])}" cy="${Y2 - 8}" r="2.2" fill="#ffd21a"/>`));
  s += `<text x="60" y="${Y0 - 10}" fill="#7ad83a" font-size="15">GERAK (selisih antar-frame) · garis merah = potongan (${potong.length}) · pita biru = statis ≥1,5 dtk (${statis.length})</text>`;
  s += `<text x="60" y="${Y1 - 10}" fill="#ffd21a" font-size="15">KERAS SUARA (LUFS momentary) · pita abu = hening ≥0,4 dtk (${hening.length})${kata ? " · titik kuning bawah = kata VO" : ""}</text></svg>`;
  const sv = path.join(TMP, "garis.svg"); fs.writeFileSync(sv, s); mg([sv, path.join(OUT, "garis_waktu.png")]); }

// ---------------- 7. LAPORAN ----------------
const rata = shot.reduce((a, b) => a + b, 0) / shot.length, seg10 = [];
for (let s = 0; s < DUR - 0.05; s += SEG) { const i0 = Math.floor(s * GF), i1 = Math.min(N, Math.floor((s + SEG) * GF)), g = gerak.slice(i0, i1), mm = M.filter(([t]) => t >= s && t < s + SEG).map(([, l]) => l);
  seg10.push({ dari: s, gerak_rata: +(g.reduce((a, b) => a + b, 0) / Math.max(1, g.length)).toFixed(4), potongan: potong.filter((x) => x >= s && x < s + SEG).length, lufs_rata: mm.length ? +(mm.reduce((a, b) => a + b, 0) / mm.length).toFixed(1) : null, kata: kata ? kata.filter((w) => w[0] >= s && w[0] < s + SEG).length : null }); }
const jedaVO = []; if (kata) for (let i = 1; i < kata.length; i++) { const d = kata[i][0] - kata[i - 1][1]; if (d > 0.7) jedaVO.push([kata[i - 1][1], +d.toFixed(2), kata[i - 1][2] + " | " + kata[i][2]]); }
const data = { video: path.resolve(VID), teknis: tek, potongan: potong, shot_dtk: shot, statis, hening, lufs, segmen10: seg10, jedaVO, kata: kata ? { jumlah: kata.length, per_dtk: +(kata.length / DUR).toFixed(2), teks: kata.map((w) => w[2]).join(" ") } : null };
fs.writeFileSync(path.join(OUT, "data.json"), JSON.stringify(data, null, 1));
const L = [];
L.push(`# Tonton: ${NAMA}`, "", `Video: \`${path.resolve(VID)}\``, "", "## Teknis",
  `- Durasi ${f2(DUR)} dtk · ${tek.resolusi} (${tek.rasio}) · ${tek.fps} fps · ${tek.bitrate_mbps} Mbps · audio ${tek.audio}`,
  lufs ? `- Keras suara ${I} LUFS (target −15) · rentang ${LRA} LU · puncak ${TP} dBTP${TP > -1 ? " ⚠ terlalu dekat 0" : ""}` : "- Tanpa audio", "",
  "## Potongan & tempo gambar",
  `- ${potong.length} potongan → ${shot.length} shot · rata-rata ${f2(rata)} dtk · terpendek ${f2(Math.min(...shot))} · terpanjang ${f2(Math.max(...shot))}`,
  `- Shot > 6 dtk: ${shot.map((d, i) => [batas[i], d]).filter(([, d]) => d > 6).map(([a, d]) => `${f1(a)} (${f1(d)} dtk)`).join(", ") || "-"}`,
  `- Momen STATIS (gambar hampir diam ≥1,5 dtk): ${statis.map(([a, b]) => `${a}–${b}`).join(", ") || "-"}`, "",
  "## Suara", `- Hening ≥0,4 dtk: ${hening.map(([a, b]) => `${a}–${b}`).join(", ") || "-"}`,
  kata ? `- VO ${kata.length} kata · ${data.kata.per_dtk} kata/dtk · jeda > 0,7 dtk: ${jedaVO.map(([t, d, w]) => `${f1(t)} (${d} dtk, ${w})`).join("; ") || "-"}` : "- (jalankan dengan --kata untuk tempo VO)", "",
  "## Per 10 detik", "| detik | gerak rata | potongan | LUFS rata | kata |", "|---|---|---|---|---|",
  ...seg10.map((x) => `| ${x.dari}–${x.dari + SEG} | ${x.gerak_rata} | ${x.potongan} | ${x.lufs_rata ?? "-"} | ${x.kata ?? "-"} |`), "",
  "## Gambar", "- `garis_waktu.png` — grafik gerak, keras suara, potongan, statis, hening" + (kata ? ", kata" : ""), ...lembar.map((f) => `- \`${path.basename(f)}\``));
if (kata) L.push("", "## Transkrip", "", data.kata.teks);
fs.writeFileSync(path.join(OUT, "laporan.md"), L.join("\n"));
fs.rmSync(TMP, { recursive: true, force: true });
console.log(L.slice(0, 16).join("\n")); console.log(`\n→ ${OUT} (${lembar.length} lembar + garis_waktu.png + laporan.md)`);
