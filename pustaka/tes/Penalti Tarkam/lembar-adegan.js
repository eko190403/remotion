// LEMBAR ADEGAN — node lembar-adegan.js <keluaran.jpg> <shotAwal|daftar 3,6,9> <shotAkhir> [n=3]: n gambar per shot dalam satu lembar (nomor shot mulai 1)
const { chromium } = require("playwright"), path = require("path"), [out, a, z, nn] = process.argv.slice(2), n = +(nn || 3);
(async () => {
  const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), pg = await br.newPage({ viewport: { width: 270, height: 480 }, deviceScaleFactor: 1 });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message)); await pg.goto("file://" + path.join(__dirname, "Penalti_Tarkam.html"), { waitUntil: "domcontentloaded", timeout: 120000 }); await pg.waitForFunction(() => window.PenaltiTarkam, null, { timeout: 120000 }); await pg.addStyleTag({ content: "#ui,#player{display:none!important}" });
  const SH = await pg.evaluate(() => PenaltiTarkam.SHOT.map((s) => [s.t0, s.d, s.n])), G = [];
  const D = a.includes(",") ? a.split(",").map((x) => x - 1) : SH.map((_, i) => i).filter((i) => i >= a - 1 && i < z);
  for (const i of D) for (let j = 0; j < n; j++) { const t = SH[i][0] + SH[i][1] * (n === 1 ? 0.5 : 0.04 + 0.92 * j / (n - 1)); await pg.evaluate((t) => { const A = PenaltiTarkam; (A.render || A.update)(t); }, t); G.push([(await pg.screenshot({ type: "jpeg", quality: 85 })).toString("base64"), j ? t.toFixed(1) : SH[i][2].slice(0, 30)]); }
  const p2 = await br.newPage({ viewport: { width: 1640, height: 900 } });
  await p2.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${Math.floor(6 / n) * n},270px);gap:3px">` + G.map(([b, l]) => `<div style="position:relative"><img src="data:image/jpeg;base64,${b}"><b style="position:absolute;left:2px;top:2px;font:700 13px Arial;color:#fff;background:#000a;padding:2px 4px">${l}</b></div>`).join(""));
  await p2.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 85 }); await br.close();
})();
