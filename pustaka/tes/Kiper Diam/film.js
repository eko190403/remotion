// node film.js <nomor kartu...> [n=8]  -> _cuplik/film/G<no>_<i>.jpg (n gambar berurutan per kartu Lab Gerak). Lalu: python film.py <keluaran.jpg> <nomor kartu...> [n=8]
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), a = process.argv.slice(2), n = +((a.find((x) => x.startsWith("n=")) || "n=8").slice(2)), no = a.filter((x) => /^\d+$/.test(x)).map(Number);
(async () => {
  const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), pg = await br.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1.5 });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message)); await pg.goto("file://" + path.join(__dirname, "Lab_Gerak.html")); await pg.waitForFunction(() => window.LabGerak, null, { timeout: 60000 }); await pg.addStyleTag({ content: "#ui,#player{display:none!important}" }); await pg.waitForTimeout(800);
  const out = path.join(__dirname, "_cuplik", "film"); fs.mkdirSync(out, { recursive: true });
  for (const g of no) for (let i = 0; i < n; i++) { await pg.evaluate(({ g, i, n }) => { const A = window.LabGerak, k = A.KARTU[g - 1], t = k.t0 + k.d * (i + 0.5) / n; (A.render || A.update)(t); }, { g, i, n }); await pg.screenshot({ path: path.join(out, `G${g}_${i}.jpg`), quality: 88, type: "jpeg" }); }
  await br.close();
})();
