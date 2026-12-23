// node _frame-vfx.js out.jpg t1,t2,... -> frame utuh 9:16, tiap waktu didahului 0,5 dtk render berurutan (ekor bola/efek terisi)
const { chromium } = require("playwright"), path = require("path"), [out, ts] = process.argv.slice(2);
(async () => { const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11"] }), pg = await br.newPage({ viewport: { width: 540, height: 960 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message));
  await pg.goto("file://" + path.join(__dirname, "Penalti_Tarkam.html"), { waitUntil: "domcontentloaded", timeout: 120000 }); await pg.waitForFunction(() => window.PenaltiTarkam, null, { timeout: 120000 }); await pg.addStyleTag({ content: "#ui,#player{display:none!important}" });
  await pg.waitForTimeout(800); const L = ts.split(",").map(Number), G = [];
  for (const t of L) { await pg.evaluate((t) => { const A = PenaltiTarkam; for (let x = t - 0.5; x < t - 0.001; x += 1 / 30) (A.render || A.update)(x); (A.render || A.update)(t); }, t); G.push((await pg.screenshot({ type: "jpeg", quality: 85 })).toString("base64")); }
  const C = Math.min(L.length, 5);
  await pg.setContent("<body style='margin:0;background:#111;display:grid;grid-template-columns:repeat(" + C + ",324px);gap:4px;font:14px Arial;color:#fc0'>" + G.map((g, i) => "<div><img style='width:324px' src='data:image/jpeg;base64," + g + "'><br>" + L[i] + "</div>").join("") + "</body>");
  await pg.setViewportSize({ width: C * 328, height: Math.ceil(G.length / C) * 600 }); await pg.screenshot({ path: out, type: "jpeg", quality: 85, fullPage: true }); await br.close(); })();
