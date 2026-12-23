// CUPLIK STILL (GPU) — node cuplik.js "<Folder>/<file>.html" <NamaAnimasi> <detik...>  -> <Folder>/_cuplik/t<detik>.png (1080x1920)
// Halaman harus punya window[NamaAnimasi].update(t) (+ opsional .render(t)).
const { chromium } = require("playwright"); const path = require("path"), fs = require("fs");
const [html, anim, ...ts] = process.argv.slice(2);
(async () => {
  const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pg = await br.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message)); pg.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
  await pg.goto("file://" + path.resolve(html)); await pg.waitForFunction((a) => window[a], anim, { timeout: 60000 });
  await pg.addStyleTag({ content: "#ui,#player{display:none!important}" }); await pg.waitForTimeout(1500);
  const out = path.join(path.dirname(html), "_cuplik"); fs.mkdirSync(out, { recursive: true });
  for (const t of ts.map(Number)) {
    // jalankan 3 frame sebelum t agar motion blur punya frame sebelumnya
    for (const dt of [-2 / 30, -1 / 30, 0]) await pg.evaluate(({ a, t }) => { const A = window[a]; A.render ? A.render(t) : A.update(t); }, { a: anim, t: t + dt });
    await pg.waitForTimeout(150);
    const f = path.join(out, `t${t.toFixed(2)}.png`); await pg.screenshot({ path: f }); console.log(f);
  }
  await br.close();
})();
