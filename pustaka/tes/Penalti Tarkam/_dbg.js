const { chromium } = require("playwright"), path = require("path");
(async () => { const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), pg = await br.newPage({ viewport: { width: 540, height: 960 } });
  pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && console.log("console:", m.text().slice(0, 300))); pg.on("pageerror", (e) => console.log("pageerror:", e.message, (e.stack || "").split("\n").slice(1, 3).join(" | ")));
  await pg.goto("file://" + path.resolve(process.argv[2])); await pg.waitForTimeout(12000); console.log("siap:", await pg.evaluate(() => !!window.LabAset)); await br.close(); })();
