// REKAM CEK (cepat, untuk analisis saja) — 720x1280 30 fps, dibagi beberapa browser paralel. Versi FINAL tetap lewat rekam.js (1080p 60 fps).
//   node rekam-cek.js "<Folder>/<file>.html" <NamaAnimasi> "<Folder>/<audio>" <durasi> [--p 4] [--skala 1.3333] [--dari 0] [--keluar nama.mp4]
// Cepat karena: RTX dipaksa (tanpa --force_high_performance_gpu Chromium memakai Intel UHD, 10x lebih lambat), tanpa jam palsu (khusus konten kerangka-adegan.js: update(t) langsung menggambar), tangkap lewat CDP, encode x264 superfast (driver NVENC belum cocok).
// Jangan edit berkas adegan selama merekam.
"use strict";
const { chromium } = require("playwright"), { spawn, spawnSync } = require("child_process"), path = require("path"), fs = require("fs");
const A = process.argv.slice(2), op = (n, d) => { const i = A.indexOf("--" + n); return i < 0 ? d : A[i + 1]; };
const [html, anim, audio, durS] = A, P = +op("p", 4), SK = +op("skala", A.includes("--final") ? 2 : 4 / 3), DARI = +op("dari", 0), DUR = +durS, FINAL = A.includes("--final"), FPS = FINAL ? 60 : 30;   // --final: 1080x1920 60 fps, mutu sama dengan cfg.hd rekam.js (crf 17, jpeg 95, preset slow)
if (!html || !fs.existsSync(html) || !fs.existsSync(audio) || !(DUR > 0)) { console.log("argumen salah, lihat kepala berkas"); process.exit(1); }
const dir = path.dirname(html), KELUAR = path.join(dir, op("keluar", path.basename(html, ".html").toLowerCase() + "_cek.mp4"));
const TMP = fs.mkdtempSync(path.join(dir, "_cek_")), total = Math.round(DUR * FPS), t0 = Date.now(); let jadi = 0;
const tutup = (p) => new Promise((r, j) => p.on("close", (c) => (c ? j(new Error("ffmpeg " + c)) : r())));
const ukuran = (b) => { for (let i = 2; i < b.length; ) { if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } return [0, 0]; };
async function potong(k) {
  const a = Math.round(total * k / P), b = Math.round(total * (k + 1) / P), f = path.join(TMP, `p${k}.mp4`);
  const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", `--force-device-scale-factor=${SK}`, "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-gpu-vsync", "--disable-frame-rate-limit", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling"] });
  try {
    const pg = await br.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: SK }); pg.setDefaultTimeout(120000);
    pg.on("pageerror", (e) => console.log("pageerror:", e.message));
    await pg.goto("file://" + path.resolve(html)); await pg.waitForFunction((n) => window[n], anim);
    if (!k) console.log("Kartu grafis:", await pg.evaluate(() => { const g = document.createElement("canvas").getContext("webgl"), e = g.getExtension("WEBGL_debug_renderer_info"); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
    await pg.addStyleTag({ content: "#ui,#player{display:none!important}" }); await pg.waitForTimeout(1500);
    const set = (t) => pg.evaluate(({ n, t }) => { window[n].update(t); }, { n: anim, t });
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", FPS, "-c:v", "mjpeg", "-i", "-", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p", "-c:v", "libx264", ...(FINAL ? ["-preset", "slow", "-tune", "animation", "-profile:v", "high", "-crf", "17", "-maxrate", "12M", "-bufsize", "24M"] : ["-preset", "superfast", "-crf", "21"]), "-g", "30", f], { stdio: ["pipe", "inherit", "inherit"] });
    const selesai = tutup(ff); selesai.catch(() => {});
    const cdp = await pg.context().newCDPSession(pg);
    for (let i = Math.max(0, a - FPS); i < a; i++) await set(DARI + i / FPS);   // pemanasan 1 dtk (tak direkam)
    await set(DARI + a / FPS); await pg.screenshot({ type: "jpeg" });
    for (let i = a; i < b; i++) {
      await set(DARI + i / FPS);
      let buf;   // pengaman: jendela yang berubah ukuran di tengah render (19 Des: gambar melar sejak dtk 94) -> pulihkan & ulang frame ini
      for (let c = 0; ; c++) {
        buf = Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: FINAL ? 95 : 88, optimizeForSpeed: !FINAL })).data, "base64"); const u = ukuran(buf), v = await pg.evaluate(() => innerWidth + "x" + innerHeight);
        if (v === "540x960" && Math.abs(u[0] - 540 * SK) <= 1 && Math.abs(u[1] - 960 * SK) <= 1) break;
        console.log(`! frame ${i}: ukuran ${u.join("x")} / jendela ${v}, dipulihkan`); if (c >= 5) throw new Error("ukuran jendela tak bisa dipulihkan");
        await pg.setViewportSize({ width: 541, height: 960 }); await pg.setViewportSize({ width: 540, height: 960 }); await pg.waitForTimeout(300); await set(DARI + i / FPS);
      }
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
      if (++jadi % 300 === 0) { const s = (Date.now() - t0) / 1000; console.log(`${jadi}/${total}  ${s.toFixed(0)} dtk, sisa ~${(s / jadi * (total - jadi)).toFixed(0)} dtk`); }
    }
    ff.stdin.end(); await selesai; return f;
  } finally { await br.close(); }
}
(async () => {
  const fs_ = await Promise.all(Array.from({ length: P }, (_, k) => potong(k)));
  const d = path.join(TMP, "d.txt"); fs.writeFileSync(d, fs_.map((f) => `file '${path.basename(f)}'`).join("\n"));
  const uk = spawnSync("ffmpeg", ["-hide_banner", "-i", audio, "-af", "ebur128", "-f", "null", "-"]).stderr.toString(), dB = (-14 - +[...uk.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1]).toFixed(2);   // gain tetap (loudnorm 1-pass meratakan dinamika)
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", d, "-ss", String(DARI), "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", `volume=${dB}dB,alimiter=limit=0.7:level=false,aresample=44100`, "-c:a", "aac", "-b:a", FINAL ? "192k" : "160k", "-t", String(DUR), "-movflags", "+faststart", KELUAR], { stdio: "inherit" });
  if (r.status) throw new Error("gabung gagal, potongan ada di " + TMP);
  fs.rmSync(TMP, { recursive: true }); console.log(`Selesai ${((Date.now() - t0) / 1000).toFixed(0)} dtk: ${KELUAR}`);
})().catch((e) => { console.error(e); process.exit(1); });
