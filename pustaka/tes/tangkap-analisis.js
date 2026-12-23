// Tangkap frame kecil (bahan analisis, BUKAN render upload): node tangkap-analisis.js <html> <Anim> <outDir> <fps>
const TES = __dirname;
const { chromium } = require(TES + "/node_modules/playwright");
const path = require("path"), fs = require("fs");
const [html, anim, out, fpsArg] = process.argv.slice(2);
const FPS = Number(fpsArg || 10);
(async () => {
  const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pg = await br.newPage({ viewport: { width: 270, height: 480 }, deviceScaleFactor: 1 });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message));
  await pg.goto("file://" + path.resolve(html)); await pg.waitForFunction((a) => window[a], anim, { timeout: 60000 });
  await pg.addStyleTag({ content: "#ui,#player{display:none!important}" }); await pg.waitForTimeout(1500);
  const DUR = await pg.evaluate((a) => window[a].DUR, anim);
  fs.mkdirSync(out, { recursive: true });
  const n = Math.floor(DUR * FPS);
  for (let i = 0; i < n; i++) {
    const t = i / FPS;
    await pg.evaluate(({ a, t }) => { const A = window[a]; A.render ? A.render(t) : A.update(t); }, { a: anim, t });
    await pg.screenshot({ path: path.join(out, `f${String(i).padStart(5, "0")}.jpg`), type: "jpeg", quality: 80 });
    if (i % 100 === 0) console.log(i, "/", n);
  }
  console.log("DUR", DUR);
  await br.close();
})();
