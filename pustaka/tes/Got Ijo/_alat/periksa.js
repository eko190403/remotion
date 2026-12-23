// node _alat/periksa.js <t> "<ekspresi JS>"  — evaluasi di halaman Got_Ijo.html pada waktu t
const { chromium } = require("playwright"), path = require("path"), [t, ex] = process.argv.slice(2);
(async () => { const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), pg = await br.newPage({ viewport: { width: 270, height: 480 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message)); await pg.goto("file://" + path.join(__dirname, "..", "Got_Ijo.html")); await pg.waitForFunction(() => window.GotIjo, null, { timeout: 40000 });
  console.log(await pg.evaluate(([t, ex]) => { const A = window.GotIjo; (A.render || A.update)(+t); return JSON.stringify(eval(ex)); }, [t, ex])); await br.close(); })();
