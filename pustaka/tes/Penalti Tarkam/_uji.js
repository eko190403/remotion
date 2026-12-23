// node _uji.js "<ekspresi JS per t>" t1 t2 ...  -> cetak hasil evaluasi setelah render(t)
const { chromium } = require("playwright"), path = require("path"), [ex, ...ts] = process.argv.slice(2);
(async () => { const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), pg = await br.newPage({ viewport: { width: 270, height: 480 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message)); await pg.goto("file://" + path.join(__dirname, "Penalti_Tarkam.html"), { waitUntil: "domcontentloaded", timeout: 120000 }); await pg.waitForFunction(() => window.PenaltiTarkam, null, { timeout: 120000 });
  for (const t of ts) console.log(t, await pg.evaluate(({ t, ex }) => { const A = window.PenaltiTarkam; (A.render || A.update)(+t); const N = A.N, f = (v) => v ? [v.x, v.y, v.z].map((x) => +x.toFixed(2)) : v; return JSON.stringify(eval(ex)); }, { t, ex }));
  await br.close(); })();
