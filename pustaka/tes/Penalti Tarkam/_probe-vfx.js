const { chromium } = require("playwright"), path = require("path");
(async () => { const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11"] }), pg = await br.newPage({ viewport: { width: 270, height: 480 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message)); pg.on("console", (m) => console.log("log:", m.text()));
  await pg.goto("file://" + path.join(__dirname, "Penalti_Tarkam.html")); await pg.waitForFunction(() => window.PenaltiTarkam, null, { timeout: 120000 });
  const r = await pg.evaluate(() => { const A = PenaltiTarkam, out = []; for (let x = 92.9; x < 93.3; x += 1 / 30) { A.update(x); const v = []; A.scene.traverse((o) => { if (o.name === "vfx" && o.visible) v.push(o.position.toArray().map((q) => +q.toFixed(2))); }); out.push([+x.toFixed(2), v.length, JSON.stringify(v.slice(0, 2))]); } return out; });
  r.forEach((x) => console.log(x.join(" | "))); await br.close(); })();
