// node _frame.js out.jpg t1,t2,... -> frame 540x960 berjajar
const { chromium } = require("playwright"), path = require("path"), [out, ts] = process.argv.slice(2);
(async () => { const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11"] }), pg = await br.newPage({ viewport: { width: 540, height: 960 } });
  await pg.goto("file://" + path.join(__dirname, "Penalti_Tarkam.html"), { waitUntil: "domcontentloaded", timeout: 120000 }); await pg.waitForFunction(() => window.PenaltiTarkam, null, { timeout: 120000 }); await pg.addStyleTag({ content: "#ui,#player{display:none!important}" });
  const G = []; for (const t of ts.split(",").map(Number)) { await pg.evaluate((t) => { const A = PenaltiTarkam; (A.render || A.update)(t); }, t); G.push((await pg.screenshot({ type: "jpeg", quality: 85, clip: { x: 0, y: 120, width: 540, height: 480 } })).toString("base64")); }
  await pg.setContent("<body style='margin:0;background:#111;display:grid;grid-template-columns:repeat(" + Math.min(G.length, 3) + ",540px);gap:4px'>" + G.map((g) => "<img src='data:image/jpeg;base64," + g + "'>").join("") + "</body>");
  await pg.setViewportSize({ width: Math.min(G.length, 3) * 544, height: Math.ceil(G.length / 3) * 484 }); await pg.screenshot({ path: out, type: "jpeg", quality: 85 }); await br.close(); })();
