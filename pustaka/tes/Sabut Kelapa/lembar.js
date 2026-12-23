// LEMBAR — node lembar.js <html> <Animasi> <keluaran.jpg> <shotAwal|daftar 3,6,9> <shotAkhir> [n=3] [lebar=270]: n gambar per shot dalam satu lembar (nomor shot mulai 1)
const { chromium } = require("playwright"), path = require("path"), [html, nm, out, a, z, nn, lb] = process.argv.slice(2), n = +(nn || 3), W = +(lb || 270), H = Math.round(W * 16 / 9);
(async () => {
  const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); if (process.env.INJEK) await pg.addInitScript(process.env.INJEK);
  pg.on("console", (m) => m.type() === "error" && console.log("console:", m.text())); pg.on("pageerror", (e) => console.log("pageerror:", e.message)); await pg.goto("file://" + path.join(__dirname, html)); await pg.waitForFunction((n) => window[n], nm, { timeout: 40000 }); await pg.addStyleTag({ content: "#ui,#player{display:none!important}" });
  const SH = await pg.evaluate((n) => window[n].SHOT.map((s) => [s.t0, s.d, s.n]), nm), G = [];
  const D = a.includes(",") ? a.split(",").map((x) => x - 1) : SH.map((_, i) => i).filter((i) => i >= a - 1 && i < z);
  for (const i of D) for (let j = 0; j < n; j++) { const t = SH[i][0] + SH[i][1] * (n === 1 ? 0.5 : 0.04 + 0.92 * j / (n - 1)); await pg.evaluate(([t, n]) => { const A = window[n]; (A.render || A.update)(t); }, [t, nm]); G.push([(await pg.screenshot({ type: "jpeg", quality: 85 })).toString("base64"), j ? t.toFixed(1) : SH[i][2].slice(0, 34)]); }
  const p2 = await br.newPage({ viewport: { width: Math.max(1, Math.floor(1640 / W / n)) * n * (W + 3), height: 900 } });
  await p2.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${Math.max(1, Math.floor(1640 / W / n)) * n},${W}px);gap:3px">` + G.map(([b, l]) => `<div style="position:relative"><img src="data:image/jpeg;base64,${b}"><b style="position:absolute;left:2px;top:2px;font:700 13px Arial;color:#fff;background:#000a;padding:2px 4px">${l}</b></div>`).join(""));
  await p2.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 85 }); await br.close();
})();
